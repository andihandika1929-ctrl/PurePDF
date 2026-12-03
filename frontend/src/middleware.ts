import { NextRequest, NextResponse } from 'next/server';

async function signPinToken(pin: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(`purepdf-office-gate-v1:${pin}`),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode('authorized-office-session'));
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function middleware(request: NextRequest) {
  const officePin = (process.env.OFFICE_ACCESS_PIN || '').trim();
  // No-op on public production site when OFFICE_ACCESS_PIN is not configured
  if (!officePin) {
    return NextResponse.next();
  }

  const { pathname } = request.nextUrl;

  // Always allow static assets, PWA files, and the office PIN login route/API
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/icons') ||
    pathname === '/office-login' ||
    pathname === '/api/office-auth' ||
    pathname === '/manifest.json' ||
    pathname === '/sw.js' ||
    pathname === '/pdf.worker.min.js' ||
    pathname === '/favicon.ico'
  ) {
    return NextResponse.next();
  }

  const expectedToken = await signPinToken(officePin);
  const cookieToken = request.cookies.get('purepdf_office_token')?.value || '';

  if (cookieToken && cookieToken === expectedToken) {
    return NextResponse.next();
  }

  // Block unauthorized API calls with 401
  if (pathname.startsWith('/api/')) {
    return NextResponse.json({ error: 'Office access PIN required.' }, { status: 401 });
  }

  const loginUrl = request.nextUrl.clone();
  loginUrl.pathname = '/office-login';
  if (pathname && pathname !== '/') {
    loginUrl.searchParams.set('next', pathname);
  }
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};

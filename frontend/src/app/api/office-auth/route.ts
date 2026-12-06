import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';

function signPinToken(pin: string): string {
  return crypto
    .createHmac('sha256', `purepdf-office-gate-v1:${pin}`)
    .update('authorized-office-session')
    .digest('hex');
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export async function POST(req: NextRequest) {
  const officePin = (process.env.OFFICE_ACCESS_PIN || '').trim();
  if (!officePin) {
    return NextResponse.json({ ok: true });
  }

  try {
    const body = await req.json();
    const submittedPin = String(body?.pin || '').trim();

    if (!submittedPin || !safeEqual(submittedPin, officePin)) {
      return NextResponse.json(
        { error: 'Kode akses kantor salah. Silakan coba lagi.' },
        { status: 401 }
      );
    }

    const isHttps =
      req.nextUrl.protocol === 'https:' ||
      req.headers.get('x-forwarded-proto') === 'https';

    const token = signPinToken(officePin);
    const res = NextResponse.json({ ok: true });
    res.cookies.set('purepdf_office_token', token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: isHttps,
      path: '/',
      maxAge: 60 * 60 * 24 * 30, // 30 days
    });
    return res;
  } catch {
    return NextResponse.json({ error: 'Permintaan tidak valid.' }, { status: 400 });
  }
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.delete('purepdf_office_token');
  return res;
}

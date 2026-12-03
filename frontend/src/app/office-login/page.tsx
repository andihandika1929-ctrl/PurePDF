'use client';

import React, { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Lock, ArrowRight, ShieldCheck, Loader2, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/Button';

function OfficeLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get('next') || '/';

  const [pin, setPin] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pin.trim() || loading) return;

    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/office-auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin: pin.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || 'Kode akses salah.');
        setLoading(false);
        return;
      }
      router.replace(nextPath.startsWith('/') ? nextPath : '/');
      router.refresh();
    } catch {
      setError('Gagal terhubung ke server. Coba lagi.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[72vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-md border border-[var(--color-border-strong)] bg-[var(--color-surface)] p-6 sm:p-8 shadow-card-elevated">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-11 h-11 rounded-md bg-[var(--color-accent)] text-white flex items-center justify-center shrink-0">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[var(--color-accent)]">
              PUREPDF INTERNAL OFFICE
            </span>
            <h1 className="font-display text-xl font-bold tracking-[-0.02em] text-[var(--color-text)]">
              Akses Khusus Kantor
            </h1>
          </div>
        </div>

        <p className="text-sm text-[var(--color-text-secondary)] mb-6 leading-relaxed">
          Masukkan kode akses kantor untuk membuka seluruh alat PDF lokal (tanpa iklan, tanpa batas, 100% diproses di komputer Anda).
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="office-pin"
              className="block font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--color-text-muted)]"
            >
              Kode Akses / PIN Kantor
            </label>
            <input
              id="office-pin"
              type="password"
              autoFocus
              required
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              placeholder="Masukkan PIN kantor..."
              className="w-full px-3.5 py-2.5 rounded-sm border border-[var(--color-border-strong)] bg-[var(--color-bg)] text-sm font-mono text-[var(--color-text)] focus:outline-none focus:border-[var(--color-accent)]"
            />
          </div>

          {error && (
            <div className="flex items-center gap-2 px-3 py-2 rounded-sm bg-red-50 border border-red-200 text-red-700 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <Button
            type="submit"
            variant="primary"
            className="w-full justify-center gap-2"
            disabled={loading || !pin.trim()}
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Memverifikasi...</span>
              </>
            ) : (
              <>
                <span>Masuk ke PurePDF Kantor</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </Button>
        </form>

        <div className="mt-6 pt-4 border-t border-[var(--color-border)] flex items-center gap-2 text-[11px] font-mono text-[var(--color-text-muted)]">
          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Akses diingat selama 30 hari di browser ini.</span>
        </div>
      </div>
    </div>
  );
}

export default function OfficeLoginPage() {
  return (
    <Suspense fallback={null}>
      <OfficeLoginForm />
    </Suspense>
  );
}

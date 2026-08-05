import type { Metadata } from 'next';
import { adminIsConfigured } from '@/lib/auth';
import { LoginForm } from './LoginForm';

// Precisa ler as env vars a cada requisição. Estático, congelaria o estado do build:
// trocar ADMIN_PASSWORD na Vercel não teria efeito sem um novo deploy.
export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Entrar — Painel',
  robots: { index: false, follow: false },
};

export default function LoginPage() {
  const configured = adminIsConfigured();

  return (
    <main className="grid min-h-dvh place-items-center bg-ink px-5">
      <div className="w-full max-w-sm">
        <h1 className="mb-1 font-display text-4xl tracking-wide text-white">PAINEL</h1>
        <p className="mb-6 text-sm text-white/50">Área restrita de edição da landing.</p>

        {configured ? (
          <LoginForm />
        ) : (
          <div className="rounded-2xl border border-amber-400/30 bg-amber-400/10 p-4 text-sm text-amber-100">
            <p className="mb-2 font-semibold">Painel ainda não configurado.</p>
            <p className="mb-2">Defina estas variáveis de ambiente no projeto da Vercel:</p>
            <ul className="ml-4 list-disc space-y-1 font-mono text-xs">
              <li>ADMIN_PASSWORD (mínimo 8 caracteres)</li>
              <li>ADMIN_SESSION_SECRET (mínimo 16 caracteres)</li>
            </ul>
            <p className="mt-3 text-xs text-amber-100/70">
              Localmente, crie um arquivo <code>.env.local</code> com as duas.
            </p>
          </div>
        )}
      </div>
    </main>
  );
}

'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Check, Copy, MoreHorizontal, Share2, Shield, X } from 'lucide-react';

type Props = { name: string; tagline: string; url: string };

export function MenuButton({ name, tagline, url }: Props) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const currentUrl = () => (typeof window !== 'undefined' ? window.location.href : url);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(currentUrl());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard bloqueado — ignora silenciosamente */
    }
  }

  async function share() {
    if (navigator.share) {
      try {
        await navigator.share({ title: name, text: tagline, url: currentUrl() });
        return;
      } catch {
        /* usuário cancelou */
      }
    }
    copyLink();
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Abrir menu"
        className="absolute right-4 top-4 z-20 grid h-10 w-10 place-items-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur-md transition hover:border-neon-cyan/60 hover:bg-white/20 active:scale-95"
      >
        <MoreHorizontal size={20} />
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-4 backdrop-blur-sm sm:items-center"
          onClick={() => setOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full max-w-sm rounded-3xl border border-white/10 bg-surface p-5 shadow-neon"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <p className="font-display text-xl tracking-wide text-white">COMPARTILHAR</p>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Fechar"
                className="grid h-8 w-8 place-items-center rounded-full text-white/60 transition hover:bg-white/10 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            <button
              type="button"
              onClick={share}
              className="mb-2 flex w-full items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-left text-white transition hover:border-neon-purple/60 hover:bg-white/10"
            >
              <Share2 size={18} className="text-neon-purple" />
              <span className="text-sm">Compartilhar perfil</span>
            </button>

            <button
              type="button"
              onClick={copyLink}
              className="flex w-full items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-left text-white transition hover:border-neon-cyan/60 hover:bg-white/10"
            >
              {copied ? (
                <Check size={18} className="text-neon-cyan" />
              ) : (
                <Copy size={18} className="text-neon-cyan" />
              )}
              <span className="text-sm">{copied ? 'Link copiado!' : 'Copiar link'}</span>
            </button>

            <Link
              href="/admin/login"
              className="mt-2 flex w-full items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-left text-white transition hover:border-white/30 hover:bg-white/10"
            >
              <Shield size={18} className="text-white/50" />
              <span className="text-sm text-white/70">Administrador</span>
            </Link>
          </div>
        </div>
      )}
    </>
  );
}

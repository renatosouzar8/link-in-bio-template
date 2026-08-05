import type { SiteConfig } from '@/config/site.config';

export function Footer({ footer }: { footer: SiteConfig['footer'] }) {
  if (!footer.text && !footer.brand) return null;

  return (
    <footer className="pb-10 pt-6 text-center">
      <div className="mx-auto mb-4 h-px w-24 bg-gradient-to-r from-transparent via-neon-purple/60 to-transparent" />
      {footer.text && (
        <p className="font-body text-[11px] uppercase tracking-[0.28em] text-white/40">
          {footer.text}
        </p>
      )}
      {footer.brand && (
        <p className="mt-1 font-display text-lg tracking-[0.16em] text-white/80">{footer.brand}</p>
      )}
    </footer>
  );
}

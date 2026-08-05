import Image from 'next/image';
import type { SiteConfig } from '@/config/site.config';
import { MenuButton } from './MenuButton';

export function Header({ config, preview = false }: { config: SiteConfig; preview?: boolean }) {
  return (
    <header className="relative h-56 w-full overflow-hidden sm:h-64">
      <Image
        src={config.headerBackground}
        alt=""
        fill
        priority={!preview}
        sizes="100vw"
        unoptimized={preview}
        className="animate-drift object-cover opacity-70"
      />

      {/* Duotone roxo→cyan + vinheta para legibilidade */}
      <div className="absolute inset-0 bg-gradient-to-br from-neon-purple/45 via-transparent to-neon-cyan/35 mix-blend-color" />
      <div
        className="absolute inset-0 bg-gradient-to-b from-ink/40 to-ink"
        style={{ opacity: config.header.overlayOpacity / 55 }}
      />

      {config.header.showPattern && (
        <div
          className="absolute inset-0 opacity-[0.18]"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,.35) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.35) 1px, transparent 1px)',
            backgroundSize: '44px 44px',
            maskImage: 'radial-gradient(ellipse at 50% 0%, black, transparent 75%)',
            WebkitMaskImage: 'radial-gradient(ellipse at 50% 0%, black, transparent 75%)',
          }}
        />
      )}

      {!preview && <MenuButton name={config.name} tagline={config.tagline} url={config.url} />}
    </header>
  );
}

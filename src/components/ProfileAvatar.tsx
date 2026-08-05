import Image from 'next/image';
import type { SiteConfig } from '@/config/site.config';

const RING = 'bg-[conic-gradient(from_180deg,rgb(var(--c-purple)),rgb(var(--c-cyan)),rgb(var(--c-purple)))]';

export function ProfileAvatar({
  config,
  preview = false,
}: {
  config: SiteConfig;
  preview?: boolean;
}) {
  const ring = config.header.showAvatarRing;

  return (
    <div className="relative -mt-16 flex justify-center sm:-mt-20">
      <div className="relative">
        {ring && (
          <>
            <div className={`absolute -inset-1.5 animate-pulseRing rounded-full blur-[2px] ${RING}`} />
            <div className={`absolute -inset-1.5 rounded-full ${RING}`} />
          </>
        )}

        <div className="relative h-32 w-32 overflow-hidden rounded-full border-4 border-ink sm:h-36 sm:w-36">
          <Image
            src={config.avatar}
            alt={config.name}
            fill
            priority={!preview}
            sizes="144px"
            unoptimized={preview}
            className="object-cover"
          />
        </div>

        {config.initials && (
          <div className="absolute -bottom-1 -right-1 grid h-11 w-11 place-items-center rounded-full border-2 border-ink bg-gradient-to-br from-neon-purple to-neon-cyan">
            <span className="font-display text-sm tracking-wider text-ink">{config.initials}</span>
          </div>
        )}
      </div>
    </div>
  );
}

import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';
import type { LinkCardData } from '@/config/site.config';
import { Icon } from './Icon';

/** Quebra o título para colorir apenas a palavra de destaque. */
function renderTitle(title: string, highlight: string) {
  const index = highlight ? title.toUpperCase().indexOf(highlight.toUpperCase()) : -1;
  if (index === -1) return <>{title}</>;

  return (
    <>
      {title.slice(0, index)}
      <span className="bg-gradient-to-r from-neon-purple to-neon-cyan bg-clip-text text-transparent">
        {title.slice(index, index + highlight.length)}
      </span>
      {title.slice(index + highlight.length)}
    </>
  );
}

export function LinkCard({
  card,
  priority = false,
  preview = false,
}: {
  card: LinkCardData;
  priority?: boolean;
  preview?: boolean;
}) {
  const { title, highlight, href, backgroundImage, icon, primary, badge } = card;

  return (
    <a
      href={href || undefined}
      target="_blank"
      rel="noopener noreferrer"
      className={[
        'group relative block w-full overflow-hidden rounded-[28px] border transition-all duration-300',
        'hover:-translate-y-1 active:scale-[0.98]',
        primary
          ? 'h-[210px] border-neon-cyan/50 shadow-neon-cyan sm:h-[230px]'
          : 'h-[170px] border-white/10 shadow-lg shadow-black/40 hover:border-neon-purple/60 hover:shadow-neon sm:h-[190px]',
      ].join(' ')}
    >
      <Image
        src={backgroundImage}
        alt=""
        fill
        priority={priority && !preview}
        sizes="(max-width: 640px) 100vw, 560px"
        unoptimized={preview}
        className="object-cover transition-transform duration-500 group-hover:scale-105"
      />

      {/* Foto real costuma ser clara: escurece forte na base para o texto branco não sumir. */}
      <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/80 to-ink/25" />
      <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-ink via-ink/70 to-transparent" />
      <div
        className={
          primary
            ? 'absolute inset-0 bg-gradient-to-tr from-neon-purple/30 via-transparent to-neon-cyan/25'
            : 'absolute inset-0 bg-gradient-to-tr from-neon-purple/20 via-transparent to-neon-cyan/10'
        }
      />

      <div className="relative flex h-full flex-col justify-between p-5">
        <div className="flex items-start justify-between">
          <span
            className={[
              'grid h-10 w-10 place-items-center rounded-full border backdrop-blur-md transition-colors',
              primary
                ? 'border-neon-cyan/60 bg-neon-cyan/15 text-neon-cyan'
                : 'border-white/20 bg-white/10 text-white group-hover:border-neon-purple/60 group-hover:text-neon-purple',
            ].join(' ')}
          >
            <Icon name={icon} size={18} />
          </span>

          <ArrowUpRight
            size={20}
            className="text-white/40 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white"
          />
        </div>

        <h2
          className={[
            'font-display uppercase leading-[0.92] tracking-wide text-white',
            'drop-shadow-[0_2px_12px_rgb(var(--c-ink)/0.9)]',
            primary ? 'text-4xl sm:text-5xl' : 'text-3xl sm:text-4xl',
          ].join(' ')}
        >
          {renderTitle(title, highlight)}
        </h2>
      </div>

      {badge && (
        <span className="absolute right-5 top-[4.6rem] rounded-full bg-neon-cyan px-3 py-1 font-body text-[10px] font-bold uppercase tracking-[0.18em] text-ink">
          {badge}
        </span>
      )}
    </a>
  );
}

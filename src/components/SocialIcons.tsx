import type { SocialLink } from '@/config/site.config';
import { Icon } from './Icon';

export function SocialIcons({ socials }: { socials: SocialLink[] }) {
  if (socials.length === 0) return null;

  return (
    <nav aria-label="Redes sociais" className="flex justify-center gap-3">
      {socials.map((social) => (
        <a
          key={social.id}
          href={social.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={social.label}
          className="group grid h-10 w-10 place-items-center rounded-full border border-white/15 bg-white/5 text-white/80 transition-all duration-200 hover:-translate-y-0.5 hover:border-neon-cyan/70 hover:text-neon-cyan hover:shadow-neon-cyan active:scale-95"
        >
          <Icon name={social.icon} size={18} />
        </a>
      ))}
    </nav>
  );
}

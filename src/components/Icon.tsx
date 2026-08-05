import { Calendar, Facebook, Instagram, ShoppingBag, Youtube, MessageCircle } from 'lucide-react';
import type { LucideProps } from 'lucide-react';
import type { IconName } from '@/config/site.config';

/** O lucide não tem TikTok — desenhamos a nota musical característica. */
function TikTok(props: LucideProps) {
  const size = props.size ?? 24;
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      width={size}
      height={size}
      className={props.className}
      aria-hidden="true"
    >
      <path d="M16.5 2h-2.9v13.2a2.6 2.6 0 1 1-2.2-2.6V9.6a5.7 5.7 0 1 0 5.1 5.7V9.1a6.6 6.6 0 0 0 3.9 1.3V7.5a3.9 3.9 0 0 1-3.9-3.9V2Z" />
    </svg>
  );
}

const registry: Record<IconName, React.ComponentType<LucideProps>> = {
  calendar: Calendar,
  instagram: Instagram,
  facebook: Facebook,
  tiktok: TikTok,
  youtube: Youtube,
  whatsapp: MessageCircle,
  store: ShoppingBag,
};

export const ICON_LABELS: Record<IconName, string> = {
  calendar: 'Agenda',
  instagram: 'Instagram',
  facebook: 'Facebook',
  tiktok: 'TikTok',
  youtube: 'YouTube',
  whatsapp: 'WhatsApp',
  store: 'Loja',
};

export function Icon({ name, ...props }: { name: IconName } & LucideProps) {
  const Component = registry[name] ?? ShoppingBag;
  return <Component {...props} />;
}

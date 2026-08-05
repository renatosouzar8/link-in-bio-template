import {
  DEFAULT_CONFIG,
  ICON_NAMES,
  type IconName,
  type LinkCardData,
  type SiteConfig,
  type SocialLink,
} from '@/config/site.config';

/**
 * Normaliza qualquer coisa vinda do blob (ou do formulário) para um SiteConfig válido.
 * Campo faltando ou com tipo errado cai no default — config corrompida nunca derruba o site.
 */

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

const str = (v: unknown, fallback: string) => (typeof v === 'string' ? v.trim() : fallback);
const bool = (v: unknown, fallback: boolean) => (typeof v === 'boolean' ? v : fallback);

const num = (v: unknown, fallback: number, min: number, max: number) =>
  typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : fallback;

const icon = (v: unknown, fallback: IconName): IconName =>
  ICON_NAMES.includes(v as IconName) ? (v as IconName) : fallback;

const hex = (v: unknown, fallback: string) =>
  typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v.trim()) ? v.trim() : fallback;

/**
 * Só deixa passar destinos navegáveis seguros. Bloqueia javascript:, data:, vbscript:.
 * Vazio é válido e significa "botão desligado".
 */
export function safeHref(v: unknown): string {
  const raw = typeof v === 'string' ? v.trim() : '';
  if (!raw) return '';
  if (raw.startsWith('/')) return raw;
  try {
    const { protocol } = new URL(raw);
    return ['https:', 'http:', 'mailto:', 'tel:'].includes(protocol) ? raw : '';
  } catch {
    return '';
  }
}

/** Caminho local (/images/...) ou URL http(s). Qualquer outra coisa cai no default. */
export function safeImage(v: unknown, fallback: string): string {
  const raw = typeof v === 'string' ? v.trim() : '';
  if (!raw) return fallback;
  if (raw.startsWith('/')) return raw;
  try {
    const { protocol } = new URL(raw);
    return protocol === 'https:' || protocol === 'http:' ? raw : fallback;
  } catch {
    return fallback;
  }
}

function parseSocial(v: unknown, index: number): SocialLink {
  const o = isRecord(v) ? v : {};
  return {
    id: str(o.id, `soc-${index}`) || `soc-${index}`,
    label: str(o.label, 'Rede'),
    href: safeHref(o.href),
    icon: icon(o.icon, 'instagram'),
  };
}

function parseCard(v: unknown, index: number): LinkCardData {
  const o = isRecord(v) ? v : {};
  const fallbackImage = DEFAULT_CONFIG.cards[0].backgroundImage;
  return {
    id: str(o.id, `card-${index}`) || `card-${index}`,
    title: str(o.title, 'NOVO BOTÃO'),
    highlight: str(o.highlight, ''),
    href: safeHref(o.href),
    backgroundImage: safeImage(o.backgroundImage, fallbackImage),
    icon: icon(o.icon, 'store'),
    primary: bool(o.primary, false),
    badge: str(o.badge, ''),
  };
}

export function parseConfig(input: unknown): SiteConfig {
  const o = isRecord(input) ? input : {};
  const d = DEFAULT_CONFIG;

  const theme = isRecord(o.theme) ? o.theme : {};
  const header = isRecord(o.header) ? o.header : {};
  const footer = isRecord(o.footer) ? o.footer : {};

  const socials = Array.isArray(o.socials) ? o.socials.map(parseSocial) : d.socials;
  const cards = Array.isArray(o.cards) ? o.cards.map(parseCard) : d.cards;

  // Só um card pode ser o principal.
  let primarySeen = false;
  for (const card of cards) {
    if (card.primary && primarySeen) card.primary = false;
    if (card.primary) primarySeen = true;
  }

  return {
    name: str(o.name, d.name) || d.name,
    tagline: str(o.tagline, d.tagline),
    role: str(o.role, d.role),
    initials: str(o.initials, d.initials).slice(0, 3),
    avatar: safeImage(o.avatar, d.avatar),
    headerBackground: safeImage(o.headerBackground, d.headerBackground),
    url: safeHref(o.url) || d.url,
    description: str(o.description, d.description),
    ogImage: safeImage(o.ogImage, d.ogImage),
    theme: {
      ink: hex(theme.ink, d.theme.ink),
      surface: hex(theme.surface, d.theme.surface),
      purple: hex(theme.purple, d.theme.purple),
      cyan: hex(theme.cyan, d.theme.cyan),
    },
    header: {
      showPattern: bool(header.showPattern, d.header.showPattern),
      overlayOpacity: num(header.overlayOpacity, d.header.overlayOpacity, 0, 90),
      showAvatarRing: bool(header.showAvatarRing, d.header.showAvatarRing),
    },
    socials,
    cards,
    footer: {
      text: str(footer.text, d.footer.text),
      brand: str(footer.brand, d.footer.brand),
    },
  };
}

/** #A855F7 -> "168 85 247", formato que o Tailwind consome via CSS var. */
export function hexToRgbChannels(value: string): string {
  const clean = value.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `${r} ${g} ${b}`;
}

/** Cards visíveis na landing: os que têm URL preenchida. */
export function visibleCards(config: SiteConfig): LinkCardData[] {
  return config.cards.filter((card) => card.href !== '');
}

export function visibleSocials(config: SiteConfig): SocialLink[] {
  return config.socials.filter((social) => social.href !== '');
}

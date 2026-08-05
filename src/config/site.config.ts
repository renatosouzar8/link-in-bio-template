/**
 * DEFAULT_CONFIG — a semente versionada no git.
 *
 * Em produção quem manda é o `config.json` salvo no Vercel Blob pelo painel /admin.
 * Este arquivo é o ponto de partida e o fallback: se o blob não existir, estiver
 * corrompido ou o token faltar, a landing renderiza com estes valores.
 *
 * Regra dos botões: card com `href` vazio fica OCULTO na página pública.
 * É assim que o admin liga e desliga cada botão.
 *
 * AO GERAR UM SITE NOVO: este arquivo é o primeiro a ser reescrito, com os dados
 * reais do cliente. Ver CLAUDE.md → "Camada de pele".
 */

export const ICON_NAMES = [
  'calendar',
  'instagram',
  'facebook',
  'tiktok',
  'youtube',
  'whatsapp',
  'store',
] as const;

export type IconName = (typeof ICON_NAMES)[number];

export type SocialLink = {
  id: string;
  label: string;
  href: string;
  icon: IconName;
};

export type LinkCardData = {
  id: string;
  /** Texto do card. A palavra igual a `highlight` sai em gradiente. */
  title: string;
  highlight: string;
  /** Vazio = botão oculto na landing. */
  href: string;
  backgroundImage: string;
  icon: IconName;
  /** CTA principal: mais alto, borda cyan, badge. */
  primary: boolean;
  /** Texto do selo do card principal. Vazio = sem selo. */
  badge: string;
};

export type SiteConfig = {
  name: string;
  tagline: string;
  role: string;
  initials: string;
  avatar: string;
  headerBackground: string;
  url: string;
  description: string;
  ogImage: string;
  theme: {
    ink: string;
    surface: string;
    purple: string;
    cyan: string;
  };
  header: {
    /** Liga a textura sobreposta ao topo. O DESENHO dela é decisão da pele
     *  (grade, losangos, ondas) — por isso o nome é genérico. */
    showPattern: boolean;
    overlayOpacity: number;
    showAvatarRing: boolean;
  };
  socials: SocialLink[];
  cards: LinkCardData[];
  footer: {
    text: string;
    brand: string;
  };
};

export const DEFAULT_CONFIG: SiteConfig = {
  // ---------- Identidade ----------
  name: 'Nome do Profissional',
  tagline: '🏆 Excelência em [especialidade]',
  role: 'Profissional',
  initials: 'NP',

  // ---------- Imagens ----------
  avatar: '/images/avatar.svg',
  headerBackground: '/images/header-bg.svg',

  // ---------- Metadata / compartilhamento ----------
  url: 'https://exemplo.vercel.app',
  description:
    'Agende seu horário e acompanhe o trabalho. Substitua esta descrição pela do cliente.',
  ogImage: '/images/og.svg',

  // ---------- Tema (editável no admin) ----------
  theme: {
    ink: '#07060B',
    surface: '#0F0D17',
    purple: '#A855F7',
    cyan: '#22D3EE',
  },

  header: {
    showPattern: true,
    overlayOpacity: 55,
    showAvatarRing: true,
  },

  // ---------- Redes (ícones pequenos do topo) ----------
  // href vazio => oculto. Preencha com a URL real do cliente.
  socials: [
    {
      id: 'soc-instagram',
      label: 'Instagram',
      href: '',
      icon: 'instagram',
    },
    {
      id: 'soc-facebook',
      label: 'Facebook',
      href: '',
      icon: 'facebook',
    },
  ],

  // ---------- Cards-botão ----------
  // href vazio => oculto na landing. É assim que o /admin liga e desliga cada botão.
  cards: [
    {
      id: 'card-agendar',
      title: 'AGENDAR HORÁRIO',
      highlight: 'AGENDAR',
      href: '',
      backgroundImage: '/images/card-agendar.svg',
      icon: 'calendar',
      primary: true,
      badge: 'Agenda aberta',
    },
    {
      id: 'card-instagram',
      title: 'BASTIDORES NO INSTAGRAM',
      highlight: 'INSTAGRAM',
      href: '',
      backgroundImage: '/images/card-instagram.svg',
      icon: 'instagram',
      primary: false,
      badge: '',
    },
    {
      id: 'card-facebook',
      title: 'ACOMPANHE NO FACEBOOK',
      highlight: 'FACEBOOK',
      href: '',
      backgroundImage: '/images/card-facebook.svg',
      icon: 'facebook',
      primary: false,
      badge: '',
    },
    {
      id: 'card-tiktok',
      title: 'CORTES NO TIKTOK',
      highlight: 'TIKTOK',
      href: '',
      backgroundImage: '/images/card-tiktok.svg',
      icon: 'tiktok',
      primary: false,
      badge: '',
    },
    {
      id: 'card-youtube',
      title: 'TUTORIAIS NO YOUTUBE',
      highlight: 'YOUTUBE',
      href: '',
      backgroundImage: '/images/card-youtube.svg',
      icon: 'youtube',
      primary: false,
      badge: '',
    },
    {
      id: 'card-whatsapp',
      title: 'CHAMAR NO WHATSAPP',
      highlight: 'WHATSAPP',
      href: '',
      backgroundImage: '/images/card-loja.svg',
      icon: 'whatsapp',
      primary: false,
      badge: '',
    },
  ],

  // ---------- Rodapé ----------
  footer: {
    text: 'Parceiro oficial',
    brand: 'NOME DA MARCA',
  },
};

import { Bebas_Neue, Inter } from 'next/font/google';
import { DEFAULT_CONFIG } from '@/config/site.config';
import './globals.css';

const display = Bebas_Neue({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
});

const body = Inter({
  subsets: ['latin'],
  variable: '--font-body',
  display: 'swap',
});

// A metadata da landing é gerada em app/page.tsx, a partir da config salva no admin.
export const metadata = {
  icons: { icon: '/favicon.svg' },
};

export const viewport = {
  // Derivado do tema em vez de hex solto: trocar a paleta no site.config.ts
  // já ajusta a cor da barra do navegador no mobile, sem sincronizar na mão.
  themeColor: DEFAULT_CONFIG.theme.ink,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${display.variable} ${body.variable}`}>
      <body>{children}</body>
    </html>
  );
}

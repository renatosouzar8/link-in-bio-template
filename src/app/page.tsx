import type { Metadata } from 'next';
import { SiteView, themeVars } from '@/components/SiteView';
import { getConfig } from '@/lib/config-store';

// Lê a config a cada requisição — sem isso a página fica presa na versão
// gerada no build, e publicar no /admin nunca aparece no site.
export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const config = await getConfig();
  const title = `${config.name} — ${config.role}`;

  return {
    metadataBase: new URL(config.url),
    title,
    description: config.description,
    openGraph: {
      type: 'profile',
      locale: 'pt_BR',
      url: config.url,
      title,
      description: config.description,
      siteName: config.name,
      images: [{ url: config.ogImage, width: 1200, height: 630, alt: config.name }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description: config.description,
      images: [config.ogImage],
    },
  };
}

export default async function Home() {
  const config = await getConfig();

  return (
    <div style={themeVars(config.theme)} className="ambient-glow min-h-dvh bg-ink">
      <main className="relative z-10">
        <SiteView config={config} />
      </main>
    </div>
  );
}

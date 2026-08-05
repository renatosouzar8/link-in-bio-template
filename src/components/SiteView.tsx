import type { CSSProperties } from 'react';
import type { SiteConfig } from '@/config/site.config';
import { hexToRgbChannels, visibleCards, visibleSocials } from '@/lib/parse-config';
import { Footer } from './Footer';
import { Header } from './Header';
import { LinkCard } from './LinkCard';
import { ProfileAvatar } from './ProfileAvatar';
import { SocialIcons } from './SocialIcons';

export function themeVars(theme: SiteConfig['theme']): CSSProperties {
  return {
    '--c-ink': hexToRgbChannels(theme.ink),
    '--c-surface': hexToRgbChannels(theme.surface),
    '--c-purple': hexToRgbChannels(theme.purple),
    '--c-cyan': hexToRgbChannels(theme.cyan),
  } as CSSProperties;
}

/**
 * A landing inteira a partir de uma config. Usada pela home pública e pelo
 * preview do /admin — o que você vê no painel é o componente real, não uma imitação.
 *
 * `preview` desliga `priority` e a otimização de imagem (URLs recém-enviadas ainda
 * não estão no cache do next/image) e esconde o botão de menu.
 */
export function SiteView({ config, preview = false }: { config: SiteConfig; preview?: boolean }) {
  const cards = visibleCards(config);
  const socials = visibleSocials(config);

  return (
    <div
      style={themeVars(config.theme)}
      className="mx-auto w-full max-w-[560px] bg-ink text-white"
    >
      <Header config={config} preview={preview} />
      <ProfileAvatar config={config} preview={preview} />

      <section className="px-5 pt-5 text-center">
        <h1 className="font-display text-5xl tracking-wide text-white sm:text-6xl">{config.name}</h1>
        {config.tagline && (
          <p className="mt-2 font-body text-sm text-white/65">{config.tagline}</p>
        )}
        {socials.length > 0 && (
          <div className="mt-5">
            <SocialIcons socials={socials} />
          </div>
        )}
      </section>

      {cards.length > 0 ? (
        <section className="flex flex-col gap-4 px-5 pt-8">
          {cards.map((card, index) => (
            <LinkCard key={card.id} card={card} priority={index === 0} preview={preview} />
          ))}
        </section>
      ) : (
        <p className="px-5 pt-10 text-center text-sm text-white/40">
          Nenhum botão ativo. Preencha a URL de pelo menos um botão no painel.
        </p>
      )}

      <Footer footer={config.footer} />
    </div>
  );
}

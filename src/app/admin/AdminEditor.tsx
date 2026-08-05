'use client';

import { useCallback, useEffect, useMemo, useState, useTransition } from 'react';
import { Check, Eye, ExternalLink, LogOut, Pencil, RotateCcw, Save, TriangleAlert } from 'lucide-react';
import type { SiteConfig } from '@/config/site.config';
import { SiteView, themeVars } from '@/components/SiteView';
import { publishConfig, restoreDefaults } from './actions';
import { CardsPanel } from './CardsPanel';
import { SocialsPanel } from './SocialsPanel';
import { ColorField, ImageField, RangeField, Section, TextArea, TextField, Toggle } from './ui';

type Status = { kind: 'idle' | 'saved' | 'error'; message?: string };

export function AdminEditor({ initialConfig }: { initialConfig: SiteConfig }) {
  const [config, setConfig] = useState(initialConfig);
  const [saved, setSaved] = useState(() => JSON.stringify(initialConfig));
  const [status, setStatus] = useState<Status>({ kind: 'idle' });
  const [mobileTab, setMobileTab] = useState<'editar' | 'preview'>('editar');
  const [pending, startTransition] = useTransition();

  const dirty = useMemo(() => JSON.stringify(config) !== saved, [config, saved]);

  // Fechar a aba com alteração não salva pede confirmação do navegador.
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const patch = useCallback(
    <K extends keyof SiteConfig>(key: K, value: SiteConfig[K]) =>
      setConfig((current) => ({ ...current, [key]: value })),
    [],
  );

  function save() {
    startTransition(async () => {
      const result = await publishConfig(config);
      if (result.ok) {
        setConfig(result.config);
        setSaved(JSON.stringify(result.config));
        setStatus({ kind: 'saved', message: 'Publicado.' });
      } else {
        setStatus({ kind: 'error', message: result.error });
      }
    });
  }

  function reset() {
    if (!window.confirm('Restaurar TODAS as seções para o padrão? Isso publica na hora.')) return;
    startTransition(async () => {
      const result = await restoreDefaults();
      if (result.ok) {
        setConfig(result.config);
        setSaved(JSON.stringify(result.config));
        setStatus({ kind: 'saved', message: 'Padrão restaurado.' });
      } else {
        setStatus({ kind: 'error', message: result.error });
      }
    });
  }

  async function logout() {
    await fetch('/api/admin/logout', { method: 'POST' });
    window.location.href = '/admin/login';
  }

  return (
    <div style={themeVars(config.theme)} className="min-h-dvh bg-ink text-white">
      {/* ---------------- barra fixa ---------------- */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-ink/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1400px] items-center gap-3 px-4 py-3">
          <span className="font-display text-xl tracking-wide">PAINEL</span>

          <span
            className={`hidden rounded-full px-2.5 py-1 text-[11px] sm:inline ${
              dirty ? 'bg-amber-400/15 text-amber-200' : 'bg-white/10 text-white/50'
            }`}
          >
            {dirty ? 'Alterações não salvas' : 'Tudo publicado'}
          </span>

          {status.kind !== 'idle' && (
            <span
              className={`hidden items-center gap-1 text-xs md:flex ${
                status.kind === 'error' ? 'text-red-300' : 'text-neon-cyan'
              }`}
            >
              {status.kind === 'error' ? <TriangleAlert size={13} /> : <Check size={13} />}
              {status.message}
            </span>
          )}

          <div className="ml-auto flex items-center gap-2">
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden items-center gap-1.5 rounded-lg border border-white/12 px-3 py-2 text-xs text-white/70 transition hover:text-white sm:flex"
            >
              <ExternalLink size={13} /> Ver site
            </a>
            <button
              type="button"
              onClick={reset}
              disabled={pending}
              className="hidden items-center gap-1.5 rounded-lg border border-white/12 px-3 py-2 text-xs text-white/70 transition hover:text-white disabled:opacity-40 sm:flex"
            >
              <RotateCcw size={13} /> Padrão
            </button>
            <button
              type="button"
              onClick={logout}
              className="rounded-lg border border-white/12 p-2 text-white/60 transition hover:text-white"
              aria-label="Sair"
            >
              <LogOut size={14} />
            </button>
            <button
              type="button"
              onClick={save}
              disabled={pending || !dirty}
              className="flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-neon-purple to-neon-cyan px-4 py-2 font-display text-base tracking-wider text-ink transition hover:opacity-90 disabled:opacity-40"
            >
              <Save size={14} />
              {pending ? 'SALVANDO…' : 'SALVAR E PUBLICAR'}
            </button>
          </div>
        </div>

        {/* alternador só no mobile */}
        <div className="flex border-t border-white/10 lg:hidden">
          {(['editar', 'preview'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setMobileTab(tab)}
              className={`flex flex-1 items-center justify-center gap-1.5 py-2.5 text-xs uppercase tracking-wider transition ${
                mobileTab === tab ? 'text-neon-cyan' : 'text-white/40'
              }`}
            >
              {tab === 'editar' ? <Pencil size={13} /> : <Eye size={13} />}
              {tab}
            </button>
          ))}
        </div>
      </header>

      {status.kind === 'error' && (
        <p className="mx-auto max-w-[1400px] px-4 pt-3 text-sm text-red-300 md:hidden">
          {status.message}
        </p>
      )}

      <div className="mx-auto grid max-w-[1400px] gap-6 px-4 py-6 lg:grid-cols-[minmax(0,1fr)_420px]">
        {/* ---------------- formulário ---------------- */}
        <div className={`space-y-4 ${mobileTab === 'preview' ? 'hidden lg:block' : ''}`}>
          <Section title="IDENTIDADE">
            <TextField label="Nome" value={config.name} onChange={(v) => patch('name', v)} />
            <TextField
              label="Tagline"
              value={config.tagline}
              hint="Linha curta de credibilidade, logo abaixo do nome. Emoji é permitido."
              onChange={(v) => patch('tagline', v)}
            />
            <TextField
              label="Função"
              value={config.role}
              hint="Aparece no título da aba e no compartilhamento."
              onChange={(v) => patch('role', v)}
            />
            <TextField
              label="Iniciais do selo"
              value={config.initials}
              hint="Até 3 letras. Vazio remove o selo do avatar."
              onChange={(v) => patch('initials', v.slice(0, 3))}
            />
          </Section>

          <Section title="AVATAR E TOPO">
            <ImageField
              label="Foto de perfil"
              value={config.avatar}
              section="avatar"
              aspect="aspect-square"
              onChange={(v) => patch('avatar', v)}
            />
            <ImageField
              label="Fundo do topo"
              value={config.headerBackground}
              section="header"
              onChange={(v) => patch('headerBackground', v)}
            />
            <RangeField
              label="Escurecer o topo"
              value={config.header.overlayOpacity}
              min={0}
              max={90}
              onChange={(v) => patch('header', { ...config.header, overlayOpacity: v })}
            />
            <Toggle
              label="Mostrar textura sobre o topo"
              checked={config.header.showPattern}
              onChange={(v) => patch('header', { ...config.header, showPattern: v })}
            />
            <Toggle
              label="Anel gradiente no avatar"
              checked={config.header.showAvatarRing}
              onChange={(v) => patch('header', { ...config.header, showAvatarRing: v })}
            />
          </Section>

          <SocialsPanel socials={config.socials} onChange={(v) => patch('socials', v)} />

          <CardsPanel cards={config.cards} onChange={(v) => patch('cards', v)} />

          <Section title="RODAPÉ">
            <TextField
              label="Texto pequeno"
              value={config.footer.text}
              onChange={(v) => patch('footer', { ...config.footer, text: v })}
            />
            <TextField
              label="Marca"
              value={config.footer.brand}
              onChange={(v) => patch('footer', { ...config.footer, brand: v })}
            />
          </Section>

          <Section title="TEMA">
            <ColorField
              label="Fundo"
              value={config.theme.ink}
              onChange={(v) => patch('theme', { ...config.theme, ink: v })}
            />
            <ColorField
              label="Superfície (modais, cartões do painel)"
              value={config.theme.surface}
              onChange={(v) => patch('theme', { ...config.theme, surface: v })}
            />
            <ColorField
              label="Destaque 1"
              value={config.theme.purple}
              onChange={(v) => patch('theme', { ...config.theme, purple: v })}
            />
            <ColorField
              label="Destaque 2"
              value={config.theme.cyan}
              onChange={(v) => patch('theme', { ...config.theme, cyan: v })}
            />
          </Section>

          <Section title="SEO E COMPARTILHAMENTO">
            <TextField
              label="URL do site"
              value={config.url}
              hint="Usada para montar o link absoluto da imagem de compartilhamento."
              onChange={(v) => patch('url', v)}
            />
            <TextArea
              label="Descrição"
              value={config.description}
              onChange={(v) => patch('description', v)}
            />
            <ImageField
              label="Imagem de compartilhamento (1200×630)"
              value={config.ogImage}
              section="og"
              aspect="aspect-[1200/630]"
              onChange={(v) => patch('ogImage', v)}
            />
          </Section>
        </div>

        {/* ---------------- preview ---------------- */}
        <div className={mobileTab === 'editar' ? 'hidden lg:block' : ''}>
          <div className="lg:sticky lg:top-24">
            <p className="mb-2 text-[11px] uppercase tracking-wider text-white/40">
              Preview ao vivo
            </p>
            <div className="overflow-hidden rounded-3xl border border-white/12 bg-ink">
              <div className="max-h-[calc(100dvh-11rem)] overflow-y-auto">
                {/* pointer-events-none: cliques no preview não devem navegar para fora */}
                <div className="pointer-events-none">
                  <SiteView config={config} preview />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

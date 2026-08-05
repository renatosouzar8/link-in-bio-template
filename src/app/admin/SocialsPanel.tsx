'use client';

import { Plus, Trash2 } from 'lucide-react';
import { ICON_NAMES, type IconName, type SocialLink } from '@/config/site.config';
import { ICON_LABELS } from '@/components/Icon';
import { SelectField, TextField } from './ui';

const iconOptions = ICON_NAMES.map((name) => ({ value: name, label: ICON_LABELS[name] }));

export function SocialsPanel({
  socials,
  onChange,
}: {
  socials: SocialLink[];
  onChange: (socials: SocialLink[]) => void;
}) {
  const update = (id: string, patch: Partial<SocialLink>) =>
    onChange(socials.map((social) => (social.id === id ? { ...social, ...patch } : social)));

  return (
    <section className="rounded-2xl border border-white/10 bg-surface/70 p-4">
      <h2 className="font-display text-xl tracking-wide text-white">REDES SOCIAIS</h2>
      <p className="mb-3 mt-0.5 text-xs text-white/40">
        Os ícones pequenos abaixo do nome. Mesma regra: sem URL, o ícone some.
      </p>

      <div className="space-y-3">
        {socials.map((social) => (
          <div key={social.id} className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs uppercase tracking-wider text-white/50">
                {social.label || 'Rede'}
              </span>
              <button
                type="button"
                aria-label="Remover rede"
                onClick={() => onChange(socials.filter((item) => item.id !== social.id))}
                className="rounded-lg p-1.5 text-red-300/70 transition hover:bg-red-500/10 hover:text-red-300"
              >
                <Trash2 size={14} />
              </button>
            </div>

            <div className="space-y-2">
              <TextField
                label="Nome"
                value={social.label}
                onChange={(label) => update(social.id, { label })}
              />
              <SelectField
                label="Ícone"
                value={social.icon}
                options={iconOptions}
                onChange={(icon) => update(social.id, { icon: icon as IconName })}
              />
              <TextField
                label="URL"
                value={social.href}
                placeholder="https://… (vazio = oculto)"
                onChange={(href) => update(social.id, { href })}
              />
            </div>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={() =>
          onChange([
            ...socials,
            { id: `soc-${Date.now()}`, label: 'Nova rede', href: '', icon: 'instagram' },
          ])
        }
        className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-white/20 py-2.5 text-xs text-white/60 transition hover:border-neon-purple/60 hover:text-white"
      >
        <Plus size={14} /> Adicionar rede
      </button>
    </section>
  );
}

'use client';

import { useState } from 'react';
import { ChevronDown, Copy, EyeOff, GripVertical, Plus, Trash2 } from 'lucide-react';
import { ICON_NAMES, type IconName, type LinkCardData } from '@/config/site.config';
import { ICON_LABELS } from '@/components/Icon';
import { ImageField, SelectField, TextField, Toggle } from './ui';

const iconOptions = ICON_NAMES.map((name) => ({ value: name, label: ICON_LABELS[name] }));

/** Palavras do título viram opções de destaque — evita erro de digitação apagar o gradiente. */
function highlightOptions(title: string) {
  const words = title.split(/\s+/).filter(Boolean);
  return [
    { value: '', label: '— sem destaque —' },
    ...words.map((word) => ({ value: word, label: word })),
  ];
}

function newCard(): LinkCardData {
  return {
    id: `card-${Date.now()}`,
    title: 'NOVO BOTÃO',
    highlight: 'NOVO',
    href: '',
    backgroundImage: '/images/card-loja.svg',
    icon: 'store',
    primary: false,
    badge: '',
  };
}

export function CardsPanel({
  cards,
  onChange,
}: {
  cards: LinkCardData[];
  onChange: (cards: LinkCardData[]) => void;
}) {
  const [openId, setOpenId] = useState<string | null>(cards[0]?.id ?? null);

  const update = (id: string, patch: Partial<LinkCardData>) =>
    onChange(cards.map((card) => (card.id === id ? { ...card, ...patch } : card)));

  const move = (index: number, delta: number) => {
    const target = index + delta;
    if (target < 0 || target >= cards.length) return;
    const next = [...cards];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  };

  const remove = (id: string) => onChange(cards.filter((card) => card.id !== id));

  const duplicate = (card: LinkCardData) => {
    const copy = { ...card, id: `card-${Date.now()}`, primary: false, href: '' };
    onChange([...cards, copy]);
    setOpenId(copy.id);
  };

  /** Só um card pode ser o principal. */
  const setPrimary = (id: string, value: boolean) =>
    onChange(cards.map((card) => ({ ...card, primary: value ? card.id === id : false })));

  return (
    <section className="rounded-2xl border border-white/10 bg-surface/70 p-4">
      <h2 className="font-display text-xl tracking-wide text-white">BOTÕES</h2>
      <p className="mb-3 mt-0.5 text-xs text-white/40">
        Botão com URL preenchida aparece na página. Apague a URL para desativar sem perder a
        configuração.
      </p>

      <div className="space-y-2">
        {cards.map((card, index) => {
          const open = openId === card.id;
          const active = card.href.trim() !== '';

          return (
            <div
              key={card.id}
              className={`overflow-hidden rounded-xl border transition-colors ${
                active ? 'border-white/12 bg-white/[0.03]' : 'border-white/8 bg-white/[0.01]'
              }`}
            >
              <div className="flex items-center gap-1 p-2">
                <div className="flex shrink-0 flex-col text-white/30">
                  <button
                    type="button"
                    aria-label="Mover para cima"
                    onClick={() => move(index, -1)}
                    disabled={index === 0}
                    className="px-1 text-[10px] leading-3 transition hover:text-white disabled:opacity-20"
                  >
                    ▲
                  </button>
                  <button
                    type="button"
                    aria-label="Mover para baixo"
                    onClick={() => move(index, 1)}
                    disabled={index === cards.length - 1}
                    className="px-1 text-[10px] leading-3 transition hover:text-white disabled:opacity-20"
                  >
                    ▼
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setOpenId(open ? null : card.id)}
                  className="flex min-w-0 flex-1 items-center gap-2 px-1 py-1.5 text-left"
                >
                  <GripVertical size={14} className="shrink-0 text-white/20" />
                  <span
                    className={`truncate text-sm ${active ? 'text-white' : 'text-white/35 line-through'}`}
                  >
                    {card.title || 'Sem título'}
                  </span>
                  {card.primary && (
                    <span className="shrink-0 rounded-full bg-neon-cyan/20 px-2 py-0.5 text-[10px] uppercase tracking-wider text-neon-cyan">
                      principal
                    </span>
                  )}
                  {!active && <EyeOff size={13} className="shrink-0 text-white/30" />}
                  <ChevronDown
                    size={15}
                    className={`ml-auto shrink-0 text-white/40 transition-transform ${open ? 'rotate-180' : ''}`}
                  />
                </button>
              </div>

              {open && (
                <div className="space-y-3 border-t border-white/8 p-3">
                  <TextField
                    label="Título"
                    value={card.title}
                    onChange={(title) => update(card.id, { title })}
                  />

                  <SelectField
                    label="Palavra em destaque"
                    value={card.highlight}
                    options={highlightOptions(card.title)}
                    onChange={(highlight) => update(card.id, { highlight })}
                  />

                  <TextField
                    label="URL de destino"
                    value={card.href}
                    placeholder="https://… (vazio = botão oculto)"
                    hint={active ? 'Botão ativo e visível.' : 'Sem URL: este botão não aparece na página.'}
                    onChange={(href) => update(card.id, { href })}
                  />

                  <SelectField
                    label="Ícone"
                    value={card.icon}
                    options={iconOptions}
                    onChange={(icon) => update(card.id, { icon: icon as IconName })}
                  />

                  <ImageField
                    label="Foto de fundo"
                    value={card.backgroundImage}
                    section={card.id}
                    aspect="aspect-[1120/460]"
                    onChange={(backgroundImage) => update(card.id, { backgroundImage })}
                  />

                  <Toggle
                    label="Botão principal (maior, com borda cyan)"
                    checked={card.primary}
                    onChange={(value) => setPrimary(card.id, value)}
                  />

                  <TextField
                    label="Selo"
                    value={card.badge}
                    placeholder="ex: Agenda aberta — vazio esconde o selo"
                    onChange={(badge) => update(card.id, { badge })}
                  />

                  <div className="flex gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => duplicate(card)}
                      className="flex items-center gap-1.5 rounded-lg border border-white/12 px-3 py-2 text-xs text-white/70 transition hover:border-white/30 hover:text-white"
                    >
                      <Copy size={13} /> Duplicar
                    </button>
                    <button
                      type="button"
                      onClick={() => remove(card.id)}
                      className="flex items-center gap-1.5 rounded-lg border border-red-400/25 px-3 py-2 text-xs text-red-300 transition hover:bg-red-500/10"
                    >
                      <Trash2 size={13} /> Excluir
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <button
        type="button"
        onClick={() => {
          const card = newCard();
          onChange([...cards, card]);
          setOpenId(card.id);
        }}
        className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-white/20 py-2.5 text-xs text-white/60 transition hover:border-neon-purple/60 hover:text-white"
      >
        <Plus size={14} /> Adicionar botão
      </button>
    </section>
  );
}

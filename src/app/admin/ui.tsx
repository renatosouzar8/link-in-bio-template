'use client';

import { useId, useRef, useState } from 'react';
import Image from 'next/image';
import { ImageUp, Loader2 } from 'lucide-react';

const inputClass =
  'w-full rounded-xl border border-white/12 bg-white/[0.04] px-3 py-2.5 text-sm text-white outline-none transition placeholder:text-white/25 focus:border-neon-cyan/70';

// Espelha src/lib/config-store.ts (MAX_UPLOAD_BYTES) — não pode importar de lá,
// aquele módulo é 'server-only'. Checar aqui evita gastar uma requisição inteira
// só para descobrir que o arquivo é grande demais.
const MAX_UPLOAD_MB = 4;
const MAX_UPLOAD_BYTES = MAX_UPLOAD_MB * 1024 * 1024;

export function Section({
  title,
  hint,
  children,
}: {
  title: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-white/10 bg-surface/70 p-4">
      <h2 className="font-display text-xl tracking-wide text-white">{title}</h2>
      {hint && <p className="mb-3 mt-0.5 text-xs text-white/40">{hint}</p>}
      <div className={hint ? 'space-y-3' : 'mt-3 space-y-3'}>{children}</div>
    </section>
  );
}

export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-[11px] uppercase tracking-wider text-white/45">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-[11px] text-white/30">{hint}</span>}
    </label>
  );
}

export function TextField({
  label,
  value,
  onChange,
  placeholder,
  hint,
  type = 'text',
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  hint?: string;
  type?: string;
}) {
  return (
    <Field label={label} hint={hint}>
      <input
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className={inputClass}
      />
    </Field>
  );
}

export function TextArea({
  label,
  value,
  onChange,
  rows = 3,
  hint,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  rows?: number;
  hint?: string;
}) {
  return (
    <Field label={label} hint={hint}>
      <textarea
        value={value}
        rows={rows}
        onChange={(e) => onChange(e.target.value)}
        className={`${inputClass} resize-y`}
      />
    </Field>
  );
}

export function SelectField<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <Field label={label}>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as T)}
        className={`${inputClass} [&>option]:bg-surface`}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </Field>
  );
}

export function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  const id = useId();
  return (
    <div className="flex items-center justify-between gap-3 py-1">
      <label htmlFor={id} className="text-sm text-white/75">
        {label}
      </label>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
          checked ? 'bg-neon-cyan' : 'bg-white/15'
        }`}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all ${
            checked ? 'left-[1.375rem]' : 'left-0.5'
          }`}
        />
      </button>
    </div>
  );
}

export function ColorField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <Field label={label}>
      <div className="flex items-center gap-2">
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-10 w-12 shrink-0 cursor-pointer rounded-lg border border-white/15 bg-transparent"
        />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={`${inputClass} font-mono uppercase`}
        />
      </div>
    </Field>
  );
}

export function RangeField({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
}) {
  return (
    <Field label={`${label} — ${value}`}>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-[rgb(var(--c-cyan))]"
      />
    </Field>
  );
}

/** Upload para o Blob + campo de URL manual (fallback quando não há Blob store). */
export function ImageField({
  label,
  value,
  section,
  aspect = 'aspect-[16/7]',
  onChange,
}: {
  label: string;
  value: string;
  section: string;
  aspect?: string;
  onChange: (url: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function upload(file: File) {
    if (file.size > MAX_UPLOAD_BYTES) {
      setError(`Imagem acima de ${MAX_UPLOAD_MB} MB. Comprima ou redimensione antes de enviar.`);
      if (inputRef.current) inputRef.current.value = '';
      return;
    }

    setBusy(true);
    setError('');
    try {
      const form = new FormData();
      form.append('file', file);
      form.append('section', section);

      const res = await fetch('/api/admin/upload', { method: 'POST', body: form });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setError(data.error ?? `Falha no upload (status ${res.status}).`);
        return;
      }
      onChange(data.url);
    } catch {
      setError('Falha de rede no upload.');
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  }

  return (
    <Field label={label}>
      <div className={`relative mb-2 w-full overflow-hidden rounded-xl border border-white/12 bg-black/40 ${aspect}`}>
        {value ? (
          <Image src={value} alt="" fill unoptimized className="object-cover" />
        ) : (
          <div className="grid h-full place-items-center text-xs text-white/30">sem imagem</div>
        )}
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={busy}
          className="flex shrink-0 items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-xs text-white transition hover:border-neon-cyan/60 disabled:opacity-50"
        >
          {busy ? <Loader2 size={14} className="animate-spin" /> : <ImageUp size={14} />}
          Enviar
        </button>
        <input
          type="text"
          value={value}
          placeholder="ou cole a URL da imagem"
          onChange={(e) => onChange(e.target.value)}
          className={inputClass}
        />
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        hidden
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) upload(file);
        }}
      />

      {error && <p className="mt-1.5 text-xs text-red-300">{error}</p>}
    </Field>
  );
}

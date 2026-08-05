import 'server-only';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { DEFAULT_CONFIG, type SiteConfig } from '@/config/site.config';
import { parseConfig } from './parse-config';

const BLOB_PATH = 'config.json';
const LOCAL_PATH = path.join(process.cwd(), '.data', 'config.json');

const hasBlob = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN);

// ---------------------------------------------------------------- leitura

async function readRaw(): Promise<unknown | null> {
  if (hasBlob()) {
    const { list } = await import('@vercel/blob');
    const { blobs } = await list({ prefix: BLOB_PATH, limit: 100 });
    const found = blobs.find((blob) => blob.pathname === BLOB_PATH);
    if (!found) return null;
    // `?v=` derruba o CDN cache do Blob, que é agressivo por padrão.
    const res = await fetch(`${found.url}?v=${found.uploadedAt}`, { cache: 'no-store' });
    if (!res.ok) return null;
    return res.json();
  }

  // Dev local sem token: arquivo em disco.
  try {
    const text = await fs.readFile(LOCAL_PATH, 'utf8');
    // Editores e o PowerShell do Windows gravam UTF-8 com BOM, e o BOM quebra
    // o JSON.parse — a config seria descartada em silêncio.
    return JSON.parse(text.replace(/^﻿/, ''));
  } catch {
    return null;
  }
}

/**
 * Sempre lê a origem (Blob ou disco), sem camada de cache própria.
 * Site de baixo tráfego: a leitura direta é barata e elimina de vez o risco
 * de a home pública ficar presa numa versão antiga depois de publicar no /admin.
 */
export async function getConfig(): Promise<SiteConfig> {
  try {
    const raw = await readRaw();
    return raw === null ? DEFAULT_CONFIG : parseConfig(raw);
  } catch (error) {
    console.error('[config-store] falha ao ler a config, usando o default:', error);
    return DEFAULT_CONFIG;
  }
}

// ---------------------------------------------------------------- escrita

export async function saveConfig(input: unknown): Promise<SiteConfig> {
  const config = parseConfig(input);
  const body = JSON.stringify(config, null, 2);

  if (hasBlob()) {
    const { put } = await import('@vercel/blob');
    await put(BLOB_PATH, body, {
      access: 'public',
      contentType: 'application/json',
      addRandomSuffix: false,
      allowOverwrite: true,
      cacheControlMaxAge: 0,
    });
  } else {
    await fs.mkdir(path.dirname(LOCAL_PATH), { recursive: true });
    await fs.writeFile(LOCAL_PATH, body, 'utf8');
  }

  return config;
}

export async function resetConfig(): Promise<SiteConfig> {
  return saveConfig(DEFAULT_CONFIG);
}

// ---------------------------------------------------------------- imagens

const ALLOWED_MIME: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/avif': 'avif',
};

// Serverless Functions da Vercel cortam o corpo da requisição perto de 4.5 MB
// independente do que validarmos aqui — ficar abaixo evita um 413 sem JSON de erro.
export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;

export type UploadResult = { ok: true; url: string } | { ok: false; error: string };

export async function uploadImage(file: File, section: string): Promise<UploadResult> {
  const ext = ALLOWED_MIME[file.type];
  if (!ext) return { ok: false, error: 'Formato não aceito. Use JPG, PNG, WebP ou AVIF.' };
  if (file.size > MAX_UPLOAD_BYTES) return { ok: false, error: 'Imagem acima de 5 MB.' };

  const slug = section.replace(/[^a-z0-9-]/gi, '').toLowerCase() || 'img';
  const name = `images/${slug}-${Date.now()}.${ext}`;

  if (!hasBlob()) {
    // Sem Blob store não dá para persistir upload. Falha explícita em vez de silenciosa.
    return {
      ok: false,
      error:
        'Upload indisponível: crie um Blob store na Vercel (Storage → Create → Blob). Enquanto isso, cole a URL da imagem no campo.',
    };
  }

  const { put } = await import('@vercel/blob');
  const blob = await put(name, file, { access: 'public', addRandomSuffix: true });
  return { ok: true, url: blob.url };
}

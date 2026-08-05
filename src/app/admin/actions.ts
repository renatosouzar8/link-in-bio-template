'use server';

import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';
import { DEFAULT_CONFIG, type SiteConfig } from '@/config/site.config';
import { SESSION_COOKIE, verifySessionToken } from '@/lib/auth';
import { saveConfig } from '@/lib/config-store';

/**
 * Server Actions são endpoints públicos: o middleware não cobre o POST delas.
 * Por isso a sessão é revalidada aqui dentro, em toda escrita.
 */
async function assertSession() {
  const token = cookies().get(SESSION_COOKIE)?.value;
  if (!(await verifySessionToken(token))) {
    throw new Error('Sessão expirada. Faça login novamente.');
  }
}

export type SaveResult = { ok: true; config: SiteConfig } | { ok: false; error: string };

export async function publishConfig(input: unknown): Promise<SaveResult> {
  try {
    await assertSession();
    const config = await saveConfig(input);
    revalidatePath('/');
    return { ok: true, config };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : 'Falha ao salvar.' };
  }
}

export async function restoreDefaults(): Promise<SaveResult> {
  try {
    await assertSession();
    const config = await saveConfig(DEFAULT_CONFIG);
    revalidatePath('/');
    return { ok: true, config };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : 'Falha ao restaurar.' };
  }
}

/**
 * Sessão do /admin: cookie httpOnly com payload assinado em HMAC-SHA256.
 * Usa Web Crypto (não `node:crypto`) porque o middleware roda no edge runtime.
 */

export const SESSION_COOKIE = 'nariko_admin';
export const SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 7 dias

const encoder = new TextEncoder();

function secret(): string | null {
  const value = process.env.ADMIN_SESSION_SECRET;
  return value && value.length >= 16 ? value : null;
}

async function hmac(payload: string, key: string): Promise<string> {
  const cryptoKey = await crypto.subtle.importKey(
    'raw',
    encoder.encode(key),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const signature = await crypto.subtle.sign('HMAC', cryptoKey, encoder.encode(payload));

  const bytes = new Uint8Array(signature);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) binary += String.fromCharCode(bytes[i]);

  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/** Comparação de tempo constante — não vaza o prefixo correto pelo tempo de resposta. */
export function timingSafeEqual(a: string, b: string): boolean {
  const bufA = encoder.encode(a);
  const bufB = encoder.encode(b);
  // Comprimentos diferentes ainda percorrem o laço inteiro.
  let diff = bufA.length ^ bufB.length;
  const len = Math.max(bufA.length, bufB.length);
  for (let i = 0; i < len; i += 1) {
    diff |= (bufA[i] ?? 0) ^ (bufB[i] ?? 0);
  }
  return diff === 0;
}

export async function createSessionToken(): Promise<string | null> {
  const key = secret();
  if (!key) return null;
  const expiresAt = String(Date.now() + SESSION_MAX_AGE * 1000);
  return `${expiresAt}.${await hmac(expiresAt, key)}`;
}

export async function verifySessionToken(token: string | undefined): Promise<boolean> {
  const key = secret();
  if (!key || !token) return false;

  const separator = token.indexOf('.');
  if (separator === -1) return false;

  const expiresAt = token.slice(0, separator);
  const signature = token.slice(separator + 1);

  const expected = await hmac(expiresAt, key);
  if (!timingSafeEqual(signature, expected)) return false;

  const expiry = Number(expiresAt);
  return Number.isFinite(expiry) && expiry > Date.now();
}

/** O painel só sobe se as duas env vars existirem. Sem elas, /admin devolve instruções. */
export function adminIsConfigured(): boolean {
  const password = process.env.ADMIN_PASSWORD;
  return Boolean(secret()) && Boolean(password && password.length >= 8);
}

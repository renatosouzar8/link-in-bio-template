import { NextResponse, type NextRequest } from 'next/server';
import {
  SESSION_COOKIE,
  SESSION_MAX_AGE,
  adminIsConfigured,
  createSessionToken,
  timingSafeEqual,
} from '@/lib/auth';

export const runtime = 'nodejs';

/**
 * Rate limit em memória. Em serverless o estado é por instância, então isso freia
 * força bruta ingênua mas não é uma barreira forte — a senha é que precisa ser boa.
 */
const attempts = new Map<string, { count: number; resetAt: number }>();
const MAX_ATTEMPTS = 5;
const WINDOW_MS = 10 * 60 * 1000;

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = attempts.get(ip);

  if (!entry || now > entry.resetAt) {
    attempts.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }

  entry.count += 1;
  return entry.count > MAX_ATTEMPTS;
}

export async function POST(request: NextRequest) {
  if (!adminIsConfigured()) {
    return NextResponse.json(
      { error: 'Painel não configurado: defina ADMIN_PASSWORD e ADMIN_SESSION_SECRET.' },
      { status: 503 },
    );
  }

  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'local';
  if (rateLimited(ip)) {
    return NextResponse.json(
      { error: 'Muitas tentativas. Espere 10 minutos.' },
      { status: 429 },
    );
  }

  let password = '';
  try {
    const body = await request.json();
    password = typeof body?.password === 'string' ? body.password : '';
  } catch {
    return NextResponse.json({ error: 'Requisição inválida.' }, { status: 400 });
  }

  if (!timingSafeEqual(password, process.env.ADMIN_PASSWORD ?? '')) {
    return NextResponse.json({ error: 'Senha incorreta.' }, { status: 401 });
  }

  const token = await createSessionToken();
  if (!token) {
    return NextResponse.json({ error: 'ADMIN_SESSION_SECRET ausente.' }, { status: 503 });
  }

  attempts.delete(ip);

  const response = NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_MAX_AGE,
  });
  return response;
}

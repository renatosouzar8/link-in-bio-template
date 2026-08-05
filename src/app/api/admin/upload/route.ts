import { NextResponse, type NextRequest } from 'next/server';
import { uploadImage } from '@/lib/config-store';

export const runtime = 'nodejs';

// O middleware já barrou quem não tem sessão válida antes de chegar aqui.
export async function POST(request: NextRequest) {
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: 'Envio inválido.' }, { status: 400 });
  }

  const file = form.get('file');
  const section = String(form.get('section') ?? 'img');

  if (!(file instanceof File) || file.size === 0) {
    return NextResponse.json({ error: 'Nenhum arquivo recebido.' }, { status: 400 });
  }

  try {
    const result = await uploadImage(file, section);
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }
    return NextResponse.json({ url: result.url });
  } catch (error) {
    // Sem isso, uma falha do SDK do Blob vira página de erro HTML — o client não
    // consegue mostrar o motivo real e cai num "Falha no upload." genérico.
    console.error('[admin/upload] falha inesperada:', error);
    const message = error instanceof Error ? error.message : 'Erro desconhecido.';
    return NextResponse.json({ error: `Falha no upload: ${message}` }, { status: 500 });
  }
}

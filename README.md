# Modelo — landing "link in bio" com painel admin

Base reutilizável para landings de profissionais (barbeiro, nail designer, tatuador, personal,
qualquer nicho que viva de agendamento + redes sociais).

Next.js 14 (App Router) + Tailwind + TypeScript. Deploy na Vercel. O cliente edita textos, fotos,
links, cores e a ordem dos botões por um painel `/admin` protegido por senha — sem redeploy.

> **Não é um site pronto.** É o motor pronto. A identidade visual é redesenhada a cada cliente.
> A arquitetura está documentada em [CLAUDE.md](CLAUDE.md) — leia antes de mexer.

## Gerar um site novo a partir daqui

Use a skill `link-in-bio` no Claude Code, que automatiza o processo:

```
/link-in-bio  cliente: Studio Marina, nicho: nail designer,
              visual: rosa queimado + off-white, tipografia serifada
```

Ou manualmente:

```bash
git clone https://github.com/renatosouzar8/link-in-bio-template.git nome-do-cliente
```

Depois: remova o `.git`, inicie um repo novo, `npm install`, e reescreva **só a camada de pele**
(a tabela está no [CLAUDE.md](CLAUDE.md)).

## Rodar localmente

```bash
npm install
```

```bash
npm run dev
```

http://localhost:3000 — a landing. `/admin` — o painel.
Copie `.env.example` para `.env.local` e preencha as duas variáveis para o painel funcionar.

Sem `BLOB_READ_WRITE_TOKEN`, a config é gravada em `.data/config.json` no disco — dá para
desenvolver e testar o painel inteiro offline, menos o upload de imagem.

## Verificar

```bash
npm run build
```

```bash
pwsh -File scripts/smoke.ps1
```

## Publicar na Vercel

1. Importar o repo na Vercel.
2. **Storage → Create Database → Blob → escolher acesso `Public`.**
   O modo de acesso **não pode** ser alterado depois de criado. Errar aqui custa criar outra store.
3. **Settings → Environment Variables:**
   - `ADMIN_PASSWORD` (mín. 8 caracteres)
   - `ADMIN_SESSION_SECRET` (mín. 16 caracteres, aleatória)

   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```
4. **Redeploy** — env var só entra em vigor num build novo.
5. No `/admin` → seção SEO, ajustar a URL do site para o domínio final.

Enquanto as env vars não existirem, `/admin/login` mostra as instruções em vez do formulário.

## O que o painel edita

Identidade · Avatar e topo · Redes sociais · Botões · Rodapé · Tema (color picker) · SEO.

**O liga/desliga de cada botão é a própria URL:** preenchida, o botão aparece; vazia, some da
página mas continua salvo no painel. Vale igual para os ícones de rede social.

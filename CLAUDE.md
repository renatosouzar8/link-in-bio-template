# Arquitetura — landing "link in bio" com painel admin

Next.js 14 (App Router) + Tailwind + TypeScript, deploy na Vercel, config editável em runtime
por um painel `/admin` protegido por senha.

## As duas camadas

Toda mudança cai em uma das duas. Saber em qual evita quebrar o que já funciona.

### Motor — não mexa sem motivo

| Arquivo | Papel |
|---|---|
| `src/lib/config-store.ts` | lê e grava a config (Vercel Blob, ou disco no dev local) |
| `src/lib/parse-config.ts` | normaliza e sanitiza toda config que entra |
| `src/lib/auth.ts` | sessão do admin (HMAC via Web Crypto) |
| `src/middleware.ts` | protege `/admin/*` e `/api/admin/*` |
| `src/app/api/admin/*` | login, logout, upload de imagem |
| `src/app/admin/*` | o painel inteiro |

Esse conjunto já passou por depuração em produção. As armadilhas conhecidas estão listadas no fim
deste arquivo — quase toda "melhoria" óbvia nele reintroduz um bug já resolvido.

### Pele — é aqui que se personaliza

| Arquivo | O que controla |
|---|---|
| `src/config/site.config.ts` | `DEFAULT_CONFIG`: dados do cliente e valores de fábrica |
| `tailwind.config.ts` | cores do tema, sombras neon, animações |
| `src/app/layout.tsx` | fontes (`next/font/google`) |
| `src/app/globals.css` | CSS vars do tema, brilho ambiente |
| `src/components/SiteView.tsx` | composição e ordem das seções |
| `src/components/{Header,ProfileAvatar,SocialIcons,LinkCard,Footer}.tsx` | forma de cada peça |
| `public/images/*.svg` | arte placeholder |

## Fluxo da configuração

```
DEFAULT_CONFIG (git)  ──fallback──┐
                                  ├──> parseConfig() ──> SiteConfig ──> SiteView
config.json (Vercel Blob) ────────┘
        ▲
        └── gravado pelo /admin
```

`getConfig()` lê sempre a origem, sem cache próprio. `parseConfig()` normaliza campo a campo: se
o blob sumir, vier corrompido ou faltar um campo, cai no default em vez de derrubar o site.

**Regra dos botões:** `href` vazio = botão oculto na landing. É o liga/desliga do painel, e vale
igual para os ícones de rede social.

**Tema:** as cores viram CSS vars em canais RGB (`--c-purple: 168 85 247`) porque o Tailwind
precisa desse formato para o `<alpha-value>` funcionar (`bg-neon-purple/40`). `hexToRgbChannels()`
faz a conversão; `themeVars()` monta o objeto de style.

**`SiteView`** é usado pela home pública **e** pelo preview do admin — o que se vê no painel é o
componente real. A prop `preview` desliga `priority`/otimização de imagem e esconde o menu.

## Segurança

- Cookie `httpOnly` + `secure` + `sameSite=lax`, assinado em HMAC-SHA256, 7 dias.
- Senha comparada em tempo constante; rate limit de 5 tentativas / 10 min por IP.
- Server Actions **revalidam a sessão por dentro** — o middleware não cobre o POST delas.
- `safeHref()` aceita só `http(s)`, `mailto:` e `tel:`. `javascript:` é descartado.
- Upload: JPG/PNG/WebP/AVIF até 4 MB.
- `next.config.mjs` só permite imagem remota de `*.public.blob.vercel-storage.com`.

## Verificação

```bash
npm run build
```

```bash
pwsh -File scripts/smoke.ps1
```

O smoke test sobe o dev server e checa: home responde, `/admin` redireciona sem cookie, senha
errada dá 401, senha certa entra, `javascript:` é descartado e campo ausente cai no default.

## Armadilhas conhecidas

Cada item aqui já custou tempo de depuração real.

1. **Blob store precisa nascer Public.** O modo de acesso **não pode** ser alterado depois de
   criado — se errar, é criar outra store e reconectar ao projeto.
2. **Env var só entra em build novo.** Depois de cadastrar na Vercel, redeploy obrigatório.
3. **`/` e `/admin/login` são `force-dynamic`.** Se virarem estáticas, congelam a config e as env
   vars do momento do build — publicar no admin deixa de aparecer no site.
4. **Upload teto de 4 MB.** Serverless da Vercel corta o corpo da requisição perto de 4,5 MB.
5. **Rota de upload precisa de try/catch.** Sem ele, exceção do SDK vira página HTML que o cliente
   não consegue parsear, e sobra um erro genérico sem pista.
6. **`auth.ts` usa Web Crypto, não `node:crypto`.** O middleware roda no edge runtime.
7. **`remotePatterns` restrito ao domínio do Blob.** Curinga `**` transformaria o site em proxy de
   imagem para a internet inteira.
8. **Nomes de ícone do `lucide-react` variam por versão.** Confira em
   `node_modules/lucide-react/dist/esm/icons/` antes de importar.
9. **O fallback em `.data/` é só para dev local.** Em produção ele falha de propósito: o
   filesystem da Vercel é somente leitura.
10. **`ui.tsx` duplica `MAX_UPLOAD_BYTES`** de propósito — é client component e não pode importar
    de `config-store.ts`, que é `server-only`. Alterar um exige alterar o outro.

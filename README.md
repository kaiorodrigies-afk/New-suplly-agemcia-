# New Supply Agency — Cloudflare Pages + D1 + R2

Projeto estático com painel privado e API em Cloudflare Pages Functions. A loja pública lê os produtos pela API; o painel exige sessão assinada por `ADMIN_PASSWORD` no servidor. Fotos ficam no R2; dados ficam no D1.

## Recursos necessários no Cloudflare
1. Crie um banco D1 chamado `new-supply-db`.
2. Crie um bucket R2 chamado `new-supply-images`.
3. No `wrangler.toml`, substitua `COLE_AQUI_O_DATABASE_ID_DO_D1` pelo ID real do D1.
4. Execute a migration `migrations/0001_create_products.sql` no D1 (ou `npx wrangler d1 migrations apply new-supply-db --remote`).
5. Configure `ADMIN_PASSWORD` como **Secret** do projeto Pages. Exemplo via Wrangler: `npx wrangler pages secret put ADMIN_PASSWORD --project-name new-supply-agency` e cole a chave secreta escolhida quando o terminal solicitar.
6. Conecte o repositório GitHub ao Cloudflare Pages. Build command vazio; diretório de saída `.`; diretório raiz vazio. O projeto precisa publicar a pasta `functions/` junto com os arquivos estáticos.
7. Configure os bindings no projeto Pages: D1 binding `DB` apontando para `new-supply-db`; R2 binding `IMAGES` apontando para `new-supply-images`. Faça novo deploy após configurar.

## Acesso
- Loja: `/`
- Painel: `/admin.html`
- A senha nunca é colocada no HTML ou no GitHub. A sessão é HttpOnly, Secure, SameSite=Strict e expira em 8 horas.

## Observações
- A API pública retorna somente dados de produtos. Escrita, upload e exclusão exigem sessão administrativa.
- O número do Kaio e o número do Eduardo estão no `index.html`; revise os dois antes de publicar, se necessário.
- Este projeto usa D1 e R2; sem os bindings e migration o catálogo não funcionará. Não cole a chave secreta em arquivo público, no GitHub ou no código-fonte.

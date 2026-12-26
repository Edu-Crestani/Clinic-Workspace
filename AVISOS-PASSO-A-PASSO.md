# Ativar os avisos do dia

## 1. Criar a tabela de aparelhos
No Supabase, abra **SQL Editor**, cole o conteúdo de `supabase-notificacoes.sql` e clique em **Run**.

## 2. Gerar as chaves de envio (uma vez só)
No computador, com Node.js instalado, rode:

    npx web-push generate-vapid-keys

Ele mostra duas chaves: **Public Key** e **Private Key**.

- A **Public Key** vai no `index.html`, no lugar de `SUA_CHAVE_PUBLICA_VAPID` (dentro de `CONFIG.vapid`).
- A **Private Key** nunca vai para o site. Ela só vai para o Supabase (passo 4).

Depois de trocar a chave pública no `index.html`, suba o site de novo no GitHub.

## 3. Criar a função que envia os avisos
No Supabase, abra **Edge Functions**, clique em **Deploy a new function** (ou **New function**), dê o nome `avisos-do-dia` e cole o conteúdo de `supabase/functions/avisos-do-dia/index.ts`.

## 4. Guardar as chaves no Supabase
Em **Edge Functions > Secrets** (ou **Project Settings > Edge Functions**), crie:

- `VAPID_PUBLIC_KEY` = a Public Key do passo 2
- `VAPID_PRIVATE_KEY` = a Private Key do passo 2

As variáveis `SUPABASE_URL` e `SUPABASE_SERVICE_ROLE_KEY` já existem automaticamente.

## 5. Agendar o envio diário
No Supabase, abra **Integrations > Cron** (ou **Database > Cron Jobs**), crie um job para a função `avisos-do-dia`, com o horário `0 10 * * *`. Isso equivale a **07:00 de Brasília**.

## 6. Ativar no celular
Abra o app instalado, vá em **Área da profissional**, toque em **Ativar avisos** e aceite a permissão.

- **Android (Chrome):** funciona direto.
- **iPhone:** só funciona com o app instalado pela **Tela de Início** (iOS 16.4 ou mais novo).

## Teste
Depois de ativar, rode o job manualmente no painel do Cron. Se houver atendimentos marcados para hoje, o aviso deve aparecer no aparelho.

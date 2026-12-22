# Avisos grátis de amigos no Android

O app usa Firebase Cloud Messaging (FCM) para entrega e um Cloudflare Worker + KV no plano Free para autenticar o remetente e guardar os tokens dos aparelhos. Não usa Cloud Functions, cartão ou plano pago. O Worker e a URL pública estão configurados em produção. O usuário ativa os avisos pelo botão da aba Amigos no APK.

## Limites e custo

- O FCM não cobra pela entrega de notificações.
- O Worker Free inclui 100.000 requisições por dia. O KV Free inclui 100.000 leituras e 1.000 gravações por dia. Ao atingir os limites, chamadas podem falhar; não há upgrade automático de plano.
- Cada desafio valida a conta e a amizade, consulta os tokens e aplica um limite de 20 desafios por remetente por hora. Mensagens têm limite de 40 avisos por remetente por hora. O rate limit é uma proteção básica; o KV não oferece incremento atômico e não serve como controle financeiro.
- Para manter custo zero, mantenha o projeto Firebase no plano Spark e a Cloudflare no Workers Free. O app não muda os planos nem habilita faturamento; se o Firestore chegar à cota grátis do Spark, as operações param até o limite reiniciar. Nenhuma função paga do Firebase é usada.

## Configuração uma vez, no plano grátis

1. Crie/acesse uma conta no plano Free da Cloudflare, instale Node.js 22 ou posterior e autentique o Wrangler com `npx wrangler@4 login`.
2. Abra um terminal na pasta `push` e crie um namespace: `npx wrangler@4 kv namespace create PUSH_TOKENS`.
3. Copie o `id` retornado para `kv_namespaces[0].id` em `wrangler.jsonc`.
4. No Google Cloud Console do projeto Firebase `brutalchess`, habilite a Firebase Cloud Messaging API e crie uma conta de serviço com a função **Firebase Cloud Messaging API Admin**. Gere a chave JSON e mantenha-a fora do repositório.
5. Configure os segredos localmente. O primeiro é a chave web pública já usada pelo app; o segundo é o JSON privado da conta de serviço:

   ```text
   npx wrangler@4 secret put FIREBASE_WEB_API_KEY
   npx wrangler@4 secret put FIREBASE_SERVICE_ACCOUNT_JSON
   ```

   Cole os valores apenas no terminal interativo do Wrangler. Não os envie por chat, não os salve em arquivos versionados e não os coloque no app.
6. Publique: `npx wrangler@4 deploy`. O comando mostrará uma URL `*.workers.dev`.
7. Coloque essa URL, sem barra final, em `push-config.js`, por exemplo:

   ```js
   window.BC_PUSH_ENDPOINT = 'https://brutalchess-push.seu-subdominio.workers.dev';
   ```

8. Publique o site. O APK precisa ter o plugin Android de FCM e `google-services.json` do projeto `brutalchess`; o build Android mais recente já inclui ambos.

## Privacidade e comportamento

- O app só pede a permissão Android quando a pessoa toca em **Ativar avisos**, na aba Amigos. Não pede permissão ao abrir o app nem ao iniciar uma partida.
- O Worker exige uma sessão válida do Firebase, verifica a amizade no Firestore com as regras existentes e só então envia aviso de desafio ou mensagem. Mensagens comuns têm texto genérico no push: o conteúdo da conversa não é enviado ao FCM. Curtidas e comentários não geram push.
- O token FCM fica no KV por até 60 dias. O app pede a remoção ao sair; se estiver offline, o token expira em até 60 dias. Tokens que o FCM invalidar são removidos. Se a permissão for negada ou o endpoint ficar vazio, o desafio dentro do app continua funcionando.
- Ao tocar na notificação, o app abre Amigos e a conversa de quem enviou o desafio ou a mensagem.
- O Worker permite chamadas apenas a partir de `https://gustavosigma.github.io`. Para trocar o domínio público do app, altere `ORIGIN` em `worker.mjs` e publique de novo.

## Verificações locais

Na raiz do repositório: `node --test push/worker.test.mjs`. O teste usa mocks e não envia notificações reais.

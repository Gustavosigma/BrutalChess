# Avisos grátis de amigos (Android e navegador)

O app usa Firebase Cloud Messaging (FCM) para entrega e um Cloudflare Worker + KV no plano Free para autenticar o remetente e guardar os tokens dos aparelhos. Não usa Cloud Functions, cartão ou plano pago. O Worker e a URL pública estão configurados em produção. O usuário ativa os avisos pelo botão da aba Amigos no APK.

## Limites e custo

- O FCM não cobra pela entrega de notificações.
- O Worker Free inclui 100.000 requisições por dia. O KV Free inclui 100.000 leituras e 1.000 gravações por dia. Ao atingir os limites, chamadas podem falhar; não há upgrade automático de plano.
- Cada aviso valida a conta e a amizade (ou o pedido pendente, no caso de pedido de amizade) e aplica limites por remetente por hora: 120 mensagens, 20 desafios, 20 pedidos aceitos, 20 pedidos de amizade e 6 testes. Os contadores ficam no Durable Object do remetente (atômico e sem gastar as 1.000 gravações/dia do KV Free); o KV só é usado como reserva.
- Endpoints: `/register`, `/unregister`, `/message`, `/challenge`, `/challenge/*`, `/accepted`, `/request` e `/test` (manda um aviso só para os aparelhos da própria conta).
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

## Web Push (site/PWA)

- No navegador, o botão **Ativar avisos** (aba Amigos ou barra da conversa) pede a permissão, registra o `sw.js` e obtém um token FCM com `firebase-messaging-compat` (chave VAPID padrão do FCM; para usar a do projeto, defina `window.BC_PUSH_VAPID_KEY` em `push-config.js` com a chave pública de Firebase Console › Configurações do projeto › Cloud Messaging › Certificados push da Web). O `sw.js` mostra a notificação e, ao tocar, abre a conversa.
- iPhone só recebe Web Push com o site instalado na Tela de Início (iOS 16.4+).

## Privacidade e comportamento

- O app só pede a permissão quando a pessoa toca em **Ativar avisos** (aba Amigos ou barra da conversa). Não pede permissão ao abrir o app nem ao iniciar uma partida.
- O Worker exige uma sessão válida do Firebase, verifica a amizade no Firestore com as regras existentes e só então envia aviso de desafio ou mensagem. O push leva o nome público do remetente (lido do perfil dele pelo Worker), a foto pequena que o app dele enviou em `/photo` e um trecho da mensagem (até 240 caracteres), só para o amigo que a recebeu. O Worker não guarda o texto. A foto fica no KV por até 120 dias, num endereço com o hash do conteúdo. APKs novos se registram com `rich: 1`, recebem só dados e desenham a notificação (`apk/java/BcMessagingService.java`), respeitando a opção de esconder conteúdo na tela de bloqueio. Curtidas e comentários não geram push.
- O token FCM fica no KV por até 60 dias. O app pede a remoção ao sair; se estiver offline, o token expira em até 60 dias. Tokens que o FCM invalidar são removidos. Se a permissão for negada ou o endpoint ficar vazio, o desafio dentro do app continua funcionando.
- Ao tocar na notificação, o app abre Amigos e a conversa de quem enviou o desafio ou a mensagem.
- O Worker permite chamadas apenas a partir de `https://gustavosigma.github.io`. Para trocar o domínio público do app, altere `ORIGIN` em `worker.mjs` e publique de novo.

## Entregue (dois traços)

- Cada push de mensagem leva um endereço assinado (`/photo/{remetente}/{hash}?r=…`). O aparelho que recebe o push abre esse endereço, mesmo com o app fechado, e isso marca a mensagem como entregue. O APK v102 já abre o endereço da foto ao receber, então não precisa de versão nova; no site quem abre é o `sw.js`.
- Com o app aberto, ele confirma por `/received`. O remetente consulta `/delivered` só enquanto a última mensagem está com um traço e a conversa está à vista.
- Aceite do FCM não conta como entregue. Quem não ativou os avisos só confirma ao abrir o app.
- O Durable Object do remetente guarda apenas a hora da última mensagem entregue a cada amigo.

## Verificações locais

Na raiz do repositório: `node --test push/worker.test.mjs`. O teste usa mocks e não envia notificações reais.

# Firebase (site público, login Google)
Projeto: brutalchess · Auth Google ativo · domínio gustavosigma.github.io (confirmar)
```js
const firebaseConfig={apiKey:"AIzaSyBGhk-s-aMQNqOziSY9Lyij53VD8mAwOpY",authDomain:"brutalchess.firebaseapp.com",projectId:"brutalchess",storageBucket:"brutalchess.firebasestorage.app",messagingSenderId:"280262048389",appId:"1:280262048389:web:c4692ef53a54799ab207ec",measurementId:"G-5R0MS19JP4"};
```
Pendente: Firestore criado? regras; integrar no site (Claude link = só dono; GitHub Pages = público com Google).

## Amigos (aba #amigos) — o que o dono precisa fazer
1. Firestore ativo (modo produção). 2. Publicar `dev/firestore.rules` (Console > Firestore > Regras), já com saves, usernames, profiles, freq, fr, chats.
3. Domínio do site em Auth > Authorized domains. Sem login a aba funciona só local (lista salva no aparelho, sem chat).

## Social (Início + gaveta de amigos) — dono precisa
1. Publicar de novo `dev/firestore.rules` (novas coleções: posts (+/c comentários), rl (limite: 1 post/20 s, 1 comentário/5 s), nt (avisos só entre amigos); perfil ganhou cr, sk, g).
2. Criar índice composto `posts`: a (Asc) + t (Desc) — o próprio console mostra o link no 1º erro; sem ele o feed cai num modo sem ordenação.
3. Posts são legíveis por qualquer usuário logado (conteúdo curto: conquistas e notas até 140 caracteres). Listeners só com Início/Amigos/gaveta abertos.

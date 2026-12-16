# Firebase (site público, login Google)
Projeto: brutalchess · Auth Google ativo · domínio gustavosigma.github.io (confirmar)
```js
const firebaseConfig={apiKey:"AIzaSyBGhk-s-aMQNqOziSY9Lyij53VD8mAwOpY",authDomain:"brutalchess.firebaseapp.com",projectId:"brutalchess",storageBucket:"brutalchess.firebasestorage.app",messagingSenderId:"280262048389",appId:"1:280262048389:web:c4692ef53a54799ab207ec",measurementId:"G-5R0MS19JP4"};
```
Pendente: Firestore criado? regras; integrar no site (Claude link = só dono; GitHub Pages = público com Google).

## Amigos (aba #amigos) — o que o dono precisa fazer
1. Firestore ativo (modo produção). 2. Publicar `dev/firestore.rules` (Console > Firestore > Regras), já com saves, usernames, profiles, freq, fr, chats.
3. Domínio do site em Auth > Authorized domains. Sem login a aba funciona só local (lista salva no aparelho, sem chat).

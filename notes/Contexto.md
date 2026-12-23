---
tags: [brutalchess, contexto]
atualizado: 2026-12-02
---
# Contexto atual (ler primeiro)

> **REGRA DO DONO:** após /clear, o contexto vem SÓ destas notas ([[Contexto]] → [[Sessão 02-12]] → [[Pedidos]]). Nunca reler o transcript/chat inteiro.

Estado do projeto para retomar sem reler código nem conversa. Pedidos e status em [[Pedidos]]. Próximos passos em [[Roadmap]]. Mapa geral em [[BrutalChess]].

## Preferências do Gustavo (regras fixas)
- Português, direto, economia de tokens. Registrar toda ordem em [[Pedidos]].
- **Não desenhar arte própria** nem inventar personagem/logo. Usar arte dele ou IA (Figma/ForgeGUI) no estilo aprovado.
- **Não mudar o lobo Fenrir** (estilo dele é o certo); só melhorar animação. Folha nova do Figma foi rejeitada.
- **Não trocar o tabuleiro 3D animado da home** por imagem (imagem dos reis foi rejeitada).
- Retratos dos bots: estilo **vetor adulto igual ao retrato do Gustavo** (`gem/c_full.png`): traço fino, olhos naturais, cores calmas, fundo ardósia, **sem mãos**. Lia já está assim (`fig2/lia.png`).
- Sem foto de pessoa real, sem personagens com direitos (One Piece só como referência de acessório).
- Peças "Tripulação" = Staunton de madeira + 1 acessório cada (referência dele).
- Visual: nada de "cara de IA": sem caixinhas por tudo, preferir layout aberto com linhas finas; grafite + laranja; animações sutis; texto nítido (sem filter em texto com gradiente).
- Voz: blips suaves só na home (30–90 s), tutorial e chat; professor das aulas com voz calma (Web Speech).
- Honestidade: nada de disfarçar Lichess como jogadores do site.

## Fluxo de trabalho (Claude)
- **Atual (23/12):** fonte `dev/index.full.html` → `python3 dev/split.py`. A linha abaixo é histórica.
- Fonte: `scratchpad/src4.html` → `python3 build3.py` → `/home/user/xeque-lab/index.html` → copiar para repo `index.html` e `dev/src.html`.
- Patches: `patchNN.py` com `R(a,b)` (troca exata). Teste: Playwright em `localhost:8765` (servidor `python3 -m http.server 8765` na pasta xeque-lab; precisa reiniciar após reinício da sessão). Hook de teste: `__ev("código")`.
- Push: `git pull --rebase` antes (Action de notícias). Publicar artifact https://claude.ai/artifact/A7nZTcfwMRyVJbHdY7EnrH.
- `AVER` (cache): hoje `162`. Retratos: `dev/addport.py <ids>` lê `fig2/<id>.png` (ou `fig/`), recorta 4 painéis n/h/t/s.
- Créditos: Figma AI renova diariamente 00:00 UTC; ForgeGUI volta 08/12. Agendado 30/11 00:10 UTC: retratos estilo novo (`dev/p2.txt`).

## Sistemas principais (nomes no código)
- Partida: `PL`, `startGame`, `playMove(m,remote)`, `botMove`, `gameOver`, `postRow`, pré-lances em fila `PL.preQ`/`preRun`/`b.vState` (até 3, roque arrastando rei na torre), acréscimo `PL.inc`/`addInc`, estrelas `plStarN`, rating vs bots `S.cr` (teto bot+150), força dos bots `mkBot` (tol em centipeões, pb erro raro).
- Extras: Xadrez 960 `fen960`, bot surpresa, bot do dia `botDay`/`S.bdDone`, modo cego `bPlay.hide`, avaliação `EV`/`plEval` (TVE), modo foco `body.focusmode`, atalhos F H U B E Z M, abertura ao vivo `openNow`, sequência `S.wst`/`S.wstBest`, frase do dia `QUOTES`.
- Online: `NET`; Rápida sem login (PeerJS fila `brutalchess-q-<min>`), Amigos por @usuário (`S.uname`, `S.friends`, presença `brutalchess-u-*`), Link (`?sala=`), Lichess (OAuth board:play `bc_lit`, `liSeek`, `liAI` níveis 1–8, rated opcional, retoma partida `bc_lgid`). Reconexão ao voltar do segundo plano. Foto do adversário via `pic`.
- Perfil: foto própria `S.avImg`, avatar animado `.myav-anim`. Raio-X: contas salvas `S.xs`, cartão oficial `xPfCard`, reanálise rápida `xRe`, cede a vez à tela.
- Análise: profundidade 20 (Máxima 24), nuvem Lichess `cloudEv`, até 4 motores, limite de tempo por lance.
- Fenrir: chat com IA real (Pollinations `/openai`, 3 tentativas) + reserva local `AIX`; dicas `TIPS2` por nível; toque na home `WOLFSEQ`; sons `wolfSfx`.
- Tutorial: por nível `TSTEPS` (`lv`, `tl`), iniciante com 10 aulas jogáveis (`panel:'mini'`).
- Aulas `LESSONS` (+6 táticas: promo, en passant, garfo, cravada, espeto, descoberto). Damas: `DMVAR` variantes, `DMB` 8 bots, `DMLES` aulas, rating `S.dmr`.
- REGRA: só usar agentes quando o dono pedir explicitamente (consomem muito).

## Atualização 02/12 (resumo completo em [[Sessão 02-12]])
- SP (scratchpad) = `/tmp/claude-0/-home-user/62e09c38-19d4-5d89-a92f-97c5b5fa43ab/scratchpad`. Se sumir: `cp dev/src.html SP/src4.html` e `cp dev/{build3.py,openings.js,clsicons.json,mascot4.json} SP/` (precisa `node_modules/lucide-static` no SP: `npm i lucide-static`).
- Análise: Stockfish 19 NNUE lite (`stockfish19.js/.wasm`, fallback antigo), busca por nós (determinística), `evalTwo` 2 passadas, livro 12.460 posições, modelo de pontos esperados. Sem precisão oficial do Chess.com (dono rejeitou cópia).
- Símbolos definitivos: ! = Excelente (`great`), 👍 = Ótimo (`excellent`), Livro, Chance Perdida. `CL` ordem interna (não mexer); `CLORD` ordem de exibição.
- Agentes: dono reclamou do gasto (6 em paralelo ≈ 2,2M tokens). Só criar/retomar com pedido explícito, 1 por vez, avisando custo. Regras para agentes: `dev/AGENTS_BRIEF.md`.

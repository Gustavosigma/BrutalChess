---
tags: [brutalchess, handoff]
---
# Prompt para colar na nova sessão

```
Projeto BrutalChess (repo Gustavosigma/BrutalChess). Antes de tudo leia SÓ: CLAUDE.md, notes/Pendentes.md, notes/Contexto.md e notes/Sessão 09-12.md (pipeline, regras e estado). Não releia chats antigos.

Meu jeito: português, curto, direto, sem enrolação, economia de tokens. Sem agentes (gastam muito limite) — faça você mesmo, um tema por vez, testando (Playwright, PC 1133x720/1440x900 e celular 360x720) e dando commit+push ao fim de cada tema. Registre cada entrega em notes/Pedidos.md e risque em notes/Pendentes.md. Não apague o painel PREVIA_FX nem dev/art. Visual estilo chess.com: maduro, profissional, sem cara de IA, sem poluição visual.

Corrija nesta ordem:
1. ANÁLISE fiel ao chess.com e precisa: Stockfish 19 wasm com profundidade boa e cache por FEN; classificação por perda de win% (win% = 50+50*(2/(1+exp(-0.00368208*cp))-1); melhor 0, excelente <2%, bom <5%, imprecisão <10%, erro <20%, capivarada ≥20%); brilhante = melhor/quase melhor lance que sacrifica material (não em posição já totalmente ganha, não em recaptura trivial); ótimo = único lance; perdeu = não punir erro do rival; teórico pelo livro; precisão estilo Lichess. Validar com a Partida da Ópera (Morphy) — Nxb5, Rxd7, Qb8+ devem sair brilhantes. Fenrir: parar de repetir frases e ficar MUDO ao analisar/assistir partidas que não são do usuário.
2. AULAS (trilha #aberturas/#lrTrail e lição #learnRun): usar a paleta do próprio BrutalChess (vars do :root), nada de cores à parte; ficar melhor que o Learn do chess.com, PC e celular.
3. PUZZLES PC: refazer harmonioso estilo chess.com (tabuleiro grande, painel direito mesma altura com coach+balão, rating/sequência/progresso, botões Dica/Solução/Próximo) + tela "Você completou o nível N!". Pode olhar a branch ag-pz só como referência (não revisada).
4. INÍCIO e TABULEIRO: tirar toda cara de IA (gradientes/brilhos/emojis/textos de marketing), Início limpo estilo chess.com; tabuleiro mais profissional (coordenadas, destaques, pontos de lance).
5. BOTS: força real por rating, erros humanos nos fracos, tempo de pensar natural, personalidade e falas próprias sem repetir.
6. PERSONAGENS novos: recortar dev/art/personagens/grupo1.png e grupo2.jpg (4 pessoas × 8 expressões) em avatares/bots com expressões.
7. SEGURANÇA e caça de bugs em todas as telas (XSS em innerHTML com nomes/chat/PGN, JSON.parse seguro, links noopener, erros de console, overflow).

Comece pelo item 1.
```

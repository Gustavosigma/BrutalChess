---
tags: [brutalchess, referencia, chesscom]
atualizado: 2026-12-16
---
# Chess.com — referência medida ao vivo (Edge, visitante)

Medido com Edge + Playwright (CDP) em 16/12. Valores são do site real, não estimados. Voltar para [[Pendentes]].

## Tabuleiro / peças (medido quadro a quadro)
- Peça = elemento `.piece.<cor><tipo>.square-XY` posicionado por `transform: translate`. Casa 91 px (tabuleiro 728 px) na tela de Puzzles; 86 px em Jogar vs bots.
- **Movimento: ~200 ms, ease-in-out** (começa devagar, rápido no meio, freia no fim). Ex. e2→e4: y 581→410 em 12 quadros / 184 ms.
- **Roque:** rei e torre animam juntos, ~180 ms.
- **Captura:** a peça capturada some em ~200 ms (opacidade 1 → .64 → .27 → .1) enquanto a capturadora chega. Existe também `capture-fade` (0,4 s, escala 1→2 + fade) e `capture-star` (escala até 2,16).
- **Bot responde ~3 s depois** (tempo de "pensar"), mesma animação de 200 ms. Balão do bot muda a fala a cada lance.
- **Arrastar:** a peça ganha classe `dragging`, z-index 2, segue o cursor (`transform`); a casa de origem fica com `highlight`; a casa sob o cursor ganha `hover-square`.
- **Selecionar peça:** casa de origem verde (rgb 23,141,60, opacidade .5); casas legais com bolinha `hint` (preto 14%); captura = anel `capture-hint`. Hint entra com `grow-hint` 150 ms `cubic-bezier(.34,1.56,.64,1)` (leve "pulinho") e sai com `shrink-hint` 150 ms.
- **Último lance:** casas de origem e destino em amarelo (analysis/jogo). Coordenadas ficam dentro das casas (a1..h8), cor alterna com a casa.
- **Promoção:** `piece-promote-scale` 0,2 s (escala 1→1,35→1) + `ripple-promote-*`; janela de escolha com transição 150 ms `cubic-bezier(.16,1,.3,1)`.
- **Xeque:** `king-check-square-grow` (1→1,15) + `king-check-square-pulse` (opacidade .55↔.25 em loop) e `king-check-wiggle` (±4°). Modo "playful" tem `king-check-lift`.
- **Lance ilegal:** `illegal-move-tap-circle-expand` (círculo 0,6→1,5 com fade) + som `illegal.mp3`.
- **Capturadas (bandeja):** `captured-pieces-capture-arrival` 0,55 s com overshoot (escala 1→1,5→1) e placar com pulse.
- Modo "playful" (Personalizar): `playful-landing-scale/highlight` (pouso com squash), `piece-jump`, `piece-wiggle`, `piece-fall-over`, `piece-throw-*`, `piece-flip-*` (0,45 s), `landing-dust`, `trail-*`.
- Troca de tabuleiro mobile: `boardIn/boardOut` e `takeoverBoard*` (swipe).

## Som (arquivos reais, tema default)
`game-start, game-end, move-self, move-opponent, capture, castle, move-check, promote, premove, notify, tenseconds` (images.chesscomfiles.com/chess-themes/sounds/_MP3_/default/) + `illegal.mp3`. Puzzles: `correct`, `incorrect`, `puzzle-solved`, `level-up-award`, `coin-hit-1..3`, `streak`/countdown. Delight: `brilliant`. Resultados: `training-result-good/ok/bad`. Bot: `opp-correct/opp-fail/opp-incorrect`.

## Tela Jogar vs bots (/play/computer)
- Painel direito: topo "Play Bots", avatar + **balão do bot** ("I am Grook."), nome + rating + bandeira; **acordeão por categoria** (Endgame Heroes 5, New to Chess 5, Beginner 15, Intermediate 15, Advanced 20, Master 10) com grade de avatares; seleção anima com `selected-bot-introduction-fade` e `bot-group-accordion-fade` (fade 0→1).
- Rodapé: botão Options (dropdown), 3 ícones de modo, **Play** verde grande.
- Em jogo o painel vira lista de lances ("Starting Position") + bandeira (desistir), seta (desfazer), lâmpada (dica); engrenagem/ baixar PGN.
- Jogador do bot em cima, o seu embaixo, avatar+nome na mesma linha.

## Puzzles (/puzzles/rated)
- Tabuleiro à esquerda, painel à direita: título "Puzzles" + ícone de som; **coach (foto) + balão**: "White to move / Find a way to end the game with a checkmate." com checkbox.
- **Lance errado:** casa de destino laranja-marrom + selo vermelho ✕ no canto, casa de origem rosa, balão "✕ Incorrect"; barra inferior vira **Retry (vermelho)**, ícones de análise e Próximo.
- **Lance certo:** selo verde ✓ na peça, casa destino verde-clara, balão "✓ Solved — Yes, indeed! You got it!"; barra: Retry, Análise, **Próximo (verde grande)**; abaixo comentário, baixar, compartilhar, setas voltar/avançar.
- Dica: botão "Hint" cinza com lâmpada no rodapé.

## Análise (/analysis)
- Barra de avaliação vertical à esquerda do tabuleiro (valor 0.2 embaixo), nomes Black/White acima/abaixo.
- Painel: campo "Paste a PGN, FEN, or study link" + Load; cartões: Set Up Position, New Analysis, Game Collections, Game Search, Explore, Saved Analysis, Classroom.
- Modal de boas-vindas "Game Review & Analysis" (Ok verde).

## Ainda NÃO visto (próximos)
Revisão de partida (Game Review: brilhante/!!, classificações, linha de avaliação), fim de partida (modal), Aprender/aulas logado, Assistir, Comunidade, Treino, tela de Jogar online, Personalizar tabuleiro/peças, premove, setas/destaques com botão direito, relógio. Muitas exigem login.

## Aprender (lições) — mecânica medida (16/12, conta logada)
- Tela `/learn`: trilha de losangos hexagonais (ícone da peça por aula, "Próximo" em balão), título da seção ("Aprenda a jogar"), botão verde **Próxima Aula** + botão de lista. Seções: Iniciante / Intermediário / Avançado ("PRÓXIMA SEÇÃO").
- Dentro da aula: tabuleiro à esquerda; painel à direita com **título da aula + ícone de som**, **foto do treinador + balão** (texto curto, 1–2 frases) e **um botão verde grande embaixo** (Vamos começar! / Continuar / Próximo). Ao exigir lance, o botão some.
- Ensina **uma peça por vez com estrelas**: "Use a dama para capturar a estrela" → 3 estrelas em sequência ("Muito bem! Agora capture a próxima estrela." / "Continue assim! Só falta mais uma." / "Muito bem! Agora você já sabe..."). Cada captura: casa vira verde, **"+1" voa** (`flying-points`, `flyingpointsout`), ondulação (`vfx-ripple`) na casa, o rei/peça "fantasma" some, a próxima estrela entra com `grow-in`. Pontos de lance legal aparecem ao tocar a peça.
- Abertura da 1ª aula: linhas inteiras amarelas (`highlight`) com **mãozinha apontando** (animações `finger-move`, `finger-fade-in/out`): "Estas são as suas peças." → "Estas são as peças do outro jogador." → "As Brancas sempre começam..." → "O objetivo é encurralar o rei".
- Ordem: rei → dama → torre → bispo → cavalo → peão (1 casa, 2 casas, captura na diagonal com estrela, promoção: janela vertical branca com Dama/Cavalo/Torre/Bispo + ×) → en passant → capturar peça de graça (dama pega peão desprotegido; "Mas… e se uma torre estiver protegendo?") → escolher qual capturar (3 quizzes) → xeque (bispo, peão).
- Tom: frases curtas, elogio variado ("Muito bem!", "Isso mesmo", "Boa escolha", "Excelente! Você está aprendendo muito rápido"), pergunta antes de explicar ("Você consegue usar a torre...?"). Ao fim de cada aula abre página de conquistas (`/awards/...`).
- Estado entre aulas: lembra a próxima ("Próxima Aula").

## Game Review do chess.com — Partida da Ópera (medido 17/12, conta logada)
Resumo: Brancas **98,8** / Pretas **70,4**. Brancas: Brilhante 3, Excelente 1, Livro 3, Melhor 8, Ótimo 2, Imprecisão/Erro/Gafe 0. Pretas: Livro 2, Melhor 3, Ótimo 4, **Erro 6**, Gafe 0.
Seu motor (mesma partida): Brancas 98,7 / Pretas 82,7; Brilhante 1 (só Db8+), Pretas 3 imprecisões + 1 gafe.
Lance a lance (chess.com): 3.d4 Livro · 3...Bg4 Erro · 4...Bxf3 Erro · 6...Nf6 Erro · 7.Qb3 Ótimo(great_find) · 9...b5 Erro · **10.Nxb5 Brilhante (+6,41, "o cavalo foi sacrificado")** · 10...cxb5 Ótimo · 11.Bxb5+ Melhor · 11...Nbd7 Ótimo · 12.O-O-O Melhor · 12...Rd8 Ótimo · **13.Rxd7 Brilhante (+9,84, torre sacrificada)** · 13...Rxd7 Erro (+10,4, "havia maneira melhor de capturar") · 14.Rd1 Melhor · 14...Qe6 Ótimo · 15.Bxd7+ Melhor ("garfo") · 15...Nxd7 Erro (M2) · **16.Qb8+ Brilhante (M1, "dama sacrificada para o xeque-mate")** · 16...Nxb8 **Forçado** · 17.Rd8# Melhor.
Categorias do chess.com: Brilhante, Excelente(!), Traiçoeiro, Livro, Melhor, Ótimo, Bom, Imprecisão, Erro, Chance Perdida, Capivarada(gafe), **Forçado** (única opção). Só alguns lances ganham ícone na lista (book, mistake, great_find, Brilliant).
Motor do chess.com na análise: Stockfish 19 Lite, profundidade 18–20, 3 linhas.

### Diferenças a corrigir no seu motor (hipóteses, ainda não aplicadas)
1. **Brilhante em posição já ganha:** `classifyCore` só aceita brilhante com `won` (≥95%) se for mate único (`mt(E.e)` e 2ª linha sem mate). O chess.com marca Txd7 (+9,8) e Cxb5 como brilhantes mesmo muito à frente. Nxb5 também não saiu: investigar `f.sac`, `f.sk`, `brConf` (mostrar `det[i].cf`).
2. **Perdedor em posição decidida:** chess.com marca Erro em lances do lado perdedor que trocam a melhor recaptura (Pretas 6 erros, 70,4%); o seu motor satura por win% e dá só 82,7%. A precisão do vencedor bate (98,7 vs 98,8).
3. **Forçado** não existe no seu motor (única opção legal/única que evita perda).
4. Fim de partida: chess.com mostra coroa verde no rei vencedor e rei caído vermelho (casa rosada) no mateado — **implementado** no tabuleiro (dev/index.full.html: `drawBadge`, `ENDWIN/ENDMATE`, `__endMk`).

### Calibração 17/12 (2ª rodada, Partida da Ópera, motor atual)
Seu motor: Brancas 99,6 / Pretas 82,1 (chess.com 98,8 / 70,4). Brilhante só em Db8+ (confirmado). Cxb5 (sac=1, sk=0) e Txd7 (sac=0): o detector de sacrifício (`sacInfo`/`pvSac`/`sacKeep`) os trata como troca com recuperação, o chess.com os marca brilhantes. Mudança aplicada: em posição já ganha, brilhante também vale para melhor lance com sac≥3 (antes só mate único). NÃO alterei o detector base de propósito: é conservador (evita brilhantes falsos, ex. Fischer) e ajustar por uma única partida seria overfit. Precisão das Pretas: diferença vem da curva rating-aware (`epS`) e do livro (3...Bg4 é "Livro" no seu motor, "Erro" no chess.com). Próximo: reunir 5+ partidas do chess.com antes de mexer em `epS`/livro.
Debug: `?bcdbg` → `__bc.an()` devolve cls, acc e det (l, sac, sk, gap) por lance.

## Aprender (chess.com) — estrutura e UI copiada (17/12)
Curso "Aprenda a jogar" (seção Iniciante): o-rei, a-dama, a-torre, o-bispo, o-cavalo, o-peão, en passant, captura, xeque, saindo do xeque, xeque-mate. Seções: Iniciante → Intermediário → Avançado (cada uma com cor própria: verde-água, roxo…).
Visual: trilha vertical contínua, chão de losangos isométricos escuros, blocos em losango com espessura 3D (concluído = cor viva; futuro = apagado; próximo = realçado + balão "Próximo" que pula, `next-tooltip-bounce 1s cubic-bezier(.5,0,.5,1)`), peças 3D brancas decorativas nas células vazias, cabeçalho de seção ("PRÓXIMA SEÇÃO / Iniciante"), barra fixa embaixo com nome da seção + botão verde "Próxima Aula", botão ↓ para voltar ao atual.
Tela de lição: cabeçalho (voltar, ícone+título, som), treinador = animação Rive 64px (canvas) à esquerda + balão branco com rabinho, "Desafio n/m" com barra e losango, botões Tentar novamente/Próximo.
Feito no Brutal (17/12, refeito): trilha ÚNICA com todas as unidades, geometria exata da spec (notes/Chesscom-Trilha-Spec.md: célula 130×98, zigue-zague ±65/49, path da base, face matrix(.8 -.6 .8 .6), futuros a 40%, estados 300/500, 200/400, 100/400), paletas aqua/verde/laranja/roxo + azul/rosa próprias (unidades 5 e 6), balão "Próxima" #F8F8F8 com glow dourado e bounce 1s, chão de losangos, peças Staunty com sombra, cabeçalhos de seção, rodapé com seção visível ao rolar + botão verde + lista, botão ↓/↑. Melhorias além do chess.com: chips de unidade, check discreto nos concluídos, anel de pulso suave, popover com resumo/XP, prévia da aula no tabuleiro ao passar o mouse (PC), setas do teclado. Lição: cabeçalho voltar|ícone+título|voz, treinador fora do balão com rabinho, "Desafio n/m" + barra + losango, botão verde. Não copiado: animação Rive do treinador (usamos respiração/pulinho em CSS).

## Lição e Puzzles — painel medido (17/12, CSS computado, 1366x768)
- Painel `.sidebar-component` 300px, fundo rgba(0,0,0,.2) sobre #312E2B, raio 5px, sombra 0 1px 1px #0003. Cabeçalho 48px (lição) / 72px (puzzles) fundo rgba(0,0,0,.14); título 17px/700 branco (lição) ou 31px/800 (Problemas) com ícone de nível 40px.
- Corpo: padding 24px. Treinador 64x64 (raio 2px) alinhado EMBAIXO, balão branco 192px, raio 10px, texto 15px/500 #312E2B, cabeçalho do balão 15px/600 com ícone ✕ vermelho / ✓ verde ("Incorreto" + "Esse não era o caminho certo, mas você pode tentar novamente!"). Enquanto o texto chega aparece um loader de 4 quadradinhos (0,8s cubic-bezier(.7,.2,0,.8)).
- Logo abaixo do treinador (sem vazio): "Desafio 1/3" 17px/700 branco, barra 16px rgba(255,255,255,.1) raio 10px, losango 46x38 verde #81B64C com sombra em degraus (1px 1px 0 #45753C, 2px 2px 0 …) e glifo branco. Puzzles: número grande 28px/800 (pontos/rating) + barra + ícone do próximo nível.
- Rodapé 80–112px fundo rgba(0,0,0,.14): botão 252x48 raio 10px; primário = gradiente #81B64C→#5D9948 + sombra inset clara + base escura; secundário = gradiente rgba(255,255,255,.1→.05), inset 0 1px rgba(255,255,255,.08), 0 1px 2px #0002, texto 17px/600. Puzzles: Dica → ao errar vira [Tentar de novo vermelho #E02828 quadrado] [Análise] [Solução] [Próximo ›], linha de ícones 32px (config, ‹ ›).
- Casas: dica = peça em ciano rgb(27,172,166); erro = origem e destino rgb(255,119,105); último lance amarelo rgb(255,255,51) ~.5.
- Rush (/puzzles/rush, início): título 31px/800 "Corrida de Problemas"; faixa de 2 estatísticas (Melhor de Hoje / Melhor Pontuação: valor 22px/800, rótulo 12px/600, fundo rgba(255,255,255,.02) raio 3px) sobre rgba(0,0,0,.14); abas Jogar | Tabela (ativa = inset 0 -3px 0 rgba(255,255,255,.72)); 3 botões secundários 252x56 (3 minutos / 5 minutos / Sobrevivência, 17px/800); botão primário grande 252x64 "Jogar" 22px/800 no rodapé.

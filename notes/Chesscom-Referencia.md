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

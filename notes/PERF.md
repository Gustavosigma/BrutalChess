# Desempenho (branch perf, 17/12/2026)

Medido com Playwright + CDP, CPU 4x mais lenta, service worker bloqueado, `brutalchess2`={acct,tour:1,name:'Gustavo'}.
390x844 usa UA Android (isMobile). "Antes" = commit e3ecd93, "depois" = 48d9b57; os dois rodaram em sequência na mesma máquina.
Os números de tempo variam ±20% entre execuções; compare só as diferenças grandes.

## Troca de aba (ms do hash até o quadro seguinte, primeira visita)

| aba | 390 antes | 390 depois | 1440 antes | 1440 depois |
|---|---|---|---|---|
| assistir | 739 | 289 | 1117 | 293 |
| aberturas (Aulas) | 381 | 180 | 407 | 249 |
| jogar | 212 | 211 | 102 | 171 |
| puzzles | 365 | 373 | 179 | 209 |
| perfil | 205 | 215 | 286 | 199 |

As outras abas ficaram abaixo de 100 ms nas duas versões.

## CPU parado (% do thread principal em 5 s)

| tela | 390 antes | 390 depois | 1440 antes | 1440 depois |
|---|---|---|---|---|
| jogar | 2.8 | 5.1 | 24.2 | 5.2 |
| analise | 0.8 | 1.2 | 18.1 | 1.3 |
| inicio | 32.9 | 27.1 | 29.2 | 35.5 |

No início, quem gasta é o tabuleiro de demonstração, com timers e animação das peças. Isso é recurso do app e não mudou; a variação entre execuções é grande.

## Carga inicial (não mudou)
~3.77 MB transferidos (sem gzip no servidor local), script 590-670 ms, 3 tarefas longas (maior 490-540 ms = parse/compilação do app.js de 1.85 MB). Heap ~5.5 MB.

## Análise (Exemplo, 390, 90 s a 4x, chega a 100%)
Antes: 17 tarefas longas, soma 5.3 s, máx. 1.37 s. Depois: 28, soma 6.1 s, máx. 1.44 s. **Não melhorou.** O pico vem de fora das atualizações de progresso (motor carregando/cache, montagem do resumo).
O motor e os resultados são iguais nas duas versões (mesma profundidade e mesmas threads).

## O que mudou
- Assistir/Aulas: as posições finais das miniaturas (lendas e aberturas) ficam em cache no localStorage (`bc_legfen`, `bc_opfen`). Cada tabuleiro é montado em uma tarefa própria, e a aba abre sem replay síncrono do chess.js.
- Análise: as atualizações de progresso (%, barra, avaliação e gráfico) são agrupadas por quadro (`anProgQ`).
- Logo da barra lateral no PC: saiu a animação infinita `logoBreath`. Ela animava `filter: drop-shadow` e forçava uma repintura a cada quadro, cerca de 20% de CPU parado. A sombra estática foi mantida.
- Trilha de puzzles: as partículas rodam a ~30 fps em celular (`IS_MOB`). O movimento usa dt, então fica igual.
- Bug: em partida curta só de teoria (ex.: Fried Liver), a precisão saía `null` e aparecia como 0%. Agora, quando não há lance fora do livro, ela é calculada com todos os lances (99.4 / 91.8 no teste).

## Ainda vale atacar
- Tarefa longa de parse do app.js (1.85 MB): dividir por rota/carregar sob demanda.
- Picos de 1.4 s na análise: perfilar o carregamento do SF18 (IndexedDB put/compile) e o `rvSumBuild`.
- Demonstração do início: pausar quando o tabuleiro sai da tela.

# Rodada 2 (17/12/2026)
Antes = 0b49f47+main, depois = este commit; 390x844 com UA Android, CPU 4x, execuções em sequência.

| métrica | antes | depois |
|---|---|---|
| análise (Exemplo, 90 s): maior tarefa longa | 1593 ms | 504 ms |
| análise: soma das tarefas longas | 8.1 s | 6.5 s |
| CPU parado no Início (3 janelas de 10 s, outra execução) | 35-38% | 23-29% |
| CPU parado no Início (pm.js, 5 s) | 47.5% | 23.1% |
| resultado da análise (century, anHeadless) | idêntico (cmp) | idêntico |

- Análise: `bookWarm` monta a base de livro em pedaços de ~40 ms (antes era um bloco de ~1 s dentro do isBook). `clsWarm` pré-calcula, também em pedaços (scheduler.yield/setTimeout), os atributos caros e puros (sac/fc) antes do `classify`. O `classify` só lê o cache, então o resultado não muda.
- Início: as brasas do herói pausam fora da tela (IntersectionObserver), usam um sprite pronto em vez de um gradiente por partícula e rodam a ~20 fps no celular. O loop não pede quadro a 60 Hz para pular. A demonstração do tabuleiro faz um lance a cada ~2 s (antes ~1,1 s); ela já pausava fora da tela e com a aba oculta.
- sw.js: na instalação, guarda `app.js?v=` e `chess.min.js` no cache, o que permite o code cache do Chrome. Num teste com o SW ativo (host simulado), a tarefa de parse oscilou entre 290 e 510 ms nas duas versões: **ganho não comprovado**.
- Split preguiçoso do app.js por rota: não foi feito. O arquivo é um script único, com estado global entre as views, e o risco é alto. Fica como próximo passo.

# Partida no celular (23/12/2026)
Emulação Android 390x844, CPU 4x mais lenta, mesma partida de 80 lances. Antes = 85f53cf. Rodar de novo: `tests/perf/partida-celular.js` (tempos) e `tests/perf/partida-fluxo.js` (regras e toque).

| métrica | antes | depois |
|---|---|---|
| processamento por lance, lances 41-80 (mediana) | 83 ms | 8 ms |
| até o quadro seguinte, lances 41-80 (mediana / p95) | 121 / 142 ms | 36 / 46 ms |
| tarefas longas em 80 lances | 62 (4,8 s) | 0 |
| CPU só com o relógio correndo, no lance 80 | 9,9% | 3,4% |

- Causa principal: `PL.c.history()` do chess.js desfazia e refazia a partida inteira a cada chamada. O relógio chamava isso a cada 100 ms e cada lance chamava ~10 vezes, então piorava conforme a partida avançava. Agora `chess.min.js` guarda o SAN na pilha de lances (saída idêntica à antiga em 34 mil comparações).
- `moves({verbose:true,nosan:true})`: destinos da peça tocada sem calcular SAN (1,48 → 0,08 ms).
- `#playMoves` (lista do PC) não é mais montada no celular, onde fica escondida; a faixa `#gmStrip` mede e rola uma vez por quadro.
- Arraste: uma escrita por quadro, com o retângulo medido no início. Já estava em ~60 fps; ganho não mensurável.
- Não medido em aparelho real.

## 2ª rodada (23/12/2026)
Partida real contra bot de 1550 (emulação, CPU 4x mais lenta; número de lances varia um pouco entre execuções).

- `layFit` (remedir a tela inteira, ~55 ms) rodava a cada lance: reescrever `hidden` com o mesmo valor na caixa de promoção disparava o MutationObserver. Agora só roda quando algo aparece ou some de verdade. Posições na tela idênticas em 6 situações (início, capturas, deitado, tela pequena, fim, revanche).
- `botLossAfter` sem SAN: 4,5 → 2,1 ms por chamada, mesmo resultado em 268 casos.
- Travadas acima de 50 ms: 24 em 16 lances → 4 em 11 lances.

# App inteiro (23/12/2026, madrugada)
Emulação Android 390x844, CPU 4x mais lenta. "Parado" = uso do processador sem tocar em nada.

| tela | antes | depois |
|---|---|---|
| Assistir, 1ª abertura | 609 ms (travadas somam 1,16 s) | 173 ms (0,2 s) |
| Jogar (bots) parado | 45-52% | 1% |
| Minigames parado | 43-51% | 11-13% |
| Arena parado | 24-26% | 10-13% |

- `chess.min.js`: ler um lance em texto só calcula a notação dos lances que chegam na casa citada (~5x mais rápido; igual em 16 mil casos). Vale para Assistir, aberturas, análise e importação de PGN.
- Animações infinitas que repintam pausam fora da tela e voltam ao aparecer (IntersectionObserver, antes de `MGDT`). As que movem o elemento não entram.
- Miniaturas dos minigames: `transform` em vez de `left/top`, e só as visíveis animam. Posições finais iguais.
- Bots: a lista antiga não é mais montada e descartada a cada visita; a nova só é refeita quando muda.
- Falta: dentro das Aulas e o resto da carga inicial (~0,4 s de script com CPU 4x mais lenta).
- 2ª leva: bots e aulas escondidos são montados quando o app fica livre (`bcIdle`), não na abertura: maior travada ao abrir 564 → 404 ms (mediana de 6). Início parada: 150 → 27 quadros em 2,5 s (a respiração do Fenrir seguia rodando logo abaixo da tela).

## 23/12: trocas de tela e Personalizar (emulação Android 390x844, CPU 4x mais lenta)

| | antes | depois |
|---|---|---|
| Entrar na Início: processamento em 0,7 s | 551 ms (384 de estilos) | 224 ms (63) |
| Entrar no Perfil | 262 ms (95) | 206 ms (38) |
| Entrar em Puzzles | 335 ms (125) | 286 ms (72) |
| Abrir Personalizar: maior travada | 570 a 1031 ms | 52 a 108 ms |

- Causa geral: `html/body/main:has(...)` fazia qualquer mudança no DOM recalcular o estilo do app inteiro. As condições viraram marcadores `data-hz` (bloco antes de `const $=`). **Não criar regra nova com `html/body/main:has()`**: acrescentar a condição lá.
- Conferido: estilos calculados iguais em 13.592 elementos, 19 situações, celular e computador.
- Personalizar pintava 27 conjuntos de peças em SVG de uma vez; agora só os cartões perto da tela, um conjunto por quadro.
- Não ajudou, e ficou de fora: `content-visibility` em Perfil/Minigames e reaproveitar a trilha dos puzzles.

## Análise v5 (23/12)
- Antes: 1 motor; partida de 28 lances (55 meios-lances) em 481 s no PC emulado e 29 s no celular emulado. Depois: 3 motores e ~37 s no PC; 2 motores e ~26 s no celular, agora com Ótimo/Brilhante conferidos.
- `EVBUD`: 4 etapas (leitura, aprofundar, decisivos, alternativas). O esforço alto só vai para lances que mudam a classificação.
- Motor ao vivo: job `{live:true}` em `POOL[0]`; qualquer outra busca o interrompe. No celular vem desligado.
- Medido só em emulação, sem aparelho real.
## 23/12, 2ª rodada: telas novas (mesma emulação)

- Entrar em Puzzles com a tela nova (PR 40): 351 → 151 ms de processamento.
- Aulas, 1ª abertura: 428 → 328 ms; maior travada 274 → 192 ms (medianas de 6). Os tabuleiros da lista de aberturas, escondidos atrás da trilha, esperam o app ficar livre; o motor de áudio é criado depois de a tela responder ao primeiro toque.
- Jogar, 1ª abertura: cerca de 0,3 s, sem ganho medido nesta rodada.

## 23/12, 3ª rodada

- Rolagem (Puzzles, 3 s): código executado 506 → 328 ms (mediana de 3). Um ouvinte de rolagem procurava `.ia-pop` na página inteira a cada evento, em todas as telas; agora usa coleção viva (`iaPops`).
- Medido na trilha do PR 45, que vai ser trocada: canvas de partículas do tamanho da tela a 30 fps gastava 44 a 55% do processador com a tela parada (CPU 4x mais lenta). Evitar canvas de tela cheia em laço contínuo.

## 31/12: lances da partida (CPU 4x mais lenta, `tests/perf/lance.js`)

| por lance, PC | antes | depois |
|---|---|---|
| Estilo | 186 a 247 ms | 68 a 90 ms |
| Lance até o primeiro quadro (mediana) | 92 a 139 ms | 31 a 42 ms |

- Causa: regras `:has()` em volta do tabuleiro (`*:has(>img.myavimg)`, `.view:has()`, `.play:has()`, `#playLive:has()`, `body:has(.modal.gom)`): cada mudança recalculava a tela toda. Viraram marcadores `data-hz` (`pos` em `#playLive`) e a classe `gvp`. **Não criar `:has()` em elemento que contém o tabuleiro ou a lista de lances.**
- A lista de lances recebe só o lance novo (`plUpdate`); antes era refeita inteira.
- O livro de aberturas era montado de uma vez no começo da partida; agora em pedaços de 5 ms (`bookWarm`).

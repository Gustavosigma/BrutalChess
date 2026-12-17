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

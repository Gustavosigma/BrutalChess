# Bateria de testes — Revisão V2

Gerado por `tests/analysis/run.js` em 2026-12-30 12:23 UTC · motor Stockfish 18 NNUE completo · profundidade 20 · 38/38 passaram.

Tempo por partida (3 workers, este contêiner): Ópera 26.6s · Byrne×Fischer 49.7s.

| # | Teste | Esperado | Obtido | Aval. | Perspectiva | FP/FN | Resultado |
|---|---|---|---|---|---|---|---|
| P1 | PGN: dois textos juntos nunca misturam cabeçalho de uma partida com lances de outra | sempre a 1ª partida inteira (cabeçalho e lances da mesma) | só karol: karol2150/e4 e5 Bc4/36 · karol+ópera: karol2150/e4 e5 Bc4/36 · ópera+karol: Paul Morphy/e4 e5 Nf3/33 · colados: Paul Morphy/e4 e5 Nf3/33 | – | – | – | ✅ passou |
| P2 | PGN: contagem de partidas no texto | 1,1,2,3,2,1,1 | 1,1,2,3,2,1,1 | – | – | – | ✅ passou |
| P3 | Revisão: colar PGN no início do campo com a partida antiga → analisa a colada | karol2150 (36 lances), campo só com a colada | antes Paul Morphy/e4 e5 Nf3/33 → depois karol2150/e4 e5 Bc4/36 (campo: "[Event \"Live Chess\"]") → colado no meio Paul Morphy/e4 e5 Nf3/33 | – | – | – | ✅ passou |
| P4 | Revisão: duas partidas no campo → avisa e não analisa nenhuma ao acaso | não inicia; mensagem; botão do Raio-X | não iniciou=true · "O campo tem 2 partidas. Escolha uma ou faça o Raio-X de todas." · Raio-X visível=true | – | – | – | ✅ passou |
| P5 | Revisão: partida do Raio-X cancelada não deixa AN.xg velho para a próxima | AN.xg = null | null | – | – | – | ✅ passou |
| U1 | PE monotônico e limitado a [0,1] (8 ratings × 6 ritmos, −3000..+3000 cp) | monotônico e 0≤PE≤1 | monotônico=true, limitado=true, PE(0)=0.5 | −30,00..+30,00 | quem joga | – | ✅ passou |
| U2 | Mate e mate convertido | mate a favor=1, contra=0 | 1 / 0 / 1 / 0 / 1 | #3, #−2, ±100,00 | quem joga | – | ✅ passou |
| U3 | Perspectiva: PE(brancas)+PE(pretas)=1 | 1 para toda avaliação | 1.000000000000 / 1.000000000000 / 1.000000000000 / 1.000000000000 / mate 1 | – | brancas e pretas | – | ✅ passou |
| U4 | Faixas da Classificação V2 nos limites e sem sobreposição | limite superior incluso; 1 faixa por perda | 0→best, 0.0001→excellent, 0.02→excellent, 0.02000001→good, 0.05→good, 0.05000001→inaccuracy, 0.1→inaccuracy, 0.10000001→mistake, 0.2→mistake, 0.20000001→blunder, 1→blunder; sobreposições=0 | – | – | – | ✅ passou |
| U5 | Rating: curva mais plana para rating menor | PE(+2)800<1500<2400 e perda 0→−3 menor no 800 | 0.7157 / 0.8156 / 0.9242 / 0.3721 / 0.4945 | – | – | – | ✅ passou |
| U6 | Ritmo pela tag TimeControl | 60+0 bullet, 180+2 blitz, 600 rápida, 1800+30 clássica, 1/86400 diária, vazio rápida | 60+0→bullet, 180+2→blitz, 600→rapid, 1800+30→classical, 1/86400→daily, →rapid, undefined→rapid, 300+3→blitz, 900+10→rapid | – | – | – | ✅ passou |
| U7 | Ritmo não muda a curva | 5 ritmos iguais | 0.8156 / 0.8156 / 0.8156 / 0.8156 / 0.8156 | – | – | – | ✅ passou |
| U8 | Entradas inválidas não quebram | número entre 0 e 1 | 0.5 / 0.5 / 0.5 | – | – | – | ✅ passou |
| L1 | Nomes dos selos | Brilhante|Excelente|Melhor|Ótimo|Bom|Abertura|Imprecisão|Erro|Oportunidade perdida|Erro grave | Brilhante/Excelente/Melhor/Ótimo/Bom/Abertura/Imprecisão/Erro/Oportunidade perdida/Erro grave | – | – | – | ✅ passou |
| L2 | Códigos de 1 letra do Raio-X estáveis (classes antigas decodificam igual; tricky = k) | a=brilliant … j=blunder, k=tricky | a=brilliant b=great c=best d=excellent e=good f=book g=inaccuracy h=mistake i=miss j=blunder k=tricky | – | – | – | ✅ passou |
| L3 | Lance forçado não quebra o ícone (selo nulo) | nada desenhado | "" | – | – | – | ✅ passou |
| E1 | Motor da revisão é o Stockfish 18 com a rede NNUE completa | id name Stockfish 18 + nn-c288c895ea92 (rede grande) | id name Stockfish 18 WASM / info string NNUE evaluation using nn-c288c895ea92.nnue (125MiB, (102384, 1024, 15, 32, 1)) / info string NNUE evaluation using nn-37f18f62d772.nnue (6MiB, (22528, 128, 15, 32, 1)) / bestmove e2e4 ponder c7c5 | – | – | – | ✅ passou |
| E2 | Ópera (Morphy 1858): os três sacrifícios que o Chess.com marca como brilhantes | 10.Nxb5, 13.Rxd7 e 16.Qb8+ = brilhante, nenhum outro | Nxb5 = brilliant (perda PE 0.000, antes 0.920 → depois 0.920) · Rxd7 = brilliant (perda PE 0.000, antes 0.967 → depois 0.967) · Qb8+ = brilliant (perda PE 0.000, antes 1.000 → depois 1.000) | +5.34 / #2 | brancas | – | ✅ passou |
| E3 | Ópera: precisão a até 4 pontos da revisão do Chess.com (98,8 e 70,4) e erros só das pretas | 98,8 / 70,4 | brancas 96.9 · pretas 72.9 · erros brancas 0 · erros pretas 3 | – | – | – | ✅ passou |
| E4 | Ópera: resposta forçada e mate | 16...Cxb8 (único lance) sem selo e fora da precisão; 17.Td8# = melhor | Nxb8 = forçado (perda PE 0.000, antes 0.000 → depois 0.000) · Rd8# = best (perda PE 0.000, antes 1.000 → depois 1.000) | – | pretas / brancas | – | ✅ passou |
| E5 | Mate do Louco: 2.g4?? erro grave mesmo estando na base de aberturas | 2.g4 = erro grave; 2...Dh4# = excelente (pune o erro na hora) | g4 = blunder (perda PE 0.460, antes 0.460 → depois 0.000) · Qh4# = great (perda PE 0.000, antes 1.000 → depois 1.000) | -0.60 → #-1 | brancas erram | – | ✅ passou |
| E6 | Mate do Pastor: 3...Cf6?? erro grave; 4.Dxf7# não é brilhante | 3...Nf6 = erro grave; 4.Qxf7# = melhor | Nf6 = blunder (perda PE 0.520, antes 0.520 → depois 0.000) · Qxf7# = best (perda PE 0.000, antes 1.000 → depois 1.000) | -0.37 → #1 | pretas erram | mate com captura de peão não é brilhante | ✅ passou |
| E7 | Mate de Légal: 5.Cxe5!! brilhante, 5...Bxd1? erro (já estava pior e leva mate em 2), 7.Cd5# melhor | brilhante / erro ou erro grave / melhor | Nxe5 = brilliant (perda PE 0.000, antes 0.790 → depois 0.802) · Bxd1 = mistake (perda PE 0.198, antes 0.198 → depois 0.000) · Nd5# = best (perda PE 0.000, antes 1.000 → depois 1.000) | +1.85 / +1.92 | – | – | ✅ passou |
| E8 | Byrne × Fischer 1956: 17...Be6!! brilhante | 17...Be6 = brilhante | Be6 = brilliant (perda PE 0.000, antes 0.883 → depois 0.883) | -1.98 | pretas | – | ✅ passou |
| E9 | Byrne × Fischer: Fischer (pretas) mais preciso | precisão pretas > brancas | brancas 85.3 · pretas 96.3 | – | – | – | ✅ passou |
| E10 | Sacrifício incorreto 4.Bxf7+? não é brilhante | imprecisão/erro/erro grave | Bxf7+ = blunder (perda PE 0.499, antes 0.520 → depois 0.021) | +0.30 → -3.42 | – | evita FP de brilhante | ✅ passou |
| E11 | Mesmo lance, rating 800 × 2400 | perda menor e classificação igual ou mais branda no 800 | 800: blunder (0.428) · 2400: blunder (0.532) | – | – | – | ✅ passou |
| E12 | Ruy Lopez (14 lances de teoria) = teoria | todos "teoria" | book book book book book book book book book book book book book book | – | – | – | ✅ passou |
| E13 | Transposição 1.Cf3 d5 2.d4 Cf6 3.c4 e6 (posição de Gambito da Dama) = teoria | todos "teoria" | book book book book book book | – | – | – | ✅ passou |
| E14 | Saída da teoria: 6.h4 não é teoria | 10 primeiros = teoria; 6.h4 ≠ teoria | book book book book book book book book book book mistake | – | – | evita "qualquer lance inicial é teoria" | ✅ passou |
| E15 | Excelente: 40...Cf6+ (lance único após 40.Re4??) — puzzle Lichess | 40.Ke4 = erro/erro grave; 40...Nf6+ = excelente | Ke4 = blunder (perda PE 0.980, antes 0.990 → depois 0.010) · Nf6+ = great (perda PE 0.000, antes 0.990 → depois 0.990) | -3.97 → -4.00 | brancas erram, pretas punem | – | ✅ passou |
| E16 | Chance perdida: 40...a5 depois de 40.Re4?? | 40...a5 = chance perdida | a5 = miss (perda PE 0.975, antes 0.990 → depois 0.015) | +3.99 → -3.97 → +3.66 | pretas | – | ✅ passou |
| E17 | Afogamento: 1.Df7?? (mate em 1 disponível) | chance perdida (vitória jogada fora, sem ficar perdida) ou erro grave | Qf7 = miss (perda PE 0.500, antes 1.000 → depois 0.500) | #1 → empate | – | – | ✅ passou |
| E18 | Final de rei e peão (confirmado no tablebase): 1.Rd5?? empata; 1.Rd6 ganha | Kd5 = chance perdida ou erro grave; Kd6 = melhor | Kd5 = miss (perda PE 0.500, antes 1.000 → depois 0.500) · Kd6 = best (perda PE 0.000, antes 0.995 → depois 0.995) | #12 → 0.00 | – | – | ✅ passou |
| E19 | Dois mates em 1 equivalentes: 1.Tg8# = melhor | melhor | Rg8# = best (perda PE 0.000, antes 1.000 → depois 1.000) | – | – | – | ✅ passou |
| E20 | Armadilha Blackburne-Shilling: erros dos dois lados | 3...Cd4 imprecisão+, 4.Cxe5 imprecisão+, 5.Cxf7 erro grave, 7...Cf3# melhor | Nd4 = mistake (perda PE 0.124, antes 0.490 → depois 0.366) · Nxe5 = miss (perda PE 0.175, antes 0.634 → depois 0.460) · Nxf7 = blunder (perda PE 0.431, antes 0.447 → depois 0.017) · Nf3# = best (perda PE 0.000, antes 1.000 → depois 1.000) | – | pretas e brancas | – | ✅ passou |
| E21 | Determinismo: mesma partida 2× com cache limpo | classificações e avaliações idênticas | idênticas=true (9.5s / 10.3s) | – | – | – | ✅ passou |
| E22 | Cache persistente: 3ª rodada usa o cache | idêntica e ≥5× mais rápida | idêntica=true, 10.3s → 0s | – | – | – | ✅ passou |

Nenhum erro de JS na página.

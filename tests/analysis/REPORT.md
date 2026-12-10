# Bateria de testes — Revisão V2

Gerado por `tests/analysis/run.js` em 2026-12-10 12:07 UTC · motor Stockfish 18 NNUE completo · profundidade 20 · 42/42 passaram.

Tempo por partida (3 workers, este contêiner): Ópera 44.1s · Byrne×Fischer 61.4s.

| # | Teste | Esperado | Obtido | Aval. | Perspectiva | FP/FN | Resultado |
|---|---|---|---|---|---|---|---|
| U1 | PE monotônico e limitado a [0,1] (8 ratings × 6 ritmos, −3000..+3000 cp) | monotônico e 0≤PE≤1 | monotônico=true, limitado=true, PE(0)=0.5 | −30,00..+30,00 | quem joga | – | ✅ passou |
| U2 | Mate e mate convertido | mate a favor=1, contra=0 | 1 / 0 / 1 / 0 / 1 | #3, #−2, ±100,00 | quem joga | – | ✅ passou |
| U3 | Perspectiva: PE(brancas)+PE(pretas)=1 | 1 para toda avaliação | 1.000000000000 / 1.000000000000 / 1.000000000000 / 1.000000000000 / mate 1 | – | brancas e pretas | – | ✅ passou |
| U4 | Faixas da Classificação V2 nos limites e sem sobreposição | limite superior incluso; 1 faixa por perda | 0→best, 0.0001→excellent, 0.02→excellent, 0.02000001→good, 0.05→good, 0.05000001→inaccuracy, 0.1→inaccuracy, 0.10000001→mistake, 0.2→mistake, 0.20000001→blunder, 1→blunder; sobreposições=0 | – | – | – | ✅ passou |
| U5 | Rating: curva mais plana para rating menor | PE(+2)800<1500<2400 e perda 0→−3 menor no 800 | 0.6165 / 0.6432 / 0.6762 / 0.1708 / 0.2511 | – | – | – | ✅ passou |
| U6 | Ritmo pela tag TimeControl | 60+0 bullet, 180+2 blitz, 600 rápida, 1800+30 clássica, 1/86400 diária, vazio rápida | 60+0→bullet, 180+2→blitz, 600→rapid, 1800+30→classical, 1/86400→daily, →rapid, undefined→rapid, 300+3→blitz, 900+10→rapid | – | – | – | ✅ passou |
| U7 | Ritmo muda a inclinação e a curva neutra é a do Lichess | bullet<blitz<rápida<clássica<diária; diferença p/ win% Lichess <1e-9 | 0.6226 / 0.6336 / 0.6432 / 0.6499 / 0.6539 · dif. máx 1.4e-14 | – | – | – | ✅ passou |
| U8 | Entradas inválidas não quebram | número entre 0 e 1 | 0.5 / 0.5 / 0.5 | – | – | – | ✅ passou |
| S1 | Sacrifício já ganhando totalmente não é brilhante | não brilhante (melhor) | best | +15,00 | brancas | evita FP de brilhante | ✅ passou |
| S2 | Sacrifício que é o único caminho de mate forçado é brilhante | brilhante | brilliant (confiança 0.89) | #3 | brancas | – | ✅ passou |
| S3 | Sacrifício de peão não é brilhante | não brilhante | best | +0,30 | – | evita FP | ✅ passou |
| S4 | Brilhante mais generoso para rating menor | 800: brilhante; 2400: não | 800 brilliant (perda 0.0227), 2400 good (perda 0.0330) | +2,00 → +1,60 | – | – | ✅ passou |
| S5 | Chance perdida: rival erra e você volta ao nível anterior | pretas: capivarada; brancas: chance perdida | blunder, miss | 0,00 → +5,00 → +0,20 | pretas erram, brancas perdem a chance | – | ✅ passou |
| S6 | Não é chance perdida se você fica abaixo do nível anterior | brancas: erro/capivarada (não chance perdida) | blunder, blunder | +5,00 → −3,00 | – | evita FP de chance perdida | ✅ passou |
| S7 | Ótimo: lance único (2º melhor perde ≥0,15 PE) | ótimo | great | +1,00 vs 2º −2,00 | – | – | ✅ passou |
| S8 | Não é ótimo quando a alternativa é quase igual | melhor | best | +1,00 vs 2º +0,60 | – | evita FP de ótimo | ✅ passou |
| S9 | Lances equivalentes (mesma avaliação, mesma busca) | melhor | best | +0,40 = +0,40 | – | – | ✅ passou |
| S10 | Teoria com erro grave não vira "teoria" | capivarada | blunder | – | – | evita FP de teoria | ✅ passou |
| S11 | Teoria correta | teoria | book | – | – | – | ✅ passou |
| S12 | Recaptura não é brilhante | não brilhante | best | – | – | evita FP | ✅ passou |
| E1 | Motor da revisão é o Stockfish 18 com a rede NNUE completa | id name Stockfish 18 + nn-c288c895ea92 (rede grande) | id name Stockfish 18 WASM / info string NNUE evaluation using nn-c288c895ea92.nnue (125MiB, (102384, 1024, 15, 32, 1)) / info string NNUE evaluation using nn-37f18f62d772.nnue (6MiB, (22528, 128, 15, 32, 1)) / bestmove e2e4 ponder c7c5 | – | – | – | ✅ passou |
| E2 | Ópera (Morphy 1858): 13.Txd7 e 16.Db8+ brilhantes | 13.Rxd7 e 16.Qb8+ = brilhante | Rxd7 = brilliant (perda PE 0.000, antes 0.866 → depois 0.866, confiança 0.69) · Qb8+ = brilliant (perda PE 0.000, antes 1.000 → depois 1.000, confiança 1) | +5.06 / #2 | brancas | – | ✅ passou |
| E3 | Ópera: precisão (brancas ≥85 e acima das pretas) e erro só das pretas | brancas ≥85 > pretas; brancas sem erro/capivarada; pretas com ≥1 | brancas 99.5 · pretas 84.4 · erros brancas 0 · erros pretas 1 | – | – | – | ✅ passou |
| E4 | Ópera: mate e resposta forçada | 16...Cxb8 (único lance) e 17.Td8# = melhor | Nxb8 = best (perda PE 0.000, antes 0.000 → depois 0.000) · Rd8# = best (perda PE 0.000, antes 1.000 → depois 1.000) | – | pretas / brancas | – | ✅ passou |
| E5 | Mate do Louco: 2.g4?? capivarada mesmo estando na base de aberturas | 2.g4 = capivarada; 2...Dh4# = melhor | g4 = blunder (perda PE 0.450, antes 0.450 → depois 0.000) · Qh4# = best (perda PE 0.000, antes 1.000 → depois 1.000) | -0.75 → #-1 | brancas erram | – | ✅ passou |
| E6 | Mate do Pastor: 3...Cf6?? capivarada; 4.Dxf7# não é brilhante | 3...Nf6 = capivarada; 4.Qxf7# = melhor | Nf6 = blunder (perda PE 0.528, antes 0.528 → depois 0.000) · Qxf7# = best (perda PE 0.000, antes 1.000 → depois 1.000) | -0.41 → #1 | pretas erram | mate com captura de peão não é brilhante | ✅ passou |
| E7 | Mate de Légal: 5.Cxe5!! brilhante, 5...Bxd1?? capivarada, 7.Cd5# melhor | brilhante / capivarada / melhor | Nxe5 = brilliant (perda PE 0.000, antes 0.635 → depois 0.635, confiança 0.78) · Bxd1 = blunder (perda PE 0.367, antes 0.367 → depois 0.000) · Nd5# = best (perda PE 0.000, antes 1.000 → depois 1.000) | +1.88 / +1.85 | – | – | ✅ passou |
| E8 | Byrne × Fischer 1956: 17...Be6!! brilhante | 17...Be6 = brilhante | Be6 = brilliant (perda PE 0.000, antes 0.669 → depois 0.669, confiança 0.91) | -2.10 | pretas | – | ✅ passou |
| E9 | Byrne × Fischer: Fischer (pretas) mais preciso | precisão pretas > brancas | brancas 91.7 · pretas 98.2 | – | – | – | ✅ passou |
| E10 | Sacrifício incorreto 4.Bxf7+? não é brilhante | imprecisão/erro/capivarada | Bxf7+ = blunder (perda PE 0.254, antes 0.521 → depois 0.266) | +0.28 → -3.44 | – | evita FP de brilhante | ✅ passou |
| E11 | Mesmo lance, rating 800 × 2400 | perda menor e classificação igual ou mais branda no 800 | 800: blunder (0.210) · 2400: blunder (0.306) | – | – | – | ✅ passou |
| E12 | Ruy Lopez (14 lances de teoria) = teoria | todos "teoria" | book book book book book book book book book book book book book book | – | – | – | ✅ passou |
| E13 | Transposição 1.Cf3 d5 2.d4 Cf6 3.c4 e6 (posição de Gambito da Dama) = teoria | todos "teoria" | book book book book book book | – | – | – | ✅ passou |
| E14 | Saída da teoria: 6.h4 não é teoria | 10 primeiros = teoria; 6.h4 ≠ teoria | book book book book book book book book book book inaccuracy | – | – | evita "qualquer lance inicial é teoria" | ✅ passou |
| E15 | Ótimo: 40...Cf6+ (lance único após 40.Re4??) — puzzle Lichess | 40.Ke4 = erro/capivarada; 40...Nf6+ = ótimo | Ke4 = blunder (perda PE 0.513, antes 0.746 → depois 0.233) · Nf6+ = great (perda PE 0.000, antes 0.767 → depois 0.776) | -4.05 → -4.22 | brancas erram, pretas punem | – | ✅ passou |
| E16 | Chance perdida: 40...a5 depois de 40.Re4?? | 40...a5 = chance perdida | a5 = miss (perda PE 0.511, antes 0.767 → depois 0.257) | +3.66 → -4.05 → +3.77 | pretas | – | ✅ passou |
| E17 | Afogamento: 1.Df7?? (mate em 1 disponível) | capivarada | Qf7 = blunder (perda PE 0.500, antes 1.000 → depois 0.500) | #1 → empate | – | – | ✅ passou |
| E18 | Final de rei e peão (confirmado no tablebase): 1.Rd5?? empata; 1.Rd6 ganha | Kd5 = capivarada; Kd6 = melhor | Kd5 = blunder (perda PE 0.497, antes 0.997 → depois 0.500) · Kd6 = best (perda PE 0.000, antes 0.816 → depois 0.822) | +19.83 → 0.00 | – | – | ✅ passou |
| E19 | Dois mates em 1 equivalentes: 1.Tg8# = melhor | melhor | Rg8# = best (perda PE 0.000, antes 1.000 → depois 1.000) | – | – | – | ✅ passou |
| E20 | Armadilha Blackburne-Shilling: erros dos dois lados | 3...Cd4 imprecisão+, 4.Cxe5 imprecisão+, 5.Cxf7 capivarada, 7...Cf3# melhor | Nd4 = inaccuracy (perda PE 0.064, antes 0.483 → depois 0.419) · Nxe5 = mistake (perda PE 0.126, antes 0.581 → depois 0.455) · Nxf7 = blunder (perda PE 0.263, antes 0.454 → depois 0.190) · Nf3# = best (perda PE 0.000, antes 1.000 → depois 1.000) | – | pretas e brancas | – | ✅ passou |
| E21 | Determinismo: mesma partida 2× com cache limpo | classificações e avaliações idênticas | idênticas=true (11.3s / 12.7s) | – | – | – | ✅ passou |
| E22 | Cache persistente: 3ª rodada usa o cache | idêntica e ≥5× mais rápida | idêntica=true, 12.7s → 0.1s | – | – | – | ✅ passou |

Nenhum erro de JS na página.

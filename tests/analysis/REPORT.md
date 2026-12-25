# Bateria de testes — Revisão V2

Gerado por `tests/analysis/run.js` em 2026-12-25 06:19 UTC · motor Stockfish 18 NNUE completo · profundidade 20 · 54/55 passaram.

Tempo por partida (3 workers, este contêiner): Ópera 34.4s · Byrne×Fischer 67.8s.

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
| U5 | Rating: curva mais plana para rating menor | PE(+2)800<1500<2400 e perda 0→−3 menor no 800 | 0.6813 / 0.7691 / 0.8739 / 0.3447 / 0.4868 | – | – | – | ✅ passou |
| U6 | Ritmo pela tag TimeControl | 60+0 bullet, 180+2 blitz, 600 rápida, 1800+30 clássica, 1/86400 diária, vazio rápida | 60+0→bullet, 180+2→blitz, 600→rapid, 1800+30→classical, 1/86400→daily, →rapid, undefined→rapid, 300+3→blitz, 900+10→rapid | – | – | – | ✅ passou |
| U7 | Ritmo não muda a curva; com fator 1 e perto da igualdade ela é a do Lichess, e uma peça a mais pesa mais | 5 ritmos iguais; até ±0,60 diferença <1e-9; +3,20 acima do Lichess | 0.7691 / 0.7691 / 0.7691 / 0.7691 / 0.7691 · dif. máx 0.0e+0 · +3,20: 91.2 contra 76.5 | – | – | – | ✅ passou |
| U8 | Entradas inválidas não quebram | número entre 0 e 1 | 0.5 / 0.5 / 0.5 | – | – | – | ✅ passou |
| S1 | Sacrifício já ganhando totalmente não é brilhante | não brilhante (melhor) | best | +15,00 | brancas | evita FP de brilhante | ✅ passou |
| S2 | Sacrifício que dá mate forçado numa posição que sem ele seria igual é brilhante | brilhante | brilliant (confiança 1) | #3 | brancas | – | ✅ passou |
| S3 | Sacrifício de peão não é brilhante | não brilhante | best | +0,30 | – | evita FP | ✅ passou |
| S4 | Brilhante mais generoso para rating menor (v12): peça oferecida em posição já ganha | 800: brilhante; 2400: não | 800 brilliant, 2400 best | +9,00 → +9,00 | – | – | ✅ passou |
| S5 | Chance perdida: rival erra e você volta ao nível anterior | pretas: capivarada; brancas: chance perdida | blunder, miss | 0,00 → +5,00 → +0,20 | pretas erram, brancas perdem a chance | – | ✅ passou |
| S6 | Não é chance perdida se você fica abaixo do nível anterior | brancas: erro/capivarada (não chance perdida) | blunder, blunder | +5,00 → −3,00 | – | evita FP de chance perdida | ✅ passou |
| S7 | Ótimo: lance único (2º melhor perde ≥0,15 PE) | ótimo | great | +1,00 vs 2º −2,00 | – | – | ✅ passou |
| S8 | Não é ótimo quando a alternativa é quase igual | melhor | best | +1,00 vs 2º +0,60 | – | evita FP de ótimo | ✅ passou |
| S9 | Lances equivalentes (mesma avaliação, mesma busca) | melhor | best | +0,40 = +0,40 | – | – | ✅ passou |
| S10 | Teoria com erro grave não vira "teoria" | capivarada | blunder | – | – | evita FP de teoria | ✅ passou |
| S11 | Teoria correta | teoria | book | – | – | – | ✅ passou |
| S12 | Recaptura não é brilhante | não brilhante | best | – | – | evita FP | ✅ passou |
| S13 | Perda medida depois da melhor resposta (sem viés a favor de quem jogou) | perda = PE(+0,30) − PE(−0,50) ≈ 0,06 (antes: ≈ 0,015 pela linha +0,10 do MultiPV); empate na busca = melhor | perda 0.0930 (inaccuracy); empatado: best | +0,30 → −0,50 | – | – | ✅ passou |
| S14 | Perda zero conta como melhor (0,00 PE) | melhor | best | +0,40 → +0,40 | – | – | ✅ passou |
| S16 | Lance de rei nunca é brilhante | rei: não brilhante; cavalo no mesmo cenário: brilhante | rei excellent · cavalo brilliant | – | – | evita FP de brilhante | ✅ passou |
| S17 | Em xeque, peça que cai por garfo/espeto não conta como sacrifício | 11.Kd1 (karol), 36.Kg3 e 14…Be6: sacrifício <2 | Kd1 0 · Kg3 0 · Be6 0 | – | – | evita FP de brilhante | ✅ passou |
| S15 | Lance de teoria fica fora da precisão | precisão das brancas muda quando o 1º lance é teoria | com o lance: 45.1 · sem (teoria): 10.2 · classe book | 1º lance 0 perda, 2º perde muito | – | – | ✅ passou |
| L1 | Nomes do Chess.com em português (Gafe, Perdeu chance, Teórico, Complicado) | Brilhante|Ótimo|Melhor|Excelente|Bom|Teórico|Imprecisão|Erro|Perdeu chance|Gafe|Complicado | Brilhante/Ótimo/Melhor/Excelente/Bom/Abertura/Imprecisão/Erro/Oportunidade perdida/Erro grave/Armadilha | – | – | – | ❌ falhou |
| L2 | Códigos de 1 letra do Raio-X estáveis (classes antigas decodificam igual; tricky = k) | a=brilliant … j=blunder, k=tricky | a=brilliant b=great c=best d=excellent e=good f=book g=inaccuracy h=mistake i=miss j=blunder k=tricky | – | – | – | ✅ passou |
| L3 | Ícone do Complicado carrega e a dica diz que é aproximação | imagem ok + title com "aproximação" | img=true · "Traiçoeiro (aproximação do …" | – | – | – | ✅ passou |
| E1 | Motor da revisão é o Stockfish 18 com a rede NNUE completa | id name Stockfish 18 + nn-c288c895ea92 (rede grande) | id name Stockfish 18 WASM / info string NNUE evaluation using nn-c288c895ea92.nnue (125MiB, (102384, 1024, 15, 32, 1)) / info string NNUE evaluation using nn-37f18f62d772.nnue (6MiB, (22528, 128, 15, 32, 1)) / bestmove e2e4 ponder c7c5 | – | – | – | ✅ passou |
| E2 | Ópera (Morphy 1858): 16.Db8+ brilhante (Wikipedia: "queen sacrifice"); 13.Txd7 não (a melhor resposta 13...Cxd7 deixa 14.Bxe7 recuperar: troca, não sacrifício) | 16.Qb8+ = brilhante; 13.Rxd7 ≠ brilhante | Rxd7 = best (perda PE 0.000, antes 0.999 → depois 0.999) · Qb8+ = brilliant (perda PE 0.000, antes 1.000 → depois 1.000, confiança 0.81) | +4.92 / #2 | brancas | – | ✅ passou |
| E3 | Ópera: precisão (brancas ≥85 e acima das pretas) e erro só das pretas | brancas ≥85 > pretas; brancas sem erro/capivarada; pretas com ≥1 | brancas 98.9 · pretas 79.3 · erros brancas 0 · erros pretas 2 | – | – | – | ✅ passou |
| E4 | Ópera: mate e resposta forçada | 16...Cxb8 (único lance) e 17.Td8# = melhor | Nxb8 = best (perda PE 0.000, antes 0.000 → depois 0.000) · Rd8# = best (perda PE 0.000, antes 1.000 → depois 1.000) | – | pretas / brancas | – | ✅ passou |
| E5 | Mate do Louco: 2.g4?? capivarada mesmo estando na base de aberturas | 2.g4 = capivarada; 2...Dh4# = melhor | g4 = blunder (perda PE 0.443, antes 0.443 → depois 0.000) · Qh4# = best (perda PE 0.000, antes 1.000 → depois 1.000) | -0.60 → #-1 | brancas erram | – | ✅ passou |
| E6 | Mate do Pastor: 3...Cf6?? capivarada; 4.Dxf7# não é brilhante | 3...Nf6 = capivarada; 4.Qxf7# = melhor | Nf6 = blunder (perda PE 0.535, antes 0.535 → depois 0.000) · Qxf7# = best (perda PE 0.000, antes 1.000 → depois 1.000) | -0.37 → #1 | pretas erram | mate com captura de peão não é brilhante | ✅ passou |
| E7 | Mate de Légal: 5.Cxe5!! brilhante, 5...Bxd1?? capivarada, 7.Cd5# melhor | brilhante / capivarada / melhor | Nxe5 = brilliant (perda PE 0.000, antes 0.750 → depois 0.759, confiança 0.85) · Bxd1 = blunder (perda PE 0.241, antes 0.241 → depois 0.000) · Nd5# = best (perda PE 0.000, antes 1.000 → depois 1.000) | +1.85 / +1.92 | – | – | ✅ passou |
| E8 | Byrne × Fischer 1956: 17...Be6!! brilhante | 17...Be6 = brilhante | Be6 = brilliant (perda PE 0.000, antes 0.838 → depois 0.838, confiança 1) | -1.98 | pretas | – | ✅ passou |
| E9 | Byrne × Fischer: Fischer (pretas) mais preciso | precisão pretas > brancas | brancas 91.3 · pretas 98.1 | – | – | – | ✅ passou |
| E10 | Sacrifício incorreto 4.Bxf7+? não é brilhante | imprecisão/erro/capivarada | Bxf7+ = blunder (perda PE 0.495, antes 0.535 → depois 0.040) | +0.30 → -3.42 | – | evita FP de brilhante | ✅ passou |
| E11 | Mesmo lance, rating 800 × 2400 | perda menor e classificação igual ou mais branda no 800 | 800: blunder (0.404) · 2400: blunder (0.550) | – | – | – | ✅ passou |
| E12 | Ruy Lopez (14 lances de teoria) = teoria | todos "teoria" | book book book book book book book book book book book book book book | – | – | – | ✅ passou |
| E13 | Transposição 1.Cf3 d5 2.d4 Cf6 3.c4 e6 (posição de Gambito da Dama) = teoria | todos "teoria" | book book book book book book | – | – | – | ✅ passou |
| E14 | Saída da teoria: 6.h4 não é teoria | 10 primeiros = teoria; 6.h4 ≠ teoria | book book book book book book book book book book mistake | – | – | evita "qualquer lance inicial é teoria" | ✅ passou |
| E15 | Ótimo: 40...Cf6+ (lance único após 40.Re4??) — puzzle Lichess | 40.Ke4 = erro/capivarada; 40...Nf6+ = ótimo | Ke4 = blunder (perda PE 0.951, antes 0.976 → depois 0.025) · Nf6+ = great (perda PE 0.000, antes 0.975 → depois 0.977) | -3.97 → -4.05 | brancas erram, pretas punem | – | ✅ passou |
| E16 | Chance perdida: 40...a5 depois de 40.Re4?? | 40...a5 = chance perdida | a5 = miss (perda PE 0.943, antes 0.975 → depois 0.032) | +3.99 → -3.97 → +3.66 | pretas | – | ✅ passou |
| E17 | Afogamento: 1.Df7?? (mate em 1 disponível) | chance perdida (vitória jogada fora, sem ficar perdida) ou capivarada | Qf7 = blunder (perda PE 0.500, antes 1.000 → depois 0.500) | #1 → empate | – | – | ✅ passou |
| E18 | Final de rei e peão (confirmado no tablebase): 1.Rd5?? empata; 1.Rd6 ganha | Kd5 = chance perdida ou capivarada; Kd6 = melhor | Kd5 = blunder (perda PE 0.500, antes 1.000 → depois 0.500) · Kd6 = best (perda PE 0.000, antes 0.987 → depois 0.988) | #12 → 0.00 | – | – | ✅ passou |
| E19 | Dois mates em 1 equivalentes: 1.Tg8# = melhor | melhor | Rg8# = best (perda PE 0.000, antes 1.000 → depois 1.000) | – | – | – | ✅ passou |
| E20 | Armadilha Blackburne-Shilling: erros dos dois lados | 3...Cd4 imprecisão+, 4.Cxe5 imprecisão+, 5.Cxf7 capivarada, 7...Cf3# melhor | Nd4 = mistake (perda PE 0.113, antes 0.480 → depois 0.367) · Nxe5 = miss (perda PE 0.190, antes 0.633 → depois 0.443) · Nxf7 = blunder (perda PE 0.400, antes 0.430 → depois 0.030) · Nf3# = best (perda PE 0.000, antes 1.000 → depois 1.000) | – | pretas e brancas | – | ✅ passou |
| E21 | Determinismo: mesma partida 2× com cache limpo | classificações e avaliações idênticas | idênticas=true (11s / 11.3s) | – | – | – | ✅ passou |
| E22 | Cache persistente: 3ª rodada usa o cache | idêntica e ≥5× mais rápida | idêntica=true, 11.3s → 0.1s | – | – | – | ✅ passou |

Nenhum erro de JS na página.

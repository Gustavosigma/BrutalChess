# Bench do classificador — antes (8577b03, v9) × depois (v18)

Gerado por `tests/analysis/bench/bench.js` em 2026-12-30 15:50 UTC. Mesmas avaliações para as duas versões (`evals.json`, Stockfish 18 NNUE, pipeline da Revisão: MultiPV 2 em tudo + MultiPV 3 nas críticas, profundidade-alvo 20).
Partidas, fontes e rótulos: `games.json` (cada rótulo cita a anotação publicada). Lances sem rótulo não entram em precisão/recall.

## Brilhante: precisão / recall / F1 (só lances rotulados)

| Versão | VP | FP | FN | VN | Precisão | Recall | F1 |
|---|---|---|---|---|---|---|---|
| antes | 2 | 0 | 13 | 118 | 1.00 | 0.13 | 0.24 |
| depois | 12 | 0 | 3 | 118 | 1.00 | 0.80 | 0.89 |

## Lances brilhantes previstos ou esperados

| Partida | Lance | Rótulo | Por quê | Antes | Depois |
|---|---|---|---|---|---|
| opera | 10.Nxb5 | pos | fonte: ! 'a strong sacrifice' | great | brilliant |
| opera | 16.Qb8+ | pos | fonte: ! 'queen sacrifice' | best | brilliant |
| century | 11...Na4 | pos | fonte: !! 'knight sacrifice' | best | brilliant |
| century | 17...Be6 | pos | fonte: !! 'offers to sacrifice his queen' | great | brilliant |
| immortal | 11.Rg1 | – | sem rótulo | brilliant | great |
| immortal | 18.Bd6 | pos | fonte: ! 'offers to sacrifice both of his rooks' | blunder | blunder |
| immortal | 19.e5 | pos | fonte: ! 'sacrifices yet another white rook' | inaccuracy | inaccuracy |
| immortal | 22.Qf6+ | pos | fonte: ! 'queen sacrifice' | best | best |
| evergreen | 19.Rad1 | – | sem rótulo | brilliant | best |
| evergreen | 21.Qxd7+ | pos | fonte: !! | best | brilliant |
| kasparov | 24.Rxd4 | pos | fonte: !! 'the rook sacrifice' | brilliant | brilliant |
| kasparov | 25.Re7+ | pos | fonte: !! | great | brilliant |
| kasparov | 26.Qxd4+ | pos | fonte: ! 'sacrifices a knight' | great | brilliant |
| kasparov | 30...Qc4 | – | sem rótulo | brilliant | great |
| rotlewi | 22...Rxc3 | pos | fonte: !! 'sacrifices to remove the knight' | best | brilliant |
| rotlewi | 23...Rd2 | pos | fonte: !! 'sacrificing a rook in addition to the queen' | best | brilliant |
| lasker_thomas | 11.Qxh7+ | pos | fonte: !! (queen sacrifice and king hunt) | best | brilliant |
| legal_trap | 6.Nxe5 | pos | fonte: ! 'surrenders the queen' / 'queen sacrifice' | brilliant | brilliant |
| opera | 13.Rxd7 | – | sem rótulo | best | brilliant |
| century | 15...Nxc3 | – | sem rótulo | best | brilliant |
| kasparov | 30.Rxb7 | – | sem rótulo | best | brilliant |
| kasparov | 36.Bf1 | – | sem rótulo | great | brilliant |
| rotlewi | 20...Ng4 | – | sem rótulo | best | brilliant |

## Contagem de classes no bench (todos os lances, 469)

| Classe | Antes | Depois |
|---|---|---|
| book | 92 | 92 |
| good | 38 | 21 |
| best | 221 | 182 |
| excellent | 30 | 40 |
| inaccuracy | 19 | 23 |
| mistake | 20 | 23 |
| great | 28 | 32 |
| blunder | 13 | 12 |
| brilliant | 5 | 17 |
| miss | 3 | 9 |
| null | 0 | 18 |

## Complicado e Perdeu chance (todas as partidas) e Brilhante nas partidas da API (sem rótulo)

Não há rótulo público lance a lance para essas classes: a API do Chess.com não traz a classificação de cada lance. A lista é para conferência manual.

| Partida | Lance | Antes → depois | Ameaça | Perda PE |
|---|---|---|---|---|
| immortal | 8.Nh4 | mistake → Perdeu chance | – | 0.232 |
| immortal | 10.g4 | mistake → Perdeu chance | – | 0.316 |
| immortal | 10...Nf6 | good → Perdeu chance | – | 0.121 |
| immortal | 18...Bxg1 | miss → Perdeu chance | – | 0.419 |
| evergreen | 14.Nbd2 | good → Perdeu chance | – | 0.139 |
| evergreen | 14...Bb7 | inaccuracy → Perdeu chance | – | 0.196 |
| lasker_thomas | 9...Bb7 | miss → Perdeu chance | – | 0.232 |
| shilling | 4.Nxe5 | mistake → Perdeu chance | – | 0.175 |
| karol | 6...d6 | inaccuracy → Perdeu chance | – | 0.158 |
| acc0 | 17.Rxd5+ | miss → Perdeu chance | – | 0.024 |
| acc0 | 23.Qxh8 | best → Perdeu chance | – | 0.000 |
| acc1 | 3.Nc3 | inaccuracy → Perdeu chance | – | 0.140 |
| acc1 | 6...Qe7 | blunder → Perdeu chance | – | 0.507 |
| acc1 | 8.O-O | miss → Perdeu chance | – | 0.389 |
| acc1 | 16.Bxf6+ | best → Brilhante | – | 0.000 |
| acc2 | 20...g6 | blunder → Perdeu chance | – | 0.895 |
| acc2 | 22.Re7+ | great → Brilhante | – | 0.000 |
| acc2 | 31.Qg3+ | miss → Perdeu chance | – | 0.220 |
| acc2 | 33.Rxf2 | good → Perdeu chance | – | 0.116 |
| acc3 | 8...Qe6+ | inaccuracy → Perdeu chance | – | 0.202 |
| acc3 | 10...h5 | miss → Perdeu chance | – | 0.594 |
| acc3 | 11.g4 | miss → Perdeu chance | – | 0.589 |
| acc3 | 11...hxg4 | inaccuracy → Perdeu chance | – | 0.218 |
| acc4 | 15.Bxf7+ | tricky → Perdeu chance | – | 0.109 |
| acc6 | 23.Rc8+ | best → Brilhante | – | 0.000 |
| acc7 | 12.O-O | good → Perdeu chance | – | 0.122 |
| acc7 | 12...e4 | good → Perdeu chance | – | 0.149 |
| acc7 | 32...h5 | miss → Perdeu chance | – | 0.445 |
| acc8 | 24...Nxe2 | best → Brilhante | – | 0.000 |
| acc9 | 24.Rf2 | good → Perdeu chance | – | 0.110 |
| acc9 | 26.Qc3 | inaccuracy → Perdeu chance | – | 0.221 |
| acc10 | 19.Ne2 | mistake → Perdeu chance | – | 0.299 |
| acc12 | 37.Kg3 | miss → Perdeu chance | – | 0.213 |
| acc13 | 11.Nfd2 | miss → Perdeu chance | – | 0.316 |
| acc13 | 27.Bxc6 | miss → Perdeu chance | – | 0.308 |
| acc13 | 27...Rf6 | good → Perdeu chance | – | 0.135 |

## Precisão × Chess.com (CAPS2 oficial da API pública)

| Grupo | n | Antes: erro médio (viés) | Depois: erro médio (viés) | Antes >10 pts | Depois >10 pts |
|---|---|---|---|---|---|
| todos | 30 | 3.8 (-0.1) | 2.0 (-1.6) | 2 | 0 |
| rating < 1000 | 18 | 4.4 (-0.9) | 1.6 (-1.2) | 2 | 0 |
| rating ≥ 2500 | 12 | 2.8 (+1.1) | 2.6 (-2.3) | 0 | 0 |

| Partida | Ratings | Chess.com B/P | Antes B/P | Depois B/P |
|---|---|---|---|---|
| acc0 | 493/469 | 93.2 / 80.9 | 90.8 / 73.2 | 88.8 / 78.8 |
| acc1 | 502/485 | 72.7 / 69.3 | 72.7 / 62.3 | 72.9 / 68.2 |
| acc2 | 443/445 | 68.1 / 73.2 | 70.3 / 67.3 | 69.9 / 73.9 |
| acc3 | 214/268 | 26.9 / 34.5 | 26.2 / 45.3 | 20.2 / 32.0 |
| acc4 | 205/278 | 83.4 / 80.2 | 70.9 / 80.4 | 80.8 / 78.8 |
| acc5 | 286/235 | 90.6 / 76.5 | 91.1 / 79.8 | 90.1 / 74.9 |
| acc6 | 296/278 | 97.8 / 91.5 | 94.2 / 87.2 | 97.1 / 90.9 |
| acc7 | 312/305 | 72.5 / 61.5 | 76.0 / 70.6 | 72.2 / 62.8 |
| acc8 | 2911/3441 | 85.5 / 96.9 | 81.9 / 94.4 | 82.5 / 93.9 |
| acc9 | 3442/3020 | 88.4 / 79.2 | 86.9 / 77.2 | 81.4 / 75.1 |
| acc10 | 3461/3311 | 95.0 / 86.1 | 94.9 / 88.5 | 92.8 / 87.1 |
| acc11 | 2874/3448 | 72.7 / 89.6 | 72.3 / 93.8 | 72.3 / 90.5 |
| acc12 | 3449/2873 | 77.8 / 74.5 | 85.3 / 83.1 | 73.9 / 73.2 |
| acc13 | 2872/3450 | 80.1 / 85.3 | 80.8 / 85.5 | 79.4 / 81.5 |
| karol | 279/296 | 69.6 / 87.7 | 65.9 / 90.1 | 69.5 / 87.2 |

## O que mudou na v12 e por quê

- **Escala da avaliação** (`epCp`): a nossa avaliação é convertida para a escala das revisões do Chess.com antes de virar pontos esperados.
- **Brilhante abaixo de 1200**: melhor lance que oferece a peça movida (2 pontos ou mais), mesmo já ganhando. De 1200 para cima nada mudou.
- **Ótimo** logo depois de um erro grande do rival e **Perdeu chance** quando a resposta não aproveita o erro.
- Medido em 16 partidas revisadas no Chess.com, que não ficam no repositório por serem particulares. Resultado em `docs/architecture/MOTOR_DE_CONHECIMENTO.md` (D10).

## O que mudou na v10 e por quê

- **Sacrifício a partir de 2 pontos** (`sacMin`): qualidade e peça por peão entram. A v9 pedia 3 e perdia 11...Ca4 de Fischer e 26.Dxd4+ de Kasparov.
- **Material até a posição aquietar** (`matCurve`): segue a linha do motor em vez de olhar só o lance seguinte. Dama que volta com garfo dois lances depois deixa de contar (`regain`).
- **"Já estava ganho" pela melhor alternativa** ao lance jogado, não pela melhor linha. Sem alternativa medida, não há brilhante.
- **Lance único pode ser brilhante**, desde que a posição depois não seja inferior. Único lance legal nunca é.
- **Perdeu chance** exige vitória na mesa que sumiu sem a posição ficar perdida.
- **Sem avaliação não há classe** (antes virava Melhor).

## Limites deste bench

- Amostra pequena: 15 positivos rotulados. Precisão e recall têm intervalo largo; servem para ver regressões, não para afirmar paridade com o Chess.com.
- Os rótulos positivos são anotações humanas (Wikipedia), não a classificação do Chess.com, que não é pública lance a lance. Os FN que sobram são, em geral, discordância de definição: 18.Bd6 da Imortal é erro grave para o motor; 19.e5 perde 0,044 PE (não é quase o melhor); 22.Df6+ vem com a partida já ganha sem ela.
- Os negativos por regra (recaptura e troca) são verdade por definição; os outros negativos vêm de "?", "??" e "?!" publicados.
- Brilhantes previstos **sem rótulo** (lista acima) não entram em precisão/recall. Vários têm "!" na fonte (11.Tg1 da Imortal, 30...Dc4 de Topalov), mas sem a palavra "sacrifício".

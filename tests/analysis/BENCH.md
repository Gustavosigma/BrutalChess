# Bench do classificador — antes (c12c506, v4) × depois (v5)

Gerado por `tests/analysis/bench/bench.js` em 2026-12-16 20:38 UTC. Mesmas avaliações para as duas versões (`evals.json`, Stockfish 18 NNUE, pipeline da Revisão: MultiPV 2 em tudo + MultiPV 3 nas críticas, profundidade-alvo 20).
Partidas, fontes e rótulos: `games.json` (cada rótulo cita a anotação publicada). Lances sem rótulo não entram em precisão/recall.

## Brilhante: precisão / recall / F1 (só lances rotulados)

| Versão | VP | FP | FN | VN | Precisão | Recall | F1 |
|---|---|---|---|---|---|---|---|
| antes | 10 | 0 | 5 | 118 | 1.00 | 0.67 | 0.80 |
| depois | 11 | 0 | 4 | 118 | 1.00 | 0.73 | 0.85 |

## Lances brilhantes previstos ou esperados

| Partida | Lance | Rótulo | Por quê | Antes | Depois |
|---|---|---|---|---|---|
| opera | 10.Nxb5 | pos | fonte: ! 'a strong sacrifice' | great | great |
| opera | 13.Rxd7 | – | sem rótulo | brilliant | best |
| opera | 16.Qb8+ | pos | fonte: ! 'queen sacrifice' | brilliant | brilliant |
| century | 11...Na4 | pos | fonte: !! 'knight sacrifice' | brilliant | brilliant |
| century | 15...Nxc3 | – | sem rótulo | brilliant | brilliant |
| century | 17...Be6 | pos | fonte: !! 'offers to sacrifice his queen' | brilliant | brilliant |
| immortal | 18.Bd6 | pos | fonte: ! 'offers to sacrifice both of his rooks' | blunder | blunder |
| immortal | 19.e5 | pos | fonte: ! 'sacrifices yet another white rook' | good | good |
| immortal | 22.Qf6+ | pos | fonte: ! 'queen sacrifice' | best | best |
| evergreen | 21.Qxd7+ | pos | fonte: !! | brilliant | brilliant |
| kasparov | 24.Rxd4 | pos | fonte: !! 'the rook sacrifice' | best | brilliant |
| kasparov | 25.Re7+ | pos | fonte: !! | brilliant | brilliant |
| kasparov | 26.Qxd4+ | pos | fonte: ! 'sacrifices a knight' | brilliant | brilliant |
| kasparov | 36.Bf1 | – | sem rótulo | brilliant | brilliant |
| rotlewi | 21...Qh4 | – | sem rótulo | brilliant | brilliant |
| rotlewi | 22...Rxc3 | pos | fonte: !! 'sacrifices to remove the knight' | brilliant | brilliant |
| rotlewi | 23...Rd2 | pos | fonte: !! 'sacrificing a rook in addition to the queen' | brilliant | brilliant |
| lasker_thomas | 11.Qxh7+ | pos | fonte: !! (queen sacrifice and king hunt) | brilliant | brilliant |
| legal_trap | 6.Nxe5 | pos | fonte: ! 'surrenders the queen' / 'queen sacrifice' | brilliant | brilliant |
| immortal | 11.Rg1 | – | sem rótulo | best | brilliant |
| kasparov | 29...Bb7 | – | sem rótulo | great | brilliant |
| kasparov | 30...Qc4 | – | sem rótulo | best | brilliant |
| kasparov | 37.Rd7 | – | sem rótulo | great | brilliant |

## Contagem de classes no bench (todos os lances, 469)

| Classe | Antes | Depois |
|---|---|---|
| book | 121 | 121 |
| inaccuracy | 23 | 23 |
| best | 180 | 178 |
| good | 38 | 38 |
| excellent | 30 | 30 |
| mistake | 16 | 16 |
| great | 30 | 28 |
| brilliant | 14 | 18 |
| blunder | 13 | 13 |
| miss | 4 | 4 |

## Complicado e Perdeu chance (todas as partidas) e Brilhante nas partidas da API (sem rótulo)

Não há rótulo público lance a lance para essas classes: a API do Chess.com não traz a classificação de cada lance. A lista é para conferência manual.

| Partida | Lance | Antes → depois | Ameaça | Perda PE |
|---|---|---|---|---|
| immortal | 17.Nd5 | miss → Perdeu chance | – | 0.075 |
| immortal | 18...Bxg1 | miss → Perdeu chance | – | 0.187 |
| rotlewi | 19...Bb6+ | miss → Perdeu chance | – | 0.083 |
| lasker_thomas | 9...Bb7 | miss → Perdeu chance | – | 0.126 |
| acc0 | 17.Rxd5+ | miss → Perdeu chance | – | 0.135 |
| acc0 | 19.Bd3 | miss → Perdeu chance | – | 0.167 |
| acc1 | 8.O-O | miss → Perdeu chance | – | 0.154 |
| acc2 | 20.Qh5+ | miss → Perdeu chance | – | 0.313 |
| acc2 | 31.Qg3+ | miss → Perdeu chance | – | 0.083 |
| acc3 | 10...h5 | miss → Perdeu chance | – | 0.262 |
| acc3 | 11.g4 | miss → Perdeu chance | – | 0.258 |
| acc3 | 13...Bxg4 | miss → Perdeu chance | – | 0.254 |
| acc4 | 15.Bxf7+ | good → Complicado | fork | 0.035 |
| acc5 | 17.Bxg7 | brilliant → Brilhante | – | 0.000 |
| acc6 | 17.Qe3 | brilliant → Brilhante | – | 0.000 |
| acc7 | 32...h5 | miss → Perdeu chance | – | 0.193 |
| acc8 | 22.Nxd4 | brilliant → Brilhante | – | 0.000 |
| acc9 | 33...Rbb8 | miss → Perdeu chance | – | 0.190 |
| acc12 | 37.Kg3 | miss → Perdeu chance | – | 0.152 |
| acc12 | 37...Na5 | miss → Perdeu chance | – | 0.088 |
| acc13 | 11.Nfd2 | miss → Perdeu chance | – | 0.112 |
| acc13 | 27.Bxc6 | miss → Perdeu chance | – | 0.104 |

## Precisão × Chess.com (CAPS2 oficial da API pública)

| Grupo | n | Antes: erro médio (viés) | Depois: erro médio (viés) | Antes >10 pts | Depois >10 pts |
|---|---|---|---|---|---|
| todos | 30 | 8.4 (+4.5) | 7.7 (+2.8) | 8 | 7 |
| rating < 1000 | 18 | 9.8 (+3.5) | 9.1 (+1.8) | 5 | 5 |
| rating ≥ 2500 | 12 | 6.4 (+6.0) | 5.5 (+4.3) | 3 | 2 |

| Partida | Ratings | Chess.com B/P | Antes B/P | Depois B/P |
|---|---|---|---|---|
| acc0 | 493/469 | 93.2 / 80.9 | 92.4 / 77.2 | 94.8 / 78.5 |
| acc1 | 502/485 | 72.7 / 69.3 | 80.4 / 69.2 | 79.0 / 66.2 |
| acc2 | 443/445 | 68.1 / 73.2 | 79.3 / 68.9 | 77.1 / 62.1 |
| acc3 | 214/268 | 26.9 / 34.5 | 49.6 / 60.7 | 45.8 / 55.9 |
| acc4 | 205/278 | 83.4 / 80.2 | 43.9 / 82.0 | 43.1 / 80.7 |
| acc5 | 286/235 | 90.6 / 76.5 | 93.8 / 84.8 | 93.2 / 84.2 |
| acc6 | 296/278 | 97.8 / 91.5 | 96.9 / 84.3 | 96.9 / 83.5 |
| acc7 | 312/305 | 72.5 / 61.5 | 81.5 / 81.0 | 78.4 / 78.5 |
| acc8 | 2911/3441 | 85.5 / 96.9 | 83.1 / 97.2 | 81.7 / 96.8 |
| acc9 | 3442/3020 | 88.4 / 79.2 | 92.4 / 86.8 | 90.9 / 85.3 |
| acc10 | 3461/3311 | 95.0 / 86.1 | 95.9 / 94.1 | 94.9 / 92.7 |
| acc11 | 2874/3448 | 72.7 / 89.6 | 84.9 / 96.2 | 82.3 / 95.4 |
| acc12 | 3449/2873 | 77.8 / 74.5 | 91.2 / 89.4 | 89.6 / 87.5 |
| acc13 | 2872/3450 | 80.1 / 85.3 | 80.5 / 90.7 | 76.4 / 88.6 |
| karol | 279/296 | 69.6 / 87.7 | 73.3 / 94.2 | 71.1 / 93.0 |

## O que mudou no Brilhante (v4 → v5) e por quê

- **Sacrifício depois da melhor resposta** (`sacKeep`): a peça oferecida tem que continuar en prise depois da melhor resposta do motor (recusa) ou, se for tomada, o material não pode voltar no nosso lance seguinte. Troca e combinação de recuperação imediata deixam de contar.
- **A resposta da partida não decide mais**: a v4 media o "sacrifício" também pela continuação jogada, então uma resposta ruim do rival criava brilhante (ex.: 13.Txd7 da Ópera: a melhor resposta, 13...Cxd7, deixa 14.Bxe7 recuperar; a partida seguiu 13...Txd7). Agora a continuação da partida só entra quando não há linha do motor.
- **Peça deixada en prise** (`leftHang`): uma peça que já estava atacada, podia fugir para casa segura e foi deixada lá conta como oferta (17...Be6!! de Fischer). Sem saída segura não conta (peça presa não é sacrifício); em xeque nada conta.
- **Posição não perdida depois** (PE ≥ 0,40; antes 0,48): 0,48 barrava sacrifícios corretos em posição igual (24.Txd4!! de Kasparov, PE 0,47).
- Sem casos especiais por partida: as regras são as mesmas para todo lance.

## Limites deste bench

- Amostra pequena: 15 positivos rotulados. Precisão e recall têm intervalo largo; servem para ver regressões, não para afirmar paridade com o Chess.com.
- Os rótulos positivos são anotações humanas (Wikipedia), não a classificação do Chess.com, que não é pública lance a lance. Os FN que sobram são, em geral, discordância de definição: 18.Bd6 da Imortal é erro grave para o motor; 22.Df6+ vem com mate em 2 já garantido (posição decidida); 10.Cxb5 da Ópera entrega cavalo por 2 peões (sacrifício líquido <2); 19.e5 da Imortal perde 0,044 PE (não é o melhor nem quase).
- Os negativos por regra (recaptura e troca) são verdade por definição; os outros negativos vêm de "?", "??" e "?!" publicados.
- Brilhantes previstos **sem rótulo** (lista acima) não entram em precisão/recall. Vários têm "!" na fonte (11.Tg1 da Imortal, 30...Dc4 de Topalov), mas sem a palavra "sacrifício".

## Precisão v9 (23/12)
- `accGame`: média de potência (p=0,7) das perdas em win%, depois 103,1668·e^(−0,105·m)−3,1668.
- Calibrada em 14 partidas (28 jogadores) com a precisão oficial do Chess.com: erro médio de 7,97 para 3,81 pontos; deixando uma partida de fora por vez, 3,81.
- É aproximação: a fórmula do Chess.com (CAPS2) é fechada. Partidas em `bench/acc_games.json`.
- Esforço: SF18 completo com 300 mil nós fica a 0,58 ponto de win% da busca de 2,5 milhões; a versão leve com 150 mil, a 1,53.

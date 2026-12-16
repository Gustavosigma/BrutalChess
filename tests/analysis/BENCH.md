# Bench do classificador — antes (c12c506, v4) × depois (v5)

Gerado por `tests/analysis/bench/bench.js` em 2026-12-16 20:28 UTC. Mesmas avaliações para as duas versões (`evals.json`, Stockfish 18 NNUE, pipeline da Revisão: MultiPV 2 em tudo + MultiPV 3 nas críticas, profundidade-alvo 20).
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

## Complicado e Perdeu chance (versão nova) no bench

Não há rótulo público lance a lance para essas classes (o Chess.com não expõe a classificação por lance na API); a lista é para conferência manual.

| Partida | Lance | Classe | Ameaça | Perda PE |
|---|---|---|---|---|
| immortal | 17.Nd5 | Perdeu chance | – | 0.075 |
| immortal | 18...Bxg1 | Perdeu chance | – | 0.187 |
| rotlewi | 19...Bb6+ | Perdeu chance | – | 0.083 |
| lasker_thomas | 9...Bb7 | Perdeu chance | – | 0.126 |

## Precisão × Chess.com (CAPS2 oficial da API pública)

| Grupo | n | Antes: erro médio (viés) | Depois: erro médio (viés) | Antes >10 pts | Depois >10 pts |
|---|---|---|---|---|---|
| todos | 10 | 8.7 (+6.9) | 8.1 (+4.7) | 3 | 3 |
| rating < 1000 | 10 | 8.7 (+6.9) | 8.1 (+4.7) | 3 | 3 |

| Partida | Ratings | Chess.com B/P | Antes B/P | Depois B/P |
|---|---|---|---|---|
| acc0 | 493/469 | 93.2 / 80.9 | 92.4 / 77.2 | 94.8 / 78.5 |
| acc1 | 502/485 | 72.7 / 69.3 | 80.4 / 69.2 | 79.0 / 66.2 |
| acc2 | 443/445 | 68.1 / 73.2 | 79.3 / 68.9 | 77.1 / 62.1 |
| acc3 | 214/268 | 26.9 / 34.5 | 49.6 / 60.7 | 45.8 / 55.9 |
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

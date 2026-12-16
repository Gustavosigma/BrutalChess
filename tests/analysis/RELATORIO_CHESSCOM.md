# Diagnóstico lance a lance: Brutal × Chess.com

Partida: **karol2150 (brancas, 279) × Felix2447 (pretas, 296)**, blitz 180+2, 10/12/2026. As pretas venceram por mate (0-1) em 18 lances, ou seja, 36 meios-lances.
Análise feita em 16/12/2026 na branch `worktree-agent-a6306ab9b53c454d8`.

A comparação com o Chess.com é feita pelo **ícone** de cada classe, não pelo nome (ver seção 7).
Este relatório não afirma reproduzir fórmulas do Chess.com: o CAPS2 e os Pontos Esperados deles não são públicos.

## 1. É o mesmo PGN?

Sim. O PGN não foi colado à mão: veio da API pública do Chess.com (`api.chess.com/pub/player/felix2447/games/2026/12`), partida `https://www.chess.com/game/live/189223633470`.

| Campo | API | Documento do dono |
|---|---|---|
| Brancas / Pretas | karol2150 (279) / Felix2447 (296) | igual |
| Ritmo / data | 180+2 / 2026.12.10 | igual |
| Resultado | 0-1, mate (`18…Qc2#`) | igual |
| Precisão (API) | 69.6 / 87.67 | 69,6 / 87,7 |
| Abertura (ECOUrl) | Bishop's Opening, Berlin Defense, 3.d3 Bc5 | – |

Lances: `1.e4 e5 2.Bc4 Nf6 3.d3 Bc5 4.Bg5 Nc6 5.Bxf6 Qxf6 6.Qe2 d6 7.Nf3 Bd4 8.Nc3 O-O 9.Nxd4 Nxd4 10.Qh5 Nxc2+ 11.Kd1 Nxa1 12.Ne2 Be6 13.Bxe6 fxe6 14.Nd4 exd4 15.Re1 Qxf2 16.Re2 Qf1+ 17.Re1 Qxd3+ 18.Kc1 Qc2# 0-1`

**Limite importante:** a classificação lance a lance do Chess.com não estava acessível. A rota interna do "Game Review" deles foi bloqueada neste ambiente, e a API pública só traz a precisão.

Por isso a coluna "Chess.com" da tabela foi **deduzida** dos totais do documento e das avaliações. Ela vem marcada como "prov." (provável) ou "não identificável". Quando os totais permitiam mais de uma possibilidade para um lance, nenhuma classe foi atribuída a ele.

## 2. Totais

| | Chess.com B / P | Brutal do dono (código antigo) B / P | Brutal antes (código antigo, reanalisado aqui) B / P | Brutal depois (código novo) B / P |
|---|---|---|---|---|
| Precisão | 69,6 / 87,7 | 75,4 / 94,6 | 75,2 / 94,6 | **73,3 / 94,2** |
| Livro | 3 / 3 | 3 / 2 | 3 / 2 | **3 / 3** |
| !! (Brilhante) | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |
| ! | 0 / 1 | 0 / 0 | 0 / 0 | 0 / 0 |
| ★ Melhor | 4 / 9 | 4 / 9 | 4 / 10 | 4 / 10 |
| 👍 | 5 / 2 | 1 / 4 | 2 / 2 | 2 / 2 |
| Bom | 0 / 1 | 6 / 2 | 3 / 3 | 4 / 3 |
| ?! Imprecisão | 2 / 1 | 2 / 1 | 4 / 1 | 3 / 0 |
| ? Erro | 3 / 0 | 1 / 0 | 1 / 0 | 1 / 0 |
| Chance perdida | 0 / 1 | 0 / 0 | 0 / 0 | 0 / 0 |
| ?? Capivarada | 1 / 0 | 1 / 0 | 1 / 0 | 1 / 0 |

Os números do dono saíram do código antigo, num dos modos antigos (rápida/normal/profunda), num aparelho desconhecido. A reanálise "antes" usou o mesmo código antigo com 350 mil nós por posição e 1 milhão nas críticas.

As classes que ficam na borda entre duas faixas mudam um pouco com a profundidade: nas brancas, 👍 foi de 1 para 2 e Bom de 6 para 3. A precisão quase não muda (75,4 → 75,2).

## 3. Tabela lance a lance

- **Aval.**: sempre do ponto de vista das brancas.
- **Aval. depois**: busca da posição seguinte, já com a melhor resposta do adversário.
- **Perda (cp)** e **Perda PE**: do ponto de vista de quem jogou. PE (Pontos Esperados) usa a curva do rating de quem jogou, no ritmo blitz.
- **Antes**: código anterior a esta branch. **Depois**: código final.
- **Diferença**:
  - **igual**: bate com o provável do Chess.com;
  - **talvez**: bate com uma das opções possíveis;
  - **diverge**: diferente;
  - **?**: a classe do Chess.com não é identificável.

| Nº | Jogador | Lance | Aval. antes | Aval. depois (após a melhor resposta) | Melhor lance | Perda (cp) | Perda PE antes → depois | Brutal antes | Brutal depois | Chess.com | Diferença | Causa provável |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1. | karol2150 (B) | e4 | +0.37 | +0.35 | e4 | 0 | 0.000 → 0.000 | Livro | Livro | Livro (prov.) | igual |  |
| 1… | Felix2447 (P) | e5 | +0.35 | +0.46 | e5 | 0 | 0.000 → 0.000 | Livro | Livro | Livro (prov.) | igual |  |
| 2. | karol2150 (B) | Bc4 | +0.46 | -0.08 | Nf3 | 54 | 0.028 → 0.028 | Livro | Livro | Livro (prov.) | igual |  |
| 2… | Felix2447 (P) | Nf6 | -0.08 | +0.01 | Nf6 | 0 | 0.000 → 0.000 | Livro | Livro | Livro (prov.) | igual |  |
| 3. | karol2150 (B) | d3 | +0.01 | +0.07 | Nc3 | 0 | 0.000 → 0.000 | Livro | Livro | Livro (prov.) | igual |  |
| 3… | Felix2447 (P) | Bc5 | +0.07 | +0.15 | c6 | 8 | 0.005 → 0.004 | 👍 Excelente | Livro | Livro (prov.) | igual | Antes não era livro (posição fora da base local). Corrigido: a base de mestres do Lichess tem 844 partidas nesta posição. |
| 4. | karol2150 (B) | Bg5 | +0.15 | -0.06 | Nf3 | 21 | 0.013 → 0.011 | 👍 Excelente | 👍 Excelente | não identificável | ? |  |
| 4… | Felix2447 (P) | Nc6 | -0.06 | +0.10 | h6 | 16 | 0.006 → 0.008 | 👍 Excelente | 👍 Excelente | 👍 (prov.) | igual |  |
| 5. | karol2150 (B) | Bxf6 | +0.10 | -0.76 | c3 | 86 | 0.045 → 0.044 | Bom | Bom | não identificável | ? | As brancas não têm nenhum "Bom" no Chess.com (👍 5, ?! 2, ? 3, ?? 1): este lance é 👍 ou pior lá. Não dá para saber qual sem os dados por lance. |
| 5… | Felix2447 (P) | Qxf6 | -0.76 | -0.72 | Qxf6 | 0 | 0.000 → 0.000 | ★ Melhor | ★ Melhor | ★ (prov.) | igual |  |
| 6. | karol2150 (B) | Qe2 | -0.72 | -1.98 | Nf3 | 126 | 0.063 → 0.063 | ?! Imprecisão | ?! Imprecisão | não identificável | ? | Brutal: 0,063 PE no rating 279 (faixa ?! é 0,05–0,10). O Chess.com tem 3 "?" nas brancas: este, 14.Nd4 ou 16.Re2 podem ser "?" lá (curva mais inclinada). |
| 6… | Felix2447 (P) | d6 | -1.98 | -1.03 | Nd4 | 95 | 0.053 → 0.048 | ?! Imprecisão | Bom | Chance perdida (prov.) | diverge | 6.Qe2 perdeu só 0,063 PE no rating 279, abaixo dos 0,10 exigidos para haver "chance perdida". Com a curva sem achatamento (2400) vira chance perdida. Mesma causa do 10…Nxc2+. Perda própria 0,048 PE (Bom); antes 0,053 (?!): diferença de busca, não de regra. |
| 7. | karol2150 (B) | Nf3 | -1.03 | -0.87 | Nf3 | 0 | 0.000 → 0.000 | ★ Melhor | ★ Melhor | ★ (prov.) | igual |  |
| 7… | Felix2447 (P) | Bd4 | -0.87 | -0.48 | Ne7 | 39 | 0.021 → 0.020 | Bom | 👍 Excelente | 👍 ou Bom | talvez | 0,020 PE: no limite exato entre 👍 (≤0,02) e Bom. Antes 0,021 (Bom); a diferença é ruído de profundidade. |
| 8. | karol2150 (B) | Nc3 | -0.48 | -0.44 | Nc3 | 0 | 0.000 → 0.000 | ★ Melhor | ★ Melhor | ★ (prov.) | igual |  |
| 8… | Felix2447 (P) | O-O | -0.44 | +0.37 | Bxc3+ | 81 | 0.044 → 0.042 | Bom | Bom | ?! (prov.) | diverge | 0,042 PE (faixa Bom ≤0,05). Vira ?! com fator de curva ≥0,7 (rating ~1100+). Mesma causa. |
| 9. | karol2150 (B) | Nxd4 | +0.37 | -0.55 | Nd5 | 92 | 0.051 → 0.047 | ?! Imprecisão | Bom | não identificável | ? | As brancas não têm nenhum "Bom" no Chess.com (👍 5, ?! 2, ? 3, ?? 1): este lance é 👍 ou pior lá. Não dá para saber qual sem os dados por lance. |
| 9… | Felix2447 (P) | Nxd4 | -0.55 | -0.60 | Nxd4 | 0 | 0.000 → 0.000 | ★ Melhor | ★ Melhor | ★ (prov.) | igual |  |
| 10. | karol2150 (B) | Qh5 | -0.60 | -4.10 | Qd2 | 350 | 0.171 → 0.168 | ? Erro | ? Erro | ? ou ?? | talvez | Brutal: 0,168 PE (Erro, faixa 0,10–0,20). Na curva neutra (sem achatar por rating) seria 0,27 → ??. Um dos dois (este ou 17.Re1) é a "??" do Chess.com. |
| 10… | Felix2447 (P) | Nxc2+ | -4.10 | -3.69 | Nxc2+ | 0 | 0.000 → 0.000 | ★ Melhor | ★ Melhor | ! (prov.) | diverge | Única divergência de ícone "!" confirmada pelos totais. A 2ª opção (…c6, −1,35) fica 0,130 PE abaixo na curva do rating 296 (limite do "!" é 0,15). A partir de ~1200 de rating (fator 0,73) vira "!". Causa: o Brutal achata mais a curva para rating baixo do que o Chess.com parece achatar. |
| 11. | karol2150 (B) | Kd1 | -3.69 | -4.79 | Ke2 | 110 | 0.035 → 0.047 | Bom | Bom | não identificável | ? | As brancas não têm nenhum "Bom" no Chess.com (👍 5, ?! 2, ? 3, ?? 1): este lance é 👍 ou pior lá. Não dá para saber qual sem os dados por lance. Antes a perda era 0,035 por causa do viés do "maior entre duas avaliações" (corrigido); agora 0,047. |
| 11… | Felix2447 (P) | Nxa1 | -4.79 | -4.80 | Qxf2 | 0 | 0.000 → 0.000 | ★ Melhor | ★ Melhor | ★ (prov.) | igual | Antes era ★ pelo viés do "maior entre duas avaliações"; agora é ★ porque a perda é 0,00 (Qxf2 e Nxa1 empatam). |
| 12. | karol2150 (B) | Ne2 | -4.80 | -5.24 | Kc1 | 44 | 0.012 → 0.018 | 👍 Excelente | 👍 Excelente | não identificável | ? |  |
| 12… | Felix2447 (P) | Be6 | -5.24 | -4.54 | c6 | 70 | 0.023 → 0.028 | Bom | Bom | 👍 ou Bom | talvez | 0,028 PE (Bom). Um entre 7…Bd4 e 12…Be6 é "Bom" no Chess.com, o outro 👍. |
| 13. | karol2150 (B) | Bxe6 | -4.54 | -4.73 | Bxe6 | 0 | 0.000 → 0.000 | ★ Melhor | ★ Melhor | ★ (prov.) | igual |  |
| 13… | Felix2447 (P) | fxe6 | -4.73 | -4.92 | fxe6 | 0 | 0.000 → 0.000 | ★ Melhor | ★ Melhor | ★ (prov.) | igual |  |
| 14. | karol2150 (B) | Nd4 | -4.92 | -7.24 | Rf1 | 232 | 0.083 → 0.083 | ?! Imprecisão | ?! Imprecisão | não identificável | ? | Idem 6.Qe2: 0,083 PE aqui; pode ser "?" no Chess.com. |
| 14… | Felix2447 (P) | exd4 | -7.24 | -7.00 | exd4 | 0 | 0.000 → 0.000 | ★ Melhor | ★ Melhor | ★ (prov.) | igual |  |
| 15. | karol2150 (B) | Re1 | -7.00 | -8.14 | Rf1 | 114 | 0.034 → 0.034 | Bom | Bom | não identificável | ? | As brancas não têm nenhum "Bom" no Chess.com (👍 5, ?! 2, ? 3, ?? 1): este lance é 👍 ou pior lá. Não dá para saber qual sem os dados por lance. |
| 15… | Felix2447 (P) | Qxf2 | -8.14 | -8.17 | Qxf2 | 0 | 0.000 → 0.000 | ★ Melhor | ★ Melhor | ★ (prov.) | igual |  |
| 16. | karol2150 (B) | Re2 | -8.17 | -12.05 | Qe2 | 388 | 0.062 → 0.080 | ?! Imprecisão | ?! Imprecisão | não identificável | ? | Idem: 0,080 PE aqui; pode ser "?" no Chess.com. |
| 16… | Felix2447 (P) | Qf1+ | -12.05 | -10.86 | Qf1+ | 0 | 0.000 → 0.000 | ★ Melhor | ★ Melhor | ★ (prov.) | igual |  |
| 17. | karol2150 (B) | Re1 | -10.86 | #-2 | Kd2 | 1914 | 0.111 → 0.097 | ?? Capivarada | ?? Capivarada | ?? ou ? | talvez | Entrega mate em 2 numa posição já perdida (−10,86). Brutal: entregar mate forçado é ?? se o PE antes era ≥0,05 (aqui 0,097). Se o Chess.com deu ?? a 10.Qh5, este é "?". |
| 17… | Felix2447 (P) | Qxd3+ | #-2 | #-1 | Qxd3+ | 0 | 0.000 → 0.000 | ★ Melhor | ★ Melhor | ★ (prov.) | igual |  |
| 18. | karol2150 (B) | Kc1 | #-1 | #-1 | Kc1 | 0 | 0.000 → 0.000 | ★ Melhor | ★ Melhor | ★ (prov.) | igual |  |
| 18… | Felix2447 (P) | Qc2# | #-1 | mateado | Qc2# | 0 | 0.000 → 0.000 | ★ Melhor | ★ Melhor | ★ (prov.) | igual |  |

Antes (código antigo): brancas 75.2% (Livro 3, 👍 Excelente 2, Bom 3, ?! Imprecisão 4, ★ Melhor 4, ? Erro 1, ?? Capivarada 1) · pretas 94.6% (Livro 2, 👍 Excelente 2, ★ Melhor 10, ?! Imprecisão 1, Bom 3)

Depois (código novo): brancas 73.3% (Livro 3, 👍 Excelente 2, Bom 4, ?! Imprecisão 3, ★ Melhor 4, ? Erro 1, ?? Capivarada 1) · pretas 94.2% (Livro 3, 👍 Excelente 2, ★ Melhor 10, Bom 3)

## 4. O que foi investigado, item por item

| Item do documento | O que encontrei | Ação |
|---|---|---|
| Perspectiva da avaliação | `povE` converte a avaliação para o ponto de vista de quem jogou; na tabela, os lances das pretas usam o sinal invertido. Mate a favor vale 1 PE, mate contra vale 0. | Sem erro. |
| Avaliação "depois", **após a melhor resposta** | **Erro encontrado.** O "depois" era o **maior** valor entre (a) a busca da posição seguinte e (b) a linha do lance jogado no MultiPV da posição anterior, que é mais rasa e às vezes otimista. Resultado: viés sempre a favor de quem jogou, com perda menor e precisão maior. Exemplo: 11.Kd1 tinha perda 0,035; o certo é 0,047. | Corrigido em `classifyCore`. O "depois" agora é a busca da posição seguinte. Só o lance do motor, ou um lance empatado com ele **na mesma busca**, tem perda zero. Teste S13. |
| Profundidade suficiente | Reanalisei 6 partidas com ~3× mais nós (1 milhão por posição, 1,5 milhão nas críticas). A precisão mudou no máximo 1,3 ponto (karol: 75,2/94,9 → 75,7/93,6). Entre 83% e 93% das classes ficaram idênticas (karol: 30 de 36). | A diferença para o Chess.com **não** vem da profundidade. A análise única usa 300 mil nós por posição (profundidade ~16) e 1 milhão nas críticas (~19–20). |
| MultiPV | Passada 1: MultiPV 2 em todas as posições. Passada 2: MultiPV 3 nas posições críticas. O 2º melhor lance serve para o "!" (lance único) e para detectar empates. | Sem erro. |
| Comparações consistentes | A regra antiga do "maior valor" misturava buscas diferentes. Agora a perda é sempre a busca da posição i menos a busca da posição i+1, e empate só conta dentro da mesma busca. | Corrigido (ver acima). |
| Calibração cp → PE | Curva logística `1/(1+e^(−k·cp))`, com k = 0,00368 × fator de rating × fator de ritmo. Medi o k real em ~310 mil partidas avaliadas do Lichess (out/2025). Em blitz e rápida ele cresce com o rating: 0,46 abaixo de 900, ~0,87 entre 1900 e 2100. Isso é coerente com o fator do Brutal (0,56 em 279 blitz). No bullet, os dados reais são bem mais planos que a curva do Brutal. | Curva mantida. O bullet fica anotado como possível ajuste futuro. |
| Rating de cada jogador | `anElo` lê WhiteElo/BlackElo: brancas 279, pretas 296, cada lado com a própria curva. Ritmo: 180+2 dá 180 + 40×2 = 260 s, que é blitz. | Sem erro. |
| Ordem dos limites | Precedência: Livro → Brilhante → ! → Chance perdida → faixas. Faixas: ★ 0 · 👍 ≤0,02 · Bom ≤0,05 · ?! ≤0,10 · ? ≤0,20 · ?? >0,20, com o limite superior incluso e sem sobreposição. Testes S1–S12. | Perda **0,00** agora conta como ★, como o "Best 0.00" da tabela de Pontos Esperados do Chess.com (teste S14). 11…Nxa1 continua ★, agora pelo motivo certo. |
| Identificação de livro | **Erro encontrado.** A base local (aberturas do Lichess, ~12 mil posições) não tinha 3…Bc5. Essa posição tem 844 partidas de mestres, e o próprio Chess.com dá nome à abertura nesse lance. | Nova função `bookNet`, que consulta a base de **mestres** do Lichess até o lance 15 de cada lado. Conta como livro a posição com pelo menos 10 partidas e para na primeira que não é. Guarda cache local e, sem rede, usa só a base local. Livro das pretas: 2 → 3, igual ao Chess.com. |
| Categorias especiais sobrescrevendo | "Entregar mate forçado" vira ?? se o PE antes era ≥0,05; abaixo disso vira ?. Em 17.Re1 o PE antes era 0,097, então ??. "Chance perdida" exige que o lance anterior do rival tenha perdido mais de 0,10 PE. | Sem erro de regra. As diferenças vêm da curva (seção 6). |
| Contagem | Em 37 partidas (2116 lances), cada lance tem exatamente 1 classe válida e a soma das classes é igual ao número de lances. | Nenhuma inconsistência. |
| Precisão só com os lances do jogador | Sim: `acc[side]` só recebe lances daquele lado. **Porém** os lances de teoria entravam como ~100% e puxavam a média para cima. | Lances de livro agora ficam fora da precisão (teste S15). |
| Motor, NNUE, configuração, mates | Stockfish 18 WASM com a rede NNUE grande `nn-c288c895ea92` (125 MiB) e a pequena `nn-37f18f62d772`. Hash de 32 MB em todo aparelho. `ucinewgame` e `go nodes` por posição, o que torna a análise determinística. Mate vale PE 1 ou 0. O teste E1 confirma o motor. | Ok. |

## 5. Precisão: por que o Brutal dava mais e o que mudou

Comparação com a precisão **oficial** do Chess.com em 37 partidas públicas (74 precisões), sem nenhum multiplicador:

| Versão | Todos: erro médio (viés) | Baixo (~150–500) | Médio (~700–1900) | Alto (2700+) | Diferença >10 pts |
|---|---|---|---|---|---|
| Antes (código antigo) | 8,7 (+6,4) | 9,7 (+6,0) | 6,9 (+6,9) | 7,6 (+7,6) | 23 |
| Só sem o viés do "maior valor" | 8,5 (+6,1) | 9,5 (+5,7) | 6,6 (+6,6) | 7,2 (+7,2) | 22 |
| **Final** (sem viés + teoria fora da média) | **8,1 (+4,5)** | **9,4 (+3,7)** | **5,5 (+5,5)** | **6,7 (+6,5)** | **20** |

Causas encontradas, ambas metodológicas:

1. **Viés a favor de quem jogou** (seção 4): cada lance que não era o melhor perdia menos do que devia.
2. **Teoria contando como 100%**: os lances decorados da abertura inflavam a média.

Agregações alternativas testadas e **rejeitadas** porque pioram o resultado:

- média aritmética: viés +17;
- só a média harmônica: viés +3,7, mas erro médio 9,3;
- curva de precisão dependente do rating: pior nos ratings baixos.

O viés que resta (+4,5) é parecido em todas as faixas de rating. O Brutal usa a fórmula de precisão por lance do Lichess, agregada pela média da média ponderada por volatilidade com a média harmônica (método documentado). O CAPS2 do Chess.com é fechado, e não dá para fechar essa diferença sem multiplicador e sem conhecer a fórmula deles.

Nesta partida:
- brancas: 75,2 → **73,3** (Chess.com 69,6);
- pretas: 94,6 → **94,2** (Chess.com 87,7).

## 6. Diferenças de classe que **continuam** e por quê

A mesma partida, com as mesmas avaliações, variando só o rating usado na curva:

| Rating na curva | Pretas | Brancas |
|---|---|---|
| real (279/296) | Livro 3, ★ 10, 👍 2, Bom 3 | Livro 3, ★ 4, 👍 2, Bom 4, ?! 3, ? 1, ?? 1 |
| 1200 | Livro 3, **! 1**, ★ 9, 👍 1, Bom 2, ?! 2 | Livro 3, ★ 4, 👍 2, Bom 1, ?! 6, ? 1, ?? 1 |
| 2400 (curva quase neutra) | Livro 3, **! 1**, ★ 9, 👍 1, Bom 2, **?! 1**, **Chance perdida 1** | Livro 3, ★ 4, 👍 2, Bom 2, ?! 4, ? 2, ?? 1 |
| **Chess.com** | Livro 3, ! 1, ★ 9, 👍 2, Bom 1, ?! 1, Chance perdida 1 | Livro 3, ★ 4, 👍 5, Bom 0, ?! 2, ? 3, ?? 1 |

**Pretas:** 10…Nxc2+ (!), 6…d6 (chance perdida) e 8…O-O (?!) só aparecem quando a curva **não** é achatada pelo rating baixo. Com a curva de 2400, as pretas ficam a um lance dos totais do Chess.com (só um 👍/Bom trocado). Conclusão: nesta partida, o Chess.com parece achatar a curva bem menos que o Brutal para jogadores de ~300.

Não mudei a curva, por três motivos:
- os dados reais do Lichess (seção 4) mostram que jogadores fracos de fato convertem vantagem com menos regularidade;
- uma única partida não justifica mudar a curva de todos;
- o documento proíbe ajuste feito para esta partida.

Se o objetivo for ficar igual ao Chess.com, o caminho é subir o piso do fator de rating (hoje 0,60). Antes disso, é preciso validar com mais partidas que tenham a classificação lance a lance do Chess.com.

**Brancas (👍 5 e Bom 0 no Chess.com):** com as avaliações do Stockfish 18 daqui, **nenhuma** curva reproduz isso. Uma curva mais inclinada transforma "Bom" em ?!, não em 👍. Logo, o Chess.com avalia algumas posições de forma diferente (outro motor, outra profundidade, servidor). Sem os dados lance a lance, não dá para saber quais.

**?? das brancas:** o Brutal dá ?? a 17.Re1 (entrega mate em 2 numa posição já perdida) e ? a 10.Qh5. Na curva neutra, 10.Qh5 também vira ??. Não é possível identificar qual dos dois é a ?? do Chess.com.

**Precisão:** viés médio restante de +4,5 (seção 5).

## 7. Nomes: o Brutal deve seguir o Chess.com em português?

| Ícone | Chess.com EN | Chess.com PT | Brutal hoje |
|---|---|---|---|
| ! | Great | **Excelente** | Ótimo |
| 👍 | Excellent | **Ótimo** | Excelente |

Os nomes estão trocados, e foi isso que confundiu a comparação no documento.

**Recomendação:** seguir o Chess.com PT (`great` → "Excelente", `excellent` → "Ótimo"). Quem usa o Brutal compara com o Chess.com, e os códigos internos (`great`/`excellent`) já seguem o inglês do Chess.com.

**Não apliquei a troca**, porque ela mexe em textos visíveis fora da lógica:
- o mapa `CN`;
- as frases do treinador para `great` ("é um ótimo lance…") em `COACH`/`COACH2`/`RV`;
- a coluna "Ótimos" do Raio-X;
- a lista do painel temporário PREVIA_FX, que não deve ser mexido.

Fica para o dono decidir.

## 8. Outras correções desta branch (mesma tarefa)

### PGN colado mostrava outra partida

Havia duas causas:

1. O texto colado entrava **dentro** do PGN que já estava no campo. Com duas partidas juntas, o chess.js pegava os lances da última e misturava os cabeçalhos; o leitor reserva pegava os lances da primeira com os cabeçalhos da última.
2. Uma partida do Raio-X cancelada deixava `AN.xg`/`AN.jump` sujos, e a análise seguinte reaproveitava classes de outra partida.

Correções:
- nova função `pgnSplit`; `loadGame` lê só a 1ª partida;
- colar um PGN completo substitui o conteúdo do campo;
- duas partidas no campo geram um aviso e nada é analisado;
- `AN.xg`/`AN.jump` são capturados e zerados no início;
- o cache do Raio-X só é reaproveitado se a partida for a mesma (`gidOf`) e o classificador for da mesma versão (`CLSV`).

Testes P1–P5: falham no código antigo e passam no novo.

### Sem modos rápida/normal/profunda

Agora há uma análise só:
- 300 mil nós por posição e 1 milhão nas posições críticas, com MultiPV 2/3;
- pool de workers: 1 a 3 no celular, conforme memória e núcleos; até 4 no PC;
- Hash de 32 MB;
- o resumo mostra a profundidade média alcançada.

O Raio-X ficou fixo no motor leve, com profundidade 12, porque varre dezenas de partidas.

### Brilhante em lance de rei que perde (pedido da revisão da UI)

O "Momento da partida" chegou a mostrar um lance de rei perdedor (Kd1) como "Brilhante". A causa estava na detecção de sacrifício pela sequência (`pvSac`), que contava qualquer material que caísse nos lances seguintes. Por exemplo: o rei sai do xeque e a torre, que já estava garfada, cai. Isso não é sacrifício: o material já estava perdido antes do lance.

Correção:
- lance de rei **nunca** é brilhante;
- em xeque, só conta como sacrifício a peça entregue pelo próprio lance (`sacInfo`, por exemplo uma interposição que é capturada), e não o material que cai por garfo ou espeto já existente;
- continua valendo a exigência de posição boa depois do lance (PE ≥0,48).

Efeito nas 37 partidas: os brilhantes caíram de 11 para 7. Saíram 36.Kg3, 44…Kxd7 e 57…Ke4 (reis em xeque perdendo peça espetada) e 14…Be6 (bloqueio de xeque com o bispo garfado). Os 7 que ficaram são entregas de peça feitas pelo próprio lance. Os clássicos continuam brilhantes (Ópera, Légal, Byrne × Fischer: testes E2, E7, E8). Testes S16 e S17.

### Mensagem do download do motor

"Baixando o Stockfish…" aparecia também no balão do Fenrir. Agora o percentual aparece só na área de progresso. No balão fica apenas "Analisando a partida.". Verificado em 390×844 com o motor fora do cache.

## 9. Funções alteradas

- **PGN colado:** `pgnSplit` (nova), `loadGame`, worker `pgnW`, `#anGo`, colar em `#pgnIn`, `#anNew`, `startAnalysis`, `CLSV` (nova).
- **Análise única:** `ANB`/`aTimes`, `nEngA`, Hash do `SF18`, chave do cache de avaliações, `E.line` (profundidade), `dnUpd`, `XS.depth`.
- **Classificação e precisão:** `classifyCore` (sem viés, perda zero = ★, teoria fora da precisão, rei nunca brilhante), `bookNet`/`mbGet`/`BOOKN` (novas), `anFeats` (livro de mestres; sacrifício em xeque), `anHeadless`, `CLSV` = 4.
- **Balão do Fenrir:** `startAnalysis` não mostra mais o download.
- **Testes** (`tests/analysis/run.js`): P1–P5, S13–S17 e a partida `G.karol`.

## 10. Testes executados

| Teste | Resultado |
|---|---|
| Suíte completa `BASE=http://localhost:8092/ node tests/analysis/run.js` (Stockfish 18 de verdade) | **52/52 passaram**: P1–P5, U1–U8, S1–S17, E1–E22 (o relatório da suíte está em `tests/analysis/REPORT.md`) |
| P1–P5 (PGN colado) no código **antigo** | falham, como esperado (ex.: P3 mostrava "Paul Morphy" com os lances da outra partida) |
| S13–S17 (sem viés, perda zero = ★, teoria fora da precisão, rei nunca brilhante, sacrifício em xeque) | passam |
| E21/E22: determinismo e cache | mesma partida 2× com cache limpo = idêntica; a 3ª rodada vem do cache |
| Partida karol reanalisada na UI (1440×900) com o código final | 73,3 / 94,2, idêntico ao headless; 11.Kd1 = Bom; Momento da partida = 10.Qh5 (Erro); 0 erros de JS |
| Reclassificação de 37 partidas com precisão oficial do Chess.com (ratings 150 a 3450; bullet, blitz, rápida e diária) | erro médio 8,7 → 8,1; viés +6,4 → +4,5; melhora nas faixas baixa, média e alta |
| Integridade (37 partidas, 2116 lances) | 1 classe válida por lance; soma das classes = número de lances; 0 inconsistências |
| Distribuição das classes por faixa (depois) | baixo: ★ 37,7% · ?? 5,7% · ?! 9,3% / médio: ★ 35,5% · ?? 2,0% / alto: ★ 45,0% · ?? 1,6%. Erros graves caem com o rating, como esperado |
| Profundidade 3× (6 partidas) | precisão ±1,3; 83–93% das classes iguais |
| Tela de análise em 360×720, 390×844, 1133×720, 1440×900, 1152 e 960 de largura | sem rolagem horizontal, sem seletor de profundidade, 0 erros de JS |
| Download do motor fora do cache (390×844) | balão: "Analisando a partida."; progresso: "Baixando o motor: N% (113 MB…)" e depois "Lance X de Y" |

## 11. Conclusão

**Lances que divergiam e por quê:**
- 3…Bc5 não era livro, porque faltava na base local.
- Todas as perdas saíam menores por causa do viés do "maior valor" (11.Kd1: 0,035 → 0,047; 9.Nxd4 ficava no limite da faixa).
- A precisão era inflada pela teoria e pelo mesmo viés.
- 10…Nxc2+ (!), 6…d6 (chance perdida) e 8…O-O (?!) divergem porque o Brutal achata mais a curva para rating ~300.
- A distribuição 👍/Bom/?!/? das brancas diverge por diferenças de avaliação do motor, que não dá para separar sem os dados lance a lance do Chess.com.

**Funções corrigidas:**
- `classifyCore`: sem viés, perda zero = ★, teoria fora da precisão;
- `bookNet` e `anFeats`: livro pela base de mestres;
- `pgnSplit`, `loadGame`, `startAnalysis` e o tratamento do colar: bug do PGN;
- `aTimes`/`ANB`/`nEngA`: análise única.

**Precisão antes → depois:**
- nesta partida: brancas 75,2 → 73,3 e pretas 94,6 → 94,2 (Chess.com 69,6 / 87,7);
- em 37 partidas: erro médio 8,7 → 8,1 e viés +6,4 → +4,5, com melhora nas três faixas de rating;
- sem multiplicador e sem regra por partida ou por jogador.

**Diferenças que sumiram:**
- livro das pretas (2 → 3);
- o viés sistemático da perda;
- livro e ★, para os dois lados, batem com o provável do Chess.com nos 19 lances em que isso dá para identificar. Na tabela inteira: 20 iguais, 4 compatíveis ("talvez"), 3 divergentes e 9 não identificáveis.

**Diferenças que continuam:**
- o "!" e a chance perdida das pretas, e o 👍/Bom das brancas (seção 6);
- +4,5 pontos de precisão em média, por causa do CAPS2 fechado.

**Limitações:**
- a classificação lance a lance do Chess.com não estava acessível daqui;
- as fórmulas do Chess.com não são públicas;
- a velocidade no celular é uma estimativa, não foi medida num aparelho real. No PC, 3 workers levaram 65–110 s nesta partida. Num celular médio (2 workers, CPU 3–5× mais lenta por núcleo), a estimativa é de 2 a 4 minutos para uma partida de 40 lances.

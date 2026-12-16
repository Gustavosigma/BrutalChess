# Pesquisa: Revisão de Partida do Chess.com (16/12/2026)

## Como a pesquisa foi feita (e o limite dela)

- Todas as páginas do `chess.com` e do `support.chess.com` responderam **HTTP 403** ao acesso automatizado deste ambiente. Isso inclui a central de ajuda, os anúncios e os fóruns.
- O link de partida enviado pelo dono (`https://www.chess.com/a/27FDjy6RC2TBgr/analysis`) também deu 403. **Não consegui ver** se ele tem dados da revisão (classes por lance, precisão ou Game Rating), nem se exige login. Nenhum dado dele foi usado ou inventado.
- O texto oficial abaixo veio dos **trechos que o buscador devolve** dessas páginas. Ou seja, é uma citação indireta: confira no link antes de tratar como literal.
- A **API pública** (`api.chess.com/pub`) funcionou. Ela traz o PGN e a precisão oficial (CAPS2), mas **não** traz a classificação de cada lance.
- Fontes do Lichess e da Wikipedia foram lidas diretamente.

## 1. O que o Chess.com documenta publicamente

| Tema | O que está documentado | Fonte |
|---|---|---|
| Modelo de classificação | "Classification V2" usa um **modelo de Pontos Esperados (PE)**. A classe de um lance é a faixa em que cai a perda de PE. | [Como os lances são classificados](https://support.chess.com/en/articles/8572705-how-are-moves-classified-what-is-a-blunder-or-brilliant-etc) · [anúncio do novo sistema](https://www.chess.com/announcements/view/new-classification-system-in-game-review) |
| Faixas de PE perdidos | Melhor 0,00 · Excelente 0,00–0,02 · Bom 0,02–0,05 · Imprecisão 0,05–0,10 · Erro 0,10–0,20 · Gafe 0,20–1,00 | idem (tabela do artigo) |
| PE depende do rating | Usam "ciência de dados" para estimar a chance de vitória a partir do **rating e da avaliação do motor**. A mesma avaliação pode virar classes diferentes em ratings diferentes. | idem |
| Brilhante / Ótimo | São sempre o melhor lance ou quase. Brilhante "muitas vezes envolve sacrifício" e só vale em **posição disputada** ("se você já ganhou muito material e começa a sacrificar, provavelmente não será brilhante"). São **mais generosos** com Ótimo e com sacrifícios para jogadores novos. | idem |
| Perdeu chance (Miss) | Não aproveitar o erro do adversário e perder a chance de ficar ganhando, muitas vezes indo para igualdade ou pior. Símbolo Ø. | idem · [anúncio](https://www.chess.com/announcements/view/new-classification-system-in-game-review) |
| **Complicado (Tricky, !?)** | Lance **Bom ou Imprecisão** que cria um problema difícil para o adversário: um **sacrifício ou ameaça tática** (garfo, ameaça de mate) que a maioria dos jogadores daquele rating não jogaria, e o melhor lance **não** é o mesmo tipo de ameaça. **Recuos e recapturas simples não contam.** No app, aparece logo abaixo de Melhor, Excelente e Bom, descrito como lance "OK, difícil de enfrentar". | [Como os lances são classificados](https://support.chess.com/en/articles/8572705-how-are-moves-classified-what-is-a-blunder-or-brilliant-etc) · [Game Review no app](https://support.chess.com/en/articles/10328363-how-do-i-use-game-review-on-the-app) |
| Data do Complicado | Tópicos no fórum do dia 15–16/12/2026 tratam a classe como nova, com o ícone roxo "!?". **Não achei anúncio oficial com data de lançamento.** | [fórum: New TRICKY Move?](https://www.chess.com/forum/view/site-feedback/new-tricky-move) · [fórum: New type of move "Tricky"](https://www.chess.com/forum/view/general/new-type-of-move-tricky-1) · [vídeo](https://www.youtube.com/watch?v=jAHtV28ZEPs) |
| Revisão rápida × completa | O resumo do fim da partida usa uma análise mais rápida. A Revisão completa analisa mais fundo e pode mudar as classes; por exemplo, um Brilhante pode deixar de ser. O ajuste de força do motor e o aparelho também mudam o resultado. | [Como funciona a Revisão](https://support.chess.com/en/articles/8584089-how-does-game-review-work) |
| Precisão | "CAPS2", versão nova do CAPS (Computer Aggregated Precision Score). Mede o quão perto dos lances do motor você jogou; na prática fica entre 50 e 95. | [Como a precisão é calculada](https://support.chess.com/en/articles/8708970-how-is-accuracy-in-analysis) |
| Precisão depende do rating? | **Contraditório.** Um trecho do artigo dizia que sim; num fórum, a equipe respondeu que o CAPS2 **não** depende do rating e que o artigo seria corrigido. | [fórum CAPS2](https://www.chess.com/clubs/forum/view/caps2-the-way-moves-are-scored-is-now-based-on-your-rating) · [perguntas sobre CAPS2](https://www.chess.com/forum/view/game-analysis/general-questions-regarding-caps2-accuracy-scoring) |
| Motor | **Contraditório.** Um anúncio diz que a Revisão passou a usar o "Torch Human", um Torch modificado para escolher, entre os lances mais fortes, o mais humano. A ajuda diz que os motores do servidor, inclusive o da Revisão, são o Stockfish 18 com NNUE completo. Não dá para saber qual vale hoje. | [Game Review now more human](https://www.chess.com/announcements/view/update-game-review-now-more-human) · [Torch](https://www.chess.com/news/view/torch-engine-available-on-chesscom) |
| Game Rating | É uma estimativa de "quão bem você jogou nesta partida": 2600 quer dizer que você jogou como, em média, joga quem tem 2600 no Chess.com. **A fórmula não é pública** e o artigo específico não pôde ser lido. | [Game Review (glossário)](https://www.chess.com/terms/game-review) |

## 2. O que é proprietário (não dá para reproduzir)

- **Curva de Pontos Esperados**: a função que leva avaliação + rating até PE.
- **CAPS2**: a fórmula da precisão e a agregação.
- **Brilhante e Ótimo**: o critério exato de "sacrifício", o limite de "posição disputada" e quanto ficam mais generosos por rating.
- **Complicado**: a regra depende de "quantos jogadores daquele rating achariam o lance". Isso pede dados de partidas humanas por rating, que não temos.
- **Torch Human** e o **Game Rating**.

## 3. O que o Brutal faz (honesto)

| Parte | No Brutal | Situação |
|---|---|---|
| Faixas de PE | Iguais às do Chess.com: 0 / 0,02 / 0,05 / 0,10 / 0,20 | Documentado (igual) |
| Curva de PE | Logística com k = 0,00368208 (win% do Lichess) × fator de rating × fator de ritmo | **Aproximação nossa** (a deles é fechada) |
| Brilhante | Sacrifício real (≥2 pontos), que continua de pé depois da **melhor** resposta do adversário. Não conta recaptura, troca nem lance de rei. Tem que ser o melhor lance ou quase, a posição não pode já estar decidida e não pode ficar perdida depois (PE ≥ 0,40). Ver `tests/analysis/BENCH.md`. | Segue as regras públicas; os limites são nossos |
| Perdeu chance | O adversário perdeu mais de 0,10 PE e você devolveu a vantagem | Segue a definição pública |
| **Complicado** | **APROXIMAÇÃO**: lance Bom ou Imprecisão que cria ameaça (sacrifício/isca, garfo ou ameaça de mate) e em que a 2ª e a 3ª respostas do adversário (MultiPV) perdem ≥0,15 e ≥0,10 PE. Fora: rei, recaptura, recuo e posição decidida. **Não** modela "a maioria dos jogadores do rating não jogaria" nem "o melhor lance não é o mesmo tipo de ameaça". O rótulo e a dica do ícone dizem que é aproximação. | Aproximação declarada |
| Precisão | **Fórmula pública do Lichess**: win% → precisão por lance → média ponderada pela volatilidade + média harmônica. Dois desvios documentados: teoria fica fora; o lance do motor não perde nada. **Não é o CAPS2.** | Fórmula pública, rotulada |
| Game Rating | **Não implementado.** Não há fórmula pública nem dados próprios para calibrar um rating por partida. | Não implementado |

Fontes da fórmula do Lichess:
- [lichess.org/page/accuracy](https://lichess.org/page/accuracy) (a página bloqueou o acesso automático; as constantes vêm do código aberto)
- [`AccuracyPercent.scala`](https://github.com/lichess-org/lila/blob/master/modules/analyse/src/main/AccuracyPercent.scala) (AGPL; só a fórmula foi usada, não o código).

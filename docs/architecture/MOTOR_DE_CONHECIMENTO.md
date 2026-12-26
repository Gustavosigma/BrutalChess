# Motor de conhecimento da análise: arquitetura e decisões

Base: auditoria da Fase 1 (`docs/research/BRUTAL_CHESS_FORENSIC_AUDIT.md`) e o plano de 10 fases discutido com o ChatGPT em 24/12/2026.
O que está aqui como "feito" está no código; o resto é projeto.

## Partes

| Parte | Onde fica | Estado |
|---|---|---|
| Motor | Stockfish 18 WASM no aparelho (completo no PC, leve no celular) | feito |
| Orquestrador | `evalBounded` em `dev/index.full.html`: base, aprofundar, lances-chave, 2ª e 3ª opções | feito |
| Classificador | bloco `CLS:BEGIN/END`, puro, com versão (`CLS_VERSION`) | feito, v13 |
| Memória local | `EVDB` (IndexedDB `bc-evc`, versão 2) | feito |
| Base inicial | aberturas já avaliadas, geradas por script | adiada: quase não acelera (D7) |
| Memória compartilhada | Worker próprio + D1 | projeto (Fase 4) |
| Aprendizado | só depois de haver exemplos verificados | projeto (Fase 7) |

## Regras que não mudam

1. Avaliação e classificação são guardadas separadas. Mudar regra (`CLS_VERSION`) nunca joga fora cálculo do motor.
2. Sem avaliação não há selo. Selo especial exige evidência; na dúvida, o lance fica sem ele.
3. Resultado de outra pessoa nunca vira verdade sem conferência.
4. O sistema nunca treina com as próprias respostas.
5. Tudo funciona sem internet; rede é só ganho.

## Decisões

### D1. Identidade da posição (feito)
Chave = peças, vez, roques, en passant só quando a captura existe, e o contador dos 50 lances em faixas de 10 (exato a partir de 50). O número do lance não entra.
A busca usa a mesma FEN da chave, então a mesma posição por outra ordem de lances dá o mesmo resultado.
Repetição de posição não entra: o motor analisa cada posição sozinha, como antes.

### D2. Hash limpo a cada busca (mantido)
A sugestão era reaproveitar o hash entre posições da mesma partida. Não foi adotada: com vários motores em paralelo, o resultado passaria a depender da ordem das buscas e do número de motores.
Hoje a mesma partida dá sempre o mesmo resultado, e a memória só é confiável por causa disso.

### D3. Sacrifício (feito)
- Valor: SEE da peça entregue, menos o que o lance ganhou e o que volta logo depois, inclusive por xeque que ganha material contra toda fuga (`regain`).
- Conta a partir de 2 pontos: qualidade e peça por peão entram. Só peão não entra.
- Curva de material pela linha do motor até a posição aquietar (`matCurve`): sem xeque, sem captura que ganhe 2 ou mais, próximo lance calmo.
- Peça recusada continua sendo sacrifício; peça tomada e recuperada antes de aquietar, não.
- "Já estava ganho" é julgado pela melhor alternativa ao lance jogado (≥ 80%). Sem alternativa medida, não há brilhante.
- Lance único só vale se a posição depois for de igualdade ou melhor; único lance legal nunca vale.

### D4. Perdeu chance (refeito na v12)
O rival acabou de errar (perdeu ≥ 0,10 de pontos esperados), quem joga estava pelo menos em 0,45 e a resposta devolve ≥ 0,10. Se a posição fica bem pior do que antes do erro do rival (mais de 0,25), é erro ou capivarada.
A regra antiga pedia vitória na mesa; nas revisões do Chess.com o selo aparece também em vantagens menores.

### D5. Memória local (feito)
Passou de 20 mil registros: saem os menos usados até 17 mil. Nunca apaga tudo. Resultados da versão anterior continuam valendo.
Partida já analisada abre sem ligar o motor.

### D6. Memória compartilhada (no ar em 25/12; ligada para todos, com opção de desligar)
- Worker novo, separado do de notificações, com D1 (`memoria/`). Só consulta e grava; o Stockfish continua no aparelho.
- Uma linha por partida, não por posição: chave = SHA-256 do motor, esforço e lances. Um pedido para consultar e um para gravar, em vez de uns 200. Entre partidas diferentes quase só a abertura se repete, e ela já é barata (D7).
- O que vai é cada busca feita (posição, nós, lance, avaliação, linha), não o selo. Mudou o classificador, os números continuam valendo e o motor só completa o que faltar.
- Só vão os lances e os números. Nunca nome, data, rating, conta ou PGN. Ligada para todos desde 25/12 (decisão do dono), sem aviso na tela: informada na Privacidade, com opção de desligar.
- Quarentena: o motor é determinístico (D2) e o WASM não usa SIMD relaxado, então outra máquina chega ao mesmo número exato. O PC refaz 4 posições sorteadas antes de usar; o celular só usa partida conferida. O conferente (`memoria/conferir.js`) refaz tudo, libera ou apaga.
- Limite conhecido: a amostra de 4 posições não pega uma mentira isolada em um único lance. Por isso o que está em quarentena não é gravado no aparelho e só o conferente libera de vez.
- Falha ou lentidão da rede não segura a análise: espera de no máximo 1,2 s e 10 min sem tentar depois de uma falha.
- Partidas com posição inicial própria (960, FEN) e as de menos de 10 ou mais de 300 lances ficam de fora.

### D7. Base inicial (adiada em 25/12)
Estimado em 15 partidas (custo em nós pelo orçamento do PC): as posições de livro são 0,3% do trabalho, porque já têm busca curta. Fora do livro até o lance 6 são uns 21%, mas isso exigiria dezenas de milhares de posições para acertar uma parte. A memória local já cobre o repertório de cada pessoa. Só vale junto da memória compartilhada. O desenho, se um dia for feita:

Posições de abertura mais comuns, calculadas pelo nosso motor com o nosso orçamento. Assim entram na memória com qualidade igual à da análise.
As avaliações públicas do Lichess (CC0) servem para escolher posições e conferir, não como resultado final: vêm de versões e esforços diferentes.

### D8. Aprendizado (projeto)
Com 15 positivos não se treina nada. Primeiro o gabarito cresce, separado por partida para não vazar, com positivos, negativos difíceis e neutros.
Regras continuam mandando no material e na evidência; um modelo pequeno, se um dia ajudar, só ordena dúvidas.

### D9. Curva por rating (feito, v11)
A curva de pontos esperados era plana demais para rating baixo e ritmo rápido (fator 0,60 e 0,85): erro virava imprecisão. Agora 0,80 e 0,95.
Nas 3 revisões do Chess.com (182 lances): erro, capivarada e chance perdida apontados pelos dois, 18 → 23; só por um deles, 10 → 4; classe idêntica 119 → 124. Entre 0,75 e 0,80 o resultado muda pouco; a partir de 0,85 surge um Ótimo falso.
Limite: são só 3 partidas, todas de rating baixo. Das 58 diferenças que sobram, boa parte é Melhor contra Excelente, quando os dois motores preferem lances de valor igual.

### D10. Escala e regras do Chess.com (feito, v12)
Comparação lance a lance com 16 partidas revisadas no Chess.com (1.089 lances com selo), todas de rating abaixo de 1000. As partidas são particulares e não ficam no repositório.

| | v11 | v12 |
|---|---|---|
| Selo idêntico | 58,1% | 68,0% |
| Juntando Melhor e Excelente | 68,6% | 79,1% |
| Brilhante: iguais / só nosso / só deles | 1 / 2 / 11 | 9 / 0 / 3 |
| Ótimo | 20 / 7 / 34 | 33 / 9 / 21 |
| Perdeu chance | 29 / 11 / 34 | 46 / 13 / 17 |
| Erro | 36 / 39 / 70 | 45 / 16 / 61 |
| Capivarada | 32 / 29 / 24 | 44 / 28 / 12 |
| Imprecisão | 27 / 77 / 27 | 31 / 41 / 23 |

- Escala: os limites deles (0,02 / 0,05 / 0,10 / 0,20) batem com os nossos. O que diferia era a avaliação, que nas revisões deles cresce mais rápido entre 200 e 500 cp. `epCp` converte a nossa.
- Brilhante abaixo de 1200: basta o melhor lance (ou perda ≤ 0,01) oferecer a peça movida por 2 pontos ou mais, com posição não inferior. Vale mesmo já ganhando ou se o material volta por tática. De 1200 para cima, e sem rating, continua a regra de D3.
- Ótimo: logo depois de um erro grande do rival, basta a segunda opção perder 0,05.
- Gabarito de partidas famosas: 12 de 15, 0 falso, igual à v11.
- Limites: as regras foram ajustadas nessas mesmas partidas, então o número real em partidas novas tende a ser menor. As três partidas mais antigas não ganharam nem perderam selo idêntico (124 de 181). Falta comparar partidas acima de 1200; o corte em 1200 é estimativa. Em posição perdida, 16 lances que chamamos de Excelente saem como Erro no Chess.com e a causa não foi achada.

### D11. Conjunto de medida e cobrança por rating (feito, v13)
`tests/analysis/bench/cc_public.json`: 21 partidas públicas revisadas no Chess.com (1.308 lances), de 200 a 3400 de rating, com o selo e a avaliação deles lance a lance. `ccbench.js` compara sem ligar o motor.
Metade das partidas acima de 1200 serve para ajustar regras e a outra metade só para conferir; as de rating baixo só conferem.

| Selo idêntico | v11 | v12 | v13 |
|---|---|---|---|
| Até 1200 (465 lances) | 55,7% | 70,3% | 71,0% |
| 1200 a 2300 (436) | não medido | 64,7% | 69,3% |
| Mestres (397) | 57,4% | 59,7% | 61,7% |

- A v12 foi ajustada em partidas particulares e nunca tinha visto estas: os 70,3% confirmam que ela não decorou o teste.
- Cobrança por rating: com as avaliações do próprio Chess.com, a inclinação que melhor explica os selos cresce com o rating (0,003 até 1000; 0,0055 em 1850; 0,0075 a 0,008 acima de 2000). A nossa ia só até 0,0037. Agora segue essa curva.
- Erro ou capivarada: perda entre 0,20 e 0,40 sem perder material na linha do motor é erro. Acerta 96 de 124 casos, contra 82 antes.
- Teoria e "posição não inferior" do brilhante passaram a ser medidas sem rating.
- Peão que captura deixando outra peça atacada não é brilhante. Base pequena: 2 casos.
- Brilhante: 4 dos 5 do Chess.com; 3 marcados por engano em 31 lances que oferecem peça e não são. Partidas famosas: 12 de 15, 0 falso.
- Conferência de 26/12: mais 9 partidas públicas de 1200 a 2200, nunca usadas para ajuste (469 lances). Selo idêntico 69,5% (77,8% juntando Melhor e Excelente), igual ao medido antes; brilhantes 4 de 5, 0 falso. Regra mantida: o que faltou (torre oferecida em posição já ganha) é um caso só.
- Limite entre mestres: a cobrança é tão alta que 0,15 de diferença entre os dois motores já troca o selo. Mais regra não resolve; só busca mais funda.

## Ordem

1. Feito: gabarito maior, com negativos difíceis (D11). Brilhantes acima de 1200 conferidos em 26/12: 4 de 5, 0 falso.
2. Memória compartilhada: leitura, depois envio com quarentena.
3. Medição em celular real.
4. Aprendizado, só se o gabarito mostrar que as regras chegaram ao limite.

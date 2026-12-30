# Motor de conhecimento da análise: arquitetura e decisões

Base: auditoria da Fase 1 (`docs/research/BRUTAL_CHESS_FORENSIC_AUDIT.md`) e o plano de 10 fases discutido com o ChatGPT em 24/12/2026.
O que está aqui como "feito" está no código; o resto é projeto.

## Partes

| Parte | Onde fica | Estado |
|---|---|---|
| Motor | Stockfish 18 WASM no aparelho (completo no PC, leve no celular) | feito |
| Orquestrador | `evalBounded` em `dev/index.full.html`: base, aprofundar, lances-chave e 2ª opção onde ela muda o selo; o Raio-X usa a mesma função no modo rápido (`D.fast`) | feito |
| Classificador | bloco `CLS:BEGIN/END`, puro, com versão (`CLS_VERSION`) | feito, v20 (D12 a D15) |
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

### D3. Sacrifício (substituído pela D12)
- Valor: SEE da peça entregue, menos o que o lance ganhou e o que volta logo depois, inclusive por xeque que ganha material contra toda fuga (`regain`).
- Conta a partir de 2 pontos: qualidade e peça por peão entram. Só peão não entra.
- Curva de material pela linha do motor até a posição aquietar (`matCurve`): sem xeque, sem captura que ganhe 2 ou mais, próximo lance calmo.
- Peça recusada continua sendo sacrifício; peça tomada e recuperada antes de aquietar, não.
- "Já estava ganho" é julgado pela melhor alternativa ao lance jogado (≥ 80%). Sem alternativa medida, não há brilhante.
- Lance único só vale se a posição depois for de igualdade ou melhor; único lance legal nunca vale.

### D4. Perdeu chance (substituído pela D12)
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

### D9. Curva por rating (substituído pela D12)
A curva de pontos esperados era plana demais para rating baixo e ritmo rápido (fator 0,60 e 0,85): erro virava imprecisão. Agora 0,80 e 0,95.
Nas 3 revisões do Chess.com (182 lances): erro, capivarada e chance perdida apontados pelos dois, 18 → 23; só por um deles, 10 → 4; classe idêntica 119 → 124. Entre 0,75 e 0,80 o resultado muda pouco; a partir de 0,85 surge um Ótimo falso.
Limite: são só 3 partidas, todas de rating baixo. Das 58 diferenças que sobram, boa parte é Melhor contra Excelente, quando os dois motores preferem lances de valor igual.

### D10. Escala e regras do Chess.com (substituído pela D12)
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

### D11. Conjunto de medida e cobrança por rating (conjunto em uso; regras substituídas pela D12)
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

### D12. Regras refeitas do zero (feito em 30/12, v16)
O dono apontou brilhantes falsos na v15 (qualquer peça entregue virava brilhante). As regras foram reescritas a partir dos selos que o Chess.com mostra em 259 partidas dele: 110 para achar as regras (6.496 lances) e 149 para conferir (10.470 lances). Com a regra já pronta, outras 281 foram revisadas lá (15.433 lances) e medidas uma única vez.
As partidas são particulares e não ficam no repositório. Só foi usado o que aparece na tela e a documentação pública; nenhum código do Chess.com nem de projetos parecidos.

| Com o nosso motor, nas mesmas avaliações | v15 | v16 |
|---|---|---|
| Selo idêntico, 110 partidas de ajuste | 64,0% | 69,8% |
| Selo idêntico, 149 partidas de conferência | 61,5% | 70,0% |
| Selo idêntico, 281 partidas nunca vistas | 63,7% | 70,5% |
| Excelente encontrado, nas 281 | 21% | 74% |
| Brilhante nas 259: certos / a mais / faltando | 20 / 39 / 18 | 28 / 7 / 10 |
| Brilhante nas 281 (escolhidas por não terem candidato): certos / a mais / faltando | 0 / 0 / 1 | 0 / 0 / 1 |
| Precisão, erro médio nas 281 | 6,6 pontos | 2,6 pontos |

Com as avaliações do próprio Chess.com a regra repete cerca de 93% dos selos. O que falta vem do motor: quando dois lances valem quase o mesmo, cada motor escolhe um (Melhor contra Ótimo é metade das diferenças). Dobrar a busca sobe 2 pontos e custa o dobro do tempo. Trocar de motor não muda: em 2.236 posições, com 150 mil nós e cada um convertido para a escala deles, o Stockfish 18 e o 19 completos acertam o mesmo lance deles em 81% e erram a avaliação por 0,009 ponto esperado; o 19 leve fica atrás (79%, 0,012). A avaliação que a revisão deles mostra não segue a escala de nenhum dos dois.

**Pontos esperados.** `PE = 1/(1+e^(−c·L))`. `L` é a avaliação do nosso motor levada para a escala deles (`epL`, mediana de 5.678 posições); `c` vale 1 até 1000 de rating e sobe até 2,85 (`epRF`). Faixas públicas: 0,02 · 0,05 · 0,10 · 0,20.

**Selos, na ordem em que são testados:**
1. Abertura: base local do app, igual em todo lugar e sem internet. Concorda com 95% dos lances de livro deles. A consulta à base de mestres saiu: dava resultado diferente conforme a rede.
2. Forçado: único lance legal. Não tem selo nem conta na precisão.
3. Brilhante: oferta de material de verdade (`MATL.oferta`), com a posição ainda boa depois. As condições estão na D14, que substituiu as daqui.
4. Excelente: melhor lance que aproveita um erro grande do rival (ganho ≥ 0,20) ou único bom (a segunda opção perde ≥ 0,10 e deixa no máximo 0,70). Recaptura não vale.
5. Mate em jogo: tabela própria (`clsMate`). Perder mate em até 3 é chance perdida; permitir mate em até 3 é erro ou erro grave.
6. Faixas de perda. Erro grave pede material perdido, mate permitido ou posição jogada fora; senão é erro. Chance perdida: o erro do rival deu ≥ 0,11 e o lance devolve mais de 0,10. Em posição perdida, largar uma peça por nada é erro mesmo com perda pequena.

Armadilha (Tricky) deixou de ser dado: apareceu 3 vezes em 17.012 lances e não há como medir.

**Precisão.** Média de pontos por lance (`mvPts`), numa curva que não muda com o rating. Livro vale 100, forçado fica fora, chance perdida e erro com mate em jogo descontam mais.

**Segunda opção sob demanda.** `altAsk` diz se a segunda linha pode mudar o selo; só nesses lances ela é buscada. A revisão completa ficou cerca de 30% mais rápida (Ópera 34 → 24 s, Byrne × Fischer 68 → 50 s, mesmo ambiente).

**Uma regra em todo lugar.** Raio-X, revisão, partida em andamento, janela de resultado, lances testados e servidor chamam o mesmo bloco. O Raio-X passou de 1 para até 4 motores no PC, espera quando há partida no tabuleiro e religa o motor sozinho se ele parar. Quando `CLS_VERSION` muda, a conta salva refaz os selos em segundo plano com as avaliações guardadas (0,3 s por partida).

**Sem rating na partida nem no perfil** vale 1000: na Partida da Ópera colada sem rating, o Chess.com marca os três sacrifícios como brilhantes mesmo já ganhando.

**O que não deu para reproduzir:** brilhantes em que o motor deles prefere o sacrifício e o nosso outro lance de valor igual. Ajustar mais nas mesmas partidas é decorar o teste.

### D13. Motor do celular na escala do completo (feito em 30/12, v17)
O Stockfish 18 leve, usado no celular, mede numa escala uns 12% menor que a do completo: perto de 2 peões de vantagem isso dá 0,05 ponto esperado, uma faixa inteira de selo. A avaliação dele agora sai marcada (`lt`) e `ltEv` a leva à escala do completo só na hora de dar o selo; o número na tela não muda. A tabela vem de 1.972 posições avaliadas pelos dois.

| 99 partidas fora do ajuste (6.257 lances), contra os selos do Chess.com | Selo igual | Brilhantes a mais |
|---|---|---|
| Leve, antes | 67,0% | 1 |
| Leve, convertido | 68,1% | 0 |
| Completo (PC) | 69,5% | 0 |

No PC nada muda. A versão subiu para o celular refazer os selos já salvos. Teste: `SO=celular node tests/analysis/raiox-partida.js` (navegador com identificação de Android, não aparelho real).

### D14. Brilhante refeito para todos os ratings (feito em 30/12, v18)
A v17 acertava nas partidas do dono (quase todas abaixo de 1200), mas de 1200 para cima perdia dois em cada três brilhantes. Foram revisadas no Chess.com 206 partidas públicas de outros jogadores, de 1200 a 2300, e lido o comentário que a tela deles mostra em 60 brilhantes e em 100 sacrifícios que lá não são brilhantes. O comentário diz o que o lance faz ("desvia o defensor", "ignora a ameaça"), e daí saíram as condições.

**Quando vale** (`classifyCore` e `brilliantOk`): o lance oferece material de verdade, é o melhor ou perde no máximo 0,04 ponto esperado, e a posição continua boa depois (0,44 ou mais).

Se a peça que andou está paga, mas ela deixou para trás outra mais valiosa (a dama no Mate de Légal), quem conta é a outra.

**Quando não vale:**
- quem jogou continua na frente em material mesmo sem a peça, numa posição que já estava ganha (0,90 ou mais);
- a captura não custa nada ao dono da peça: quem capturaria estava preso, a linha já estava aberta ou o alvo já podia ser tomado antes. Tirar um defensor do lugar é sacrifício e vale;
- a peça estava atacada e só respondeu com uma ameaça de valor igual ou maior;
- a peça já estava perdida, é troca ou é recaptura de peça;
- o rival só tem uma peça, a não ser que haja mate;
- há mate no lance e a segunda opção dá mate no mesmo ritmo (até um lance a mais);
- de 1200 para cima, a peça já podia ter sido tomada no lance anterior e o rival não tomou.

| Brilhantes, com o nosso motor: certos / a mais / faltando | v17 | v18 |
|---|---|---|
| 44 partidas que a regra não tinha visto, 1200 a 2300 | 7 / 6 / 8 | 12 / 4 / 3 |
| Outras 32, com a regra já congelada, 1200 a 2300 | 3 / 6 / 12 | 13 / 4 / 2 |
| 540 partidas do dono, os dois lados | 28 / 7 / 11 | 35 / 5 / 4 |
| Todas as partidas revisadas (110 brilhantes oficiais) | 56 / 28 / 54 | 95 / 12 / 15 |
| 7 partidas famosas coladas lá (18 brilhantes oficiais) | 8 / 2 / 10 | 15 / 2 / 3 |

Só o lado do dono, nas 540: 32 brilhantes na v15, 14 na v17, 17 na v18; o Chess.com dá 16 (14 são os mesmos). Os outros selos não mudam. A conta fica em 7,6 ms por partida (era 6,6).

As partidas famosas entraram por último e acertaram dois detalhes (o mate no mesmo ritmo e a peça maior deixada para trás), sem mudar nenhum selo das outras. Nelas a precisão fica a 2,3 pontos da de lá, em média.

**Regressão.** `tests/analysis/bench/brilhantes.json` tem 232 sacrifícios das partidas públicas, 61 deles brilhantes, sem nome de jogador. `node tests/analysis/bench/bribench.js` mostra os que ainda não batem; o teste Z3 não deixa piorar. `famosas_cc.json` guarda os selos oficiais das partidas famosas (teste Z4).

**Excelente e Erro × Capivarada de 1200 para cima.** O Excelente foi medido em 3.544 melhores lances, com a segunda opção buscada. A regra atual dá F1 de 0,61; outras condições e modelos treinados ficam entre 0,56 e 0,64 em partidas não vistas, sem ganho que se sustente. Entre Erro e Capivarada, com material perdido 80% são Capivarada e sem perda 19%, como abaixo de 1200. As duas regras ficaram: o limite é a busca, não a conta.

### D15. Brilhante conferido por uma busca funda, e PC sem avaliação do motor leve (feito em 30/12, v20)
O dono comparou o Raio-X inteiro com o Chess.com: 18 brilhantes contra 15. O falso que ele mostrou vinha do motor leve do celular, que o PC tinha baixado da nuvem e não refazia.
- No PC, avaliação do motor leve não vale mais (`xEvGet`): a partida é refeita com o motor completo em segundo plano, começando pelas que têm brilhante.
- A busca rápida (150 mil nós) marca o brilhante, no Raio-X e na revisão. A funda (1,2 milhão) tira quando mostra que o lance cede mais que `CLV2.brTol`. No Raio-X ela roda só antes e depois dos marcados, e as avaliações fundas ficam guardadas só onde tirou (`cf` = já conferido). O celular não refaz o que veio do motor completo.
- Medido no próprio app, 733 partidas revisadas no Chess.com (iguais/a mais/faltando): só a rápida 83/12/17; com esta conferência 81/10/19; exigindo que as duas dessem brilhante (v19, no ar por cerca de uma hora) 79/8/21. Lado do dono: 13/4/3, 13/3/3 e 12/2/4. A tolerância é a que já existia; de 0,03 a 0,05 o resultado é o mesmo.
- As partidas já eram conhecidas, então isto escolhe entre três versões, não prova o acerto em partidas novas.

## Ordem

1. Feito: gabarito maior (D11), regras refeitas com 17 mil lances (D12) e brilhante medido até 2300 de rating (D14).
2. Memória compartilhada: leitura, depois envio com quarentena.
3. Medição em celular real.
4. Aprendizado, só se o gabarito mostrar que as regras chegaram ao limite.

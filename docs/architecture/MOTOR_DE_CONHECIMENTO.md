# Motor de conhecimento da análise: arquitetura e decisões

Base: auditoria da Fase 1 (`docs/research/BRUTAL_CHESS_FORENSIC_AUDIT.md`) e o plano de 10 fases discutido com o ChatGPT em 24/12/2026.
O que está aqui como "feito" está no código; o resto é projeto.

## Partes

| Parte | Onde fica | Estado |
|---|---|---|
| Motor | Stockfish 18 WASM no aparelho (completo no PC, leve no celular) | feito |
| Orquestrador | `evalBounded` em `dev/index.full.html`: base, aprofundar, lances-chave, 2ª e 3ª opções | feito |
| Classificador | bloco `CLS:BEGIN/END`, puro, com versão (`CLS_VERSION`) | feito, v10 |
| Memória local | `EVDB` (IndexedDB `bc-evc`, versão 2) | feito |
| Base inicial | aberturas já avaliadas, geradas por script | projeto (Fase 3) |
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

### D4. Perdeu chance (feito)
Havia vitória na mesa (chance ≥ 67%), dada pelo lance anterior do rival ou já grande (≥ 75%), e ela sumiu (< 66%) sem a posição ficar perdida (≥ 30%). Se ficou perdida, é capivarada.
Limites tirados de 3 revisões do Chess.com: são aproximação nossa, não a regra deles.

### D5. Memória local (feito)
Passou de 20 mil registros: saem os menos usados até 17 mil. Nunca apaga tudo. Resultados da versão anterior continuam valendo.
Partida já analisada abre sem ligar o motor.

### D6. Memória compartilhada (projeto)
- Worker novo, separado do de notificações, com D1. Só consulta e grava; o Stockfish continua no aparelho.
- Só vai a posição, o resultado e a configuração do motor. Nunca PGN, nome ou conta. Envio desligado até a pessoa aceitar.
- Quarentena: como o motor é determinístico (D2), um conferente com a mesma configuração tem de chegar ao mesmo valor exato. Divergiu, descarta.
- Dois aparelhos concordando só aumentam a confiança. Quem confirma é o conferente nosso (o servidor Node que já existe), começando pelas posições mais pedidas.
- Falha ou lentidão da rede nunca segura a análise.

### D7. Base inicial (projeto)
Posições de abertura mais comuns, calculadas pelo nosso motor com o nosso orçamento. Assim entram na memória com qualidade igual à da análise.
As avaliações públicas do Lichess (CC0) servem para escolher posições e conferir, não como resultado final: vêm de versões e esforços diferentes.

### D8. Aprendizado (projeto)
Com 15 positivos não se treina nada. Primeiro o gabarito cresce, separado por partida para não vazar, com positivos, negativos difíceis e neutros.
Regras continuam mandando no material e na evidência; um modelo pequeno, se um dia ajudar, só ordena dúvidas.

## Ordem

1. Gabarito maior, com negativos difíceis (define se qualquer mudança melhorou).
2. Base inicial de aberturas.
3. Memória compartilhada: leitura, depois envio com quarentena.
4. Medição em celular real.
5. Aprendizado, só se o gabarito mostrar que as regras chegaram ao limite.

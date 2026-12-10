# Relatório técnico — Revisão de Partida V2 (10/12/2026)

## 1. Auditoria (o que havia antes)
- Motor da análise: Stockfish.js 19 **Lite** (rede pequena nn-61e7af4bb97d, 1,8 MB). Não era o Stockfish 18 NNUE completo.
- Classificação: perda de win% do Lichess com bandas 2/5/10/20, ajustada por rating, sem ritmo de jogo.
- "Teoria": base de posições já montada a partir do Lichess chess-openings (12.460 posições), mas uma heurística extra marcava como teoria qualquer lance dos 12 primeiros lances que fosse o melhor ou quase. Isso violava a especificação.
- Brilhante: aceitava sacrifício ≥1 (inclusive de peão) e não tinha pontuação de confiança.
- Chance perdida: dependia só da classificação do lance anterior.
- O cache de avaliações usava a chave do tipo de motor 'nnue', que também seria a chave do motor novo.
- Ler um PGN com cabeçalhos na mesma linha mais `[FEN]` falhava, e a leitura de reserva descartava FEN e Elo.

## 2. O que foi mantido
- Busca em duas passadas:
  - Passada 1: todas as posições, MultiPV 2.
  - Passada 2: só posições críticas, MultiPV 3 com ~3× mais nós. Isso é a "análise adaptativa".
- Cache em memória e em IndexedDB, fila por worker, cancelamento por token e análise em segundo plano com notificação.
- Detector de sacrifício: SEE estático, linha do motor e continuação da partida.
- Base de aberturas do Lichess, por posição, o que cobre transposições.
- Interface da Revisão, motor Lite para dicas, bots e Raio-X.

## 3. Motor
- **Stockfish 18 WASM**, pacote oficial npm `stockfish@18.0.8`, build single-thread, que dispensa SharedArrayBuffer e cabeçalhos COOP/COEP.
- Verificado por UCI no navegador (teste E1):
  - `id name Stockfish 18 WASM`
  - `NNUE evaluation using nn-c288c895ea92.nnue (125MiB)`, a rede grande, mais a rede pequena `nn-37f18f62d772.nnue`
- Arquivo wasm de 112.992.459 bytes, dividido em 3 partes em `engine/sf18/` por causa do limite de 100 MB por arquivo do GitHub.
- Carregamento:
  - O app baixa as partes com progresso, remonta, confere o tamanho, compila uma vez e repassa o módulo compilado a cada worker.
  - As partes ficam no Cache Storage `bc-eng-sf18-1`, então o download só acontece na primeira vez. O service worker não apaga esse cache.
- Workers: 1 em aparelho com até 4 GB, 2 no celular, até 4 no PC. Cada worker ocupa cerca de 250 MB. Hash de 32 MB no celular e 64 MB no PC.
- Velocidade em Chromium neste contêiner: cerca de 350 mil nós/s por worker.
- Orçamento por posição, em nós (passada rápida / passada profunda):

  | Profundidade | Rápida | Profunda |
  |---|---|---|
  | 9 | 20 mil | 60 mil |
  | 12 | 50 mil | 150 mil |
  | 15 | 100 mil | 300 mil |
  | 16 | 130 mil | 400 mil |
  | 18 | 220 mil | 650 mil |
  | 20 | 350 mil | 1,0 milhão |
  | 24 | 800 mil | 2,4 milhões |
- Fallback: se o SF18 não carregar (sem memória ou sem rede), a Revisão usa o Stockfish 19 Lite. Isso aparece escrito no coach e no resumo ("Stockfish 19 Lite (motor reduzido)"). Nunca é silencioso.
- Determinismo: `ucinewgame` antes de cada posição e busca por número de nós garantem o mesmo resultado em toda execução (teste E21).
- Chave de cache: `sf18|nós|FEN`, separada do Lite.

## 4. Pontos Esperados — `calculateExpectedPoints(avaliação, rating, ritmo)`
- Fórmula: PE = 1/(1+e^(−k·cp)), com a avaliação na perspectiva de quem joga. Mate a favor vale 1, mate contra vale 0.
- k = 0,00368208 × fator de rating × fator de ritmo. A constante base é a curva de win% do Lichess (teste U7, diferença menor que 1e-9).
- Fator de rating: vai de 0,60 (rating até 600) a 1,00 (2400), com teto de 1,10. Para rating menor a curva é mais plana, então a mesma perda de centipeões custa menos.
- Fator de ritmo, lido da tag TimeControl (base + 40×incremento):

  | Ritmo | Fator |
  |---|---|
  | bullet | 0,85 |
  | blitz | 0,93 |
  | rápida | 1 |
  | clássica | 1,05 |
  | diária | 1,08 |
- Propriedades testadas: monotônico e limitado a [0,1] (U1); PE(brancas)+PE(pretas)=1 (U3); entradas inválidas resultam em 0,5 (U8).
- É uma **aproximação própria e documentada**. A fórmula do Chess.com não é pública, e o app não afirma ser idêntico a ela.

## 5. Classificação V2 (perda de PE; limite superior incluso; faixas sem sobreposição — U4)
- **Melhor**: o lance do motor, ou um lance da mesma busca com perda ≤ `bestTol`. O padrão é 0 e o valor é configurável em `CLV2`.
- Demais faixas:

  | Classe | Perda de PE |
  |---|---|
  | Excelente | até 0,02 |
  | Bom | até 0,05 |
  | Imprecisão | até 0,10 |
  | Erro | até 0,20 |
  | Capivarada | acima de 0,20 |
- Precedência: Teoria → Brilhante → Ótimo → Chance perdida → faixas.
- Lance que entrega mate forçado que antes não existia: classificado como **Capivarada**, ou como **Erro** se a posição já tinha PE abaixo de 0,05.
- **Teoria**: posição da base do Lichess, com perda ≤ 0,05, que não seja mate e que não venha logo depois de um erro do rival. A heurística de "qualquer lance inicial" foi removida (E14). O Mate do Louco está na base, mas 2.g4 sai como capivarada (E5).

## 6. Detectores
- **Brilhante**, exige todas as condições:
  - Sacrifício de peça de pelo menos 2 pontos líquidos. Peão não conta (S3).
  - Lance igual ou quase igual ao melhor, com tolerância de 0,02 a 0,04: mais generosa para rating baixo (S4).
  - Posição depois do lance com PE ≥ 0,48.
  - Não estar já totalmente ganho (PE ≥ 0,95 bloqueia; S1). Exceção: o sacrifício é o único caminho de mate forçado (S2).
  - Não ser recaptura nem o próprio lance de mate.
  - **Confiança ≥ 0,35**. A confiança é a soma ponderada de quatro fatores:

    | Fator | Peso |
    |---|---|
    | Tamanho do sacrifício | 0,3 |
    | Proximidade do melhor lance | 0,3 |
    | Lance único | 0,2 |
    | Qualidade da posição depois | 0,2 |

    O valor fica salvo por lance em `D.det[i].cf`.
- **Ótimo**, exige todas as condições:
  - Melhor lance, e o 2º melhor perde ≥ 0,15 PE (lance único).
  - Posição não ganha, e a alternativa não é ganha (< 0,9).
  - Posição depois com PE ≥ 0,3.
  - Não é recaptura nem mate, e há mais de 1 lance legal.
  - Captura de peça solta exige diferença ≥ 0,25.
- **Chance perdida**, exige todas as condições:
  - O rival acabou de perder mais de 0,10 PE.
  - Isso deu a você uma oportunidade concreta: PE subiu ≥ 0,10 em relação a antes do erro dele.
  - Você jogou um lance de imprecisão ou pior, que devolveu pelo menos metade dessa oportunidade.
  - Mesmo assim, não ficou abaixo de onde estava antes do erro dele (tolerância de 0,05; S5 e S6). Se ficou abaixo, o lance é Erro ou Capivarada.

## 7. Precisão (aproximação do CAPS2)
- Precisão por lance: fórmula do Lichess sobre a perda em %.
- Agregação: média ponderada pela volatilidade combinada com a média harmônica.
- Usa a curva neutra, sem rating e sem ritmo: a precisão não depende de quem joga.
- Resultados:

  | Partida | Brancas | Pretas |
  |---|---|---|
  | Ópera | 99,5 | 84,4 |
  | Byrne × Fischer | 91,5 | 98,2 |

## 8. Interface da Revisão
- No resumo aparece "Stockfish 18 · NNUE completo · profundidade N · tempo".
- Na primeira vez, o coach mostra "Baixando o Stockfish 18 completo (113 MB, só na primeira vez)… N%".
- Em cada lance, uma linha técnica mostra a perda em pontos esperados, o melhor lance e a avaliação antes → depois. Exemplo: "−0,25 pontos esperados · melhor d3 · +0.3 → −3.4".
- Testado em 1133×720, 1440×900 e 360×720: sem erro de JS e sem overflow.
- Também corrigido: "é um capivarada" virou "é uma capivarada".

## 9. Testes
- `tests/analysis/run.js` gera `REPORT.md`. Resultado: **42/42 passaram**.
  - 8 testes de unidade de PE e faixas.
  - 12 testes de detectores com avaliações sintéticas.
  - 22 testes com o motor real.
- Os testes com o motor real cobrem:
  - Identidade do motor.
  - Ópera, com 13.Txd7 e 16.Db8+ brilhantes.
  - Byrne × Fischer, com 17...Be6 brilhante.
  - Mates do Louco, do Pastor e de Légal (5.Cxe5 brilhante).
  - O sacrifício incorreto 4.Bxf7+.
  - Rating 800 × 2400.
  - Ruy Lopez, transposição e saída da teoria.
  - Ótimo e Chance perdida a partir de um puzzle do Lichess.
  - Afogamento e final de rei e peão, conferidos no tablebase.
  - Dois mates equivalentes.
  - Blackburne-Shilling.
  - Determinismo e cache.
- Falhas corrigidas no caminho, sem mudar o que os testes esperam:
  1. PGN com FEN não era lido.
  2. Mate de resposta (2...Dh4#) saía como "teoria".
  3. Entregar mate em 2 em posição perdida saía como "imprecisão".

## 10. Desempenho (3 workers, Chromium, este contêiner)
- Partida rodando sozinha:

  | Partida | Tempo, 1ª medição | Tempo, 2ª medição |
  |---|---|---|
  | Ópera (34 lances) | 20 s | 26 s |
  | Byrne × Fischer (82 lances) | 34 s | 40 s |
- Com outros processos disputando a CPU: 44 s e 61 s.
- Partida repetida: cerca de 0,1 s (cache).
- Celular com 1 worker e profundidade 16: estimativa de 1 a 3 minutos por partida longa.

## 11. Limitações e o que não está completo
- O primeiro uso baixa 113 MB. Em rede móvel isso pesa; o download só acontece na Revisão e fica em cache.
- Em celular com pouca memória, o SF18 pode não abrir. Nesse caso cai no Lite, de forma explícita.
- A fórmula de PE e o CAPS2 do Chess.com não são públicos. Os valores aqui são aproximações calibradas e documentadas, não uma cópia.
- O Raio-X em lote, as dicas, a exploração livre no tabuleiro e os bots continuam no Lite, por velocidade. A Revisão de Partida inteira usa o SF18.
- Ritmo: partidas jogadas no app sem tag TimeControl contam como "rápida".
- Análise com o app totalmente fechado (Android) continua dependendo de um serviço nativo, que não foi feito.

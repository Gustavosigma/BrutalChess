# Reforma geral (23/12/2026)

Especificação do dono em 5 partes. CSS novo em `<style id="hz-reforma">`, no fim de `dev/index.full.html`. Testado só em Chromium emulado, sem login; nada em aparelho real.

| Fase | O que mudou | Onde | Estado |
|---|---|---|---|
| A Fundação | Coordenadas com contraste 4,5:1 em qualquer tema; Início sem salto ao carregar no celular (CLS 0,165 → 0); tokens `--m1..4` | `coTone`, `hz-reforma` | Concluído e validado |
| B Partida | Tabuleiro não muda de tamanho no fim; no PC o resultado fica no painel; XP e missão dentro do resultado; barra em uma linha em tela curta | `layFit` (`gm-bb`, `gm-alto`, `gm-over`, `gm-1l`), `geDock`, `gxRw` | Concluído e validado |
| C Aprendizagem | Treino por tema com amostra mínima de 8 e comparação com a média da pessoa; senão "Sugestão geral"; progresso dos puzzles igual ao da trilha (24 por fase); aula no PC em painel único; trilha 2D Anoitecer | `pzTally`, `pzPonto`, `S.pzt`, `learning-ui.js`, `#a4L.dk` | Concluído e validado |
| D Complementares | Análise lista partidas contra bots ainda não revisadas; Amigos na mesma margem das outras telas; bloco Amigos do Início na largura toda | `anNovas` | Validado sem login |
| E Refinamento | Lance Natural até 320 ms; xeque com uma inclinação, sem tremor; mesmo som não repete em 60 ms; ambiente abaixa 3 s no resultado; filtros e barra do celular maiores | `MVT`, `pecaXeque`, `SNDT`, `sndBaixa` | Movimento validado; som não ouvido |

## Segunda rodada (24/12/2026)
O dono achou que "não mudou absolutamente nada". CSS novo em `<style id="hz-r2">`.

| Tela | O que mudou | Onde |
|---|---|---|
| Início | Treino do dia jogado no próprio tabuleiro do Início: puzzle do dia, até dois erros das partidas da pessoa, tema mais fraco (ou sugestão geral) e a próxima aula. Explica por que a solução funciona. Evolução com gráfico e o que treinar. Meta de dias por semana, opcional e sem punição | `TP`, `tpPlan`, `porque()`, `evPaint`, `wkPaint` |
| Jogar e bots | No PC a lista virou um salão no lugar do tabuleiro parado, e o painel mostra adversário, cores e tempos sem abrir menu. "Para você": revanche, próximo desafio e bots do nível da pessoa (sem partidas, sugestão geral). Placar contra o bot, distância de nível e a abertura dele | `muxVoce`, `salaPos`, `muxHero`, `puxFootSetup` |
| Partida | No PC o tabuleiro usa a altura toda (1366×640: de 469 para 604 px) e o painel junta adversário, Fenrir, lances e jogador. No celular some o cabeçalho do site, o rosto do bot fica grande e em alta, e em telas altas os lances viram tabela. Anel laranja em quem está na vez. Abertura reconhecida por posição, com nome e ideia ao vivo; depois, fase e material | `layFit`, `plSit`, `bxSrc`, `dev/aberturas.txt` |

- Abertura nova ou texto: editar `dev/aberturas.txt` e rodar `node dev/aberturas-gerar.js` (recusa lance ilegal e nome repetido). `abertura(san)` reconhece transposição; `aberturaSan(san)` é a versão barata para listas.
- `porque(fen, ucis, temas)` só afirma o que confere no tabuleiro (garfo, cravada, material). Conferido por outra conta em `tests/puzzles/porque.js`.
- Recomendação sem amostra suficiente aparece como sugestão geral, nunca como ponto fraco.

## Mantido de propósito
- "Reduzir movimento" do sistema só vale com a opção ligada em Personalizar › Animação (decisão de 17/12, depois de queixa do dono). Essa opção não tinha efeito, porque o estado `S` não é visível fora do `app.js`; corrigida com `window.__rmos`.
- Trilha 3D continua no repositório até o dono validar a 2D. Serena é opção.

## Pendente
- Ouvir os sons e sentir a vibração num aparelho; telas com login (amigos, online).
- Peças de artistas: esperando o dono liberar o download.

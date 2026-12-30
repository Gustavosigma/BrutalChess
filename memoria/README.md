# Memória compartilhada da análise

Guarda o resultado do Stockfish por partida, para que outra pessoa (ou o celular) abra a mesma partida sem refazer a conta. No ar desde 25/12/2026; `BC_EVAL_ENDPOINT` em `push-config.js` guarda o endereço (vazio = desligada para todos). Desenho e motivos: D6 em `docs/architecture/MOTOR_DE_CONHECIMENTO.md`.

## O que sai do aparelho

Ligada para todos por decisão do dono (25/12); cada pessoa pode desligar em Seus dados. Vão os lances e os números do motor. Nunca nomes, data, rating, conta ou PGN. O IP serve na hora para o limite por minuto e não é guardado.

## Custo e limites (plano Free, conferidos em 25/12/2026)

- Workers: 100.000 pedidos por dia. [D1](https://developers.cloudflare.com/d1/platform/pricing/): 5 milhões de linhas lidas e 100.000 gravadas por dia, [500 MB por banco](https://developers.cloudflare.com/d1/platform/limits/). Passou do limite, as consultas falham até 00:00 UTC e o app analisa sozinho; não há cobrança.
- O serviço para em 8.000 partidas novas por dia e apaga as menos usadas ao passar de 350 MB (cerca de 28 mil partidas de 80 lances).

## Como foi ativada (uma vez, com autorização do dono)

Na pasta `memoria`, com Node 22 ou posterior:

1. `npx wrangler@4 login`
2. `npx wrangler@4 d1 create brutalchess-memoria` e copie o `database_id` para `wrangler.jsonc`.
3. `npx wrangler@4 d1 execute brutalchess-memoria --remote --file schema.sql`
4. `npx wrangler@4 secret put CONFERENTE` com um segredo aleatório de 32 letras ou mais. Digite só no terminal; não vai para arquivo nem conversa.
5. `npx wrangler@4 deploy` e coloque o endereço mostrado, sem barra final, em `BC_EVAL_ENDPOINT` (`push-config.js`). Rode `python3 dev/split.py` e publique.

O plano Free aceitou o bloco `ratelimits`. A senha `CONFERENTE` fica só no PC do dono, em `%USERPROFILE%\.brutalchess\conferente.txt`.

Desligar: esvazie `BC_EVAL_ENDPOINT` e publique. Apagar tudo: `npx wrangler@4 d1 delete brutalchess-memoria`.

## Quarentena e conferente

Toda partida entra em quarentena. O PC pode usá-la depois de refazer 4 posições sorteadas e chegar ao mesmo número; o celular só usa partida conferida. O conferente refaz a partida inteira, libera o que bate e apaga o resto:

```text
CONFERENTE=<segredo> node memoria/conferir.js <endereço> [quantas]
```

A rotina `.github/workflows/memoria.yml` faz isso de hora em hora, até 20 partidas por vez. Ela lê a senha do segredo `CONFERENTE` do repositório (Settings › Secrets and variables › Actions); sem o segredo, termina sem fazer nada. A fila é vista antes de instalar o navegador, então hora vazia custa segundos.

## Análises da conta nos outros aparelhos (30/12)

O Raio-X (`xr1`; `xl1` quando veio do motor leve do celular, que só vale se não houver `xr1`) e a revisão completa (`rv1`) de quem tem login sobem também numa versão que só a própria conta encontra: a configuração leva um resumo de `S.nk` (segredo sorteado, guardado só no progresso da conta) com os lances. O serviço não recebe o segredo nem consegue ligar uma partida à outra. Como só a conta acha o endereço, o celular usa na hora, sem conferência; o conferente ignora essas linhas porque filtra pela configuração. Código: `NUV` em `dev/index.full.html`. A subida é uma fila de até 50 partidas por minuto (limite `GRAVAR`), com o app aberto.

## Raio-X de um perfil para qualquer pessoa (30/12)

O PC envia também a versão `xp1` (`NUV.pub()`), encontrada só pelos lances: quem analisar o mesmo perfil, em qualquer aparelho e com ou sem conta, recebe as partidas prontas. Passa pela mesma quarentena: o PC confere 4 posições antes de usar; o celular, que não consegue conferir, usa como provisória e troca pela conferida na busca seguinte. `POST /lote` entrega até 60 partidas por pedido. No celular as avaliações não ficam guardadas; voltam ao abrir a partida (`NUV.volta`) ou quando a regra dos selos muda. Os selos são sempre calculados no aparelho com a regra atual.

## Testes

`node tests/analysis/nuvem.js`: PC analisa, celular da mesma conta abre sem motor, outra conta não encontra.

`node --test memoria/worker.test.mjs` (serviço) e `node tests/analysis/memoria.js` (app + serviço local; precisa do servidor em 8080).

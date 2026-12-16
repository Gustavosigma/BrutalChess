---
tags: [brutalchess, bots]
---
# Bots

Definidos com `mkBot(id, nome, rating, categoria, bio, estilo, aberturas, frase, velocidadeMs)` em `dev/src.html`. Frases extras em `BL[id]` (start, botCap, youCap, win, lose). Avatar: mesmo `id` em `dev/genav.js`.

Categorias (ordem em `CATORD`): Iniciantes, Intermediários, Avançados, Mestres, Lendas da história, Campeões do passado, Cultura pop e memes, Máquinas.

- Lendas (desenho): Santos Dumont, Napoleão, Beethoven, Da Vinci, Sherlock, Tesla, Sun Tzu, Musashi, Einstein, Conde Vlad.
- Campeões: Morphy, Alekhine, Capablanca, O Viking (inspirado em campeão moderno, sem usar nome real).
- Cultura pop e memes (nomes próprios, só inspirados): NPC, Moai 🗿, Aura Farmer, Shinobi, Guerreiro Ki, Sr. Sigma, O Professor, Don Corleão.
- Regra: nada de nomes/arte com direitos autorais; só inspiração com nome próprio.

## Força por Elo (bot_elo, 16/12)
Código: `BKT`, `botCurve2`, `botPick`, `botSlip` em `dev/index.full.html` (área @js-play). Vale para todos os bots e para o adversário de preenchimento do online (fantasma). Valores interpolados entre as linhas.

| Elo | prof. | multipv | T (cp) | imprecisão | erro | capivarada | perda máx. | perde mate | prof. conferência |
|---|---|---|---|---|---|---|---|---|---|
| 100 | 2 | 8 | 90 | .24 | .22 | .20 | 2000 | .55 | 4 |
| 400 | 3 | 8 | 70 | .22 | .18 | .16 | 2000 | .35 | 5 |
| 700 | 4 | 7 | 55 | .20 | .15 | .12 | 1000 | .20 | 6 |
| 1000 | 6 | 6 | 40 | .19 | .12 | .10 | 700 | .10 | 7 |
| 1300 | 7 | 6 | 30 | .17 | .10 | .065 | 550 | .05 | 8 |
| 1600 | 9 | 5 | 22 | .15 | .07 | .04 | 600 | .02 | 8 |
| 1900 | 10 | 5 | 16 | .13 | .05 | .022 | 500 | .01 | 9 |
| 2200 | 12 | 4 | 11 | .11 | .032 | .012 | 450 | 0 | 10 |
| 2500 | 14 | 3 | 7 | .08 | .018 | .005 | 400 | 0 | 10 |
| 2800 | 16 | 2 | 4 | .05 | .008 | .0015 | 350 | 0 | 10 |
| 3100 | 18 | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 10 |

- Por lance: busca multipv; sorteia bom (softmax com temperatura T), imprecisão (25–90 cp), erro (80–250 cp) ou capivarada (≥220 cp até a perda máx.). Erro/capivarada saem de lances "naturais" (captura, xeque, peça ativa, centro) e a perda é conferida no motor. Abertura (lances 1–8), xeque com ≤3 saídas e recaptura óbvia (≥900) têm erro reduzido.
- Tempo: relógio < 60 s → prof. ≤ 10; < 20 s → ≤ 7; celular ≤ 15 (blitz ≤ 12). Antes, 2000+ usava prof. 14 multipv 4 (~4,5 s/lance no PC, ~15 s no celular) e perdia no tempo — por isso "parecia 1500".
- Online: fantasma = seu rating −25 (±50), −40 por derrota seguida contra ele (até 3); erros humanos vêm do mesmo modelo.

Validação (Playwright, motor clássico do app; âncora Stockfish 18 com UCI_LimitStrength, 300 ms/lance; amostras pequenas):
- Espaçamento: bot1000×bot600 4/4 · bot1400×bot1000 6/6 · bot2200×bot1800 6/6 · bot2600×bot2200 4/4 (400 pts ≈ 90%+, curva monotônica).
- Âncora SF: bot1600×SF1600 1/4 · bot2000×SF2000 5/6 · bot2400×SF2400 4/4 (o "Elo" do SF é escala CCRL, não humana).
- Antigo×novo: bot2000 novo × 2000 antigo 0/6 (o antigo era forte demais sem relógio e lento demais com relógio).
- Erros por 40 lances (autojogo): 400 ≈ 5 capivaradas/4,7 erros/6,4 imprecisões; 1000 ≈ 0,3–4,7/2–3,4/4–6; 1600 ≈ 0,2–0,6/1,6–3,1/3,5; 2200 ≈ 0/0,7–1,4/1,8–3; 2800 ≈ 0/0/0,7.

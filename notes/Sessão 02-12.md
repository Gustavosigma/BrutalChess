---
tags: [brutalchess, sessao]
data: 2026-12-02
---
# Sessão 02/12 — resumo (substitui reler o chat)

Volta para [[Contexto]]. Pedidos detalhados em [[Pedidos]].

## Estado final
- AVER **162**, commit `4f0eddf` no GitHub (repo movido p/ Gustavosigma/BrutalChess, aviso inofensivo). Artifact **v108**: https://claude.ai/artifact/A7nZTcfwMRyVJbHdY7EnrH
- Nenhum agente rodando. Todos (game, rev, arte, arte2, home, motor, online, lay, mg2) aplicados.

## Pipeline
1. Editar `SP/src4.html` via patch python `R(a,b)` (âncora aparece 1x). Backups em `SP/bak/`.
2. `cd SP && python3 build3.py` → `/home/user/xeque-lab/index.html`.
3. Testes (servidor `cd /home/user/xeque-lab && nohup python3 -m http.server 8765 &`): `SP/smoke.js` (errs []), `t_srch.js`, `t_speed.js` (análise via `window.__ev`), `t_game.js`, `t_shot.js` (Pixel 7), `t_mm2.js`. Calibração: `SP/cal/` (ref.json = 37 partidas revisadas no Chess.com).
4. `cp` index.html → repo `index.html`; src4 → `dev/src.html`; anotar em [[Pedidos]]; commit (trailer Co-Authored-By + Claude-Session), `git pull -q --rebase`, `git push -q`.
5. Publicar Artifact com `/home/user/xeque-lab/index.html`, SEM `capabilities` (mantém as atuais). Passar em `files` só arquivos novos/alterados: pieces/{linha,brutal,jade,brasa,tripulacao}.json, boards/{jade,obsidiana}.jpg, memes/*.webp (30), stockfish19.js, stockfish19.wasm (contentType application/wasm). Não mandar av/index.json. Arquivo não lido → `Artifact read` com path antes.
- Capabilities atuais: user(profile), db (ranking, ranking/{self}, live, gifts, tele interact/interact, ops admin), room, sample, tts, downloads.

## O que foi feito hoje
- **Análise**: lupa/busca no histórico (`anHist`, filtros Vitórias/Derrotas/Empates/Brilhante); Stockfish 19 NNUE; erro vs Chess.com 5,5→4,0 pts (MAE); ~3–7 s desktop, 15–20 s celular; Raio-X 3x mais rápido; precisão a=0.055 cap 40 média simples+harmônica. Ainda muitos "Bom" (ajustável).
- **Revisão guiada** estilo Chess.com: Fenrir falando (voz), gráfico interativo, brilhante novo com selo.
- **Partida mobile** estilo app: barra única (⋯ desfazer dica ‹ ›), faixa de lances, Fenrir aparece só em momentos-chave, nav some na partida (sair: ⋯ › Desistir), capturadas em silhueta cinza, CPU 49%→13%. Modal de resultado novo (avatares, 1–0, Revisão). Veredito de treinador. Tempo 1+1. Bots recalibrados (200 novo > 400 antigo).
- **Arte**: 7 animações de peça (Nenhum/Lento/Médio/Rápido/Natural/Arcade/Dinâmico), painel Aparência com prévias (bug do clique corrigido), temas Jade/Obsidiana, peças Jade/Brasa/Linha/Brutal, Tripulação corrigida.
- **Home**: partidas históricas no tabuleiro 3D + eventos raros (alien etc.), painel Hoje, Rival, missões, perfil novo, fontes sem negrito sintético.
- **Online**: rápida 1/3/5/10, salas com relógio+QR, correspondência, espectador, arena relâmpago, chat rápido, Lichess sem login 1+0/1+1, painel Chess.com refeito, Fenrir Ops no ADM (telemetria/notícias/conteúdo).
- **Memes**: 30 avatares por IA (Pollinations FLUX) em `memes/*.webp` (override `MMAV` antes de `Object.assign(AV,MMAV)`).
- Correções: `CLORD` (nome CLD colidia), ViewTransition "skipped" (catch em ready/updateCallbackDone/finished).

## Pendências
- **Dono**: publicar `dev/firestore.rules` no Firebase (Firestore › Regras) → depois ligar `FB.tele`. Login Google/Firestore ainda pendente.
- Agendamento `trig_0159T2gQxR8Zkiwe2dr3PgLH` (03/12 00:15 UTC): retratos restantes (Punk=c_jade, Marta, Edu, Yuki, dm_*, mel, só-letra) — pode usar Pollinations.
- Créditos: ForgeGUI volta 08/12; AICreate reseta 00:00 UTC; Pollinations grátis funciona.
- Opcional: reduzir excesso de "Bom" na classificação.

---
tags: [brutalchess, sessao]
data: 2026-12-09
---
# Sessão 09/12 — resumo (substitui reler o chat)

Volta para [[Contexto]]. Lista viva em [[Pendentes]]. Histórico em [[Pedidos]].

## Estado final
- Último commit em `main`: ver `git log -1` (handoff). Repo: https://github.com/Gustavosigma/BrutalChess (aviso "repository moved" é inofensivo).
- Branch `ag-pz`: rascunho de Puzzles PC de um agente que caiu por limite — **não revisado**, usar só como referência.
- Nenhum agente rodando. Os 6 agentes desta sessão caíram por limite de uso sem entregar.

## Pipeline (atual)
1. Editar **os dois**: `dev/src.html` e `dev/index.full.html`, via script Python `s.replace(a,b)` com `assert s.count(a)==1`.
2. `python3 dev/split.py` → gera `index.html` + `app.js` na raiz.
3. Testar com Playwright: `NODE_PATH=$(npm root -g) node script.js`; servir com `python3 -m http.server 8080`; `addInitScript` com localStorage `acct=1`, `tour=1` (pula onboarding). Hook de debug: `?bcdbg` → `window.__bc` (pm, lvk, lvT, lva, lr…).
4. Viewports: PC 1133x720 e 1440x900; celular 360x690–720. Screenshot de elemento animado: usar `page.screenshot({clip})`, não `locator.screenshot` (espera estabilizar).
5. Commit com trailers `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>` + `Claude-Session: …`; `git push -q origin HEAD`; conferir `git ls-remote`.
6. Heredoc com o texto `rm(` é bloqueado → escrever script com Write.

## Entregue nesta sessão
- **Lumi voz neural**: 746 falas pré-gravadas (Kokoro `pf_dora`) em `voice/lumi/*.mp3` + `voice/lumi/index.json`. `LVA` toca mp3 se a chave estiver no índice; senão cai no TTS. Testado: toca em aula.
- **Fenrir no APK**: sem voz masculina pt-BR no aparelho → boca anima em silêncio (nunca voz feminina). `TTS.hasMale()`.
- **Brilhante**: Personalizar › Movimento, chips `brStyle`: `cine` = **3D Insano** (peça erguida, voa em arco com sombra, câmera perspective/rotateX/zoom segue da origem ao destino, pouso com squash, casa neon, anel, feixe, vinheta, flash, faíscas, "!!"), `voo` = **Voo** (só sobe e voa, sem câmera), `classico`. Função `brCine`. Na análise o fx do brilhante dispara com 0ms. (`suave` antigo → tratado como `voo`.)
- **Peças**: curvas AEZ slow/med/fast com início imediato; duração escala com a distância (MVT).
- **Celular**: Jogar cabe sem rolar (360x690); Aulas trilha em tela cheia + popover visível; lição: tabuleiro largura total, coach card + botões sem rolar; APK sem scrollbar (MainActivity via workflow `apk.yml` — precisa baixar APK novo).

## Personagens novos
`dev/art/personagens/grupo1.png` e `grupo2.jpg`: 4 personagens × 8 expressões (grade 4x2 cada). Ver [[Pendentes]].

## Regras do dono (não esquecer)
- Português, curto, direto, economia máxima de tokens.
- Não apagar painel PREVIA_FX nem `dev/art`.
- Agentes só com pedido explícito — e gastam muito uso (37% da sessão). Preferir fazer direto, um tema por vez.
- Visual estilo chess.com, maduro, sem cara de IA, sem poluição visual.

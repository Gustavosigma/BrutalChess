# BrutalChess — regras comuns para agentes (leia inteiro)

Projeto: site de xadrez BrutalChess, SPA num arquivo só. Dono: Gustavo (fala português, quer site PROFISSIONAL, fluido, com personalidade, SEM "cara de IA").
Pedido atual do dono: "a melhor interação, mais persuasiva e legal do mundo, maior desempenho, profissional, animação fluida, coisas novas em tudo (peças, tabuleiro, mecânicas), impecável". Pense como um designer/produto sênior + engenheiro de performance: analise, critique, decida, implemente, teste, refine.

## Regras fixas do dono (NÃO quebre)
- Lobo Fenrir (mascote) mantém o estilo atual; só melhore animação/expressão.
- Tabuleiro 3D animado da home continua.
- Retratos: estilo vetorial flat maduro.
- Visual: grafite + laranja, linhas finas, sem "caixas por todo lado", sem gradientes/brilhos genéricos de IA.
- Português BR em todos os textos; tom direto, divertido, sem clichê.
- Peças/tabuleiro não podem tremer; nada de animação de escala ao pousar peça (foi removido de propósito).
- Celular é prioridade (testar 320–430px: iPhone SE, Pixel 7, Galaxy S8, iPhone 14 Pro Max) e desktop 1440×900.

## Como trabalhar
- Sua cópia: `SP/<sua_pasta>/src.html` (SP = /tmp/claude-0/-home-user/62e09c38-19d4-5d89-a92f-97c5b5fa43ab/scratchpad). NUNCA edite `SP/src4.html` nem o repo /home/user/brutalchess.
- Build da sua cópia: copie `SP/build3.py` para sua pasta trocando `open('src4.html')` pelo seu src.html e a saída para `/home/user/xeque-lab/<sua_pasta>.html` (rodar com cwd=SP porque usa openings.js, node_modules, clsicons.json, mascot4.json). Servidor local já roda: `http://localhost:8765/<sua_pasta>.html` (se não, `cd /home/user/xeque-lab && python3 -m http.server 8765 &`).
- Teste com Playwright (`require('playwright')`, chromium já instalado; não instale). Pular onboarding: `localStorage.brutalchess2={"name":"QA","tour":1,"acct":1,"set":{}}`. Hook de teste: `window.__ev("código")` avalia no escopo do app. Zero erros de console é obrigatório. Olhe seus prints (Read na imagem) e critique como o dono criticaria.
- Entrega: `SP/<sua_pasta>/patch.py` que recebe o caminho do html em argv[1] e aplica mudanças com `R(a,b)` (assert a âncora aparece EXATAMENTE 1 vez). Âncoras curtas e estáveis. CSS novo: acrescente num bloco próprio antes de `</style>` marcado `/* <sua_pasta> */`. JS novo: bloco próprio marcado. Evite reescrever funções inteiras de outras áreas; prefira wrappers (`const _f=f;f=function(){...}`) quando tocar fora da sua área.
- Outros 3 agentes trabalham em paralelo em outras áreas do mesmo arquivo. RESPEITE seu território (abaixo) para os patches não colidirem. Se precisar tocar fora, faça mínimo e documente.
- Performance: nada de loops rAF permanentes, sombras/filtros pesados animados, will-change permanente, backdrop-filter grande no celular. Use transform/opacity. Respeite prefers-reduced-motion.
- Artefato não tem pasta `av/`; assets novos devem ser inline (SVG/CSS) ou arquivos novos em /home/user/brutalchess (liste no relatório quais).
- Não use Figma/geração de imagem paga. Não faça commit/push. Não publique.
- Relatório final em português, curto: o que mudou (por tela), o que testou (aparelhos, 0 erros), riscos/âncoras fora do território, arquivos novos.

## Contexto técnico útil
- Motor: Stockfish wasm em Workers (`Engine()`, `pool(n)`, `POOL`), análise em `startAnalysis` / `evalTwo` / `classify` (NÃO altere a lógica de precisão/classificação — foi calibrada com o Chess.com).
- Rótulos (iguais Chess.com PT-BR): great='Excelente' (ícone !), excellent='Ótimo' (👍), book='Livro'. `CL` ordem interna (não reordene), `CLORD` ordem de exibição.
- Tabuleiro: objeto board com `.set(fen,last)`, `.render()`, `.arrows`, `.flip`; partida `PL`, `playMove`, `plPlayers`, `plUpdate`, `capInfo`; análise `AN`, `anShow`, `anSummary`, `anCoach.say`; Fenrir `MASCOT` (expressões n,h,s,a,w,r...), `mascotReact`; voz `brutalVO()`, TTS existe (capability tts no artefato; no site normal usa speechSynthesis — veja como as aulas da Profa. Lumi falam).
- Layout travado mobile/desktop: `layFit()` (body.lock / body.cockpit). Menu Mais: `moreSheet()`.
- Haptics: `hap('bril'|...)`.

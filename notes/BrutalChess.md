---
tags: [brutalchess, projeto]
atualizado: 2026-11-28
---
# BrutalChess — mapa do projeto

> Vault do Obsidian: abra a pasta `notes/` como vault. Notas curtas para retomar o trabalho sem reler o código.

## Notas
- [[Contexto]] (ler primeiro) · [[Pedidos]] · [[Roadmap]]

## Links
- Site: https://gustavosigma.github.io/BrutalChess/
- Repositório: https://github.com/Gustavosigma/BrutalChess
- Versão no Claude: https://claude.ai/artifact/A7nZTcfwMRyVJbHdY7EnrH (tem chat com IA de verdade; no GitHub o chat usa respostas prontas)

## Como mexer
- Fonte: `dev/src.html` → `cd dev && npm install && python3 build.py` → gera `index.html`. Ver [[Build e assets]].
- Nunca editar `index.html` direto.
- Versão de cache dos assets: constante `AVER` em `src.html`. Suba o número quando trocar `avatars.json`, peças ou voz.

## Identidade
- Vibe: noturna, máfia, fria (sigma), com acentos quentes (laranja `#ff5a3a`, dourado).
- Fontes: Sora (títulos e números), Oswald (rótulos), Manrope (texto).
- Mascote: Fenrir. Ícone (logo) só no topo esquerdo. Nos balões usa as expressões da folha de lobos do Gustavo (n, h, w, a, s, t, p, c) e a boca mexe ao falar (quadros k1/k2 feitos sobre a expressão normal).
- Retratos dos bots: ver [[Personagens]]. Bots sem retrato usam monograma até a arte chegar.

## Partes do site
- [[Bots]]: ~50 personagens Open Peeps (DiceBear) + robôs Bottts. Clique abre escolha rápida (cor, tempo, jogar).
- Puzzles (Lichess CC0), Análise + Raio-X de conta, Aulas, Torneios, Assistir, Minigames (9), Perfil.
- Chat do Fenrir (botão no canto inferior direito).
- Baú diário + próximo objetivo (retenção).
- Notícias: `dev/news.py` via GitHub Actions todo dia.
- Agente semanal (tarefa agendada no Claude, quartas 17h13): notícias, bot novo, teste, push.

## Regras que o Gustavo pediu
- Não criar desenhos próprios: usar assets prontos (DiceBear, Fluent Emoji, peças Lichess, logo dele).
- Nada de fotos de pessoas reais.
- Voz só no início, tutorial e aulas. Bots falam por balão, sem voz.
- Análise não dá XP relevante (não deve subir nível).
- Efeitos discretos (vulto rápido, captura pisca vermelho). Capivarada: seca, brutal. Brilhante: elegante.
- Derrota: só no tabuleiro, rápida (1,5 s), 5 variações de efeito e de som, sem texto.
- Clicar no item do menu da seção atual volta ao início dela (Jogar volta à escolha de bots).
- Som de hover só na barra lateral e na lista de lances.

## Pendências / ideias
- Domínio próprio (comprar em registro.br; depois criar arquivo CNAME).
- Jogo online entre pessoas (precisa servidor ou a capacidade `room` do Claude).
- Ver [[Divulgação]].

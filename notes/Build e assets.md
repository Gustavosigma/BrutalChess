---
tags: [brutalchess, dev]
---
# Build e assets

- `dev/build.py`: injeta aberturas, ícones Lucide, ícones de classificação, mascote e peças padrão em `dev/src.html` → `index.html`.
- `dev/genav.js`: avatares (Open Peeps / Bottts DiceBear + emojis Fluent em `emo2/`). Mescla no `avatars.json` existente.
- `dev/vgen.py`: voz do Fenrir (Piper, voz `pt_BR-cadu-medium`), gera `voice/v*.mp3` + `voice/index.json`. Frases vêm de `window.vHarvest()`.
- `dev/news.py`: notícias → `news.json`.
- Música: Kevin MacLeod (incompetech, CC BY 4.0) em `music/`. Categorias: Lo-fi e jazz, Noir.
- Tabuleiros com textura: `boards/*.jpg` (coleção do Lichess).
- Peças: `pieces/*.json` (coleção do Lichess, data URIs).

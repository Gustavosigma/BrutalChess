# BrutalChess — código-fonte

O site publicado é `index.html` + `app.js`, na raiz, gerados a partir de `dev/index.full.html`. Não edite os gerados.

## Build

```bash
python3 dev/split.py          # gera ../index.html e ../app.js
node --check app.js && git diff --check
```

`dev/learning-ui.js`, `dev/learning-ui.css`, `dev/trilha2d.js`, `dev/porque.js` (explicação dos puzzles) e `dev/aberturas.js` (gerado de `aberturas.txt`) são carregados à parte: ao mudar, suba o `?v=` em `index.full.html`. O fluxo antigo (`src.html` + `build.py`) está parado.

## Voz do Fenrir

As falas são gravações pré-geradas (Piper TTS, voz `pt_BR-cadu-medium`, licença MIT/CC). Ao mudar textos falados (tutorial, aulas, aberturas, início):

```bash
pip install piper-tts numpy
mkdir -p models && cd models
curl -LO https://huggingface.co/rhasspy/piper-voices/resolve/main/pt/pt_BR/cadu/medium/pt_BR-cadu-medium.onnx
curl -LO https://huggingface.co/rhasspy/piper-voices/resolve/main/pt/pt_BR/cadu/medium/pt_BR-cadu-medium.onnx.json
cd ..
# com o site servido em localhost:8765, colete as frases (window.vHarvest) para vlines.json e rode:
python3 vgen.py      # gera ../voice/v*.mp3 e ../voice/index.json
```

Frases novas precisam entrar em `window.vHarvest` (no fim da seção do tutorial em `src.html`).

## Notícias

`dev/news.py` gera `news.json` (Chess.com, ChessBase, Lichess). O GitHub Actions roda todo dia (`.github/workflows/news.yml`).

## Assets

- `avatars.json`: gerado por `genav.js` (Open Peeps / Bottts da DiceBear, retratos e estátuas da Wikimedia via `portraits.py`, Fluent Emoji 3D).
- `pieces/*.json`: conjuntos de peças do Lichess.
- `music/*.mp3`: Kevin MacLeod (incompetech.com), CC BY 4.0.

## Voz (atualizado)
A voz agora usa Kokoro (kokoro-onnx, voz `pm_alex`). Modelo: huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX (onnx/model.onnx → dev/models/kokoro.onnx; voices/pm_alex.bin → dev/models/voices.npz com numpy).

## Fluxo de build (desempenho)
Fonte única inline: `dev/index.full.html` (e `dev/src.html` para o template). Depois de editar, rode `python3 dev/split.py`: gera `index.html` (leve, 365 KB) + `app.js` (script externo, com cache de código do navegador). Nunca edite `index.html`/`app.js` à mão.

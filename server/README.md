# BrutalChess analysis server

## wifi gratis

Para fazer a revisão profunda no computador e acompanhar pelo navegador do celular, use o Wi-Fi da mesma rede.

1. No Windows de 64 bits, instale o Node.js 22.13 ou superior e obtenha uma cópia completa do repositório.
2. Abra a pasta `server` e execute **Iniciar análise Wi-Fi.cmd**. Na primeira execução, o iniciador baixa o Stockfish 18 oficial no computador.
3. Abra no navegador do celular um dos endereços exibidos no computador. Mantenha o computador e o iniciador ligados durante a análise.

O computador calcula as posições e o celular recebe o progresso e o resultado. A hospedagem estática do GitHub Pages não executa Stockfish no servidor. O iniciador funciona na rede local e não exige serviço pago. Em outros sistemas, configure `STOCKFISH_PATH` com o executável nativo do Stockfish 18 e execute `node server/lan.js` na raiz do projeto.

O modo econômico do navegador móvel e do APK usa Stockfish 18 lite, uma rede neural menor, uma thread, hash de 16 MB e uma linha principal. A revisão econômica percorre as posições em profundidade 18, com pausa de 100 ms. A rede lite é menos forte que a completa. Para a revisão mais profunda, use o computador na rede.

O Raio-X começa com 50 partidas e usa profundidade 15, uma instância e pausa de 50 ms entre partidas. Os brilhantes encontrados na varredura são candidatos. Abra a partida para conferir com a revisão profunda.

O motor interativo aguarda 500 ms no celular depois de uma mudança de posição e reutiliza avaliações recentes por FEN. A busca interativa tem limite de 250 ms ou profundidade 18. A revisão completa segue seu próprio orçamento de busca.

Optional server-side game review. The LAN launcher serves the site and the analysis API together. For another server, configure its URL as described below. No npm dependencies: Node 22.13+ built-ins (`http`, `node:sqlite`, `vm`, `child_process`) and a native Stockfish.

## How it works

- **One classifier.** `lib/shared.js` cuts the review code out of `dev/index.full.html` at startup (PGN parsing, opening book, `evalTwo` two-pass search, `classify`/`classifyCore`, expected points, accuracy, the link parser `ANL.of`) and runs it in a `vm` context together with `chess.min.js`. Nothing is copied; changing the frontend changes the server after a restart. If an anchor moves, startup fails loudly (and `test/shared.test.js` catches it).
- **Motor único.** O servidor usa um processo Stockfish, até duas threads, hash de 64 MB e uma linha principal. As buscas alternativas são feitas em sequência.
- **Duas etapas.** A prévia usa 50 mil e 100 mil nós. A revisão profunda usa 100 mil e 1 milhão, com busca adicional nos lances críticos.
- **Jobs.** Each POST gets its own id and secret token. Games are deduplicated by `sha256(start FEN + moves + Elo/time control/rating + budgets + engine + classifier version)`: a second request for the same game attaches to the running work or gets the stored result at once. Limits: global queue size, games analysed at once, active jobs per IP, POSTs per minute per IP. Cancellation stops the work when no job still wants it. Everything is in SQLite; after a crash or restart, unfinished jobs resume (positions already analysed come from the cache). SIGTERM stops accepting requests, stops the work, leaves jobs queued for the next start and exits.
- **Position cache.** Key: FEN (pieces, side, castling, en passant; move counters ignored) + engine name + NNUE nets + node budget + MultiPV + threads/hash + classifier version. Hits and misses are counted (`/health`, and per stage in each result).
- **Access.** Results are readable only with the job token (`Authorization: Bearer …`, or `?token=` for EventSource). Tokens are stored hashed. Logs are JSON lines without PGNs, tokens or query strings.

## Setup

```sh
cd server
./get-stockfish.sh        # official GitHub release (best CPU build that runs here); Debian package if GitHub is unreachable
npm start                 # http://127.0.0.1:8787 (loopback only)
npm run lan               # or `node lan.js` to serve the site to devices on the same Wi-Fi
npm test                  # node:test; the end-to-end test uses bin/stockfish when present
npm run bench             # real numbers -> BENCH.md
```

`get-stockfish.sh` downloads `stockfish-ubuntu-<variant>.tar` from `github.com/official-stockfish/Stockfish/releases` (NNUE nets are embedded in the binary), tries `vnni512 → avx512 → bmi2 → avx2 → sse41-popcnt → x86-64` until one runs, and installs `server/bin/stockfish`. `SF_VERSION=sf_17.1` pins a release, `SF_VARIANT` pins a build, `SF_SOURCE=debian` uses Debian's build (also arm64). Binaries are not committed (`server/.gitignore`).

## Environment

| Variable | Default | |
|---|---|---|
| `PORT`, `HOST` | `8787`, `127.0.0.1` | Safe loopback default. The Wi-Fi launcher and Docker set `0.0.0.0` explicitly. |
| `STOCKFISH_PATH` | `server/bin/stockfish` | |
| Engine processes | `1` | Uma única instância |
| `THREADS`, `HASH_MB` | `2`, `64` | Máximo de duas threads e 64 MB |
| `QUICK_NODES`, `QUICK_DEEP_NODES` | `50000`, `100000` | QUICK budget (pass 1 / critical positions) |
| `FULL_NODES`, `FULL_DEEP_NODES` | `100000`, `1000000` | FULL budget (same as the browser) |
| `SEARCH_TIMEOUT_MS` | `60000` | per position |
| `DB_PATH` | `server/data/brutal.db` | SQLite file (jobs, results, position cache) |
| `MAX_PGN_BYTES`, `MAX_PLIES` | `65536`, `600` | input limits |
| Concurrent games | `1` | Uma partida por vez |
| `MAX_QUEUE` | `100` | waiting games before 503 |
| `PER_IP_ACTIVE` | `2` | queued + running jobs per IP |
| `RATE_PER_MIN` | `12` | POST /jobs and /import per IP per minute |
| `MAX_ATTEMPTS`, `RETRY_BASE_MS` | `3`, `2000` | retries with exponential backoff |
| `SHUTDOWN_MS` | `10000` | max wait on SIGTERM |
| `CACHE_MAX` | `500000` | position cache entries (oldest 10% dropped when over) |
| `JOB_TTL_DAYS` | `30` | finished jobs older than this are deleted at start |
| `ALLOWED_ORIGINS` | empty | CORS is same-origin only by default; add exact origins for a separately hosted frontend. |
| `TRUST_PROXY` | off | `1` = use the rightmost `X-Forwarded-For` address appended by a single trusted reverse proxy. Enable only when the proxy sanitizes that header. |
| `BOOK_NET` | on | `0` disables the Lichess masters explorer lookups the frontend also does |
| `LOG_SILENT` | off | `1` = only errors |

## API

| | |
|---|---|
| `POST /jobs` `{pgn, rating?}` | `201 {id, token, status, dedup}`; `dedup` is `null`, `"running"` or `"result"` |
| `GET /jobs/:id` | `{id, status, stage, progress, queuePos, error, quick, full}` (token required) |
| `GET /jobs/:id/events?token=` | SSE: `snapshot`, `progress`, `quick`, `full`, `status` |
| `DELETE /jobs/:id` | cancel (token required) |
| `POST /import` `{url, username?, date?}` | `{site, id, pgn}` |
| `GET /health` | `{ok}` only; internal engine, queue and memory details are not exposed publicly |

`status`: `queued`, `running`, `done`, `failed`, `cancelled`. A result has `cls`, `acc`, `loss`, `det`, `evs` (per position: eval, best move, MultiPV lines), `bkN`, `mode`, `elo`, `engine`, `nodes`, `clsv`, `secs`, `cache`.

**Import.** Only `lichess.org` and `chess.com` game links. The URL is never fetched: the id is read with the frontend's own parser and re-validated, then the server calls only `https://lichess.org/game/export/{id}` or `https://api.chess.com/pub/player/{user}/games/{YYYY}/{MM}` (and `/games/archives`), with redirects refused, a 10 s timeout and a 2 MB cap. Chess.com's public API has no "game by id" endpoint, so chess.com links need the `username` of one of the players (and optionally `date` `YYYY-MM`); without it the server answers 400 with a clear message. (The frontend's own importer also uses chess.com's undocumented callback endpoint; the server does not.)

## Frontend

In `dev/index.full.html`, set `const ANSRV='https://your-server'` or, per device, `localStorage.setItem('bc_ansrv','https://your-server')`. With a URL, the review sends the game to the server, shows the QUICK result as a preview ("Prévia"), then the FULL result, and the board stays usable. The job id and token are kept in `localStorage.bc_anjob`, so a reload resumes the same job. If the server is unreachable or fails, the browser analyses locally as before. Without a URL nothing changes.

## Deploy

Resources (see BENCH.md, measured): each Stockfish 17.1 process with its NNUE nets uses about 270 MB RSS, Node about 100 MB. So 1 GB RAM fits 2 engines, 2 GB fits 4–5. CPU is the limit: with the FULL budget a 36-ply game took 35–67 s of wall time on 3 engines (about 100–200 engine-seconds) with a baseline x86-64 build; the official avx2 build is faster but was not measured here. SQLite grows with the position cache (one row per position and budget, a few KB each).

- **Any VPS (simplest).** Node 22, `./get-stockfish.sh`, then a systemd unit running `node --disable-warning=ExperimentalWarning server/index.js` with `Restart=always`, `KillSignal=SIGTERM`, and a reverse proxy with TLS (Caddy: `reverse_proxy 127.0.0.1:8787`; turn off response buffering for `/jobs/*/events`). Set `ALLOWED_ORIGINS` to the site origin and `TRUST_PROXY=1`.
- **Docker / Fly.io.** `docker build -f server/Dockerfile -t brutalchess-analysis .` from the repository root (the image pins `SF_VARIANT=x86-64-avx2`; override with `--build-arg`). Mount a volume at `/data`. On Fly: `fly launch --no-deploy`, `fly volumes create data --size 1`, mount it at `/data`, internal port 8787, then `fly deploy`.
- **Render free tier.** Possible but poor: 512 MB RAM (one engine), a fraction of a CPU, the service sleeps when idle and the disk is not persistent, so jobs and cache are lost on restart. Fine for a demo, not for users.

Cost (list prices as I know them; check the provider before buying): a 2 vCPU / 4 GB VPS (e.g. Hetzner CX22) is roughly €4–5 per month; a Fly.io shared-cpu machine with 1–2 GB is roughly $6–12 per month running all the time; Render free costs nothing with the limits above. From the measured 100–200 engine-seconds per game, one 2 vCPU server (1 engine) would review roughly 18–36 games per hour at the FULL budget; that is a derived estimate, not a measurement.

Not done here: the Dockerfile was written but not built (no Docker daemon in the build container), and nothing is deployed.

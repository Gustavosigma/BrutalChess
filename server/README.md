# BrutalChess analysis server

Optional server-side game review. The site keeps working without it: the browser only uses the server when a URL is configured (see *Frontend*). No npm dependencies: Node 22.5+ built-ins (`http`, `node:sqlite`, `vm`, `child_process`) and a native Stockfish.

## How it works

- **One classifier.** `lib/shared.js` cuts the review code out of `dev/index.full.html` at startup (PGN parsing, opening book, `evalTwo` two-pass search, `classify`/`classifyCore`, expected points, accuracy, the link parser `ANL.of`) and runs it in a `vm` context together with `chess.min.js`. Nothing is copied; changing the frontend changes the server after a restart. If an anchor moves, startup fails loudly (and `test/shared.test.js` catches it).
- **Engine pool.** `ENGINES` native Stockfish processes (default and max `cpus − 1`), UCI, `Threads`/`Hash` configurable, `ucinewgame` before each position and `go nodes N`, so one thread gives deterministic results. Each search has a timeout (`stop`, then kill and restart). A crashed engine is restarted and the job is retried.
- **Two stages per game.** QUICK (50k/100k nodes per position, `preliminary: true`) then FULL (300k/1M, the same budget as the browser, authoritative). Both go through the same `evalTwo` + `classify` as the browser.
- **Jobs.** Each POST gets its own id and secret token. Games are deduplicated by `sha256(start FEN + moves + Elo/time control/rating + budgets + engine + classifier version)`: a second request for the same game attaches to the running work or gets the stored result at once. Limits: global queue size, games analysed at once, active jobs per IP, POSTs per minute per IP. Cancellation stops the work when no job still wants it. Everything is in SQLite; after a crash or restart, unfinished jobs resume (positions already analysed come from the cache). SIGTERM stops accepting requests, stops the work, leaves jobs queued for the next start and exits.
- **Position cache.** Key: FEN (pieces, side, castling, en passant; move counters ignored) + engine name + NNUE nets + node budget + MultiPV + threads/hash + classifier version. Hits and misses are counted (`/health`, and per stage in each result).
- **Access.** Results are readable only with the job token (`Authorization: Bearer …`, or `?token=` for EventSource). Tokens are stored hashed. Logs are JSON lines without PGNs, tokens or query strings.

## Setup

```sh
cd server
./get-stockfish.sh        # official GitHub release (best CPU build that runs here); Debian package if GitHub is unreachable
npm start                 # http://0.0.0.0:8787
npm test                  # node:test; the end-to-end test uses bin/stockfish when present
npm run bench             # real numbers -> BENCH.md
```

`get-stockfish.sh` downloads `stockfish-ubuntu-<variant>.tar` from `github.com/official-stockfish/Stockfish/releases` (NNUE nets are embedded in the binary), tries `vnni512 → avx512 → bmi2 → avx2 → sse41-popcnt → x86-64` until one runs, and installs `server/bin/stockfish`. `SF_VERSION=sf_17.1` pins a release, `SF_VARIANT` pins a build, `SF_SOURCE=debian` uses Debian's build (also arm64). Binaries are not committed (`server/.gitignore`).

## Environment

| Variable | Default | |
|---|---|---|
| `PORT`, `HOST` | `8787`, `0.0.0.0` | |
| `STOCKFISH_PATH` | `server/bin/stockfish` | |
| `ENGINES` | `cpus − 1` (min 1) | engine processes; capped at `cpus − 1` |
| `THREADS`, `HASH_MB` | `1`, `32` | per engine; Threads > 1 is faster but not deterministic |
| `QUICK_NODES`, `QUICK_DEEP_NODES` | `50000`, `100000` | QUICK budget (pass 1 / critical positions) |
| `FULL_NODES`, `FULL_DEEP_NODES` | `300000`, `1000000` | FULL budget (same as the browser) |
| `SEARCH_TIMEOUT_MS` | `60000` | per position |
| `DB_PATH` | `server/data/brutal.db` | SQLite file (jobs, results, position cache) |
| `MAX_PGN_BYTES`, `MAX_PLIES` | `65536`, `600` | input limits |
| `MAX_CONCURRENT` | `2` | games analysed at once (they share the pool) |
| `MAX_QUEUE` | `100` | waiting games before 503 |
| `PER_IP_ACTIVE` | `2` | queued + running jobs per IP |
| `RATE_PER_MIN` | `12` | POST /jobs and /import per IP per minute |
| `MAX_ATTEMPTS`, `RETRY_BASE_MS` | `3`, `2000` | retries with exponential backoff |
| `SHUTDOWN_MS` | `10000` | max wait on SIGTERM |
| `CACHE_MAX` | `500000` | position cache entries (oldest 10% dropped when over) |
| `JOB_TTL_DAYS` | `30` | finished jobs older than this are deleted at start |
| `ALLOWED_ORIGINS` | `*` | CORS, comma separated (e.g. the GitHub Pages origin) |
| `TRUST_PROXY` | off | `1` = take the client IP from `X-Forwarded-For` (only behind your own proxy) |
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
| `GET /health` | engine, pool, queue, cache and memory numbers |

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

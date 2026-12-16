# BENCH — measured, not estimated

Measured 2026-12-16 20:29 UTC by `npm run bench` (server/test/bench.js) in the build container:
4 vCPU (Intel(R) Xeon(R) Processor @ 2.10GHz), 16 GB RAM, Node v22.23.5.

Engine: **Stockfish 17.1|nn-1c0000000000.nnue+nn-37f18f62d772.nnue**, 3 processes × Threads 1, Hash 32 MB. Budgets (nodes/position): QUICK 50000 / 100000 (pass 1 / critical pass 2), FULL 300000 / 1000000 (= the browser's ANB). Opening explorer lookups on.

| Game | Plies | Dedup | First result (QUICK) | Final (FULL) | Cache hits / misses | Accuracy W / B (QUICK → FULL) | QUICK = FULL classes |
|---|---|---|---|---|---|---|---|
| karol | 36 | – | 5.8 s | 34.6 s | 0 / 96 | 70.2 / 92.4 → 73.2 / 92.4 | 27/36 |
| opera | 33 | – | 6.5 s | 51.1 s | 6 / 94 | 89.3 / 89.9 → 98.8 / 82.7 | 22/33 |
| fischer | 82 | – | 10.4 s | 65.2 s | 2 / 199 | 91.1 / 98 → 91.6 / 98.4 | 70/82 |
| karol (again: dedup) | 36 | result | 0.1 s | 0.1 s | 0 / 0 | 70.2 / 92.4 → 73.2 / 92.4 | 27/36 |
| karol (rating 800 = new job, warm cache) | 36 | – | 1.9 s | 2.0 s | 96 / 0 | 70.2 / 92.4 → 73.2 / 92.4 | 25/36 |

Memory peak (RSS, sampled every 200 ms): Node 98 MB, Stockfish processes 811 MB total, together 909 MB.
Position cache after the run: 389 entries; totals 104 hits / 389 misses.

Times are wall clock from POST /jobs to the SSE event, on a quiet machine, jobs one after another.
Engine note: GitHub release downloads are blocked in the build container, so get-stockfish.sh fell back to the Debian build (baseline x86-64, no AVX2: slower than the official avx2 build). The browser uses Stockfish 18 wasm, so accuracies here differ from tests/analysis/RELATORIO_CHESSCOM.md. Same-version parity with the browser was not measured.

Variance: the container is shared with other workloads. An earlier run of the same script in this session, while other processes were busy, measured QUICK / FULL of 8.6 / 66.6 s (karol), 9.4 / 89.8 s (opera) and 13.2 / 87.8 s (fischer). Treat single numbers as ±2×.

Browser client (Playwright against a local copy of the site, `localStorage.bc_ansrv` pointing at this server, 3 engines): Légal's mate (13 plies) showed the QUICK preview after 5.4 s and the final review after 18.9 s; reloading the page mid-analysis resumed the same job (0 new jobs on the server). With no server configured, or with an unreachable one, the browser analysis ran locally as before (Stockfish 18 wasm).

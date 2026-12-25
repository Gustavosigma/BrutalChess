# Brutal Chess: Forensic Audit (Phase 1 of 10)

**Date:** 24 December 2026. **Commit audited:** `8577b03`. **Scope:** investigation only. No application source, configuration, schema, dependency or deployment was changed.

How to read this report:

- **Status** values: `Confirmed`, `Partially implemented`, `Prototype`, `Planned`, `Missing`, `Broken`, `Unknown`.
- **Severity** values: `High`, `Medium`, `Low`, `Info`.
- **Evidence types:** *read* (from source), *ran* (executed during this audit), *measured* (timed during this audit), *observed* (seen in Chrome), *published* (stated in a public page), *earlier project doc* (written before this audit and not re-verified).
- Unless another file is named, line numbers refer to `dev/index.full.html`, which is the single source file of the app. `index.html` and `app.js` are generated from it.

---

## 1. Executive Summary

Brutal Chess already has a working, serious analysis pipeline. A game is analysed **inside the user's browser** by several parallel copies of Stockfish 18 (WebAssembly, one thread each), using fixed node budgets, a multi-stage search plan, an on-device cache, and a classifier that is a pure function with its own tests. This is a good base and should be preserved.

What it does not have is memory beyond one device. There is no shared analysis store in production, no prebuilt analysis data except an opening book, no feedback loop, and no way for the classifier to answer "I am not sure".

**The three most important weaknesses**

1. **The Brilliant detector is wrong in both directions, for the same reason.** On the project's own 15 labelled brilliancies, today's version finds 2 (recall 0.13). The committed benchmark document still claims 0.73. Restrictions added on 18 December to stop false positives, and the versions that followed, removed almost all true ones. At the same time, a temporary queen sacrifice that wins the queen back two moves later still passes every rule. Both faults come from measuring material at one fixed moment instead of following the line until it is quiet.
2. **Every move is forced into a visible category, even with no evidence.** `clsLoss` always returns a class, the UI draws an icon for every class, and a move whose evaluation is missing is scored as 0.00 and labelled "Best".
3. **Analysis is not reusable between people and only weakly reusable on one device.** The local key contains the move counters, so many transpositions miss. The local store erases itself completely at 20,000 entries. The optional server cannot compute second and third options because of a cache-key collision.

**The three most important opportunities**

1. **Following the tactical line to a quiet position.** It attacks false positives and false negatives together, and needs no new engine and no machine learning.
2. **A versioned position store with quality rules.** The same record format can serve the device, a prebuilt pack and a shared server.
3. **Spending nodes where they matter.** In the 82-ply test game, about two thirds of all nodes went to the deep pass and to second and third options, which run on every eligible position whether or not it is in doubt.

**Recommendation for Phase 2:** build the measuring instrument first. That means a frozen labelled dataset with positive, negative and neutral examples, plus an evidence record per move. Changing thresholds before that would repeat what happened between versions 5 and 9.

**About the 30–60 second target:** on the test machine a full desktop analysis took 16.4 s (15 plies), 35.1 s (33 plies) and 60.1 s (82 plies). The phone profile, emulated without CPU throttling, took 9.8 s, 22.5 s and 52.0 s. The target looks reachable for typical games. It is **not proven on a real phone**, because no phone was available to this audit.

---

## 2. Project State and Git Baseline

| Item | Value | Evidence |
|---|---|---|
| Project root | `BrutalChess/` | read |
| Branch at audit | `claude/project-thread-tbs8lc`, same commit as `origin/main` | ran `git status`, `git rev-parse` |
| Commit | `8577b0385b9f0bd22d429424c3ab61140f114256` | ran |
| Working tree before the audit | clean | ran |
| Clone depth | shallow, oldest reachable commit `1ff1d41` (23 Dec 2026) | ran. Classifier versions before 8 could not be re-executed |
| Instructions | `CLAUDE.md` present, `AGENTS.md` absent | read |
| Existing report in `docs/research/` | none, the directory did not exist | ran |
| Front end | one source file `dev/index.full.html` (3.15 MB), split by `dev/split.py` into `index.html` (0.89 MB) and `app.js` (2.26 MB) | read |
| Root package manifest | none. Libraries are vendored (`chess.min.js`, engine files) | read |
| Server manifest | `server/package.json`, Node ≥ 22.13, no npm dependencies | read |
| Hosting | GitHub Pages (static) | read: `.nojekyll`, static files in the root, no server configuration there |
| Workflows | `apk.yml` (Android package), `news.yml` | read |
| Back ends in use | Firebase Auth and Firestore (rules in `dev/firestore.rules`), a Cloudflare Worker for push notifications (`push/`, with KV and a SQLite-backed Durable Object) | read |
| Analysis server | `server/`, optional, local network only | read, see section 6.4 |

Tests run on this commit during the audit session: general screens 32, home feed 23, coach 23, scrolling 14, X-ray 51 and bots 23 checks, all passed. `tests/analysis/revisao.js` reported 3 failures when run in parallel with other suites and passed in full when run alone, so it is sensitive to machine load. `tests/analysis/run.js` had one failing check (Portuguese naming, "L1") in an earlier session of this project and was not run again here. The server test suite was not run.

---

## 3. Verified Existing Architecture

```mermaid
flowchart TD
  subgraph Import
    A1["Chess.com public API / Lichess API / pasted PGN<br/>imBusca 8448-8527"] --> A2["pgnSplit → loadGame 8531<br/>chess.js 0.10.3, sloppy SAN, manual fallback"]
  end
  A2 --> B1["startAnalysis 8703<br/>moves[] and fens[]"]
  B1 --> B2{"Server address set?<br/>ANSRV 8657, empty by default"}
  B2 -- "yes, after consent" --> S1["Node server: jobs queue<br/>native Stockfish + SQLite"]
  B2 -- no --> C1["apool 6573<br/>N workers, 1 thread each"]
  C1 --> C2{"Device profile"}
  C2 -- desktop --> E1["Stockfish 18 full<br/>113 MB, 3 file parts<br/>Cache Storage bc-eng-sf18-1"]
  C2 -- mobile --> E2["Stockfish 18 Lite<br/>7.3 MB"]
  E1 --> D0
  E2 --> D0
  D0["evalTwo 8650 → evalBounded 8597"] --> D1["1 fast pass: every position"]
  D1 --> D2["2 deep pass: not book, not decided"]
  D2 --> D3["3 critical pass: larger budget"]
  D3 --> D4["4 alternatives: 2nd and 3rd option<br/>via searchmoves"]
  D0 <--> K1[("EVC: Map 8,000 +<br/>IndexedDB bc-evc")]
  B1 --> BK["Book: local hash of ~12k positions<br/>+ Lichess masters API on desktop"]
  D4 --> F1["clsFeats 8844<br/>sacrifice, recapture, threat"]
  BK --> F1
  S1 --> F1
  F1 --> F2["classifyCore 8770<br/>expected points, one class for EVERY move"]
  F2 --> G1["anSummary / anShow<br/>icon for EVERY move, graph, coach"]
  F2 --> G2["recordGame 8889<br/>localStorage → Firestore saves/uid"]
  V1["Post-game panel<br/>verdictRun 12552, 1 worker, depth 9-14"] --> V2["gxCount 13572<br/>classes from shallow search"]
```

| Component | Status | Role | Preserve? |
|---|---|---|---|
| Browser engine pool (`apool`, `bcMakeEngine`) | Confirmed | N independent single-thread engines | Yes |
| Staged node budgets (`evalBounded`) | Confirmed | spends more on critical positions | Yes, extend |
| `CLS:BEGIN … CLS:END` block (8733–8857) | Confirmed | pure classifier, shared by app, tests and server | Yes, keep the pattern |
| IndexedDB evaluation cache | Confirmed, with defects | reuse on one device | Yes, new key and eviction |
| Node analysis server | Prototype | LAN use, SQLite position cache | Yes, as the base of the verifier |
| Shared cloud analysis memory | Missing | | |
| Prebuilt evaluated positions | Missing | only opening names and book hashes exist | |
| Machine-learned classifier | Missing | no model or training code found | |
| Stockfish 19 loader (`SFN`, 6521–6547) | Prototype, dead code | loader defined, maker never called | Decide in Phase 3 |
| Cloud evaluation (`cloudEv`, 6576) | Dead code | defined, never called | Decide in Phase 3 |

---

## 4. Complete Chess-Analysis Data Flow

| # | Step | How it works today | Where |
|---|---|---|---|
| 1 | PGN import | Paste, file, or fetch by username from the public Chess.com and Lichess APIs | `imBusca` 8448–8527 |
| 2 | PGN parsing | `pgnSplit` separates games; `loadGame` calls `load_pgn` in sloppy mode; if that fails a manual token reader plays moves until the first illegal one and marks the game as cut (`_cut`) | 8430, 8531 |
| 3 | Legality | chess.js 0.10.3 validates every move | `chess.min.js` |
| 4 | SAN to internal form | `history({verbose:true})` gives from, to, piece, captured, promotion. UCI strings are built by joining those fields | `startAnalysis` 8703, `clsFeats` 8844 |
| 5 | Positions | The game is replayed from the start position (or the FEN tag) | 8703 |
| 6 | FEN | One full FEN per ply in memory (`AN.data.fens`), including halfmove and fullmove counters. FENs are not stored with the saved game, they are rebuilt from the PGN | 8703 |
| 7 | Stockfish loading | Desktop: three file parts fetched and joined, stored in Cache Storage, handed to the worker. Mobile: one 7.3 MB file | `SF18` 6531, `makers` 6547 |
| 8 | WASM start | Each worker compiles and starts its own instance. `bootWorker` waits for `uciok` | 6549 |
| 9 | Networks | **Embedded** in the WASM binary. Full: `nn-c288c895ea92` and `nn-37f18f62d772`. Lite: `nn-9067e33176e8`. No separate download | read from the engine's own output |
| 10 | UCI commands | `setoption`, `ucinewgame`, `position fen`, `go nodes N [searchmoves …]`, `stop` | `bcMakeEngine` 6555–6565 |
| 11 | Requests to workers | A shared list of positions; each free engine takes the next one | `evalBounded` 8597 |
| 12 | Results from workers | `postMessage` text lines parsed for `depth`, `score`, `nodes`, `pv` and `bestmove`. Lines with `lowerbound` or `upperbound` are ignored | 6555–6565 |
| 13 | Internal value | `{cp}` or `{m}`, always converted to White's point of view (`toW`) | 8547 |
| 14 | Principal variations | Kept as UCI arrays in `lines[].pv` | 8547, 8597 |
| 15 | Value of the played move | The evaluation of the **next** position. If the move is the engine's choice, the better of "before" and "after" is used, so the loss is zero | `classifyCore` 8770 |
| 16 | Best move | `bestmove` from the deepest search of that position | 8547 |
| 17 | Expected-points loss | `max(0, PE(before) − PE(after))`, with the project's own curve | `calculateExpectedPoints` 8744 |
| 18 | Accuracy | Power mean (exponent 0.7) of win-percentage losses, then an exponential curve (k = 0.105). Book moves are excluded | `accGame` 8769 |
| 19 | Categories | Ordered rules, section 7 | `classifyCore` 8770 |
| 20 | Summary | Counts per class, accuracy, graph, key moments, coach text | `anSummary` 8901, `anShow` 8921 |
| 21 | Persistence | Evaluations: IndexedDB. Games: 60 full + 500 compact in `S`, in localStorage and synchronised to Firestore `saves/{uid}`. X-ray classes: localStorage | 8544, 8889, 8723 |
| 22 | Retrieval of analysed positions | Memory map, then IndexedDB, exact text key | 8544, 8597 |

**Result to note.** A second path produces classes without this pipeline. The post-game panel (`verdictRun` 12552, `gxCount` 13572) classifies positions searched to depth 9 (mobile) or 11 (desktop) with one engine. Up to five candidate sacrifices are rechecked at depth 12 or 14. Those labels, Brilliant included, are visible **before** any deep verification and may differ from the full review of the same game.

---

## 5. Stockfish and WASM Audit

### 5.1 Configuration

| Question | Desktop | Mobile and APK | Evidence |
|---|---|---|---|
| Engine | Stockfish 18 | Stockfish 18 Lite | ran, `id name` line |
| Package | `stockfish@18.0.8`, single-thread build | same family, lite single-thread | read, `engine/` |
| Binary | 112,992,459 bytes in 3 parts | 7,295,411 bytes | ran `ls` |
| Threads | 1 per worker | 1 per worker | ran |
| Workers for a review | up to 4, from 60% of the reported cores | 1 to 3; low-memory devices drop to 1 | `nEngA` 6572 |
| Hash per worker | 32 MB | 16 MB | ran, `setoption` log |
| MultiPV | 1. Alternatives come from extra `searchmoves` searches | 1 | ran |
| WDL | `UCI_ShowWDL` is switched on but the output is never read | same | read |
| Limits | nodes, not depth or time | nodes | ran |
| Median depth reached | 18 | 17–18 | measured |

A multithreaded build needs cross-origin isolation headers. The site does not send them and GitHub Pages offers no setting for them ([community request](https://github.com/orgs/community/discussions/13309)). Several single-thread engines on different positions is the right design for reviewing a whole game, because each position is independent work.

### 5.2 Node budgets actually sent to the engine

| Stage | Desktop, intended and measured | Mobile, intended (`EVBUD.sf18lite`) | Mobile, **measured** |
|---|---:|---:|---:|
| Fast | 150,000 | 100,000 | **72,000** |
| Deep | 350,000 | 250,000 | **360,000** |
| Critical | 1,200,000 | 800,000 | **1,080,000** |
| Alternatives | 250,000 | 150,000 | **360,000** |
| Already decided positions | 40,000 | 40,000 | 40,000 |

**Finding 5-A.** The mobile budget table is never used.

- **Evidence:** `aTimes` (8540) returns 72,000 and 360,000 for the lite engine. `evalBounded` (8598) only applies `EVBUD` when the deep budget equals the default, so the condition is false. Confirmed in the recorded `go nodes` commands.
- **Status:** Broken. **Severity:** Medium. For the search counts recorded in the three test games, a phone spends 34%, 39% and 45% more nodes than planned.
- **Action:** Phase 3. Pick one source of truth for budgets, then measure quality before lowering anything.

### 5.3 Life cycle and robustness

| Topic | Finding | Status |
|---|---|---|
| Waiting for `bestmove` | Correct. A new search starts only when the previous one has reported `bestmove` | Confirmed |
| `isready` | Never sent. Stockfish's documentation says to wait for `readyok` after start and after `ucinewgame` | Partially implemented, Low |
| Cancelling | Sends `stop`, waits for `bestmove`, with a 5 s limit | Confirmed |
| Stuck worker | 60 s guard, then the worker is disposed and rebuilt, at most twice | Confirmed |
| Interference between analyses | Prevented by a generation number per engine and a token per analysis | Confirmed by reading |
| Recreated between moves | No. Workers live through the whole game | Confirmed, measured |
| Memory release | Workers above need are removed by `apoolTrim`; on mobile the pool pauses when the page is hidden | Confirmed by reading, memory not measured |
| Memory use | About 250 MB per full engine and 40 MB per lite engine | Earlier project doc and initial memory size, not measured here |
| Reuse of the transposition table | **None.** `ucinewgame` runs before every search and clears it | Confirmed, measured: 197 searches, 197 `ucinewgame` |

**Finding 5-B: the hash is cleared 197 times in one game.** The reason is legitimate: results become independent of the order of work, so the cache is reproducible. The cost is that neighbouring positions share nothing and the critical pass restarts from zero on a position searched seconds earlier.

- **Status:** Confirmed. **Severity:** Medium. **Action:** Phase 6 experiment. Keep the table between the fast, deep and critical passes **of the same position**, on the same worker. This keeps order independence between positions. Measure time and agreement before adopting it.

**What a new engine instance loses:** the transposition table, history and move-ordering statistics. The compiled module is also rebuilt per worker. No analysis result is lost, because results live outside the worker.

**Do the limits reduce strength?** Yes, moderately and knowingly. At 350,000 nodes the engine is far above human level, but deep sacrifices and quiet defensive resources can be misjudged. That is why the critical pass exists. More nodes per second does not mean better analysis; only an accuracy test against a deeper reference shows that.

### 5.4 Server capability

By default every analysis runs alone in the user's browser. The optional Node server handles a queue, but its default is one engine and one job at a time (`server/lib/config.js`), and it is meant for one Wi-Fi network. It is a prototype of server analysis, not a multi-user service.

### 5.5 Startup and waste

| Finding | Status | Severity | Action |
|---|---|---|---|
| A fully cached game still starts two engines on desktop before noticing there is nothing to compute (2.0 to 4.8 s) | Confirmed, measured | Medium | Phase 3: check the cache first, start engines on the first miss |
| `pool(n)` ignores its argument and always returns one engine | Confirmed | Low | Phase 3 |
| Comments at 8526–8536 describe an older plan (MultiPV 2, 300k nodes) | Confirmed | Low | Phase 3 |
| `SFN` and `cloudEv` are unreachable | Confirmed | Low | Phase 3: remove or document |

---

## 6. Existing Cache and Reuse Mechanisms

### 6.1 Inventory

| Layer | Key | Limit and expiry | Shared? |
|---|---|---|---|
| Evaluation memory `EVC` | same text as IndexedDB | 8,000 entries | No |
| IndexedDB `bc-evc`, store `e` (8544) | `bc-eval-v5` + engine kind + version + `nodes N` + line type + **full FEN** | above 20,000 entries the whole store is cleared; no age limit | No |
| Interactive evaluation `BC_QCACHE` (6565) | FEN | 256 entries, memory only | No |
| Engine files, Cache Storage `bc-eng-sf18-1` | file | until the name changes | No |
| Service worker `bc-v21` (`sw.js`) | URL | replaced per version; engine files excluded | No |
| Masters book `bc_mbook` | position | localStorage | No |
| X-ray classes `XC` | game id, checked against engine and classifier version | localStorage | No |
| Server SQLite `poscache` | FEN without counters + engine + networks + budget + threads and hash + classifier version | 500,000 entries, oldest 10% trimmed | Yes, for users of that server only |
| Server SQLite `results` | hash of game, budgets, engine, classifier version | | Same |

The historical key format `sf18|nodes|FEN` no longer exists. The current prefix is `bc-eval-v5`. The cache name `bc-eng-sf18-1` does exist.

### 6.2 Defects

| ID | Finding | Evidence | Status | Severity | Action |
|---|---|---|---|---|---|
| 6-A | **Transpositions miss.** The key contains the halfmove and fullmove counters, so the same position reached one move later is computed again | `evalBounded` 8601 | Confirmed | High | New canonical key, section 18 |
| 6-B | **The store erases itself.** At 20,000 entries `clear()` deletes everything. A long game writes about 200 entries, so this comes after roughly 100 games | 8544, measured search counts | Confirmed | High | Evict the oldest and least useful entries |
| 6-C | The lite engine's key has no engine version (`native`) | 8601 | Confirmed | Medium | Put a build identifier in the key |
| 6-D | Old-format entries (`v4`, `bc-eco-*`) stay until the next full clear | 8544, 8552 | Confirmed | Low | Version check on opening |
| 6-E | **Server key collision.** The server still expects the `v4` key layout. The `v5` keys for "2nd option" and "3rd option" collapse onto the main line's key, so in server mode the alternatives are never computed. Great and Tricky then cannot appear | `server/lib/jobs.js` `evdb`; key function executed in isolation: both keys were equal. Not reproduced end to end | Broken | High in server mode, none in production | Phase 3, with a test. `server/test/cache.test.js` does not cover it |
| 6-F | Browser and server use different budgets (150k/350k/1.2M against 100k/1M) | 8584, `server/lib` | Confirmed | Medium | Same record format, quality recorded explicitly |

### 6.3 What works

Re-opening an analysed game is fast: 2.0 s, 3.1 s and 4.8 s for the three test games, against 16.4 s, 35.1 s and 60.1 s cold. Most of the remaining time is the unnecessary engine start (section 5.5).

### 6.4 Shared memory

There is none in production. The server address is empty by default. Firestore holds accounts, saved progress, chat and social data; its rules contain no collection for analyses.

---

## 7. Current Move-Classification Architecture

Classifier version 9 (`CLS_VERSION`, 8759). The rules live in `classifyCore` (8770). The features (sacrifice, recapture, threat) come from `clsFeats` and are computed only when a rule asks for them.

### 7.1 Expected points

`PE = 1 / (1 + e^(−0.00368208 · ratingFactor · timeFactor · cp))`

- 0.00368208 is Lichess's published win-percentage constant.
- `ratingFactor` goes from 0.6 (rating 600 or less) to 1.0 (2400) and is capped at 1.1. It was chosen by the project and is not fitted to data.
- `timeFactor`: bullet 0.85, blitz 0.93, rapid 1, classical 1.05, daily 1.08. Also chosen by hand.
- Mate for the player is 1, mate against is 0.

### 7.2 Order of the rules

| Order | Class | Condition, simplified |
|---:|---|---|
| 1 | Book | Position in the opening base, not mate, loss ≤ 0.05, and the previous move was not an error |
| 2 | Brilliant | Section 8 |
| 3 | Great | Best move; second option at least 0.15 worse; not already winning; second option below 0.9; position after ≥ 0.30; not a recapture; more than one legal move; a free capture needs a gap of 0.25 |
| 4 | Loss band | Best (engine's choice or zero loss), Excellent ≤ 0.02, Good ≤ 0.05, Inaccuracy ≤ 0.10, Mistake ≤ 0.20, Blunder above |
| 5 | Miss | Replaces Inaccuracy, Mistake or Blunder when the opponent has just lost more than 0.10 and at least half of that gain is given back |
| 6 | Mate allowed | A move that allows a forced mate becomes Blunder, or Mistake in a position already lost |
| 7 | Tricky | Replaces Good or Inaccuracy when the move creates a threat and the opponent has few good answers |

### 7.3 Are the five concerns separated?

| Concern | Separated today? | Detail |
|---|---|---|
| Engine evaluation | Yes | `evs[]` |
| Move quality | Yes | `loss`, `det[]` |
| Special tactical detection | Partly | Features are separate, but the decision is mixed into the same `if` chain as the bands |
| Final selection | No | The first matching rule wins. Discarded candidates and reasons are not kept |
| Display | No | The class is the badge. No "show" flag exists |

### 7.4 Can a special category hide an error?

| Case | Possible? | Detail |
|---|---|---|
| Brilliant over an error | No | It requires a loss of 0.04 at most |
| Great over an error | No | It requires zero loss |
| Book over an Inaccuracy | No, only over Good or better | Loss ≤ 0.05 |
| Tricky over an Inaccuracy | Yes, by design | Matches the public definition |
| Miss over a Blunder | Yes | Chess.com does this too, but the two disagree about **when**, see 13.3 |

### 7.5 Agreement with Chess.com

Three games that Chess.com had already reviewed were analysed by Brutal Chess with the desktop engine. They were blitz, bullet and a game against a computer, at low ratings.

| Game | Plies | Same class | One band away | Accuracy, Brutal | Accuracy, Chess.com |
|---|---:|---:|---:|---|---|
| A | 79 | 47 | 23 | 70.4 / 64.1 | 71.0 / 67.1 |
| B | 49 | 34 | 13 | 83.9 / 77.8 | 87.2 / 80.6 |
| C | 54 | 31 | 14 | 69.6 / 65.0 | 69.9 / 66.7 |
| **All** | **182** | **112 (62%)** | **50 (27%)** | | |

Agreement with Chess.com is a comparison, not proof of being right. Changing the rating curve from 1000 to 2850 moved the total by only a few moves per game, so tuning the curve is not where the gain is.

---

## 8. Brilliant Detector Investigation

### 8.1 Current rule (all conditions must hold)

1. Not a recapture, not mate, not a king move.
2. Best move, or a loss within 0.02 (strong players) to 0.04 (beginners).
3. Position after the move ≥ 0.40.
4. **Not already winning:** before the move, expected points below 0.80 and Lichess win chance below 80%. The only exception is a position whose single good option is a mate.
5. **Material given ≥ 3 points** (`f.sac`).
6. **Not an only move:** the second option may not be 0.20 or more worse.
7. The sacrifice still stands after the opponent's best reply (`sacKeep`).
8. A confidence score of at least 0.35.

### 8.2 How sacrifices are detected

| Function | What it does | Limits |
|---|---|---|
| `seeSq` | Exchange sequence on one square, using legal moves. It therefore sees protected pieces, recaptures and absolute pins | Always captures with the cheapest piece. Does not see relative pins, overloaded defenders or intermediate moves |
| `sacInfo` | Net material the opponent wins on the worst square among pieces worth ≥ 3, minus what was just captured, minus what can be won back at once | One capture and one reply |
| `leftHang` | A piece that was already attacked, could have moved to safety and was left there | |
| `pvSac` | Material balance along the engine line | The loop bound makes it look only at the first reply, although it builds six plies |
| `sacKeep` | After the best reply, is the piece still offered, or is the material not recovered by the next move? | Looks at one reply and one move |

### 8.3 Answers to the points in the brief

| Question | Answer |
|---|---|
| Protected pieces, legality of the capture, absolute pins | Handled |
| Overloaded defender, relative pin | Not handled |
| Opponent's strongest response | Yes, one reply deep, from the engine |
| Immediate recovery of material | Yes. Recovery two or more moves later: no |
| Forced moves | Only-move veto of 0.20 for Brilliant, legal-move count for Great. No "Forced" class |
| Player already winning | Yes, but judged by the **best** option, so the brilliancy itself makes the position count as "already winning" |
| Rating adjustment | Only in the tolerated loss and the curve |
| Forcing sequence | Not examined |

### 8.4 Measured result on the project's own benchmark

Data: `tests/analysis/bench/games.json` and `evals.json`, 15 labelled brilliancies and 118 negatives, most of them easy. The stored evaluations were used, so only the rules are being measured.

| Rule set | True positives | False positives | Missed | Recall |
|---|---:|---:|---:|---:|
| **Version 9, today** | 2 | 0 | 13 | **0.13** |
| Version 8 | 2 | 0 | 13 | 0.13 |
| Document `tests/analysis/BENCH.md` (version 5, 16 Dec) | | | | 0.73 claimed |
| What-if 1: no only-move veto | 8 | 0 | 7 | 0.53 |
| What-if 2: "already winning" judged by the **second** option, no only-move veto | 9 | 0 | 6 | 0.60 |
| What-if 3: the same, material from 2 points | 11 | 0 | 4 | 0.73 |

The what-ifs were run on a temporary copy outside the repository. They also gave **zero** Brilliants on the 182 plies of games A, B and C, where Chess.com also gives none. This is encouraging but far too small to approve a rule.

`notes/Pedidos.md` (lines 351–352, 18 December) records both restrictions: no Brilliant in a position already won (win chance of 80% or more), and Brilliant only for a piece (3 points or more), never for an only or forced move. The notes do not say whether the exact numbers came from the owner or from the implementation. **These are product decisions, so the owner should confirm them in Phase 2.**

**Finding 8-A.** `BENCH.md` no longer describes the code. **Status:** Confirmed. **Severity:** High, because decisions rely on it. **Action:** Phase 2, regenerate it on every change of the classifier.

---

## 9. False-Positive and False-Negative Analysis

### 9.1 The known pattern: a pawn attacks a bishop, another pawn protects the square

Synthetic position, built for this audit. **It is not the historical position**, which cannot be reconstructed without its PGN or FEN.

`r2qkb1r/ppp1pppp/2n2n2/3p3b/3P4/4PN1P/PPP2PP1/RNBQKB1R w KQkq - 0 1`, White plays **g4**.

- The pawn on g4 attacks the bishop on h5. Black can play ...Bxg4 or ...Nxg4.
- The pawn on h3 recaptures: Black gives 3 points for 1.
- A naive detector sees "White left a pawn where it can be taken" or "a piece is attacked" and reports an offer.
- **Result with today's code:** `sacInfo` = 0, sacrifice = 0. The move is **not** Brilliant. This pattern is handled in version 9. Whether an older version failed here could not be tested, because the clone does not contain the history.

### 9.2 A false positive that exists today

`6rk/pp3p1p/2q5/3N4/6Q1/8/PP3PPP/6K1 w`, White plays **Qxg8+**. After ...Kxg8, Ne7+ forks the king and the queen on c6, and White wins the queen back.

- **Result with today's code:** sacrifice = 4, `sacKeep` = 1, class **Brilliant**, confidence 0.78.
- **Method:** the real rule functions were called with an invented evaluation of +3.00 to stay under the "already winning" limit. This proves the logic flaw. It does not prove how often it happens in real games.
- **Cause:** recovery is checked only on the next move, and the fork wins the queen one move later.

### 9.3 Catalogue

| Causes of false positives | Present today? | | Causes of false negatives | Present today? |
|---|---|---|---|---|
| Material recovered after two or more moves | **Yes** (9.2) | | Exchange sacrifice: net value 2, below the threshold of 3 | **Yes**, e.g. ...Rxc3 in the Dragon |
| Overloaded defender or relative pin makes the offer illusory | **Yes**, by reading | | Bishop or knight for one pawn (Greek gift, Bxh7+): net value 2 | **Yes** |
| Labels from shallow search in the post-game panel | **Yes** | | The brilliancy is the only good move | **Yes**, veto |
| Protected piece mistaken for an offer | No | | The winning move makes the position "already winning" | **Yes** |
| Simple recapture | No | | Compensation that is positional and long term | **Yes**, partly |
| Reply to check mistaken for a sacrifice | Mostly handled | | Pawn sacrifices | **Yes**, never counted |
| Missing evaluation treated as 0.00 | **Yes** for ordinary classes | | King moves | Excluded by rule |
| Engine too shallow to see the refutation | Possible, frequency unknown | | Engine too shallow to see the point | Possible, frequency unknown |

### 9.4 Kinds of sacrifice

| Kind | Working definition for Brutal Chess | Today |
|---|---|---|
| Genuine | In the opponent's best line the material is still missing when the position becomes quiet | Approximated |
| Temporary | Material returns before the position is quiet | Only if it returns at once |
| Exchange | Rook for a minor piece, still down 2 points when quiet | Missed |
| Positional | Material down when quiet, evaluation holds, no forced win | Missed below 3 points |
| Offer with immediate recapture, forced exchange | Exchange value on the square is about zero | Handled |
| Protected piece attacked | The opponent loses material by capturing | Handled |
| Free piece | The opponent gains and the evaluation falls | Handled by the loss limit |
| Tactical combination | The line wins material or mates | Mixed with genuine |
| Speculative | The evaluation falls, but the refutation is hard to find | Candidate for Tricky, not Brilliant |
| False | The offer cannot be accepted, or acceptance changes nothing | Partly handled |

---

## 10. Neutral Classification and UI Behavior

| Question | Answer | Evidence |
|---|---|---|
| Is there a fallback category? | Yes. `clsLoss` always returns one of six classes | 8762–8764 |
| Does a missing classification become Good? | Yes, when saved classes are restored: `CL[…] \|\| 'good'` | 8723 |
| What happens when an evaluation is missing? | `povE` treats it as an equal position (0 centipawns). If both sides of the move are missing, the loss is zero and the move is **"Best"**. Confirmed by calling the function | 8747, 8770 |
| Is every evaluation turned into a badge? | Yes, on the board and in the move list | 8922–8931 |
| Is there a neutral or "not enough evidence" result? | No | |
| Are labels produced before deep verification? | Yes, in the post-game panel | 12552, 13572 |
| Is confidence known? | Only for Brilliant, and it is not shown | `det[].cf` |

**Finding 10-A: every move gets a badge.** **Status:** Confirmed. **Severity:** High for trust. **Action:** Phase 7. Keep the internal quality of every move, and add a separate decision about showing it.

**How Chess.com handles this (observed):** the summary counts every move, so all moves have an internal class. The move list, however, only shows icons on the last book move, the errors and the special moves. In game A that was 15 to 17 icons for 79 moves. The badge for an ordinary move appears on the board only when the user steps onto it.

---

## 11. Chess.com Public Documentation Findings

Accessed on 24 December 2026. The support pages show only "Updated over a week ago". The terms page shows 2 December 2026.

### 11.1 Thresholds, verified against the live page

| Class | Expected points lost, published | Brutal Chess |
|---|---|---|
| Best | 0.00 | Engine's choice **or** zero loss |
| Excellent | 0.00–0.02 | ≤ 0.02 |
| Good | 0.02–0.05 | ≤ 0.05 |
| Inaccuracy | 0.05–0.10 | ≤ 0.10 |
| Mistake | 0.10–0.20 | ≤ 0.20 |
| Blunder | 0.20–1.00 | > 0.20 |

### 11.2 Special classes

| Class | What is published | What is not published |
|---|---|---|
| Brilliant | A good piece sacrifice that is best or nearly best. The position after it must not be bad, and the player must not already be completely winning without it. More generous for newer players | Definition of sacrifice, "nearly best", "completely winning", rating effect |
| Great | Critical to the result: turns a loss into equality, equality into a win, or is the only good move. More generous for newer players | Size of the gap |
| Tricky | A Good or Inaccuracy move that is a sacrifice or tactical threat most players of that rating would not play, while the best move is not the same kind of threat. Retreats and simple recaptures are excluded | How "most players would not play" is estimated |
| Miss | Failing to use the opponent's mistake, losing the chance of a **winning** position | Limits per rating |

### 11.3 Other published facts

- Expected points depend on the engine evaluation and the player's rating. The formula is not published, so it can only be approximated.
- Labels may differ between the quick post-game analysis and the full review, and between devices and engine strengths.
- Self Analysis is free exploration. Cloud analysis on Chess.com servers belongs to a paid plan. Re-opening an existing review does not count against the free limit.

**Can Brutal Chess reproduce Chess.com's classifier exactly? No.** The bands can be reproduced. The curve, the special rules and the accuracy formula are proprietary. Brutal Chess should publish its own definitions.

---

## 12. Chrome Browser Investigation

| Item | Result |
|---|---|
| Integration | Claude in Chrome extension, connected to the owner's browser. **It worked** |
| Session | Already signed in, free account. No password, cookie or token was requested, read or stored |
| New reviews started | **None.** Only reviews that already existed were opened |
| Settings, profile, purchases | Not touched. In the game archive only the compact/expanded list view was toggled |
| Screens inspected | Archive, Game Review summary, coach panel with class and evaluation, move list, graph, key-moment navigation, phases, Self Analysis with engine lines |
| Screens not inspected | Retry flow in detail, cloud analysis, settings that would change the account, opening explorer |

**Self Analysis and Game Review compared**

| | Game Review | Self Analysis |
|---|---|---|
| Purpose | Guided walk through the important moments | Free exploration |
| Classes | Every move has one; few are listed with icons | One line of feedback for the move just played |
| Engine information | Evaluation in the coach balloon | "Stockfish 19 Lite", depth 15, three lines |
| Navigation | "Next" jumps between key moments | Move by move |
| Extras | Accuracy, phases, estimated game rating, coach | Openings, clock time per move |

Opening an existing review ran a progress bar in the page and the accuracies changed slightly (70.9/67 to 71.0/67.1). This is consistent with part of the work being redone on the client. The cause is not documented.

---

## 13. Observed Game Review Examples

Private games are identified by letter only. No player names, links or full game scores are stored in this repository.

### 13.1 Coverage of the requested kinds

| Kind | Seen? | Example |
|---|---|---|
| Brilliant | **No** | None in the three reviews. An earlier project note (`notes/Chesscom-Referencia.md`) records Nxb5, Rxd7 and Qb8+ in Morphy's Opera Game as Brilliant at +6.41, +9.84 and mate in 1 |
| Great | Yes | A: capture of a rook after a blunder. B: 16.Bxg5. C: 14.Qb5+ |
| Tricky | **No** | None in the three reviews |
| Best, Excellent, Good, Inaccuracy, Mistake, Blunder | Yes | All three games |
| Miss | Yes | B: 11.Bxc3. C: 8, 9, 11 and 13 for White |
| Forced | Not in these reviews | "Forced" exists in the interface, per the earlier project note |
| False sacrifice | Yes | Offers that lose material are shown as Blunder or Mistake |
| Sacrifice with compensation | Only in the earlier note | Opera Game |

### 13.2 Selected observations

| Ref. | Move | Chess.com | Brutal Chess | Why it is useful | What cannot be inferred |
|---|---|---|---|---|---|
| B-1 | 16.Bxg5, takes a queen after a blunder | Great | Best (already winning before the move) | Chess.com calls the obvious punishment Great at low ratings | Whether rating or gap caused it |
| B-2 | 10...Bxc3 | Blunder | Mistake (loss 0.168) | Chess.com's curve is steeper here | The curve |
| C-1 | 14.Qb5+ | Great | Best (gap 0.07) | A small gap was enough for Great | The rule |
| C-2 | 11.Bd3, 13.Qe2+ | Miss | Inaccuracy, Mistake | The chance missed was a winning one | The exact limit |
| C-3 | 18...Rh6, 23...Nc8, 24.Qb3, position about +7 | Excellent, Best, Best | Inaccuracy ×3 | In lost or won positions Brutal Chess punishes large centipawn swings that no longer matter | |
| C-4 | 19...Bxh6, same position | Mistake | Best | The opposite case. The published bands do not explain it | The rule |
| A-1 | Move in a lost position, +9.40 to +9.44 | Mistake | Best | Same as C-4 | The rule |

### 13.3 Repeated patterns

1. **Miss is assigned to a different side.** Chess.com says Miss when the player throws away a *winning* chance, and Blunder when the player falls from a level position. Brutal Chess only asks whether the opponent had just made an error.
2. **Zero-loss moves.** Brutal Chess says Best for any move with zero loss. Chess.com often says Excellent when the move was not the engine's first choice.
3. **Decided positions** give the largest disagreements, in both directions.

---

## 14. Stockfish Technical Research

| Concept | Essence | Relevance to Brutal Chess |
|---|---|---|
| Alpha-beta and Principal Variation Search | Skip branches that cannot change the result; test later moves with a narrow window first | Inside the engine. Do not modify |
| Iterative deepening, move ordering | Depth 1, 2, 3 …; each pass orders the next | Explains why a warm table speeds up a second pass on the same position |
| Quiescence search | Continue captures until the position is quiet | The same idea is missing in the sacrifice detector |
| Selective search | Reduce unlikely moves | "Depth 18" is not a uniform guarantee and is not comparable between engines |
| Transposition table, Zobrist key | Remembers positions by a 64-bit number built from pieces, side, castling and en passant. It stores whether a score is exact or only a bound | Same principle as a shared store. The halfmove clock and repetition are **not** in the key |
| MultiPV | Several lines at once, at a cost in strength | Supports the current design of separate `searchmoves` searches |
| Nodes | Reproducible with one thread and a clean table | Right unit for budgets and for comparing cached results |
| NNUE | A small neural network updated incrementally and quantised for the CPU | Embedded in the binary. The network and the engine version go together |
| WDL | Win, draw and loss estimate calibrated on **engine self-play** at long time control | Not a human win chance. Useful as one input, not as a replacement for expected points |
| 100 centipawns | Defined as a 50% win chance in engine self-play | The scale changes between versions, so cached scores must carry the engine version |
| UCI life cycle | `uci` → `uciok`, `isready` → `readyok`, `ucinewgame` clears the table, `go` → `bestmove` | The `isready` gap in 5.3 |
| Fishtest | A change to the engine is accepted only after thousands of games | Small local tests cannot justify changing the search |

### 14.1 Two different learning problems

| | A. Stockfish NNUE training | B. Brutal Chess classifier training |
|---|---|---|
| Question answered | How good is this position? | What does this move mean to a human? |
| Input | Board, billions of positions | Evidence already computed for a move: loss, gap, material curve, forcing, rating |
| Data | The official recipe uses datasets above 800 GB | Thousands of labelled moves |
| Hardware | At least 16 GB of memory; 8 GB of video memory is described as tight | An ordinary computer, minutes |
| Validation | Tens of thousands of games on Fishtest | A held-out set of games |
| Risk | A weaker or incompatible engine | A wrong label that can be reverted |
| Needed for Brilliant detection? | **No evidence that it is** | **Yes, as a second step after clear rules** |

---

## 15. Proposed Knowledge Engine Requirements

Everything from here to section 26 is a **proposal**. None of it exists today unless stated.

The **Brutal Chess Knowledge Engine** is a store of analysed positions plus the rules that decide when a stored result may be trusted. It is not a new chess engine.

| ID | Requirement | Why |
|---|---|---|
| K1 | One record format for the device, the prebuilt pack and the server | Avoids three incompatible caches |
| K2 | Every record says how it was produced: engine build, network, nodes, lines, date, origin | Section 18.3 |
| K3 | A lookup answers *usable*, *hint only* or *miss*, never just "found" | A shallow result must not look like a solved position |
| K4 | Raw engine facts and human labels live in different tables | Prevents the system from learning from its own guesses |
| K5 | Results from users' browsers are untrusted until verified | Anyone can send false data |
| K6 | The app works fully without the network and without the shared store | It is a static site today, and an APK |
| K7 | No personal data in position records | Section 22 |
| K8 | Classes are computed at display time from the evidence, and are not stored as facts | A classifier update must not require a new analysis |

---

## 16. Proposed Prebuilt Knowledge Base

A file with thousands of FENs is not knowledge. Each item needs a purpose, a source, a licence and a verified result.

| Pack | Content | Source | Licence | Size, estimated | Priority |
|---|---|---|---|---|---|
| Openings | Positions most often reached in the first 12–15 moves, already evaluated | Lichess evaluations and opening names; own Stockfish 18 run | CC0 | 20,000 positions × about 60 bytes packed ≈ 1–2 MB | 1 |
| Classifier test set | Labelled positive, negative and neutral moves | Section 20 | CC0 games and own labels | below 1 MB, repository only | 1 |
| Tactical patterns | Sacrifices, forks, overloads, false sacrifices | Lichess puzzles by theme, checked by engine | CC0 | Repository, not shipped to users | 2 |
| Endgames | Results of positions with few pieces | Syzygy-type tablebases through a service, not bundled | To be checked | none on the device | 3 |
| Strategic patterns | Positional sacrifices, fortresses | Manual selection | Own | small | 3 |

**What exists publicly (verified 24 Dec 2026)**

| Source | Content | Notes |
|---|---|---|
| [Lichess evaluations](https://database.lichess.org/) | 418,731,891 positions, CC0, with depth, thousands of nodes and lines | Made in users' browsers with several Stockfish versions. Good hint, **not** equal to our own runs |
| [Lichess puzzles](https://database.lichess.org/) | 6,217,718 puzzles with themes, CC0 | The app already uses a selection |
| [Fishnet evaluations](https://huggingface.co/datasets/Lichess/fishnet-evals) | About 34.5 billion rows, 415 GB, CC0 | Several versions, nodes not stated, publisher warns about older mate scores. Too large to use whole |
| Lichess masters API | Opening frequency | Used by the app today. It answered without a login on 24 Dec, but maintainers wrote this year that a token [will be required](https://github.com/lichess-org/lila/issues/19610). **Do not depend on it** |

**Distribution:** a versioned binary file on the same static host, loaded in the background after the first screen, stored in IndexedDB, with a checksum. It must never delay opening the app.

---

## 17. Shared and Local Memory Requirements

### 17.1 What goes where

| Data | Device | Server | Repository |
|---|---|---|---|
| Recent evaluations | Yes | | |
| Opening pack | Yes, copy | Yes | Build script and manifest |
| Verified positions | Small subset on demand | Yes | |
| Unverified submissions | | Quarantine table | |
| Classifier rules and weights | Yes | Yes, same file | Yes, versioned |
| Labelled dataset | | | Yes |
| Users' games | As today | As today, Firestore | **Never** |

### 17.2 Device store

- Key without move counters, quality fields in the value (section 18).
- Limit by size, with removal of the oldest and least used entries. Lower limit on phones.
- Expiry by engine build: another build becomes a hint and is removed first.
- Bulk reads: ask for all positions of the game in one transaction **before** starting any engine.
- Must tolerate the browser deleting everything. Safari and low-storage phones do that.

### 17.3 Shared store: options

| Option | Fits today's project? | Free quota (24 Dec 2026) | What the limit means | Assessment |
|---|---|---|---|---|
| **Cloudflare Worker + D1** (SQL) | The project already has a Worker for push notifications | [5 million rows read and 100,000 rows written per day, 5 GB](https://developers.cloudflare.com/d1/platform/pricing/). Since 1 September queries [fail when the limit is passed](https://developers.cloudflare.com/changelog/post/2026-09-01-d1-free-tier-limit-enforcement/) | At 60 new positions per game, at most about 1,600 games per day, fewer with extra indexes | **Recommended** |
| Cloudflare KV | Already used for push | [100,000 reads, 1,000 writes per day, 1 GB](https://developers.cloudflare.com/kv/platform/limits) | Writes run out after about 16 games | Only for read-only packs |
| Firestore | Already used | [50,000 reads, 20,000 writes per day, 1 GiB](https://firebase.google.com/docs/firestore/pricing.md.txt) | One document per position: about 330 new games per day, and it would compete with login, chat and saves | Not for this |
| Own Node server with SQLite | `server/` exists | Needs a machine that is always on | Full control and can verify with native Stockfish | Use as the **verifier** |
| GitHub repository | | | Not a database. History grows forever | No |

### 17.4 How users share safely

1. The device asks for all positions of the game in one request, sending only position hashes.
2. It analyses what is missing.
3. It submits results. They enter **quarantine**.
4. A result is promoted when an independent run agrees: the verifier with the same build and nodes, or two unrelated submissions with the same deterministic result.
5. Only promoted records are served to others.

Because the current engine is deterministic for a fixed build, node count and clean table, step 4 can compare for equality instead of "close enough". This is a strong reason to keep node budgets. The Opera Game was analysed twice from empty during this audit: all 34 positions gave identical scores, best moves and lines. Phase 4 should repeat this across different devices and browsers.

---

## 18. Position Identity and Transposition Requirements

### 18.1 What identifies a position

| Element | In the key? | Where otherwise |
|---|---|---|
| Piece placement | Yes | |
| Side to move | Yes | |
| Castling rights | Yes, only when king and rook still allow it | |
| En passant square | Yes, **only when a legal en passant capture exists** | Otherwise the same position gets two keys |
| Variant (standard, Chess960) | Yes | |
| Halfmove clock | No | Context check: do not reuse a result when the clock is high (suggested: 80 or more) |
| Fullmove number | No | Irrelevant |
| Repetition history | No | Context check: if the position has already occurred in this game, evaluate it again |
| Engine, network, nodes | No, they are quality fields | Same position, several results |

**Risk to state clearly.** Stockfish's evaluation takes the halfmove clock into account. Removing it from the key trades a very small difference for many more hits. Phase 4 must measure the difference before adoption.

### 18.2 Key

- Text key: the first four FEN fields, normalised as above. The server already uses this form.
- For storage: a 128-bit hash of the text. With 100 million positions, an accidental 64-bit collision has a probability of about 0.03%; with 128 bits it can be ignored. Keep the text in the server record as a check.

### 18.3 Can a stored result be used?

| Comparison | Use | Otherwise |
|---|---|---|
| Same engine build and network, nodes ≥ needed, lines ≥ needed | **Usable** | |
| Same build, fewer nodes | Hint: show it at once, order the work, verify later | |
| Other build or network | Hint only. Centipawn scales differ | |
| Depth reported but nodes unknown | Hint only | Depth is not comparable between builds |
| Bound score instead of exact | Never stored | |
| Mate score | Usable if the line is complete and legal | Hint |
| Expected-points or classifier version | Irrelevant to the engine record | Recalculated |

### 18.4 What to store per position

`key, variant, engineBuild, network, nodes, depth, hashMB, lines[{score, pv(≤10 moves)}], bestMove, secondGap, origin(prebuilt|verifier|device), status(quarantine|verified|disputed), confirmations, createdAt, recordVersion`

Estimated 200–350 bytes per position.

---

## 19. Proposed Classification Intelligence

### 19.1 Four separate stages

```mermaid
flowchart LR
  A["1 Evidence<br/>facts only"] --> B["2 Quality<br/>expected-points band<br/>+ confidence"]
  A --> C["3 Special candidates<br/>each with reasons<br/>for and against"]
  B --> D["4 Decision<br/>class or none"]
  C --> D
  D --> E["Display policy<br/>badge, icon or nothing"]
  D -- "not enough evidence" --> F["Deeper search<br/>on this position only"]
  F --> A
```

**Evidence record per move:** evaluations before and after; loss; second and third option gaps; legal-move count; in check or not; recapture or not; **material curve along the engine's line until it is quiet**; recovery ply; pieces offered and whether accepting is really bad; forcing share of the line (checks, captures, single replies); opening theory; rating; nodes and stability of the evaluation between passes; similar verified examples.

### 19.2 Definitions to be approved

| Class | Proposed definition | Measurable criteria (initial values, to be fitted in Phase 7) | When in doubt |
|---|---|---|---|
| Brilliant | A real sacrifice that works and that the player did not need in order to be winning | Material still missing by ≥ 2 at the first quiet point of the best line, or accepting leads to mate or decisive loss; loss ≤ 0.02–0.04; after ≥ 0.40; the **second** option was not already winning; not a recapture | Search deeper, otherwise Best or Great |
| Great | The one move that keeps or changes the result | Gap ≥ 0.15 to the second option and a change of result zone (losing, level, winning); not an obvious recapture | Best |
| Tricky | Not the best, but sets a real problem | Loss 0.02–0.10; most natural replies fail; the best move does not set the same problem | Good or Inaccuracy |
| Miss | A **winning** chance offered by the previous move is not taken | Previous move by the opponent raised the player to a winning zone; the player leaves that zone without falling into a losing one | Band |
| Book | Known theory | In the base, loss ≤ 0.05 | Band |
| Forced | Only one legal move, or all others lose at once | Legal moves = 1 | No badge |
| Best … Blunder | Expected-points bands | As published | Band, with confidence |
| **None** | Normal move | Everything else | No badge |

### 19.3 The six answers the classifier must be able to give

| Answer | How |
|---|---|
| Genuinely Brilliant | Candidate accepted, high confidence |
| Great but not Brilliant | Great accepted, Brilliant rejected with a stored reason |
| Tricky | Own detector |
| Good but not special | Band Best or Excellent, no candidate |
| Normal, no badge | Display policy |
| Insufficient search | Confidence below the limit and budget exhausted. Quality is shown as provisional or not at all |

### 19.4 Display policy, suggested

Show icons for special classes, Mistake, Blunder, Miss and the last book move. Show Inaccuracy in the list only on request. Show Best, Excellent and Good only on the board when the user is on that move. This is a product decision for the owner.

---

## 20. Training and Dataset Requirements

### 20.1 Rules, learning or both?

**Hybrid, in this order.** Rules define what a class *means* and reject impossible cases. A small model (logistic regression or a small tree ensemble) can later combine the evidence into a calibrated confidence for cases the rules leave open. The model must never create a Brilliant that violates the definition.

Published reference: [Zaidi and Guerzhoy (2024)](https://arxiv.org/html/2406.11895v1) predicted whether Lichess users would call a move brilliant, with 79% balanced accuracy from 820 "brilliant" moves in 8,574 games. A single win-chance feature gave 61%. A move that looked worse to a weaker, human-like engine was more often called brilliant. Two lessons: labels by the crowd are noisy, and difficulty for a human is a signal that Brutal Chess does not have today.

### 20.2 Examples needed

| Kind | Purpose | Starting goal |
|---|---|---|
| Positive | Genuine sacrifices of each kind, all phases, all ratings | 300 Brilliant, 300 Great, 200 Tricky, 200 Miss |
| Negative | Looks like the class but is not: temporary sacrifices, recaptures, protected pieces, already won, forced, unsound | 3 for each positive, most of them **hard** |
| Neutral | Ordinary moves from ordinary games | 5,000 or more |

Neutral examples matter because ordinary moves are the great majority. A detector with 1% false alarms creates about one false Brilliant in every game of 80 plies, which is more than the true ones.

### 20.3 Labelling

1. Candidates come from CC0 games and puzzles, not from Chess.com.
2. Reference analysis at a far larger budget than production (suggested: 20 million nodes, 3 lines).
3. Two independent human decisions on a written guide. Disagreements stay as "disputed" and are not used for training.
4. Each label stores source, licence, annotators, reason and dataset version.

### 20.4 Separation

- Split **by game**, never by move. Also remove repeated positions across the sets.
- Suggested 70/15/15. The final test set is opened only to approve a release.
- Keep a separate set with modern games of ordinary players, because the current benchmark is dominated by famous games.

### 20.5 Measures

| Measure | Use |
|---|---|
| Precision and recall per class, with confidence intervals | With 15 positives, a recall of 0.60 could truly be anywhere from about 0.36 to 0.80 |
| **False Brilliants per 100 games** | What the user feels |
| Confusion matrix | Finds systematic swaps, e.g. Miss and Blunder |
| Calibration | "90% sure" should be right nine times in ten |
| Stability | Same class at 1× and 5× nodes |
| Time per game | Guard against slow improvements |

### 20.6 Not learning from its own mistakes

- Automatic classes are never written back as labels.
- Engine facts, human labels and predictions are three separate tables.
- User feedback is a *report*, reviewed before use.
- New rules are compared with the frozen test set, never with the previous version's output.

### 20.7 NNUE

Retraining Stockfish is **not needed**. No error found in this audit was traced to the engine's evaluation; they came from the interpretation. Reconsider only if labelled failures persist when the engine is given 20 million nodes or more.

---

## 21. Performance and Infrastructure Constraints

### 21.1 Measurements of this audit

Chromium on a 4-core virtual server (Xeon, 2.1 GHz). Game analysed from empty, then again from cache.

| Game | Profile | Plies | Workers | Total, empty | Total, cached | First evaluation | Searches | Nodes | Median nodes/s per worker |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Short trap | Desktop | 15 | 3 | 16.4 s | 2.0 s | 3.9 s | 29 | 7.8 M | 224,000 |
| Opera Game | Desktop | 33 | 3 | 35.1 s | 3.1 s | 3.7 s | 76 | 22.2 M | 246,000 |
| Game of the Century | Desktop | 82 | 3 | 60.1 s | 4.8 s | 3.5 s | 197 | 50.7 M | 338,000 |
| Short trap | Phone, emulated | 15 | 2 | 9.8 s | 0.9 s | 0.9 s | 29 | 7.3 M | 537,000 |
| Opera Game | Phone, emulated | 33 | 2 | 22.5 s | 1.9 s | 0.9 s | 76 | 21.1 M | 549,000 |
| Game of the Century | Phone, emulated | 82 | 2 | 52.0 s | 3.4 s | 0.9 s | 193 | 48.9 M | 544,000 |

One run per cell. A second desktop run of the Opera Game took 32.9 s, so differences of a few seconds are noise. Game A (79 plies) took 69.3 s in a separate desktop run.

**"Phone, emulated" is not a phone.** It is the mobile code path on a server processor. A real phone can be several times slower and slows down further when hot.

| Not measured | Why |
|---|---|
| Real phones, heat, battery | No device available |
| Memory | Only an earlier project figure exists |
| Download of the 113 MB engine | Files were served locally |
| WASM compilation and network loading separately | They are inside the "first evaluation" time |
| Worker utilisation | Not instrumented |

### 21.2 Where the time goes

1. Search nodes: 40–50 million per long game.
2. Engine start: 3.5–3.9 s on desktop, even when nothing needs computing.
3. First visit on desktop: a 113 MB download. GitHub Pages has a [soft limit of 100 GB per month](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits), which is fewer than about 900 first desktop visits that start an analysis. **Severity: High if the audience grows.**
4. Positions already known to others are calculated again by everyone.

### 21.3 A realistic path to 30–60 seconds

| Step | Effect | Confidence |
|---|---|---|
| Look in the cache before starting engines | Re-opening becomes almost instant | High, measured waste of 2–5 s |
| Opening pack and shared store | Skips known positions, mostly early in the game | Medium |
| Adaptive budget: stop when the best move and the evaluation are stable; spend on candidates | Estimated 25–40% fewer nodes | Medium, to be measured |
| Keep the table between passes of one position | Faster second pass | Medium, to be measured |
| Second and third options only where a special class is possible | Up to 46 of 197 searches in the long game are of this kind | Medium |
| Show first results after the fast pass, marked as provisional | Feels faster, same total | High |

### 21.4 Protecting phones

One or two lite engines; smaller default budget; stop on hidden page (already done); no full engine download; a time ceiling after which the result is given as "basic analysis"; a background deepening only while charging or by choice; test on at least one low-end Android phone and one iPhone before any release.

---

## 22. Licensing, Data Provenance and Privacy Considerations

This is an engineering reading of the licences, not legal advice.

| Item | Licence | Situation | Action |
|---|---|---|---|
| Stockfish 18 WASM | GPLv3 | Distributed with the app. Licence text and source links are in the in-app licence page (15878) and `engine/*/COPYING.txt` | Keep the exact source and build reference for each binary. Any modification must be published under GPLv3 |
| App and engine together | GPLv3 | They talk through UCI messages between separate programs, which Stockfish's documentation describes as the way to stay at arm's length | Do not compile engine code into the app. Take legal advice before a paid product |
| chess.js 0.10.3 | BSD-2 | Credited | Keep |
| Lichess games, puzzles, evaluations | CC0 | Free to use | Record file and date anyway |
| Chess.com | Proprietary | Only observed | No bulk collection, no copied text, icons or code. Do not train on their labels |
| Research paper | CC BY 4.0 | Cited | Paper only. No data licence was found |
| Hosting | GitHub Pages | Not intended for commercial services | Review before charging users |

**Privacy.** Positions after the opening can identify a game. The shared store should receive positions without names, dates, results or game identifiers, one by one and not as an ordered game. The opt-in text must be clear. Logs should not keep the address of who sent what beyond abuse protection. Private games never enter the repository.

---

## 23. Technical Risks and Unknowns

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Tuning rules without a good dataset, repeating versions 5 to 9 | High | High | Phase 2 first |
| Poisoned shared data | High once public | High | Quarantine and verification |
| Mixing scores from different engines | Medium | High | Quality rules, 18.3 |
| Phones much slower than emulation | High | High | Real devices from Phase 3 |
| Free quotas exceeded | Medium | Medium | Limits, batching, fallback to local |
| 113 MB engine and hosting bandwidth | Medium | High | Consider lite first, or other storage for the engine |
| Quiet-position search in JavaScript is slow | Medium | Medium | Run it only for candidates |
| One 3 MB source file | Certain | Medium | New modules in separate files under `dev/` |
| Lichess masters API needs a token | Medium | Low | Own opening pack |

**Unknown:** Chess.com's curve, gaps and rules; real-device times; memory; false-positive rate over many ordinary games; difference in score caused by ignoring the halfmove clock; whether the push Worker is deployed and its remaining quota; who the audience will be and how large.

---

## CONFIRMED FACTS VS. ASSUMPTIONS

### Historical claims from the brief

| Claim | Verdict |
|---|---|
| Stockfish 18 WASM is used | **Confirmed**, executed |
| Package `stockfish@18.0.8` | **Confirmed** in the engine folder |
| Full and smaller networks | **Confirmed**: full on desktop, lite on mobile |
| Workers, browser cache, reuse by position | **Confirmed**, with the defects in 6.2 |
| Cache `bc-eng-sf18-1` | **Confirmed**, but it holds the engine files, not analyses |
| Key like `sf18\|nodes\|FEN` | **Outdated**. Now `bc-eval-v5\|engine\|version\|nodes\|lines\|FEN` |
| Custom expected-points and accuracy model | **Confirmed** |
| Suspicious Brilliants | **Confirmed as possible** (9.2). In the samples of this audit the opposite error dominates |
| Problems with forced moves, false sacrifices, recaptures | Recaptures handled; forced moves handled by a veto that is too strong; false sacrifices partly handled |
| Too many labels | **Confirmed**: every move |
| 30–60 s target | Plausible, not proven on real phones |

### Statements that are not proven

| Statement | Why not |
|---|---|
| "The new Brilliant rule will have recall 0.73" | 15 positives, stored evaluations, rules chosen after seeing them |
| "Zero false positives" | Most negatives are easy; only 182 ordinary plies were added |
| "Chess.com uses X internally" | Only documentation and screens were seen |
| "The server collision breaks real reviews" | Shown at the key function, not end to end |
| "250 MB per engine" | Earlier document |
| Savings in 21.3 | Estimates |

---

## WHAT WE MUST NOT BUILD

1. **Another chess engine, or a modified Stockfish.** No evidence justifies it.
2. **A third analysis pipeline.** The browser, the server and the post-game panel must converge, not multiply.
3. **A cache that says "found" without saying how good the result is.**
4. **A public endpoint that accepts evaluations and serves them unverified.**
5. **A runtime database inside GitHub,** or users' private games in the repository.
6. **A copy of Chess.com.** No collection of their labels, no training on them, no claim of equality.
7. **A model trained on Brutal Chess's own labels.**
8. **More `if` conditions without a test case** showing the failure they fix.
9. **A badge for every move,** or a forced class when evidence is missing.
10. **A file of thousands of FENs presented as intelligence.**
11. **Speed by silently lowering the budget** and calling it an improvement.
12. **Claims such as "same accuracy as Chess.com"** or a "learning AI" before measured results exist.

---

## 24. Recommended Architecture

```mermaid
flowchart TD
  P["Game"] --> KEY["Canonical keys for all positions"]
  KEY --> L[("Device store<br/>+ opening pack")]
  L -- "missing" --> R[("Shared store<br/>Worker + D1<br/>verified records only")]
  L -- "usable" --> EV
  R -- "usable" --> EV
  R -- "miss or hint" --> ENG["Existing engine pool<br/>adaptive budget"]
  ENG --> EV["Evidence record"]
  ENG --> L
  ENG -. "opt-in, position only" .-> Q[("Quarantine")]
  Q --> VER["Verifier<br/>existing Node server<br/>native Stockfish 18"]
  VER --> R
  EV --> CL["Classifier<br/>rules, later calibrated model"]
  CL -- "uncertain" --> ENG
  CL --> UI["Display policy → interface"]
```

**Principles:** the browser stays the main engine; every new part can be switched off; the app works without any of them; one position record; one classifier file; old and new classifiers can run side by side before any switch.

| Existing part | Decision |
|---|---|
| Engine pool, node budgets, tokens, stuck guard | Keep |
| `CLS` block as a pure shared function | Keep, split into the four stages |
| IndexedDB store | Keep the technology, replace key and eviction |
| Node server | Keep, change role to verifier |
| Post-game quick panel | Keep, but show provisional results and no Brilliant until confirmed |
| Benchmark folder | Keep and enlarge |

**The safest first step for Phase 2** adds no user-visible change: the evidence record, the dataset, and a comparison tool that runs the old and new classifiers on the same stored evaluations.

---

## 25. Recommended Implementation Sequence for Phases 2–10

The owner may already have a plan for these phases. This order follows from the dependencies found.

| Phase | Goal | Main deliverables | Depends on |
|---:|---|---|---|
| **2** | Measure before changing | Evidence record; frozen dataset v1 with positive, hard negative and neutral moves; labelling guide; benchmark that fails when the document is out of date; owner approval of the definitions in 19.2 | Phase 1 |
| 3 | Repair the current pipeline | Mobile budgets; cache before engine start; server key collision with test; `isready`; dead code; real-phone measurements | 2 (to prove nothing got worse) |
| 4 | Position identity and device store | Canonical key; quality rules; eviction; migration; repeatability test; effect of the halfmove clock | 3 |
| 5 | Brilliant, Great, Miss and Tricky, version 10 | Quiet-position material curve; second-option rule; exchange sacrifices; Miss by result zone; hard negatives | 2 |
| 6 | Adaptive analysis | Stop on stability; budget to candidates; table kept between passes of one position | 3, 5 |
| 7 | Neutral results and display | Four stages; confidence; display policy; post-game panel aligned | 5 |
| 8 | Prebuilt pack | Opening pack, build script, manifest, background loading | 4 |
| 9 | Shared memory | Worker + D1, quarantine, verifier, quotas, privacy text, off switch | 4, 8 |
| 10 | Learned confidence and release | Small calibrated model if it beats the rules on the closed test set; monitoring; documentation | 5, 9 |

**Postpone:** NNUE training, a multithreaded engine, Stockfish 19, native apps with a full engine, automatic learning from user feedback.

---

## 26. Acceptance Criteria for Future Phases

| Phase | Criteria |
|---:|---|
| 2 | Dataset split by game; two labels per special example; 300 or more hard negatives; one command reproduces all figures; no change in the app's output |
| 3 | Recorded `go nodes` match the table; a cached game starts zero engines; the server returns second and third options in a test that failed before; times from two real phones |
| 4 | Same position by another move order is found; a result with fewer nodes is never used as final; reaching the size limit removes old entries only; no result lost in migration |
| 5 | On the closed test set: Brilliant precision ≥ 0.90 **and** recall ≥ 0.60 with intervals reported; fewer than 2 false Brilliants per 100 games; the 9.2 position rejected; exchange sacrifices covered |
| 6 | At least 25% fewer nodes with at least 97% equal classes against the full budget |
| 7 | A move with missing evaluation shows no badge; the rate of icons per game is reported; no Brilliant shown before verification |
| 8 | Opening time of the app unchanged; pack verified by checksum; works offline |
| 9 | A false submission is never served in the tests; the app works with the service off; no personal data in the store; quotas monitored |
| 10 | The model beats the rules on the closed set with calibration error below 0.05, otherwise the rules stay |
| All | Typical game (40 moves) within 60 s on the agreed reference phone; existing tests pass; benchmark regenerated |

---

## Direct Answers to the 46 Questions

### Existing application

1. **What exists today?** A static web app and APK with browser-side Stockfish 18, staged analysis, on-device cache, a rule classifier (version 9), accuracy, coach text, an X-ray of many games and an optional LAN server. Sections 3–7.
2. **Which engine runs?** Stockfish 18: full build on desktop, Lite on mobile, single-thread, from `stockfish@18.0.8`. Older engine files are used by some bots and as a fallback. The Stockfish 19 files are not used.
3. **How does the pipeline work?** PGN → chess.js → FEN per ply → engine pool in four passes → features → rules → interface. Section 4.
4. **What is cached?** Evaluations, engine files, masters-book lookups, X-ray classes. Section 6.1.
5. **Which reuse exists?** Exact key on the same device: same engine, nodes, line type and full FEN. Nothing is reused inside the engine.
6. **Shared server memory?** None in production. The optional server has one for its own network.
7. **Prebuilt knowledge?** About 12,000 opening positions as hashes with names, and Lichess puzzles. No evaluated positions.
8. **What causes latency?** 8 to 51 million nodes per game, engine start of 3.5–3.9 s on desktop, the first 113 MB download, and few workers on phones.
9. **What causes repeated work?** Move counters in the key, a cache that erases itself, a cleared table before every search, new searches for second and third options, no sharing between users.
10. **What should be preserved?** Engine pool, node budgets, tokens and guards, the pure classifier block, the benchmark folder, the server code.

### Move classification

11. **Why false positives?** Recovery of material is checked only one move ahead; overloads and relative pins are not seen; the post-game panel uses shallow search.
12. **How are sacrifices detected?** Exchange evaluation per square, left-hanging pieces, material along the engine line, and a check after the best reply. Section 8.2.
13. **Protected pieces and recaptures?** Yes on a single square. No for overloads and delayed recovery.
14. **Opponent's best response?** Yes, one reply deep, from the engine line.
15. **Forced moves?** Partly: an only-move veto and a legal-move count. There is no Forced class.
16. **Temporary or genuine?** Only when the material returns immediately. Section 9.2 shows a failure.
17. **Is a category forced on every move?** Yes, in the classifier and in the interface.
18. **What must be redesigned?** The sacrifice test (until quiet), the "already winning" test (second option), Miss (result zones), separation of quality, special class and display, and a real "not enough evidence" result.

### Knowledge and memory

19. **How to distribute the prebuilt base?** A small versioned file on the static host, loaded in the background, with a checksum.
20. **What is local?** Recent results, the opening pack, the classifier.
21. **What is on the server?** Verified positions, quarantine, verification queue.
22. **How to share?** Submit, quarantine, independent verification, then serve. Section 17.4.
23. **How to recognise transpositions safely?** Pieces, side, castling, legal en passant and variant in the key. Halfmove clock and repetition as context checks.
24. **How to reject incompatible or shallow results?** Quality fields and three answers: usable, hint, miss. Section 18.3.
25. **What to store?** Section 18.4.
26. **How to avoid learning wrong conclusions?** Separate facts, labels and predictions; never train on own output; frozen test set. Section 20.6.

### Learning

27. **Rules, learned or hybrid?** Hybrid: rules define, a small model grades confidence later.
28. **Positive examples?** Genuine sacrifices of every kind, phase and rating, verified at high node counts.
29. **Negative examples?** Hard ones: temporary sacrifices, recaptures, protected pieces, already won, forced, unsound.
30. **Why neutral examples?** Because nearly all moves are ordinary, and 1% false alarms is about one false label per game.
31. **How to label?** Two independent people, written guide, high-node reference, disputes excluded.
32. **How to separate the sets?** By game, without repeated positions, with a closed test set.
33. **How to measure errors?** Precision, recall, intervals, false Brilliants per 100 games, confusion matrix, calibration.
34. **Is NNUE retraining needed?** No. Start with rules and data, then a separate small classifier.

### Chess.com comparison

35. **What is documented?** Loss bands, meaning of the special classes, dependence on rating, reasons why labels can differ. Section 11.
36. **What was observed in Chrome?** Three completed reviews, 182 classified moves, icon policy, key moments, coach, graph, Self Analysis with three lines. Sections 12–13.
37. **What is unknown?** The curve, gaps, "nearly best", "completely winning", how Tricky estimates difficulty, accuracy formula.
38. **What should be reproduced independently?** Published bands, the public meaning of each class, internal class for all moves with few visible icons, key-moment navigation.
39. **What should be different?** Say when evidence is insufficient, explain why a class was given or refused, mark provisional results, publish the definitions, and work offline.

### Practical implementation

40. **Safest architecture?** The current one, with additions that can be switched off. Section 24.
41. **What first?** Dataset, evidence record and a reliable benchmark.
42. **What later?** NNUE, multithreading, engine change, automatic learning.
43. **Largest risks?** Tuning without data, poisoned shared results, real phones slower than emulation, hosting bandwidth.
44. **Infrastructure?** Static host as today, one Worker with D1, and one ordinary always-on computer with 2–4 cores as verifier. The free tiers cover an early stage of up to roughly 1,600 new games per day in writes. Verification is likely to be the narrower limit, and its capacity was not measured.
45. **A realistic path to 30–60 s?** The test machine is there already for most games. For phones: cache first, opening pack, adaptive budget, fewer alternative searches, provisional results early.
46. **How to protect phones?** Lite engine only, one or two workers, smaller budget, time ceiling, pause when hidden, real-device tests before release.

---

## 27. Sources and Research Materials

### Chess.com (opened 24 December 2026)

- [How are moves classified?](https://support.chess.com/en/articles/8572705-how-are-moves-classified-what-is-a-blunder-or-brilliant-etc)
- [How does Game Review work?](https://support.chess.com/en/articles/8584089-how-does-game-review-work)
- [How do I use Game Analysis?](https://support.chess.com/en/articles/8583757-how-do-i-use-game-analysis) (the first address in the brief leads here)
- [Game Review, terms page](https://www.chess.com/terms/game-review), updated 2 December 2026

### Stockfish

- [Documentation home](https://official-stockfish.github.io/docs/stockfish-wiki/Home.html), [UCI and commands](https://official-stockfish.github.io/docs/stockfish-wiki/UCI-Protocol-and-Stockfish-Commands.html), [Advanced topics](https://official-stockfish.github.io/docs/stockfish-wiki/Advanced-topics.html), [Developers](https://official-stockfish.github.io/docs/stockfish-wiki/Developers.html)
- [NNUE documentation](https://official-stockfish.github.io/docs/nnue-pytorch-wiki/docs/nnue.html)
- Training guide: the [GitHub page](https://github.com/official-stockfish/nnue-pytorch/blob/master/docs/training.md) was rate-limited. The copy on the documentation site was read instead

### Data, hosting and research

- [Lichess open database](https://database.lichess.org/), [Fishnet evaluations](https://huggingface.co/datasets/Lichess/fishnet-evals), [Lichess explorer issue 19610](https://github.com/lichess-org/lila/issues/19610)
- [Cloudflare D1 pricing](https://developers.cloudflare.com/d1/platform/pricing/), [D1 limit enforcement](https://developers.cloudflare.com/changelog/post/2026-09-01-d1-free-tier-limit-enforcement/), [KV limits](https://developers.cloudflare.com/kv/platform/limits), [Firestore pricing](https://firebase.google.com/docs/firestore/pricing.md.txt), [GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)
- Zaidi and Guerzhoy, [Predicting User Perception of Move Brilliance in Chess](https://arxiv.org/html/2406.11895v1)

Some pages in this group were read through a cached copy (between 27 September and 24 December 2026).

### Videos: what was really accessed

| Video | Access | Relevant points |
|---|---|---|
| [How can searching less find better chess moves?](https://www.youtube.com/watch?v=eqScOPI1uao) (16:30, 9 Sep 2026) | **Full transcript read.** Not watched as video | Speed adds little depth by itself; a bound must not be stored as an exact score; halfmove clock and repetition need separate checks before trusting a stored result; a better fit on data did not mean a stronger engine in 1,400 games |
| [How to Use The Analysis Tools](https://www.youtube.com/watch?v=nZvIy8roVyo) (8:01, 2020) | **Automatic captions captured while it played at double speed**, with possible gaps; one frame viewed | Old interface with Komodo. Browser analysis at depth 15, separate deeper analysis on servers as a paid feature, used only at critical moments |
| [Self-Analysis Using Game Report](https://www.youtube.com/watch?v=-tL4rcK9BlE) (3:58, 2019) | **No captions available. Description and four frames only.** The speech was not accessed | Old report with counts per class, accuracy per piece, timeline of themes, comments and symbols added by hand, sharing by PGN and image |
| [Improving Search](https://www.youtube.com/watch?v=mVdh5z0jtAo) (1:21:40, 2020) | **Transcript opened; only the alpha-beta and transposition-table parts were read** | Alpha-beta bounds, ordering, and a 64-bit key that includes the game state, not only the pieces |

### Evidence files

- `evidence/benchmark-runs.json`: raw timings behind section 21.1, public historical games only.
- `evidence/synthetic-cases.js`: runs the synthetic positions of sections 9 and 10 against the real rules.

### Limitations of this audit

1. No real phone, no memory measurement, no download measurement.
2. No Brilliant and no Tricky move was present in the reviews inspected in Chrome.
3. Three low-rated games are too few for conclusions about Chess.com.
4. The benchmark has 15 positives and mostly easy negatives.
5. Line numbers belong to commit `8577b03`.
6. The server collision was not reproduced end to end, and the server tests were not run.
7. The repository history before 23 December was not available.

**End of Phase 1.** Phase 2 has not been started and needs the owner's explicit approval.

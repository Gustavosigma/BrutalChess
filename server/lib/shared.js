'use strict';
/* One source of truth: the classifier, accuracy, PGN parsing, opening book, two-pass search
   (evalTwo) and link parsing are NOT copied here. They are cut out of dev/index.full.html at
   startup by anchors and evaluated in a vm context, so the server runs the exact code the browser runs. */
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..', '..');
const SRC = process.env.BC_SOURCE || path.join(ROOT, 'dev', 'index.full.html');
const CHESS = process.env.BC_CHESS || path.join(ROOT, 'chess.min.js');

function extract(src) {
  const L = src.split('\n');
  const at = (re, from = 0) => { for (let i = from; i < L.length; i++) if (re.test(L[i])) return i; throw new Error('shared: anchor not found ' + re); };
  const one = re => L[at(re)];
  const upto = (a, b) => { const i = at(a); return L.slice(i, at(b, i + 1)).join('\n'); };
  const thru = (a, b) => { const i = at(a); return L.slice(i, at(b, i + 1) + 1).join('\n'); };
  return [
    thru(/^const OPENINGS=\[/, /^\];?\s*$/),
    one(/^const FILES=.*VAL=/),
    one(/^const toW=/),
    one(/^const EXTRA=/), one(/^const fkey=/), one(/^const BOOK=/), one(/^const BOOKH=/), one(/^const h32=/), one(/^const isBook=/),
    upto(/^function pgnSplit\(/, /^\/\* feat_motor: análise determinística/),
    /* the early review (PRE, a page timer) sits between the search and evalTwo and stays in the browser */
    upto(/^function posKey\(/, /^\/\* Revisão adiantada/),
    upto(/^async function evalTwo\(/, /^const OFFQ=/),
    upto(/^\/\*==CLS:BEGIN==/, /^function recordGame\(/),
    'const ANL_OF=({\n' + upto(/^ of\(raw\)\{/, /^ async get\(url,txt\)/) + '\n}).of;',
  ].join('\n;\n');
}

const EXPORTS = 'loadGame,pgnSplit,evalTwo,classify,classifyCore,anFeats,isBook,fkey,anElo,gameMode,calculateExpectedPoints,epS,clsLoss,WPL,CLSV,CLV2,ANL_OF,Chess';
let compiled = null;
function compile() {
  if (compiled) return compiled;
  const html = fs.readFileSync(SRC, 'utf8');
  const code = fs.readFileSync(CHESS, 'utf8') + '\n;\n' + extract(html) + '\n;({' + EXPORTS + '})';
  compiled = new vm.Script(code, { filename: 'shared-from-index.full.html' });
  return compiled;
}

/* A fresh context per job: the browser keeps per-tab globals (S.cr, EVC, EVDB); here each job gets its own,
   so concurrent jobs never see each other's rating or in-memory cache. */
function context({ rating = 0, evdb = null } = {}) {
  const g = {
    console, URL, atob, btoa, setTimeout, clearTimeout, AbortController, TextEncoder,
    performance: require('node:perf_hooks').performance, window: {},
    S: { cr: +rating || 0 },
    EVC: new Map(),
    EVDB: evdb || { get: async () => null, put: async () => {} },
  };
  vm.createContext(g);
  const api = compile().runInContext(g);
  return api;
}

module.exports = { context, extract, SRC, CLSV: () => context().CLSV };

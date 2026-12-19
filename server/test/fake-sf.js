#!/usr/bin/env node
/* Tiny UCI engine for tests: legal moves from chess.js, fake scores. FAKE_SF_DELAY=ms per search,
   FAKE_SF_DIE=n exits after n searches (crash), FAKE_SF_HANG=1 never answers "go". */
const { Chess } = require('../../chess.min.js');
const delay = +process.env.FAKE_SF_DELAY || 0, die = +process.env.FAKE_SF_DIE || 0;
let fen = null, mpv = 1, n = 0;
const out = s => process.stdout.write(s + '\n');
require('readline').createInterface({ input: process.stdin }).on('line', l => {
  if (l === 'uci') { out('id name FakeFish 1'); out('uciok'); }
  else if (l === 'isready') out('readyok');
  else if (l.startsWith('setoption name MultiPV value ')) mpv = +l.split(' ').pop();
  else if (l === 'position startpos') fen = new Chess().fen();
  else if (l.startsWith('position fen ')) fen = l.slice(13);
  else if (l.startsWith('go')) {
    if (process.env.FAKE_SF_HANG === '1' && !l.includes('depth 1')) return;
    const go = () => {
      if (die && !l.includes('depth 1') && ++n > die) process.exit(3);
      out('info string NNUE evaluation using nn-fake.nnue');
      const c = new Chess(fen), allowed = l.includes(' searchmoves ') ? l.split(' searchmoves ')[1].split(' ') : null;
      const ms = c.moves({ verbose: true }).filter(m => !allowed || allowed.includes(m.from + m.to + (m.promotion || '')));
      ms.slice(0, mpv).forEach((m, k) => out(`info depth 10 seldepth 12 multipv ${k + 1} score cp ${20 - 10 * k} nodes 100 pv ${m.from}${m.to}${m.promotion || ''}`));
      out('bestmove ' + (ms[0] ? ms[0].from + ms[0].to + (ms[0].promotion || '') : '(none)'));
    };
    delay ? setTimeout(go, delay) : go();
  } else if (l === 'quit') process.exit(0);
});

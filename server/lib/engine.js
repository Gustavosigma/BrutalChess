'use strict';
/* Native Stockfish over UCI. search() returns the same shape as the browser Engine wrapper
   ({best, lines:[{t,v,pv}], dp}) so the shared evOne/evalTwo code runs unchanged. */
const { spawn } = require('child_process');
const readline = require('readline');

class Engine {
  constructor(bin, { threads = 1, hash = 32, timeoutMs = 60000, log } = {}) {
    Object.assign(this, { bin, threads, hash, timeoutMs, log, kind: 'native', proc: null, q: [], cur: null, ready: null, name: '', nets: [], restarts: 0 });
  }
  start() {
    if (this.ready) return this.ready;
    this.ready = new Promise((res, rej) => {
      const js = /\.js$/i.test(this.bin);
      const p = this.proc = spawn(js ? process.execPath : this.bin, js ? [this.bin] : [], { stdio: ['pipe', 'pipe', 'ignore'] });
      let boot = 0; const nets = new Set();
      const t = setTimeout(() => { rej(new Error('engine boot timeout')); this.kill(); }, 30000);
      p.on('error', e => { clearTimeout(t); this.ready = null; rej(e); });
      p.on('exit', code => this.onExit(code));
      readline.createInterface({ input: p.stdout }).on('line', l => {
        if (boot < 3) {
          if (l.startsWith('id name ')) this.name = l.slice(8).trim();
          else if (l === 'uciok') { boot = 1; this.send('setoption name Threads value ' + this.threads); this.send('setoption name Hash value ' + this.hash); this.send('setoption name MultiPV value 1'); this.send('setoption name UCI_ShowWDL value true'); this.send('isready'); }
          else if (l === 'readyok' && boot === 1) { boot = 2; this.send('position startpos'); this.send('go depth 1'); }
          else if (boot === 2 && /NNUE evaluation using (\S+)/.test(l)) nets.add(l.match(/NNUE evaluation using (\S+)/)[1]);
          else if (boot === 2 && l.startsWith('bestmove')) { boot = 3; clearTimeout(t); this.nets = [...nets]; res(true); this.pump(); }
          return;
        }
        this.line(l);
      });
      this.send('uci');
    });
    return this.ready;
  }
  send(s) { try { this.proc.stdin.write(s + '\n'); } catch (e) { /* dead pipe: exit handler restarts */ } }
  search(fen, o = {}) { return new Promise((res, rej) => { this.q.push({ fen, o, res, rej }); this.start().then(() => this.pump(), rej); }); }
  pump() {
    if (this.cur || !this.q.length || !this.proc) return;
    const j = this.cur = this.q.shift(); j.lines = []; const o = j.o;
    this.send('stop');
    this.send('setoption name MultiPV value 1');
    if (o.fresh) this.send('ucinewgame');
    this.send('position fen ' + j.fen);
    this.send((o.nodes ? 'go nodes ' + o.nodes : o.movetime && !o.depth ? 'go movetime ' + o.movetime : 'go depth ' + (o.depth || 12) + (o.movetime ? ' movetime ' + o.movetime : '')) +
      (o.searchmoves?.length ? ' searchmoves ' + o.searchmoves.join(' ') : ''));
    j.timer = setTimeout(() => {
      this.send('stop');
      j.timer = setTimeout(() => { this.log && this.log.warn('engine hung, killing', { fen: j.fen }); this.kill(); }, 2000);
      j.timedOut = true;
    }, o.timeoutMs || this.timeoutMs);
  }
  line(l) {
    const j = this.cur; if (!j) return;
    if (l.startsWith('info') && l.includes(' pv ')) {
      const mp = +((l.match(/ multipv (\d+)/) || [0, 1])[1]), sc = l.match(/ score (cp|mate) (-?\d+)/);
      if (sc && !l.includes('bound')) { j.lines[mp - 1] = { t: sc[1], v: +sc[2], pv: l.split(' pv ')[1].trim().split(' ') }; if (mp === 1) { const d = l.match(/ depth (\d+)/); if (d) j.dp = +d[1]; } }
    } else if (l.startsWith('bestmove')) {
      clearTimeout(j.timer); this.cur = null;
      if (j.timedOut) j.rej(new Error('engine search timeout'));
      else { const bm = l.split(' ')[1]; j.res({ best: bm && bm !== '(none)' ? bm : null, lines: j.lines.filter(Boolean), dp: j.dp || 0 }); }
      this.pump();
    }
  }
  onExit(code) {
    const pend = (this.cur ? [this.cur] : []).concat(this.q); this.cur = null; this.q = []; this.proc = null; this.ready = null;
    pend.forEach(j => { clearTimeout(j.timer); j.rej(new Error('engine exited (' + code + ')')); });
    if (!this.closing) { this.restarts++; this.log && this.log.warn('engine exited', { code, restarts: this.restarts }); }
  }
  kill() { try { this.proc && this.proc.kill('SIGKILL'); } catch (e) {} }
  close() { this.closing = true; if (!this.proc) return Promise.resolve(); const p = this.proc; return new Promise(r => { p.once('exit', r); this.send('quit'); setTimeout(() => this.kill(), 1000); }); }
}

class Pool {
  constructor(n, bin, opts) { this.engines = Array.from({ length: Math.max(1, n) }, () => new Engine(bin, opts)); }
  async start() { await Promise.all(this.engines.map(e => e.start())); const e = this.engines[0]; this.name = e.name; this.nets = e.nets; return this; }
  get id() { return `${this.name}|${this.nets.join('+')}`; }
  close() { return Promise.all(this.engines.map(e => e.close())); }
}
module.exports = { Engine, Pool };

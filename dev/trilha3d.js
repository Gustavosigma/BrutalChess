/* Caminho dos puzzles: mundo low-poly em WebGL2, sem bibliotecas.
   Cada puzzle é uma casa do caminho a cada 10 unidades (eixo -z). O terreno sai em blocos de 5 casas,
   montados sob demanda. A origem do mundo acompanha a câmera, então não há perda de precisão na casa 50 mil.
   Carregado só quando a tela de Puzzles abre. API: Trilha3D(canvas, opções). */
(function () {
  'use strict';
  const STEP = 10, CH = 5, AHEAD = 3, SM = 1536;
  const R = (a, b) => { const x = Math.sin(a * 12.9898 + b * 78.233 + .5) * 43758.5453; return x - Math.floor(x); };
  const mixn = (a, b, t) => a + (b - a) * t, clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const sst = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  const vn = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = sst(0, 1, x - i), v = sst(0, 1, y - j); return mixn(mixn(R(i, j), R(i + 1, j), u), mixn(R(i, j + 1), R(i + 1, j + 1), u), v); };
  const hx = h => [(h >> 16) / 255, (h >> 8 & 255) / 255, (h & 255) / 255];
  const mixc = (a, b, t) => [mixn(a[0], b[0], t), mixn(a[1], b[1], t), mixn(a[2], b[2], t)];

  /* ---------- regiões: cada uma com hora do dia, luz e paleta próprias ---------- */
  const B = [
    { u: 0, t: 0, az: -.5, el: .58, sun: 0xffcf94, si: 1.22, amb: 0x93a7c4, ai: .8, fog: 0xdcb48a, fd: .0112, top: 0x33597f, hz: 0xf3c592, star: 0, aur: 0, pt: 0,
      g1: 0x5d7340, g2: 0x7b8a4b, g3: 0xb0965a, rock: 0x857a69, hi: 0x5c6f4a, side: .15, mt: 17, road: 0xb9a07c, edge: 0x7d6548, stone: 0xcfc6b6, far: 0x5a7590 },
    { u: 60, t: 10, az: .42, el: .62, sun: 0xa9c4ff, si: .95, amb: 0x6f9fd0, ai: 1.02, fog: 0x2c5b74, fd: .0125, top: 0x0a1838, hz: 0x3c7f92, star: .8, aur: 0, pt: 1,
      g1: 0x2f6a4c, g2: 0x3d7f55, g3: 0x2a5a52, rock: 0x5d6f7a, hi: 0x27564a, side: .3, mt: 24, road: 0xa08a68, edge: 0x5b4b3c, stone: 0xaab4bb, far: 0x1d4258 },
    { u: 240, t: 14, az: -.42, el: .85, sun: 0xffc08a, si: 1.12, amb: 0xc59ab8, ai: .84, fog: 0xf6a873, fd: .008, top: 0x4c3a86, hz: 0xffa566, star: .15, aur: 0, pt: 2,
      g1: 0xa9683f, g2: 0xbb7f52, g3: 0x935036, rock: 0x94492f, hi: 0xc48d62, side: .1, mt: 30, road: 0xcfa67e, edge: 0x7d472e, stone: 0xd8bf9f, far: 0x8a4a66 },
    { u: 700, t: 18, az: .5, el: .45, sun: 0xdfe8ff, si: 1, amb: 0x9bb9ee, ai: 1.0, fog: 0x8fb2df, fd: .0105, top: 0x101d49, hz: 0x86b4e6, star: .7, aur: 1, pt: 3,
      g1: 0xe3ecf8, g2: 0xf6faff, g3: 0xc9d8ee, rock: 0x64759a, hi: 0xffffff, side: .42, mt: 44, road: 0xb4c3da, edge: 0x8296b8, stone: 0xc3cedd, far: 0x4a689c },
    { u: 1600, t: 24, az: -.3, el: .7, sun: 0xfff0d6, si: .5, amb: 0xc4c6f4, ai: .78, fog: 0xf0d8ea, fd: .0085, top: 0x5c80dc, hz: 0xffe0e6, star: 0, aur: 0, pt: 4,
      g1: 0xf6eef8, g2: 0xffffff, g3: 0xe6d8f0, rock: 0xd8c8b8, hi: 0xffffff, side: .02, mt: 5, road: 0xfbf2e4, edge: 0xcdbba6, stone: 0xe9e2d6, far: 0xb9b4e8 },
    { u: 5000, t: 40, az: .4, el: .6, sun: 0xcfd8ff, si: .95, amb: 0x7a74dc, ai: .95, fog: 0x1c164e, fd: .0075, top: 0x05061c, hz: 0x35246f, star: 1, aur: .6, pt: 5,
      g1: 0x2a2c66, g2: 0x35387c, g3: 0x23245a, rock: 0x4a4f98, hi: 0x5a5fb0, side: 0, mt: 0, road: 0x9aa6ff, edge: 0x3b3f8a, stone: 0xcdd4ff, far: 0x241a58 }];
  for (const b of B) for (const k of ['sun', 'amb', 'fog', 'top', 'hz', 'g1', 'g2', 'g3', 'rock', 'hi', 'road', 'edge', 'stone', 'far']) b[k] = hx(b[k]);
  function bm(u) { let k = 0; for (let j = 1; j < B.length; j++) if (u >= B[j].u - B[j].t / 2) k = j; if (k && u < B[k].u + B[k].t / 2) return [k - 1, k, sst(0, 1, (u - B[k].u + B[k].t / 2) / B[k].t)]; return [k, k, 0]; }
  function env(u) { const [a, b, t] = bm(u), A = B[a], C = B[b]; if (!t) return A; const o = {}; for (const k in A) o[k] = Array.isArray(A[k]) ? mixc(A[k], C[k], t) : mixn(A[k], C[k], t); o.pt = t < .5 ? A.pt : C.pt; return o; }
  const dom = u => { const b = bm(u); return b[2] < .5 ? b[0] : b[1]; };

  /* ---------- traçado e relevo ---------- */
  const RX = u => Math.sin(u * .62 + .35) * 4.6 + Math.sin(u * .23) * 2.4;
  const RY = u => Math.sin(u * .5) * 1.1 + Math.sin(u * .19 + 1) * 2 + u * .9;
  const river = i => { if (i < 1 || (i + 1) % 10 === 0 || (i + 2) % 10 === 0) return false; const d = dom(i + .5); return d === 0 ? i % 12 === 3 : d === 1 ? i % 9 === 4 : d === 3 ? i % 14 === 6 : false; };
  function dip(u) { let m = 0; for (let i = Math.floor(u) - 1; i <= Math.floor(u) + 1; i++) if (river(i)) { const z = (u - i - .5) * STEP; m = Math.max(m, Math.exp(-z * z / 9)); } return m; }
  function hB(k, s, u) { const b = B[k], d = Math.abs(s), t = Math.max(0, d - 5), n = vn(s / 13 + 40, u * .75 + k * 9), n2 = vn(s / 5 + 9, u * 2 + 3);
    if (k === 2) { const m = sst(9, 26, d + (n - .5) * 20), lv = m * (2.2 + n * 3.4), q = Math.floor(lv) + sst(.72, 1, lv - Math.floor(lv)); return q * 6.2 + t * .05 + n2 * .8 * sst(5, 9, d); }
    if (k === 4) return -11 + (n * 3 + n2 * 2.4) + sst(24, 80, d) * 9 * n;
    if (k === 5) return -80;
    return t * b.side * (.35 + n * 1.5) + sst(20, 78, d) * b.mt * (.35 + n * 1.35) + n2 * sst(5, 10, d) * (k === 3 ? 2 : 1.1); }
  function ht(s, u) { const [a, b, t] = bm(u); let h = hB(a, s, u); if (t) h = mixn(h, hB(b, s, u), t); const dp = dip(u); if (dp > .02) h = mixn(h, Math.min(h * .4, 0) - 3.1, dp * (1 - sst(40, 70, Math.abs(s)) * .8)); return h; }

  /* ---------- malha: triângulos de face lisa; alfa do vértice = 0 fixo, 1..100 balanço, 150 linha do caminho, 200 água, 255 luz própria ---------- */
  function Mesh() { this.p = []; this.c = []; this.m = null; }
  Mesh.prototype = {
    at(x, y, z, r, s) { const c = Math.cos(r || 0), n = Math.sin(r || 0); s = s == null ? 1 : s; this.m = [x, y, z, c * s, n * s, s]; return this; },
    v(a, col, w) { let [x, y, z] = a; const m = this.m; if (m) { const X = m[0] + x * m[3] + z * m[4], Z = m[2] - x * m[4] + z * m[3]; y = m[1] + y * m[5]; x = X; z = Z; } this.p.push(x, y, z); this.c.push(clamp(col[0] * 255, 0, 255), clamp(col[1] * 255, 0, 255), clamp(col[2] * 255, 0, 255), w || 0); },
    tri(a, b, c, col, w, w2) { const j = .965 + R(this.p.length, 3) * .07, k = w === 255 ? col : [col[0] * j, col[1] * j, col[2] * j]; this.v(a, k, w); this.v(b, k, w); this.v(c, k, w2 == null ? w : w2); },
    quad(a, b, c, d, col, w) { const j = .97 + R(this.p.length, 5) * .06, k = w === 255 ? col : [col[0] * j, col[1] * j, col[2] * j]; for (const q of [a, b, c, a, c, d]) this.v(q, k, w); },
    box(x, y, z, sx, sy, sz, col, w, top) { const a = x - sx / 2, b = x + sx / 2, c = z - sz / 2, d = z + sz / 2, e = y + sy; this.quad([a, y, d], [b, y, d], [b, e, d], [a, e, d], col, w); this.quad([b, y, c], [a, y, c], [a, e, c], [b, e, c], col, w); this.quad([a, y, c], [a, y, d], [a, e, d], [a, e, c], col, w); this.quad([b, y, d], [b, y, c], [b, e, c], [b, e, d], col, w); this.quad([a, e, d], [b, e, d], [b, e, c], [a, e, c], top || col, w); return this; },
    /* sólido de revolução: perfil [[raio, y], ...] */
    lathe(x, y, z, pf, n, col, w0, w1, ph) { const L = pf.length; for (let k = 0; k < L - 1; k++) { const [r0, y0] = pf[k], [r1, y1] = pf[k + 1], cc = typeof col === 'function' ? col : null, a0 = w1 != null ? mixn(w0, w1, k / (L - 1)) : w0, a1 = w1 != null ? mixn(w0, w1, (k + 1) / (L - 1)) : w0;
      for (let j = 0; j < n; j++) { const A = (j / n) * 6.2832 + (ph || 0), C = ((j + 1) / n) * 6.2832 + (ph || 0), cl = cc ? cc(k, j) : col, f = .97 + R(j, k) * .06, q = w0 === 255 ? cl : [cl[0] * f, cl[1] * f, cl[2] * f];
        const p0 = [x + Math.cos(A) * r0, y + y0, z + Math.sin(A) * r0], p1 = [x + Math.cos(C) * r0, y + y0, z + Math.sin(C) * r0], p2 = [x + Math.cos(C) * r1, y + y1, z + Math.sin(C) * r1], p3 = [x + Math.cos(A) * r1, y + y1, z + Math.sin(A) * r1];
        if (r0 > .001) { this.v(p0, q, a0); this.v(p1, q, a0); this.v(p2, q, a1); } if (r1 > .001) { this.v(p0, q, a0); this.v(p2, q, a1); this.v(p3, q, a1); } } } return this; },
    ico(x, y, z, r, sy, col, w, id, jt) { const g = 1.618, V = [[-1, g, 0], [1, g, 0], [-1, -g, 0], [1, -g, 0], [0, -1, g], [0, 1, g], [0, -1, -g], [0, 1, -g], [g, 0, -1], [g, 0, 1], [-g, 0, -1], [-g, 0, 1]].map((q, k) => { const e = r / 1.902 * (1 + (R(id || 1, k) - .5) * (jt == null ? .34 : jt)); return [x + q[0] * e, y + q[1] * e * sy, z + q[2] * e]; });
      for (const f of ICO) this.tri(V[f[0]], V[f[1]], V[f[2]], col, w); return this; }
  };
  const ICO = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
  const C = o => { const r = {}; for (const k in o) r[k] = hx(o[k]); return r; };
  const K = C({ trunk: 0x57432f, wood: 0x7d5c3e, woodD: 0x4f3a29, wall: 0xc9bda6, roof: 0x8c4733, roof2: 0x74402f, win: 0xffd98a, pine: 0x32503c, pine2: 0x54704a, pineN: 0x1d4a4a, pineN2: 0x32685f, leaf: 0x4d6533, leaf2: 0x74823f, leaf3: 0xa9803c, cactus: 0x55734c, flag: 0xc64a22, water: 0x37758c, white: 0xfffdf6, gold: 0xffb454, sheep: 0xfaf4e8, dark: 0x3a322e, cry: 0x9a7bff, cry2: 0x59dbe6, hay: 0xe9bf57, red: 0xe0482e });

  /* ---------- objetos ---------- */
  function pine(m, x, y, z, s, id, a, b, snow) { m.at(x, y, z, R(id, 1) * 6, s); m.lathe(0, 0, 0, [[.24, -.4], [.18, 1.2]], 5, K.trunk); const n = 3 + (R(id, 2) < .4 ? 1 : 0); for (let k = 0; k < n; k++) { const t = k / (n - 1), r = mixn(1.65, .75, t), y0 = .9 + k * 1.15; m.lathe(0, y0, 0, [[r, 0], [r * .42, .95], [0, 1.95]], 7, snow ? (q => q ? K.white : mixc(a, b, t * .6)) : mixc(a, b, t), 8 + k * 14, 24 + k * 18, k); } }
  function tree(m, x, y, z, s, id, a, b) { m.at(x, y, z, R(id, 1) * 6, s); m.lathe(0, 0, 0, [[.3, -.4], [.19, 1], [.15, 2.1]], 6, K.trunk); m.ico(0, 3, 0, 1.45, .85, a, 32, id, .6); m.ico(.95, 2.5, .5, .95, .8, mixc(a, b, .35), 26, id + 1, .6); m.ico(-.85, 3.1, -.5, 1, .8, mixc(a, b, .2), 30, id + 2, .6); m.ico(-.35, 4.05, .1, .95, .8, b, 42, id + 3, .6); m.ico(.5, 3.75, -.45, .8, .8, mixc(a, b, .7), 40, id + 4, .6); }
  function poplar(m, x, y, z, s, id, a, b) { m.at(x, y, z, R(id, 1) * 6, s); m.lathe(0, 0, 0, [[.2, -.4], [.15, 1]], 5, K.trunk); m.lathe(0, .7, 0, [[.35, 0], [.95, 1.1], [.85, 2.8], [.4, 4.3], [0, 5]], 7, k => mixc(a, b, k / 4), 5, 60); }
  function rock(m, x, y, z, s, id, c) { m.at(x, y - .15 * s, z, R(id, 1) * 6, s); m.ico(0, .3, 0, 1, .7, c, 0, id, .6); }
  function tuft(m, x, y, z, s, id, c) { m.at(x, y, z, R(id, 1) * 6, s); for (let k = 0; k < 3; k++) { const a = k * 2.1, q = [Math.cos(a) * .3, .75 + R(id, k) * .4, Math.sin(a) * .3]; m.tri([-.09, 0, k * .1 - .1], [.09, 0, k * .1 - .1], q, c, 0, 40); } }
  function flower(m, x, y, z, id, c) { m.at(x, y, z, R(id, 1) * 6, 1.15); for (let k = 0; k < 3; k++) { const a = R(id, k + 4) * .9 - .45, b = R(id, k + 7) * .9 - .45, h = .32 + R(id, k) * .2; m.quad([a - .13, h, b], [a, h, b + .13], [a + .13, h, b], [a, h, b - .13], c, 18); m.tri([a - .03, 0, b], [a + .03, 0, b], [a, h, b], K.leaf, 0, 18); } }
  function house(m, x, y, z, r, s, id, wall, roof, snow) { m.at(x, y - .3, z, r, s); const w = 3.4 + R(id, 3) * 1.2, d = 2.8, h = 2.2, rh = 1.9; m.box(0, 0, 0, w, h + .3, d, wall); const e = .38, y0 = h + .1, y1 = h + rh + .3, rf = snow ? K.white : roof;
    for (const q of [1, -1]) { m.tri([q * w / 2, h + .3, d / 2], [q * w / 2, h + .3, -d / 2], [q * w / 2, h + rh, 0], wall); m.quad([-w / 2 - e, y0, q * (d / 2 + e)], [w / 2 + e, y0, q * (d / 2 + e)], [w / 2 + e, y1, 0], [-w / 2 - e, y1, 0], q > 0 ? rf : mixc(rf, roof, .3)); m.quad([-w / 2 - e, y0 - .16, q * (d / 2 + e)], [w / 2 + e, y0 - .16, q * (d / 2 + e)], [w / 2 + e, y0, q * (d / 2 + e)], [-w / 2 - e, y0, q * (d / 2 + e)], K.woodD); }
    m.box(w * .25, y0 + .6, -.6, .55, 1.9, .55, K.wall); m.box(-w * .2, .3, d / 2 + .02, .75, 1.35, .06, K.woodD); for (const a of [.12, .33]) m.box(w * a, 1.15, d / 2 + .02, .5, .6, .06, K.win, 255); m.box(w / 2 + .02, 1.1, .2, .06, .65, .55, K.win, 255); }
  function mill(m, x, y, z, s) { m.at(x, y - .3, z, 0, s); m.lathe(0, 0, 0, [[2, 0], [1.7, 1], [1.25, 5.6]], 8, K.wall); m.lathe(0, 5.5, 0, [[1.6, 0], [1.2, .7], [0, 2]], 8, K.roof); m.box(0, .3, 1.75, .9, 1.6, .3, K.woodD); m.box(0, 3.3, 1.42, .5, .7, .2, K.win, 255); }
  function cactus(m, x, y, z, s, id) { m.at(x, y - .2, z, R(id, 1) * 6, s); const c = K.cactus, a = (X, Y, h, r) => m.lathe(X, Y, 0, [[r, 0], [r, h], [r * .6, h + r * .7], [0, h + r]], 6, c); a(0, 0, 2.8, .38); m.box(.55, 1.1, 0, .9, .4, .42, c); a(.95, 1.2, 1, .26); m.box(-.5, 1.6, 0, .8, .36, .4, c); a(-.85, 1.7, .7, .24); }
  function sheep(m, x, y, z, id) { m.at(x, y, z, R(id, 1) * 6, .72); m.ico(0, .85, 0, .8, .78, K.sheep, 0, id, .2); m.box(.85, .85, 0, .5, .5, .4, K.dark); for (const a of [-.35, .35]) for (const b of [-.25, .25]) m.box(a, 0, b, .15, .45, .15, K.dark); }
  function crystal(m, x, y, z, s, id) { m.at(x, y, z, R(id, 1) * 6, s); for (let k = 0; k < 4; k++) { const a = k * 1.7, h = 1.6 + R(id, k) * 2.6, c = k % 2 ? K.cry2 : K.cry; m.lathe(Math.cos(a) * .7 * (k > 0), 0, Math.sin(a) * .7 * (k > 0), [[.2, 0], [.42, h * .3], [0, h]], 5, c, k === 1 ? 255 : 0); } }
  function isle(m, x, y, z, r, id, top, dirt) { m.at(x, y, z, R(id, 1) * 6, r); m.lathe(0, 0, 0, [[0, -1.7], [.35, -1.05], [.8, -.35], [1, -.06]], 8, dirt); m.lathe(0, 0, 0, [[1, -.06], [1.02, .04], [.8, .1], [0, .14]], 8, top); }
  function column(m, x, y, z, s, h, c) { m.at(x, y, z, 0, s); m.box(0, 0, 0, 1.4, .3, 1.4, c); m.lathe(0, .3, 0, [[.52, 0], [.45, h]], 8, c); m.box(0, h + .3, 0, 1.3, .35, 1.3, c); }
  function gate(m, x, y, z, c, roof) { for (const q of [-1, 1]) { m.at(x + q * 5.4, y - 1, z, 0, 1); m.lathe(0, 0, 0, [[2, 0], [1.7, 1], [1.6, 9.4], [2, 9.9], [2, 11.2]], 8, c); m.lathe(0, 11.2, 0, [[2.25, 0], [1.1, 2.3], [0, 4.6]], 8, roof); m.box(0, 6, 1.6, .6, 1.3, .2, K.win, 255);
      m.lathe(0, 15.6, 0, [[.06, 0], [.06, 2.2]], 4, K.woodD); m.tri([0, 17.7, 0], [0, 16.6, 0], [2, 17.2, 0], K.flag, 6, 90); }
    m.at(x, y - 1, z, 0, 1); const A = []; for (let k = 0; k <= 8; k++) { const t = Math.PI * k / 8; A.push([-Math.cos(t) * 3.7, 5 + Math.sin(t) * 2.4]); } for (let k = 0; k < 8; k++) { const a = A[k], b = A[k + 1]; for (const d of [.75, -.75]) m.quad([a[0], a[1], d], [b[0], b[1], d], [b[0], 9, d], [a[0], 9, d], c); m.quad([a[0], a[1], .75], [a[0], a[1], -.75], [b[0], b[1], -.75], [b[0], b[1], .75], c); }
    m.quad([-3.7, 9, .75], [3.7, 9, .75], [3.7, 9, -.75], [-3.7, 9, -.75], c); for (let k = -3; k <= 3; k++) m.box(k * 1.05, 9, .5, .6, .7, .5, c); m.quad([-.9, 8.7, .85], [.9, 8.7, .85], [.9, 5.8, .85], [-.9, 5.8, .85], K.flag, 6); }
  function bridge(m, u) { const n = 14; for (let k = 0; k < n; k++) { const v = u + (k / (n - 1) - .5) * .92, x = RX(v), y = RY(v) + Math.sin(k / (n - 1) * Math.PI) * .5; m.at(x, y - m.y0, -(v - m.u0) * STEP, 0, 1); m.box(0, -.16, 0, 4.5, .3, .6, k % 2 ? K.wood : mixc(K.wood, K.woodD, .3)); for (const q of [-1, 1]) { if (k % 3 === 1) m.box(q * 2.15, .1, 0, .24, 1.15, .24, K.woodD); m.box(q * 2.15, 1.05, 0, .2, .16, .82, K.wood); } } }

  /* peças de xadrez monumentais: perfis de revolução com altura ~1 */
  const FT = [[0, 0], [.4, 0], [.42, .06], [.36, .1], [.36, .14], [.25, .2]];
  const PF = { P: [...FT, [.16, .32], [.12, .5], [.21, .55], [.11, .59], [.17, .65], [.2, .74], [.16, .84], [.07, .91], [0, .92]], R: [...FT, [.2, .34], [.18, .62], [.27, .69], [.28, .88], [.2, .88], [.19, .8], [0, .8]],
    B: [...FT, [.15, .36], [.11, .6], [.2, .64], [.1, .69], [.17, .78], [.17, .86], [.1, .98], [.03, 1.04], [.06, 1.08], [.03, 1.13], [0, 1.14]], Q: [...FT, [.16, .38], [.11, .72], [.21, .76], [.12, .81], [.17, .95], [.24, 1.08], [.14, 1.05], [.12, 1.11], [.06, 1.13], [.07, 1.19], [0, 1.23]],
    K: [...FT, [.17, .38], [.12, .74], [.22, .78], [.13, .83], [.17, .98], [.22, 1.1], [.12, 1.16], [0, 1.18]], N: [...FT, [.27, .26], [0, .28]] };
  function piece(m, k, x, y, z, s, c) { m.at(x, y, z, 0, s); m.lathe(0, 0, 0, PF[k], 12, c);
    if (k === 'R') for (let j = 0; j < 6; j++) { const a = j * 1.0472; m.box(Math.cos(a) * .235, .87, Math.sin(a) * .235, .1, .1, .1, c); }
    if (k === 'Q') for (let j = 0; j < 8; j++) { const a = j * .7854; m.ico(Math.cos(a) * .23, 1.11, Math.sin(a) * .23, .035, 1, c, 0, 1, 0); }
    if (k === 'K') { m.box(0, 1.17, 0, .06, .24, .06, c); m.box(0, 1.27, 0, .18, .06, .06, c); }
    if (k === 'N') { const O = [[-.2, .24], [-.17, .42], [-.06, .58], [-.2, .57], [-.36, .53], [-.43, .6], [-.4, .7], [-.26, .84], [-.12, .97], [-.07, 1.09], [.03, .98], [.17, .86], [.26, .66], [.27, .44], [.24, .24]], w = .13;
      for (const q of [1, -1]) { const ce = [.04, .62, q * .19]; for (let j = 0; j < O.length; j++) { const a = O[j], b = O[(j + 1) % O.length]; m.tri([a[0], a[1], q * w], [b[0], b[1], q * w], ce, c); } m.box(-.17, .78, q * .13, .05, .05, .05, K.dark); }
      for (let j = 0; j < O.length; j++) { const a = O[j], b = O[(j + 1) % O.length]; m.quad([a[0], a[1], w], [b[0], b[1], w], [b[0], b[1], -w], [a[0], a[1], -w], c); } } }
  const RKS = 'PNBRQK', marks = i => (i + 1) % 10 === 0;

  /* ---------- bloco do terreno ---------- */
  const COL = [-120, -92, -72, -57, -45, -36, -28.5, -22, -16.5, -12, -8.5, -5.6, -3, 0, 3, 5.6, 8.5, 12, 16.5, 22, 28.5, 36, 45, 57, 72, 92, 120];
  function build(ci, T) {
    const u0 = ci * CH, y0 = RY(u0), m = new Mesh(), dyn = []; m.u0 = u0; m.y0 = y0; const last = Math.min(T - 1, u0 + CH);
    const Z = u => -(u - u0) * STEP, wx = (s, u) => RX(u) + s, gy = (s, u) => RY(u) + ht(s, u) - y0;
    const rows = CH * 4, pt = (r, c) => { const g = u0 * 4 + r, s0 = COL[c], far = Math.abs(s0) > 6, s = s0 + (far ? (R(g, c) - .5) * Math.min(6, Math.abs(s0) * .16) : 0), u = g / 4 + (far ? (R(c, g + 7) - .5) * .13 : 0); return [wx(s, u), gy(s, u), Z(u), s, u]; };
    let A = COL.map((_, c) => pt(0, c));
    for (let r = 1; r <= rows; r++) { const D = COL.map((_, c) => pt(r, c));
      for (let c = 0; c < COL.length - 1; c++) for (const t of (r + c) % 2 ? [[A[c], A[c + 1], D[c + 1]], [A[c], D[c + 1], D[c]]] : [[A[c], A[c + 1], D[c]], [A[c + 1], D[c + 1], D[c]]]) {
        const s = (t[0][3] + t[1][3] + t[2][3]) / 3, u = (t[0][4] + t[1][4] + t[2][4]) / 3, [ba, bb, bt] = bm(u), k = R(u * 7, s) < bt ? bb : ba, b = B[k]; if (k === 5) continue;
        const e1 = [t[1][0] - t[0][0], t[1][1] - t[0][1], t[1][2] - t[0][2]], e2 = [t[2][0] - t[0][0], t[2][1] - t[0][1], t[2][2] - t[0][2]], nx = e1[1] * e2[2] - e1[2] * e2[1], ny = e1[2] * e2[0] - e1[0] * e2[2], nz = e1[0] * e2[1] - e1[1] * e2[0], up = Math.abs(ny) / (Math.hypot(nx, ny, nz) || 1), h = (t[0][1] + t[1][1] + t[2][1]) / 3 + y0 - RY(u), v = vn(s / 9 + 5, u * 1.4);
        let c2 = mixc(b.g1, b.g2, sst(.3, .7, v)); if (k === 0 && v > .66 && Math.abs(s) > 9 && Math.abs(s) < 34 && h < 6) c2 = b.g3; else if (v < .22) c2 = mixc(c2, b.g3, k === 0 ? .12 : .7);
        if (k === 2 && up < .72) c2 = mixc(b.rock, b.hi, (Math.floor((h + 40) / 1.7) % 3) * .28); else if (k !== 4) { if (up < .74) c2 = mixc(c2, b.rock, sst(.76, .5, up)); if (h > 13) c2 = mixc(c2, b.hi, sst(13, 26, h) * (k === 3 ? up : .7)); }
        const dp = dip(u); if (dp > .35 && Math.abs(s) < 60) c2 = mixc(c2, k === 3 ? b.rock : hx(0xcdb07c), .6);
        m.m = null; m.tri(t[0], t[1], t[2], c2); }
      A = D; }
    /* estrada, com linha central que acende por onde o jogador já passou */
    const q = CH * 8, V = k => u0 + k / 8, ed = (u, s, y) => { const a = (RX(u + .02) - RX(u - .02)) / .4, l = Math.hypot(a, 1); return [RX(u) + s / l, RY(u) - y0 + y, Z(u) + s * a / l]; }; m.m = null;
    for (let k = 0; k < q; k++) { const u = V(k), v = V(k + 1); if (u < 0) continue; if (v > T - 1) break; const d = dom(u), b = env(u); if (dip(u + .06) > .3) { m.quad(ed(u, -.2, .62), ed(u, .2, .62), ed(v, .2, .62), ed(v, -.2, .62), K.gold, 150); continue; }
      if (d > 3) { if (k % 3 === 0) { const w = u + .1; m.at(RX(w), RY(w) - y0 - .5, Z(w), R(k, ci) - .5, 1); m.box(0, 0, 0, 2.6, .5, 1.6, b.road); m.lathe(0, -1, 0, [[0, 0], [.9, 1]], 5, b.edge); m.m = null; } m.quad(ed(u, -.14, .12), ed(u, .14, .12), ed(v, .14, .12), ed(v, -.14, .12), K.gold, 150); continue; }
      m.quad(ed(u, -2.25, .05), ed(u, 2.25, .05), ed(v, 2.25, .05), ed(v, -2.25, .05), b.edge); m.quad(ed(u, -1.8, .12), ed(u, 1.8, .12), ed(v, 1.8, .12), ed(v, -1.8, .12), b.road);
      m.quad(ed(u, -.15, .19), ed(u, .15, .19), ed(v, .15, .19), ed(v, -.15, .19), K.gold, 150);
      for (let j = 0; j < 3; j++) { const s = (R(k + ci * 40, j) - .5) * 3, w = u + R(k, j + 5) * .1, p = ed(w, s, .1); if (Math.abs(s) < .45) continue; m.at(p[0], p[1] + .045, p[2], R(k, j) * 3, .32 + R(j, k) * .22); m.quad([-1, 0, .7], [.8, 0, .9], [1, 0, -.7], [-.8, 0, -.8], mixc(b.road, b.edge, .15 + R(k, j + 9) * .3)); m.m = null; }
      for (const sd of [-1, 1]) if (R(k + ci * 40, 20 + sd) < .62) { const p = ed(u + .05, sd * (2.35 + R(k, sd + 3) * .3), 0); rock(m, p[0], p[1], p[2], .3 + R(k, sd + 8) * .28, k + ci * 41 + sd, mixc(b.stone, b.edge, .25)); m.m = null; } }
    /* construções e marcos */
    const EX = [], free = (s, u, r) => !EX.some(e => Math.hypot(e[0] - s, (e[1] - u) * STEP) < e[2] + r), put = (s, u) => [wx(s, u), gy(s, u), Z(u)];
    for (let i = Math.max(0, u0); i < u0 + CH && i < T; i++) { const k = i + 1, d = dom(i), b = env(i), sd = RX(i) > 0 ? -1 : 1; EX.push([0, i, 4.5]);
      if (marks(i)) { const s = sd * (k % 50 ? 7.7 : 9.2), p = put(s, i + .5); EX.push([s, i + .5, 6]); m.at(p[0], p[1] - 1.2, p[2], .3, 1); if (d > 3) isle(m, p[0], p[1] = RY(i) - y0 - 1, p[2], 5.4, i, b.g2, b.rock); m.at(p[0], p[1] - 1, p[2], .3, 1); m.box(0, 0, 0, 6, 1.9, 6, b.stone); m.box(0, 1.9, 0, 5, .7, 5, mixc(b.stone, b.rock, .2)); dyn.push({ t: 'st', p: RKS[(k / 10) % 6], i, x: p[0], y: p[1] + 1.6, z: p[2], r: sd > 0 ? -.5 : .5 }); }
      if (k % 50 === 0 || (k > 1 && B.some(x => x.u === i))) { const u = i + .62; if (d < 4) { gate(m, RX(u), RY(u) - y0, Z(u), mixc(b.stone, b.rock, .3), d === 0 ? K.roof : d === 1 ? hx(0x2f6f8f) : b.rock); EX.push([-5.4, u, 3.4], [5.4, u, 3.4]); } }
      if (river(i)) { const u = i + .5, y = RY(u) - y0 - 1.5; m.m = null; const n = 16; for (let j = 0; j < n; j++) { const a = -80 + j * 10, c = a + 10, x = RX(u); for (const [za, zb] of [[-6, 0], [0, 6]]) m.quad([x + a, y, Z(u) + zb], [x + c, y, Z(u) + zb], [x + c, y, Z(u) + za], [x + a, y, Z(u) + za], d === 3 ? hx(0x9fd0ea) : d === 1 ? hx(0x2f7f9f) : K.water, 200); } bridge(m, u); EX.push([-6, u, 5], [6, u, 5]); for (let j = 0; j < 16; j++) { const s = (R(i, j) - .5) * 50, z = (R(j, i) < .5 ? -1 : 1) * (.36 + R(i, j + 30) * .1); if (Math.abs(s) < 4) continue; const w = put(s, u + z); rock(m, w[0], w[1], w[2], .5 + R(j, 3) * .9, i * 40 + j, b.rock); } }
      else if (d === 0 && (k % 5 === 3 || k % 5 === 1)) { const n = k % 10 === 3 ? 4 : 2; for (let j = 0; j < n; j++) { const s = sd * (10.4 + j * 4.6 + R(i, j) * 2), u = i + (R(i, j + 4) - .5) * .9 + (j % 2) * .3; if (!free(s, u, 2.4)) continue; const p = put(s, u); house(m, p[0], p[1], p[2], (R(i, j + 8) - .5) * 1.4, .95 + R(j, i) * .3, i * 9 + j, K.wall, j % 2 ? K.roof2 : K.roof); EX.push([s, u, 3]); } }
      else if (d === 1 && k % 6 === 2 || d === 3 && k % 7 === 2) { const s = sd * 9.5, p = put(s, i); house(m, p[0], p[1], p[2], .4, 1.1, i, K.wood, d === 3 ? K.roof2 : hx(0x7a4a3a), d === 3); EX.push([s, i, 3.4]); }
      if (d === 0 && k % 15 === 5) { const s = -sd * 12, p = put(s, i + .3); if (free(s, i + .3, 4)) { mill(m, p[0], p[1], p[2], 1.25); EX.push([s, i + .3, 4]); dyn.push({ t: 'bl', x: p[0], y: p[1] + 7, z: p[2] + 2.3 }); } }
      if (d === 0 && k % 4 === 2) for (let j = 0; j < 5; j++) { const s = -sd * (8 + R(i, j) * 6), u = i + (R(j, i) - .5) * .7; if (free(s, u, 1)) { const p = put(s, u); sheep(m, p[0], p[1], p[2], i * 7 + j); EX.push([s, u, .9]); } }
      if ((d === 0 || d === 2) && k % 7 === 4) dyn.push({ t: 'ba', x: RX(i) + sd * (15 + R(i, 1) * 12), y: RY(i) - y0 + 13 + R(i, 2) * 8, z: Z(i), id: i });
      if (d < 5 && k % 6 === 1) dyn.push({ t: 'bi', x: RX(i), y: RY(i) - y0 + 10 + R(i, 4) * 6, z: Z(i), id: i });
      if (d === 4) for (let j = 0; j < 3; j++) { const s = (R(i, j) < .5 ? -1 : 1) * (11 + R(i, j + 3) * 22), u = i + R(i, j + 6) - .5, r = 2.6 + R(i, j + 9) * 2.6, x = wx(s, u), y = RY(u) - y0 - 4 + R(i, j + 12) * 9; if (!free(s, u, r)) continue; isle(m, x, y, Z(u), r, i * 3 + j, hx(0x9ccf83), b.rock); EX.push([s, u, r]); if (j) { tree(m, x, y + .3, Z(u), .8 + R(j, i) * .4, i + j, K.leaf, K.leaf2); } else for (const a of [-1.3, 0, 1.3]) column(m, x + a, y + .3, Z(u) + a * .6, .6, 4 + a, b.stone); }
      if (d === 5) for (let j = 0; j < 4; j++) { const s = (R(i, j) < .5 ? -1 : 1) * (8 + R(i, j + 3) * 26), u = i + R(i, j + 6) - .5, r = 1.6 + R(i, j + 9) * 2.4, x = wx(s, u), y = RY(u) - y0 - 5 + R(i, j + 12) * 13; isle(m, x, y, Z(u), r, i * 3 + j, b.g2, b.rock); crystal(m, x, y + .2, Z(u), .7 + R(j, i) * .7, i * 5 + j); } }
    /* vegetação: bosques densos nas laterais, clareira perto do caminho */
    const dens = [150, 260, 70, 130, 0, 0];
    for (let j = 0; j < 300; j++) { const id = ci * 311 + j, u = u0 + R(id, 11) * CH, k = R(id, 12) < bm(u)[2] ? bm(u)[1] : bm(u)[0]; if (j >= dens[k] || u > T - 1) continue; const e = Math.pow(R(id, 13), 1.5), s = (R(id, 14) < .5 ? -1 : 1) * (6.6 + e * 58), cl = vn(s / 11 + 70, u * 1.2), q = R(id, 15); if (cl < (k === 1 ? .22 : .4) && Math.abs(s) < 40 || dip(u) > .12 || !free(s, u, 1.4)) continue; const h = ht(s, u); if (h > (k === 2 ? 40 : 26)) continue; const p = put(s, u), z = (.85 + R(id, 16) * .75) * (1 + Math.abs(s) / 90);
      if (k === 0) q < .52 ? tree(m, p[0], p[1], p[2], z, id, mixc(K.leaf, K.leaf2, R(id, 5) * .5), q < .06 ? K.leaf3 : K.leaf2) : q < .8 ? poplar(m, p[0], p[1], p[2], z, id, K.pine, K.leaf2) : q < .9 ? rock(m, p[0], p[1], p[2], z * .9, id, B[0].rock) : pine(m, p[0], p[1], p[2], z, id, K.pine, K.pine2);
      else if (k === 1) q < .86 ? pine(m, p[0], p[1], p[2], z * 1.35, id, K.pineN, K.pineN2) : q < .94 ? rock(m, p[0], p[1], p[2], z, id, B[1].rock) : tree(m, p[0], p[1], p[2], z, id, K.pineN2, K.pine2);
      else if (k === 2) q < .45 ? cactus(m, p[0], p[1], p[2], z, id) : rock(m, p[0], p[1], p[2], z * (.6 + q), id, B[2].rock);
      else if (k === 3) q < .8 ? pine(m, p[0], p[1], p[2], z * 1.2, id, K.pineN, K.pineN2, 1) : rock(m, p[0], p[1], p[2], z * 1.1, id, B[3].rock); }
    for (let j = 0; j < 170; j++) { const id = ci * 523 + j, u = u0 + R(id, 21) * CH, k = dom(u); if (k > 2 || u > T - 1) continue; const s = (R(id, 22) < .5 ? -1 : 1) * (2.8 + Math.pow(R(id, 23), 1.6) * 16); if (dip(u) > .1) continue; const p = put(s, u); if (k === 0 && vn(s / 4, u * 3) > .56) flower(m, p[0], p[1], p[2], id, [K.white, K.gold, K.red, hx(0xc79bff)][Math.floor(vn(s / 8 + 3, u * 1.5) * 4) % 4]); else if (k < 2 || R(id, 24) < .3) tuft(m, p[0], p[1], p[2], .8 + R(id, 25) * .7, id, k === 0 ? K.leaf2 : k === 1 ? K.pineN2 : hx(0xd9a55c)); }
    return { p: new Float32Array(m.p), c: new Uint8Array(m.c), n: m.p.length / 3, dyn, u0, y0 };
  }

  /* ---------- modelos móveis ---------- */
  function models() { const M = {}, mk = (n, f) => { const m = new Mesh(); m.at(0, 0, 0); f(m); M[n] = { p: new Float32Array(m.p), c: new Uint8Array(m.c), n: m.p.length / 3 }; }, W = [1, 1, 1], g = .86, sq = (m, r0, r1, y0, y1, c) => m.lathe(0, 0, 0, [[r0, y0], [r1, y1]], 4, c);
    mk('base', m => { sq(m, 3.05, 3.05, -.6, .5, [g, g, g]); sq(m, 3.05, 2.8, .5, .7, W); sq(m, 2.8, 0, .7, .7, W); });
    mk('step', m => { sq(m, 4.6, 4.6, -.6, .2, [g, g, g]); sq(m, 4.6, 0, .2, .2, W); sq(m, 3.8, 3.8, .2, .55, [g, g, g]); sq(m, 3.8, 0, .55, .55, W); });
    mk('top', m => { sq(m, 2.35, 2.35, .7, .98, [.78, .78, .78]); sq(m, 2.35, 2.15, .98, 1.1, W); sq(m, 2.15, 0, 1.1, 1.1, [.96, .96, .96]); });
    mk('ring', m => { const n = 40; for (let k = 0; k < n; k++) { if (k % 10 > 7) continue; const a = k / n * 6.2832, b = (k + 1) / n * 6.2832, q = (r, t, y) => [Math.cos(t) * r, y, Math.sin(t) * r]; m.quad(q(3.55, a, 0), q(3.55, b, 0), q(3.72, b, 0), q(3.72, a, 0), W, 255); } });
    mk('blades', m => { for (let k = 0; k < 4; k++) { const a = k * 1.5708, q = (r, o, z) => [Math.cos(a) * r - Math.sin(a) * o, Math.sin(a) * r + Math.cos(a) * o, z]; m.quad(q(0, -.1, 0), q(5, -.1, 0), q(5, .1, 0), q(0, .1, 0), K.woodD); m.quad(q(1, .1, .03), q(4.9, .1, .03), q(4.9, 1.15, .03), q(1, 1.15, .03), K.white); } m.ico(0, 0, 0, .4, 1, K.woodD, 0, 1, 0); });
    for (const [nm, a, b] of [['ball0', K.flag, hx(0xe4d8c0)], ['ball1', hx(0x35566f), hx(0xd9c79c)], ['ball2', hx(0xb98a3c), hx(0x7d3526)]]) mk(nm, m => { m.lathe(0, 0, 0, [[.5, 0], [1.6, 1.4], [2.5, 3.2], [2.7, 4.6], [2.1, 6], [1, 6.9], [0, 7.1]], 12, (k, j) => j % 2 ? a : b); m.box(0, -1.9, 0, 1, .8, 1, K.wood); for (const x of [-.4, .4]) for (const z of [-.4, .4]) m.box(x, -1.2, z, .05, 1.3, .05, K.woodD); });
    mk('bird', m => { for (const q of [-1, 1]) { m.tri([0, 0, -.25], [0, 0, .25], [q * .8, .5, 0], K.dark); m.tri([q * .8, .5, -.12], [q * .8, .5, .12], [q * 1.5, .2, .1], K.dark); } });
    for (const k of RKS) mk('s' + k, m => piece(m, k, 0, 0, 0, 1, W));
    /* serras e castelo no horizonte */
    mk('far', m => { for (let l = 0; l < 2; l++) { const n = 26, Zz = -l * 40; let a = null; for (let k = 0; k <= n; k++) { const x = (k / n - .5) * 560, mid = Math.abs(k / n - .5) < .09 ? .5 : 1, h = (22 + R(k, l + 60) * 52 + l * 26) * (k % 2 ? 1 : .55) * mid, p = [x, h, Zz + (R(k, 3) - .5) * 26]; if (a) { const c = l ? [1.14, 1.12, 1.1] : W; m.quad([a[0], -60, Zz + 20], [p[0], -60, Zz + 20], p, a, c); } a = p; } }
      const c = [.86, .86, .92], tw = (x, r, h, z) => { m.lathe(x, 0, z, [[r, -40], [r, h], [r * 1.25, h + 1], [r * 1.25, h + 4]], 8, c); m.lathe(x, h + 4, z, [[r * 1.5, 0], [0, r * 3.6]], 8, [1.25, .72, .56]); m.box(x, h - 6, z + r * .95, 1.2, 3, .4, K.win, 255); };
      m.box(0, -40, 24, 38, 62, 12, c); tw(-19, 5, 30, 26); tw(19, 5, 26, 26); tw(-8, 5.5, 46, 22); tw(9, 4.4, 38, 22); tw(1, 6.5, 60, 14); });
    return M; }

  /* ---------- matrizes ---------- */
  const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
  const nrm = v => { const l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }, crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  function look(e, t) { const f = nrm(sub(t, e)), r = nrm(crs(f, [0, 1, 0])), u = crs(r, f); return { m: new Float32Array([r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, -dot(r, e), -dot(u, e), dot(f, e), 1]), f, r, u }; }
  const persp = (t, a, n, f) => new Float32Array([1 / (t * a), 0, 0, 0, 0, 1 / t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]);
  const ortho = (s, n, f) => new Float32Array([1 / s, 0, 0, 0, 0, 1 / s, 0, 0, 0, 0, 2 / (n - f), 0, 0, 0, (f + n) / (n - f), 1]);
  const mat = (x, y, z, ry, sx, sy, rz) => { const c = Math.cos(ry || 0), s = Math.sin(ry || 0); sx = sx == null ? 1 : sx; sy = sy == null ? sx : sy; if (rz != null) { const a = Math.cos(rz), b = Math.sin(rz); return new Float32Array([a * sx, b * sx, 0, 0, -b * sx, a * sx, 0, 0, 0, 0, sx, 0, x, y, z, 1]); } return new Float32Array([c * sx, 0, -s * sx, 0, 0, sy, 0, 0, s * sx, 0, c * sx, 0, x, y, z, 1]); };

  /* ---------- shaders ---------- */
  const H = '#version 300 es\nprecision highp float;';
  const VS = H + `layout(location=0)in vec3 p;layout(location=1)in vec4 c;uniform mat4 VP,M,LP;uniform float T;out vec3 w;out vec4 k;out vec4 sh;
void main(){vec4 q=M*vec4(p,1.);float a=c.a*255.;if(a>.5&&a<120.){float s=a*.01;q.x+=sin(T*1.25+q.x*.35+q.z*.25)*s*.42;q.z+=cos(T*.9+q.x*.3)*s*.2;}w=q.xyz;k=vec4(c.rgb,a);sh=LP*q;gl_Position=VP*q;}`;
  const FS = H + `precision highp sampler2DShadow;in vec3 w;in vec4 k;in vec4 sh;uniform vec3 E,L,SC,AC,FC,HZ,TN,RK;uniform float T,FD,PZ,GL,FF,PH;uniform sampler2DShadow S;uniform vec3 OR;uniform vec2 RS;out vec4 o;float hh(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float nz(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+1.),f.x),f.y),f.z);}
float shd(){vec3 q=sh.xyz*.5+.5;if(any(greaterThan(abs(q-.5),vec3(.497))))return 1.;float s=0.,e=1./${SM}.;q.z-=.0024;s+=texture(S,q+vec3(-e,-e*.4,0));s+=texture(S,q+vec3(e*.4,-e,0));s+=texture(S,q+vec3(e,e*.4,0));s+=texture(S,q+vec3(-e*.4,e,0));vec2 b=smoothstep(.5,.42,abs(q.xy-.5));return mix(1.,s*.25,b.x*b.y);}
void main(){vec3 N=normalize(cross(dFdx(w),dFdy(w))),V=normalize(E-w);vec3 a=k.rgb*TN;float d=length(E-w),s=1.,e=GL;vec3 c;
if(k.a>195.&&k.a<205.){vec2 q=w.xz+vec2(0.,PH);float r=sin(q.x*.9+T*1.3+sin(q.y*1.7+T)*1.2)*sin(q.y*1.4-T*.8+sin(q.x*.6)*1.5);s=shd();N=normalize(vec3(r*.09,1.,cos(q.x*.7+q.y+T)*.06));float f=pow(1.-max(dot(N,V),0.),3.);c=mix(a*(.45+.5*s)+AC*.12,HZ,f*.75);c+=SC*pow(max(dot(reflect(-V,N),L),0.),60.)*s*1.4+smoothstep(.72,.95,r)*.16;}
else if(k.a>145.&&k.a<155.){float on=smoothstep(PZ-.35,PZ+.35,w.z),fl=.72+.28*sin(w.z*1.6+T*5.);c=mix(a*.0+RK,vec3(1.,.52,.16)*(1.05+fl*.35),on);}
else if(k.a>250.)c=a*(1.05+GL);
else{s=shd();float nr=smoothstep(60.,8.,d);if(nr>.01){vec3 q=w+OR;float g=nz(q*vec3(1.6,2.4,1.6))*.5+nz(q*vec3(5.5,8.,5.5))*.32+nz(q*17.)*.18;a*=1.+(g-.5)*.62*nr;}float n=max(dot(N,L),0.);vec3 h=AC*(.62+.38*N.y);float bk=pow(max(dot(-V,L),0.),3.)*(1.-max(dot(N,V),0.))*.55*s;c=a*(SC*(n*s)+h+SC*bk+e);}
vec3 dr=-V;float g=pow(max(dot(dr,L),0.),5.),f=1.-exp(-pow(d*FD,1.7));f*=FF;c=mix(c,mix(FC,SC*vec3(1.,.93,.82),g*.42),clamp(f,0.,1.));vec2 vq=gl_FragCoord.xy/RS-.5;c*=1.-dot(vq,vq)*.42;c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,.94);c=clamp(c,0.,1.);c=mix(c,c*c*(3.-2.*c),.32);o=vec4(c,1.);}`;
  const VD = H + 'layout(location=0)in vec3 p;uniform mat4 VP,M;void main(){gl_Position=VP*M*vec4(p,1.);}', FD = H + 'void main(){}';
  const VSKY = H + 'out vec2 q;void main(){q=vec2((gl_VertexID<<1&2)*2-1,(gl_VertexID&2)*2-1);gl_Position=vec4(q,1.,1.);}';
  const FSKY = H + `in vec2 q;uniform vec3 X,Y,Z,L,SC,FC,TP,HZ;uniform float T,ST,AU,CX;out vec4 o;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
void main(){vec3 d=normalize(Z+X*q.x+Y*q.y);float y=max(d.y,0.);vec3 c=mix(HZ,TP,pow(smoothstep(0.,.62,y),.62));float s=max(dot(d,L),0.);c+=SC*(pow(s,900.)*2.2+pow(s,60.)*.34+pow(s,7.)*.2);
vec2 g=d.xz/(d.y+.16);if(ST>.02){vec2 p=vec2(atan(d.x,-d.z),d.y)*62.,i=floor(p);float r=h(i),t=length(fract(p)-.5-(vec2(h(i+3.),h(i+7.))-.5)*.6);c+=ST*step(.86,r)*smoothstep(.13,.0,t)*(.55+.45*sin(T*2.+r*60.))*smoothstep(.02,.2,y);}
if(AU>.02){float b=0.;for(int k=0;k<2;k++){float f=float(k),x=d.x*3.+f*1.7,l=.24+f*.1+sin(x*1.6+T*.17+f)*.06+n(vec2(x*2.,T*.12+f))*.07;b+=exp(-max(d.y-l,0.)*7.)*smoothstep(-.02,.012,d.y-l)*(.55+.45*n(vec2(d.x*26.+T*.35,f)));}c+=AU*b*mix(vec3(.16,.95,.62),vec3(.6,.32,1.),smoothstep(.24,.55,d.y))*.62;}
float cl=n(g*vec2(.85,1.7)+vec2(CX+T*.012,0.))*.6+n(g*vec2(2.,4.)+vec2(CX+T*.02,3.))*.4;cl=smoothstep(.52,.8,cl)*smoothstep(.03,.16,d.y)*(1.-ST*.75);c=mix(c,mix(HZ,vec3(1.),.55)+SC*pow(s,5.)*.25,cl*.72);
c=mix(FC,c,smoothstep(-.02,.09,d.y));o=vec4(c,1.);}`;
  /* pontos: ambiente (tipo K) e explosões */
  const VP_ = H + `layout(location=0)in vec4 a;uniform mat4 VP;uniform vec3 E,O;uniform float T,K,PX,Q;out vec4 v;
void main(){vec3 p;float s,al=1.;if(K<10.){vec3 b=vec3(46.,22.,60.),m=vec3(0.);if(K==0.)m=vec3(.5,.25,.2);else if(K==1.)m=vec3(.35,.12,.3);else if(K==2.)m=vec3(2.6,.1,.4);else if(K==3.)m=vec3(.7,-2.6,.3);else m=vec3(.15,.1,0.);
p=a.xyz*b+m*T;p+=vec3(sin(T*.7+a.w*40.),sin(T*.9+a.w*70.)*.5,cos(T*.6+a.w*50.))*(K==1.?1.7:.7);p=mod(p-O,b);p.x-=23.;p.z-=48.;p.y-=2.;s=K==3.?.16+a.w*.14:K==1.?.34:.13+a.w*.08;al=K==1.?pow(max(0.,sin(T*1.7+a.w*90.)),2.):K==3.?.95:.45+.4*sin(T*2.+a.w*60.);
v=K==0.?vec4(1.,.95,.72,al):K==1.?vec4(.86,1.,.45,al):K==2.?vec4(1.,.8,.55,al*.6):K==3.?vec4(1.,1.,1.,al):K==4.?vec4(1.,.95,1.,al):vec4(.75,.82,1.,al);}
else{float t=Q;vec3 d=normalize(a.xyz-.5+vec3(0.,K>10.5?.0:.32,0.));p=O+d*(5.+a.w*7.)*(1.-exp(-t*2.6))*(K>10.5?1.7:1.)+vec3(0.,-3.6*t*t,0.);s=.34*(1.-t*.55);al=1.-smoothstep(.65,1.35,t);v=vec4(mix(vec3(1.,.46,.14),vec3(1.,.9,.55),step(.5,a.w)),al);}
gl_Position=VP*vec4(p,1.);gl_PointSize=min(40.,s*PX/max(gl_Position.w,.1))*step(1.5,gl_Position.w);}`;
  const FP_ = H + 'in vec4 v;out vec4 o;void main(){float d=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,.25,d)*v.a;o=vec4(v.rgb*a,a*.35);}';
  /* luz da casa atual e onda de impacto (aditivo) */
  const VB = H + 'layout(location=0)in vec3 p;uniform mat4 VP,M;out vec3 q;void main(){q=p;gl_Position=VP*M*vec4(p,1.);}';
  const FB = H + 'in vec3 q;uniform vec4 U;uniform float T;out vec4 o;void main(){float r=length(q.xz),a=q.y>.001||r<.99?pow(1.-clamp(q.y,0.,1.),2.2)*(.75+.25*sin(atan(q.z,q.x)*8.+T*1.4)):0.;if(U.w<0.){float x=(r-.55)/.45;a=smoothstep(0.,.75,x)*smoothstep(1.,.85,x)*-U.w;}else a*=U.w;o=vec4(U.rgb*a,0.);}';

  window.Trilha3D = function (cv, opt) {
    const gl = cv.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' }); if (!gl) return null;
    /* compila e liga tudo antes de consultar: assim o driver trabalha nos cinco em paralelo */
    const make = (v, f) => { const p = gl.createProgram(), o = [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].map(([t, s]) => { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); gl.attachShader(p, h); return h; }); gl.linkProgram(p); return { p, o }; };
    const done = ({ p, o }) => { if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw Error(o.map(h => gl.getShaderInfoLog(h)).join('') || gl.getProgramInfoLog(p)); const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0; for (let k = 0; k < n; k++) { const a = gl.getActiveUniform(p, k).name; u[a] = gl.getUniformLocation(p, a); } return { p, u }; };
    let P1, PD, PS, PP, PB; const RAW = [[VS, FS], [VD, FD], [VSKY, FSKY], [VP_, FP_], [VB, FB]].map(x => make(x[0], x[1])), link = () => { [P1, PD, PS, PP, PB] = RAW.map(done); };
    const up = g => { const a = gl.createVertexArray(), b = gl.createBuffer(), c = gl.createBuffer(); gl.bindVertexArray(a); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, g.p, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ARRAY_BUFFER, c); gl.bufferData(gl.ARRAY_BUFFER, g.c, gl.STATIC_DRAW); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.UNSIGNED_BYTE, true, 0, 0); g.p = g.c = null; g.a = a; g.b = [b, c]; return g; };
    const MD = models(); for (const k in MD) up(MD[k]);
    try { link(); } catch (e) { console.warn('trilha', e); return null; }
    const raw = (d, n) => { const a = gl.createVertexArray(), b = gl.createBuffer(); gl.bindVertexArray(a); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, n, gl.FLOAT, false, 0, 0); return a; };
    const NP = 220, ptA = raw(Array.from({ length: NP * 4 }, (_, k) => R(k, 77)), 4), none = gl.createVertexArray();
    const cyl = [], disc = []; for (let k = 0; k < 28; k++) { const a = k / 28 * 6.2832, b = (k + 1) / 28 * 6.2832, x = Math.cos(a), z = Math.sin(a), X = Math.cos(b), Q = Math.sin(b); cyl.push(x, 0, z, X, 0, Q, X, 1, Q, x, 0, z, X, 1, Q, x, 1, z); disc.push(0, 0, 0, x, 0, z, X, 0, Q); }
    const cylA = raw(cyl, 3), disA = raw(disc, 3);
    const sm = gl.createTexture(), fb = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, sm); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SM, SM); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, sm, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.bindFramebuffer(gl.FRAMEBUFFER, null);

    const S = { c: 0, n: 0, T: opt.T || 60000, w: 1, h: 1, pin: 0, jump: 0, intro: 0, kick: 0, q: 1, on: false, dead: false, calm: !!opt.calm };
    const CK = new Map(); let FXL = [], raf = 0, t0 = performance.now(), VPm = null, org = null, shC = null, dirty = true, queued = 0;
    const need = c => { const a = Math.floor((c - 1.9) / CH), b = Math.min(Math.floor((S.T - 1) / CH), Math.floor((c + 1) / CH) + AHEAD); return [a, b]; };
    function chunks() { const [a, b] = need(S.c); for (const [k, g] of CK) if (k < a - 1 || k > b + 1) { gl.deleteVertexArray(g.a); g.b.forEach(x => gl.deleteBuffer(x)); CK.delete(k); }
      /* por quadro monta no máximo um bloco; o que a câmera já alcança sai na hora */
      /* um bloco por quadro, começando pelo da câmera; a névoa cobre os de longe */
      const m = Math.max(a, Math.min(b, Math.floor(S.c / CH))); for (let j = 0; j <= b - a; j++) { const k = m + j <= b ? m + j : m - (m + j - b); if (!CK.has(k)) { CK.set(k, up(build(k, S.T))); dirty = true; shC = null; return true; } } return false; }
    function size(w, h, dpr) { S.w = w; S.h = h; S.dpr = dpr; const d = Math.min(dpr, opt.maxDpr || 2) * S.q; cv.width = Math.round(w * d); cv.height = Math.round(h * d); dirty = true; kick(); }
    function cam(t) { const c = S.c, x = RX(c), y = RY(c), wide = S.w / S.h, k = S.intro, ek = k * k, nx = RX(c + 1.7); org = [x, y, -c * STEP];
      const sway = S.calm ? 0 : Math.sin(t * .23) * .35, dz = wide > 1 ? 15.5 : 17.5, e = [-x * .3 + sway + ek * 10, 11.2 + ek * 26 + (S.calm ? 0 : Math.sin(t * .31) * .18), dz + ek * 34 - S.kick * 2.2], lk = S.look || 0, g = [(nx - x) * .55 - x * .12 + lk * 3.6, (wide > 1 ? .6 : 3) + (RY(c + 1.6) - y) * .45 + Math.abs(lk) * 1.6, -12];
      const V = look(e, g), tn = Math.tan((wide > 1 ? 27 : 28) * Math.PI / 180) * (1 + S.kick * .06); return { e, V, tn, as: wide, m: mul(persp(tn, wide, 1, 620), V.m) }; }
    const rel = (x, y, z) => [x - org[0], y - org[1], z - org[2]];
    function plates() { const o = [], a = Math.max(0, Math.floor(S.c - 2)), b = Math.min(S.T - 1, Math.floor(S.c + 13)); for (let i = a; i <= b; i++) o.push(i); return o; }
    function bind(g) { gl.bindVertexArray(g.a); gl.drawArrays(gl.TRIANGLES, 0, g.n); }
    /* desenha tudo que é sólido; W recebe matriz, tinta e brilho */
    function solids(W, t, sh) { for (const g of CK.values()) { if (sh && g.u0 > S.c + 9) continue; const o = rel(0, g.y0, -g.u0 * STEP); W(mat(o[0], o[1], o[2]), null, 0); bind(g);
        for (const d of g.dyn) { const p = [o[0] + d.x, o[1] + d.y, o[2] + d.z]; if (d.t === 'st') { const dn = d.i < S.n, fr = S.flash && S.flash.i === d.i ? Math.max(0, 1 - (t - S.flash.t) / 1.8) : 0, b = env(d.i); W(mat(p[0], p[1], p[2], d.r, 9.5), dn ? [.98, .64, .3] : mixc(b.stone, b.rock, .12), dn ? .16 + fr * .9 : 0); bind(MD['s' + d.p]); }
          else if (d.t === 'bl') { W(mat(p[0], p[1], p[2], 0, 1.25, 1.25, S.calm ? .4 : t * .55), null, 0); bind(MD.blades); }
          else if (d.t === 'ba') { W(mat(p[0] + Math.sin(t * .13 + d.id) * 3, p[1] + Math.sin(t * .4 + d.id) * .9, p[2], Math.sin(t * .1) * .6, .95), null, .1); bind(MD['ball' + d.id % 3]); }
          else if (!sh) for (let j = 0; j < 5; j++) { const q = t * (2.2) + d.id * 9 + j * 1.5, X = ((q + (j % 3) * 2) % 70) - 35; W(mat(p[0] + X, p[1] + 1.4 * Math.sin(q * .2 + j) + j * .5, p[2] - 6 + (j % 2) * 2.4, 1.57 * 0 + .25, .62, .62 * Math.sin(t * 7 + j * 1.7)), null, 0); bind(MD.bird); } } }
      for (const i of plates()) { const p = rel(RX(i), RY(i), -i * STEP), b = env(i), ms = marks(i), s = ms ? 1.16 : 1, fl = dom(i) > 3 && !S.calm ? Math.sin(t * .9 + i) * .16 : 0, dn = i < S.n, cu = i === S.n, imp = S.hit && S.hit.i === i ? Math.max(0, 1 - (t - S.hit.t) / .5) : 0, y = p[1] + fl - Math.sin(imp * 3.14) * .5; if (dom(i) < 4 && dip(i) > .5) continue;
        const M = mat(p[0], y + (ms ? .3 : 0), p[2], 0, s); if (ms) { W(mat(p[0], y, p[2], 0, 1), mixc(b.stone, b.rock, .16), 0); bind(MD.step); } W(M, b.stone, .1); bind(MD.base); W(M, dn ? [.86, .36, .13] : cu ? [.93, .35, .1] : mixc(b.stone, [1, .97, .92], .4), dn ? .22 : cu ? .3 + (S.calm ? 0 : Math.sin(t * 2.6) * .1) + imp : .16); bind(MD.top); } }
    const sunOf = e => nrm([Math.sin(e.az) * Math.cos(e.el), Math.sin(e.el), -Math.cos(e.az) * Math.cos(e.el)]);
    function draw(now) { const t = (now - t0) / 1000, e = env(S.c + 2), L = sunOf(e), Cm = cam(t); VPm = Cm.m; const ce = [0, 0, -24], lv = look([ce[0] + L[0] * 90, ce[1] + L[1] * 90, ce[2] + L[2] * 90], ce), LP = mul(ortho(50, 10, 190), lv.m);
      gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.depthMask(true);
      if (shC == null || Math.abs(shC - S.c) > .004 || S.hit && t - S.hit.t < .6) { shC = S.c; gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, SM, SM); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(PD.p); gl.uniformMatrix4fv(PD.u.VP, false, LP); solids(M => gl.uniformMatrix4fv(PD.u.M, false, M), t, true); gl.bindFramebuffer(gl.FRAMEBUFFER, null); }
      gl.viewport(0, 0, cv.width, cv.height); gl.clear(gl.DEPTH_BUFFER_BIT | gl.COLOR_BUFFER_BIT);
      const u = P1.u, v3 = (l, a, k) => { k = k == null ? 1 : k; gl.uniform3f(l, a[0] * k, a[1] * k, a[2] * k); }; gl.useProgram(P1.p); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, sm); gl.uniform1i(u.S, 0); gl.uniformMatrix4fv(u.VP, false, VPm); gl.uniformMatrix4fv(u.LP, false, LP); v3(u.E, Cm.e); v3(u.L, L); v3(u.SC, e.sun, e.si); v3(u.AC, e.amb, e.ai); v3(u.FC, e.fog); v3(u.HZ, e.hz); v3(u.RK, mixc(e.road, e.edge, .45)); gl.uniform1f(u.T, t); gl.uniform1f(u.FD, e.fd * (1 - S.intro * .45)); gl.uniform1f(u.PZ, -(S.pin - S.c) * STEP); gl.uniform1f(u.FF, 1); gl.uniform2f(u.RS, cv.width, cv.height); gl.uniform3f(u.OR, org[0], org[1] % 64, org[2] % 64); gl.uniform1f(u.PH, (org[2] % 628.3));
      const W = (M, tn, g) => { gl.uniformMatrix4fv(u.M, false, M); tn ? gl.uniform3f(u.TN, tn[0], tn[1], tn[2]) : gl.uniform3f(u.TN, 1, 1, 1); gl.uniform1f(u.GL, g); };
      solids(W, t, false);
      const rp = rel(RX(S.n), RY(S.n), -S.n * STEP); W(mat(rp[0], rp[1] + .75, rp[2], S.calm ? 0 : t * .7, 1 + (S.calm ? 0 : Math.sin(t * 2.6) * .04)), [1, .62, .26], .25); if (S.jump === 0) bind(MD.ring);
      if (S.c < 4960) { gl.uniform1f(u.FF, .8); W(mat(-Cm.e[0] * .2 - org[0] * .6, -14, -235, 0, 1), e.far, .3); bind(MD.far); }
      gl.useProgram(PS.p); gl.depthFunc(gl.LEQUAL); gl.bindVertexArray(none); const q = PS.u; v3(q.X, Cm.V.r, Cm.tn * Cm.as); v3(q.Y, Cm.V.u, Cm.tn); v3(q.Z, Cm.V.f); v3(q.L, L); v3(q.SC, e.sun); v3(q.FC, e.fog); v3(q.TP, e.top); v3(q.HZ, e.hz); gl.uniform1f(q.T, t); gl.uniform1f(q.ST, e.star); gl.uniform1f(q.AU, e.aur); gl.uniform1f(q.CX, (S.c * .02) % 50); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.depthFunc(gl.LESS);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
      gl.useProgram(PB.p); gl.uniformMatrix4fv(PB.u.VP, false, VPm); gl.uniform1f(PB.u.T, t); if (S.jump === 0) { gl.uniformMatrix4fv(PB.u.M, false, mat(rp[0], rp[1] + .9, rp[2], 0, 2.3, 9)); gl.uniform4f(PB.u.U, 1, .56, .24, .15); gl.bindVertexArray(cylA); gl.drawArrays(gl.TRIANGLES, 0, 168); }
      FXL = FXL.filter(f => t - f.t < f.d); for (const f of FXL) if (f.k === 'w') { const a = (t - f.t) / f.d, p = rel(RX(f.i), RY(f.i), -f.i * STEP); gl.uniformMatrix4fv(PB.u.M, false, mat(p[0], p[1] + .8, p[2], 0, 3 + (1 - Math.pow(1 - a, 3)) * f.r)); gl.uniform4f(PB.u.U, 1, .66, .32, -(1 - a) * .9); gl.bindVertexArray(disA); gl.drawArrays(gl.TRIANGLES, 0, 84); }
      gl.useProgram(PP.p); gl.bindVertexArray(ptA); gl.uniformMatrix4fv(PP.u.VP, false, VPm); gl.uniform1f(PP.u.PX, cv.height / Cm.tn * .5); v3(PP.u.E, Cm.e); gl.uniform1f(PP.u.T, t);
      for (const f of FXL) if (f.k === 'b' && t >= f.t) { const p = rel(RX(f.i), RY(f.i), -f.i * STEP); gl.uniform1f(PP.u.K, f.m ? 11 : 10); gl.uniform3f(PP.u.O, p[0] + f.x, p[1] + 1.4 + f.y, p[2]); gl.uniform1f(PP.u.Q, t - f.t); gl.drawArrays(gl.POINTS, 0, f.n); }
      if (!S.calm) { gl.uniform1f(PP.u.K, e.pt); gl.uniform3f(PP.u.O, org[0] % 46, org[1] % 22, org[2] % 60); gl.drawArrays(gl.POINTS, 0, e.pt === 3 ? NP : 90); }
      gl.depthMask(true); gl.disable(gl.BLEND); opt.onframe && opt.onframe(); }
    /* posição de um ponto do mundo na tela: [x, y, escala, visível] */
    function proj(u, dy, dx) { if (!VPm) return [0, 0, 0, 0]; const p = rel(RX(u) + (dx || 0), RY(u) + (dy || 0), -u * STEP), m = VPm, w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15]; if (w < 2) return [0, 0, 0, 0]; const x = (m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12]) / w, y = (m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13]) / w; return [(x * .5 + .5) * S.w, (.5 - y * .5) * S.h, 20 / w, 1]; }
    let lt = 0, slow = 16, late = 0, busy = 0, tm = 0; let used = performance.now(); const touch = () => { used = performance.now(); }, GAP = opt.mob ? 42 : 33, /* 15 s sem toque: metade dos quadros */ gap = () => performance.now() - used > 15000 ? 83 : GAP, wait = () => { if (S.calm || tm || !S.on) return; tm = setTimeout(() => { tm = 0; amb = true; kick(); }, gap()); }; let amb = false; const kick = () => { if (!raf && S.on && !S.dead) raf = requestAnimationFrame(loop); };
    function loop(now) { raf = 0; if (!S.on || S.dead || document.hidden) return; if (!dirty && !amb && now > busy) { wait(); return; } const dt = now - lt; lt = now; if (!amb && dt < 200) { slow = slow * .93 + dt * .07; if (slow > 27 && S.q > .7 && ++late > 24) { S.q = Math.max(.68, S.q * .85); late = 0; slow = 18; size(S.w, S.h, S.dpr); } } dirty = amb = false; chunks(); draw(now); now < busy || dirty ? kick() : wait(); }
    const vis = () => { touch(); dirty = true; kick(); }; document.addEventListener('visibilitychange', vis); addEventListener('pointerdown', touch, { capture: true, passive: true });
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); S.dead = true; opt.onlost && opt.onlost(); });
    const live = ms => { touch(); busy = Math.max(busy, performance.now() + ms); dirty = true; kick(); }, now = () => (performance.now() - t0) / 1000;
    return { S, size, proj, live, marks, dom, start() { touch(); S.on = true; dirty = true; kick(); }, stop() { S.on = false; cancelAnimationFrame(raf); clearTimeout(tm); raf = tm = 0; }, move(c) { if (c === S.c) return; touch(); S.c = c; dirty = true; kick(); }, render() { while (chunks()); draw(performance.now()); },
      hit(i, big) { const t = now(); S.hit = { i, t }; FXL.push({ k: 'w', i, t, d: big ? 1.3 : .8, r: big ? 26 : 9 }, { k: 'b', i, t, d: 1.4, n: big ? 200 : 70, x: 0, y: 0 }); if (big) { S.flash = { i, t }; for (let k = 0; k < 6; k++) FXL.push({ k: 'b', m: 1, i, t: t + .25 + k * .3, d: 1.7 + k * .3, n: 90, x: (R(i, k) - .5) * 17, y: 9 + R(k, i) * 8 }); } live(big ? 3600 : 1500); },
      dispose() { S.on = false; S.dead = true; cancelAnimationFrame(raf); document.removeEventListener('visibilitychange', vis); removeEventListener('pointerdown', touch, true); const x = gl.getExtension('WEBGL_lose_context'); x && x.loseContext(); } };
  };
})();

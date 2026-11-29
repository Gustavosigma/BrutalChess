# Recorte do set "Tripulacao" a partir da referencia do dono (v2: legibilidade no tabuleiro)
# uso: python3 cutref.py [ref.png] [outdir]   -> outdir/cut/<k>.png (256), outdir/cut_sheet.png, outdir/tripulacao.json
import sys, os, io, json, base64
import numpy as np, scipy.ndimage as nd, cv2
from collections import deque
from PIL import Image, ImageFilter, ImageDraw

REF = sys.argv[1] if len(sys.argv) > 1 else 'ref/tripulacao_ref.png'
OUT = sys.argv[2] if len(sys.argv) > 2 else '.'
im = np.array(Image.open(REF).convert('RGB')).astype(int)
xs = [185, 422, 657, 900, 1145, 1388]; rows = [(40, 456), (495, 902)]
names = ['K', 'Q', 'B', 'N', 'R', 'P']
HW = 140  # meia-largura da janela de recorte (era 128: capas/chapeu encostavam)

# ---- faixas do FUSTE a comprimir (coord. y da ref) : (y0, y1, fator) ----
# corpo mais curto -> cabeca/acessorios maiores na casa. Reamostragem vertical
# da faixa (sem emenda: a faixa eh continua nas pontas).
SHAFT = {
  'wK': [(262, 358, .38)], 'wQ': [(262, 360, .38)], 'wB': [(270, 362, .42)],
  'wP': [(298, 366, .45)],
  'bK': [(705, 795, .42)], 'bQ': [(726, 796, .38)], 'bB': [(694, 740, .40)],
  'bP': [(752, 798, .50)],
}
# base mais achatada (estilo icone compacto); torre fica intacta
for k in ('wK', 'wQ', 'wB', 'wN', 'wP'): SHAFT.setdefault(k, []).append((386, 428, .70))
for k in ('bK', 'bQ', 'bB', 'bN', 'bP'): SHAFT.setdefault(k, []).append((818, 866, .70))
# ---- compressao horizontal do que passa da largura da base (capa, pele, espadas, aba) ----
HSQ = {'wK': .55, 'bK': .45, 'bB': .45, 'bN': .55, 'bR': .6, 'wR': .6, 'bQ': .7, 'wB': 1, 'wP': .7}

def bgmask(c):
  r, g, b = c[..., 0], c[..., 1], c[..., 2]; lum = (r + g + b) / 3
  bgl = (lum > 22) & (lum < 80) & ((b - r) >= 5) & (np.abs(r - g) < 14)
  lab, n = nd.label(bgl)
  edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
  fg = ~np.isin(lab, list(edge))
  lab2, n2 = nd.label(fg); sz = nd.sum(fg, lab2, range(1, n2 + 1)); fg = lab2 == (1 + int(np.argmax(sz)))
  return nd.binary_fill_holes(fg)

def debag_bishop(c, m, y0, x0):
  """remove bolsa + alca do bispo branco. O corpo eh solido de revolucao:
  linhas com alca na metade esquerda sao refeitas 'no torno' a partir de uma
  linha limpa (y=346); depois a metade direita vira espelho da esquerda."""
  c = c.copy(); m = m.copy()
  cols = np.nonzero(m[-12])[0]; ax = (cols.min() + cols.max()) / 2.0; ai = int(round(ax))
  ya, yb = 263 - y0, 402 - y0
  ys = 346 - y0
  def left_w(y):
    xl = np.nonzero(m[y, :ai])[0]; return ax - xl.min() if len(xl) else 0
  Ls = left_w(ys)
  # largura da metade esquerda suavizada (sem a alca saltando p/ fora)
  Ws = np.array([left_w(y) for y in range(ya, ys)], float)
  Ws = np.minimum(Ws, np.maximum.accumulate(Ws[::-1])[::-1])  # corpo so alarga p/ baixo
  for i, y in enumerate(range(ya, ys)):
    L = Ws[i]
    for x in range(0, ai + 1):
      d = ax - x
      if d <= L:
        xs_ = int(round(ax - d * Ls / max(L, 1))); c[y, x] = c[ys, xs_]; m[y, x] = True
      else:
        m[y, x] = False
  for y in range(ya, yb):
    for x in range(ai + 1, m.shape[1]):
      xm = int(round(2 * ax - x))
      if 0 <= xm < m.shape[1]: c[y, x] = c[y, xm]; m[y, x] = m[y, xm]
      else: m[y, x] = False
  return c, m

def mitre_taper(c, m, y0, ya, yb, f0, ax=None):
  """afina o alto da cabeca do bispo (forma de mitra/ogiva)."""
  c = c.copy(); m = m.copy()
  if ax is None:
    cols = np.nonzero(m[-12])[0]; ax = (cols.min() + cols.max()) / 2.0
  w = m.shape[1]; xo = np.arange(w, dtype=float)
  for y in range(ya - y0, yb - y0):
    t = (y - (ya - y0)) / float(yb - ya); f = f0 + (1 - f0) * t ** .8
    src = np.clip(np.round(ax + (xo - ax) / f).astype(int), 0, w - 1)
    out = np.abs(xo - ax) / f > (w / 2)
    c[y] = c[y, src]; m[y] = m[y, src] & ~out
  return c, m

def bishop_slit(c, m, k, y0, x0):
  """corte diagonal classico da mitra, bem marcado."""
  p = Image.fromarray(c.astype(np.uint8)); d = ImageDraw.Draw(p)
  if k == 'wB':  # abaixo dos oculos: borda direita -> centro
    P = [(740, 158), (740, 194), (666, 214), (660, 207)]  # cunha da borda direita ate o centro
    d.polygon([(px - x0, py - y0) for px, py in P], fill=(16, 12, 10))
  else:          # bB: acima do monoculo
    d.line([(706 - x0, 563 - y0), (652 - x0, 600 - y0)], fill=(10, 8, 10), width=7)
    d.line([(706 - x0, 571 - y0), (660 - x0, 603 - y0)], fill=(196, 186, 196), width=3)
  return np.array(p).astype(int), m

def squash_rows(arr, bands, y0):
  """comprime verticalmente faixas (em coords da ref)."""
  parts = []; cur = 0
  for (a, b, f) in sorted(bands):
    a -= y0; b -= y0
    parts.append(arr[cur:a])
    seg = arr[a:b]; nh = max(2, int(round((b - a) * f)))
    parts.append(cv2.resize(seg, (seg.shape[1], nh), interpolation=cv2.INTER_AREA))
    cur = b
  parts.append(arr[cur:])
  return np.concatenate(parts, 0)

def hsqueeze(arr, ax, w0, s):
  """x' = ax + sign*(w0 + (|dx|-w0)*s) para |dx|>w0 : encolhe so o que passa da base."""
  h, w = arr.shape[:2]
  xo = np.arange(w, dtype=np.float32)
  dx = xo - ax; ad = np.abs(dx)
  # mapeamento inverso: destino -> origem
  src = np.where(ad <= w0, xo, ax + np.sign(dx) * (w0 + (ad - w0) / s)).astype(np.float32)
  mapx = np.tile(src, (h, 1)); mapy = np.tile(np.arange(h, dtype=np.float32)[:, None], (1, w))
  return cv2.remap(arr, mapx, mapy, cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=0)

def flatten(rgb, al, K=12, mix=.85):
  """estilo icone 2D: bilateral forte + quantizacao k-means (2-3 tons por regiao)
  + filtro de moda p/ limpar pintinhas + gradiente leve (luz de cima/esquerda)."""
  x = rgb.astype(np.uint8)
  for _ in range(3): x = cv2.bilateralFilter(x, 9, 30, 9)
  m = al > 60
  px = x[m].reshape(-1, 3).astype(np.float32)
  crit = (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 30, .5)
  cv2.setRNGSeed(7)
  _, lab, cen = cv2.kmeans(px, K, None, crit, 3, cv2.KMEANS_PP_CENTERS)
  order = np.argsort(cen.sum(1)); rank = np.empty(K, int); rank[order] = np.arange(K)
  cen = cen[order]; lab = rank[lab.ravel()]
  L = np.full(m.shape, 255, np.uint8); L[m] = lab
  L = cv2.medianBlur(L, 5)   # moda aproximada (rotulos ordenados por luminancia abaixo)
  q = np.zeros_like(x, dtype=float)
  ok = L < K
  q[ok] = cen[L[ok]]
  q[~ok] = x[~ok]
  y = q * mix + x.astype(float) * (1 - mix)
  h, w = m.shape
  gy = np.linspace(1.05, .95, h)[:, None]; gx = np.linspace(1.03, .97, w)[None, :]
  y = y * (gy * gx)[..., None]
  return y.clip(0, 255).astype(np.uint8)

pieces = {}
for ri, (y0, y1) in enumerate(rows):
  for ci, xc in enumerate(xs):
    k = ('w' if ri == 0 else 'b') + names[ci]
    x0 = xc - HW
    c = im[y0:y1, x0:xc + HW].copy(); m = bgmask(c)
    # fecha reentrancias pequenas (ex.: vao crina/ombro do cavalo branco)
    rad = 6 if k[1] == 'N' else 2
    st = nd.generate_binary_structure(2, 1)
    mc = nd.binary_closing(np.pad(m, rad + 2), st, iterations=rad)[rad + 2:-rad - 2, rad + 2:-rad - 2]
    mc = nd.binary_fill_holes(mc)
    new = mc & ~m
    if new.any():  # pixels novos: tinta de contorno (escuro)
      c[new] = (22, 18, 20)
    m = mc
    if k == 'wB': c, m = debag_bishop(c, m, y0, x0)
    if k == 'wB': c, m = mitre_taper(c, m, y0, 124, 170, .55)
    if k == 'bB': c, m = mitre_taper(c, m, y0, 552, 590, .70)
    if k in ('wB', 'bB'): c, m = bishop_slit(c, m, k, y0, x0)
    rgba = np.dstack([c.astype(np.uint8), (m * 255).astype(np.uint8)])
    if k in SHAFT: rgba = squash_rows(rgba, SHAFT[k], y0)
    a = rgba[..., 3] > 127
    ys_, xs_ = np.nonzero(a)
    base = np.nonzero(a[ys_.max() - 10])[0]
    ax = (base.min() + base.max()) / 2.0; w0 = (base.max() - base.min()) / 2.0 + 2
    s = HSQ.get(k, .6)
    if s < 1: rgba = hsqueeze(rgba, ax, w0, s)
    a = rgba[..., 3] > 127
    ys_, xs_ = np.nonzero(a)
    rgba = rgba[ys_.min():ys_.max() + 1, xs_.min():xs_.max() + 1]
    pieces[k] = (rgba, ax - xs_.min())

# ---- montagem na casa ----
C = 512
HF = {'K': .89, 'Q': .87, 'B': .84, 'N': .84, 'R': .78, 'P': .73}  # altura util
XS = 1.22          # era 1.32: menos distorcao de acessorios
WMAX = .90         # largura max (6% de margem de cada lado)
BOT = .055         # margem inferior (base alinhada)
OUTD = 7           # contorno escuro uniforme (px @512)
out = {}
for k, (rgba, ax) in pieces.items():
  h, w = rgba.shape[:2]
  sc = C * HF[k[1]] / h
  if w * sc * XS > C * WMAX: sc = C * WMAX / (w * XS)
  H, W = int(round(h * sc)), int(round(w * sc * XS))
  al = rgba[..., 3]; rgb = flatten(rgba[..., :3], al)
  # suaviza borda do alpha
  al = cv2.GaussianBlur(al, (3, 3), .7)
  # premultiplica p/ redimensionar sem franja
  pm = (rgb.astype(float) * al[..., None] / 255)
  pmr = cv2.resize(pm, (W, H), interpolation=cv2.INTER_AREA)
  alr = cv2.resize(al.astype(float), (W, H), interpolation=cv2.INTER_AREA)
  rgbr = np.where(alr[..., None] > 0, pmr * 255 / np.maximum(alr[..., None], 1), 0).clip(0, 255)
  q = Image.fromarray(np.dstack([rgbr, alr]).astype(np.uint8), 'RGBA')
  a = q.split()[3]
  cv = Image.new('RGBA', (C, C), (0, 0, 0, 0))
  x = int(round(C / 2 - ax * sc * XS)); x = max(int(C * .06), min(x, C - W - int(C * .06)))
  y = C - H - int(C * BOT)
  pad = 24
  ap = Image.new('L', (W + 2 * pad, H + 2 * pad), 0); ap.paste(a, (pad, pad))
  # contorno escuro limpo e uniforme
  ink = ap.point(lambda v: 255 if v > 90 else 0).filter(ImageFilter.MaxFilter(2 * OUTD + 1)).filter(ImageFilter.GaussianBlur(.9))
  inkL = Image.new('RGBA', ap.size, (20, 17, 18, 0)); inkL.putalpha(ink)
  # anel claro sutil nas pretas (fora do contorno escuro)
  if k[0] == 'b':
    ring = ink.point(lambda v: 255 if v > 100 else 0).filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.GaussianBlur(1.2))
    rl = Image.new('RGBA', ap.size, (238, 232, 218, 0)); rl.putalpha(ring.point(lambda v: int(v * .60)))
  # sombra suave
  sh = Image.new('RGBA', ap.size, (0, 0, 0, 0)); sh.putalpha(ink.filter(ImageFilter.GaussianBlur(6)).point(lambda v: int(v * .30)))
  cv.alpha_composite(sh, (x - pad + 3, y - pad + 6))
  if k[0] == 'b': cv.alpha_composite(rl, (x - pad, y - pad))
  cv.alpha_composite(inkL, (x - pad, y - pad))
  cv.alpha_composite(q, (x, y))
  out[k] = cv.resize((256, 256), Image.LANCZOS)

os.makedirs(f'{OUT}/cut', exist_ok=True)
for k, v in out.items(): v.save(f'{OUT}/cut/{k}.png')
sheet = Image.new('RGBA', (256 * 6, 512), (0, 0, 0, 255)); d = ImageDraw.Draw(sheet)
for i in range(12):
  x, y = (i % 6) * 256, (i // 6) * 256
  d.rectangle([x, y, x + 255, y + 255], fill=(240, 217, 181) if (i + i // 6) % 2 == 0 else (181, 136, 99))
for i, k in enumerate(['wK', 'wQ', 'wB', 'wN', 'wR', 'wP', 'bK', 'bQ', 'bB', 'bN', 'bR', 'bP']):
  sheet.alpha_composite(out[k], ((i % 6) * 256, (i // 6) * 256))
sheet.convert('RGB').save(f'{OUT}/cut_sheet.png')
# json (mesmo formato: 12 chaves, webp 192px RGBA)
J = {}
for k in ['wK', 'wQ', 'wR', 'wB', 'wN', 'wP', 'bK', 'bQ', 'bR', 'bB', 'bN', 'bP']:
  b = io.BytesIO(); out[k].resize((192, 192), Image.LANCZOS).save(b, 'WEBP', quality=88, method=6)
  J[k] = 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
json.dump(J, open(f'{OUT}/tripulacao.json', 'w'))
print('ok', {k: len(v) for k, v in J.items()})

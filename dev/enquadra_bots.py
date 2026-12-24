"""Mede cada retrato (av/hd/s/<id>_n.webp) e imprime BCZ: [zoom, x, y] em % do quadro, para todas as cabeças saírem do mesmo
tamanho e no centro do círculo. O pé do desenho nunca sobe: y só empurra para baixo. Uso: python3 dev/enquadra_bots.py [folha.jpg]"""
import glob, json, os, re, sys
import numpy as np
from PIL import Image, ImageDraw
R = os.path.join(os.path.dirname(__file__), '..')
rig = re.search(r'const BCRIG=\{(.*?)\};', open(f'{R}/dev/index.full.html', encoding='utf8').read()).group(1)
QUEIXO = {k: int(v) for k, v in re.findall(r'(\w+):\[(\d+)', rig)}
# queixo (ou ponta da barba curta) dos que não têm rosto animado, em % da altura
QUEIXO |= dict(l_alekhine=79, l_beethoven=99, l_capa=79, l_darwin=82, l_davinci=95, l_don=81, l_dumont=93, l_farmer=91, l_ferro=80, l_galileu=95, l_ki=82, l_morphy=79, l_npc=86,
  l_prodigio=82, l_prof=93, l_shinobi=87, l_sigma=83, l_suntzu=72, l_tesla=77, l_tigre=76, nadia=76, raul=80, sofia=80, hugo=74, m_byte=80, m_nano=84, m_titan=70, glitch=52, r2=56, turbo=60,
  skynet=95, m_atlas=52, gustavo=66)
# topo da cabeça quando chapéu, coque, chifre ou antena esticam o desenho
TOPO = dict(l_mago=20, l_napoleao=12, l_viking=16, m_byte=16, l_suntzu=14, neide=12, lia=14, nina=8, turbo=16, r2=14)
ALVO, MEIO = 62, 46
MAXZ = dict(l_mago=1.02, glitch=1.08, r2=1.08, turbo=1.08, l_streamer=1.12)
FIXO = dict(m_titan=[1, 0, 0])
out = {}
fs = sorted(glob.glob(f'{R}/av/hd/s/*_n.webp'))
for f in fs:
    k = os.path.basename(f)[:-7]
    a = np.asarray(Image.open(f).convert('RGBA').resize((200, 200)))[:, :, 3] > 90
    ys = np.where(a.any(1))[0]
    t = TOPO.get(k, ys[0] / 2)
    c = QUEIXO.get(k, 75)
    # eixo do rosto: meio da silhueta entre a testa e a boca
    L = [np.where(a[y])[0] for y in range(int((t + (c - t) * .35) * 2), int((t + (c - t) * .8) * 2)) if a[y].any()]
    x = np.median([(q[0] + q[-1]) / 4 for q in L])
    z = max(.86, min(MAXZ.get(k, 1.22), ALVO / (c - t)))
    m = 100 - (100 - (t + c) / 2) * z
    y = max(0, MEIO - m)
    out[k] = [round(z, 2), round((50 - x) * z, 1), round(float(y), 1)]
out |= FIXO
print(json.dumps(out, separators=(',', ':')).replace('"', ''))
if len(sys.argv) > 1:
    n, c = 12, 120
    W = Image.new('RGB', (n * c, -(-len(fs) // n) * (c + 14)), '#0c0f14')
    d = ImageDraw.Draw(W)
    M = Image.new('L', (112, 112), 0)
    ImageDraw.Draw(M).ellipse((0, 0, 111, 111), fill=255)
    for i, f in enumerate(fs):
        k = os.path.basename(f)[:-7]
        z, x, y = out[k]
        s = round(112 * z)
        a = Image.open(f).convert('RGBA').resize((s, s))
        b = Image.new('RGB', (112, 112), '#57718a')
        b.paste(a, (round(56 - s / 2 + x * 1.12), round(112 - s + y * 1.12)), a)
        X, Y = i % n * c, i // n * (c + 14)
        W.paste(b, (X, Y), M)
        d.text((X + 4, Y + 112), f'{k} {z}', fill='white')
    W.save(sys.argv[1])

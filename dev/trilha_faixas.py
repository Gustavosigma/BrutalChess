"""Faixas do painel de puzzles no PC: os mesmos objetos da trilha (dev/trilha/<fase>.webp, arte do Kenney) apoiados no chão.
Uso: python3 dev/trilha_faixas.py  ->  dev/trilha/faixa-<n>.webp"""
import json, re
from pathlib import Path
from PIL import Image, ImageDraw
D = Path(__file__).parent
T = (D / 'trilha2d.js').read_text(encoding='utf8')
OBJ = json.loads(re.sub(r'(\w+):', r'"\1":', re.search(r'const OBJ=(\{.*\});', T)[1]))
FASES = ['campos', 'bosque', 'canion', 'picos', 'nuvens', 'estrelas']
# objeto, centro x, altura, afundado: do fundo para a frente
CENA = {
    'campos': [('94', 420, 118), ('62', 590, 150), ('71', 505, 92), ('76', 688, 84), ('52', 455, 48)],
    'bosque': [('60', 455, 136), ('59', 610, 150), ('74', 535, 92), ('41', 688, 142), ('79', 408, 64), ('111', 565, 62)],
    'canion': [('142', 455, 118), ('61', 610, 146), ('51', 535, 84), ('47', 690, 104), ('82', 415, 40)],
    'picos': [('60', 440, 118), ('36', 610, 168), ('74', 520, 88), ('79', 688, 78), ('73', 400, 62)],
    'nuvens': [('67', 475, 104), ('121', 625, 172), ('71', 555, 92), ('76', 695, 80), ('76', 410, 60)],
    'estrelas': [('121', 460, 150), ('92', 615, 176), ('77', 535, 58), ('83', 405, 36), ('73', 695, 70)],
}
for n, k in enumerate(FASES):
    f = re.search(k + r":\{n:'[^']+',g:'(#\w+)',b:'(#\w+)'", T)
    folha = Image.open(D / 'trilha' / f'{k}.webp').convert('RGBA')
    im = Image.new('RGB', (720, 208), f[2])
    ImageDraw.Draw(im).rectangle((0, 172, 720, 208), fill=f[1])
    for o, cx, h in CENA[k]:
        x, y, w, a = OBJ[k]['o'][o][:4]
        p = folha.crop((x, y, x + w, y + a))
        p = p.resize((round(w * h / a), h), Image.LANCZOS)
        im.paste(p, (round(cx - p.width / 2), 186 - h), p)
    im.save(D / 'trilha' / f'faixa-{n}.webp', quality=88, method=6)

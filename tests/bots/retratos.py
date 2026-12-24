"""Retratos dos bots: nenhum acaba em corte reto na lateral. Uso: python3 tests/bots/retratos.py
Falha se a figura encostar na beira do quadro por um trecho reto acima do pé, na expressão normal."""
import glob,os,re,sys
import numpy as np
from PIL import Image
GESTO={'m_titan_n','f_orc_n'}  # armadura e ombro que seguem para fora do quadro no original
mau=[]
for f in sorted(glob.glob('av/hd/*_n.webp')):
    n=os.path.basename(f)[:-5];a=np.array(Image.open(f).convert('RGBA').resize((416,416)).getchannel('A'))>110
    for l in (a[:,:3],a[:,-3:]):
        k=int(l.all(1).sum())
        if k>12 and n not in GESTO:mau.append((n,k))
falta=[]
B=dict(re.findall(r"(\w+):'(\w+)'",re.search(r"BCHD=\{(.*?)\}",open('dev/index.full.html',encoding='utf8').read()).group(1)))
for i,ms in B.items():
    for m in ms:
        for d in ('av/hd','av/hd/s'):
            if i!='custom' and not os.path.exists(f'{d}/{i}_{m}.webp'):falta.append(f'{d}/{i}_{m}')
print('PASS' if not mau else 'FAIL','ombros fechados',mau or '');print('PASS' if not falta else 'FAIL','todas as expressões existem',falta or '')
sys.exit(bool(mau or falta))

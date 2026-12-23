"""Gera as imagens 3D da Início em av/ui. Precisa de: pip install bpy scipy scikit-image pillow (Python 3.13).
Uso: python dev/blender/gerar_inicio.py   (cerca de 15 min em 4 núcleos; pula o que já está em /tmp/bc_inicio)"""
import os,subprocess,sys
from PIL import Image,ImageEnhance
A=os.path.dirname(os.path.abspath(__file__));D=os.path.join(A,'..','..','av','ui');T='/tmp/bc_inicio'
for p in(T,D+'/cena',D+'/p3'):os.makedirs(p,exist_ok=True)
def run(s,*a):
    if not os.path.exists(a[-1] if s=='itens.py' else a[3]):subprocess.run([sys.executable,os.path.join(A,s),*a],check=True)
for luz in('torneio','ouro','luar'):
    for h in'nqkrbp':
        f=f'{T}/{luz}_{h}.png';run('cena.py',h+('v' if luz=='ouro' else ''),luz,'cel',f,'1230','32')
        Image.open(f).convert('RGB').save(f'{D}/cena/{luz}_{h}.webp',quality=84,method=6)
for k in('p','q','n','r','b','k','bau0','bau1','casas0','casas1'):
    f=f'{T}/{k}.png';run('itens.py',k,f);i=Image.open(f)
    if len(k)==1:i=i.crop(i.getbbox());i.thumbnail((200,240));i.save(f'{D}/p3/{k}.webp',quality=88,method=6);continue
    if k=='casas0':i=ImageEnhance.Brightness(i).enhance(1.75)
    i.save(f'{D}/{k}.webp',quality=86,method=6)

"""Bot Personalizado: recorta os 8 estágios direto da arte original (dev/art/robo), em 416 px.
O fundo sai por preenchimento a partir da borda, então o contorno e o encaixe dos ombros ficam inteiros.
Nos estágios 6 e 7 o brilho vira transparência de verdade, sem halo quadrado.
Uso: python3 dev/robo_personalizado.py"""
import os
from collections import deque
import numpy as np
from PIL import Image, ImageFilter
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A=os.path.join(R,'dev','art','robo')

def quadros(nome):
    im=Image.open(os.path.join(A,nome)).convert('RGB');a=np.asarray(im).astype(int)
    # as faixas de moldura são cinza claro; os quadros, quase pretos
    esc=(a.sum(2)<140);col=esc[60:140].mean(0)>.5;L=[];i=None
    for x,v in enumerate(list(col)+[False]):
        if v and i is None:i=x
        if not v and i is not None:
            if x-i>200:L.append((i,x))
            i=None
    out=[]
    for x0,x1 in L:
        m=esc[:, x0+4:x0+14].mean(1)>.5;ys=np.flatnonzero(m);out.append(a[ys[0]+5:ys[-1]-4,x0+5:x1-5])
    return out

def fora(p,bg,tol):
    d=np.abs(p-bg).max(2)<tol;h,w=d.shape;v=np.zeros((h,w),bool)
    q=deque([(0,x) for x in range(w)]+[(y,x) for y in range(h) for x in (0,w-1)])
    while q:
        y,x=q.popleft()
        if 0<=y<h and 0<=x<w and d[y,x] and not v[y,x]:
            v[y,x]=1;q.extend(((y+1,x),(y-1,x),(y,x+1),(y,x-1)))
    return v

NECK=(121,300,185,345) # x0,y0,x1,y1 no quadro original
OMBRO=(41,266)
def recorta(p,brilho):
    bg=np.median(p[:20].reshape(-1,3),0);h,w=p.shape[:2]
    if brilho:
        # o brilho é ciano somado ao fundo: alfa pela sobra de azul, cor sem o fundo
        f=p.astype(float);so=np.clip((f-bg).max(2)/150,0,1);c=~fora(p,bg,96)
        # pescoço, ombros e dedos são escuros como o fundo: fecha as frestas e devolve o resto
        c[NECK[1]:NECK[3],NECK[0]:NECK[2]]=1
        yy,xx=np.mgrid[:h,:w]
        for cx in OMBRO:c|=((xx-cx)/37)**2+((yy-416)/50)**2<1
        c=np.asarray(Image.fromarray((c*255).astype('uint8')).filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.MinFilter(9)))
        c=~fora(np.dstack([c]*3).astype(int),np.array([0,0,0]),128)
        corpo=np.asarray(Image.fromarray((c*255).astype('uint8')).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.8)))/255
        so=np.where(so<.05,0,so)*.8;al=np.maximum(corpo,so)
        rgb=np.where(corpo[...,None]>.9,f,np.clip(bg+(f-bg)/np.maximum(so/.8,.05)[...,None],0,255))
    else:
        m=~fora(p,bg,13)
        # vão entre o braço e a cabeça: mesmo tom do fundo (esverdeado), sem ligação com a borda
        d=(np.abs(p-bg).max(2)<13)&(p[...,0]>=p[...,2]);d=np.asarray(Image.fromarray((d*255).astype('uint8')).filter(ImageFilter.MinFilter(5)).filter(ImageFilter.MaxFilter(7)))>0;m&=~d
        # contorno liso: tira o serrilhado do JPEG antes de suavizar a beira
        g=np.asarray(Image.fromarray((m*255).astype('uint8')).filter(ImageFilter.MedianFilter(9)).filter(ImageFilter.GaussianBlur(2.2)))/255.;al=np.clip((g-.5)/.3,0,1);rgb=p.astype(float)
    return Image.fromarray(np.dstack([rgb,al*255]).clip(0,255).astype('uint8'),'RGBA')

P=quadros('robo_pecas.jpg')+quadros('robo_aura.jpg')
assert len(P)==8,len(P)
for i,p in enumerate(P):
    im=recorta(p,i>5);w,h=im.size
    # quadro pouco maior que a arte: braço e ombro só terminam na beira do retrato, nunca no meio dele
    al=np.asarray(im)[...,3];y0=max(0,np.flatnonzero(al[:, :].max(1)>200)[0]-22)
    # no redondo sobra uma folga dos lados; o braço erguido do estágio 0 encosta na beira direita
    L=345 if i else 330;x0=(w-L)//2 if i else w-2-L;q=im.crop((x0,y0,x0+L,y0+L)).resize((416,416),Image.LANCZOS)
    q.save(os.path.join(R,'av',f'custom_{i}_cut.webp'),quality=90,method=6)
    print(i,p.shape,y0,x0,L)

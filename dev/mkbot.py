import glob,json,colorsys
import numpy as np
from PIL import Image
U={p:glob.glob('/root/.claude/uploads/*/%s-image.jpg'%p)[0] for p in ['80138223','8d7f6493','5f30bce5','6cebd596']}
I1,I2,I3,I4=[Image.open(U[k]).convert('RGB') for k in ['80138223','8d7f6493','5f30bce5','6cebd596']]
def panels(im,xs,w): return [(x,x+w) for x in xs]
P12=[(18,368),(387,737),(755,1105),(1124,1475)]
P34=[(16,332),(348,664),(680,996),(1012,1328)]
def crop12(im,i,y0=95,side=350):
    a,b=P12[i];return im.crop((a,y0,b,y0+side))
def crop4(i,y0=100):
    a,b=P34[i];return I4.crop((a,y0,b,y0+316))
def crop3(i):
    a,b=P34[i];cx=(a+b)//2;bg=I3.getpixel((a+6,110));cv=Image.new('RGB',(400,400),bg);cv.paste(I3.crop((a,150,b,550)),(42,0));return cv
def hue(im,deg,sat_min=.3):
    h=np.array(im.convert('HSV')).astype(np.int32);m=(h[...,1]>sat_min*255)&(h[...,2]>60)
    h[...,0]=np.where(m,(h[...,0]+int(deg/360*255))%256,h[...,0]);return Image.fromarray(h.astype('uint8'),'HSV').convert('RGB')
def save(im,name):im.resize((192,192),Image.LANCZOS).save('av/%s.webp'%name,quality=86,method=6)
# moods n,h,s,t por robô  (img,índice)
SETS={
 'r2':   (0,[(2,2),(2,1),(2,3),(2,0)],'a'),   # azul original, img2
 'turbo':(210,[(1,2),(1,1),(1,3),(1,0)],'a'),  # âmbar, img1
 'skynet':(150,[(4,2),(4,3),(4,2),(4,3)],'a'),# vermelho, aura
 'glitch':(-120,[(3,2),(3,1),(3,0),(3,3)],'a'),# roxo, img3
}
def get(src,i):
    return {1:lambda:crop12(I1,i),2:lambda:crop12(I2,i),3:lambda:crop3(i),4:lambda:crop4(i)}[src]()
for rid,(deg,mp,_) in SETS.items():
    for mood,(src,i) in zip('nhst',mp):
        im=get(src,i)
        if deg:im=hue(im,deg%360)
        save(im,'%s_%s'%(rid,mood))
# custom: 4 níveis de aura
for i in range(4):save(crop4(i),'custom_%d'%i)
ix=json.load(open('av/index.json'))
for rid in SETS:ix[rid]['n']=ix[rid]['h']=ix[rid]['s']=ix[rid]['t']='webp'
ix.pop('custom',None)
json.dump(ix,open('av/index.json','w'),separators=(',',':'),ensure_ascii=False)

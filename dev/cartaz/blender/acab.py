# acabamento de ilustração: massas de cor limpas, traço de nanquim colorido, luz pintada
import OpenEXR,numpy as np,sys,cv2
from PIL import Image
arq,sai=sys.argv[1],sys.argv[2];ch={}
for p in OpenEXR.File(arq).parts:
    for k,v in p.channels.items():ch[k.split('.',1)[1] if '.' in k else k]=v.pixels
def pega(*n):
    for x in n:
        for k in ch:
            if k.startswith(x):return ch[k]
C=pega('Combined')[...,:3].astype('float32');Nn=np.stack([ch['Normal.'+a] for a in 'XYZ'],2).astype('float32');Z=ch['Depth.Z'].squeeze().astype('float32');I=ch['Object Index.X'].squeeze().astype('float32')
if Z.ndim==3:Z=Z[...,0]
if I.ndim==3:I=I[...,0]
H,W=Z.shape;u=H/440
# tom: ombro suave nos claros
C=np.maximum(C,0);C=C/(1+np.maximum(C.max(2,keepdims=True)-.55,0)*.62);C=np.clip(C,0,1);s=np.where(C<=.0031308,C*12.92,1.055*C**(1/2.4)-.055).astype('float32')
# Kuwahara anisotrópico simples (4 quadrantes) para virar pincelada
def kuw(im,r):
    o=np.zeros_like(im);b=np.full(im.shape[:2],1e9,'float32');k=(r+1,r+1);g=im.mean(2)
    for ax in(0,r):
        for ay in(0,r):
            m=cv2.blur(im,k,anchor=(ax,ay));mg=cv2.blur(g,k,anchor=(ax,ay));v=cv2.blur(g*g,k,anchor=(ax,ay))-mg*mg;q=v<b;o[q]=m[q];b[q]=v[q]
    return o
s=kuw(s,max(2,round(3*u)))
# meios-tons em degraus macios: sombra, meia-luz, luz
L=s@np.array([.3,.59,.11],'float32');n=9;q=L**.8*n;fl=np.floor(q);fr=q-fl;fr=np.clip((fr-.5)/.3+.5,0,1);fr=fr*fr*(3-2*fr);L2=((fl+fr)/n)**1.25;s=s*(.35+.65*(L2/np.maximum(L,1e-3)))[...,None]
# traço: contorno entre objetos e dobras
Nn=Nn/np.maximum(np.linalg.norm(Nn,axis=2,keepdims=True),1e-6)
def dif(a,b):return a-b
rx,ry=np.meshgrid(np.arange(W,dtype='float32'),np.arange(H,dtype='float32'));rng=np.random.default_rng(3)
def onda(e):
    a=cv2.resize(rng.normal(size=(max(3,int(H/e)),max(3,int(W/e)))).astype('float32'),(W,H),interpolation=cv2.INTER_CUBIC);return a
d=max(1,round(1.0*u));Sx=lambda a,k:np.roll(a,k,1);Sy=lambda a,k:np.roll(a,k,0)
lz=np.log(np.maximum(Z,.1));ez=np.zeros((H,W),'float32');en=ez.copy();ei=ez.copy()
for S_ in(Sx,Sy):
    ez=np.maximum(ez,np.abs(S_(lz,d)+S_(lz,-d)-2*lz));en=np.maximum(en,1-(S_(Nn,d)*S_(Nn,-d)).sum(2));ei=np.maximum(ei,(S_(I,d)!=I).astype('float32'))
perto=Z<40
t=np.clip((ez-.012)/.03,0,1)*1.0+np.clip((en-.35)/.5,0,1)*.6+ei*.55*(ez>.0025);t=np.clip(t,0,1)*np.where(perto,1,.35)
t[:d+1]=0;t[-d-1:]=0;t[:,:d+1]=0;t[:,-d-1:]=0
t=cv2.GaussianBlur(t,(0,0),.55*u);t=np.clip(t*1.5,0,1)*(.8+.2*np.clip(onda(26*u),-1,1))
wx,wy=onda(38*u)*.55*u,onda(38*u)*.55*u;t=cv2.remap(t,rx+wx,ry+wy,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
tinta=np.clip(cv2.GaussianBlur(s,(0,0),3*u)*np.array([.34,.2,.3],'float32')+np.array([.035,.015,.05],'float32'),0,1);s=s*(1-t[...,None]*.92)+tinta*t[...,None]*.92
# cor: sombras para o violeta, luzes para o mel, mais vivas
L=s@np.array([.3,.59,.11],'float32');g=L[...,None];s=g+(s-g)*1.22;s+=(1-np.clip(g*2.2,0,1))*np.array([.028,.012,.06],'float32');s+=np.clip((g-.45)*1.6,0,1)*np.array([.035,.012,-.05],'float32')
# fachos de luz: [polígono, origem, alcance, cor], em fração da tela
import json
for pol,(ox,oy),al,cor in json.loads(sys.argv[3]) if len(sys.argv)>3 else []:
    m=np.zeros((H,W),'float32');cv2.fillPoly(m,[np.array([(int(a*W),int(b*H)) for a,b in pol],'int32')],1.);m=cv2.GaussianBlur(m,(0,0),9*u)
    dist=np.sqrt(((rx/W-ox)*3.6)**2+(ry/H-oy)**2);m*=np.clip(1-dist/al,0,1)**1.1;s=1-(1-np.clip(s,0,1))*(1-m[...,None]*np.array(cor,'float32'))
# brilho em volta da luz
b=np.clip(s-.78,0,1);b=cv2.GaussianBlur(b,(0,0),14*u)*1.1+cv2.GaussianBlur(b,(0,0),42*u)*1.3;s=1-(1-np.clip(s,0,1))*(1-np.clip(b*np.array([1,.8,.5],'float32'),0,1))
# grão de papel
s*=1+.016*rng.normal(size=(H,W,1)).astype('float32')+.02*onda(5*u)[...,None]
Image.fromarray((np.clip(s,0,1)*255).astype('uint8')).save(sai);print(sai,W,H)

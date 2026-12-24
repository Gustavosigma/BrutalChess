"""Fecha os ombros dos retratos de av/hd que acabavam num corte reto na lateral da folha original.
O desenho não é esticado nem redesenhado: o ombro continua na mesma inclinação e desce em curva, com o contorno da própria arte.
Uso: python3 dev/ombros_bots.py <pasta com os retratos de entrada> [pasta de saída]"""
import cv2,glob,numpy as np,os,sys
from PIL import Image
sys.path.insert(0,os.path.dirname(__file__))
from recorte_bots import mini
S=416
FORA={'f_elfa_h','f_lobo_h','helena_s','l_mago_h','l_mago_n','m_titan_h','r2_t'}  # poses em que a lateral é mão, cabelo ou objeto: ficam como estão
ALTO=('m_atlas','m_titan')       # ombreira de metal: o corte é alto, só arredonda e fecha com contorno
SOLTO={'c_teo':42,'c_nico':38}   # corte longe da beira do quadro: o ombro ganha esta largura para fora
PALETO=('l_darwin_h','hugo_n','hugo_h','l_alekhine_n','l_alekhine_h','l_don_n','l_don_h','l_ferro_n','l_ferro_h','l_prodigio_n')  # o recorte antigo comeu o paletó ou a gravata; volta da arte com fundo
def paleto(n):
    """tira o fundo liso de av/<n>.webp a partir dos cantos de cima, parando no contorno preto"""
    z=2;g=np.array(Image.open(f'av/{n}.webp').convert('RGB').resize((S*z,S*z),Image.LANCZOS));m=np.zeros((S*z+2,S*z+2),np.uint8)
    for p in ((3,3),(S*z-4,3),(3,S*z//2),(S*z-4,S*z//2)):cv2.floodFill(g.copy(),m,p,0,(26,)*3,(26,)*3,4|cv2.FLOODFILL_MASK_ONLY|cv2.FLOODFILL_FIXED_RANGE|(255<<8))
    f=m[1:-1,1:-1]>0;f=cv2.dilate(f.astype(np.uint8),np.ones((3,3),np.uint8));a=cv2.GaussianBlur(255-f*255,(0,0),1.1)
    return Image.fromarray(np.dstack([g,a]),'RGBA').resize((S,S),Image.LANCZOS)
def base(a,x):
    """primeira linha opaca do trecho contínuo que chega ao pé do quadro"""
    c=a[:,x]>110;y=S-1
    if not c[S-3:].any():return S
    while y>0 and (c[y] or y>S-4):y-=1
    return y+1
RAIO={'l_davinci':16}            # a barba cobre o resto do ombro
def lado(im,D=0,alto=95,raio=0):
    """trata o lado esquerdo; devolve a imagem e a altura do corte (0 = nada a fazer)"""
    a=im[...,3];Y=np.array([base(a,x) for x in range(280)]) if alto<100 else np.array([next((y for y in range(200,S-20) if (a[y:y+20,x]>110).all()),S) for x in range(280)])
    e=next((x for x in range(180) if Y[x]<S-6),None)
    if e is None:return im,0
    e+=2;H=S-Y[e]
    # corte de verdade: a lateral desce reta e, logo acima dela, o ombro foge de lado
    l=np.array([np.argmax(r) if r.any() else S for r in a[:,:200]>110]);V=next((k for k in range(S) if l[S-1-k]>e+(2 if alto>100 else 0)),S)
    if V<13 or l[max(S-V-7,0)]-e<4:return im,0
    if e>14 and not D or H>alto:return im,0
    if H<9 or (Y[e:e+14].max()-Y[e:e+14].min())>(40 if alto>100 else 26):return im,0
    if e>0 and Y[e]-Y[e+1]>9:return im,0
    R=raio or (34 if alto>100 else int(np.clip(H*1.15,16,58)));x0=e+(8 if D else R);n=np.arange(e+3,x0) if raio else np.arange(x0,x0+16);m,b=np.polyfit(n,Y[n],1);m=float(np.clip(m,-1.3,0.05));y0=float(np.median(Y[x0-1:x0+2]))
    X=e-D;y1=min(y0-m*(x0-X),S-4.);k=min(R*1.1 if not D else 46,S-y1)
    # reta do ombro, canto em curva, lateral até o pé
    t=np.linspace(0,1,40)[:,None];L=min(x0-X,k);p0=np.array([X+L,y1+m*L]);p1=np.array([X,y1]);p2=np.array([X+(0 if H>70 and not D else 0),y1+k])
    q=np.vstack([[x0,y0],(1-t)**2*p0+2*t*(1-t)*p1+t*t*p2,[X,S+3]])
    # contorno: a arte tem linha escura na borda do ombro?
    lum=im[...,:3].mean(2);xs=np.arange(x0+2,x0+22);d=np.array([[lum[min(Y[x]+i,S-1),x] for i in range(2,22)] for x in xs]);p=np.median(d,0);dentro=np.median(p[11:]);esc=np.where(p<dentro-22)[0]
    w=float(np.clip(esc.max()+2.2,3,7)) if len(esc) and esc.min()<4 else 0
    cor=np.median([im[min(Y[x]+2+int(d[i].argmin()),S-1),x,:3] for i,x in enumerate(xs)],0) if w else None
    z=8;esc_=lambda P:np.round((np.asarray(P)+.5)*z*16).astype(np.int32)
    M=np.zeros((S*z,(x0+1)*z),np.uint8);cv2.fillPoly(M,[esc_(np.vstack([q,[x0+1,S+3],[x0+1,y0]]))],255,cv2.LINE_AA,4);M=cv2.resize(M,(x0+1,S),interpolation=cv2.INTER_AREA).astype(np.float32)/255
    o=im.copy();P=o[:,:x0+1]
    # o que faltava recebe a cor do tecido ao lado (abaixo do contorno e longe da borda do recorte)
    fonte=(P[...,3]>250)&(np.arange(x0+1)[None]>=e+2)&(np.arange(S)[:,None]>=np.append(Y,S)[:x0+1][None]+(w+3 if w else 3))
    if D:
        ref=np.median(im[int(y1)+20:S-3,e+3:e+12,:3].reshape(-1,3),0);P[:,:e+3,:3]=ref;P[...,:3][P[...,3]<250]=ref
    else:
        ix=cv2.distanceTransformWithLabels((~fonte).astype(np.uint8),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL)[1];lut=np.zeros((ix.max()+1,3),np.float32);lut[ix[fonte]]=P[...,:3][fonte]
        alvo=(P[...,3]<=250);P[...,:3][alvo]=lut[ix][alvo]
    # o que está acima do ombro (cabelo, chapéu, mão) não muda
    Z=Y.copy();Z[:e]=Y[e];fica=np.arange(S)[:,None]<Z[:x0+1][None]-8;fica&=im[:,:x0+1,3]>0;M=np.where(fica,im[:,:x0+1,3]/255,M);P[...,:3][fica]=im[:,:x0+1,:3][fica]
    if alto>100:M=np.minimum(M,im[:,:x0+1,3]/255);P[...,:3][alvo]=im[:,:x0+1,:3][alvo]
    P[...,3]=M*255
    if w:
        C=np.zeros((S*z,(x0+1)*z),np.uint8);cv2.polylines(C,[esc_(q)],False,255,int(w*2*z),cv2.LINE_AA,4);C=cv2.resize(C,(x0+1,S),interpolation=cv2.INTER_AREA).astype(np.float32)/255;C[:,-6:]*=np.linspace(1,0,6);C[fica]=0
        P[...,:3]=P[...,:3]*(1-C[...,None])+cor*C[...,None]
    o[:,:x0+1]=P;return o,H
ABRE={'m_nano_n':30,'m_nano_h':30,'l_npc_n':46,'l_dumont_n':20,'l_beethoven_n':20}  # desenho cortado dos dois lados ou descentrado: ganha margem e a ponta cortada fecha arredondada
def abre(im,n):
    p=ABRE[n];x=np.array(im.convert('RGBA').resize((S,S),Image.LANCZOS));T=S+2*p;o=np.zeros((T,T,4),np.uint8);npc=n=='l_npc_n';dx=2*p if npc else p;dy=p if n[0]=='m' else 2*p
    o[dy:dy+S,dx:dx+S][:, :T-dx]=x[:, :T-dx]
    for e in ((0,) if npc else (0,1)):
        c=(x[:,0,3] if not e else x[:,-1,3])>110;y=0
        while y<S:
            if not c[y]:y+=1;continue
            y0=y
            while y<S and c[y]:y+=1
            if y-y0<12:continue
            pe=y>=S-2;h=(y-y0)*(1 if pe else .5);b=min(h*(.5 if pe else .34),p-4 if not npc else 24);cy=(y if pe else (y0+y)/2)+dy;cx=dx+(3 if not e else S-4);z=8
            borda=np.array([18,12,10]);col=np.median(x[y0+(y-y0)//3:y0+2*(y-y0)//3+1,(4 if not e else -6),:3],0)
            for raio,cor in ((0,borda),(99 if n[0]=='m' else 4,col)):
                if raio>min(b,h)-1:continue
                m=np.zeros((T*2,T*2),np.uint8);cv2.ellipse(m,(int(cx*2),int(cy*2)),(int((b-raio+3)*2),int((h-raio)*2)),0,90 if not e else -90,270 if not e else 90,255,-1,cv2.LINE_AA);m=(cv2.resize(m,(T,T),interpolation=cv2.INTER_AREA)/255.)[...,None]
                if not e:m[:,dx+1:]=0
                else:m[:,:dx+S-1]=0
                o[...,:3]=np.where(m>0,o[...,:3]*(1-m)*(o[...,3:]>0)+cor*np.where(o[...,3:]>0,m,1),o[...,:3]);o[...,3]=np.maximum(o[...,3],m[...,0]*255)
    if npc:  # topo do cabelo, que encostava no alto do quadro
        q=np.where(x[2,:,3]>110)[0]+dx;m=np.zeros((T*2,T*2),np.uint8);c=((q[0]+q[-1]),dy*2+6)
        for k,cor in ((0,(18,12,10)),(4,np.median(x[6:10,q[len(q)//4]-dx:q[-len(q)//4]-dx,:3],(0,1)))):
            m[:]=0;cv2.ellipse(m,(int(c[0]),int(c[1])),(int(q[-1]-q[0]-2*k),int(2*(13-k))),0,180,360,255,-1,cv2.LINE_AA);M=(cv2.resize(m,(T,T),interpolation=cv2.INTER_AREA)/255.)[...,None];M[dy+(5 if k else 0):]=0
            o[...,:3]=np.where(M>0,o[...,:3]*(1-M)*(o[...,3:]>0)+np.array(cor)*np.where(o[...,3:]>0,M,1),o[...,:3]);o[...,3]=np.maximum(o[...,3],M[...,0]*255)
    return Image.fromarray(o,'RGBA')
def fecha(im,i):
    D=SOLTO.get(i,0);x=np.array(im.convert('RGBA').resize((S,S),Image.LANCZOS)).astype(np.float32)
    k=170 if i in ALTO else 95;q=RAIO.get(i,0);x,h=lado(x,D,k,q);y,g=lado(x[:,::-1].copy(),D,95 if i=='m_titan' else k,q);return Image.fromarray(y[:,::-1].clip(0,255).astype(np.uint8),'RGBA'),h,g
if __name__=='__main__':
    E=sys.argv[1];O=sys.argv[2] if len(sys.argv)>2 else 'av/hd';os.makedirs(O+'/s',exist_ok=True)
    for f in sorted(glob.glob(E+'/*.webp')):
        n=os.path.basename(f)[:-5]
        if n in FORA or n.startswith(('custom','l_napoleao','l_einstein','l_sherlock')):continue
        P=n in PALETO or n in ABRE;im,h,g=(mini(abre(Image.open(f),n),S),0,0) if n in ABRE else fecha(paleto(n) if P else Image.open(f),n[:-2])
        if not h and not g and not P:continue
        print(n,h,g);im.save(f'{O}/{n}.webp',quality=94,method=4);mini(im,232).save(f'{O}/s/{n}.webp',quality=92,method=4)

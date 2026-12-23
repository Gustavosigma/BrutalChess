# Peças ilustradas da trilha de Aulas: formas por função de distância, luz em faixas suaves (estilo animação).
# uso: python3 dev/pecas.py <pasta de saída> [escala] [peças]
import sys,numpy as np
from PIL import Image
from scipy.interpolate import PchipInterpolator,RegularGridInterpolator
from scipy.ndimage import distance_transform_edt,gaussian_filter,map_coordinates
OUT=sys.argv[1];SC=float(sys.argv[2]) if len(sys.argv)>2 else 1;WHO=sys.argv[3] if len(sys.argv)>3 else 'PNBRQK'
EL=np.radians(31);CE,SE=np.cos(EL),np.sin(EL)
smin=lambda a,b,k:(lambda h:np.minimum(a,b)-h*h*k*.25)(np.maximum(k-np.abs(a-b),0)/k)
smax=lambda a,b,k:-smin(-a,-b,k)
def lathe(P,soft=.018):
    """perfil (z,r) -> distância 3D; cantos levemente arredondados"""
    P=np.array(P,float);n=300;R=np.linspace(0,1.7,int(1.7*n));Z=np.linspace(-.3,4.2,int(4.5*n))
    t=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];u=np.linspace(0,t[-1],6000);z=np.interp(u,t,P[:,0]);r=np.interp(u,t,P[:,1])
    from PIL import ImageDraw
    im=Image.new('L',(len(R),len(Z)));pt=[(0,(P[0,0]+.3)*n)]+[(b*n,(a+.3)*n) for a,b in zip(z,r)]+[(0,(P[-1,0]+.3)*n)]
    ImageDraw.Draw(im).polygon(pt,fill=255);m=np.array(im)>127
    m2=np.c_[m[:,:0:-1],m];d=(distance_transform_edt(~m2)-distance_transform_edt(m2))/n;d=gaussian_filter(d,soft*n)[:,m.shape[1]-1:]
    def f(x,y,z):
        q=np.sqrt(x*x+y*y);return map_coordinates(d,[(z+.3)*n,q*n],order=1,mode='nearest')
    return f
def curve(pts,k=14):
    """suaviza um trecho de perfil"""
    p=np.array(pts,float);t=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))];u=np.linspace(0,t[-1],k*len(p));return [tuple(v) for v in np.c_[PchipInterpolator(t,p[:,0])(u),PchipInterpolator(t,p[:,1])(u)]]
def bulge(z0,z1,r,b,k=16):
    """anel arredondado entre z0 e z1, com raio r e barriga b"""
    a=np.linspace(-np.pi/2,np.pi/2,k);return [((z0+z1)/2+(z1-z0)/2*np.sin(v),r-b+b*np.cos(v)) for v in a]
def sph(x,y,z,c,r):return np.sqrt((x-c[0])**2+(y-c[1])**2+(z-c[2])**2)-r
def ell(x,y,z,c,r):
    a,b,e=(x-c[0])/r[0],(y-c[1])/r[1],(z-c[2])/r[2];k0=np.sqrt(a*a+b*b+e*e);k1=np.sqrt((a/r[0])**2+(b/r[1])**2+(e/r[2])**2)+1e-9;return k0*(k0-1)/k1
def cone(x,y,z,a,b,ra,rb):
    a,b=np.array(a,float),np.array(b,float);ba=b-a;p=(x-a[0],y-a[1],z-a[2]);h=np.clip((p[0]*ba[0]+p[1]*ba[1]+p[2]*ba[2])/(ba@ba),0,1)
    return np.sqrt((p[0]-ba[0]*h)**2+(p[1]-ba[1]*h)**2+(p[2]-ba[2]*h)**2)-(ra+(rb-ra)*h)
def box(x,y,z,c,h,r):
    q=[np.abs(v-w)-k+r for v,w,k in zip((x,y,z),c,h)];return np.sqrt(sum(np.maximum(v,0)**2 for v in q))+np.minimum(np.maximum.reduce(q),0)-r
FOOT=[(0,.86)]+bulge(0,.46,.93,.22)+[(.46,.76),(.49,.715)]
def body(z0,r0,z1,r1):return curve([(z0,r0),(z0+(z1-z0)*.10,r0*.985),(z0+(z1-z0)*.42,r1+(r0-r1)*.42),(z0+(z1-z0)*.76,r1+(r0-r1)*.07),(z1,r1)])
def pawn():
    L=lathe(FOOT+body(.52,.755,1.42,.40)+bulge(1.42,1.64,.62,.11)+[(1.66,.36)]);return lambda x,y,z:smin(L(x,y,z),sph(x,y,z,(0,0,2.08),.56),.07),2.66
def bishop():
    L=lathe(FOOT+body(.52,.755,1.86,.35)+bulge(1.86,2.08,.60,.11)+bulge(2.08,2.22,.44,.07)+curve([(2.24,.34),(2.42,.49),(2.64,.53),(2.92,.40),(3.14,.17),(3.2,.05)])) 
    def f(x,y,z):
        d=L(x,y,z);a=np.radians(38);u=(x-.24)*np.cos(a)+(z-2.88)*np.sin(a);v=-(x-.24)*np.sin(a)+(z-2.88)*np.cos(a)
        cut=np.maximum(np.abs(u*0+(-(x-.27)*np.sin(np.radians(60))+(z-2.86)*np.cos(np.radians(60))))-.055,-(x+.02));cut=np.maximum(cut,-(z-2.52))
        d=smax(d,-cut,.05);return np.minimum(d,sph(x,y,z,(0,0,3.27),.145))
    return f,3.41
def rook():
    L=lathe(FOOT+body(.52,.77,1.72,.56)+bulge(1.72,1.90,.74,.09)+curve([(1.92,.60),(2.02,.70),(2.12,.78)])+[(2.66,.82),(2.7,.79)])
    def f(x,y,z):
        d=L(x,y,z);q=np.sqrt(x*x+y*y);d=smax(d,-np.maximum(q-.56,2.26-z),.05);a=np.arctan2(y,x)+np.pi/6+.0;s=np.pi/3;b=(a+s/2)%s-s/2
        cut=np.maximum(np.maximum(np.abs(q*np.sin(b))-.125,2.40-z),.3-q);return smax(d,-cut,.045)
    return f,2.7
def queen():
    L=lathe(FOOT+body(.52,.755,2.16,.34)+bulge(2.16,2.38,.61,.11)+bulge(2.38,2.52,.45,.07)+curve([(2.54,.36),(2.7,.41),(2.9,.52),(3.02,.59)])+[(3.04,.55)])
    n=7;A=[2*np.pi*(i+.25)/n for i in range(n)]
    def f(x,y,z):
        d=L(x,y,z);q=np.sqrt(x*x+y*y);d=smax(d,-np.maximum(q-(.44+(z-2.9)*.4),2.80-z),.05);B=d*0+9
        for t in A:
            c,s=np.cos(t),np.sin(t);d=smin(d,cone(x,y,z,(.50*c,.50*s,2.94),(.72*c,.72*s,3.34),.17,.06),.06);B=np.minimum(B,sph(x,y,z,(.74*c,.74*s,3.44),.125))
        d=smin(d,sph(x,y,z,(0,0,2.86),.30),.06);return np.minimum(d,B)
    return f,3.55
def king():
    L=lathe(FOOT+body(.52,.77,2.26,.36)+bulge(2.26,2.48,.64,.11)+bulge(2.48,2.62,.48,.07)+curve([(2.64,.38),(2.82,.45),(2.98,.54),(3.10,.59)])+bulge(3.10,3.24,.64,.07)+curve([(3.24,.56),(3.40,.50),(3.52,.34),(3.58,.14)]))
    def f(x,y,z):
        d=L(x,y,z);q=np.sqrt(x*x+y*y);a=np.arctan2(y,x);s=np.pi/4;b=(a+s/2)%s-s/2
        g=np.maximum(np.maximum(np.abs(q*np.sin(b))-.035,z-3.10),2.70-z);d=smax(d,-(np.maximum(g,-(d+.05))),.05)
        
        for w in (np.radians(20),np.radians(110)):
            X=x*np.cos(w)+y*np.sin(w);Y=-x*np.sin(w)+y*np.cos(w);R=np.sqrt((X/1.0)**2+((z-3.16)/.80)**2+1e-9);rb=np.sqrt((R-.575)**2*.7+Y*Y)-.075;d=np.where(z>3.12,smin(d,rb,.03),d)
        d=smin(d,sph(x,y,z,(0,0,3.66),.14),.04);c=np.minimum(box(x,y,z,(0,0,3.96),(.085,.075,.30),.045),box(x,y,z,(0,0,4.0),(.24,.075,.085),.045));return np.minimum(d,c)
    return f,4.22
def knight():
    L=lathe(FOOT+curve([(.52,.755),(.62,.75),(.76,.64)])+[(.8,.2)]);T=np.radians(-24);ct,st=np.cos(T),np.sin(T);W=.80
    def f(x,y,z,parts=False):
        X=x*ct+y*st;Y=(-x*st+y*ct);y1=Y/W
        C=lambda a,b,ra,rb:cone(X,y1,z,(a[0],0,a[1]),(b[0],0,b[1]),ra,rb)*W
        n=C((-.02,.70),(.10,1.16),.68,.62);n=smin(n,C((.10,1.16),(.20,1.74),.62,.54),.14);n=smin(n,C((.20,1.74),(.08,2.30),.54,.43),.14)
        h=C((.0,2.34),(-.56,1.88),.42,.29);h=smin(h,C((-.56,1.88),(-.86,1.58),.29,.265),.10);h=smin(h,C((.02,2.05),(-.20,1.94),.40,.37),.10)
        d=smin(n,h,.10)
        for s in(-1,1):
            e=cone(X,Y,z,(.10,s*.19,2.62),(.06,s*.25,3.06),.15,.03);e=smax(e,-cone(X,Y,z,(-.03,s*.22-.03,2.70),(-.04,s*.27-.03,2.98),.075,.01),.03);d=smin(d,e,.05)
            d=smin(d,ell(X,Y,z,(-.27,s*.275,2.335),(.17,.085,.06)),.06)
            d=smax(d,-ell(X,Y,z,(-1.00,s*.17,1.66),(.06,.07,.045)),.03)
        d=smax(d,-np.maximum(np.abs((z-1.44)-(X+.98)*.62)-.017,X+.62),.03)
        # crina: mechas sobrepostas ao longo do pescoço
        M=d*0+9;K=[(-.26,2.66,.17,.75),(.14,2.70,.20,-.2),(.38,2.50,.25,-.72),(.55,2.16,.27,-1.0),(.66,1.80,.27,-1.18),(.71,1.44,.26,-1.32),(.68,1.12,.22,-1.42)]
        for i,(mx,mz,r,a) in enumerate(K):
            c,s=np.cos(a),np.sin(a);u=(X-mx)*c+(z-mz)*s;v=-(X-mx)*s+(z-mz)*c;M=np.minimum(M,ell(u,Y,v,(0,0,0),(r*1.6,.23,r*.66)))
        d=smin(d,M,.010);d=smin(d,L(x,y,z),.07)
        if parts:
            E=np.minimum(*[ell(X,Y,z,(-.31,s*.335,2.20),(.092,.08,.088)) for s in(-1,1)]);return d,E
        return d
    f.parts=True;return f,2.95
MK=dict(P=pawn,N=knight,B=bishop,R=rook,Q=queen,K=king)
def shade(f,top,pal,W,H,u,cz):
    X,V=np.meshgrid((np.arange(W)+.5-W/2)/u,(H/2-np.arange(H)-.5)/u);X=X.ravel();V=V.ravel()
    ox,oy,oz=X,V*SE-6*CE,V*CE+6*SE+cz;t=np.zeros_like(X);alive=np.ones(len(X),bool);hit=np.zeros(len(X),bool);dmin=np.full(len(X),9.)
    for _ in range(150):
        i=np.flatnonzero(alive)
        if not len(i):break
        d=f(ox[i],oy[i]+t[i]*CE,oz[i]-t[i]*SE);h=d<.0015;hit[i[h]]=1;dmin[i]=np.minimum(dmin[i],d);t[i]+=np.maximum(d*.72,.0012);alive[i[h|(t[i]>11)]]=0
    I=np.flatnonzero(hit);x,y,z=ox[I],oy[I]+t[I]*CE,oz[I]-t[I]*SE;e=.006
    g=np.stack([f(x+e,y,z)-f(x-e,y,z),f(x,y+e,z)-f(x,y-e,z),f(x,y,z+e)-f(x,y,z-e)]);N=g/(np.linalg.norm(g,axis=0)+1e-9)
    # oclusão e sombra própria, ambas suaves
    ao=np.zeros_like(x)
    for k,s in enumerate((.05,.12,.24,.42)):ao+=np.clip((s-np.maximum(f(x+N[0]*s,y+N[1]*s,z+N[2]*s),0))/s,0,1)*(.36,.28,.2,.16)[k]
    Lk=np.array([-.52,-.62,.60]);Lk/=np.linalg.norm(Lk);sh=np.ones_like(x);s=.05
    for _ in range(22):
        q=f(x+N[0]*.02+Lk[0]*s,y+N[1]*.02+Lk[1]*s,z+N[2]*.02+Lk[2]*s);sh=np.minimum(sh,np.clip(7*q/s,0,1));s+=.075
    nl=N.T@Lk;ss=lambda a,b,v:(lambda c:c*c*(3-2*c))(np.clip((v-a)/(b-a),0,1))
    lit=(nl*.5+.5)*(1-.32*(1-sh)*(nl>0))-ao*.36-.02
    S,D,M,LT,HI,RIM=[np.array(c)/255. for c in pal]
    # quatro tons com passagem curta, como pintura de animação, sobre um degradê leve
    c=S[None]+(D-S)[None]*ss(.24,.33,lit)[:,None];c=c+(M-c)*ss(.47,.545,lit)[:,None];c=c+(LT-c)*ss(.685,.755,lit)[:,None]
    c=c*(.93+.09*np.clip(lit,0,1))[:,None]
    v=np.array([0,-CE,SE]);hv=Lk+v;hv/=np.linalg.norm(hv);sp=N.T@hv;c=c+(HI-c)*(ss(.968,.982,sp)*np.clip(sh+.2,0,1)*(1-ao))[:,None]
    # luz de recorte no lado oposto e luz refletida do chão
    fr=1-np.clip(N.T@v,0,1);rim=ss(.56,.72,fr)*ss(.1,.45,N[0]*.9+N[2]*.25);c=c+(RIM-c)*(rim*.75)[:,None]
    if getattr(f,'parts',False):
        E=f(x,y,z,True)[1];k=ss(.012,-.004,E);c=c*(1-k[:,None])+np.array(pal[0])/255.*.38*k[:,None]
    im=np.zeros((W*H,4));im[I,:3]=np.clip(c,0,1);im[I,3]=1;return im.reshape(H,W,4)
IV=[(104,84,100),(163,141,143),(216,199,184),(248,239,223),(255,255,255),(255,236,214)]
GR=[(30,34,42),(45,51,61),(63,71,83),(82,91,105),(112,122,138),(104,116,134)]
if __name__=='__main__':
    SS=2;w,h=int(240*SC)*SS,int(520*SC)*SS;u=w/2.06
    for k in WHO:
        f,top=MK[k]();cz=(h/2/u-SE*.95-.02)/CE   # base encostada embaixo
        for nm,pal in(('w',IV),('d',GR)):
            a=shade(f,top,pal,w,h,u,cz);a[...,:3]*=a[...,3:];im=a.reshape(h//SS,SS,w//SS,SS,4).mean((1,3));al=im[...,3:];im[...,:3]/=np.maximum(al,1e-6)
            Image.fromarray((np.clip(im,0,1)*255+.5).astype('uint8')).save(f'{OUT}/{nm}{k}.png')
            if len(sys.argv)>4:break
        # silhueta de frente, usada como máscara do ícone gravado na casa
        n=192;Y=np.linspace(4.35,-.02,n);X=np.linspace(-1.15,1.15,int(n*2.3/4.37));t=9.
        gx,gz=np.meshgrid(X,Y);best=np.full(gx.shape,9.)
        for y in np.linspace(-1,1,41):best=np.minimum(best,f(gx.ravel(),np.full(gx.size,y),gz.ravel()).reshape(gx.shape))
        a=np.clip(.5-best/(X[1]-X[0]),0,1);a*=np.clip((np.abs(gz-.485)-.022)/.012,0,1);g=np.zeros(gx.shape+(4,),'uint8');g[...,:3]=255;g[...,3]=a*255
        I=Image.fromarray(g);bb=I.getbbox();I.crop((0,bb[1],I.width,n)).save(f'{OUT}/g{k}.png')

import cv2,numpy as np,sys
from PIL import Image
from scipy import ndimage as nd
def lab(a):return cv2.cvtColor((a/255).astype(np.float32),cv2.COLOR_RGB2LAB)
def polyfit(L,m):
    h,w=m.shape;y,x=np.mgrid[0:h,0:w].astype(np.float32);x=x/w-.5;y=y/h-.5
    B=np.stack([np.ones_like(x),x,y,x*x,y*y,x*y,x*x*y,x*y*y,(x*x+y*y)**2],-1)
    A=B[m];return np.stack([B@np.linalg.lstsq(A,L[...,c][m],rcond=None)[0] for c in range(3)],-1)
def matte(rgb,size=256,K=2,hole=False,yellow=False,T=4.2,TL=13):
    im=Image.fromarray(rgb).resize((size*K,size*K),Image.LANCZOS);a=np.array(im).astype(np.float32)
    f=cv2.bilateralFilter(a.astype(np.uint8),7,14,5);L=lab(f.astype(np.float32));N=size*K
    # semente: faixa do topo e laterais altas, sem as linhas claras de recorte
    m=np.zeros((N,N),bool);b=int(N*.045);m[b//3:b]=True;m[b:int(N*.5),b//3:b]=True;m[b:int(N*.5),-b:-b//3]=True
    med=np.median(L[m],0);m&=np.linalg.norm(L-med,axis=2)<14
    light=med[0]>28 or np.hypot(med[1],med[2])>14
    LS=lab(cv2.GaussianBlur(cv2.medianBlur(a.astype(np.uint8),7),(0,0),2.2).astype(np.float32))
    def flood(L,T,m,its=4):
        for it in range(its):
            bg=polyfit(L,m);d=np.linalg.norm((L-bg)*np.array([1,1.35,1.35]),axis=2)
            c=nd.binary_opening(d<T*(1.2 if it<2 else 1),iterations=1);lb,n=nd.label(c)
            ids=np.unique(np.concatenate([lb[2:b,2:-2].ravel(),lb[2:int(N*.6),3],lb[2:int(N*.6),-4]]));m2=np.isin(lb,ids[ids>0])
            if m2.sum()<N*N*.05:break
            m=m2
        return m
    HO=bool(hole);HT=hole if hole>1 else 5
    def clean(m,T):
        fg=~m
        fg[:3]=False;fg[:int(N*.6),:3]=False;fg[:int(N*.6),-3:]=False
        fg=nd.binary_opening(fg,iterations=3);lb,n=nd.label(fg)
        if n>1:
            s=nd.sum(fg,lb,range(1,n+1));fg=np.isin(lb,[i+1 for i,v in enumerate(s) if v>max(s)*.012])
        f2=nd.binary_fill_holes(fg)
        if HO:
            bg=polyfit(L,m);d=np.linalg.norm((L-bg)*np.array([1,1.35,1.35]),axis=2);h,n=nd.label(nd.binary_opening((d<HT)&f2,iterations=3))
            for i in range(1,n+1):
                q=h==i
                if q.sum()>900:f2&=~nd.binary_dilation(q,iterations=2)
        return nd.binary_closing(np.pad(f2,8,mode='edge'),iterations=3)[8:-8,8:-8]
    if yellow:
        g=a.astype(np.uint8).copy();mk=np.zeros((N+2,N+2),np.uint8)
        for y in (.01,.03,.5,.6,.7):
            for x in (4,N-5):
                Y=max(4,int(y*N))
                if g[Y,x].max()>120:cv2.floodFill(g,mk,(x,Y),0,(4,)*3,(4,)*3,4|cv2.FLOODFILL_MASK_ONLY|(1<<8))
        m=nd.binary_closing(mk[1:-1,1:-1]>0,iterations=2);return a,clean(m,0)
    if light:return a,clean(flood(L,TL,m),13)
    f=clean(flood(L,T,m),T);y0=int(N*.62)
    g=nd.binary_closing(np.pad(f,20,mode='edge'),structure=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(19,19)).astype(bool))[20:-20,20:-20]
    f[y0:]=(g if not hole else f)[y0:];return a,f
def finish(a,fg,size,er=2.4,sig=1.7):
    N=fg.shape[0]
    p=np.pad(fg.astype(np.float32),12,mode='edge');p=cv2.GaussianBlur(p,(0,0),sig*1.5);sd=p>.5
    dt=nd.distance_transform_edt(sd)-nd.distance_transform_edt(~sd);al=np.clip((dt-er)/1.8+.5,0,1)[12:-12,12:-12]
    core=dt[12:-12,12:-12]>er+2.2
    idx=nd.distance_transform_edt(~core,return_distances=False,return_indices=True);c=a[idx[0],idx[1]]
    w=np.clip((dt[12:-12,12:-12]-er)/3.0,0,1)[...,None];col=a*w+c*(1-w)
    o=np.dstack([np.clip(col,0,255),al*255]);pm=o.copy();pm[...,:3]*=al[...,None]
    s=cv2.resize(pm,(size,size),interpolation=cv2.INTER_AREA);A=s[...,3:]/255;s[...,:3]=np.where(A>.004,s[...,:3]/np.maximum(A,.004),0)
    return Image.fromarray(np.clip(s,0,255).astype(np.uint8),'RGBA')

def hd(rgba,S):
    """amplia com alfa premultiplicado e afia (shock filter) sem mudar o desenho"""
    x=np.array(rgba).astype(np.float32);al=x[...,3:]/255;pm=np.dstack([x[...,:3]*al,x[...,3]])
    u=cv2.resize(pm,(S,S),interpolation=cv2.INTER_CUBIC);k=S/x.shape[0]
    for i in range(7):
        g=cv2.GaussianBlur(u,(0,0),.55*k);lu=g[...,:3].mean(2)+g[...,3]*.4
        gx=cv2.Sobel(lu,cv2.CV_32F,1,0,ksize=3);gy=cv2.Sobel(lu,cv2.CV_32F,0,1,ksize=3);
        gxx=cv2.Sobel(lu,cv2.CV_32F,2,0,ksize=3);gyy=cv2.Sobel(lu,cv2.CV_32F,0,2,ksize=3);gxy=cv2.Sobel(lu,cv2.CV_32F,1,1,ksize=3)
        q=gx*gx*gxx+2*gx*gy*gxy+gy*gy*gyy
        e=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(3,3));di=cv2.dilate(u,e);er=cv2.erode(u,e);mg=np.clip(np.hypot(gx,gy)/40,0,1)[...,None]
        u=u+.42*mg*np.where(q[...,None]<0,di-u,er-u)
        if i%3==2:u=cv2.GaussianBlur(u,(0,0),.5)
    A=np.clip(u[...,3:]/255,0,1);r=np.where(A>.01,u[...,:3]/np.maximum(A,.01),0)
    return Image.fromarray(np.clip(np.dstack([r,A[...,0]*255]),0,255).astype(np.uint8),'RGBA')

import numpy as np, os, urllib.request, json, base64, io
from PIL import Image, ImageDraw, ImageFilter
SP=os.path.dirname(os.path.abspath(__file__));G=SP+'/gen';os.makedirs(G+'/out',exist_ok=True)
URL='https://azyjlkhpdgafuobyxoax.supabase.co/storage/v1/object/public/asset-images/396ad449-b438-4f09-87df-2920cf0f2add/mcp/%s/u1-e1-0.png'
JOBS={'lia':'b3f50c7a-525e-4661-bc96-6a3175f3b836','nina':'a438d5b6-a08f-4075-9280-74c1d7df1827','tonho':'23857ffd-52fa-4035-af3c-4db7857999ad'}
for k,j in JOBS.items():
    p=f'{G}/{k}.png'
    if not os.path.exists(p):open(p,'wb').write(urllib.request.urlopen(URL%j).read())
def panels_grid(im):
    a=np.array(im.convert('RGB')).astype(int);H,W=a.shape[:2]
    light=(a.min(2)>200)
    cols=light.mean(0)>.85;rows=light.mean(1)>.85
    def runs(v):
        out=[];s=None
        for i,x in enumerate(list(v)+[True]):
            if not x and s is None:s=i
            if x and s is not None:
                if i-s>40:out.append((s,i))
                s=None
        return out
    return [(x0,y0,x1,y1) for (y0,y1) in runs(rows) for (x0,x1) in runs(cols)]
def bgcol(p):
    a=np.array(p.convert('RGB'));return tuple(int(x) for x in np.median(np.concatenate([a[:6].reshape(-1,3),a[:,:6].reshape(-1,3)]),0))
def clean(p):
    # apaga marcas pequenas (louros, peças) nos cantos inferiores, pintando com a cor do fundo
    w,h=p.size;bg=bgcol(p);a=np.array(p.convert('RGB')).astype(int)
    out=p.convert('RGB').copy();d=ImageDraw.Draw(out)
    for (x0,x1) in [(0,int(w*.2)),(int(w*.8),w)]:
        y0,y1=int(h*.55),int(h*.9)
        reg=a[y0:y1,x0:x1];diff=np.abs(reg-np.array(bg)).sum(2)>40
        # só limpa se for uma marca pequena isolada (não o corpo do personagem)
        if 0<diff.mean()<.12:d.rectangle((x0,y0,x1,y1),fill=bg)
    return out
def square(p):
    w,h=p.size;a=np.array(p.convert('RGB')).astype(int);bg=np.array(bgcol(p))
    m=np.abs(a-bg).sum(2)>45;xs=np.where(m[:int(h*.6)].any(0))[0]
    cx=int((xs.min()+xs.max())/2) if len(xs) else w//2
    s=min(w,h);x0=max(0,min(w-s,cx-s//2));return p.crop((x0,h-s,x0+s,h))
def save(k,frames):
    for mood,f in frames.items():
        f=square(clean(f)).resize((256,256),Image.LANCZOS);f.save(f'{G}/out/{k}_{mood}.webp','WEBP',quality=84,method=6)
for k in JOBS:
    im=Image.open(f'{G}/{k}.png');P=panels_grid(im)
    if len(P)!=4:print('panels?',k,P);P=[(0,0,im.width//2,im.height//2),(im.width//2,0,im.width,im.height//2),(0,im.height//2,im.width//2,im.height),(im.width//2,im.height//2,im.width,im.height)]
    P=sorted(P,key=lambda b:(b[1]//50,b[0]))
    fr=[im.crop(b) for b in P];save(k,{'n':fr[0],'h':fr[1],'t':fr[2],'s':fr[3]})
# folhas do usuário: 4 painéis lado a lado
for k,f in [('jade','a_full.png'),('leo','b_full.png')]:
    im=Image.open(SP+'/gem/'+f);P=panels_grid(im);P=sorted(P,key=lambda b:b[0])
    if len(P)!=4:W=im.width//4;P=[(i*W,0,(i+1)*W,im.height) for i in range(4)];print('fallback',k)
    fr=[im.crop(b) for b in P]
    for i in (1,3):
        f=fr[i].convert('RGB');w,h=f.size;A=np.array(f)
        from scipy import ndimage
        y0,y1,x0=int(h*.4),int(h*.82),int(w*.66);R=A[y0:y1,x0:].astype(int);bgr=A[y0:y1,w-4:w-3].astype(int)
        m=np.abs(R-bgr).sum(2)>45;m=ndimage.binary_dilation(m,iterations=3);lab,n=ndimage.label(m)
        for c in range(1,n+1):
            ys,xs=np.where(lab==c)
            if len(ys)<.03*w*h and xs.min()>w*.05:
                for yy,xx in zip(ys,xs):A[y0+yy,x0+xx]=A[y0+yy,w-4]
        fr[i]=Image.fromarray(A)
    save(k,{'n':fr[0],'h':fr[1],'t':fr[2],'s':fr[3]})
save('gustavo',{'n':Image.open(SP+'/gem/c_full.png')})

import glob
for f in sorted(glob.glob(SP+'/fig/*.png')):
    k=os.path.basename(f)[:-4];im=Image.open(f);P=panels_grid(im);P=sorted(P,key=lambda b:b[0])
    if len(P)!=4:W=im.width//4;P=[(i*W,0,(i+1)*W,im.height) for i in range(4)];print('fallback',k)
    fr=[im.crop(b) for b in P];save(k,{'n':fr[0],'h':fr[1],'t':fr[2],'s':fr[3]})
ALL=['lia','nina','tonho','jade','leo','gustavo']+sorted(os.path.basename(f)[:-4] for f in glob.glob(SP+'/fig/*.png'))
sheet=Image.new('RGB',(4*130,len(ALL)*130),(30,30,30))
for i,k in enumerate(ALL):
    for j,m in enumerate('nhts'):
        p=f'{G}/out/{k}_{m}.webp'
        if os.path.exists(p):sheet.paste(Image.open(p).resize((126,126)),(j*130,i*130))
sheet.save(G+'/contact.png');print('ok')

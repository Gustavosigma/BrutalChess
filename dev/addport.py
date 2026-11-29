import json,base64,io,sys,os,numpy as np
from PIL import Image
def runs(v,minw=40):
    out=[];s=None
    for i,x in enumerate(list(v)+[True]):
        if not x and s is None:s=i
        if x and s is not None:
            if i-s>minw:out.append((s,i))
            s=None
    return out
def panels(im):
    a=np.array(im.convert('RGB')).astype(int);light=a.min(2)>200
    cols=runs(light.mean(0)>.85);P=[(x0,0,x1,im.height) for x0,x1 in cols]
    if len(P)!=4:W=im.width//4;P=[(i*W,0,(i+1)*W,im.height) for i in range(4)]
    return [im.crop(b) for b in P]
def trim(p):
    a=np.array(p.convert('RGB')).astype(int);light=a.min(2)>200
    r=[i for i in range(a.shape[0]) if light[i].mean()<.6];c=[j for j in range(a.shape[1]) if light[:,j].mean()<.6]
    p=p.crop((c[0],r[0],c[-1]+1,r[-1]+1));w,h=p.size;s=min(w,h);return p.crop(((w-s)//2,h-s,(w-s)//2+s,h))
def uri(im):b=io.BytesIO();im.convert('RGB').resize((192,192),Image.LANCZOS).save(b,'WEBP',quality=80);return 'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
for path in ['/home/user/brutalchess/avatars.json','/home/user/xeque-lab/avatars.json']:
    d=json.load(open(path))
    for k in sys.argv[1:]:
        fr=[trim(x) for x in panels(Image.open(f'fig2/{k}.png' if os.path.exists(f'fig2/{k}.png') else f'fig/{k}.png'))]
        d[k]={'n':uri(fr[0]),'h':uri(fr[1]),'t':uri(fr[0]),'s':uri(fr[3])}
    json.dump(d,open(path,'w'),separators=(',',':'))
prev=Image.new('RGB',(4*100,len(sys.argv[1:])*100))
for i,k in enumerate(sys.argv[1:]):
    for j,m in enumerate('nhts'):prev.paste(Image.open(io.BytesIO(base64.b64decode(d[k][m].split(',')[1]))).resize((98,98)),(j*100,i*100))
prev.save('gen/newport.png');print('ok')

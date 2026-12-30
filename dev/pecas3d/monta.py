# junta os renders em pieces/<conjunto>.json e boards/*.jpg; contorno escuro fino para a peça clara não sumir na casa clara
import sys,base64,io,json,os
from PIL import Image,ImageFilter,ImageChops
OUT,TAB,REPO=sys.argv[1:4]
from PIL import ImageEnhance
for s in 'clube carrara realeza cristal lapidado nordico perola'.split():
    d={}
    for l in 'wb':
        for k in 'KQRBNP':
            f=f'{OUT}/{s}_{l}{k}.png'
            if not os.path.exists(f): continue
            a=Image.open(f).convert('RGBA');W=a.width
            if l=='w':
                r,g,b,al=a.split();c=ImageEnhance.Brightness(Image.merge('RGB',(r,g,b))).enhance(1.05);a=Image.merge('RGBA',(*c.split(),al))
            # assenta todas na mesma linha, com respiro embaixo, e aumenta as baixas para ler bem no celular
            f={'K':.945,'Q':.975,'B':1.03,'N':1.05,'R':1.12,'P':1.12}[k];x0,y0,x1,y1=a.getchannel('A').point(lambda v:255 if v>40 else 0).getbbox();n=round(W*f);z=a.resize((n,n),Image.LANCZOS)
            a=Image.new('RGBA',(W,W));a.paste(z,(round(W/2-(x0+x1)/2*f),round(W*.962-y1*f)))
            m=a.getchannel('A');o=m.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(1.1))
            t=Image.new('RGBA',a.size,(30,20,14,0) if l=='w' else (0,0,0,0));t.putalpha(o.point(lambda v:int(v*(.8 if l=='w' else .5))))
            a=Image.alpha_composite(t,a).resize((256,256),Image.LANCZOS)
            b=io.BytesIO();a.save(b,'WEBP',quality=88,alpha_quality=95,method=6);d[l+k]='data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
    if len(d)==12: json.dump(d,open(f'{REPO}/pieces/{s}.json','w'));print(s,sum(map(len,d.values()))//1024,'KB')
for t in 'marchetaria latao laca geleira linho malaquita vinho'.split():
    f=f'{TAB}/tab_{t}.png'
    if os.path.exists(f): ImageEnhance.Brightness(Image.open(f).convert('RGB')).enhance({'latao':.9,'geleira':.94}.get(t,1)).save(f'{REPO}/boards/{t}.jpg',quality=84,optimize=True,progressive=True)

# miniaturas das combinações prontas: boards/mini/<conjunto>.webp
import sys,json,base64,io,os
from PIL import Image
R=sys.argv[1];os.makedirs(R+'/boards/mini',exist_ok=True);S=132
for p,t in (('clube','marchetaria'),('carrara','latao'),('realeza','malaquita'),('cristal','geleira'),('nordico','linho'),('lapidado','laca'),('perola','vinho')):
    d=json.load(open(f'{R}/pieces/{p}.json'));b=Image.open(f'{R}/boards/{t}.jpg').convert('RGB').resize((S*8,S*8),Image.LANCZOS).crop((0,0,S*3,int(S*2.25)))
    for k,x,y in (('bN',0,0),('bK',1,0),('bQ',2,0),('wQ',0,1),('wK',1,1),('wN',2,1)):
        a=Image.open(io.BytesIO(base64.b64decode(d[k].split(',')[1]))).convert('RGBA').resize((int(S*1.02),)*2,Image.LANCZOS);b.paste(a,(x*S-1,int(y*S*1.0)+int(S*.12)),a)
    b.save(f'{R}/boards/mini/{p}.webp',quality=84,method=6)

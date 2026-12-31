# camadas.py cena base nome=indice[:variante[:borrão]]... → cartaz/<cena>.webp e camadas recortadas; imprime a posição de cada uma em %
import OpenEXR,numpy as np,sys,cv2,json
from PIL import Image
cena,base,*N=sys.argv[1:];D=__file__.rsplit('/dev/',1)[0]+'/cartaz/';T='/tmp/cen/%s_'%cena;P=[]
Image.open(T+base+'.png').convert('RGB').save(D+cena+'.webp',quality=86,method=6)
for n in N:
    k,r=n.split('=');q=r.split(':');i=q[0];v=q[1] if len(q)>1 else 'a';bo=q[2] if len(q)>2 else .9;I=[p for p in OpenEXR.File(T+v+'.exr').parts if 'Object Index' in p.name()][0].channels;I=list(I.values())[0].pixels.squeeze();a=np.asarray(Image.open(T+v+'.png').convert('RGB'));H,W=I.shape
    m=(np.abs(I-int(i))<.5).astype('uint8')*255;nn,lb,st,_=cv2.connectedComponentsWithStats(m);g=[q for q in range(1,nn) if st[q,4]>=.04*st[1:,4].max()];m=np.isin(lb,g).astype('uint8')*255;m=cv2.dilate(m,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(5,5)));m=cv2.GaussianBlur(m,(0,0),float(bo));y,x=np.nonzero(m>4);b=(max(0,x.min()-1),max(0,y.min()-1),min(W,x.max()+2),min(H,y.max()+2))
    Image.fromarray(np.dstack([a,m])).crop(b).save(D+f'{cena}-{k}.webp',quality=88,method=6);P.append([k,*[round(float(v),2) for v in(b[0]/W*100,b[1]/H*100,(b[2]-b[0])/W*100,(b[3]-b[1])/H*100)]])
print('POS',json.dumps({cena:P}))

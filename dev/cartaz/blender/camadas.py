# camadas.py cena a.exr a.png b.png nome=indice... → cartaz/<cena>.webp e camadas recortadas; imprime a posição de cada uma em %
import OpenEXR,numpy as np,sys,cv2,json
from PIL import Image
cena,exr,A,B,*N=sys.argv[1:];D=__file__.rsplit('/dev/',1)[0]+'/cartaz/';I=[p for p in OpenEXR.File(exr).parts if 'Object Index' in p.name()][0].channels;I=list(I.values())[0].pixels.squeeze();a=np.asarray(Image.open(A).convert('RGB'));H,W=I.shape;Image.open(B).convert('RGB').save(D+cena+'.webp',quality=86,method=6);P=[]
for n in N:
    k,i=n.split('=');m=(np.abs(I-int(i))<.5).astype('uint8')*255;nn,lb,st,_=cv2.connectedComponentsWithStats(m);m=(lb==1+int(np.argmax(st[1:,4]))).astype('uint8')*255;m=cv2.dilate(m,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(5,5)));m=cv2.GaussianBlur(m,(0,0),.9);y,x=np.nonzero(m>4);b=(max(0,x.min()-1),max(0,y.min()-1),min(W,x.max()+2),min(H,y.max()+2));Image.fromarray(np.dstack([a,m])).crop(b).save(D+f'{cena}-{k}.webp',quality=88,method=6);P.append([k,*[round(float(v),2) for v in(b[0]/W*100,b[1]/H*100,(b[2]-b[0])/W*100,(b[3]-b[1])/H*100)]])
print(json.dumps(P))

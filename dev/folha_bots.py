"""Separa as folhas 4x2 do Gustavo (dev/art/bots, fundo transparente) nos retratos de av/hd.
Cada pose sai pelo desenho ligado, não pela linha da grade: braço ou mão perto da pose vizinha não é cortado.
Uso: python3 dev/folha_bots.py [pasta de saída]"""
import cv2,numpy as np,os,sys
from PIL import Image
from scipy import ndimage as nd
sys.path.insert(0,os.path.dirname(__file__))
from recorte import hd
from recorte_bots import mini,amplia
S=416
FOLHA={'l_napoleao':('napoleao','ncthwsfa'),'l_einstein':('einstein','nfthwasc'),'l_sherlock':('sherlock','natcwesh')}
if __name__=='__main__':
    O=sys.argv[1] if len(sys.argv)>1 else 'av/hd';os.makedirs(O+'/s',exist_ok=True)
    for i,(f,ms) in FOLHA.items():
        x=np.array(Image.open(f'dev/art/bots/{f}.png').convert('RGBA'));H,W=x.shape[:2];w,h=W//4,H//2
        for k,m in enumerate(ms):
            cx,y0=k%4*w+w//2,k//4*h;fx=x[y0:y0+h];lb,n=nd.label(fx[...,3]>24)
            cel=np.zeros(n+1);np.add.at(cel,lb[:,k%4*w:k%4*w+w].ravel(),1);tot=np.bincount(lb.ravel(),minlength=n+1);ok=(cel>tot*.6)&(tot>40);ok[0]=False
            a=fx[...,3]*nd.binary_dilation(ok[lb],iterations=1)
            q=np.zeros((h,h,4),np.uint8);l=cx-h//2;c0,c1=max(l,0),min(l+h,W);q[:,c0-l:c1-l]=np.dstack([fx[...,:3],a])[:,c0:c1]
            v=fx[...,3]*ok[lb];fora=v.any(0).nonzero()[0]
            if fora.min()<l or fora.max()>=l+h:print('passou do quadro',i,m,fora.min()-l,fora.max()-l-h)
            # pé da folha com meia transparência: repete a última linha cheia
            q[-3:]=q[-4]
            P=lambda z:(lambda v:np.dstack([v[...,:3]*v[...,3:]/255,v[...,3]]))(np.array(z).astype(np.float32))
            im=Image.fromarray(q,'RGBA');z=(P(hd(im,S))+P(amplia(im,S)))/2;A=z[...,3:]/255
            im=Image.fromarray(np.dstack([np.where(A>.004,z[...,:3]/np.maximum(A,.004),0),z[...,3]]).clip(0,255).astype(np.uint8),'RGBA')
            im.save(f'{O}/{i}_{m}.webp',quality=94,method=4);mini(im,232).save(f'{O}/s/{i}_{m}.webp',quality=92,method=4)

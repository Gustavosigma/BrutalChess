"""Limpa as bordas dos retratos de av/hd e gera as miniaturas da lista em av/hd/s. Lê av/hd e grava em /tmp/w/hd2."""
import cv2,numpy as np,glob,os,sys
from scipy import ndimage as nd
from PIL import Image
os.makedirs('/tmp/w/hd2',exist_ok=True)
ER={'fernanda':9,'yuki':7,'helena':5}
def run(f):
    b=os.path.basename(f);i=b.rsplit('_',1)[0];x=np.array(Image.open(f).convert('RGBA')).astype(np.float32);N=x.shape[0]
    if i=='custom':return x.astype(np.uint8)
    er=ER.get(i,3.2);P=24
    p=np.pad(x[...,3]/255,P,mode='edge');sd=cv2.GaussianBlur(p,(0,0),2.6)>.5
    dt=nd.distance_transform_edt(sd)-nd.distance_transform_edt(~sd);dt=cv2.GaussianBlur(dt.astype(np.float32),(0,0),1.6)[P:-P,P:-P]
    al=np.clip((dt-er)/1.7+.5,0,1)
    core=dt>er+4;idx=nd.distance_transform_edt(~core,return_distances=False,return_indices=True);c=x[idx[0],idx[1],:3]
    w=np.clip((dt-er-.5)/4,0,1)[...,None];rgb=x[...,:3]*w+c*(1-w)
    return np.dstack([rgb,al*255]).clip(0,255).astype(np.uint8)
def rs(o,S):
    o=o.astype(np.float32);a=o[...,3:]/255;pm=np.dstack([o[...,:3]*a,o[...,3]]);s=cv2.resize(pm,(S,S),interpolation=cv2.INTER_AREA);A=s[...,3:]/255
    return Image.fromarray(np.dstack([np.where(A>.004,s[...,:3]/np.maximum(A,.004),0),s[...,3]]).clip(0,255).astype(np.uint8),'RGBA')
if __name__=='__main__':
    os.makedirs('/tmp/w/hd2/s',exist_ok=True)
    for f in sorted(glob.glob('av/hd/*.webp')):
        o=run(f);b=os.path.basename(f);Image.fromarray(o,'RGBA').save('/tmp/w/hd2/'+b,quality=90,method=4);rs(o,232).save('/tmp/w/hd2/s/'+b,quality=88,method=4)

import sys,numpy as np
from PIL import Image
src=sys.argv[1];out=sys.argv[2]
im=Image.open(src).convert('RGBA');a=np.array(im).astype(float);H,W=a.shape[:2]
y=np.arange(H)[:,None]/H
cut0,cut1=float(sys.argv[3]) if len(sys.argv)>3 else .66,float(sys.argv[4]) if len(sys.argv)>4 else .74
hm=np.clip((cut1-y)/(cut1-cut0),0,1)          # cabeça: some embaixo
bm=np.clip((y-cut0+.04)/(cut1-cut0),0,1)       # corpo: some em cima (sobreposição suave)
head=a.copy();head[...,3]*=hm[:,0][:,None];body=a.copy();body[...,3]*=bm[:,0][:,None]
Image.fromarray(head.astype(np.uint8)).save(out+'_head.png');Image.fromarray(body.astype(np.uint8)).save(out+'_body.png');print(W,H)

from PIL import Image,ImageFilter,ImageDraw
import numpy as np
from collections import deque
im=np.array(Image.open('ref/piratas2_full.png').convert('RGB')).astype(int)
xs=[185,422,657,900,1145,1388];rows=[(40,456),(495,900)]
names=['K','Q','B','N','R','P']
out={}
for ri,(y0,y1) in enumerate(rows):
  for ci,xc in enumerate(xs):
    x0,x1=xc-128,xc+128
    c=im[y0:y1,x0:x1];h,w,_=c.shape
    r,g,b=c[...,0],c[...,1],c[...,2];lum=(r+g+b)/3
    bgl=(lum>22)&(lum<80)&((b-r)>=5)&(np.abs(r-g)<14)
    seen=np.zeros((h,w),bool);q=deque()
    for x in range(w):
      for y in (0,h-1):
        if bgl[y,x]:seen[y,x]=1;q.append((y,x))
    for y in range(h):
      for x in (0,w-1):
        if bgl[y,x] and not seen[y,x]:seen[y,x]=1;q.append((y,x))
    while q:
      y,x=q.popleft()
      for dy,dx in((1,0),(-1,0),(0,1),(0,-1)):
        ny,nx=y+dy,x+dx
        if 0<=ny<h and 0<=nx<w and not seen[ny,nx] and bgl[ny,nx]:seen[ny,nx]=1;q.append((ny,nx))
    import scipy.ndimage as nd
    fg=~seen;lab,n=nd.label(fg);
    if n>1:
      sz=nd.sum(fg,lab,range(1,n+1));fg=lab==(1+int(np.argmax(sz)))
    fg=nd.binary_fill_holes(fg)
    a=Image.fromarray((fg*255).astype('uint8'))
    a=a.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.8))
    rgb=Image.fromarray(c.astype('uint8'))
    # 2D mais suave: tira textura
    rgb=rgb.filter(ImageFilter.MedianFilter(3)).filter(ImageFilter.SMOOTH)
    p=rgb.convert('RGBA');p.putalpha(a)
    bb=a.point(lambda v:255 if v>40 else 0).getbbox();p=p.crop(bb)
    out[('w' if ri==0 else 'b')+names[ci]]=p
M=max(max(p.size) for p in out.values());C=M
for k,p in list(out.items()):
  cv=Image.new('RGBA',(C,C),(0,0,0,0));cv.paste(p,((C-p.size[0])//2,C-p.size[1]),p);out[k]=cv.resize((256,256),Image.LANCZOS)
import os;os.makedirs('ref/cut',exist_ok=True)
for k,v in out.items():v.save(f'ref/cut/{k}.png')
# prancha checker
sheet=Image.new('RGBA',(256*6,512),(0,0,0,255));d=ImageDraw.Draw(sheet)
for i in range(12):
  x,y=(i%6)*256,(i//6)*256;d.rectangle([x,y,x+255,y+255],fill=(240,217,181) if (i+i//6)%2==0 else (181,136,99))
for i,k in enumerate(['wK','wQ','wB','wN','wR','wP','bK','bQ','bB','bN','bR','bP']):
  sheet.alpha_composite(out[k],((i%6)*256,(i//6)*256))
sheet.convert('RGB').save('ref/cut_sheet.png')

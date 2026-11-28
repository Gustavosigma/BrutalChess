from PIL import Image, ImageFilter
import numpy as np, base64, io, json
from collections import deque
src='/tmp/claude-0/-home-user-brutalchess/62e09c38-19d4-5d89-a92f-97c5b5fa43ab/images/6.webp'
im=Image.open(src).convert('RGBA');a=np.array(im);H,W=a.shape[:2]
rgb=a[:,:,:3].astype(int);white=(rgb.min(axis=2)>232)&((rgb.max(axis=2)-rgb.min(axis=2))<18)
bg=np.zeros((H,W),bool);q=deque()
for x in range(W):
  for y in (0,H-1):
    if white[y,x]:bg[y,x]=1;q.append((y,x))
for y in range(H):
  for x in (0,W-1):
    if white[y,x] and not bg[y,x]:bg[y,x]=1;q.append((y,x))
while q:
  y,x=q.popleft()
  for dy,dx in ((1,0),(-1,0),(0,1),(0,-1)):
    ny,nx=y+dy,x+dx
    if 0<=ny<H and 0<=nx<W and not bg[ny,nx] and white[ny,nx]:bg[ny,nx]=1;q.append((ny,nx))
alpha=np.where(bg,0,255).astype(np.uint8)
m=Image.fromarray(alpha).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.8))
a[:,:,3]=np.minimum(a[:,:,3],np.array(m));im=Image.fromarray(a)
bb=im.getbbox();im=im.crop(bb);print('bbox',bb,im.size)
# full figure (square, padded)
w,h=im.size;S=max(w,h);sq=Image.new('RGBA',(S,S));sq.paste(im,((S-w)//2,S-h));
out={}
def enc(img,size,q=88):
  b=io.BytesIO();img.resize((size,size),Image.LANCZOS).save(b,'WEBP',quality=q,method=6);return 'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
out['n']=enc(sq,384)
# head crop for small avatar/logo (upper portion focused on head)
hw=int(w*.7);head=im.crop((int(w*.05),0,int(w*.05)+hw,hw));out['logo']=enc(head,160);out['n']=enc(head,256);out['full']=enc(sq,384)
for k in 'hstw':out[k]=out['n']
sq.resize((512,512),Image.LANCZOS).save('/home/user/xeque-lab/fenrir.png')
head.resize((256,256),Image.LANCZOS).save('/tmp/claude-0/-home-user/62e09c38-19d4-5d89-a92f-97c5b5fa43ab/scratchpad/logo_head.png')
open('/tmp/claude-0/-home-user/62e09c38-19d4-5d89-a92f-97c5b5fa43ab/scratchpad/mascot2.json','w').write(json.dumps(out))
print(len(out['n'])//1024,'KB n',len(out['logo'])//1024,'KB logo')

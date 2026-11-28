import json,urllib.request,urllib.parse,io,os,sys,time
from PIL import Image,ImageOps,ImageEnhance,ImageFilter,ImageDraw
SP=os.path.dirname(os.path.abspath(__file__))
try:cred=json.load(open(SP+'/por/credits.json'))
except Exception:cred={}
T={'lovelace':'Ada Lovelace','davi':'David (Michelangelo)','apolo':'Apollo Belvedere','pensador':'The Thinker','davinci':'Leonardo da Vinci','napoleao':'Napoleon'}
UA={'User-Agent':'BrutalChessAssetBot/1.0 (educational project)'}
ids=sys.argv[1].split(',');mode=sys.argv[2]  # raw | crop
CROP=json.loads(sys.argv[3]) if len(sys.argv)>3 else {}
AURA={'davi','apolo','pensador','aurelio','augusto','discobolo','laocoonte','moai','poseidon','hercules','hermes','venus','alexandre','cesar','leonidas','esparta'}
for id in ids:
  rp=f'{SP}/por/raw_{id}.jpg'
  if not os.path.exists(rp) and id not in cred:
    q=json.loads(urllib.request.urlopen(urllib.request.Request('https://en.wikipedia.org/w/api.php?action=query&format=json&prop=pageimages&piprop=name&redirects=1&titles='+urllib.parse.quote(T[id]),headers=UA),timeout=40).read())
    cred[id]={'file':list(q['query']['pages'].values())[0]['pageimage']};time.sleep(3)
  if not os.path.exists(rp):
    u='https://commons.wikimedia.org/wiki/Special:FilePath/'+urllib.parse.quote(cred[id]['file'])+'?width=700'
    for i in range(5):
      try:open(rp,'wb').write(urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=40).read());break
      except Exception as e:print('retry',id,e);time.sleep(20)
  im=Image.open(rp).convert('RGB');W,H=im.size
  if mode=='raw':
    d=ImageDraw.Draw(im)
    for k in range(1,10):d.line([(W*k/10,0),(W*k/10,H)],fill=(255,0,0));d.line([(0,H*k/10),(W,H*k/10)],fill=(255,0,0))
    im.thumbnail((300,400));im.save(f'{SP}/por/grid_{id}.png');print(id,W,H)
  else:
    cx,cy,s=CROP[id];S=s*W;x0=max(0,min(W-S,cx*W-S/2));y0=max(0,min(H-S,cy*H-S/2))
    c=im.crop((int(x0),int(y0),int(x0+S),int(y0+S))).resize((256,256),Image.LANCZOS)
    if id in AURA:
      c=ImageOps.grayscale(c);c=ImageOps.autocontrast(c,cutoff=1);c=ImageEnhance.Contrast(c).enhance(1.35);c=c.convert('RGB')
      v=Image.new('L',(256,256),0);ImageDraw.Draw(v).ellipse((-40,-30,296,300),fill=255);v=v.filter(ImageFilter.GaussianBlur(40));c=Image.composite(c,Image.new('RGB',(256,256),(8,8,10)),v)
    else:
      c=ImageOps.autocontrast(c,cutoff=1);gr=ImageOps.grayscale(c);warm=ImageOps.colorize(gr,(28,16,12),(255,232,200),mid=(170,110,70));c=Image.blend(warm,c,.35);c=ImageEnhance.Contrast(c).enhance(1.12)
    c.save(f'{SP}/por/{id}.webp','WEBP',quality=82,method=6);print('cropped',id)

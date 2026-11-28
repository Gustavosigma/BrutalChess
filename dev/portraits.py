import json,urllib.request,urllib.parse,io,os,sys
from PIL import Image,ImageOps,ImageEnhance,ImageFilter,ImageDraw
import numpy as np,cv2
SP=os.path.dirname(os.path.abspath(__file__));OUT=SP+'/por'  # depois rode genav.js (mescla em ../avatars.json);os.makedirs(OUT,exist_ok=True)
UA={'User-Agent':'BrutalChessAssetBot/1.0 (educational project)'}
import time
def get(u):
  for i in range(6):
    try:
      time.sleep(2.5);return urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=40).read()
    except urllib.error.HTTPError as e:
      if e.code==429:time.sleep(15*(i+1));continue
      raise
  raise Exception('429x')
# id, wikipedia title (en), kind: bot|aura
L=[('morphy','Paul Morphy','bot'),('capa','José Raúl Capablanca','bot'),('lasker','Emanuel Lasker','bot'),('alekhine','Alexander Alekhine','bot'),('steinitz','Wilhelm Steinitz','bot'),('tal','Adolf Anderssen','bot'),
 ('pedro2','Pedro II of Brazil','bot'),('machado','Machado de Assis','bot'),('dumont','Alberto Santos-Dumont','bot'),('napoleao','Napoleon','bot'),('davinci','Leonardo da Vinci','bot'),
 ('tesla','Nikola Tesla','bot'),('sherlock','Sherlock Holmes','bot'),('suntzu','Sun Tzu','bot'),('musashi','Miyamoto Musashi','bot'),('einstein','Albert Einstein','bot'),('beethoven','Ludwig van Beethoven','bot'),
 ('vlad','Vlad the Impaler','bot'),('cleopatra','Cleopatra (Waterhouse)','bot'),('joana','Joan of Arc','bot'),('lovelace','Ada Lovelace','bot'),('curie','Marie Curie','bot'),('frida','Chiquinha Gonzaga','bot'),
 ('davi','David (Michelangelo)','aura'),('aurelio','Marcus Aurelius','aura'),('augusto','Augustus of Prima Porta','aura'),('apolo','Apollo Belvedere','aura'),('pensador','The Thinker','aura'),('discobolo','Discobolus','aura'),
 ('laocoonte','Laocoön and His Sons','aura'),('moai','Moai','aura'),('poseidon','Artemision Bronze','aura'),('hercules','Farnese Hercules','aura'),('hermes','Hermes and the Infant Dionysus','aura'),('venus','Venus de Milo','aura'),('alexandre','Alexander the Great','aura'),('cesar','Julius Caesar','aura'),('leonidas','Leonidas I','aura'),('esparta','Spartan army','aura')]
casc=cv2.CascadeClassifier(cv2.data.haarcascades+'haarcascade_frontalface_default.xml')
cred={}
if os.path.exists(OUT+'/credits.json'):cred=json.load(open(OUT+'/credits.json'))
only=set(sys.argv[1:])
for id,title,kind in L:
  if only and id not in only:continue
  if os.path.exists(f'{OUT}/{id}.webp') and not only:continue
  try:
    q=json.loads(get('https://en.wikipedia.org/w/api.php?action=query&format=json&prop=pageimages&piprop=thumbnail|name&pithumbsize=900&redirects=1&titles='+urllib.parse.quote(title)))
    pg=list(q['query']['pages'].values())[0];th=pg.get('thumbnail',{}).get('source');name=pg.get('pageimage')
    if not th:print('NOIMG',id);continue
    meta=json.loads(get('https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo&iiprop=extmetadata&titles=File:'+urllib.parse.quote(name)))
    mp=list(meta['query']['pages'].values())[0];em=(mp.get('imageinfo') or [{}])[0].get('extmetadata',{})
    lic=em.get('LicenseShortName',{}).get('value','?');art=em.get('Artist',{}).get('value','')
    import re;art=re.sub('<[^>]+>','',art).strip()[:80]
    im=Image.open(io.BytesIO(get(th))).convert('RGB');W,H=im.size
    g=cv2.cvtColor(np.array(im),cv2.COLOR_RGB2GRAY);fs=casc.detectMultiScale(g,1.1,5,minSize=(int(W*.08),int(W*.08)))
    if len(fs):
      x,y,w,h=max(fs,key=lambda f:f[2]*f[3]);cx,cy=x+w/2,y+h/2+h*.12;S=w*(2.3 if kind=='bot' else 2.1)
    else:
      cx,cy=W/2,min(H,W)*.42;S=min(W,H)*.85
    S=min(S,W,H);x0=max(0,min(W-S,cx-S/2));y0=max(0,min(H-S,cy-S/2))
    c=im.crop((int(x0),int(y0),int(x0+S),int(y0+S))).resize((256,256),Image.LANCZOS)
    if kind=='aura':
      c=ImageOps.grayscale(c);c=ImageOps.autocontrast(c,cutoff=1);c=ImageEnhance.Contrast(c).enhance(1.35);c=c.convert('RGB')
      v=Image.new('L',(256,256),0);ImageDraw.Draw(v).ellipse((-40,-30,296,300),fill=255);v=v.filter(ImageFilter.GaussianBlur(40))
      c=Image.composite(c,Image.new('RGB',(256,256),(8,8,10)),v)
    else:
      c=ImageOps.autocontrast(c,cutoff=1);gr=ImageOps.grayscale(c);
      warm=ImageOps.colorize(gr,(28,16,12),(255,232,200),mid=(170,110,70));c=Image.blend(warm,c,.35);c=ImageEnhance.Contrast(c).enhance(1.12)
    c.save(f'{OUT}/{id}.webp','WEBP',quality=82,method=6)
    cred[id]={'title':title,'file':name,'license':lic,'artist':art}
    print('ok',id,len(fs),lic,name[:50])
  except Exception as e:print('ERR',id,e)
json.dump(cred,open(OUT+'/credits.json','w'),indent=0,ensure_ascii=False)

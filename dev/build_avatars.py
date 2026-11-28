import json, base64, io, os, re, hashlib
from PIL import Image, ImageDraw, ImageFilter
SP=os.path.dirname(os.path.abspath(__file__))
def fade(im,size):
    im=im.convert('RGBA').resize((size,size),Image.LANCZOS)
    m=Image.new('L',(size,size),0);d=ImageDraw.Draw(m)
    d.ellipse((size*.07,size*.02,size*.93,size*1.25),fill=255)
    m=m.filter(ImageFilter.GaussianBlur(size*.07))
    a=im.split()[3];im.putalpha(Image.fromarray(__import__('numpy').minimum(__import__('numpy').array(a),__import__('numpy').array(m))))
    return im
def uri(im,q=82):
    b=io.BytesIO();im.save(b,'WEBP',quality=q,method=6);return 'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
W=SP+'/wolf/'
# mascote: expressões do lobo (com fundo esfumado, sem caixa)
M={'n':'cool','h':'smug','w':'shock','a':'angry','s':'quest','t':'think','p':'cry','c':'quest','r':'crown','k1':'talk1','k2':'talk2'}
mas={k:uri(fade(Image.open(W+v+'.png'),200)) for k,v in M.items()}
old=json.load(open(SP+'/mascot2.json'));mas['logo']=old['logo'];mas['full']=mas['n']
json.dump(mas,open(SP+'/mascot3.json','w'))
print('mascot',sum(len(v) for v in mas.values())//1024,'KB')
# avatares
av=json.load(open('/home/user/xeque-lab/avatars.json'))
for k in ['hero','crown','hood','phones','police','wizard','king','pixel','santa','purple','book','kiss','smug','laugh']:
    av['w_'+k]={'n':uri(Image.open(W+k+'.png').convert('RGB').resize((192,192),Image.LANCZOS),80)}
G=SP+'/gen/out/';have={}
for f in os.listdir(G):
    m=re.match(r'(\w+)_([nhts])\.webp',f)
    if m:have.setdefault(m.group(1),{})[m.group(2)]=uri(Image.open(G+f).resize((192,192),Image.LANCZOS),80)
for k,v in have.items():av[k]=v;av['c_'+k]={'n':v['n']}
# retratos que ainda não existem: monograma sóbrio
src=open(SP+'/src4.html').read()
bots=re.findall(r"mkBot\('([a-z0-9_]+)','([^']+)'",src)+[('coach','Professor Bento')]
PAL=['#3b4a6b','#5a3d4f','#2f5b55','#6b4a2f','#4a3b6b','#5b2f35','#2f4a5b','#4f5a2f','#6b3b2f','#334455']
robots={'r2','turbo','skynet','glitch','e_moai'}
n=0
for bid,name in bots:
    if bid in have or bid in robots:continue
    col=PAL[int(hashlib.md5(bid.encode()).hexdigest(),16)%len(PAL)]
    words=[w for w in re.sub(r'^(Prof\. |Mestre |Seu |Vó |Dom |Conde |O |Sr\. |Don )','',name).split() if w[0].isalpha()]
    ini=(words[0][0]+(words[1][0] if len(words)>1 else '')).upper()
    svg=f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{col}"/><stop offset="1" stop-color="#0d1016"/></linearGradient><radialGradient id="r" cx=".5" cy=".35" r=".6"><stop offset="0" stop-color="#fff" stop-opacity=".14"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs><rect width="256" height="256" fill="url(#g)"/><rect width="256" height="256" fill="url(#r)"/><path d="M128 150c-30 0-58 18-66 52h132c-8-34-36-52-66-52z" fill="#000" opacity=".28"/><circle cx="128" cy="112" r="34" fill="#000" opacity=".28"/><text x="128" y="148" text-anchor="middle" font-family="Oswald,'Arial Narrow',Arial,sans-serif" font-weight="700" font-size="86" fill="#fff" fill-opacity=".92" letter-spacing="2">{ini}</text></svg>'''
    av[bid]={'n':'data:image/svg+xml;utf8,'+__import__('urllib.parse').parse.quote(svg)};n+=1
json.dump(av,open('/home/user/xeque-lab/avatars.json','w'),separators=(',',':'))
print('avatars',len(av),'monogramas',n,os.path.getsize('/home/user/xeque-lab/avatars.json')//1024,'KB')

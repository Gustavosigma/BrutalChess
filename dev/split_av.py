# gera files/av/<id>_<m>.<ext> + files/av/index.json a partir de avatars.json
import json,base64,os,sys,urllib.parse
SRC=sys.argv[1] if len(sys.argv)>1 else '/home/user/xeque-lab/avatars.json'
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'files','av');os.makedirs(OUT,exist_ok=True)
d=json.load(open(SRC));ix={};tot=0
for id,e in d.items():
    o=ix[id]={}
    for k,v in e.items():
        if k.startswith('_'):o[k]=v;continue
        head,data=v.split(',',1);mime=head[5:].split(';')[0];ext={'image/webp':'webp','image/svg+xml':'svg','image/png':'png','image/jpeg':'jpg'}[mime]
        b=base64.b64decode(data) if ';base64' in head else urllib.parse.unquote(data).encode()
        open(os.path.join(OUT,f'{id}_{k}.{ext}'),'wb').write(b);o[k]=ext;tot+=len(b)
json.dump(ix,open(os.path.join(OUT,'index.json'),'w'),separators=(',',':'))
print(len(ix),'avatares',len(os.listdir(OUT)),'arquivos',tot//1024,'KB; index',os.path.getsize(os.path.join(OUT,'index.json')),'B')

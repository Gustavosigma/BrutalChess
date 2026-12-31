#!/usr/bin/env python3
"""dev/index.full.html (fonte única, inline) -> index.html + app.js (script externo com cache de código do V8)."""
import re,hashlib,os
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
s=open(os.path.join(R,'dev/index.full.html')).read()
# para antes de gerar se sobrou marcador de conflito de um merge
c=[i for i,l in enumerate(s.split('\n'),1) if l.startswith(('<<<<<<< ','>>>>>>> '))]
if c: raise SystemExit(f'ERRO: marcadores de conflito em dev/index.full.html, linhas {c[:8]}')
ms=list(re.finditer(r'<script>(.*?)</script>',s,re.S));m=max(ms,key=lambda x:len(x.group(1)))
js=m.group(1)
assert len(js)>500000
# versão das peças pelo conteúdo: quem já abriu o site recebe o desenho novo na primeira abertura
P=os.path.join(R,'pieces')
js=js.replace('__PECAS__',hashlib.md5(b''.join(open(os.path.join(P,f),'rb').read() for f in sorted(os.listdir(P)) if f.endswith('.json'))).hexdigest()[:8])
K=os.path.join(os.path.dirname(P),'cartaz');js=js.replace('__CZV__',hashlib.md5(b''.join(open(os.path.join(K,f),'rb').read() for f in sorted(os.listdir(K)))).hexdigest()[:8])
import subprocess,tempfile
T='/tmp/tz/node_modules/.bin/terser'
if os.path.exists(T):
    tf=tempfile.mktemp(suffix='.js');open(tf,'w').write(js)
    r=subprocess.run([T,tf,'--compress','passes=1,unsafe=false,keep_fargs=true','--format','comments=false'],capture_output=True,text=True)
    if r.returncode==0 and len(r.stdout)>400000:js=r.stdout
    else:print('terser falhou',r.stderr[:200])
# o Windows com "efeitos de animação" desligado apagava as animações do site: quem decide é a opção do app (html.noanim), não o sistema
def anima(t):
    return re.sub(r'(@(?:media|supports)\b[^{}]*)\{',lambda m:re.sub(r'\(prefers-reduced-motion\s*:\s*(reduce|no-preference)\)',lambda q:'(max-width:0px)' if q[1]=='reduce' else '(min-width:0px)',m[1])+'{',t)
js=anima(js)
for f in('dev/experience.css','dev/learning-ui.css'):
    q=os.path.join(R,f);t=open(q).read();u=anima(t)
    if u!=t:open(q,'w').write(u)
h=hashlib.md5(js.encode()).hexdigest()[:8]
open(os.path.join(R,'app.js'),'w').write(js)
out=s[:m.start()]+f'<script src="app.js?v={h}"></script>'+s[m.end():]
out=anima(out)
# estilos depois dos scripts fariam a tela aparecer sem formatação: sobem para antes do primeiro <script src>, na mesma ordem
i=out.index('<script src=');late=re.findall(r'<style[^>]*>.*?</style>',out[i:],re.S)
out=out[:i]+'\n'.join(late)+'\n'+re.sub(r'<style[^>]*>.*?</style>\n?','',out[i:],flags=re.S)
# ?v= vem do conteúdo: o cache do app nunca mistura arquivo novo com antigo
def stamp(m):
    f=os.path.join(R,m[2])
    return m[1]+m[2]+'?v='+hashlib.md5(open(f,'rb').read()).hexdigest()[:8]+'"' if os.path.exists(f) else m[0]
out=re.sub(r'((?:src|href)=")((?!https?:)[\w./-]+\.(?:js|css))(?:\?v=[\w.]+)?"',stamp,out)
# os scripts do fim da página começam a baixar já no topo, em vez de esperar atrás das imagens que o app.js pede
L=re.findall(r'<script src="((?!https?:)[^"]+)"',out);L=L[[i for i,u in enumerate(L) if u.startswith('app.js')][0]+1:]
out=out.replace('<style id="bc-boot">',''.join(f'<link rel="preload" as="script" href="{u}">' for u in L)+'\n<style id="bc-boot">',1)
out=out.rstrip()+'\n'
b=hashlib.md5(out.encode()).hexdigest()[:10]
out=out.replace('<meta charset="utf-8">',f'<meta charset="utf-8"><meta name="bc-build" content="{b}">',1)
open(os.path.join(R,'index.html'),'w').write(out)
print('ok',len(out),len(js),h)

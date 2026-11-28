import re,os,json
D=os.path.dirname(os.path.abspath(__file__));P=lambda *a:os.path.join(D,*a)
s=open(P('src.html')).read()
s=s.replace('/*OPENINGS*/',open(P('openings.js')).read().replace("if(typeof module!=='undefined')module.exports=OPENINGS;",''))
names={'x'}|set(re.findall(r"['\"]([a-z][a-z0-9-]+)['\"]",s))|set(re.findall(r'data-i="([a-z0-9-]+)"',s))
ic={}
for n in sorted(names):
    p=P('node_modules','lucide-static','icons','%s.svg'%n)
    if os.path.exists(p):
        t=open(p).read();ic[n]=re.sub(r'\s+',' ',t[t.index('>',t.index('<svg'))+1:t.rindex('</svg>')]).strip()
s=s.replace('/*ICONS*/','const ICONS='+json.dumps(ic,separators=(',',':'))+';')
s=s.replace('/*CLSICONS*/','const CLSICONS='+open(P('clsicons.json')).read()+';')
s=s.replace('/*MASCOT*/',open(P('mascot.json')).read()).replace('/*EMBEDPIECES*/','const EMBEDPIECES='+open(P('..','pieces','cburnett.json')).read()+';')
open(P('..','index.html'),'w').write(s)
print(len(ic),'icons',len(s))

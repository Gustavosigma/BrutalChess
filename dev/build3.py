import re,os,json
s=open('src4.html').read()
s=s.replace('/*OPENINGS*/',open('openings.js').read().replace("if(typeof module!=='undefined')module.exports=OPENINGS;",''))
names={'x'}|set(re.findall(r"['\"]([a-z][a-z0-9-]+)['\"]",s))|set(re.findall(r'data-i="([a-z0-9-]+)"',s))
ic={}
for n in sorted(names):
    p='node_modules/lucide-static/icons/%s.svg'%n
    if os.path.exists(p):
        t=open(p).read();ic[n]=re.sub(r'\s+',' ',t[t.index('>',t.index('<svg'))+1:t.rindex('</svg>')]).strip()
s=s.replace('/*ICONS*/','const ICONS='+json.dumps(ic,separators=(',',':'))+';')
s=s.replace('/*CLSICONS*/','const CLSICONS='+open('clsicons.json').read()+';')
s=s.replace('/*MASCOT*/',open('mascot4.json').read()).replace('/*EMBEDPIECES*/','const EMBEDPIECES='+open('/home/user/xeque-lab/pieces/cburnett.json').read()+';')
open('/home/user/xeque-lab/index.html','w').write(s)
print(len(ic),'icons', len(s))

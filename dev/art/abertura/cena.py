"""Abertura do site: python3 dev/art/abertura/cena.py regrava o estilo e o #bcBoot em dev/index.full.html; depois, dev/split.py."""
import re,json,base64,os
RP=os.path.abspath(os.path.join(os.path.dirname(__file__),'../../..'))
d=json.load(open(RP+'/pieces/suave.json'))
def enc(s):
    s=re.sub(r'-?\d*\.\d+',lambda x:('%.1f'%float(x[0])).rstrip('0').rstrip('.') or '0',s)
    return "url(\"data:image/svg+xml,"+s.replace('%','%25').replace('#','%23').replace('"',"'").replace('<','%3C').replace('>','%3E')+'")'
PC={k:enc(base64.b64decode(v.split(',')[1]).decode()) for k,v in d.items()}
LOBO='data:image/webp;base64,'+base64.b64encode(open(RP+'/av/fenrir-pose-99d4442c4c16.webp','rb').read()).decode()
sq=lambda s:('abcdefgh'.index(s[0]),8-int(s[1]))
INI={'wK':['c1'],'wR':['d1','h1'],'wQ':['b3'],'wB':['b5','g5'],'wP':['a2','b2','c2','e4','f2','g2','h2'],'bK':['e8'],'bR':['d8','h8'],'bQ':['e7'],'bB':['f8'],'bN':['d7','f6'],'bP':['a7','e5','f7','g7','h7']}
LAN=[('d1','d7',.5),('d8','d7',1.15),('h1','d1',1.9),('e7','e6',2.5),('b5','d7',3.2),('f6','d7',3.85),('b3','b8',4.7),('d7','b8',5.4),('d1','d8',6.3)]
T=8;DUR=.3
pct=lambda s:('%.2f'%(s/T*100)).rstrip('0').rstrip('.')+'%'
def jogo():
    pos={};L=[];
    for k,v in INI.items():
        for s in v:L.append(dict(k=k,s=s,mv=[],cap=None));pos[s]=L[-1]
    hl=[]
    for a,b,t in LAN:
        p=pos.pop(a)
        if b in pos:pos[b]['cap']=t+DUR*.72
        p['mv'].append((t,a,b));pos[b]=p;hl.append((a,b,t))
    h='';c=''
    for i,(a,b,t) in enumerate(hl):
        fim=hl[i+1][2] if i+1<len(hl) else T
        c+=f'@keyframes ph{i}{{0%,{pct(t)}{{opacity:0}}{pct(t+.01)},{pct(fim)}{{opacity:1}}{pct(fim+.01) if fim<T else "to"},to{{opacity:{1 if fim>=T else 0}}}}}\n'
        for s in(a,b):x,y=sq(s);h+=f'<i class="ph" style="--x:{x};--y:{y};animation-name:ph{i}"></i>'
    n=0
    for p in L:
        x0,y0=sq(p['s']);an=[]
        if p['mv']:
            f=['0%{transform:none}'];cur=(0,0)
            for t,a,b in p['mv']:
                x,y=sq(b);tr=lambda q:f'transform:translate(calc(var(--s)*{q[0]}),calc(var(--s)*{q[1]}))'
                f.append(f'{pct(t)}{{{tr(cur)};animation-timing-function:cubic-bezier(.52,.04,.2,1)}}');cur=(x-x0,y-y0);f.append(f'{pct(t+DUR)}{{{tr(cur)}}}')
            f.append(f'to{{{tr(cur)}}}');c+=f'@keyframes pm{n}{{'+''.join(f)+'}\n';an.append(f'pm{n}')
        if p['cap']:
            c+=f'@keyframes pc{n}{{0%,{pct(p["cap"])}{{opacity:1}}{pct(p["cap"]+.1)},to{{opacity:0}}}}\n';an.append(f'pc{n}')
        h+=f'<i class="pp {p["k"]}{" mv" if p["mv"] else ""}" style="--x:{x0};--y:{y0}'+(f';animation-name:{",".join(an)}' if an else '')+'"></i>';n+=1
    pass
    return c,h
def base():return '''#bcBoot{--w:clamp(40px,11.5vw,48px);--h:max(58px,calc(var(--w) + 13px));position:fixed;inset:0;z-index:2147483647;overflow:hidden;background:#0a0c10;animation:bcBootOut .2s 9s forwards}
#bcBoot.off{opacity:0;pointer-events:none;transition:opacity .13s linear}
@keyframes bcBootOut{to{opacity:0;visibility:hidden}}
#bcBoot i{position:absolute;display:block}
/* mesmas medidas do cabeçalho do app em cada largura: na troca a marca não se mexe */
#bcBoot .bt-topo{left:0;top:0;width:100%;height:var(--h);background:#0b0e13;border-bottom:1px solid #ffffff12;box-sizing:border-box}
#bcBoot .bt-pe{left:0;bottom:0;width:100%;height:63px;background:#0b0e13;border-top:1px solid #ffffff12;box-sizing:border-box}
#bcBoot .bt-m{position:absolute;left:min(4.2vw,20px);top:0;height:calc(var(--h) - 1px);display:flex;align-items:center;gap:10px;white-space:nowrap}
#bcBoot .bt-m img{display:block;width:var(--w);height:var(--w)}
#bcBoot .bt-m b{font:900 clamp(19px,6vw,25px)/.9 Sora,Manrope,sans-serif;letter-spacing:-.035em;color:#eceff3;display:block}
#bcBoot .bt-m em{font:400 clamp(8.5px,2.5vw,10.5px)/1.3 Sora,Manrope,sans-serif;letter-spacing:.04em;color:#ff8a52;display:block;margin-top:4px}
#bcBoot .bt-c{position:absolute;left:0;right:0;top:var(--h);bottom:63px;overflow:hidden;container-type:size}
@media(min-width:901px){#bcBoot .bt-topo{width:232px;height:100%;background:none;border:0;border-right:1px solid #ffffff12}#bcBoot .bt-pe{display:none}#bcBoot .bt-c{left:232px;top:0;bottom:0}
#bcBoot .bt-m{left:24px;top:18px;height:auto;gap:12px;align-items:flex-start}#bcBoot .bt-m img{width:38px;height:38px}#bcBoot .bt-m span{margin-top:4.8px}#bcBoot .bt-m b{font-size:19px;line-height:1}#bcBoot .bt-m em{font-size:11px;font-weight:800;margin-top:3px}}
@media(min-width:901px) and (min-height:761px){#bcBoot .bt-m{top:20px}}
@media(min-width:1025px){#bcBoot .bt-topo{width:240px;background:#0c0f14}#bcBoot .bt-c{left:240px}#bcBoot .bt-m{top:16px;gap:11px}#bcBoot .bt-m img{width:44px;height:44px}#bcBoot .bt-m span{margin-top:6.8px}#bcBoot .bt-m b{font-size:21px;line-height:.9}#bcBoot .bt-m em{font-size:12.5px;line-height:1;margin-top:7px}}
@media(min-width:1025px) and (min-height:761px){#bcBoot .bt-m{top:28px}}
'''
MARCA=f'<i class="bt-topo"></i><i class="bt-pe"></i><div class="bt-m"><img alt="" src="{LOBO}"><span><b>BRUTAL</b><em>CHESS</em></span></div>'
def recorte(l,dk,hlc='#ffe24029',somb=''):
    c,h=jogo()
    css=base()+f'''#bcBoot .bt-j{{position:absolute;--s:min(20cqw,12.5cqh);width:calc(var(--s)*8);height:calc(var(--s)*8);left:calc(50cqw - var(--s)*3.5);top:calc(50cqh - var(--s)*4);background:conic-gradient({dk} 25%,{l} 0 50%,{dk} 0 75%,{l} 0) 0 0/calc(var(--s)*2) calc(var(--s)*2)}}
@media(min-width:901px){{#bcBoot .bt-j{{--s:min(12.5cqw,12.5cqh);left:calc(50cqw - var(--s)*4)}}}}
#bcBoot .bt-v{{inset:0}}
#bcBoot .ph,#bcBoot .pp{{left:calc(var(--s)*var(--x));top:calc(var(--s)*var(--y));width:var(--s);height:var(--s);animation:none {T}s linear both}}
#bcBoot .ph{{background:{hlc}}}#bcBoot .pp{{background:center/94% no-repeat;{somb}}}#bcBoot .mv{{z-index:1}}
'''+c+''.join(f'#bcBoot .{k}{{background-image:{v}}}' for k,v in PC.items() if k!='wN')+'\n@media(prefers-reduced-motion:reduce){#bcBoot *{animation:none!important}}\n'
    return css,f'<div id="bcBoot" aria-hidden="true"><div class="bt-c"><div class="bt-j"><i class="bt-v">{h}</i></div></div>{MARCA}</div>'
C,H=recorte('#232b36','#171c24')
C="""/* abertura: cobre a página até o app.js montar a tela; se algo falhar, some sozinha em 9 s.
   A moldura do app (topo, menu e marca) já nasce no lugar final; no meio, o fim da Partida da Ópera (Morphy, 1858).
   Só transform e opacity: segue fluido com o app.js carregando. Gerado por dev/art/abertura/cena.py */
"""+C
f=RP+'/dev/index.full.html';s=open(f).read()
i=s.index('/* abertura: cobre');j=s.index('</style>',i);s=s[:i]+C+s[j:]
s,n=re.subn(r'<div id="bcBoot"[^\n]*',lambda m:H,s,count=1);assert n==1
open(f,'w').write(s)

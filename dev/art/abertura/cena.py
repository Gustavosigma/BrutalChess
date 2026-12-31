"""Desenho e tempos da cena de carregamento (#bcBoot e #avLoad). Rascunho de origem: as classes ganham o prefixo bz- em dev/index.full.html."""
import re,sys,json,base64,pathlib
AQ=pathlib.Path(__file__).parent
R=.56
def svgu(s):
    s=re.sub(r'<ellipse[^>]*fill-opacity="\.16"/>','',s,count=1)
    s=re.sub(r'(\d*\.\d+)',lambda m:('%.1f'%float(m[0])).rstrip('0').rstrip('.') if len(m[0])>4 else m[0],s)
    return "url(\"data:image/svg+xml,"+s.replace('%','%25').replace('#','%23').replace('"',"'").replace('<','%3C').replace('>','%3E')+'")'
d=json.load(open(AQ/'../../../pieces/fofo.json'));pc=lambda k:base64.b64decode(d[k].split(',')[1]).decode()
P={'K':svgu(open(AQ/'wK.svg').read()),'Q':svgu(open(AQ/'wQ.svg').read()),'N':svgu(open(AQ/'wN.svg').read().replace('viewBox="0 0 100 100">','viewBox="0 0 100 100"><g transform="matrix(-1 0 0 1 100 0)">').replace('</svg>','</g></svg>')),'p':svgu(pc('bP')),'r':svgu(pc('bR'))}
TEMAS={'verde':dict(l='#eef0d6',l2='#dfe2bf',e='#7fa05c',e2='#6d8d4c',m='#3a2a20',m2='#5a4231',s1='#2a1d16',s2='#1c130e',lz='#86a86a',bg='#15211c,#0c1213 45%,#07090c'),
'madeira':dict(l='#f3dcb4',l2='#e6c797',e='#b57a4a',e2='#a0673a',m='#4a2c1c',m2='#74482c',s1='#341d12',s2='#22120b',lz='#d08a4c',bg='#2a1b14,#130f10 48%,#08090c'),
'petroleo':dict(l='#e6ddc8',l2='#d6cbb1',e='#3f6f78',e2='#335c65',m='#1c2f36',m2='#2c4851',s1='#14232a',s2='#0c171c',lz='#4f97a5',bg='#173039,#0c171d 48%,#07090d')}
def tab(t):
    a,b=50,50*R;p=lambda c,r:((c-r)*a,(c+r)*b)
    pt=lambda L:' '.join('%g,%g'%(round(x,1),round(y,1)) for x,y in L)
    f=.34;h=24;o=[]
    N,E,S,W=p(-f,-f),p(4+f,-f),p(4+f,4+f),p(-f,4+f)
    dn=lambda q,k=h:(q[0],q[1]+k)
    o.append(f'<path d="M{W[0]:g} {W[1]+h:g}L{S[0]:g} {S[1]+h:g}L{E[0]:g} {E[1]+h:g}L{E[0]:g} {E[1]+h+12:g}L{S[0]:g} {S[1]+h+18:g}L{W[0]:g} {W[1]+h+12:g}Z" fill="#000" fill-opacity=".45"/>')
    o.append(f'<polygon points="{pt([W,S,dn(S),dn(W)])}" fill="url(#g1)"/><polygon points="{pt([S,E,dn(E),dn(S)])}" fill="{t["s2"]}"/>')
    o.append(f'<path d="M{W[0]:g} {W[1]+7:g}L{S[0]:g} {S[1]+7:g}L{E[0]:g} {E[1]+7:g}" fill="none" stroke="#fff" stroke-opacity=".09" stroke-width="1.5"/>')
    o.append(f'<polygon points="{pt([N,E,S,W])}" fill="url(#g2)"/><path d="M{W[0]:g} {W[1]:g}L{S[0]:g} {S[1]:g}L{E[0]:g} {E[1]:g}" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="1.6"/>')
    g=.07;q=[p(-g,-g),p(4+g,-g),p(4+g,4+g),p(-g,4+g)];o.append(f'<polygon points="{pt(q)}" fill="{t["s2"]}"/>')
    for r in range(4):
        for c in range(4):
            v=[p(c,r),p(c+1,r),p(c+1,r+1),p(c,r+1)];L=(c+r)%2==0
            o.append(f'<polygon points="{pt(v)}" fill="url(#{"gl" if L else "ge"})"/>')
            i=.035;w=[p(c+i,r+1-i),p(c+i,r+i),p(c+1-i,r+i)];o.append(f'<polyline points="{pt(w)}" fill="none" stroke="#fff" stroke-opacity="{.5 if L else .2}" stroke-width="1.3"/>')
    o.append(f'<polygon points="{pt([p(0,0),p(4,0),p(4,4),p(0,4)])}" fill="url(#lz)"/>')
    gr=lambda i,a,b,x='0',y='1':f'<linearGradient id="{i}" x2="{x}" y2="{y}"><stop stop-color="{a}"/><stop offset="1" stop-color="{b}"/></linearGradient>'
    defs=gr('gl',t['l'],t['l2'])+gr('ge',t['e'],t['e2'])+gr('g1',t['m'],t['s1'],'1','0')+gr('g2',t['m2'],t['m'],'1','.4')+'<radialGradient id="lz" cx=".5" cy=".3" r=".62"><stop stop-color="#fff" stop-opacity=".26"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></radialGradient>'
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-250 -30 500 310"><defs>{defs}</defs>{"".join(o)}</svg>'
T=5
def kf(nome,L):
    """L: [(s,css[,ease])]"""
    return f'@keyframes {nome}{{'+''.join('%s%%{%s%s}'%(('%.2f'%(s/T*100)).rstrip('0').rstrip('.'),c,f';animation-timing-function:{e[0]}' if e else '') for s,c,*e in L)+'}\n'
U='cubic-bezier(.2,.65,.45,1)';DW='cubic-bezier(.55,0,.8,.35)';IO='cubic-bezier(.45,0,.2,1)'
def tr(x=0,y=0,ex=''):
    q=lambda v:'0' if not v else f'calc(var(--a)*{v:g})';return f'transform:translate({q(x)},{q(y)}){ex}'
def css(t):
    f=lambda s:s
    # N (1,3)->(3,2): dx=+3, dy=+1*R ; Q (0,3)->(3,0): dx=+6
    n=dict(x=3,y=round(R,2))
    out=f'''#bcBoot{{position:fixed;inset:0;z-index:2147483647;display:grid;place-content:center;justify-items:center;overflow:hidden;background:radial-gradient(120% 75% at 50% 44%,{t['bg']});--a:min(46px,10vw);transition:opacity .24s ease-out;animation:bcBootOut .2s 9s forwards}}
#bcBoot.off{{opacity:0;pointer-events:none}}
#bcBoot.off .cn{{transform:scale(1.1);transition:transform .26s ease-in}}
@keyframes bcBootOut{{to{{opacity:0;visibility:hidden}}}}
#bcBoot i,#bcBoot .cn>svg{{position:absolute;display:block}}
#bcBoot .cn{{position:relative;width:calc(var(--a)*10);height:calc(var(--a)*7.4)}}
#bcBoot .lz{{left:-10%;top:-18%;width:120%;height:125%;background:radial-gradient(closest-side,{t['lz']}55,{t['lz']}1c 55%,#0000);animation:brI .5s both}}
#bcBoot .cn>svg{{left:0;bottom:0;width:100%;animation:brB .5s cubic-bezier(.2,.8,.3,1) both}}
#bcBoot .pc{{left:calc(var(--a)*(5 + var(--x)));top:calc(var(--a)*(1.8 + var(--y)));z-index:var(--z);animation:brP .38s calc(.14s + var(--o)*.05s) cubic-bezier(.3,1.4,.5,1) both}}
#bcBoot .mv,#bcBoot .up,#bcBoot .sh,#bcBoot .im{{will-change:transform}}
#bcBoot .im{{left:calc(var(--a)*-.86);bottom:calc(var(--a)*-.36);width:calc(var(--a)*1.72);height:calc(var(--a)*1.72);background:center/100% no-repeat;transform-origin:50% 88%}}
#bcBoot .sh{{left:calc(var(--a)*-.56);top:calc(var(--a)*-.24);width:calc(var(--a)*1.3);height:calc(var(--a)*.5);border-radius:50%;background:radial-gradient(closest-side,#0009,#0005 60%,#0000)}}
#bcBoot .cs{{left:calc(var(--a)*(4 + var(--x)));top:calc(var(--a)*(1.8 + var(--y) - {R}));width:calc(var(--a)*2);height:calc(var(--a)*{2*R});clip-path:polygon(50% 0,100% 50%,50% 100%,0 50%);background:var(--k);opacity:0;z-index:1}}
#bcBoot .an{{left:calc(var(--a)*(4 + var(--x)));top:calc(var(--a)*(1.8 + var(--y) - {R}));width:calc(var(--a)*2);height:calc(var(--a)*{2*R});border-radius:50%;box-shadow:inset 0 0 0 2px #ffd9a0;opacity:0;z-index:1}}
#bcBoot .wm{{display:block;margin-top:calc(var(--a)*.35);font:800 calc(var(--a)*.62)/1 Sora,Manrope,sans-serif;letter-spacing:.16em;padding-left:.16em;color:#f4f1ea;animation:brT .4s .2s both}}
#bcBoot .wm span{{color:#ff7a45}}
#bcBoot .br{{position:relative;width:calc(var(--a)*3);height:3px;margin-top:calc(var(--a)*.42);border-radius:2px;background:#ffffff1a;overflow:hidden;animation:brI .3s .9s both}}
#bcBoot .br i{{inset:0;border-radius:2px;background:linear-gradient(90deg,#ff7a4500,#ff7a45,#ffc08a);animation:brS 1.25s .9s cubic-bezier(.5,.1,.4,.9) infinite both}}
@keyframes brI{{from{{opacity:0}}}}
@keyframes brT{{from{{opacity:0;transform:translateY(8px)}}}}
@keyframes brB{{from{{opacity:0;transform:translateY(calc(var(--a)*.6)) scale(.94)}}}}
@keyframes brP{{from{{opacity:0;transform:translateY(calc(var(--a)*-.9))}}60%{{opacity:1}}}}
@keyframes brS{{from{{transform:translateX(-100%)}}to{{transform:translateX(100%)}}}}
'''
    A=f'{T}s 1.05s infinite'
    a=lambda s,n,e='linear':f'#bcBoot {s}{{animation:{n} {A} {e} both}}\n'
    # cavalo: .3 sai, .85 pousa ; volta 3.1-3.6
    out+=a('.N .mv','bnM')+a('.N .up','bnU')+a('.N .im','bnS')+a('.N .sh','bnH')
    out+=kf('bnM',[(0,tr()),(.36,tr()),(.84,tr(**n)),(3.16,tr(**n)),(3.64,tr()),(T,tr())])
    out+=kf('bnU',[(0,tr()),(.36,tr(),U),(.6,tr(0,-1.5),DW),(.84,tr()),(3.16,tr(),U),(3.4,tr(0,-1.5),DW),(3.64,tr()),(T,tr())])
    sq=lambda x,y,rot=0:f'transform:rotate({rot}deg) scale({x},{y})'
    out+=kf('bnS',[(0,sq(1,1),'ease-out'),(.3,sq(1.12,.84),'ease-out'),(.46,sq(.93,1.09,-9)),(.8,sq(.95,1.07,8)),(.9,sq(1.17,.8),'ease-out'),(1.05,sq(.96,1.05)),(1.18,sq(1,1)),(3,sq(1,1),'ease-out'),(3.1,sq(1.12,.84),'ease-out'),(3.26,sq(.93,1.09,9)),(3.6,sq(.95,1.07,-6)),(3.7,sq(1.17,.8),'ease-out'),(3.85,sq(.96,1.05)),(3.98,sq(1,1)),(T,sq(1,1))])
    s0='opacity:1;transform:none';s1='opacity:.4;transform:scale(.6)'
    out+=kf('bnH',[(0,s0),(.36,s0),(.6,s1),(.84,s0),(3.16,s0),(3.4,s1),(3.64,s0),(T,s0)])
    # dama: desliza 1.5-1.95 ; volta 3.45-4
    out+=a('.Q .mv','bqM')+a('.Q .im','bqS')
    out+=kf('bqM',[(0,tr()),(1.55,tr(),IO),(2.02,tr(6)),(3.5,tr(6),IO),(4.0,tr()),(T,tr())])
    out+=kf('bqS',[(0,sq(1,1)),(1.5,sq(1,1),'ease-out'),(1.62,sq(1,1,-9)),(1.92,sq(1.04,.97,10),'ease-out'),(2.12,sq(1,1,-5)),(2.3,sq(1,1)),(3.45,sq(1,1),'ease-out'),(3.6,sq(1,1,9)),(3.92,sq(1.04,.97,-9),'ease-out'),(4.1,sq(1,1,4)),(4.25,sq(1,1)),(T,sq(1,1))])
    # rei: pulinho de alegria
    out+=a('.K .up','bkU')+a('.K .im','bkS')
    out+=kf('bkU',[(0,tr()),(2.36,tr(),U),(2.54,tr(0,-.55),DW),(2.72,tr()),(T,tr())])
    out+=kf('bkS',[(0,sq(1,1)),(2.2,sq(1,1),'ease-out'),(2.32,sq(1.09,.88),'ease-out'),(2.48,sq(.96,1.05)),(2.7,sq(1,1)),(2.77,sq(1.1,.88),'ease-out'),(2.92,sq(1,1)),(T,sq(1,1))])
    # capturadas
    for k,h,c in(('p',.82,'bpX'),('r',1.95,'brX')):
        out+=a(f'.{k} .up',c)
        out+=kf(c,[(0,tr(ex=' rotate(0)')+';opacity:1'),(h,tr(ex=' rotate(0)')+';opacity:1','cubic-bezier(.2,.7,.5,1)'),(h+.2,tr(1.1,-1.3,' rotate(120deg)')+';opacity:1','cubic-bezier(.5,0,.9,.5)'),(h+.5,tr(2.3,.6,' rotate(290deg)')+';opacity:0'),(4.1,tr(0,-1.6,' rotate(0)')+';opacity:0'),(4.101,tr(0,-1.6,' rotate(0)')+';opacity:0','cubic-bezier(.5,0,.9,.6)'),(4.38,tr(ex=' rotate(0)')+';opacity:1','ease-out'),(4.48,tr(0,-.12,' rotate(0)')+';opacity:1','ease-in'),(4.58,tr(ex=' rotate(0)')+';opacity:1'),(T,tr(ex=' rotate(0)')+';opacity:1')])
        out+=a(f'.{k} .sh',c+'s')+kf(c+'s',[(0,'opacity:1'),(h,'opacity:1'),(h+.08,'opacity:0'),(4.12,'opacity:0'),(4.38,'opacity:1'),(T,'opacity:1')])
    for i,(h0,h1) in enumerate(((.36,3.2),(.84,3.2),(1.6,3.5),(1.98,3.5))):
        out+=a(f'.c{i}',f'bc{i}')+kf(f'bc{i}',[(0,'opacity:0'),(h0-.04,'opacity:0'),(h0+.03,'opacity:.85'),(h1-.25,'opacity:.85'),(h1,'opacity:0'),(T,'opacity:0')])
    for i,h in((1,.84),(3,1.98)):
        out+=a(f'.a{i}',f'ba{i}')+kf(f'ba{i}',[(0,'opacity:0;transform:scale(.5)'),(h,'opacity:0;transform:scale(.5)'),(h+.02,'opacity:1;transform:scale(.6)','ease-out'),(h+.42,'opacity:0;transform:scale(1.9)'),(T,'opacity:0;transform:scale(1.9)')])
    out+=''.join(f'#bcBoot .{k} .im{{background-image:{P[k]}}}' for k in P)+'\n'
    out+='@media(prefers-reduced-motion:reduce){#bcBoot *{animation:none!important}#bcBoot .br{visibility:hidden}}\n'
    return out
def html(t):
    pos={'K':(1,1),'Q':(0,3),'N':(1,3),'p':(3,2),'r':(3,0)}
    g=lambda c,r:f'--x:{c-r};--y:{round((c+r+1)*R,2):g}'
    h='<div id="bcBoot" aria-hidden="true"><div class="cn"><i class="lz"></i>'+tab(t)
    for i,(c,r,k) in enumerate(((1,3,'#f7c948'),(3,2,'#ff8a4c'),(0,3,'#f7c948'),(3,0,'#ff8a4c'))):h+=f'<i class="cs c{i}" style="{g(c,r)};--k:{k}"></i>'
    for i,(c,r) in((1,(3,2)),(3,(3,0))):h+=f'<i class="an a{i}" style="{g(c,r)}"></i>'
    for o,k in enumerate('KrQNp'):
        c,r=pos[k];h+=f'<i class="pc {k}" style="{g(c,r)};--z:{c+r};--o:{o}"><i class="mv"><i class="sh"></i><i class="up"><i class="im"></i></i></i></i>'
    return h+'</div><b class="wm">BRUTAL<span>CHESS</span></b><div class="br"><i></i></div></div>'
if __name__=='__main__':
    for n,t in TEMAS.items():
        x=css(t),html(t);open(f'/tmp/cena_{n}.html','w').write('<!DOCTYPE html><style>@font-face{font-family:Sora;font-weight:500 800;src:url(/fonts/sora-latin.woff2)}'+x[0].replace('.2s 9s forwards','.2s 99s forwards')+'</style>'+x[1]);print(n,len(x[0]),len(x[1]))

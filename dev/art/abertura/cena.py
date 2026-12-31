"""Abertura do site: python3 dev/art/abertura/cena.py regrava o estilo e o #bcBoot em dev/index.full.html; depois, dev/split.py."""
import re,json,base64,os
RP=os.path.abspath(os.path.join(os.path.dirname(__file__),'../../..'))
d=json.load(open(RP+'/pieces/suave.json'))
def enc(k):
    s=base64.b64decode(d[k].split(',')[1]).decode()
    s=re.sub(r'-?\d*\.\d+',lambda x:('%.1f'%float(x[0])).rstrip('0').rstrip('.') or '0',s)
    return "url(\"data:image/svg+xml,"+s.replace('%','%25').replace('#','%23').replace('"',"'").replace('<','%3C').replace('>','%3E')+'")'
FILA=('wP','wN','wB','wR','wQ','wK')
C='''/* abertura: cobre a página até o app.js montar a tela; se algo falhar, some sozinha em 9 s.
   Nome do app, seis peças acendendo em onda e a barra correndo. Só transform e opacity: segue fluido com o app.js carregando.
   Gerado por dev/art/abertura/cena.py */
#bcBoot{--cg:min(13.5vw,68px);position:fixed;inset:0;z-index:2147483647;overflow:hidden;background:#0a0c10;display:flex;flex-direction:column;align-items:center;justify-content:center;animation:bcBootOut .2s 9s forwards}
#bcBoot.off{opacity:0;pointer-events:none;transition:opacity .2s linear}
@keyframes bcBootOut{to{opacity:0;visibility:hidden}}
#bcBoot .carga-f{display:flex}
#bcBoot .carga-f i{display:block;width:var(--cg);height:var(--cg);background:center/100% no-repeat;opacity:.26;animation:cargaOnda 1.35s calc(var(--cn)*.13s - .1s) cubic-bezier(.45,0,.55,1) infinite}
@keyframes cargaOnda{0%,46%,to{transform:none;opacity:.26}16%,22%{transform:translateY(-12%);opacity:1}}
#bcBoot b{margin-top:26px;font:900 min(12.5vw,60px)/.9 Sora,Manrope,sans-serif;letter-spacing:-.035em;color:#eceff3}
#bcBoot em{margin:9px 0 0;font:800 min(3.7vw,17px)/1 Sora,Manrope,sans-serif;letter-spacing:.5em;text-indent:.5em;color:#ff8a52}
#bcBoot .carga-b{position:relative;width:min(56vw,270px);height:4px;margin-top:34px;border-radius:4px;background:#1b222b;overflow:hidden}
#bcBoot .carga-b i{position:absolute;inset:0;border-radius:4px;background:#d4441f;transform:translateX(-100%);animation:cargaBarra 1.3s -.35s cubic-bezier(.5,.1,.4,1) infinite}
@keyframes cargaBarra{0%{transform:translateX(-60%) scaleX(.5)}50%{transform:translateX(5%) scaleX(.75)}to{transform:translateX(70%) scaleX(.5)}}
'''+''.join(f'#bcBoot .carga-{k}{{background-image:{enc(k)}!important}}\n' for k in FILA)+'''@media(prefers-reduced-motion:reduce){#bcBoot .carga-f i{animation:none;opacity:1}}
'''
H='<div id="bcBoot" aria-hidden="true"><div class="carga-f">'+''.join(f'<i class="carga-{k}" style="--cn:{n}"></i>' for n,k in enumerate(FILA))+'</div><b>BRUTAL</b><em>CHESS</em><div class="carga-b"><i></i></div></div>'
f=RP+'/dev/index.full.html';s=open(f).read()
i=s.index('/* abertura: cobre');j=s.index('</style>',i);s=s[:i]+C+s[j:]
s,n=re.subn(r'<div id="bcBoot"[^\n]*',lambda m:H,s,count=1);assert n==1
open(f,'w').write(s)

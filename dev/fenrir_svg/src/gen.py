# Gera ../fenrir.svg a partir de fenrir.tpl.svg. Tufos = curvas quadráticas.
import os
def path(pts,closed=True):
    """pts: (x,y,bow) — bow = curvatura do segmento que CHEGA no ponto (+ para fora no sentido horário)."""
    s='M%.1f,%.1f'%pts[0][:2]; n=len(pts)
    for i in (range(1,n+1) if closed else range(1,n)):
        a=pts[i-1]; b=pts[i%n]; k=b[2] if len(b)>2 else 0
        mx,my=(a[0]+b[0])/2,(a[1]+b[1])/2; dx,dy=b[0]-a[0],b[1]-a[1]
        s+=' Q%.1f,%.1f %.1f,%.1f'%(mx+dy*k,my-dx*k,b[0],b[1])
    return s+(' Z' if closed else '')
def tuftrow(seq,up=.14,down=-.22):
    """seq alterna vale,ponta,vale,ponta...: subida convexa, descida côncava"""
    return [(x,y,(up if i%2 else down)) for i,(x,y) in enumerate(seq)]
D=os.path.dirname(os.path.abspath(__file__))
P={}
top=[(96,64,-.1),(98,44,.12),(110,54,-.2),(116,34,.14),(124,50,-.2),(138,40,.16),(136,60,-.2),(160,66,-.1),(178,80,-.08)]
right=[(193,86,.16),(185,95,-.2),(197,103,.16),(187,111,-.2),(181,120,0),(168,124,0)]
inner=[(134,130,0),(114,148,0),(120,170,0),(106,186,0),(92,196,0),(66,201,0)]
mane=tuftrow([(66,201),(54,216),(42,204),(26,210),(36,194),(10,192),(30,178),(0,168),(26,156),(4,144),(28,134),(8,120),(34,112),(16,98),(48,96)],.13,-.24)[1:]
P['HEAD']=path(top+right+inner+mane)
P['MANE_D']=path(tuftrow([(42,150),(62,152),(46,166),(72,170),(54,182),(80,188),(66,201),(54,216),(42,204),(26,210),(36,194),(10,192),(30,178),(0,168),(26,156)],.12,-.22))
P['MANE_D2']=path(tuftrow([(40,112),(60,116),(28,134),(8,120),(34,112)],.12,-.2))
# luz no alto da cabeça e testa
P['FORE_L']=path([(52,98,0),(70,88,.1),(98,66,.05),(112,62,0),(100,72,-.1),(84,90,-.1),(66,100,0)])+' '+path([(118,58,0),(140,64,.1),(160,70,0),(140,70,-.1)])
# tufo central da testa (mais escuro)
P['FORE_D']=path([(108,64,0),(120,74,.1),(122,90,.05),(128,74,-.05),(134,66,0),(124,64,0)])+' '+path([(160,72,0),(176,84,.1),(182,96,0),(170,88,-.1)])
mseq=[(66,201),(54,216),(42,204),(26,210),(36,194),(10,192),(30,178),(0,168),(26,156),(4,144),(28,134),(8,120),(34,112),(16,98),(48,96)]
rs=[]
for i in range(1,len(mseq)-1,2):
    tx,ty=mseq[i]; vx,vy=mseq[i+1]
    rs.append('M%.1f,%.1f Q%.1f,%.1f %.1f,%.1f'%(tx+2.5,ty+0.8,tx+(vx-tx)*.35+1,ty+(vy-ty)*.35+2.5,tx+(vx-tx)*.7+1.5,ty+(vy-ty)*.7+2.5))
P['RIMS']=' '.join(rs)+' M152,62 Q168,70 178,80'
P['FURLINES']='M42,142 Q52,138 62,136 M50,124 Q60,120 70,120 M34,186 Q44,184 54,182 M16,192 Q28,192 38,192 M44,170 Q54,170 62,170'
P['CHEEK']=path([(76,122,0),(104,126,.02),(128,130,0),(150,128,0),(170,128,0),(182,140,-.1),(186,147,0),(175,155.5,0),(128,150,-.12),(124,164,-.05),(112,176,-.05),(98,183,0)]
  +tuftrow([(98,183),(88,174),(62,180),(76,166),(46,164),(68,152),(38,146),(64,138),(50,128)],.12,-.22)[1:]+[(76,122,-.05)])
fr=tuftrow([(58,104),(66,88),(80,92),(90,68),(104,74),(114,46),(126,62),(144,56),(148,70),(168,72),(176,84),(192,86),(188,98)],.2,-.1)
P['FRONT_OL']=path(fr,closed=False)
P['FRONT']=path(fr+[(186,104,0),(140,104,0),(60,120,0)])
out=open(D+'/fenrir.tpl.svg').read()
for k,v in P.items(): out=out.replace('{{%s}}'%k,v)
assert '{{' not in out
open(D+'/../fenrir.svg','w').write(out); print('ok')
pv=open(D+'/preview.tpl.html').read().replace('{{SVG}}',out)
open(D+'/../preview.html','w').write(pv); print('preview ok')

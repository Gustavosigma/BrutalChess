import sys;sys.path.insert(0,__file__.rsplit('/',1)[0])
from lib import *
iniciar('#2a2450',.4,8)
pedras(-15,16,-.2,9,5.2,['#574a58','#4a4152','#63535a'],1.9,.95);lajes(-16,17,-8,5,['#4d4350','#43394a','#574a52'])
fe=mat('fe','#8a8798',.42,brilho=.7,metal=.55);fe2=mat('fe2','#4a4656',.5,brilho=.5,metal=.4);our=mat('ouro','#f0b13c',.25,brilho=.7,metal=.55);mad=mat('md','#7d4a29',.7,cor2='#52301a',esc=(2.6,2.6,.4),tipo='madeira');madh=mat('mdh','#7d4a29',.7,cor2='#52301a',esc=(.4,2.6,2.6),tipo='madeira')
# fornalha de tijolo com coifa
FX=11.2;tj=['#8c4a3a','#774034','#9c5a46']
for z in np.arange(0,4.3,.42):
    for i in range(-5,6):
        x=FX+i*.72+(.36 if int(z/.42)%2 else 0);boca=abs(x-FX)<1.65*math.sqrt(max(0,1-(max(0,z-1.9)/1.35)**2)) and 1.0<z+.2<3.2
        if abs(x-FX)<3.2 and not boca:caixa('tj',(x,2.0+random.uniform(-.03,.03),z+.21),(.69,.9,.39),mat('tj'+(c:=random.choice(tj)),c,.9),bev=.05)
caixa('fn',(FX,3.9,2),(5.6,.3,4),mat('fuli','#2a120c',1),bev=0);caixa('fnl',(FX-1.9,3,2),(.3,2,4),mat('fuli','#2a120c',1),bev=0);caixa('fnr',(FX+1.9,3,2),(.3,2,4),mat('fuli','#2a120c',1),bev=0);caixa('piso',(FX,2.9,.95),(3.6,2,.3),fe2)
caixa('borda',(FX,1.45,.95),(6.6,.5,.3),mat('bd','#7a6a6c',.85),bev=.08);caixa('viga',(FX,1.6,4.35),(6.9,1.2,.5),madh,bev=.08)
malha('coifa',[(FX-3.2,1.2,4.6),(FX+3.2,1.2,4.6),(FX+3.2,5,4.6),(FX-3.2,5,4.6),(FX-1.3,3,8.4),(FX+1.3,3,8.4),(FX+1.3,5,8.4),(FX-1.3,5,8.4)],[(0,1,5,4),(1,2,6,5),(3,0,4,7)],mat('cf','#6a5a62',.9),liso=False)
for i in range(46):
    r=random.uniform(.13,.27);x=FX+random.uniform(-1.5,1.5);esfera('br',(x,2.4+random.uniform(-.2,1),1.15+random.uniform(0,.22)),r,random.choice([mat('br1','#ff5a1a',1,emis=3.4),mat('br2','#ff8c2a',1,emis=5),mat('br3','#43150c',1,emis=.3)]),(1,1,.8))
f1=vazio();f2=vazio()
for F_,l,q in((f1,1,((-1.0,1.25),(-.35,1.9),(.4,1.55),(1.05,1.1))),(f2,-1,((-.8,1.5),(-.1,1.45),(.55,1.95),(1.15,1.3)))):
    for x,h in q:chama((FX+x,2.7,1.2),h,F_,'fg',l)
luz('POINT',(FX,1.6,2.2),(0,0,0),'#ff9a55',330,.7);luz('AREA',(FX-1,.6,2.4),(5,-1,1.4),'#ff9a50',760,2)
# bigorna no toco
AX,AY=6.0,-.6;torno('toco',[(0,0),(1.55,0),(1.5,.1),(1.38,.6),(1.4,1.2),(1.3,1.3),(0,1.3)],mad,(AX,AY,0),sub=1)
for z in(.35,1.0):torno('aro',[(1.43,z),(1.5,z),(1.5,z+.16),(1.43,z+.16)],fe2,(AX,AY,0))
B=vazio((AX,AY,1.3));caixa('b1',(0,0,.16),(2.3,1.5,.32),fe,pai=B,bev=.1);caixa('b2',(0,0,.55),(1.15,1.0,.6),fe,pai=B,bev=.14);caixa('b3',(.25,0,1.08),(2.7,1.15,.56),fe,pai=B,bev=.08)
o=torno('chifre',[(0,0),(.5,0),(.47,.5),(.36,1.0),(.18,1.5),(0,1.72)],fe,(-1.05,0,1.12),(0,-86,0),pai=B,sub=1);o.scale=(.55,1,1)
TZ=1.3+1.36
CO=coroa((AX+.15,AY,TZ),.82,mat('ourq','#ffb63a',.28,emis=.12,brilho=.7,metal=.5),joia=[mat('rubi','#c22a2a',.2,brilho=.8),mat('safi','#2f64b8',.2,brilho=.8)]);caixa('brasa',(AX+.15,AY,TZ-.005),(1.5,1,.03),mat('qt','#ff7a2a',1,emis=1.8),bev=0)
# martinete: viga de madeira presa num poste, cabeça de ferro
PX,PZ=2.35,4.5;caixa('poste',(PX,.9,2.5),(.62,.62,5.0),mad,bev=.08);caixa('trav',(PX,.9,5.1),(.86,.86,.3),madh,bev=.07);caixa('basep',(PX,.7,.18),(1.6,2.2,.36),madh,bev=.07)
MT=vazio((PX,-.3,PZ-.2),(0,-17,0));caixa('viga',(1.75,0,0),(5.0,.46,.5),madh,pai=MT,bev=.07);L=AX+.15-PX
for x in(.0,1.6,L-.55,L+.5):caixa('cinta',(x,0,0),(.2,.54,.58),fe2,pai=MT,bev=.03)
caixa('cabo',(L,0,-.35),(.62,.62,.7),fe2,pai=MT,bev=.05);caixa('cab',(L,0,-.72),(1.25,1.0,.62),fe,pai=MT,bev=.12);tubo('eixo',[(0,-.3,0),(0,1.0,0)],.13,fe2,pai=MT);torno('pino',[(0,0),(.24,0),(.24,.1),(.14,.18),(0,.2)],our,(0,-.26,0),(90,0,0),seg=24,pai=MT)
# parede: escudo com espadas, ferramentas, correntes
caixa('ripa',(6.4,4.75,5.35),(4.6,.2,.3),madh)
for x,k in((4.7,0),(5.5,1),(6.4,2),(7.3,0),(8.1,1)):
    y=4.55
    if k==0:tubo('t',[(x-.1,y,5.3),(x-.22,y,4.4),(x+.12,y,3.7)],.055,fe);tubo('t',[(x+.1,y,5.3),(x+.22,y,4.4),(x-.12,y,3.7)],.055,fe)
    if k==1:tubo('t',[(x,y,5.3),(x,y,3.9)],.07,mad);caixa('t',(x,y,3.85),(.7,.3,.34),fe)
    if k==2:tubo('fer',[(x-.28,y,4.2),(x-.4,y,4.7),(x-.2,y,5.15),(x+.2,y,5.15),(x+.4,y,4.7),(x+.28,y,4.2)],.09,our)
ES=vazio((-5.6,4.6,4.0));torno('esc',[(0,.34),(.5,.3),(1.2,.12),(1.5,0),(1.6,.02),(1.6,.14),(1.45,.16)],mat('escd','#8a3038',.45,brilho=.5),rot=(90,0,0),pai=ES);torno('esc2',[(0,.5),(.3,.46),(.42,.32),(.42,.2)],our,rot=(90,0,0),pai=ES)
for s in(-1,1):
    E=vazio((0,.12,0),(0,s*42,0),ES);malha('lam',[(-.16,0,-.9),(.16,0,-.9),(.13,0,2.5),(0,0,2.9),(-.13,0,2.5)],[(0,1,2,3,4)],fe,esp=.08,pai=E);caixa('gd',(0,0,-.95),(.95,.18,.16),our,pai=E);tubo('ch',[(0,0,-1),(0,0,-1.7)],.1,mad,pai=E);esfera('pm',(0,0,-1.8),.17,our,pai=E)
for x in(-1.2,-.5):
    for i in range(9):tubo('elo',[(x,4.3,7-i*.36),(x+(.1 if i%2 else 0),4.3+(0 if i%2 else .1),6.85-i*.36),(x,4.3,6.7-i*.36)],.05,fe2)
# balde e barril
def balde(x,y,r,h):
    torno('bal',[(0,.05),(r*.8,.05),(r*.95,h*.5),(r,h),(r*.9,h),(r*.86,h*.55),(0,h*.55)],mad,(x,y,0));[torno('ab',[(r*(.8+.2*z)+.02,h*z),(r*(.8+.2*z)+.06,h*z),(r*(.82+.2*z)+.06,h*z+.12),(r*(.82+.2*z)+.02,h*z+.12)],fe2,(x,y,0)) for z in(.2,.75)];torno('ag',[(0,h*.8),(r*.93,h*.8)],mat('agua','#3f6f8a',.1,brilho=.9),(x,y,0))
balde(10.6,-.7,.62,.95);balde(-.4,2.6,1.0,2.0);balde(-3.0,3.0,1.1,2.2)
for i,(x,y) in enumerate(((3.9,-2.6),(4.7,-2.2),(7.4,-2.7))):torno('rst',[(0,0),(.13,0),(.17,.05),(.05,.1),(0,.1)],our,(x,y,0))
o=peca('pe',PEC+'wP.png',1.15,(3.9,-1.9,0),mat_peca('br','#fff4e2'),rot=10);o=peca('pr',PEC+'wR.png' if False else PEC+'wN.png',1.5,(8.75,-1.95,0),mat_peca('br','#fff4e2'),rot=-12)
luz('AREA',(-6,-10,10),(3,0,2),'#6f7ce0',900,8);luz('AREA',(2,-9,8),(6,0,2),'#ffb27a',900,5);luz('AREA',(0,2,9),(3,4,3),'#8fa8ff',240,3)
camera((1.0,-21,6.6),(1.0,2.2,2.3),.566)
salvar('forja',{'FA':(familia(f1),901),'FB':(familia(f2),902),'MA':(familia(MT),903),'CO':(familia(CO),904)},{'fogo':(FX,2.5,1.7),'bate':(AX+.15,AY-.5,TZ+1.1),'pivo':(PX,-.3,PZ-.2)})

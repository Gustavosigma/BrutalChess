import sys;sys.path.insert(0,__file__.rsplit('/',1)[0])
from lib import *
iniciar('#2b2440',.35,17)
# parede de reboco quente com lambri
reb=mat('reb','#a8705a',.95,cor2='#96604e',esc=(.6,.6,.6));caixa('par',(0,5.2,4),(44,.4,14),reb,bev=0)
mad=mat('mad','#7a4424',.55,cor2='#4f2a13',esc=(.35,2.6,2.6),tipo='madeira');mv=mat('mv','#5e3420',.6,cor2='#432313',esc=(2.6,2.6,.4),tipo='madeira')
tabuas(-17,19,-5.4,5,'#7a4424','#542c14',0,1.5);caixa('fr',(0,-5.6,-.9),(40,.4,1.7),mad)
our=mat('ouro','#e0a23c',.3,brilho=.7,metal=.5);cer=mat('cera','#f3e3c0',.5,sss=.4);lat=mat('lat','#b98a45',.35,brilho=.6,metal=.6)
br_=mat_peca('br','#fff4e2');pr_=mat_peca('pr','#5d4a66')
# tabuleiro com o peão sozinho
BX,BY=5.5,-.7;P=vazio((BX,BY,0),(0,0,8));caixa('tb',(0,0,.13),(4.3,3.5,.26),mat('tbm','#5a2f1a',.4),bev=.08,pai=P);cl=mat('cl','#e9cfa0',.45,cor2='#dcbc88',esc=(1,3,1));ec=mat('ec','#8a5231',.45,cor2='#74421f',esc=(1,3,1))
for i in range(5):
    for j in range(4):caixa('c',((i-2)*.8,(j-1.5)*.8,.275),(.78,.78,.05),cl if(i+j)%2 else ec,pai=P,bev=.012)
PE=vazio();o=peca('peao',PEC+'wP.png',1.9,(BX,BY-.1,.3),br_,rot=6);o.parent=PE
# vela: a luz vem dela e projeta a sombra do rei
VX,VY=2.35,-1.9;torno('cas',[(0,0),(.85,0),(.92,.08),(.86,.14),(.4,.12),(.34,.3),(.42,.34),(.42,.42),(0,.42)],lat,(VX,VY,0));tubo('asa',[(VX-.8,VY,.1),(VX-1.25,VY,.2),(VX-1.2,VY,.5),(VX-.75,VY,.35)],.06,lat)
torno('vela',[(0,.4),(.36,.4),(.37,1.2),(.35,1.75),(.3,1.84),(.2,1.76),(0,1.72)],cer,(VX,VY,0),sub=1)
for a,h in((.4,.7),(1.9,.45),(3.6,.8),(5.0,.55),(5.7,.35)):tubo('ping',[(VX+.35*math.cos(a),VY+.35*math.sin(a),1.75),(VX+.38*math.cos(a),VY+.38*math.sin(a),1.75-h)],.07,cer)
tubo('pav',[(VX,VY,1.7),(VX+.02,VY,1.95)],.025,mat('pav','#2a1a14',1));CH=vazio();chama((VX,VY,1.86),.85,CH,'vl')
luz('POINT',(VX,VY-.1,2.35),(0,0,0),'#ffae5c',620,.12);luz('AREA',(3.5,-.5,2.6),(8,5,3.6),'#ffb060',330,1.2)
# sombra gigante
from PIL import Image
im=Image.open(PEC+'wK.png').convert('RGBA');a=im.getchannel('A').point(lambda v:255 if v>90 else 0);im=im.crop(a.getbbox());SO=vazio()
so=peca('somb',PEC+'wK.png',5.5,(9.9,4.9,.55),mat('somb','#2c1220',1),esp=.012);so.parent=SO;so.rotation_euler=(0,math.radians(5),0)
# objetos da mesa
def livro(x,y,z,w,d,h,c,g):
    E=vazio((x,y,z),(0,0,g));m=mat('l'+c,c,.6);caixa('c1',(0,0,.035),(w,d,.07),m,bev=.02,pai=E);caixa('c2',(0,0,h-.035),(w,d,.07),m,bev=.02,pai=E);caixa('lo',(0,-d/2+.03,h/2),(w,.1,h),m,bev=.04,pai=E);caixa('pg',(0,.04,h/2),(w-.14,d-.12,h-.13),mat('pag','#e8dcc0',.9),bev=.01,pai=E)
    for q in(-.36,.36):caixa('fr',(q*w,-d/2-.022,h/2),(.05,.02,h*.96),our,bev=0,pai=E)
livro(10.0,1.3,0,3.0,2.1,.55,'#8a3440',-8);livro(10.1,1.25,.55,2.7,1.9,.45,'#2f5d56',6)
for x,y,g in((8.7,-1.7,70),(9.75,-1.95,-40)):o=peca('cap',PEC+'bP.png',1.15,(x,y,.32),pr_,rot=30);o.rotation_euler=(math.radians(10),math.radians(86),math.radians(g))
# relógio de xadrez em latão
RL=vazio((12.1,-.9,0),(0,0,-10));caixa('rx',(0,0,.75),(2.5,.9,1.35),mv,bev=.12,pai=RL)
for s in(-.6,.6):torno('rl',[(.0,.5),(.48,.5),(.55,.44),(.55,.4)],lat,(s,0,.78),(90,0,0),pai=RL);torno('mo',[(0,.51),(.44,.51)],mat('mostr','#fff1d2',.7),(s,0,.78),(90,0,0),pai=RL);caixa('pt',(s,-.53,.93),(.05,.03,.3),mat('pre','#2a1a1a',.7),pai=RL,bev=0);caixa('pt',(s+.1,-.53,.78),(.22,.03,.05),mat('pre','#2a1a1a',.7),pai=RL,bev=0);torno('bt',[(0,0),(.16,0),(.16,.22),(0,.26)],lat,(s,0,1.42),pai=RL)
# carta com lacre e pena, na sombra à esquerda
E=vazio((-1.6,-2.3,.02),(0,0,14));caixa('carta',(0,0,.02),(2.6,1.7,.04),mat('papel','#e6d6b4',.9),pai=E,bev=.01);[caixa('li',(-.2,.5-k*.24,.045),(1.7-.25*(k%2),.04,.01),mat('tinta','#5a4038',.9),pai=E,bev=0) for k in range(5)];torno('lacre',[(0,0),(.2,0),(.22,.05),(.12,.08),(0,.06)],mat('lac','#a8262c',.4,brilho=.6),(.9,-.55,.04),pai=E)
torno('tint',[(0,0),(.4,0),(.44,.1),(.4,.5),(.2,.6),(.24,.7),(0,.7)],mat('vid','#2c3558',.2,brilho=.9),(-3.7,-.6,0));folha(2.4,.3,.35,2.6,mat('pena','#e9e2d6',.9),(-3.7,-.6,.55),.15)
# parede: quadros e janela com luar à esquerda
for x,z,w,h,k in((-6.0,4.2,2.5,3.0,'wR'),(-1.4,4.5,2.0,2.5,'wB')):
    caixa('q',(x,4.9,z),(w,.2,h),our if k=='wB' else mv,bev=.07);caixa('qi',(x,4.8,z),(w-.4,.1,h-.4),mat('qi','#cdb48a',.9),bev=0);peca('qp',PEC+('bN' if k=='wR' else 'wQ')+'.png',h*.56,(x,4.74,z-h*.29),mat('qp','#4a2c34',.9),esp=.04)
for x in range(-16,18,2):caixa('lb',(x+.2,4.9,.55),(1.86,.14,1.5),mv,bev=.06)
caixa('lbt',(0,4.85,1.38),(44,.26,.18),mv,bev=.05)
luz('AREA',(-9,-11,9),(0,0,1),'#6a6cf0',620,8);luz('AREA',(6,-10,6),(6,0,1),'#ffb27a',520,4)
camera((1.0,-21,6.2),(1.0,2.2,2.5),.566)
salvar('sombra',{'PE':(familia(PE),901),'SO':(familia(SO),902),'CH':(familia(CH),903)},{'chama':(VX,VY,2.2),'pe':(BX,BY,.3)})

import sys;sys.path.insert(0,__file__.rsplit('/',1)[0])
from lib import *
iniciar('#8fb0b8',.5,11)
# amanhecer lá fora
fundo(80,-90,100,-30,40,[(.12,'#ffe2a0'),(.22,'#ffc07a'),(.36,'#e88f7e'),(.6,'#6a7fae')]);esfera('sol',(17,70,-5.5),3.2,mat('sol','#fff2c4',emis=2.2))
for k,(y,c,a,b) in enumerate(((62,'#a98a9a',-6.5,1.6),(46,'#6f8f86',-6.4,1.3),(30,'#3f6f5c',-4.4,.9))):
    V=[];n=80;w=y*1.25;z0=a
    for i in range(n+1):
        x=-w+2*w*i/n;V+=[(x,y,-40),(x,y,z0+b*(math.sin(x*.13+k*2)+.5*math.sin(x*.31+k)+.18*math.sin(x*1.3)))]
    malha('morro',V,[(2*i,2*i+2,2*i+3,2*i+1) for i in range(n)],mat('m%d'%k,c,1,emis=.5),liso=False)
for i in range(16):
    x=-12+i*3+random.uniform(-1,1);h=random.uniform(2.2,3.8);torno('cip',[(0,0),(.55,.4),(.6,1),(.3,h*.7),(0,h)],mat('cip','#2f5a48',1,emis=.18),(x,29,-5.6),seg=16)
# estufa: esquadrias, viga, vidro
br=mat('esq','#d9d6c4',.6,cor2='#bfbba6',esc=(1,1,2));pe=mat('mur','#8a7a6a',.9)
for i in range(-9,11):caixa('m',(i*1.9+.4,5.4,4),(.16 if i%3 else .34,.24,8),br,bev=.03)
for z in(1.05,3.9,6.2):caixa('m',(0,5.4,z),(44,.26,.2),br,bev=.03)
pedras(-17,18,-.6,1.0,5.3,['#8c7b6c','#7a6a60','#9a8874'],1.3,.55,nome='pt')
tabuas(-17,19,-5.2,4.6,'#a0673a','#754522',0,1.35);caixa('frente',(0,-5.4,-.9),(40,.4,1.8),mat('fr','#7a4826',.7,cor2='#57301a',esc=(.4,2.6,2.6),tipo='madeira'))
ver=[mat('v1','#4f9a57',.6,cor2='#3a7d48',esc=(2,2,2),sss=.15),mat('v2','#6db35a',.6,cor2='#4d9150',esc=(2,2,2),sss=.15),mat('v3','#2f6f4c',.65,cor2='#245a40',esc=(2,2,2))]
bar=mat('bar','#c96f45',.85,cor2='#b05c38',esc=(3,3,3));bar2=mat('bar2','#4d6f8a',.5,brilho=.5);lat=mat('lat','#d09a48',.3,brilho=.7,metal=.6)
def planta(x,y,z,n,l,larg,m,i0=.35,i1=1.35,cai=.55,pai=None):
    for i in range(n):
        t=i/n;folha(l*(1-.45*t)*random.uniform(.85,1.12),larg,i0+(i1-i0)*(1-t),i*2.4+random.uniform(-.2,.2),m if not isinstance(m,list) else random.choice(m),(x,y,z),cai,pai)
br_=mat_peca('br','#fff4e2')
# três estágios: broto, peão nascendo, dama inteira
G1=vazio();G2=vazio();G3=vazio()
vaso(3.5,-1.2,.72,1.0,bar);tubo('cl',[(3.5,-1.2,.9),(3.55,-1.2,1.2),(3.5,-1.2,1.55)],.05,ver[1],pai=G1)
for a,i in((.2,1.0),(3.3,1.0),(1.8,.5)):folha(.62,.17,i,a,ver[1],(3.5,-1.2,1.5),.5,G1)
vaso(6.0,-.5,.92,1.2,bar);planta(6.0,-.5,1.1,9,1.25,.24,ver,.7,1.4,.6,G2);tubo('cl',[(6,-.5,1),(6.05,-.5,1.5),(6,-.5,1.75)],.1,ver[2],pai=G2);planta(6.0,-.55,1.72,5,.55,.16,ver[1],.9,1.3,.2,G2);o=peca('p2',PEC+'wP.png',1.45,(6.0,-.5,1.72),br_);o.parent=G2
vaso(9.7,.1,1.25,1.45,bar2);planta(9.7,.1,1.35,17,2.3,.36,ver,.55,1.45,.6,G3);planta(9.7,-.1,1.9,7,1.0,.24,ver[1],.8,1.35,.3,G3);o=peca('p3',PEC+'wQ.png',2.9,(9.7,-.15,1.85),br_);o.parent=G3
for p,G in(((3.5,-1.2,1.0),G1),((6,-.5,1.2),G2),((9.7,.1,1.4),G3)):pass
# regador pendurado por corda numa roldana
VX,VZ=7.0,5.9;caixa('vg',(2,.2,6.2),(30,.4,.3),mat('vg','#7a4826',.7),bev=.05)
RG=vazio((5.35+1.5,-.6,4.55));az=mat('reg','#c4473a',.35,brilho=.6)
torno('reg',[(0,-.62),(.68,-.62),(.72,-.55),(.62,.35),(.56,.42),(0,.42)],az,pai=RG,sub=1);torno('aro',[(.66,-.2),(.72,-.2),(.72,-.08),(.65,-.08)],lat,pai=RG)
tubo('bico',[(-.55,0,-.35),(-.95,0,-.1),(-1.25,0,.35),(-1.42,0,.55)],.12,az,pai=RG,raios=[1.3,1,.8,.8]);torno('ros',[(0,0),(.12,0),(.3,.2),(.3,.26),(0,.3)],lat,(-1.4,0,.5),(0,-58,0),pai=RG,seg=32)
tubo('alc',[(.55,0,-.3),(1.05,0,-.1),(1.0,0,.55),(.5,0,.72),(-.35,0,.4)],.075,az,pai=RG);tubo('corda',[(.35,0,.7),(.35,0,1.6)],.045,mat('corda','#d8bd8a',.95),pai=RG)
# bancada: ferramentas, saquinho, vasos, regas
def pequeno(x,y,r,m,k):
    vaso(x,y,r,r*1.35,m)
    if k:planta(x,y,r*1.25,9,r*1.9,r*.3,ver,.4,1.3)
pequeno(12.2,1.8,.7,bar,1);pequeno(12.9,-.9,.55,bar,1);pequeno(1.1,2.6,.75,bar2,1);pequeno(-1.2,2.9,.6,bar,1);pequeno(-4.4,2.4,.95,bar,1);pequeno(-8.2,2.6,1.1,bar2,1)
for i in range(3):o=torno('vz',[(0,0),(.3,0),(.42,.6),(.48,.62),(.48,.76),(.4,.76),(.33,.1),(0,.1)],bar,(1.35+i*.2,-.9,.42+.0*i),(0,86,8))
E=vazio((-1.2,-2.0,.12),(0,0,22));tubo('cabo',[(-.9,0,.05),(0,0,.05)],.11,mad:=mat('mad','#c98a4a',.6),pai=E);tubo('hs',[(0,0,.05),(.4,0,.14)],.05,mat('aco','#9aa0a8',.35,metal=.6),pai=E);malha('pa',[(.35,-.22,.12),(.35,.22,.12),(1.0,.24,.05),(1.35,0,.02),(1.0,-.24,.05)],[(0,1,2,3,4)],mat('aco','#9aa0a8',.35,metal=.6),esp=.05,pai=E)
for i in range(26):esfera('tr',(random.gauss(4.8,1.0),random.gauss(-2.4,.35),.04),random.uniform(.03,.09),mat('terra','#3a2418',1),seg if False else (1,1,.7))
# trepadeira na viga e folhagem em primeiro plano na sombra
for i in range(90):folha(random.uniform(.5,.9),.16,random.uniform(1.6,2.7),random.uniform(0,6.28),random.choice(ver),(random.uniform(-13,14),random.uniform(-.1,.5),6.15),.5)
for i in range(16):folha(random.uniform(2.4,3.8),.5,random.uniform(.3,1.0),random.uniform(-.6,1.5),ver[2],(-12.6+random.uniform(-.5,.8),-2.6,-.2),.5)
sol=bpy.data.lights.new('s','SUN');sol.energy=3.6;sol.color=hexc('#ffc98a')[:3];sol.angle=.06;o=bpy.data.objects.new('s',sol);bpy.context.collection.objects.link(o);o.rotation_euler=(math.radians(-62),math.radians(24),0)
luz('AREA',(9,-9,8),(7,0,2),'#ffe6c0',1350,5);luz('AREA',(-6,-12,9),(2,0,1),'#9fc4d8',520,9)
camera((1.0,-21,6.9),(1.0,2.2,2.25),.566)
salvar('jardim',{'P1':(familia(G1),901),'P2':(familia(G2),902),'P3':(familia(G3),903),'RG':(familia(RG),904)},{'bico':(5.35+1.5-1.6,-.6,4.55+.7),'corda':(5.35+1.85,-.6,6.9),'pe1':(3.5,-1.2,1),'pe2':(6,-.5,1.2),'pe3':(9.7,.1,1.4)})

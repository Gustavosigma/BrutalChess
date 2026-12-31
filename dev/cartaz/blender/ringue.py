import sys;sys.path.insert(0,__file__.rsplit('/',1)[0])
from lib import *
iniciar('#1b2550',.45,4)
lona=mat('lona','#5f7fae',.85,cor2='#5474a2',esc=(.6,.6,.6));verm=mat('verm','#c0332c',.35,brilho=.6);bran=mat('bran','#ece2d0',.6);cr=mat('cromo','#b9bccb',.25,brilho=.8,metal=.7);esc=mat('esc','#262a44',.8)
caixa('lona',(2,1,-.2),(24,11.4,.4),lona,bev=.1);caixa('aba',(2,-4.9,-1.4),(24.2,.3,2.2),mat('aba','#8c2a2c',.7),bev=.05);torno('circ',[(1.9,.012),(2.08,.012)],bran,(6.4,-.2,0));caixa('fx',(2,-4.1,.012),(23,.3,.01),bran,bev=0)
# plateia: peões na sombra, em arquibancada
pl=[mat('pl%d'%i,c,.9) for i,c in enumerate(('#3a4474','#323b68','#454c80','#5a4668'))]
def espectador(x,y,z,h):
    m=random.choice(pl);torno('pq',[(0,0),(.42,0),(.44,.1),(.3,.22),(.2,.5),(.16,.72),(.3,.78),(.3,.84),(.14,.88),(0,.88)],m,(x,y,z),seg=20).scale=(h,h,h);esfera('cb',(x,y,z+h*1.08),.29*h,m)
for f in range(6):
    y=9.5+f*2.2;z=-2.6+f*.95;caixa('arq',(2,y+.6,z-1),(60,2.2,2),mat('arq','#20264a',1),bev=0);x=-17-f*2+random.uniform(0,.8)
    while x<20+f*2:espectador(x,y,z,random.uniform(1.25,1.6));x+=random.uniform(1.15,1.7)
# cordas, postes e canto vermelho
CX,CY=12.4,6.0
def poste(x,y,m):
    torno('po',[(0,0),(.26,0),(.26,4.3),(.34,4.34),(.34,4.6),(0,4.7)],cr,(x,y,0),seg=32)
    for z in(1.35,2.45,3.55):caixa('alm',(x-.28*(1 if x>0 else -1),y-.35,z),(.62,.5,.86),m,(0,0,45 if x>0 else -45),bev=.12)
poste(CX,CY,verm);poste(-8.6,CY,mat('azul','#2f56a6',.35,brilho=.6))
for z,m in((1.35,verm),(2.45,bran),(3.55,verm)):
    tubo('c',[(-8.6,CY-.3,z),(-3,CY-.3,z-.05),(2,CY-.3,z-.08),(7,CY-.3,z-.05),(CX-.2,CY-.3,z)],.085,m);tubo('c',[(CX-.2,CY-.4,z),(CX+.1,1,z-.05),(CX+.3,-5,z)],.085,m)
for x in(-3.5,2.4,7.2):tubo('tir',[(x,CY-.32,1.3),(x,CY-.32,3.55)],.05,bran)
# banquinho, balde, toalha
B=vazio((10.6,2.9,0),(0,0,20));torno('ban',[(0,1.0),(.72,1.0),(.76,1.06),(.76,1.2),(.7,1.26),(0,1.26)],verm,pai=B)
for a in range(4):c,s=math.cos(a*1.57+.78),math.sin(a*1.57+.78);tubo('pe',[(c*.45,s*.45,1.0),(c*.66,s*.66,0)],.06,cr,pai=B)
torno('bal',[(0,.03),(.42,.03),(.56,.85),(.6,.87),(.55,.87),(.42,.4),(0,.4)],cr,(9.0,3.6,0));tubo('al',[(8.45,3.6,.85),(8.6,3.4,1.35),(9.4,3.4,1.35),(9.55,3.6,.85)],.03,cr)
V=[];n=14
for i in range(n+1):
    for j in range(9):
        t=i/n;V.append((12.05+.06*math.sin(j*1.7),4.0-j*.13,3.72-abs(t-.5)*2.6 if True else 0));V[-1]=(V[-1][0]+(.22 if t>.5 else -.16),V[-1][1],V[-1][2])
malha('toalha',V,[(i*9+j,i*9+j+1,(i+1)*9+j+1,(i+1)*9+j) for i in range(n) for j in range(8)],bran,esp=.04)
# o rei e as luvas
KX,KY=6.4,-.3;R_=peca('rei',PEC+'wK.png',3.9,(KX,KY,0),mat_peca('br','#fff4e2'),rot=-6,esp=.5);K=vazio();R_.parent=K
def luva(s):
    E=vazio((KX+s*1.52,KY-1.25,1.75),(0,s*-14,s*-16));mb=bpy.data.metaballs.new('lv%d'%s);mb.resolution=mb.render_resolution=.06;mb.threshold=.3
    for x,y,z,r,sx,sy,sz in((0,0,.3,1.0,.78,.72,.86),(0,-.22,.52,.9,.74,.62,.6),(-s*.52,-.22,.22,.55,.42,.5,.66)):
        e=mb.elements.new();e.type='ELLIPSOID';e.co=(x,y,z);e.radius=r;e.size_x,e.size_y,e.size_z=sx,sy,sz
    o=bpy.data.objects.new('lv',mb);bpy.context.collection.objects.link(o);mb.materials.append(verm);o.parent=E
    torno('pun',[(.42,-.72),(.5,-.72),(.52,-.3),(.46,-.2)],bran,pai=E,sub=1);torno('pun2',[(.51,-.56),(.54,-.56),(.55,-.44),(.52,-.44)],verm,pai=E);tubo('cad',[(-.2,-.52,-.6),(.2,-.52,-.3)],.03,verm,pai=E);tubo('cad',[(.2,-.52,-.6),(-.2,-.52,-.3)],.03,verm,pai=E);return E
LE,LD=luva(-1),luva(1)
# refletores
for x in(1.5,5.6,9.7):
    caixa('tr',(x,3,8.0),(.3,.3,.3),esc)
caixa('tre',(4,3,6.1),(34,.2,.16),esc);caixa('tre',(4,3,6.75),(34,.2,.16),esc)
for i in range(-14,20):caixa('tre',(i*1.0,3,6.42),(.08,.1,.95),esc,(0,40*(1 if i%2 else -1),0),bev=0)
for x in(3.2,6.4,9.6):
    torno('ref',[(0,.5),(.3,.45),(.55,0),(.6,0),(.36,.55),(0,.6)],esc,(x,2.6,5.45));torno('lz',[(0,.06),(.52,.06)],mat('lz','#fff3d0',1,emis=7),(x,2.6,5.45));luz('SPOT',(x,2.4,5.3),(6.4+(x-6.4)*.25,-.6,0),'#fff0d2',1500,.3,62,.7)
luz('SPOT',(6,-10,9),(6.4,0,1.6),'#ffe0b8',2600,1.2,40,.8);luz('AREA',(-8,-9,8),(2,0,1),'#5f7cff',620,7);luz('AREA',(2,6,7.5),(2,14,0),'#8a90ff',1700,9)
camera((1.0,-21,5.6),(1.0,2.2,2.3),.566)
salvar('ringue',{'RE':(familia(K),901),'LE':(familia(LE),902),'LD':(familia(LD),903)},{'pe':(KX,KY,0),'t1':(3.2,2.6,5.45),'t2':(6.4,2.6,5.45),'t3':(9.6,2.6,5.45),'chao1':(4.2,-1,0),'chao2':(8.8,-1,0),'le':(KX-1.52,KY-1.25,1.2),'ld':(KX+1.52,KY-1.25,1.2)})

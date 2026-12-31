import sys;sys.path.insert(0,__file__.rsplit('/',1)[0])
from lib import *
iniciar('#2a2a5c',.5,21)
pc=['#5b5476','#51496c','#675c7e'];pedras(-15,17,-1,10,5.6,pc,1.9,.95)
lajes(-16,3.4,-7,5.4,['#4d4668','#443d5e','#565070'],1.9)
our=mat('ouro','#f0b13c',.25,brilho=.7,metal=.5);pp=mat('pass','#a8323a',.9,cor2='#942a34',esc=(2,2,2));deg=[mat('dg%d'%i,c,.85,cor2=c2,esc=(1.4,1.4,1.4)) for i,(c,c2) in enumerate((('#8d82a0','#7c718f'),('#978ba6','#857a96')))]
# escada: 8 degraus até a porta de luz
X0,DX,DZ,N=2.9,1.02,.46,8;Y0,Y1=-2.6,2.0
for i in range(N):
    x=X0+i*DX;z=(i+1)*DZ;caixa('dg',(x+4.5,(Y0+Y1)/2,z-.11),(9.0,Y1-Y0,.22),deg[i%2],bev=.05);caixa('dgc',(x+4.6,(Y0+Y1)/2,z-.33),(8.94,Y1-Y0-.12,.26),deg[1-i%2],bev=.02);caixa('pas',(x+4.48,-.3,z+.015),(9.02,1.9,.05),pp,bev=.02);caixa('fio',(x-.02,-1.2,z+.02),(.06,.1,.055),our,bev=0);caixa('fio',(x-.02,.6,z+.02),(.06,.1,.055),our,bev=0)
TX,TZ=X0+N*DX,N*DZ;caixa('pat',(TX+3,.4,TZ-.1),(6.2,6.4,.24),deg[0],bev=.05)
# corrimão de pedra do lado de lá
for i in range(N+1):
    x=X0+i*DX-.1;z=i*DZ;torno('bl',[(0,0),(.17,0),(.17,.08),(.09,.16),(.16,.42),(.09,.72),(.15,.8),(.15,.88),(0,.88)],deg[1],(x+.55,1.9,z+DZ*.9),seg=24)
o=tubo('cor',[(X0+.2,1.9,1.35),(TX+.4,1.9,TZ+1.35)],.15,deg[0]);torno('pl',[(0,0),(.36,0),(.36,.2),(.26,.3),(.26,1.5),(.36,1.6),(.36,1.75),(0,1.8)],deg[0],(X0-.25,1.9,0),seg=32);esfera('bola',(X0-.25,1.9,2.1),.32,our)
# porta em arco com luz
PX=TX+1.55;PY=4.9;luzp=mat('luzp','#ffe7a8',1,emis=3.2)
V=[(PX-1.15,PY,TZ),(PX+1.15,PY,TZ)]+[(PX+1.15*math.cos(a),PY,TZ+1.75+1.15*math.sin(a)) for a in np.linspace(0,math.pi,20)];malha('vao',V,[tuple(range(len(V)))],luzp,liso=False)
for i in range(11):
    a=math.pi*i/10;caixa('ar',(PX+1.42*math.cos(a),PY-.2,TZ+1.75+1.42*math.sin(a)),(.5,.8,.44),deg[i%2],(0,-math.degrees(a),0),bev=.07)
for s in(-1,1):
    for k in range(4):caixa('ar',(PX+s*1.42,PY-.2,TZ+.22+k*.44),(.52,.8,.42),deg[k%2],bev=.07)
# coroa no pedestal, contra a luz
torno('ped',[(0,0),(.55,0),(.55,.14),(.4,.24),(.36,.8),(.5,.9),(.5,1.0),(0,1.0)],deg[0],(PX,3.2,TZ),seg=32);coroa((PX,3.2,TZ+1.02),.62,our,joia=[mat('rubi','#c22a2a',.2,brilho=.8)])
luz('AREA',(PX,3.6,TZ+2.2),(X0+2,-1,1),'#ffd27a',900,2);luz('POINT',(PX-.2,2.2,TZ+1.6),(0,0,0),'#ffd890',160,.4)
# tochas, estandartes, colunas, janela alta
T1=(2.1,4.7,3.55);T2=(6.6,4.7,4.75)
for t in(T1,T2):tocha(*t)
def estand(x,z,h,m):
    V=[];n=14
    for j in range(n+1):
        t=j/n
        for i in range(7):u_=i/6;V.append((x+(u_-.5)*1.5,5.05+.07*math.sin(u_*9+t*3),z-h*t-(.55*(1-abs(u_-.5)*2) if j==n else 0)*-1*0-(.5*(1-abs(u_*2-1)) if j==n else 0)))
    malha('est',V,[(j*7+i,j*7+i+1,j*7+i+8,j*7+i+7) for j in range(n) for i in range(6)],m,esp=.04);tubo('var',[(x-.95,5.0,z+.03),(x+.95,5.0,z+.03)],.06,our)
    o=peca('bz',PEC+'wK.png',1.05,(x,4.94,z-h*.68),mat('bz','#f0b13c',.5),esp=.08)
estand(4.35,6.4,2.7,pp);estand(-.4,6.0,2.9,pp);estand(-6.6,6.0,2.9,pp)
for x in(-3.5,-10):
    torno('col',[(0,0),(.95,0),(.95,.3),(.75,.45),(.68,.6),(.62,8),(0,8)],deg[0],(x,3.6,0))
for i,(x,y,k,h) in enumerate(((.2,-1.4,'wP',1.15),(1.2,.6,'wP',1.15),(-.9,.9,'wP',1.15))):peca('fila',PEC+k+'.png',h,(x,y,0),mat_peca('br','#fff4e2'),rot=8)
# o peão que sobe
P=vazio();o=peca('sobe',PEC+'wP.png',1.35,(X0+.45+DX*1,-1.05,2*DZ+.03),mat_peca('br','#fff4e2'),rot=8);o.parent=P
luz('AREA',(-6,-11,10),(1,0,1),'#7f86ff',1000,8);luz('AREA',(5,-10,8),(6,-1,2),'#ffc79a',1100,5)
camera((1.0,-21,6.4),(1.0,2.2,2.75),.566)
pt={'d%d'%i:(X0+.45+DX*i,-1.05,(i+1)*DZ+.03) for i in range(N)};pt.update(t1=(T1[0],T1[1],T1[2]+.6),t2=(T2[0],T2[1],T2[2]+.6),porta=(PX,PY,TZ+1.5))
salvar('escada',{'PE':(familia(P),901)},pt)

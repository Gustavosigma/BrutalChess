# cartões de modo da Início: bots, online, amigo. python minis.py [nome] → /tmp/cen/<nome>.blend
import sys;sys.path.insert(0,__file__.rsplit('/',1)[0])
from lib import *
def sala(par='#403c58'):
    iniciar('#26305e',.5,3);p=mat('par',par,.9,cor2='#383450');caixa('par',(0,5.4,3),(40,.4,16),p,bev=0)
    for i in range(-12,13):caixa('lam',(i*1.25,5.15,-.4),(1.15,.12,3.2),mat('lam','#332f50',.85),bev=.06)
    tabuas(-14,14,-6,4.6,'#7a4526','#50290f',0,1.7)
def janela(x,z,l=2.6,a=2.7):
    md=mat('mold','#6b3f2a',.6,cor2='#573020',esc=(1,1,.4),tipo='madeira');caixa('ceu',(x,5.16,z),(l,.05,a),mat('ceu','#34408a',1,emis=.75),bev=0);esfera('lua',(x+l*.2,5.12,z+a*.2),.42,mat('lua','#fff0c8',1,emis=1.6),(1,.05,1))
    for i in range(9):esfera('es',(x+random.uniform(-.45,.45)*l,5.12,z+random.uniform(-.4,.45)*a),.035,mat('es','#dfe6ff',1,emis=2))
    for s_ in(-1,1):caixa('m',(x+s_*l/2,5.05,z),(.2,.3,a+.2),md);caixa('m',(x,5.05,z+s_*a/2),(l+.2,.3,.2),md)
    caixa('m',(x,5.08,z),(.1,.2,a),md);caixa('m',(x,5.08,z),(l,.2,.1),md);caixa('pt',(x,4.8,z-a/2-.1),(l+.7,.8,.14),md)
def tab(x,y,n,m,q,g):
    P=vazio((x,y,0),(0,0,g));caixa('tb',(0,0,.14),(n*q+.5,m*q+.5,.28),mat('tbm','#5a2f1a',.4,cor2='#3f1f10',esc=(1,.4,1),tipo='madeira'),bev=.08,pai=P);cl=mat('cl','#e9cfa0',.45,cor2='#dcbc88',esc=(1,3,1));ec=mat('ec','#8a5231',.45,cor2='#74421f',esc=(1,3,1))
    for i in range(n):
        for j in range(m):caixa('c',((i-(n-1)/2)*q,(j-(m-1)/2)*q,.295),(q-.02,q-.02,.05),cl if(i+j)%2 else ec,pai=P,bev=.012)
    bpy.context.view_layer.update();return lambda i,j:P.matrix_basis@Vector(((i-(n-1)/2)*q,(j-(m-1)/2)*q,.32))
def luzes(q=1500):
    luz('SPOT',(5.5,-3.5,8.5),(0,0,.8),'#ffbe70',q*3.2,.5,70,.7);luz('AREA',(-7,-8,7),(0,0,1),'#7f8cff',620,6);luz('AREA',(3,-9,5),(0,0,1.4),'#ffcfa0',900,4);luz('AREA',(-3,4,7),(0,1,2),'#8fa8ff',420,4)
W=mat_peca;PEP=lambda k:PEC+k+'.png'
def bots():
    sala();janela(-3.6,4.5);c=tab(0,-1.2,6,4,.86,0);br=W('br','#fff4e2');pr=W('pr','#5d4a66');la=mat('lata','#c4473a',.32,brilho=.6);la2=mat('lata2','#8a92a8',.35,brilho=.7,metal=.5);oc=mat('olho','#ffd27a',1,emis=6);pre=mat('pre','#2b2630',.5)
    R=vazio((0,1.75,0));caixa('cor',(0,0,1.25),(2.1,1.4,1.7),la,pai=R,bev=.22);caixa('pt',(0,-.72,1.3),(1.2,.06,.8),la2,pai=R,bev=.08)
    for x in(-.35,0,.35):torno('bt',[(0,0),(.1,0),(.1,.06),(0,.08)],mat('b%d'%int(x*100),('#ffbe70','#6db35a','#5f8fd0')[int((x+.35)/.35+.5)],.4,emis=.6),(x,-.75,1.3),(90,0,0),pai=R,seg=20)
    torno('pes',[(.0,2.05),(.4,2.05),(.4,2.4),(0,2.4)],la2,pai=R);CA=vazio((0,-.1,3.15),(0,5,0),R);caixa('cab',(0,0,0),(2.3,1.5,1.55),la,pai=CA,bev=.3);caixa('vis',(0,-.76,.08),(1.75,.06,.82),pre,pai=CA,bev=.2)
    for s in(-1,1):torno('ol',[(0,0),(.22,0),(.22,.05),(0,.07)],oc,(s*.42,-.79,.1),(90,0,0),pai=CA);torno('or',[(0,0),(.32,0),(.32,.14),(.2,.22),(0,.22)],la2,(s*1.13,0,.05),(0,s*90,0),pai=CA)
    tubo('ant',[(0,0,.75),(.05,0,1.05),(0,0,1.3)],.05,la2,pai=CA);esfera('an',(0,0,1.38),.17,oc,pai=CA)
    tubo('br1',[(-1.05,0,1.7),(-1.75,-.3,1.5),(-1.9,-1.0,1.1),(-1.75,-1.35,.95)],.15,la2,pai=R);tubo('br2',[(1.05,0,1.7),(1.75,-.4,1.8),(1.6,-1.4,2.0),(1.15,-1.95,1.95)],.15,la2,pai=R);esfera('mao',(1.1,-2.0,1.9),.26,la,pai=R);esfera('mao',(-1.75,-1.4,.9),.26,la,pai=R)
    peca('p',PEP('bN'),1.35,(1.08,-.42,.62),pr)
    for k,i,j,h in(('wK',3,0,1.75),('wP',1,0,1.05),('wP',5,1,1.05),('wN',0,1,1.4) if 0 else('wP',2,1,1.05),('bR',0,3,1.2),('bP',1,2,1.0)):peca('q',PEP(k),h,c(i,j),br if k[0]=='w' else pr)
    luzes();camera((0,-17,7.0),(0,0,1.75),.25)
def online():
    sala();janela(3.7,4.6);br=W('br','#fff4e2');pr=W('pr','#5d4a66');lat=mat('lat','#d09a48',.3,brilho=.7,metal=.6);mar=mat('mar','#3f78a8',.4,brilho=.5);ter=mat('ter','#7fae62',.7,cor2='#5f9455',esc=(1.5,1.5,1.5))
    G=vazio((0,.3,2.55),(0,18,0));esfera('gl',(0,0,0),1.6,mar,pai=G)
    # continentes: manchas em relevo sobre a esfera
    from mathutils import noise
    me=bpy.data.meshes.new('ct');bm=bmesh.new();bmesh.ops.create_icosphere(bm,subdivisions=6,radius=1.0);fo=[f for f in bm.faces if noise.noise(f.calc_center_median()*1.55+Vector((3.1,7.2,1.4)))+.45*noise.noise(f.calc_center_median()*4)<.06];bmesh.ops.delete(bm,geom=fo,context='FACES');bm.to_mesh(me);bm.free();o=obj('ct',me,ter,liso=True,pai=G);o.scale=(1.61,)*3;o.modifiers.new('e','SOLIDIFY').thickness=-.03
    tubo('arco',[(1.86*math.sin(a),0,1.86*math.cos(a)) for a in np.linspace(-.1,math.pi+.1,16)],.09,lat,pai=G)
    for z in(1.72,-1.72):esfera('pn',(0,0,z*1.06),.15,lat,pai=G)
    torno('bs',[(0,0),(1.15,0),(1.2,.1),(1.05,.2),(.35,.32),(.18,.45),(.16,.9),(0,.9)],lat,(.35,.3,0),sub=1)
    tubo('sig',[(-2.45,-1.3,1.8),(-2.3,-1.4,3.3),(-1.0,-1.5,4.75),(1.0,-1.5,4.75),(2.3,-1.4,3.3),(2.45,-1.3,1.8)],.035,mat('sig','#ffd27a',1,emis=4)) if 0 else None
    for i in range(13):
        t=(i+.5)/13;a=math.pi*t;esfera('sg',(-2.55*math.cos(a),-1.0,1.95+2.35*math.sin(a)*.95),.065,mat('sig','#ffd27a',1,emis=5))
    for x,k,h,m,g in((-2.6,'wK',2.0,br,10),(2.6,'bK',2.0,pr,-10)):
        torno('pd',[(0,0),(.95,0),(.95,.12),(.85,.2),(0,.2)],mat('tbm','#5a2f1a',.4),(x,-1.0,0));peca('k',PEP(k),h,(x,-1.0,.2),m,rot=g)
    luzes();camera((0,-17,6.8),(0,0,1.75),.25)
def amigo():
    sala();br=W('br','#fff4e2');pr=W('pr','#5d4a66');c=tab(0,-.4,5,5,.8,0)
    def caneca(x,y,g,cor,n):
        E=vazio((x,y,0),(0,0,g));mz=mat(n,cor,.3,brilho=.55);torno('can',[(0,.02),(.5,.02),(.56,.06),(.62,.16),(.64,.5),(.64,1.22),(.62,1.27),(.57,1.27),(.55,1.2),(.55,.2),(0,.16)],mz,pai=E,sub=1);torno('caf',[(0,1.02),(.55,1.02)],mat('cafe','#3b1d10',.2,brilho=.6),pai=E);tubo('al',[(.6,0,1.02),(.95,0,1.05),(1.12,0,.72),(.98,0,.36),(.6,0,.32)],.095,mz,pai=E);torno('fx',[(.643,.82),(.65,.83),(.65,.93),(.643,.94)],mat('fx','#f0e4cc',.5),pai=E)
    caneca(-3.15,-1.1,170,'#38618c','l1');caneca(3.15,-1.1,10,'#b5382c','l2')
    for k,i,j,h,m,g in(('wK',1,1,2.05,br,14),('bK',3,1,2.05,pr,-14),('wP',0,2,1.1,br,8),('bP',4,2,1.1,pr,-8),('wN',0,4,1.45,br,0),('bN',4,4,1.45,pr,0),('wP',1,3,1.05,br,0),('bP',3,3,1.05,pr,0)):peca('k',PEP(k),h,c(i,j),m,rot=g)
    # varal de luzinhas
    pts=[(-6,3.2,4.2),(-3,3.2,3.2),(0,3.2,3.5),(3,3.2,3.2),(6,3.2,4.2)];tubo('fio',pts,.025,mat('pre','#2b2630',.5))
    for i,x in enumerate(np.linspace(-4.6,4.6,10)):esfera('lz',(x,3.15,(3.3+.16*math.cos(x*1.05)+.06*max(0,abs(x)-3)**1.6)),.15,mat('lz%d'%(i%2),('#ffd27a','#ff9d5c')[i%2],1,emis=4))
    luzes();camera((0,-17,7.0),(0,0,1.25),.222)
for k in sys.argv[1:] or('bots','online','amigo'):
    M.clear();globals()[k]();salvar(k)

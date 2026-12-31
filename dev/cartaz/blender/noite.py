import sys;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from lib import *
W=int(sys.argv[1]) if len(sys.argv)>1 else 900;AM=int(sys.argv[2]) if len(sys.argv)>2 else 48
limpa();random.seed(5);S=bpy.context.scene
mad=mat('mad','#7a4526',.55,cor2='#50290f',esc=(.35,2.6,2.6),tipo='madeira');mad2=mat('mad2','#4a2816',.6,cor2='#341a0d',esc=(2.4,.5,.5),tipo='madeira');esc=mat('esc','#3a2420',.6);par=mat('par','#403c58',.9,cor2='#383450')
# sala
caixa('parede',(0,7,3),(60,.4,24),par,bev=0) if 0 else None
def parede_furo(x0,x1,z0,z1):
    for c,t in(((x0-20,7,4),(40,.6,24)),((x1+20,7,4),(40,.6,24)),(((x0+x1)/2,7,z0-6),(x1-x0,.6,12)),(((x0+x1)/2,7,z1+6),(x1-x0,.6,12))):caixa('par',c,t,par,bev=0)
JX0,JX1,JZ0,JZ1=-1.6,6.6,1.15,8;parede_furo(JX0,JX1,JZ0,JZ1)
cx=(JX0+JX1)/2;moldura=mat('mold','#6b3f2a',.6,cor2='#573020',esc=(1,1,.4),tipo='madeira')
for x in(JX0,JX1):caixa('mol',(x,6.6,4.6),(.5,.5,7),moldura)
caixa('mul',(cx,6.8,4.6),(.24,.22,7),moldura);caixa('mulh',(cx,6.8,4.15),(8.2,.2,.2),moldura)
caixa('peit',(cx,6,1.0),(9.6,2.2,.3),moldura,bev=.07);caixa('peit2',(cx,6.5,.72),(9,.7,.3),moldura)
# rodapé de madeira na parede atrás da mesa
for i in range(-14,16):caixa('lam',(i*1.25+.1,6.62,-1.2),(1.15,.12,3.6),mat('lam','#2f2c4c',.85),bev=.06)
caixa('lamt',(0,6.55,.62),(60,.28,.18),mat('lam2','#46406a',.8)) if 0 else None
# cidade
ceu=bpy.data.worlds.new('w');S.world=ceu;ceu.use_nodes=True;ceu.node_tree.nodes['Background'].inputs[0].default_value=hexc('#26305e');ceu.node_tree.nodes['Background'].inputs[1].default_value=.55
me=bpy.data.meshes.new('ceu');me.from_pydata([(-60,70,-20),(90,70,-20),(90,70,45),(-60,70,45)],[],[(0,1,2,3)]);uv=me.uv_layers.new();[setattr(uv.data[i],'uv',u) for i,u in enumerate([(0,0),(1,0),(1,1),(0,1)])]
mc=bpy.data.materials.new('ceu');mc.use_nodes=True;t=mc.node_tree;t.nodes.clear();o=t.nodes.new('ShaderNodeOutputMaterial');e=t.nodes.new('ShaderNodeEmission');r=t.nodes.new('ShaderNodeValToRGB');u=t.nodes.new('ShaderNodeUVMap');sp=t.nodes.new('ShaderNodeSeparateXYZ');t.links.new(u.outputs[0],sp.inputs[0]);t.links.new(sp.outputs[1],r.inputs[0]);t.links.new(r.outputs[0],e.inputs[0]);t.links.new(e.outputs[0],o.inputs[0]);cr=r.color_ramp;cr.elements[0].position=.07;cr.elements[0].color=hexc('#7f7fc4');cr.elements[1].position=.27;cr.elements[1].color=hexc('#232c66');q=cr.elements.new(.15);q.color=hexc('#4c5aa6');e.inputs[1].default_value=1
obj('ceu',me,mc)
esfera('lua',(11.2,60,-4.9),1.45,mat('lua','#fff3d6',emis=1.6))
jan=[mat('jq','#ffc36b',emis=2.6),mat('jq2','#ff9d5c',emis=1.8),mat('jf','#a9c8ff',emis=1.4)]
for cam,(y,cc,n,z0,z1) in enumerate(((46,'#46539a',12,-6.9,-3.6),(34,'#313c7c',9,-5.0,-2.6),(24,'#1f2856',8,-3.0,-1.7))):
    mb=mat('pr%d'%cam,cc,1,emis=.95-.18*cam);e=(y+21)/67;x=-5.5*e;ec_=.62*e
    for i in range(n+6):
        w=random.uniform(1.3,2.7)*e;top=random.uniform(z0,z1);xx=x+w/2;h=14;caixa('pr',(xx,y,top-h/2),(w,2,h),mb,bev=0)
        lua_=abs((xx-.6)/(y+21)-.131)<.028
        if random.random()<.4 and not lua_:caixa('ant',(xx+random.uniform(-.3,.3),y,top+.35*e),(.07*e,.1,.8*e),mb,bev=0)
        elif random.random()<.5:caixa('cx',(xx,y,top+.12*e),(w*.45,1,.4*e),mb,bev=0)
        for a in np.arange(x+.3*e,x+w-.2*e,.42*e):
            for b in np.arange(top-.45*e,top-7*e,-.55*e):
                if random.random()<(.26,.24,.2)[cam]:caixa('j',(a,y-1.05,b),(.19*e,.05,.27*e),random.choice(jan),bev=0)
        x+=w+random.uniform(-.15,.25)*e
# cortina
def cortina(x0,x1,m,f=0):
    n=90;V=[];F=[]
    for j in range(24):
        z=-1.5+j*.45
        for i in range(n+1):
            t=i/n;V.append((x0+(x1-x0)*t+.08*math.sin(z*1.1+t*7),5.95+.24*math.sin(t*math.pi*2*5+.5*math.sin(z*.7)+f)+.06*math.sin(t*41),z))
    for j in range(23):
        for i in range(n):a=j*(n+1)+i;F.append((a,a+1,a+n+2,a+n+1))
    me=bpy.data.meshes.new('cort');me.from_pydata(V,[],F);o=obj('cortina',me,m,liso=True);s=o.modifiers.new('e','SOLIDIFY');s.thickness=.05
ct=mat('cort','#7c2f3b',.95,sss=.1);cortina(-4.1,-1.5,ct);cortina(6.5,8.9,ct,1.3)
# mesa
caixa('mesa',(3,.6,-.3),(26,10,.6),mad,bev=.12);caixa('mesaf',(3,-3.9,-1.3),(25,.5,1.6),mad2,bev=.06)
# tabuleiro
bx,by,br=4.9,.35,-9
P=bpy.data.objects.new('tab',None);bpy.context.collection.objects.link(P);P.location=(bx,by,0);P.rotation_euler=(0,0,math.radians(br))
caixa('tabb',(0,0,.16),(7.5,7.0,.32),mat('tb','#5a2f1a',.4,cor2='#3f1f10',esc=(1,.4,1),tipo='madeira'),bev=.09,pai=P);q=.78;cl=mat('cl','#e9cfa0',.45,cor2='#dcbc88',esc=(1,3,1));ec=mat('ec','#8a5231',.45,cor2='#74421f',esc=(1,3,1))
for i in range(8):
    for j in range(8):caixa('c',((i-3.5)*q,(j-3.5)*q,.335),(q-.02,q-.02,.05),cl if(i+j)%2 else ec,pai=P,bev=.012)
def casa(i,j):return P.matrix_basis@Vector(((i-3.5)*q,(j-3.5)*q,.36))
br_=mat_peca('branca','#fff4e2');pr_=mat_peca('preta','#5d4a66')
D=sys.path[0]+'/pecas/suave_'
for k,i,j,h,g in(('wK',6,0,2.2,-6),('wP',7,1,1.25,0),('wP',4,1,1.25,0),('wP',1,2,1.25,0),('wQ',2,0,2.0,8),('wN',4,3,1.8,4),('bK',6,7,2.2,0),('bR',1,7,1.55,0),('bP',5,5,1.25,0),('bP',3,6,1.2,0),('bN',2,5,1.75,-8)):
    peca(k,D+k+'.png',h,casa(i,j),br_ if k[0]=='w' else pr_,rot=g,escuro=k[0]=='b')
# peão capturado ao lado
o=peca('cap',D+'bP.png',1.2,(9.5,-1.4,.42),pr_,rot=30,escuro=True);o.rotation_euler=(math.radians(12),math.radians(84),math.radians(35))
# luminária articulada de metal esmaltado
ver=mat('esm','#b5382c',.28,brilho=.6);lat=mat('lat','#c79a55',.32,brilho=.6,metal=.7);pre=mat('pre','#2b2630',.45)
LX,LY=10.6,2.6;torno('lb',[(0,0),(1.25,0),(1.32,.08),(1.3,.2),(1.05,.34),(.35,.46),(.22,.62),(0,.62)],ver,(LX,LY,0),sub=1);torno('lb2',[(0,.6),(.2,.6),(.2,.95),(.12,1.02),(0,1.02)],lat,(LX,LY,0))
A=Vector((LX,LY,.95));B=Vector((11.55,2.9,3.35));C=Vector((9.45,1.75,4.75))
for d in(-.13,.13):
    v=Vector((0,d,0));tubo('br1',[A+v,B+v],.065,lat);tubo('br2',[B+v,C+v],.065,lat)
for p in(A,B,C):
    c=torno('jt',[(0,-.24),(.2,-.24),(.24,-.18),(.24,.18),(.2,.24),(0,.24)],pre,p,(90,0,0),seg=32)
def mola(a,b,r=.075,v=16):
    d=b-a;x=d.normalized();y=x.cross(Vector((0,1,0))).normalized();z=x.cross(y);pts=[a+d*(i/(v*8))+(y*math.cos(i/8*2*math.pi)+z*math.sin(i/8*2*math.pi))*r for i in range(v*8+1)];tubo('mola',pts,.018,mat('aco','#8c8a94',.35,metal=.6))
u=(B-A);mola(A+u*.12+Vector((-.2,0,.05)),A+u*.5+Vector((-.2,0,.05)));u=C-B;mola(B+u*.1+Vector((0,0,.2)),B+u*.42+Vector((0,0,.2)))
alvo=Vector((5.6,-.9,.2));ex=(alvo-C).normalized();rt=(-ex).to_track_quat('Z','Y').to_euler();rg=[math.degrees(a) for a in rt];CC=C+ex*.15
prof=[(0,.62),(.2,.62),(.27,.55),(.27,.32),(.36,.2),(.62,.02),(.92,-.38),(1.12,-.86),(1.18,-.98),(1.23,-1.0),(1.23,-1.06),(1.17,-1.08)]
torno('cup',prof,ver,CC,rg,sub=1);torno('cupi',[(1.17,-1.07),(1.1,-.9),(.88,-.4),(.58,-.04),(.3,.12),(0,.14)],mat('dentro','#fff0c9',.5,emis=1.1),CC,rg,sub=1);torno('aro',[(.28,.34),(.33,.34),(.33,.44),(.28,.44)],lat,CC,rg)
esfera('lamp',CC+ex*.55,.34,mat('lamp','#fff2cc',emis=14))
ls=luz('SPOT',CC+ex*.75,alvo,'#ffbe70',7800,.35,124,.6);luz('POINT',CC+ex*.7,(0,0,0),'#ffb465',260,.5)
# caneca
def caneca(x,y,g):
    E_=bpy.data.objects.new('can',None);bpy.context.collection.objects.link(E_);E_.location=(x,y,0);E_.rotation_euler=(0,0,math.radians(g));mz=mat('louca','#38618c',.3,brilho=.55)
    torno('can',[(0,.02),(.5,.02),(.56,.06),(.62,.16),(.64,.5),(.64,1.22),(.62,1.27),(.57,1.27),(.55,1.2),(.55,.2),(0,.16)],mz,pai=E_,sub=1);torno('caf',[(0,1.02),(.55,1.02)],mat('cafe','#3b1d10',.2,brilho=.6),pai=E_);tubo('alca',[(.6,0,1.02),(.95,0,1.05),(1.12,0,.72),(.98,0,.36),(.6,0,.32)],.095,mz,pai=E_);torno('fx',[(.643,.82),(.65,.83),(.65,.93),(.643,.94)],mat('fx','#f0e4cc',.5),pai=E_)
caneca(-.55,-1.7,-28);torno('porta',[(0,.0),(.82,.0),(.82,.05),(0,.05)],mat('cort2','#b98a55',.9),(-.55,-1.7,.0))
# livros
def livro(x,y,z,w,d,h,c,g):
    m=mat('l'+c,c,.6);pg=mat('pag','#e8dcc0',.9);E_=bpy.data.objects.new('liv',None);bpy.context.collection.objects.link(E_);E_.location=(x,y,z);E_.rotation_euler=(0,0,math.radians(g));caixa('c1',(0,0,.035),(w,d,.07),m,bev=.02,pai=E_);caixa('c2',(0,0,h-.035),(w,d,.07),m,bev=.02,pai=E_);caixa('lo',(0,-d/2+.03,h/2),(w,.1,h),m,bev=.04,pai=E_);caixa('pg',(0,.04,h/2),(w-.14,d-.12,h-.13),pg,bev=.01,pai=E_)
    for a in(-.36,.36):caixa('fr',(a*w,-d/2-.022,h/2),(.05,.02,h*.96),mat('our','#d9a94e',.4),bev=0,pai=E_)
    caixa('et',(0,-d/2-.022,h/2),(w*.34,.02,h*.34),mat('our','#d9a94e',.4),bev=0,pai=E_)
livro(-2.4,2.6,0,3.3,2.3,.55,'#8a3440',6);livro(-2.3,2.55,.55,3.0,2.1,.45,'#2f5d56',-5);livro(-2.5,2.6,1.0,2.7,1.95,.5,'#3a4a7c',9)
# relógio despertador marcando 3h
R=bpy.data.objects.new('rel',None);bpy.context.collection.objects.link(R);R.location=(-2.35,2.3,2.2);R.rotation_euler=(0,0,math.radians(12))
torno('rc',[(0,-.24),(.6,-.24),(.68,-.17),(.68,.17),(.62,.24),(.56,.24),(.55,.18),(0,.18)],lat,rot=(90,0,0),pai=R,sub=1);torno('rf',[(0,.185),(.55,.185)],mat('mostr','#fff4da',.6,emis=.12),rot=(90,0,0),pai=R)
for a,l,w in((-90,.28,.06),(0,.43,.045)):
    ra=math.radians(a+90);caixa('pt',(math.cos(ra)*l/2*(1),-.2,math.sin(ra)*l/2),(l,.03,w),pre,(0,-(a+90),0),bev=0,pai=R)
for i in range(12):
    t=i*math.pi/6;caixa('mk',(math.sin(t)*.47,-.195,math.cos(t)*.47),(.035,.02,.09),pre,(0,math.degrees(t),0),bev=0,pai=R)
for s in(-1,1):
    torno('sino',[(0,.26),(.12,.25),(.24,.14),(.28,0),(.25,0),(0,.05)],lat,(s*.38,0,.66),(0,s*28,0),pai=R,seg=32);tubo('pe',[(s*.35,0,-.5),(s*.52,0,-.76)],.05,lat,pai=R)
tubo('als',[(-.25,0,.86),(-.2,0,1.12),(.2,0,1.12),(.25,0,.86)],.035,lat,pai=R)
# caderno aberto e lápis
K=bpy.data.objects.new('cad',None);bpy.context.collection.objects.link(K);K.location=(-4.4,-.7,0);K.rotation_euler=(0,0,math.radians(14));pg=mat('pag2','#efe6cf',.9)
for s in(-1,1):
    V=[];F=[]
    for i in range(13):
        t=i/12;z=.1+.2*math.sin(min(1,t*1.5)*math.pi)*(1-t)+.04
        for y in(-1.45,1.45):V.append((s*t*2.05,y,z))
    for i in range(12):F.append((2*i,2*i+2,2*i+3,2*i+1))
    me=bpy.data.meshes.new('pgx');me.from_pydata(V,[],F);o=obj('pgx',me,pg,liso=True,pai=K);o.modifiers.new('e','SOLIDIFY').thickness=.12
    for l in range(7):
        w=random.uniform(.9,1.5);caixa('li',(s*1.1+(w-1.5)*.4,1.05-l*.3,.215),(w,.045,.01),mat('tinta','#4a5578',.9),(0,s*3,0),bev=0,pai=K)
caixa('capa',(0,0,.03),(4.4,3.1,.06),mat('capa','#2a2a3a',.7),pai=K)
L0=Vector((-2.35,-2.3,.12));L1=Vector((-4.1,-1.75,.34));tubo('lapis',[L0,L1],.075,mat('lap','#e0a02e',.5));tubo('borr',[L0-(L1-L0).normalized()*.16,L0],.075,mat('borr','#d0706a',.8));dd=(L1-L0).normalized();c=torno('pont',[(.075,0),(.0,.26)],mat('pont','#e8cfa2',.8),L1,[math.degrees(a) for a in dd.to_track_quat('Z','Y').to_euler()])
# gato dormindo no peitoril
g=mat('gato','#d07a34',.95,cor2='#8e4a22',esc=(2.6,.35,.35));G=bpy.data.objects.new('gato',None);bpy.context.collection.objects.link(G);G.location=(4.55,5.35,1.14);G.scale=(1.08,)*3
mb=bpy.data.metaballs.new('gt');mb.resolution=.07;mb.render_resolution=.05;mb.threshold=.35
def bola(x,y,z,r,sx=1,sy=1,sz=1):
    e=mb.elements.new();e.type='ELLIPSOID';e.co=(x,y,z);e.radius=r;e.size_x,e.size_y,e.size_z=sx,sy,sz
bola(.2,0,.55,1.0,1.25,.75,.72);bola(.95,0,.55,.95,.8,.75,.78);bola(-.6,-.08,.42,.8,.8,.72,.66);bola(-1.25,-.32,.42,.66,.74,.66,.6);bola(-1.5,-.5,.32,.34,.6,.6,.5);bola(-.95,-.62,.14,.34,1.3,.5,.4)
go=bpy.data.objects.new('gt',mb);bpy.context.collection.objects.link(go);mb.materials.append(g);go.parent=G
for x,rr in((-1.5,-16),(-1.06,12)):
    o=torno('or',[(0,.42),(.05,.36),(.2,0),(.19,-.05)],g,(x,-.3,.6),(0,rr,0),seg=24,pai=G);o.scale=(1,.55,1)
tubo('rabo',[(1.55,-.1,.4),(1.75,-.5,.2),(1.1,-.82,.14),(.3,-.86,.13),(-.35,-.8,.15)],.15,g,pai=G,raios=[1.1,1.1,1,.9,.6])
for s in(-1,1):tubo('olho',[(-1.42+s*.17-.07,-.79,.47),(-1.42+s*.17,-.82,.43),(-1.42+s*.17+.07,-.79,.47)],.014,mat('ol','#0c0910',.9),pai=G)
# planta no peitoril
torno('vaso',[(0,0),(.42,0),(.46,.05),(.58,.72),(.66,.74),(.66,.92),(.56,.92),(.54,.8),(0,.78)],mat('barro','#b5623c',.85),(.05,5.55,1.15),sub=1);fo=mat('folha','#3f7d58',.7,cor2='#2f6549',esc=(2,2,2))
for i in range(22):
    a=i*2.4;t=i/22;l=1.5-.75*t+random.uniform(-.15,.15);inc=.35+1.0*(1-t);V=[];F=[]
    for k in range(9):
        s=k/8;w=.19*math.sin(math.pi*min(1,s*.93+.07))**.8;r=l*s*math.sin(inc)*1.0;z=l*(s*math.cos(inc)*1.15)-.55*s*s*l*math.sin(inc)
        c_,s_=math.cos(a),math.sin(a);V+=[(r*c_-w*s_,r*s_+w*c_,z+.05),(r*c_,r*s_,z),(r*c_+w*s_,r*s_-w*c_,z+.05)]
    for k in range(8):b=k*3;F+=[(b,b+1,b+4,b+3),(b+1,b+2,b+5,b+4)]
    me=bpy.data.meshes.new('fl');me.from_pydata(V,[],F);o=obj('folha',me,fo,(.05,5.55,1.95),liso=True);o.modifiers.new('e','SOLIDIFY').thickness=.025
# quadro e prateleira na sombra, do lado do texto
caixa('qd',(-6.6,6.6,4.3),(2.5,.16,3.1),moldura,bev=.06);caixa('qdi',(-6.6,6.5,4.3),(2.05,.06,2.65),mat('qi','#c9b48c',.9),bev=0)
o=peca('qk',D+'bN.png',1.9,(-6.6,6.44,3.35),mat('qk','#2f3050',.9),esp=.05)
caixa('prat',(-12.4,6,3.0),(6.6,1.7,.2),mad2)
x=-15.4
while x<-9.5:
    w=random.uniform(.28,.55);h=random.uniform(1.6,2.3);caixa('lv',(x+w/2,6,3.1+h/2),(w-.03,1.2,h),mat('v%d'%random.randrange(6),['#6e3040','#35507a','#7a6032','#2f5d50','#54406e','#8a4a34'][random.randrange(6)],.7),(0,random.choice([0,0,0,4]),0),bev=.03);x+=w
# luz da noite
luz('AREA',(4.2,3.2,6.5),(4.6,5.4,1.6),'#a9bcff',170,2)
luz('AREA',(6.2,4.2,4.2),(4.6,5.4,1.6),'#ffb878',45,1.2)
luz('AREA',(2.5,11,8),(2.5,1,0),'#8fa8ff',1500,7);luz('AREA',(-14,-12,11),(-2,2,1),'#6f7ce0',1500,10);luz('AREA',(7,-13,9),(5,0,1),'#ffb27a',300,8);luz('AREA',(11.5,-9,5.5),(5.5,-1.6,1),'#ffb066',760,2.6)
# câmera
c=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',c);bpy.context.collection.objects.link(co);S.camera=co;co.location=(.6,-21,8.2);co.rotation_euler=(Vector((.6,2.2,1.52))-co.location).to_track_quat('-Z','Y').to_euler();c.angle=math.radians(56.5);c.sensor_fit='HORIZONTAL'
c.angle=2*math.atan(13.0/23.6)
R_=S.render;R_.engine='CYCLES';S.cycles.samples=AM;S.cycles.use_denoising=True;S.cycles.max_bounces=5;R_.resolution_x=W;R_.resolution_y=round(W/3.6);R_.film_transparent=False
S.view_settings.view_transform='Standard';v=bpy.context.view_layer;v.use_pass_normal=True;v.use_pass_z=True;v.use_pass_object_index=True
for i,o in enumerate(bpy.data.objects):o.pass_index=i+1
for o in list(G.children):o.pass_index=901;o.name='GATO_'+o.name
bpy.data.objects['wQ'].pass_index=902
R_.image_settings.media_type='MULTI_LAYER_IMAGE'
R_.image_settings.file_format='OPEN_EXR_MULTILAYER';R_.filepath='/tmp/cen/noite.exr'
bpy.ops.wm.save_as_mainfile(filepath='/tmp/cen/noite.blend')

from bpy_extras.object_utils import world_to_camera_view as wc
print('PTS',{k:[round(v,4) for v in wc(S,co,p)[:2]] for k,p in {'boca':CC+ex*.95,'alvo':Vector((5.2,-.4,.4)),'caneca':Vector((-.55,-1.7,1.3)),'lua':Vector((11.2,60,-4.9)),'rel':R.matrix_world@Vector((0,-.2,0)),'j0':Vector((JX0,6.6,1.2)),'j1':Vector((JX1,6.6,8))}.items()})

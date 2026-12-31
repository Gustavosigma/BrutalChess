# Avisos de conquista: mesa à noite, luminária acende e o prêmio cai na mesa. Um prêmio por conquista (ids de ACH).
# python premios.py [id...] → cartaz/q-mesa.webp (acesa), cartaz/q-noite.webp (apagada) e cartaz/q-<id>.webp (prêmio com a sombra)
import sys,os,subprocess as sp;A=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,A)
from lib import *
T='/tmp/cen/';os.makedirs(T,exist_ok=True);W,H=1380,312;X0=.52;OX,OY=3.3,0;W_=mat_peca;PEP=lambda k:PEC+k+'.png'
iniciar('#26305e',.42,3)
p=mat('par','#403c58',.9,cor2='#383450');caixa('par',(0,5.4,3),(40,.4,16),p,bev=0);tabuas(-14,14,-6,4.9,'#7a4526','#50290f',0,1.7)
# luminária
ver=mat('esm','#b5382c',.28,brilho=.6);lat=mat('lat','#c79a55',.32,brilho=.6,metal=.7);pre=mat('pre','#2b2630',.45)
LP=vazio((5.75,1.1,0));LP.scale=(.53,)*3
torno('lb',[(0,0),(1.05,0),(1.12,.08),(1.1,.2),(.85,.32),(.3,.44),(.2,.6),(0,.6)],ver,sub=1,pai=LP)
a,b,c=Vector((0,0,.6)),Vector((.75,.2,2.5)),Vector((-.55,-.2,3.55))
for q,r in((a,b),(b,c)):tubo('br',[q,r],.1,lat,pai=LP)
for q in(b,c):esfera('jt',q,.2,pre,pai=LP)
ex=(Vector((-3.6,-2.2,.6))-c).normalized();rg=[math.degrees(v) for v in(-ex).to_track_quat('Z','Y').to_euler()]
torno('cup',[(0,.62),(.2,.62),(.27,.55),(.27,.32),(.36,.2),(.62,.02),(.92,-.38),(1.12,-.86),(1.23,-1.0),(1.23,-1.06),(1.17,-1.08)],ver,c+ex*.15,rg,sub=1,pai=LP)
den=mat('dentro','#fff0c9',.5,emis=1.1);bul=mat('lamp','#fff2cc',emis=14)
torno('cupi',[(1.17,-1.07),(1.1,-.9),(.88,-.4),(.58,-.04),(.3,.12),(0,.14)],den,c+ex*.15,rg,sub=1,pai=LP);esfera('lamp',c+ex*.75,.36,bul,pai=LP)
bpy.context.view_layer.update();bo=LP.matrix_world@(c+ex*1.0)
LU=[luz('SPOT',bo,(OX,OY,.7),'#ffbe70',1500,.25,120,.6),luz('AREA',(4.6,-7,4.6),(OX,OY,.8),'#ffcfa0',430,2.6)]
luz('AREA',(-7,-8,7),(0,0,1),'#7f8cff',330,6);luz('AREA',(0,4,5),(2,1,.5),'#8fa8ff',260,4)
camera((0,-17,5.6),(0,0,1.22),.372)
# prêmios
br=W_('br','#fff4e2');pr=W_('pr','#6d5878');ou=W_('ou','#ffb52e');ouro=mat('ouro','#e3a02a',.3,brilho=.7,metal=.55);ma=mat('tbm','#5a2f1a',.4,cor2='#3f1f10',esc=(1,.4,1),tipo='madeira');cre=mat('mostr','#fff4da',.6);O=None
def pc(k,h,loc=(0,0,0),m=None,rot=0,eul=None):
    o=peca('p',PEP(k),h,loc,m or(br if k[0]=='w' else pr),rot=rot);o.parent=O
    if eul:o.rotation_euler=[math.radians(v) for v in eul]
    return o
def base(r,h,z=0,m=None):torno('bs',[(0,0),(r,0),(r,h*.25),(r*.9,h*.45),(r*.86,h*.8),(r*.94,h),(0,h)],m or ma,(0,0,z),pai=O)
def taca(e,loc,m):
    E=vazio(loc,pai=O);E.scale=(e,)*3
    torno('tb',[(0,0),(.5,0),(.5,.28),(.42,.32),(0,.32)],ma,pai=E);torno('tc',[(0,.32),(.32,.32),(.3,.42),(.1,.52),(.09,.78),(.2,.88),(.5,1.1),(.68,1.5),(.72,1.95),(.77,2.0),(.7,2.02),(.62,1.6),(.4,1.2),(0,1.1)],m,pai=E,sub=1)
    for s in(-1,1):tubo('al',[(s*.68,0,1.8),(s*1.12,0,1.85),(s*1.1,0,1.3),(s*.5,0,1.12)],.075,m,pai=E)
def livro(x,y,z,w,d,h,c,g,pai):
    m=mat('l'+c,c,.6);do=mat('our','#d9a94e',.4);E=vazio((x,y,z),(0,0,g),pai)
    for q in(.03,h-.03):caixa('c1',(0,0,q),(w,d,.06),m,bev=.02,pai=E)
    caixa('lo',(0,-d/2+.03,h/2),(w,.1,h),m,bev=.04,pai=E);caixa('pg',(0,.04,h/2),(w-.12,d-.1,h-.1),mat('pag','#e8dcc0',.9),bev=.01,pai=E)
    for a in(-.36,.36):caixa('fr',(a*w,-d/2-.022,h/2),(.05,.02,h*.96),do,bev=0,pai=E)
def b1():
    E=vazio((0,0,1.02),(14,-10,12),O);ge=mat('gema','#1f9c8c',.16,emis=.12,brilho=.9,cor2='#5fd8bd',esc=(.9,.9,.9));torno('gem',[(0,-.98),(1.0,.12),(.98,.2),(.62,.55),(0,.55)],ge,seg=8,pai=E)
    for f in E.children[0].data.polygons:f.use_smooth=False
    base(.5,.22)
def b10():
    E=vazio((0,.1,1.08),(-9,0,10),O);caixa('te',(0,.05,0),(1.5,.06,1.8),mat('tela','#7d2436',.9),bev=0,pai=E)
    for x in(-.8,.8):caixa('mo',(x,0,0),(.24,.2,2.08),ouro,bev=.06,pai=E)
    for z in(-.94,.94):caixa('mo',(0,0,z),(1.84,.2,.24),ouro,bev=.06,pai=E)
    o=peca('p',PEP('wQ'),1.35,(0,-.02,-.72),br,esp=.18);o.parent=E
def g25():
    t=Vector((0,0,1.25));d=Vector((-.86,-.25,.32)).normalized();r=[math.degrees(v) for v in d.to_track_quat('Z','Y').to_euler()]
    for z,l,q,m in((-1.0,.75,.2,ouro),(-.3,.7,.27,ma),(.35,.65,.35,ouro)):torno('lu',[(0,0),(q,0),(q*1.12,.02),(q*1.12,.1),(q,.12),(q,l-.1),(q*1.12,l-.08),(q*1.12,l),(q*.85,l),(0,l-.05)],m,t+d*z,r,pai=O)
    for a in(0,2.1,4.2):tubo('pe',[t-Vector((0,0,.15)),(math.cos(a+.5)*.75,math.sin(a+.5)*.6,0)],.065,ma,pai=O)
def an5():
    pc('wP',1.25,(-.15,.5,0));tubo('ar',[(.72*math.cos(a)-.15,-.35,.72*math.sin(a)+1.1) for a in np.linspace(-.75,-.75+2*math.pi,28)],.1,ouro,pai=O);tubo('cb',[(.4,-.35,.58),(1.05,-.45,.1)],.13,ma,pai=O)
def p50():caixa('t',(0,0,.17),(1.9,1.5,.34),ma,bev=.07,pai=O);caixa('t',(0,0,.35),(1.5,1.15,.06),mat('cl','#e9cfa0',.45),bev=.02,pai=O);pc('wN',1.6,(0,0,.38))
def p500():
    base(.95,.3,m=ouro);pc('wN',1.6,(-.1,0,.3),ou);tubo('hv',[(.4,0,.95),(1.0,-.1,.95)],.08,lat,pai=O)
    for s in(-1,1):tubo('ch',[(1.05+.2*math.cos(a),-.1,.95+s*.28+.25*math.sin(a)) for a in np.linspace(0,2*math.pi,16)],.075,ouro,pai=O);esfera('chv',(1.05,-.1,.95),.13,ouro,pai=O)
def r1500():base(.85,.55);pc('wB',1.55,(0,0,.55))
def r2000():base(1.05,.32);base(.8,.32,.32,ouro);pc('wQ',1.45,(0,0,.64),ou)
def s10():
    ce=mat('cera','#f3e3c0',.5,sss=.4);torno('pr',[(0,0),(1.1,0),(1.2,.12),(1.14,.16),(0,.1)],ouro,pai=O,sub=1)
    for x,y,r,h,f in((-.02,.2,.4,1.05,.95),(-.68,-.2,.27,.55,.62),(.62,-.25,.29,.75,.7)):
        torno('ve',[(0,.1),(r*1.15,.1),(r,.2),(r,h*.9),(r*.95,h),(r*.8,h+.06),(r*.5,h-.03),(0,h-.05)],ce,(x,y,0),pai=O,sub=1);chama((x,y,h),f,pai=O,lado=1 if x>0 else -1)
def rush20():
    E=vazio((0,0,.92),(-8,0,14),O);torno('rc',[(0,-.2),(.76,-.2),(.86,-.12),(.86,.12),(.78,.2),(.7,.2),(.69,.13),(0,.13)],ouro,rot=(90,0,0),pai=E,sub=1);torno('rf',[(0,.15),(.69,.15)],cre,rot=(90,0,0),pai=E)
    tubo('bt',[(0,0,.84),(0,0,1.12)],.1,ouro,pai=E);tubo('bt2',[(0,0,1.05),(0,0,1.2)],.2,ver,pai=E);tubo('b3',[(.6,0,.62),(.75,0,.77)],.09,ouro,pai=E)
    for i in range(12):t=i*math.pi/6;caixa('mk',(math.sin(t)*.57,-.17,math.cos(t)*.57),(.05,.02,.13),pre,(0,math.degrees(t),0),bev=0,pai=E)
    tubo('po',[(0,-.19,0),(.33,-.19,.36)],.04,ver,pai=E);esfera('ce',(0,-.19,0),.08,pre,pai=E)
def op5():
    for z,w,h,c,g in((0,2.2,.36,'#8a3440',5),(.36,2.0,.32,'#2f6d63',-6),(.68,1.8,.34,'#3a4f8c',7)):livro(0,0,z,w,1.4,h,c,g,O)
    pc('wP',.98,(0,0,1.02))
def w5():pc('wK',1.95,(-.35,.35,0));pc('bK',1.35,(1.25,-.55,.36),eul=(12,-80,-8))
def beat10():
    E=vazio((0,0,.78),(0,-13,14),O);la=mat('lata','#c4473a',.32,brilho=.6);l2=mat('lata2','#8a92a8',.35,brilho=.7,metal=.5);caixa('cb',(0,0,0),(1.9,1.25,1.25),la,pai=E,bev=.25);caixa('vs',(0,-.63,.06),(1.45,.06,.68),pre,pai=E,bev=.16)
    for s in(-1,1):
        for g in(45,-45):caixa('xx',(s*.36,-.68,.07),(.38,.04,.085),mat('olho','#ffd27a',1,emis=4),(0,g,0),bev=0,pai=E)
        torno('or',[(0,0),(.27,0),(.27,.12),(.16,.18),(0,.18)],l2,(s*.94,0,.05),(0,s*90,0),pai=E)
    tubo('an',[(0,0,.6),(.05,0,.8),(.28,0,.95)],.05,l2,pai=E);esfera('an',(.32,0,.97),.13,mat('olho','#ffd27a',1),pai=E)
def hugo():pc('bK',2.3,(.4,.5,0),W_('pr2','#a58cb4'),eul=(0,9,0));pc('wP',1.05,(-.85,-.55,0),ou)
def cup1():taca(.93,(0,0,0),mat('prata','#c4ccd8',.3,brilho=.8,metal=.4,cor2='#8d97aa',esc=(1.1,1.1,.6)))
def cup5():
    taca(.98,(0,.4,0),ouro)
    for x,y in((-1.02,.15),(1.02,.15),(-.56,-.75),(.56,-.75)):taca(.42,(x,y,0),ouro)
def d7():
    vaso(OX,OY,.55,.72,mat('barro','#b5623c',.85));fo=mat('folhaV','#5aa066',.7,cor2='#3f7d58',esc=(2,2,2))
    for i in range(16):t=i/16;folha(1.35-.45*t+random.uniform(-.1,.1),.17,.3+.95*(1-t),i*2.4,fo,(0,0,.66),pai=O)
def mg20():
    caixa('cx',(0,0,.27),(2.1,1.45,.54),ver,bev=.12,pai=O);torno('ba',[(0,.54),(.36,.54),(.3,.62),(0,.64)],pre,(-.35,0,0),pai=O);tubo('hs',[(-.35,0,.6),(-.5,0,1.35)],.075,mat('aco','#a8a6b0',.35,metal=.6),pai=O);esfera('bo',(-.54,0,1.52),.33,mat('bolaj','#f0b13c',.25,brilho=.7),pai=O)
    for x,y,c in((.4,-.3,'#5f8fd0'),(.75,.0,'#6db35a'),(.35,.25,'#fff4da')):torno('bt',[(0,0),(.17,0),(.16,.1),(0,.13)],mat('bj'+c,c,.4),(x,y,.54),pai=O)
def lv5():
    pc('bR',1.5,(0,0,0),W_('pr2','#a58cb4'));tubo('ms',[(0,.05,1.3),(0,.05,2.25)],.045,ouro,pai=O);V=[(.0+.85*i/8,.05+.09*math.sin(i*.95),z) for i in range(9) for z in(1.72+.03*i,2.22-.03*i)];malha('bd',V,[(2*i,2*i+2,2*i+3,2*i+1) for i in range(8)],ver,esp=.03,pai=O)
def lv11():
    ve=mat('velu','#7d2436',.9);o=caixa('al',(0,0,.28),(2.0,1.5,.5),ve,bev=.24,pai=O)
    for x in(-1,1):esfera('bl',(x*.98,-.7,.22),.11,ouro,pai=O)
    coroa((0,0,.5),.72,ouro,pai=O,joia=[mat('j1','#c4473a',.2,emis=.3),mat('j2','#2fc0a6',.2,emis=.3)])
IDS='b1 b10 g25 an5 p50 p500 r1500 r2000 s10 rush20 op5 w5 beat10 hugo cup1 cup5 d7 mg20 lv5 lv11'.split()
S=bpy.context.scene;R=S.render;R.engine='CYCLES';S.cycles.use_denoising=True;S.cycles.max_bounces=5;S.cycles.samples=24;S.view_settings.view_transform='Standard';v=S.view_layers[0];v.use_pass_normal=v.use_pass_z=v.use_pass_object_index=True
R.image_settings.media_type='MULTI_LAYER_IMAGE';R.image_settings.file_format='OPEN_EXR_MULTILAYER';R.resolution_x=W;R.resolution_y=H
def fim(n,corte=True):
    R.use_border=R.use_crop_to_border=corte;R.border_min_x,R.border_max_x,R.border_min_y,R.border_max_y=X0,1,0,1;R.filepath=T+f'q_{n}.exr';bpy.ops.render.render(write_still=True)
    o=sp.run([sys.executable,A+'/acab.py',T+f'q_{n}.exr',T+f'q_{n}.png'],capture_output=True,text=True)
    if o.returncode:sys.exit(o.stderr[-900:])
def recorta(n):
    import OpenEXR,cv2;from PIL import Image
    I=[list(q.channels.values())[0].pixels.squeeze() for q in OpenEXR.File(T+f'q_{n}.exr').parts if 'Object Index' in q.name()][0];a=np.asarray(Image.open(T+f'q_{n}.png').convert('RGB')).astype('float32');b=np.asarray(Image.open(T+'q_vazia.png').convert('RGB')).astype('float32')
    m=cv2.GaussianBlur(cv2.dilate((np.abs(I-900)<.5).astype('float32'),np.ones((4,4))),(0,0),.8)
    g=lambda q:cv2.GaussianBlur(q.mean(2),(0,0),4);som=np.clip(1-(g(a)+4)/(g(b)+4),0,1);som=np.clip((som-.06)*1.1,0,.85)*(1-m);al=m+som*(1-m);cor=(a*m[...,None]+np.array([22,10,24])*(som*(1-m))[...,None])/np.maximum(al,1e-3)[...,None]
    Image.fromarray(np.dstack([cor,al*255]).clip(0,255).astype('uint8')).save(A.rsplit('/dev/',1)[0]+f'/cartaz/q-{n}.webp',quality=86,method=6)
if __name__=='__main__':
    from PIL import Image
    L=[x for x in sys.argv[1:] if x in IDS] or IDS;D=A.rsplit('/dev/',1)[0]+'/cartaz/';fixos=set(bpy.data.objects)
    for i,o in enumerate(fixos):o.pass_index=i+1
    if 'mesa' in sys.argv or not sys.argv[1:]:
        fim('mesa',False);Image.open(T+'q_mesa.png').convert('RGB').save(D+'q-mesa.webp',quality=84,method=6)
        for l in LU:l.hide_render=True
        for m,e in((den,.0),(bul,.0)):m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=e
        fim('noite',False);Image.open(T+'q_noite.png').convert('RGB').save(D+'q-noite.webp',quality=84,method=6)
        for l in LU:l.hide_render=False
        for m,e in((den,1.1),(bul,14)):m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=e
        if sys.argv[1:]==['mesa']:sys.exit()
    fim('vazia')
    for n in L:
        random.seed(4);O=vazio((OX,OY,0),(0,0,0));globals()[n]();O.scale=(1 if n=='hugo' else 1.1,)*3;novos=[o for o in bpy.data.objects if o not in fixos]
        for o in novos:
            if o.type!='LIGHT':o.pass_index=900
        bpy.context.view_layer.update();fim(n);recorta(n)
        for o in novos:bpy.data.objects.remove(o)
        print(n,flush=True)

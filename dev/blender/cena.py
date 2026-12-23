"""Cenas do cartaz da Início. Uso: python cena.py <cena> <luz> <cel|pc> <saida.png> [largura] [amostras]"""
import sys,os,math,warnings;warnings.filterwarnings('ignore');sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import bpy,random
from mathutils import Vector
from pecas import *
def hexc(h):
    c=[int(h[i:i+2],16)/255 for i in(0,2,4)];return tuple(x/12.92 if x<=.04045 else((x+.055)/1.055)**2.4 for x in c)+(1,)
def wood(n,a,b,rough=.3,sc=1,coat=.35,axis='Z'):
    m=bpy.data.materials.new(n);m.use_nodes=True;t=m.node_tree;N=t.nodes;L=t.links;p=N['Principled BSDF']
    tc=N.new('ShaderNodeTexCoord');oi=N.new('ShaderNodeObjectInfo');add=N.new('ShaderNodeVectorMath');add.operation='ADD';mp=N.new('ShaderNodeMapping')
    mp.inputs['Scale'].default_value=(9*sc,9*sc,.7*sc) if axis=='Z' else (.8*sc,9*sc,9*sc)
    L.new(tc.outputs['Object'],add.inputs[0]);L.new(oi.outputs['Random'],add.inputs[1]);L.new(add.outputs[0],mp.inputs[0])
    no=N.new('ShaderNodeTexNoise');no.inputs['Scale'].default_value=1.6;no.inputs['Detail'].default_value=7;no.inputs['Distortion'].default_value=.6;L.new(mp.outputs[0],no.inputs[0])
    r=N.new('ShaderNodeValToRGB');r.color_ramp.elements[0].position=.32;r.color_ramp.elements[1].position=.68;r.color_ramp.elements[0].color=hexc(a);r.color_ramp.elements[1].color=hexc(b);L.new(no.outputs[0],r.inputs[0]);L.new(r.outputs[0],p.inputs['Base Color'])
    bu=N.new('ShaderNodeBump');bu.inputs['Strength'].default_value=.05;L.new(no.outputs[0],bu.inputs['Height']);L.new(bu.outputs[0],p.inputs['Normal'])
    p.inputs['Roughness'].default_value=rough;p.inputs['Coat Weight'].default_value=coat;p.inputs['Coat Roughness'].default_value=.18;return m
def plain(n,c,rough=.5,coat=0):
    m=bpy.data.materials.new(n);m.use_nodes=True;p=m.node_tree.nodes['Principled BSDF'];p.inputs['Base Color'].default_value=hexc(c);p.inputs['Roughness'].default_value=rough;p.inputs['Coat Weight'].default_value=coat;return m
def put(k,mat,x,y,rot=0,lie=None):
    o=MK[k]();bpy.context.view_layer.update()
    A=[o]+list(o.children)
    for a in A:a.data.materials.clear();a.data.materials.append(mat)
    if lie is not None:o.rotation_euler=(0,math.radians(96.7),0);o.rotation_mode='XYZ';o.rotation_euler=(0,math.radians(96.7),math.radians(lie))
    else:o.rotation_euler=(0,0,math.radians(rot))
    o.location=(0,0,0);bpy.context.view_layer.update();z=min((a.matrix_world@v.co).z for a in A for v in a.data.vertices)
    o.location=(x,y,-z);return o
def area(l,e,s,c,t,sy=None):
    d=bpy.data.lights.new('a','AREA');d.energy=e;d.size=s;d.color=c
    if sy:d.shape='RECTANGLE';d.size_y=sy
    o=bpy.data.objects.new('a',d);o.location=l;bpy.context.scene.collection.objects.link(o);o.rotation_euler=(Vector(t)-Vector(l)).to_track_quat('-Z','Y').to_euler();return o
# peças: (tipo, cor, x, y, giro, deitada). O tabuleiro tem casas de 1.15
Q=1.15
HERO={'n':(.98,-.55,-16),'q':(1.05,.1,0),'r':(1.0,-.45,12),'b':(1.02,-.15,-30),'p':(.74,-1.05,0),'k':(1.08,.35,18)}
FUNDO={'n':[('k','b',-1.0,2.2,0),('p','b',-.2,2.9,0),('p','b',-1.8,1.5,0),('q','b',2.3,4.4,0)],
 'q':[('n','b',-1.2,1.7,150),('p','b',-.2,2.6,0),('b','b',-2.3,2.9,0),('r','w',2.4,3.6,0)],
 'r':[('q','b',-1.0,2.4,0),('p','b',-1.75,1.3,0),('p','b',-.1,3.0,0),('n','w',2.3,3.2,0)],
 'b':[('r','b',-1.25,1.9,0),('p','b',-.3,2.7,0),('k','b',-2.2,3.5,0),('p','w',2.2,2.4,0)],
 'p':[('r','b',-1.75,3.3,0),('n','b',-.8,3.4,170),('q','b',.35,3.7,0),('b','b',2.5,3.6,0)],
 'k':[('k','b',-1.15,2.3,-18),('p','b',-.2,3.0,0),('p','b',-2.0,2.9,0),('p','w',2.3,2.3,0)]}
# vitória: o rei preto deitado na frente
DEITA=[('k','b',-1.95,.62,0,-12),('p','b',-.1,3.3,0),('r','b',-2.6,3.6,0),('p','w',2.35,2.8,0)]
CENAS={h:[(h,'w')+HERO[h]]+FUNDO[h] for h in HERO}
CENAS.update({h+'v':[(h,'w')+HERO[h]]+DEITA for h in HERO})
LUZ={'torneio':dict(k=(1,.87,.72),r=(1,.40,.15),bg='0b0c10',ke=520,re=420),'ouro':dict(k=(1,.88,.70),r=(1,.56,.27),bg='0f0d0b',ke=640,re=480),
 'luar':dict(k=(.60,.75,1),r=(.42,.58,1),bg='080b13',ke=500,re=420),'frio':dict(k=(.86,.92,1),r=(.35,.62,1),bg='090d13',ke=520,re=420),'brasa':dict(k=(1,.72,.52),r=(1,.20,.08),bg='0f0909',ke=430,re=620)}
def main(cena,luz,fmt,out,W=900,spp=48,est='madeira'):
    bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;Lz=LUZ[luz]
    if est=='madeira':mw=wood('w','b98a57','dcb88a',.33,.55);mb=wood('b','0d0a09','241710',.24,coat=.6);A=wood('A','8f6a45','b08a62',.36,.5,.4,'X');B=wood('B','1d120c','35211a',.33,.5,.4,'X');bg=Lz['bg']
    elif est=='marmore':mw=plain('w','efe9dd',.25,.5);mb=plain('b','23262c',.22,.6);A=plain('A','e9e4da',.2,.4);B=plain('B','8f9398',.2,.4);bg='d9d6cf'
    else:mw=plain('w','ece2d2',.38,.2);mb=plain('b','1b1d22',.32,.3);A=B=None;bg='c8461c'
    for c in CENAS[cena]:put(c[0],mw if c[1]=='w' else mb,c[2],c[3],c[4],c[5] if len(c)>5 else None)
    if A:
        for i in range(-7,8):
            for j in range(-3,9):
                o=cube((i*Q+.35,j*Q,-.05),(Q*.996,Q*.996,.1));bv=o.modifiers.new('v','BEVEL');bv.width=.008;bv.segments=2;o.data.materials.append(A if (i+j)%2 else B)
    else:
        bpy.ops.mesh.primitive_plane_add(size=60);bpy.context.object.data.materials.append(plain('f',bg,.8))
        bpy.ops.mesh.primitive_plane_add(size=60,location=(0,11,0),rotation=(math.pi/2,0,0));bpy.context.object.data.materials.append(plain('f2',bg,.8))
    if est=='madeira':
        # parede ao longe com uma luz baixa: separa as peças pretas do fundo
        bpy.ops.mesh.primitive_plane_add(size=60,location=(0,15,0),rotation=(math.pi/2,0,0));bpy.context.object.data.materials.append(plain('f2','2a2d34',.9))
        area((1.5,11.5,.4),Lz['re']*.55,3,Lz['r'],(.5,15,2.2));area((-4,11,1),Lz['re']*.16,3,Lz['k'],(-4,15,2))
    w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;n=w.node_tree.nodes['Background'];n.inputs[0].default_value=hexc(bg);n.inputs[1].default_value=1 if est!='madeira' else .55
    if est=='madeira':
        area((-4.2,-2.6,5.2),Lz['ke'],1.6,Lz['k'],(.6,.2,.9));area((4.6,4.2,3.0),Lz['re'],1.4,Lz['r'],(.6,0,1.0));area((-3.5,6,2.6),Lz['re']*.35,1.6,Lz['r'],(-.8,2,1));area((3,-5,2.2),45,3,(.8,.88,1),(.8,0,1))
    else:
        area((-5,-2.5,6),900 if est=='marmore' else 700,2.4,(1,.95,.88),(.4,.4,.6));area((4,-5,4),150,5,(.9,.95,1),(.6,0,.8))
    cd=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cd);S.collection.objects.link(co);S.camera=co
    if fmt=='cel':
        co.location=(-.7,-4.9,1.35);tg=Vector((-.02,0,1.55));cd.lens=46/1.5;cd.shift_x=-1/6;S.render.resolution_x=W;S.render.resolution_y=int(W/1.5)
    else:
        co.location=(-.55,-6.3,1.6);tg=Vector((-2.4,0,1.12));cd.lens=62;S.render.resolution_x=W;S.render.resolution_y=int(W*.30)
        co.location=(-1.4,-9.2,1.7);tg=Vector((-2.55,0,1.0));cd.lens=40
    co.rotation_euler=(tg-co.location).to_track_quat('-Z','Y').to_euler();cd.dof.use_dof=True;cd.dof.focus_distance=(Vector((HERO[cena[0]][0],HERO[cena[0]][1],1.2))-co.location).length;cd.dof.aperture_fstop=.16 if fmt=='cel' else .13
    S.render.engine='CYCLES';S.cycles.samples=int(spp);S.cycles.use_denoising=True;S.cycles.max_bounces=6;S.view_settings.view_transform='AgX';S.view_settings.exposure=.15;S.view_settings.look='AgX - Medium High Contrast' if est=='madeira' else 'AgX - Punchy'
    S.render.filepath=out;S.render.image_settings.file_format='PNG';bpy.ops.render.render(write_still=True)
if __name__=='__main__':
    a=sys.argv[1:];main(a[0],a[1],a[2],a[3],int(a[4]) if len(a)>4 else 900,int(a[5]) if len(a)>5 else 48,a[6] if len(a)>6 else 'madeira')

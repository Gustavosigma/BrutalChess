"""Itens da Início: peças soltas com fundo transparente, baú fechado e aberto e as casas da semana. Uso: python itens.py <item> <saida.png> [amostras]"""
import sys
from cena import *
def cam(l,t,lens,w,h,orto=None):
    S=bpy.context.scene;cd=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cd);S.collection.objects.link(co);S.camera=co;co.location=l;co.rotation_euler=(Vector(t)-Vector(l)).to_track_quat('-Z','Y').to_euler();cd.lens=lens
    if orto:cd.type='ORTHO';cd.ortho_scale=orto
    S.render.resolution_x=w;S.render.resolution_y=h
def tampa(m,y0,r,w,esp):
    """meia cana oca"""
    n=40;v=[];f=[]
    for x in(-w/2,w/2):
        for R in(r,r-esp):
            for i in range(n+1):
                a=math.pi*i/n;v.append((x,-math.cos(a)*R,math.sin(a)*R*.72))
    k=n+1
    for i in range(n):
        f+=[(i,i+1,2*k+i+1,2*k+i),(k+i,3*k+i,3*k+i+1,k+i+1),(i,k+i,k+i+1,i+1),(2*k+i,2*k+i+1,3*k+i+1,3*k+i)]
    f+=[(0,2*k,3*k,k),(n,k+n,3*k+n,2*k+n)]
    me=bpy.data.meshes.new('t');me.from_pydata(v,[],f);me.validate();o=bpy.data.objects.new('t',me);bpy.context.collection.objects.link(o)
    bm=o.modifiers.new('n','NODES') if 0 else None
    bpy.context.view_layer.objects.active=o;o.select_set(True);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.normals_make_consistent();bpy.ops.object.mode_set(mode='OBJECT')
    smooth(o,35);o.data.materials.append(m);return o
def lado(m,x,r,esp):
    n=40;P=[(-math.cos(math.pi*i/n)*r,math.sin(math.pi*i/n)*r*.72) for i in range(n+1)];k=n+1
    v=[(x+d,y,z) for d in(-esp/2,esp/2) for y,z in P];f=[tuple(range(k)),tuple(range(k,2*k))[::-1]]+[(i,i+k,(i+1)%k+k,(i+1)%k) for i in range(k)]
    me=bpy.data.meshes.new('l');me.from_pydata(v,[],f);me.validate();o=bpy.data.objects.new('l',me);bpy.context.collection.objects.link(o);o.data.materials.append(m);return o
def bau(aberto):
    ma=wood('m','4a2512','8a4d26',.42,.9,.25,'X');la=plain('l','b98535',.28);la.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value=1;es=plain('e','1a100a',.8)
    def cx(l,d,m,b=.02):
        o=cube(l,d);bv=o.modifiers.new('v','BEVEL');bv.width=b;bv.segments=3;o.data.materials.append(m);return o
    W,D,H=2.0,1.3,.85;t=.09
    for i in range(3):
        z=.02+H/3*(i+.5);cx((0,-D/2,z),(W,t,H/3-.008),ma);cx((0,D/2,z),(W,t,H/3-.008),ma)
    for s in(-1,1):cx((s*W/2,0,H/2+.02),(t,D,H),ma)
    cx((0,0,.05),(W,D,.08),ma);cx((0,0,.10),(W-.1,D-.1,.02),es)
    T=[tampa(ma,0,D/2+.05,W+.09,.09)]
    T+=[lado(ma,s*(W/2-.02),D/2+.0,.07) for s in(-1,1)]
    for s in(-.62,.62):
        b=tampa(la,0,D/2+.075,.2,.05);b.location.x=s;T.append(b);cx((s,-D/2-.035,H/2+.02),(.2,.05,H+.02),la,.01)
        for z in(.15,.45,.72):
            bpy.ops.mesh.primitive_uv_sphere_add(radius=.032,location=(s,-D/2-.06,z));bpy.context.object.data.materials.append(la)
    for s in(-1,1):
        for y in(-1,1):cx((s*W/2,y*D/2,.12),(.17,.17,.22),la,.02)
    cx((0,-D/2-.02,H-.02),(W+.06,.09,.07),la,.012)
    e=bpy.data.objects.new('piv',None);bpy.context.collection.objects.link(e);e.location=(0,D/2,H+.03)
    for o in T:o.parent=e;o.location.y=-D/2;o.location.z=0
    f=cx((0,-D/2-.09-D/2,-.02),(.34,.07,.36),la,.03);f.parent=e
    bpy.ops.mesh.primitive_cylinder_add(radius=.045,depth=.1,location=(0,-D/2-.12-D/2,.0),rotation=(math.pi/2,0,0));k=bpy.context.object;k.data.materials.append(es);k.parent=e
    if aberto:
        e.rotation_euler=(math.radians(-68),0,0);random.seed(4)
        for i in range(90):
            bpy.ops.mesh.primitive_cylinder_add(radius=.15,depth=.035,vertices=40,location=(random.uniform(-.8,.8),random.uniform(-.45,.45),.62+random.uniform(0,.2)),rotation=(random.uniform(-.5,.5),random.uniform(-.5,.5),0));o=bpy.context.object;bv=o.modifiers.new('v','BEVEL');bv.width=.01;o.data.materials.append(la);smooth(o,40)
        area((0,-.1,1.7),40,.8,(1,.75,.35),(0,0,.6))
def go(it,out,spp=40):
    bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;b=w.node_tree.nodes['Background'];b.inputs[0].default_value=(.35,.4,.5,1);b.inputs[1].default_value=.25
    S.render.film_transparent=True
    if it in MK:
        put(it,wood('w','b98a57','dcb88a',.33,.55),0,0,-14 if it=='n' else 10);h={'p':1.52,'r':1.62,'n':2.05,'b':2.05,'q':2.18,'k':2.5}[it]
        area((-3,-4,5),330,1.6,(1,.92,.82),(0,0,1));area((3.4,2.6,3),330,1.2,(1,.5,.22),(0,0,1.1));cam((0,-9,1.9),(0,0,h/2),50,260,int(260*max(1,h/1.15)) if 0 else 340,h*1.1)
    elif it[:3]=='bau':
        bau(it=='bau1');area((-3,-4,5),420,1.8,(1,.92,.82),(0,0,.6));area((3.4,2.6,3),380,1.2,(1,.5,.22),(0,0,.8));cam((-2.1,-6.2,3.3),(0,.1,.72 if it=='bau0' else .95),50,420,360,2.9 if it=='bau0' else 3.15)
    else:
        # casas0: madeira escura apagada; casas1: madeira clara, dia treinado
        on=it=='casas1'
        A=wood('A','8f6a45','b08a62',.4,.5,.3,'X') if on else wood('A','20160f','33231a',.45,.5,.2,'X');B=wood('B','7d5836','9d7650',.4,.5,.3,'X') if on else wood('B','130d0a','21160f',.45,.5,.2,'X')
        for i in range(7):
            o=cube((i-3,0,0),(.985,1.3,.2));bv=o.modifiers.new('v','BEVEL');bv.width=.03;bv.segments=4;o.data.materials.append(B if i%2 else A)
        area((-4,-1.5,4),420 if on else 300,2,(1,.9,.78),(0,0,0));area((5,2,3),130,2,(1,.6,.3),(1,0,0));cam((0,0,8),(0,0,0),50,1008,187,7);S.camera.rotation_euler=(0,0,0)
    S.render.engine='CYCLES';S.cycles.samples=spp;S.cycles.use_denoising=True;S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast';S.render.image_settings.file_format='PNG';S.render.image_settings.color_mode='RGBA';S.render.filepath=out;bpy.ops.render.render(write_still=True)
if __name__=='__main__':go(sys.argv[1],sys.argv[2],int(sys.argv[3]) if len(sys.argv)>3 else 40)

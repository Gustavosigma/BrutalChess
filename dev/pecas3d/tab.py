import sys;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
import bpy,math,random,rend,mats
from mats import madeira,marmore,mat,nos,rampa,OURO
nome,res,am=sys.argv[1],int(sys.argv[2]),int(sys.argv[3])
def aleat(m,rot=True):
    """cada casa com um pedaco diferente do material"""
    N,L=m.node_tree.nodes,m.node_tree.links
    for t in [n for n in N if n.type=='TEX_COORD']:
        o=N.new('ShaderNodeObjectInfo');v=N.new('ShaderNodeVectorMath');v.operation='MULTIPLY_ADD';c=N.new('ShaderNodeCombineXYZ')
        for i in range(3):
            q=N.new('ShaderNodeMath');q.operation='MULTIPLY';q.inputs[1].default_value=[37.7,91.3,53.1][i];L.new(o.outputs['Random'],q.inputs[0]);L.new(q.outputs[0],c.inputs[i])
        tos=[l.to_socket for l in t.outputs['Object'].links];
        v.inputs[1].default_value=(1,1,1);L.new(t.outputs['Object'],v.inputs[0]);L.new(c.outputs[0],v.inputs[2])
        for s in tos: L.new(v.outputs[0],s)
    return m
def tabua(n,a,b,c):   # veio ao longo de Y
    m=mat(n,a,.42,Coat_Weight=.25,Coat_Roughness=.25);N,L,B=nos(m);t=N.new('ShaderNodeTexCoord');mp=N.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(2.2,.16,1)
    f=N.new('ShaderNodeTexNoise');f.inputs['Scale'].default_value=2.6;f.inputs['Detail'].default_value=8;f.inputs['Distortion'].default_value=.8;g=N.new('ShaderNodeTexNoise');g.inputs['Scale'].default_value=22;g.inputs['Detail'].default_value=5
    mx=N.new('ShaderNodeMix');mx.data_type='FLOAT';mx.inputs[0].default_value=.33;r=rampa(N,[(.30,c),(.5,b),(.68,a)])
    L.new(t.outputs['Object'],mp.inputs[0]);L.new(mp.outputs[0],f.inputs[0]);L.new(mp.outputs[0],g.inputs[0]);L.new(f.outputs[0],mx.inputs[2]);L.new(g.outputs[0],mx.inputs[3]);L.new(mx.outputs[0],r.inputs[0]);L.new(r.outputs[0],B.inputs['Base Color']);return m
def rug(m,esc,f):
    N,L,B=nos(m);t=N.new('ShaderNodeTexCoord');n=N.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=esc;n.inputs['Detail'].default_value=6;b=N.new('ShaderNodeBump');b.inputs['Strength'].default_value=f;b.inputs['Distance'].default_value=.03
    L.new(t.outputs['Object'],n.inputs[0]);L.new(n.outputs[0],b.inputs['Height']);L.new(b.outputs[0],B.inputs['Normal']);return m
def trama(m,esc,f):
    N,L,B=nos(m);t=N.new('ShaderNodeTexCoord');hs=[]
    for d in 'XY':
        w=N.new('ShaderNodeTexWave');w.bands_direction=d;w.inputs['Scale'].default_value=esc;w.inputs['Distortion'].default_value=1.2;w.inputs['Detail Scale'].default_value=3;L.new(t.outputs['Object'],w.inputs[0]);hs.append(w)
    a=N.new('ShaderNodeMath');a.operation='MAXIMUM';L.new(hs[0].outputs['Fac'],a.inputs[0]);L.new(hs[1].outputs['Fac'],a.inputs[1]);b=N.new('ShaderNodeBump');b.inputs['Strength'].default_value=f;b.inputs['Distance'].default_value=.02
    L.new(a.outputs[0],b.inputs['Height']);L.new(b.outputs[0],B.inputs['Normal']);return m
def malaquita(n):
    m=mat(n,(.05,.3,.2),.2,Coat_Weight=.5);N,L,B=nos(m);t=N.new('ShaderNodeTexCoord');z=N.new('ShaderNodeTexNoise');z.inputs['Scale'].default_value=.75;z.inputs['Detail'].default_value=1.5
    q=N.new('ShaderNodeMath');q.operation='MULTIPLY';q.inputs[1].default_value=9;p=N.new('ShaderNodeMath');p.operation='PINGPONG';p.inputs[1].default_value=1
    r=rampa(N,[(0,(.045,.215,.140)),(.35,(.075,.300,.200)),(.7,(.060,.255,.165)),(1,(.125,.390,.270))])
    L.new(t.outputs['Object'],z.inputs[0]);L.new(z.outputs[0],q.inputs[0]);L.new(q.outputs[0],p.inputs[0]);L.new(p.outputs[0],r.inputs[0]);L.new(r.outputs[0],B.inputs['Base Color']);return m
T={ # claro, escuro, fundo(junta), folga, bisel
 'marchetaria':(lambda:tabua('a',(.78,.56,.32),(.70,.47,.25),(.58,.36,.17)),lambda:tabua('b',(.30,.145,.065),(.235,.105,.045),(.165,.068,.028)),lambda:mat('j',(.05,.022,.01),.6),.022,.012),
 'latao':(lambda:marmore('a',(.80,.78,.74),(.50,.49,.47),(.70,.68,.65),False,.022,.33),lambda:marmore('b',(.150,.190,.180),(.36,.40,.37),(.205,.250,.235),False,.010,.33),OURO,.030,.006),
 'laca':(lambda:mat('a',(.56,.50,.42),.30,Coat_Weight=.6),lambda:mat('b',(.105,.105,.115),.30,Coat_Weight=.6),OURO,.018,.010),
 'geleira':(lambda:rug(marmore('a',(.76,.87,.92),(.95,.98,1),(.66,.80,.88),False,.03,.3),5,.25),lambda:rug(marmore('b',(.170,.340,.460),(.42,.62,.72),(.120,.270,.390),False,.014,.3),5,.25),lambda:mat('j',(.80,.92,.97),.3),.020,.030),
 'linho':(lambda:trama(mat('a',(.70,.64,.54),.9),26,.35),lambda:trama(mat('b',(.215,.300,.300),.9),26,.35),lambda:mat('j',(.10,.13,.13),.9),.026,.035),
 'malaquita':(lambda:marmore('a',(.80,.76,.65),(.62,.54,.38),(.74,.69,.56),False,.02,.3),lambda:malaquita('b'),OURO,.016,.006),
 'vinho':(lambda:rug(mat('a',(.72,.58,.47),.5),14,.35),lambda:rug(mat('b',(.255,.050,.060),.45),14,.4),lambda:mat('j',(.05,.012,.014),.7),.030,.050),
}
s=rend.cena(res,am);s.view_settings.view_transform='Standard';s.view_settings.look='None'
for o in list(s.objects):
    if o.type=='LIGHT': bpy.data.objects.remove(o)
c=s.camera;c.location=(0,0,10);c.rotation_euler=(0,0,0);c.data.ortho_scale=8
l=bpy.data.lights.new('l','AREA');l.energy=2100;l.size=6;o=bpy.data.objects.new('l',l);s.collection.objects.link(o);o.location=(-7,8,16)
from mathutils import Vector
o.rotation_euler=(-Vector(o.location)).to_track_quat('-Z','Y').to_euler();s.world.node_tree.nodes['Background'].inputs[1].default_value=.55
fa,fb,fj,fo,bi=T[nome];A,B,J=aleat(fa()),aleat(fb()),fj()
random.seed(4)
bpy.ops.mesh.primitive_plane_add(size=9,location=(0,0,-.02 if fo<.02 else -.012));bpy.context.object.data.materials.append(J)
for i in range(8):
  for j in range(8):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(i-3.5,j-3.5,-.1));q=bpy.context.object;q.scale=(1-fo,1-fo,.2);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    b=q.modifiers.new('b','BEVEL');b.width=bi;b.segments=3;q.data.materials.append(B if (i+j)%2==0 else A)
s.render.film_transparent=False;s.render.threads_mode='FIXED';s.render.threads=2
s.render.filepath=f'/tmp/pecas3d/tab_{nome}.png';bpy.ops.render.render(write_still=True)

import sys,math,os;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
import bpy
def cena(res=256,amostras=48):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.device='CPU';s.cycles.samples=amostras;s.cycles.use_denoising=True
    s.render.film_transparent=True;s.render.resolution_x=s.render.resolution_y=res;s.render.image_settings.color_mode='RGBA'
    s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast'
    c=bpy.data.cameras.new('c');c.type='ORTHO';c.ortho_scale=1.0;o=bpy.data.objects.new('c',c);s.collection.objects.link(o);s.camera=o
    el=math.radians(11);D=5;zc=.462;o.location=(0,-D*math.cos(el),zc+D*math.sin(el));o.rotation_euler=(math.pi/2-el,0,0)
    def luz(p,t,e,sz,cor=(1,1,1)):
        l=bpy.data.lights.new('l','AREA');l.energy=e;l.size=sz;l.color=cor;q=bpy.data.objects.new('l',l);s.collection.objects.link(q);q.location=p
        from mathutils import Vector
        q.rotation_euler=(Vector(t)-Vector(p)).to_track_quat('-Z','Y').to_euler()
    luz((-2.2,-2.4,2.8),(0,0,.45),150,1.3,(1,.96,.9));luz((2.6,-1.4,1.2),(0,0,.4),34,1.6,(.85,.92,1));luz((1.2,2.4,2.6),(0,0,.6),120,1.0)
    w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;N=w.node_tree.nodes;L=w.node_tree.links
    t=N.new('ShaderNodeTexCoord');x=N.new('ShaderNodeSeparateXYZ');r=N.new('ShaderNodeValToRGB');e=r.color_ramp.elements
    m=N.new('ShaderNodeMapRange');m.inputs[1].default_value=-1;m.inputs[2].default_value=1
    for _ in range(3):e.new(.5)
    for q,(p,c) in zip(e,[(0,(.10,.10,.12)),(.46,(.16,.16,.19)),(.52,(.55,.57,.62)),(.75,(.62,.68,.80)),(1,(.95,.97,1))]):q.position=p;q.color=(*c,1)
    L.new(t.outputs['Generated'],x.inputs[0]);L.new(x.outputs[2],m.inputs[0]);L.new(m.outputs[0],r.inputs[0]);L.new(r.outputs[0],N['Background'].inputs[0]);N['Background'].inputs[1].default_value=.62
    return s
def mat(nome,cor,rough=.35,metal=0,**k):
    m=bpy.data.materials.new(nome);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*cor,1);b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal
    for a,v in k.items(): b.inputs[a.replace('_',' ')].default_value=v
    return m

# blender -b -P rig_blender.py -- <prefixo> <saida_dir> <W> <H> <pivotX> <pivotY>
import bpy,sys,math,os
args=sys.argv[sys.argv.index('--')+1:]
pre,outd,W,H,px,py=args[0],args[1],int(args[2]),int(args[3]),float(args[4]),float(args[5])
FR=int(os.environ.get('FR','36'));SIZE=220
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.samples=4;sc.cycles.device='CPU';sc.cycles.use_denoising=False;sc.cycles.use_preview_denoising=False
sc.render.film_transparent=True;sc.render.resolution_x=SIZE;sc.render.resolution_y=int(SIZE*H/W);sc.render.resolution_percentage=100
sc.render.image_settings.file_format='PNG';sc.render.image_settings.color_mode='RGBA';sc.view_settings.view_transform='Standard'
sc.frame_start=1;sc.frame_end=FR
asp=H/W
def plane(name,img,z):
    bpy.ops.mesh.primitive_plane_add(size=1);o=bpy.context.object;o.name=name;o.scale=(1,asp,1);o.location=(0,0,z)
    bpy.ops.object.transform_apply(scale=True)
    m=bpy.data.materials.new(name);m.use_nodes=True;m.blend_method='BLEND';nt=m.node_tree;nt.nodes.clear()
    tex=nt.nodes.new('ShaderNodeTexImage');tex.image=bpy.data.images.load(img);tex.interpolation='Cubic'
    em=nt.nodes.new('ShaderNodeEmission');tr=nt.nodes.new('ShaderNodeBsdfTransparent');mix=nt.nodes.new('ShaderNodeMixShader');outn=nt.nodes.new('ShaderNodeOutputMaterial')
    nt.links.new(tex.outputs['Color'],em.inputs['Color']);nt.links.new(tex.outputs['Alpha'],mix.inputs['Fac']);nt.links.new(tr.outputs[0],mix.inputs[1]);nt.links.new(em.outputs[0],mix.inputs[2]);nt.links.new(mix.outputs[0],outn.inputs['Surface'])
    o.data.materials.append(m);return o
body=plane('body',pre+'_body.png',0);head=plane('head',pre+'_head.png',0.001)
# pivô do pescoço (coordenadas normalizadas da imagem -> mundo)
pxw=px-.5;pyw=(.5-py)*asp
eb=bpy.data.objects.new('neck',None);bpy.context.collection.objects.link(eb);eb.location=(pxw,pyw,0)
head.parent=eb;head.location=(-pxw,-pyw,0.001)
bb=bpy.data.objects.new('hips',None);bpy.context.collection.objects.link(bb);bb.location=(0,-asp/2,0)
body.parent=bb;body.location=(0,asp/2,0);eb.parent=bb;eb.location=(pxw,pyw+asp/2,0)
for f in range(1,FR+1):
    t=(f-1)/FR*2*math.pi
    br=1+0.010*math.sin(t)                       # respiração
    bb.scale=(1+0.004*math.sin(t),br,1);bb.keyframe_insert('scale',frame=f)
    eb.rotation_euler=(0,0,math.radians(1.3*math.sin(t+0.6)+0.4*math.sin(2*t)));eb.keyframe_insert('rotation_euler',frame=f)
    eb.location=(pxw,pyw+asp/2+0.004*math.sin(t+0.3),0);eb.keyframe_insert('location',frame=f)
for o in (bb,eb):
    if o.animation_data:
        for fc in o.animation_data.action.fcurves:
            for k in fc.keyframe_points:k.interpolation='LINEAR'
cam=bpy.data.objects.new('cam',bpy.data.cameras.new('cam'));bpy.context.collection.objects.link(cam);sc.camera=cam
cam.data.type='ORTHO';cam.data.ortho_scale=1.06;cam.location=(0,0,5);cam.rotation_euler=(0,0,0)
sc.render.filepath=os.path.join(outd,'f_');bpy.ops.render.render(animation=True)

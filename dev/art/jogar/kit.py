import bpy,math,bmesh
from mathutils import Vector
S=2.62 # lado da casa
def clean():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.device='CPU';sc.cycles.samples=96;sc.cycles.use_denoising=True;sc.cycles.max_bounces=6;sc.render.film_transparent=True
    sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast';sc.render.image_settings.file_format='PNG';sc.render.image_settings.color_mode='RGBA'
    w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.30,.34,.42,1);w.node_tree.nodes['Background'].inputs[1].default_value=.35
    return sc
M={}
def wood(name,a,b,scale=1.2,rough=.32,coat=.55,ring=True):
    m=bpy.data.materials.new(name);m.use_nodes=True;n=m.node_tree;p=n.nodes['Principled BSDF'];p.inputs['Roughness'].default_value=rough;p.inputs['Coat Weight'].default_value=coat;p.inputs['Coat Roughness'].default_value=.12
    tc=n.nodes.new('ShaderNodeTexCoord');mp=n.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(scale*5,scale*.7,scale*.7);mp.inputs['Rotation'].default_value=(.05,.08,.1)
    nz=n.nodes.new('ShaderNodeTexNoise');nz.inputs['Scale'].default_value=2.2;nz.inputs['Detail'].default_value=7;nz.inputs['Distortion'].default_value=.6
    r=n.nodes.new('ShaderNodeValToRGB');r.color_ramp.elements[0].position=.3;r.color_ramp.elements[1].position=.72;r.color_ramp.elements[0].color=(*a,1);r.color_ramp.elements[1].color=(*b,1)
    oi=n.nodes.new('ShaderNodeObjectInfo');add=n.nodes.new('ShaderNodeVectorMath');sc=n.nodes.new('ShaderNodeVectorMath');sc.operation='SCALE';sc.inputs[0].default_value=(37,19,11);n.links.new(oi.outputs['Random'],sc.inputs['Scale'])
    n.links.new(tc.outputs['Object'],mp.inputs[0]);n.links.new(mp.outputs[0],add.inputs[0]);n.links.new(sc.outputs[0],add.inputs[1]);n.links.new(add.outputs[0],nz.inputs['Vector']);n.links.new(nz.outputs[0],r.inputs[0]);n.links.new(r.outputs[0],p.inputs['Base Color'])
    return m
def flat(name,c,rough=.5,metal=0,emit=0):
    m=bpy.data.materials.new(name);m.use_nodes=True;p=m.node_tree.nodes['Principled BSDF'];p.inputs['Base Color'].default_value=(*c,1);p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=metal
    if emit:p.inputs['Emission Color'].default_value=(*c,1);p.inputs['Emission Strength'].default_value=emit
    return m
def mats():
    M['w']=wood('w',(.56,.34,.15),(.80,.57,.31),.5);M['b']=wood('b',(.018,.013,.011),(.05,.034,.026),.5,.28,.8)
    M['l']=wood('l',(.50,.33,.17),(.68,.48,.27),.35,.38,.35);M['d']=wood('d',(.09,.038,.018),(.17,.075,.034),.35,.36,.4);M['f']=wood('f',(.045,.021,.012),(.095,.042,.021),.3,.3,.5)
    M['gold']=flat('gold',(.83,.55,.17),.2,1);M['felt']=flat('felt',(.012,.015,.02),.65)
def smooth(pts,k=6):
    o=[]
    for i in range(len(pts)-1):
        p0=pts[max(0,i-1)];p1=pts[i];p2=pts[i+1];p3=pts[min(len(pts)-1,i+2)]
        for j in range(k):
            t=j/k;o.append(tuple(max(0,.5*((2*p1[c])+(-p0[c]+p2[c])*t+(2*p0[c]-5*p1[c]+4*p2[c]-p3[c])*t*t+(-p0[c]+3*p1[c]-3*p2[c]+p3[c])*t**3)) if c==0 else .5*((2*p1[c])+(-p0[c]+p2[c])*t+(2*p0[c]-5*p1[c]+4*p2[c]-p3[c])*t*t+(-p0[c]+3*p1[c]-3*p2[c]+p3[c])*t**3) for c in (0,1)))
    o.append(pts[-1]);return o
def lathe(segs,n=72):
    # segs: lista de trechos; cada trecho é suavizado, a quebra entre trechos vira aresta
    prof=[]
    for s in segs:
        q=smooth(s) if len(s)>2 else list(s)
        prof+=q if not prof else q[1:] if q[0]==prof[-1] else q
    bm=bmesh.new();rings=[]
    for r,z in prof:
        rings.append([bm.verts.new((0,0,z))] if r<1e-4 else [bm.verts.new((r*math.cos(2*math.pi*i/n),r*math.sin(2*math.pi*i/n),z)) for i in range(n)])
    for a,b in zip(rings,rings[1:]):
        for i in range(n):
            j=(i+1)%n
            if len(a)==1 and len(b)==1:continue
            if len(a)==1:bm.faces.new((a[0],b[j],b[i]))
            elif len(b)==1:bm.faces.new((a[i],a[j],b[0]))
            else:bm.faces.new((a[i],a[j],b[j],b[i]))
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces);me=bpy.data.meshes.new('l');bm.to_mesh(me);bm.free();o=bpy.data.objects.new('l',me);bpy.context.collection.objects.link(o)
    shade(o);return o
def shade(o,ang=38):
    bpy.context.view_layer.objects.active=o
    for x in bpy.context.selected_objects:x.select_set(False)
    o.select_set(True);bpy.ops.object.shade_smooth_by_angle(angle=math.radians(ang))
def join(L):
    for x in bpy.context.selected_objects:x.select_set(False)
    for o in L:o.select_set(True)
    bpy.context.view_layer.objects.active=L[0];bpy.ops.object.join();return L[0]
def cut(o,c):
    m=o.modifiers.new('b','BOOLEAN');m.operation='DIFFERENCE';m.object=c;m.solver='EXACT';bpy.context.view_layer.objects.active=o;bpy.ops.object.modifier_apply(modifier='b');bpy.data.objects.remove(c)
def box(sx,sy,sz,loc=(0,0,0),rot=(0,0,0),bev=0):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc,rotation=rot);o=bpy.context.object;o.scale=(sx,sy,sz);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    if bev:
        m=o.modifiers.new('v','BEVEL');m.width=bev;m.segments=4;bpy.ops.object.modifier_apply(modifier='v');shade(o)
    return o
def ball(r,loc):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r,location=loc,segments=40,ring_count=20);o=bpy.context.object;bpy.ops.object.transform_apply();bpy.ops.object.shade_smooth();return o
def base(R):return [[(0,0),(R*.97,0)],[(R*.97,0),(R,.05),(R,.2),(R*.95,.27)],[(R*.95,.27),(R*.86,.3)],[(R*.86,.3),(R*.89,.36),(R*.85,.47),(R*.66,.62),(R*.54,.74)],[(R*.54,.74),(R*.6,.79),(R*.54,.85)]]
def piece(k):
    if k=='P':
        R=.8;o=lathe(base(R)+[[(R*.54,.85),(.3,1.15),(.21,1.5),(.2,1.62)],[(.2,1.62),(.42,1.66),(.42,1.74),(.22,1.79)]]);return join([o,ball(.41,(0,0,2.1))])
    if k=='R':
        R=.93;o=lathe(base(R)+[[(R*.54,.85),(.42,1.2),(.37,1.7),(.4,2.0)],[(.4,2.0),(.6,2.07),(.6,2.15),(.52,2.2)],[(.52,2.2),(.62,2.32),(.64,2.85)],[(.64,2.85),(.47,2.85)],[(.47,2.85),(.47,2.55)],[(.47,2.55),(0,2.55)]])
        for a in (0,60,120):cut(o,box(2,.2,.5,(0,0,2.92),(0,0,math.radians(a+15))))
        shade(o,30);return o
    if k=='B':
        R=.9;o=lathe(base(R)+[[(R*.54,.85),(.36,1.25),(.24,1.9),(.23,2.15)],[(.23,2.15),(.48,2.2),(.48,2.28),(.26,2.34)],[(.26,2.34),(.36,2.38),(.27,2.46)],[(.27,2.46),(.4,2.68),(.4,2.95),(.24,3.3),(.09,3.5),(0,3.53)]])
        cut(o,box(.9,1.4,.075,(.32,0,3.12),(0,math.radians(-52),0)));shade(o,30);return join([o,ball(.115,(0,0,3.6))])
    if k in 'QK':
        R=1.0;h=.12 if k=='K' else 0
        o=[base(R)+[[(R*.54,.85),(.42,1.3),(.29,2.1),(.28,2.62+h)],[(.28,2.62+h),(.56,2.68+h),(.56,2.77+h),(.33,2.83+h)],[(.33,2.83+h),(.44,2.88+h),(.31,2.96+h)]]][0]
        if k=='Q':
            o=lathe(o+[[(.31,2.96),(.36,3.3),(.55,3.78)],[(.55,3.78),(.47,3.8)],[(.47,3.8),(.42,3.72),(.32,3.86),(.12,3.98),(0,3.99)]])
            for i in range(9):
                a=2*math.pi*i/9;c=ball(.105,(.56*math.cos(a),.56*math.sin(a),3.83));cut(o,c)
            shade(o,30);return join([o,ball(.13,(0,0,4.06))])
        o=lathe(o+[[(.31,3.08),(.36,3.4),(.52,3.98)],[(.52,3.98),(.5,4.05),(.3,4.2),(.12,4.27),(0,4.28)]]);return join([o,box(.13,.12,.5,(0,0,4.48),bev=.02),box(.38,.12,.13,(0,0,4.52),bev=.02)])
    if k=='N':
        R=.93;b=lathe(base(R)+[[(R*.54,.85),(.52,.98),(.44,1.02)],[(.44,1.02),(0,1.02)]])
        def slab(pts,ext,bev,off=None):
            cu=bpy.data.curves.new('n','CURVE');cu.dimensions='2D';cu.fill_mode='BOTH';sp=cu.splines.new('BEZIER');sp.bezier_points.add(len(pts)-1)
            for bp,(x,z) in zip(sp.bezier_points,pts):bp.co=(x,z,0);bp.handle_left_type=bp.handle_right_type='AUTO'
            sp.use_cyclic_u=True;cu.extrude=ext;cu.bevel_depth=bev;cu.bevel_resolution=5;cu.offset=-bev;cu.resolution_u=10
            o=bpy.data.objects.new('n',cu);bpy.context.collection.objects.link(o);o.rotation_euler=(math.pi/2,0,0)
            for x in bpy.context.selected_objects:x.select_set(False)
            bpy.context.view_layer.objects.active=o;o.select_set(True);bpy.ops.object.convert(target='MESH');o=bpy.context.object;bpy.ops.object.transform_apply();return o
        head=slab([(.46,.9),(.56,1.25),(.60,1.7),(.54,2.15),(.38,2.55),(.12,2.80),(-.10,2.80),(-.26,2.62),(-.46,2.36),(-.68,2.08),(-.86,1.90),(-.93,1.74),(-.88,1.58),(-.72,1.53),(-.56,1.60),(-.40,1.68),(-.22,1.78),(-.10,1.72),(-.14,1.50),(-.32,1.28),(-.46,1.08),(-.48,.9)],.09,.22)
        for v in head.data.vertices:
            x,y,z=v.co;f=1.0
            if x<-.2 and z>1.5:f=max(.62,1-(-.2-x)*.55)
            if z>2.45:f*=max(.6,1-(z-2.45)*.8)
            if z<1.6:f*=1+(1.6-z)*.6
            v.co.y=y*f
        L=[head]
        # maxilar e arcada
        for sx,sz,r,sq in ((-.12,2.12,.30,1.05),(-.36,2.40,.13,1.7),(-.80,1.72,.15,1.25)):
            c=ball(r,(sx,0,sz));c.scale=(1,sq,1);bpy.ops.object.transform_apply();L.append(c)
        # orelhas
        for sy in (-1,1):
            bpy.ops.mesh.primitive_cone_add(radius1=.13,radius2=.02,depth=.42,location=(.02,sy*.14,2.92),rotation=(sy*-.18,-.12,0));c=bpy.context.object;c.scale=(1,.7,1);bpy.ops.object.transform_apply();L.append(c)
        # crina em gomos, da testa à base do pescoço
        mp=[(.02,2.84),(.22,2.76),(.40,2.60),(.53,2.38),(.62,2.12),(.67,1.84),(.68,1.56),(.66,1.30)]
        for i,(x,z) in enumerate(mp):
            c=ball(.185,(x-.075,0,z));c.scale=(1,.8,.86);bpy.ops.object.transform_apply();L.append(c)
        o=join(L);m=o.modifiers.new('r','REMESH');m.mode='VOXEL';m.voxel_size=.028;bpy.ops.object.modifier_apply(modifier='r')
        m=o.modifiers.new('s','SMOOTH');m.factor=.5;m.iterations=14;bpy.ops.object.modifier_apply(modifier='s')
        cut(o,box(.46,1,.035,(-.80,0,1.655),(0,math.radians(-24),0)))
        for sy in (-1,1):
            cut(o,ball(.045,(-.86,sy*.165,1.80)));cut(o,ball(.085,(-.35,sy*.27,2.37)))
        shade(o,35)
        E=[ball(.058,(-.35,sy*.205,2.37)) for sy in (-1,1)];o=join([o]+E)
        return join([b,o])
TPL={}
def put(k,c,x,y,rot=0,z=0):
    if k not in TPL:
        o=piece(k);o.name='T'+k;TPL[k]=o.data.copy();bpy.data.objects.remove(o)
    me=TPL[k].copy();me.materials.clear();me.materials.append(M[c]);o=bpy.data.objects.new(k+c,me);bpy.context.collection.objects.link(o);o.location=(x,y,z);o.rotation_euler=(0,0,rot)
    for p in me.polygons:p.material_index=0
    return o
def area(loc,to,power,size,col=(1,1,1)):
    l=bpy.data.lights.new('a','AREA');l.energy=power;l.size=size;l.color=col;o=bpy.data.objects.new('a',l);o.location=loc;o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler();bpy.context.collection.objects.link(o);return o
def cam(loc,to,lens=50,ortho=0,dof=None):
    c=bpy.data.cameras.new('c');o=bpy.data.objects.new('c',c);o.location=loc;o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler();c.lens=lens
    if ortho:c.type='ORTHO';c.ortho_scale=ortho
    if dof:c.dof.use_dof=True;c.dof.focus_distance=(Vector(to)-Vector(loc)).length if dof is True else dof[0];c.dof.aperture_fstop=2.8 if dof is True else dof[1]
    bpy.context.collection.objects.link(o);bpy.context.scene.camera=o;return o
def board(n0=0,n1=8,m0=0,m1=8,frame=True,cx=4,cy=4):
    for f in range(n0,n1):
        for r in range(m0,m1):
            o=box(S*.998,S*.998,.3,((f+.5-cx)*S,(r+.5-cy)*S,-.15),bev=.012);o.data.materials.append(M['l' if (f+r)%2 else 'd'])
    if frame:
        t=.95;L=8*S
        for a in range(4):
            o=box(L+2*t,t,.5,(0,-(L+t)/2,-.19),bev=.08);o.data.materials.append(M['f']);o.rotation_euler=(0,0,a*math.pi/2);o.location=Vector((math.sin(a*math.pi/2)*(L+t)/2,-math.cos(a*math.pi/2)*(L+t)/2,-.19))
        o=box(L+2*t-.1,L+2*t-.1,.5,(0,0,-.6),bev=.08);o.data.materials.append(M['f'])
def render(p,w,h,s=None):
    sc=bpy.context.scene;sc.render.resolution_x=w;sc.render.resolution_y=h;sc.render.resolution_percentage=100
    if s:sc.cycles.samples=s
    sc.render.filepath=p;bpy.ops.render.render(write_still=True)

import bpy,bmesh,math,random,numpy as np,sys
from mathutils import Vector,Matrix
def limpa():
    bpy.ops.wm.read_factory_settings(use_empty=True)
def hexc(h,a=1):
    h=h.lstrip('#');c=[int(h[i:i+2],16)/255 for i in(0,2,4)];return tuple((x/12.92 if x<=.04045 else((x+.055)/1.055)**2.4) for x in c)+(a,)
M={}
def mat(n,cor,rug=.75,emis=0,brilho=.25,cor2=None,esc=(1,1,1),tipo=None,metal=0,sss=0):
    if n in M:return M[n]
    m=bpy.data.materials.new(n);m.use_nodes=True;t=m.node_tree;N=t.nodes;L=t.links;b=N.get('Principled BSDF')
    b.inputs['Base Color'].default_value=hexc(cor);b.inputs['Roughness'].default_value=rug;b.inputs['Specular IOR Level'].default_value=brilho;b.inputs['Metallic'].default_value=metal
    if sss:b.inputs['Subsurface Weight'].default_value=sss;b.inputs['Subsurface Radius'].default_value=(.2,.1,.06)
    if emis:b.inputs['Emission Color'].default_value=hexc(cor);b.inputs['Emission Strength'].default_value=emis
    if cor2:
        co=N.new('ShaderNodeTexCoord');mp=N.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=esc;L.new(co.outputs['Object'],mp.inputs['Vector']);nz=N.new('ShaderNodeTexNoise')
        nz.inputs['Scale'].default_value=1.6 if tipo=='madeira' else 2.2;nz.inputs['Detail'].default_value=6 if tipo=='madeira' else 4
        if tipo=='madeira':nz.inputs['Distortion'].default_value=.6
        L.new(mp.outputs['Vector'],nz.inputs['Vector']);r=N.new('ShaderNodeValToRGB');r.color_ramp.elements[0].position=.36;r.color_ramp.elements[1].position=.64;r.color_ramp.elements[0].color=hexc(cor);r.color_ramp.elements[1].color=hexc(cor2);L.new(nz.outputs[0],r.inputs['Fac']);L.new(r.outputs['Color'],b.inputs['Base Color'])
    M[n]=m;return m
def obj(n,me,m,loc=(0,0,0),rot=(0,0,0),liso=False,bev=0,sub=0,pai=None):
    o=bpy.data.objects.new(n,me);bpy.context.collection.objects.link(o);o.location=loc;o.rotation_euler=[math.radians(a) for a in rot]
    if m is not None:me.materials.append(m)
    if bev:
        b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=3;b.limit_method='ANGLE';b.angle_limit=math.radians(40)
    if sub:
        b=o.modifiers.new('s','SUBSURF');b.levels=sub;b.render_levels=sub
    if liso or bev or sub:
        for p in me.polygons:p.use_smooth=True
    if pai:o.parent=pai
    return o
def caixa(n,c,t,m,rot=(0,0,0),bev=.04,pai=None):
    me=bpy.data.meshes.new(n);bm=bmesh.new();bmesh.ops.create_cube(bm,size=1);bmesh.ops.scale(bm,vec=t,verts=bm.verts);bm.to_mesh(me);bm.free()
    o=obj(n,me,m,c,rot,bev=bev,pai=pai)
    if bev:o.modifiers.new('n','WEIGHTED_NORMAL')
    return o
def torno(n,perfil,m,loc=(0,0,0),rot=(0,0,0),seg=64,sub=0,pai=None):
    me=bpy.data.meshes.new(n);V=[];F=[];k=len(perfil)
    for i in range(seg):
        a=2*math.pi*i/seg
        for r,z in perfil:V.append((r*math.cos(a),r*math.sin(a),z))
    for i in range(seg):
        j=(i+1)%seg
        for q in range(k-1):F.append((i*k+q,j*k+q,j*k+q+1,i*k+q+1))
    me.from_pydata(V,[],F);bm=bmesh.new();bm.from_mesh(me);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-4);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me);bm.free()
    return obj(n,me,m,loc,rot,liso=True,sub=sub,pai=pai)
def tubo(n,pts,r,m,pai=None,raios=None):
    c=bpy.data.curves.new(n,'CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=6;c.resolution_u=16;c.use_fill_caps=True
    s=c.splines.new('NURBS' if len(pts)>2 else 'POLY');s.points.add(len(pts)-1)
    for i,(p,q) in enumerate(zip(s.points,pts)):p.co=(*q,1);p.radius=raios[i] if raios else 1
    if len(pts)>2:s.use_endpoint_u=True;s.order_u=min(4,len(pts))
    o=bpy.data.objects.new(n,c);bpy.context.collection.objects.link(o);c.materials.append(m)
    if pai:o.parent=pai
    return o
def esfera(n,loc,r,m,esc=(1,1,1),rot=(0,0,0),pai=None):
    me=bpy.data.meshes.new(n);bm=bmesh.new();bmesh.ops.create_uvsphere(bm,u_segments=40,v_segments=24,radius=r);bm.to_mesh(me);bm.free();o=obj(n,me,m,loc,rot,liso=True,pai=pai);o.scale=esc;return o
# peça a partir da silhueta do conjunto Suave: volume de almofada, sulcos onde o desenho tem linha
def peca(n,png,alt,loc,m,rot=0,esp=.55,escuro=False,res=230):
    from PIL import Image,ImageFilter
    from scipy.sparse import coo_matrix
    from scipy.sparse.linalg import spsolve
    im=Image.open(png).convert('RGBA');im=im.crop(im.getchannel('A').point(lambda v:255 if v>90 else 0).getbbox());h=res;w=max(8,int(im.width*h/im.height));im=im.resize((w,h),Image.LANCZOS).crop((-3,-3,w+3,h+3));w+=6;h+=6
    a=np.asarray(im,dtype='float32')/255;al=a[...,3]>.5;lum=a[...,:3].mean(2);z=np.zeros(al.shape)
    ix=-np.ones(al.shape,int);ys,xs=np.nonzero(al);N=len(ys);ix[ys,xs]=np.arange(N);R=[np.arange(N)];C=[np.arange(N)];D=[np.full(N,4.)]
    for dy,dx in((1,0),(-1,0),(0,1),(0,-1)):
        k=ix[ys+dy,xs+dx];o=k>=0;R.append(np.nonzero(o)[0]);C.append(k[o]);D.append(np.full(o.sum(),-1.))
    z[ys,xs]=spsolve(coo_matrix((np.concatenate(D),(np.concatenate(R),np.concatenate(C)))).tocsc(),np.ones(N));z=(np.sqrt(np.maximum(z,0))/np.sqrt(z.max()))**.8
    er=np.asarray(Image.fromarray((al*255).astype('uint8')).filter(ImageFilter.MinFilter(2*int(h*.028)+1)))>0
    from scipy.ndimage import distance_transform_edt as dte
    ii=dte(~er,return_distances=False,return_indices=True);a=a[ii[0],ii[1]]
    linha=er&(lum<(.42 if not escuro else .2));e=alt/(h-6);V=[];F=[];cor=[];fr={}
    for s in(-1,1):
        for y,x in zip(ys,xs):
            fr[(s,y,x)]=len(V);sul=linha[y,x] and s<0;V.append(((x-w/2)*e,s*z[y,x]*alt*esp*.5*(.88 if sul else 1),(h-3-y)*e));c=a[y,x,:3];cor.append(tuple(float(q/12.92 if q<=.04045 else((q+.055)/1.055)**2.4) for q in c)+(1,))
        for y,x in zip(ys,xs):
            q=[(s,y,x),(s,y,x+1),(s,y+1,x+1),(s,y+1,x)]
            if all(k in fr for k in q):F.append(tuple(fr[k] for k in(q if s>0 else q[::-1])))
    me=bpy.data.meshes.new(n);me.from_pydata(V,[],F);at=me.color_attributes.new('L','FLOAT_COLOR','POINT');at.data.foreach_set('color',np.array(cor,'float32').ravel())
    bm=bmesh.new();bm.from_mesh(me);bmesh.ops.remove_doubles(bm,verts=[v for v in bm.verts if abs(v.co.y)<e*1.2],dist=e*.4);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me);bm.free()
    o=obj(n,me,m,loc,(0,0,rot),liso=True);s=o.modifiers.new('sm','SMOOTH');s.factor=.5;s.iterations=6;return o
def mat_peca(n,cor):
    m=mat(n,cor,.42,brilho=.35);t=m.node_tree;b=t.nodes['Principled BSDF'];v=t.nodes.new('ShaderNodeVertexColor');v.layer_name='L';x=t.nodes.new('ShaderNodeMix');x.data_type='RGBA';x.blend_type='MULTIPLY';x.inputs[0].default_value=1;x.inputs[6].default_value=hexc(cor);t.links.new(v.outputs[0],x.inputs[7]);t.links.new(x.outputs[2],b.inputs['Base Color']);return m
def luz(tipo,loc,alvo,cor,w,tam=1,ang=60,mist=.5):
    l=bpy.data.lights.new('l',tipo);l.color=hexc(cor)[:3];l.energy=w
    if tipo=='AREA':l.size=tam
    else:l.shadow_soft_size=tam
    if tipo=='SPOT':l.spot_size=math.radians(ang);l.spot_blend=mist
    o=bpy.data.objects.new('l',l);bpy.context.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector(alvo)-Vector(loc)).to_track_quat('-Z','Y').to_euler();return o

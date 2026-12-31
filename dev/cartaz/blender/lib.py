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
# ---- comum às cenas
PEC=__file__.rsplit('/',1)[0]+'/pecas/suave_'
def iniciar(cor='#26305e',forca=.55,semente=5):
    limpa();random.seed(semente);w=bpy.data.worlds.new('w');bpy.context.scene.world=w;w.use_nodes=True;b=w.node_tree.nodes['Background'];b.inputs[0].default_value=hexc(cor);b.inputs[1].default_value=forca
def vazio(loc=(0,0,0),rot=(0,0,0),pai=None):
    o=bpy.data.objects.new('v',None);bpy.context.collection.objects.link(o);o.location=loc;o.rotation_euler=[math.radians(a) for a in rot];o.parent=pai;return o
def malha(n,V,F,m,loc=(0,0,0),esp=0,liso=True,pai=None):
    me=bpy.data.meshes.new(n);me.from_pydata(V,[],F);o=obj(n,me,m,loc,liso=liso,pai=pai)
    if esp:o.modifiers.new('e','SOLIDIFY').thickness=esp
    return o
def pedras(x0,x1,z0,z1,y,cores,lg=1.7,al=.8,furo=None,nome='pd'):
    ms=[mat(nome+c,c,.92,cor2='#%02x%02x%02x'%tuple(int(int(c[i:i+2],16)*.8) for i in(1,3,5)),esc=(1.2,1.2,1.2)) for c in cores];z=z0;k=0
    while z<z1:
        x=x0-(k%2)*lg/2
        while x<x1:
            w=lg*random.uniform(.75,1.25)
            if not(furo and furo[0]<x+w/2<furo[1] and furo[2]<z+al/2<furo[3]):caixa('pd',(x+w/2,y+random.uniform(-.06,.06),z+al/2),(w-.07,.7,al-.07),random.choice(ms),bev=.09)
            x+=w
        z+=al;k+=1
    caixa('fd',((x0+x1)/2,y+.42,(z0+z1)/2),(x1-x0,.2,z1-z0),mat(nome+'fd','#17141c',1),bev=0) if not furo else None
def lajes(x0,x1,y0,y1,cores,t=1.8,z=0):
    ms=[mat('lj'+c,c,.85,cor2='#%02x%02x%02x'%tuple(int(int(c[i:i+2],16)*.8) for i in(1,3,5)),esc=(1,1,1)) for c in cores];y=y0;k=0
    while y<y1:
        x=x0-(k%2)*t/2
        while x<x1:
            w=t*random.uniform(.8,1.3);caixa('lj',(x+w/2,y+t*.4,z-.15+random.uniform(-.03,.02)),(w-.06,t*.8-.06,.3),random.choice(ms),bev=.06);x+=w
        y+=t*.8;k+=1
    caixa('ljf',((x0+x1)/2,(y0+y1)/2,z-.4),(x1-x0,y1-y0+2,.3),mat('ljf','#15121a',1),bev=0)
def tabuas(x0,x1,y0,y1,c1,c2,z=0,l=1.5):
    y=y0;i=0
    while y<y1:
        caixa('tb',((x0+x1)/2,y+l/2,z-.2),(x1-x0,l-.05,.4),mat('tb%d'%(i%3),c1,.6,cor2=c2,esc=(.35,2.6+i%3*.3,2.6),tipo='madeira'),bev=.05);y+=l;i+=1
def fundo(y,x0,x1,z0,z1,paradas,nome='ceu'):
    me=bpy.data.meshes.new(nome);me.from_pydata([(x0,y,z0),(x1,y,z0),(x1,y,z1),(x0,y,z1)],[],[(0,1,2,3)]);uv=me.uv_layers.new()
    for i,q in enumerate([(0,0),(1,0),(1,1),(0,1)]):uv.data[i].uv=q
    m=bpy.data.materials.new(nome);m.use_nodes=True;t=m.node_tree;t.nodes.clear();N=t.nodes.new;o=N('ShaderNodeOutputMaterial');e=N('ShaderNodeEmission');r=N('ShaderNodeValToRGB');u=N('ShaderNodeUVMap');s=N('ShaderNodeSeparateXYZ')
    for a,b in((u.outputs[0],s.inputs[0]),(s.outputs[1],r.inputs[0]),(r.outputs[0],e.inputs[0]),(e.outputs[0],o.inputs[0])):t.links.new(a,b)
    E=r.color_ramp.elements;E[0].position,E[0].color=paradas[0][0],hexc(paradas[0][1]);E[1].position,E[1].color=paradas[-1][0],hexc(paradas[-1][1])
    for p,c in paradas[1:-1]:E.new(p).color=hexc(c)
    return obj(nome,me,m)
def folha(l,larg,inc,az,m,loc,cai=.55,pai=None):
    V=[];F=[];c_,s_=math.cos(az),math.sin(az)
    for k in range(9):
        s=k/8;w=larg*math.sin(math.pi*min(1,s*.93+.07))**.8;r=l*s*math.sin(inc);z=l*s*math.cos(inc)*1.15-cai*s*s*l*math.sin(inc);V+=[(r*c_-w*s_,r*s_+w*c_,z+w*.28),(r*c_,r*s_,z),(r*c_+w*s_,r*s_-w*c_,z+w*.28)]
    for k in range(8):b=k*3;F+=[(b,b+1,b+4,b+3),(b+1,b+2,b+5,b+4)]
    return malha('folha',V,F,m,loc,.03,pai=pai)
def vaso(x,y,r,h,m,terra=True,z=0):
    torno('vaso',[(0,0),(r*.68,0),(r*.74,.05*h),(r*.94,h*.76),(r*1.08,h*.78),(r*1.08,h),(r*.92,h),(r*.88,h*.86)],m,(x,y,z),sub=1);torno('terra',[(0,h*.93),(r*.5,h*.92),(r*.9,h*.88)],mat('terra','#3a2418',1,cor2='#26160e',esc=(6,6,6)),(x,y,z))
def coroa(loc,r,m,pai=None,n=8,joia=None,rot=(0,0,0)):
    E=vazio(loc,rot,pai);torno('coA',[(r*.93,0),(r*1.02,0),(r*1.06,.05*r),(r*1.06,.16*r),(r*1.0,.2*r),(r*1.0,.42*r),(r*1.05,.46*r),(r*1.05,.56*r),(r*.99,.58*r),(r*.93,.58*r),(r*.93,0)],m,pai=E)
    for i in range(n):
        a=i*2*math.pi/n+math.pi/n*0;c,s=math.cos(a),math.sin(a);V=[];w=math.pi/n*.92
        for t,z in((-w,.55),(-w*.45,.8),(0,1.25),(w*.45,.8),(w,.55)):
            for q in(1.02,.93):V.append((r*q*math.cos(a+t)*(1+.12*(z-.55)),r*q*math.sin(a+t)*(1+.12*(z-.55)),r*z))
        F=[(0,2,4,6,8),(9,7,5,3,1)]+[(2*k,2*k+1,2*k+3,2*k+2) for k in range(4)]+[(8,9,1,0)]
        malha('coP',V,F,m,pai=E,liso=False);esfera('coB',(r*c*1.08,r*s*1.08,r*1.33),r*.13,m,pai=E)
        if joia:esfera('coJ',(r*math.cos(a)*1.03,r*math.sin(a)*1.03,r*.31),r*.085,joia[i%len(joia)],pai=E)
    return E
def tocha(x,y,z,fogo=True):
    fe=mat('ferro','#2c2830',.5,brilho=.5,metal=.4);tubo('hs',[(x,y+.7,z-.5),(x,y+.35,z-.55),(x,y,z-.3),(x,y,z)],.07,fe);torno('tc',[(0,0),(.12,0),(.3,.38),(.34,.5),(.27,.5),(.2,.36),(0,.3)],fe,(x,y,z))
    if fogo:chama((x,y,z+.35),.75)
    luz('POINT',(x,y-.7,z+.9),(0,0,0),'#ff9a45',150,.3)
def chama(loc,h,pai=None,n='fogo',lado=1):
    for e,c,f,dx in((1,'#ff6a1f',3.2,0),(.72,'#ffa12e',5,.03),(.42,'#ffe58a',9,0)):
        o=torno(n,[(0,0),(.2,.05),(.3,.2),(.29,.36),(.2,.58),(.09,.82),(0,1)],mat('ch'+c,c,1,emis=f),(loc[0]+dx,loc[1]-(1-e)*.3,loc[2]),(0,6*lado,0),seg=24,sub=1,pai=pai);o.scale=(h*e,h*e*.6,h*e)
def camera(loc,alvo,meia=.551):
    S=bpy.context.scene;c=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',c);bpy.context.collection.objects.link(co);S.camera=co;co.location=loc;co.rotation_euler=(Vector(alvo)-Vector(loc)).to_track_quat('-Z','Y').to_euler();c.sensor_fit='HORIZONTAL';c.angle=2*math.atan(meia);return co
def familia(o):
    r=[o]
    for f in o.children:r+=familia(f)
    return r
def salvar(nome,grupos={},pontos={}):
    # grupos: nome -> (objetos, índice)
    from bpy_extras.object_utils import world_to_camera_view as wc
    S=bpy.context.scene;R=S.render;R.engine='CYCLES';S.cycles.use_denoising=True;S.cycles.max_bounces=5;S.view_settings.view_transform='Standard';v=S.view_layers[0];v.use_pass_normal=v.use_pass_z=v.use_pass_object_index=True
    for i,o in enumerate(list(bpy.data.objects)):o.pass_index=i+1
    for k,(os_,ix) in grupos.items():
        for o in os_:o.pass_index=ix;o.name=k+'_'+o.name
    R.image_settings.media_type='MULTI_LAYER_IMAGE';R.image_settings.file_format='OPEN_EXR_MULTILAYER';R.resolution_x=1584;R.resolution_y=440
    bpy.context.view_layer.update()
    for k,p in pontos.items():
        q=wc(S,S.camera,Vector(p));print('PT',k,round(q[0]*720,1),round((1-q[1])*200,1))
    bpy.ops.wm.save_as_mainfile(filepath='/tmp/cen/%s.blend'%nome)

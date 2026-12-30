SEG=48
import bpy, math, numpy as np
from scipy.interpolate import splprep, splev
from scipy import ndimage as ndi
from skimage.draw import polygon as skpoly
# perfis (raio, altura) com altura total ~1; ('a',...) = canto vivo repetido
def smooth(pts,n=14,neg=False):
    """Catmull-Rom centripeta; ponto repetido = quina"""
    out=[]
    P=[np.array(p,float) for p in pts]
    segs=[];cur=[P[0]]
    for a,b in zip(P,P[1:]):
        if np.allclose(a,b):
            if len(cur)>1: segs.append(cur)
            cur=[b]
        else: cur.append(b)
    if len(cur)>1: segs.append(cur)
    for s in segs:
        if len(s)==2: out+=[s[0]+(s[1]-s[0])*t for t in np.linspace(0,1,4)];continue
        s=[2*s[0]-s[1]]+s+[2*s[-1]-s[-2]]
        for i in range(1,len(s)-2):
            p0,p1,p2,p3=s[i-1:i+3]
            t0=0;t1=t0+max(1e-6,np.linalg.norm(p1-p0))**.5;t2=t1+max(1e-6,np.linalg.norm(p2-p1))**.5;t3=t2+max(1e-6,np.linalg.norm(p3-p2))**.5
            for t in np.linspace(t1,t2,n):
                A1=(t1-t)/(t1-t0)*p0+(t-t0)/(t1-t0)*p1;A2=(t2-t)/(t2-t1)*p1+(t-t1)/(t2-t1)*p2;A3=(t3-t)/(t3-t2)*p2+(t-t2)/(t3-t2)*p3
                B1=(t2-t)/(t2-t0)*A1+(t-t0)/(t2-t0)*A2;B2=(t3-t)/(t3-t1)*A2+(t-t1)/(t3-t1)*A3
                out.append((t2-t)/(t2-t1)*B1+(t-t1)/(t2-t1)*B2)
    r=[out[0]]
    for p in out[1:]:
        if np.linalg.norm(p-r[-1])>1e-5: r.append(p)
    return [(a if neg else max(0,a),b) for a,b in r]
def torus(r,z,h,b):  # anel arredondado: raio externo r, centro z, meia altura h
    return [(b,z-h),(b,z-h),(r-h*.35,z-h*.8),(r,z),(r-h*.35,z+h*.8),(b,z+h),(b,z+h)]
def base(R,k=1):
    return [(0,0),(0,0),(R*.97,0),(R*.97,0),(R,.012),(R,.055*k),(R*.965,.07*k),(R*.965,.07*k),
            (R*.93,.078*k),(R*.93,.078*k),(R*.955,.10*k),(R*.93,.135*k),(R*.80,.17*k),(R*.70,.185*k),(R*.70,.185*k),
            (R*.70,.20*k),(R*.70,.20*k)]
def mesh(name,v,f,smooth_=True):
    m=bpy.data.meshes.new(name);m.from_pydata(v,[],f);m.validate();m.update()
    o=bpy.data.objects.new(name,m);bpy.context.collection.objects.link(o)
    if smooth_:
        m.shade_smooth()
        try: m.set_sharp_from_angle(angle=math.radians(38))
        except Exception: pass
    return o
def lathe(name,prof,N=160,smooth_=True,rot=0):
    v=[];f=[];M=len(prof)
    for r,z in prof:
        for i in range(N):
            a=2*math.pi*i/N+rot;v.append((r*math.cos(a),r*math.sin(a),z))
    for j in range(M-1):
        for i in range(N):
            k=(i+1)%N;f.append((j*N+i,j*N+k,(j+1)*N+k,(j+1)*N+i))
    return mesh(name,v,f,smooth_)
def ball(r,p,seg=48,sm=True):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg,ring_count=seg//2,radius=r,location=p);o=bpy.context.object
    if sm: o.data.shade_smooth()
    return o
def box(sx,sy,sz,p,rot=(0,0,0),bev=.006):
    bpy.ops.mesh.primitive_cube_add(size=1,location=p,rotation=rot);o=bpy.context.object;o.scale=(sx,sy,sz)
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    if bev: b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=4
    return o
def cut(o,c,op='DIFFERENCE'):
    m=o.modifiers.new('c','BOOLEAN');m.operation=op;m.object=c;m.solver='EXACT'
    bpy.context.view_layer.objects.active=o;bpy.ops.object.modifier_apply(modifier=m.name);bpy.data.objects.remove(c)
    o.data.shade_smooth();o.data.set_sharp_from_angle(angle=math.radians(35))
# ---------- cavalo: relevo esculpido a partir do contorno ----------
SIL=[(.205,-.08),(.205,-.08),(-.200,-.08),(-.200,-.08),(-.200,.0),(-.196,.055),(-.150,.13),(-.085,.215),(-.055,.29),(-.075,.335),
 (-.130,.335),(-.185,.305),(-.225,.262),(-.262,.250),(-.300,.268),(-.326,.306),(-.318,.345),(-.283,.392),(-.240,.445),(-.205,.505),(-.172,.555),(-.140,.590),(-.122,.612),
 (-.118,.655),(-.092,.715),(-.092,.715),(-.052,.672),(-.020,.628),(.045,.612),(.125,.565),(.195,.490),(.246,.395),(.270,.290),(.266,.18),(.238,.08),(.208,.00),(.205,-.08)]
def curva(pts,n=24): return np.array(smooth(pts,n,True))
def linha(shape,pts,px,x0,y0,n=60):
    c=curva(pts,n);im=np.ones(shape,bool)
    for (x,y),(u,w) in zip(c,c[1:]):
        k=max(2,int(math.hypot(u-x,w-y)*px*2))
        for t in np.linspace(0,1,k):
            i=int(round((y+(w-y)*t-y0)*px));j=int(round((x+(u-x)*t-x0)*px))
            if 0<=i<shape[0] and 0<=j<shape[1]: im[i,j]=False
    return ndi.distance_transform_edt(im)/px
def cavalo(res=620,facet=False,liso=False):
    x0,x1,y0,y1=-.37,.34,-.10,.75;W=int((x1-x0)*res);H=int((y1-y0)*res)
    c=curva(SIL);m=np.zeros((H,W),bool);r,k=skpoly((c[:,1]-y0)*res,(c[:,0]-x0)*res,(H,W));m[r,k]=True
    X,Y=np.meshgrid(np.arange(W)/res+x0,np.arange(H)/res+y0)
    from scipy.spatial import cKDTree
    cf=curva(SIL,90);T=cKDTree(cf);d,ni=T.query(np.c_[X.ravel(),Y.ravel()]);d=np.where(m,d.reshape(H,W),0);ni=ni.reshape(H,W)
    X,Y=np.meshgrid(np.arange(W)/res+x0,np.arange(H)/res+y0)
    # corpo arredondado: raio limitado, mais fino no focinho
    R=.150
    t=np.clip(d/R,0,1);z=.150*np.sqrt(1-(1-t)**2)
    g=lambda cx,cy,sx,sy,a=0:np.exp(-((((X-cx)*math.cos(a)+(Y-cy)*math.sin(a))/sx)**2+((-(X-cx)*math.sin(a)+(Y-cy)*math.cos(a))/sy)**2))
    z=ndi.gaussian_filter(z,res*.007)
    ink=lambda pts,w,h:h*np.exp(-(linha((H,W),pts,res,x0,y0)/w)**2)
    # volumes: bochecha, focinho, arcada, pescoco
    z+=.055*g(-.085,.425,.085,.075,.5)+.022*g(-.275,.315,.045,.040)+.022*g(-.165,.535,.050,.022,.75)+.030*g(.09,.25,.12,.2)
    z-=.024*g(-.205,.395,.055,.020,.95)
    # sulco da bochecha/queixo
    z-=ink([(-.035,.520),(.012,.455),(.010,.385),(-.040,.335),(-.095,.330)],.011,.034)
    # boca, narina
    z-=ink([(-.318,.293),(-.270,.300),(-.222,.318)],.0065,.030)
    z-=.040*g(-.291,.338,.013,.009,.9);z+=.012*g(-.283,.352,.024,.012,.9)
    # olho
    z-=.040*g(-.146,.500,.036,.022,.5);z+=.050*g(-.146,.498,.0175,.0145,.5);z+=ink([(-.192,.488),(-.160,.530),(-.112,.530)],.0085,.022)
    # orelha
    z-=ink([(-.092,.690),(-.092,.650),(-.078,.620)],.009,.04)
    # crina: mechas largas em S com borda propria
    b=linha((H,W),[(-.060,.625),(.010,.560),(.070,.480),(.105,.390),(.122,.290),(.122,.17),(.098,.03)],res,x0,y0)
    cr=curva([(-.060,.625),(.010,.560),(.070,.480),(.105,.390),(.122,.290),(.122,.17),(.098,.03)])
    yy=Y[:,0];o=np.argsort(cr[:,1]);bx=np.interp(yy,cr[o,1],cr[o,0])[:,None]
    dentro=ndi.gaussian_filter(((X>bx)&(Y>.05)&(Y<.64)).astype(float),res*.004)
    z+=.022*dentro*np.clip(d/.03,0,1)
    z-=.030*np.exp(-(b/.008)**2)
    if liso: z=z
    # mechas
    for i,s in enumerate([] if liso else np.linspace(.04,.93,8)):
        i0=int(s*(len(cr)-1));p=cr[i0]
        n=np.array([.190,-.100-.06*s]);q=p+n*.5+np.array([.0,.022]);e=p+n
        z-=dentro*ink([tuple(p),tuple(q),tuple(e)],.0085,.030)
    z=np.where(m,np.maximum(z,.004),0)
    z=ndi.gaussian_filter(z,res*.0016)
    # malha frente e costas
    idx=-np.ones((H,W),int);I,J=np.nonzero(m);idx[I,J]=np.arange(len(I));n=len(I)
    vx=J/res+x0;vy=I/res+y0;vz=z[I,J]
    bo=(m&~ndi.binary_erosion(m,np.ones((3,3))))[I,J];pt=cf[ni[I,J]];vx=np.where(bo,pt[:,0],vx);vy=np.where(bo,pt[:,1],vy);vz=np.where(bo,0,vz)
    front=np.c_[vx,-vz,vy];back=np.c_[vx,vz,vy]
    q=m[:-1,:-1]&m[1:,:-1]&m[:-1,1:]&m[1:,1:];a,b2=np.nonzero(q)
    A=idx[a,b2];B=idx[a,b2+1];C=idx[a+1,b2+1];D=idx[a+1,b2]
    F=np.c_[A,B,C,D];G=np.c_[D,C,B,A]+n
    o_=mesh('cav',np.r_[front,back].tolist(),np.r_[F,G].tolist())
    w=o_.modifiers.new('w','WELD');w.merge_threshold=.0004
    return o_
# ---------- jogo classico ----------
def collar(z,r,b): return torus(r,z,.016,b)
H_={'K':.93,'Q':.86,'B':.78,'N':.80,'R':.68,'P':.62}
def peca(k,N=160,cav=None):
    """devolve [(objeto, 'corpo'|'metal')]"""
    O=[]
    if k=='P':
        R=.205;p=base(R,.95)+[(R*.62,.21),(.088,.27),(.066,.345),(.064,.385),(.064,.385)]+torus(.112,.402,.017,.07)+[(.07,.425),(.07,.425)]
        O.append((lathe('P',smooth(p),N),'corpo'));O.append((ball(.108,(0,0,.512),2*SEG),'corpo'))
    if k=='R':
        R=.235;p=base(R)+[(R*.68,.215),(.142,.29),(.128,.39),(.128,.455),(.128,.455)]+torus(.165,.474,.018,.13)+[(.135,.495),(.150,.520),(.178,.545),(.178,.545),(.182,.56),(.182,.655),(.176,.665),(.176,.665),(.128,.665),(.128,.665),(.128,.60),(.128,.60),(0,.595)]
        o=lathe('R',smooth(p),N);
        for i in range(3): cut(o,box(.6,.052,.12,(0,0,.675),(0,0,math.pi/6+math.pi/3*i+0),0))
        O.append((o,'corpo'))
    if k=='B':
        R=.215;p=base(R)+[(R*.64,.215),(.098,.30),(.074,.40),(.072,.455),(.072,.455)]+torus(.128,.474,.017,.08)+torus(.098,.508,.012,.07)+[(.074,.522),(.074,.522),(.104,.560),(.116,.612),(.098,.672),(.055,.727),(.022,.748),(.022,.748)]
        o=lathe('B',smooth(p),N);cut(o,box(.034,.5,.17,(.066,0,.672),(0,math.radians(33),0),0));O.append((o,'corpo'))
        O.append((ball(.036,(0,0,.768),SEG),'metal'))
    if k=='Q':
        R=.240;p=base(R)+[(R*.64,.215),(.108,.31),(.080,.43),(.076,.52),(.076,.52)]+torus(.142,.540,.018,.085)+torus(.108,.576,.013,.08)+[(.082,.592),(.082,.592),(.098,.635),(.130,.700),(.186,.785),(.186,.785),(.172,.792),(.172,.792),(.128,.735),(.128,.735),(.110,.775),(.05,.812),(0,.815)]
        o=lathe('Q',smooth(p),N)
        for i in range(8):
            a=2*math.pi*(i+.5)/8-math.pi/2
            bpy.ops.mesh.primitive_cylinder_add(vertices=40,radius=.044,depth=.13,location=(.185*math.cos(a),.185*math.sin(a),.795),rotation=(0,math.pi/2,a));cut(o,bpy.context.object)
        O.append((o,'corpo'));O.append((ball(.042,(0,0,.848),SEG),'metal'))
    if k=='K':
        R=.250;p=base(R)+[(R*.64,.215),(.116,.31),(.088,.43),(.084,.53),(.084,.53)]+torus(.150,.550,.018,.09)+torus(.116,.586,.013,.085)+[(.088,.602),(.088,.602),(.104,.66),(.128,.735),(.140,.765),(.140,.765),(.146,.772),(.140,.785),(.140,.785),(.105,.806),(.05,.823),(.028,.826),(.028,.826),(.03,.84),(0,.846)]
        O.append((lathe('K',smooth(p),N),'corpo'))
        a=box(.042,.036,.125,(0,0,.896),bev=0);cut(a,box(.126,.036,.042,(0,0,.902),bev=0),'UNION')
        b=a.modifiers.new('b','BEVEL');b.width=.006;b.segments=4;O.append((a,'metal'))
    if k=='N':
        R=.232;p=base(R)+[(R*.80,.205),(R*.80,.205),(R*.80,.222),(R*.74,.232),(R*.74,.232),(0,.232)]
        O.append((lathe('Nb',smooth(p),N),'corpo'));O[-1][0].scale=(1.06,1.06,1)
        c=cavalo();s=.89;c.scale=(s,s*1.0,s);c.location=(-.004,0,.212);O.append((c,'corpo'))
    for o,_ in O:
        o.data.materials.clear()
        e={'P':(1.17,1.09),'B':(1.15,1.05)}.get(k,(1.1,1))
        if k!='N': o.scale=(e[0],e[0],e[1]);o.location.z*=e[1]
    return O

def moderno(k,N=160):
    O=[];A=lambda p,m='corpo':O.append((lathe(k,smooth(p),N),m))
    R={'K':.25,'Q':.245,'B':.225,'N':.24,'R':.24,'P':.205}[k]
    A([(0,0),(0,0),(R*.97,0),(R*.97,0),(R,.012),(R,.062),(R*.97,.074),(R*.97,.074),(0,.074)],'metal')
    cone=lambda h,t:[(0,.074),(0,.074),(R*.93,.074),(R*.93,.074),(R*.93,.09),(R*.70,.17),(t*1.25,h*.55),(t,h),(t,h),(0,h)]
    if k=='P': A(cone(.36,.075));O.append((ball(.128,(0,0,.46),96),'corpo'))
    if k=='B':
        A(cone(.46,.075));q=[(0,.44),(.07,.445),(.125,.51),(.128,.58),(.085,.69),(.035,.765),(0,.79)]
        o=lathe('B',smooth(q),N);cut(o,box(.036,.6,.30,(.075,0,.70),(0,math.radians(30),0),0));O.append((o,'corpo'))
    if k=='R':
        A(cone(.46,.115));q=[(0,.46),(0,.46),(.165,.46),(.165,.46),(.175,.47),(.175,.655),(.167,.665),(.167,.665),(.115,.665),(.115,.665),(.115,.60),(.115,.60),(0,.60)]
        o=lathe('R',smooth(q),N)
        for i in range(2): cut(o,box(.6,.075,.13,(0,0,.675),(0,0,math.pi/2*i+math.pi/4*0),0))
        O.append((o,'corpo'))
    if k=='Q':
        A(cone(.56,.078));A([(0,.56),(0,.56),(.09,.56),(.09,.56),(.10,.572),(.200,.755),(.196,.77),(.196,.77),(.168,.77),(.168,.77),(.10,.70),(0,.69)])
        O.append((ball(.080,(0,0,.790),64),'metal'))
    if k=='K':
        A(cone(.60,.085));A([(0,.60),(0,.60),(.10,.60),(.10,.60),(.112,.612),(.150,.775),(.143,.79),(.143,.79),(0,.79)])
        a=box(.044,.04,.15,(0,0,.86),bev=0);cut(a,box(.135,.04,.044,(0,0,.872),bev=0),'UNION');b=a.modifiers.new('b','BEVEL');b.width=.008;b.segments=4;O.append((a,'metal'))
    if k=='N':
        A([(0,.074),(0,.074),(R*.93,.074),(R*.93,.074),(R*.93,.09),(R*.86,.13),(R*.80,.155),(R*.80,.155),(0,.155)])
        c=cavalo(liso=True);c.scale=(.93,.93,.93);c.location=(-.004,0,.165);O.append((c,'corpo'))
    for o,_ in O:o.data.materials.clear()
    return O
def lapidado(k):
    global SEG
    O=[];SEG=8
    for o,m in peca(k,8 if k!='N' else 8):
        if k=='N' and o.name.startswith('cav'):
            bpy.context.view_layer.objects.active=o
            for md in list(o.modifiers): bpy.ops.object.modifier_apply(modifier=md.name)
            d=o.modifiers.new('d','DECIMATE');d.ratio=.0007;bpy.ops.object.modifier_apply(modifier='d')
        o.data.shade_flat()
        O.append((o,m))
    return O

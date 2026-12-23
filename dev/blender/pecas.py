"""Peças Staunton modeladas por código (Blender bpy): torneadas, com cavalo esculpido por campo de altura."""
import bpy,math,numpy as np
from scipy import ndimage as ndi
from skimage.draw import polygon
def smooth(o,ang=40):
    for p in o.data.polygons:p.use_smooth=True
    m=o.modifiers.new('es','EDGE_SPLIT');m.split_angle=math.radians(ang);return o
def cr(P,n=8):
    """Catmull-Rom; ponto com 3º valor 1 é quina"""
    out=[]
    for i in range(len(P)-1):
        p1,p2=P[i],P[i+1];p0=P[i-1] if i and len(p1)<3 else p1;p3=P[i+2] if i+2<len(P) and len(p2)<3 else p2
        for k in range(n):
            t=k/n;a=[]
            for d in (0,1):
                a.append(.5*(2*p1[d]+(p2[d]-p0[d])*t+(2*p0[d]-5*p1[d]+4*p2[d]-p3[d])*t*t+(3*p1[d]-p0[d]-3*p2[d]+p3[d])*t**3))
            out.append((max(a[0],0),a[1]))
    out.append((P[-1][0],P[-1][1]));return out
def lathe(name,P,seg=96,n=8):
    pr=cr(P,n);v=[];f=[]
    for r,z in pr:
        for s in range(seg):
            a=2*math.pi*s/seg;v.append((r*math.cos(a),r*math.sin(a),z))
    for i in range(len(pr)-1):
        for s in range(seg):
            t=(s+1)%seg;f.append((i*seg+s,i*seg+t,(i+1)*seg+t,(i+1)*seg+s))
    f.append(tuple(range(seg))[::-1]);f.append(tuple((len(pr)-1)*seg+s for s in range(seg)))
    m=bpy.data.meshes.new(name);m.from_pydata(v,[],f);m.validate();o=bpy.data.objects.new(name,m);bpy.context.collection.objects.link(o);return o
def boole(o,c,op='DIFFERENCE'):
    m=o.modifiers.new('b','BOOLEAN');m.object=c;m.operation=op;m.solver='EXACT';bpy.context.view_layer.objects.active=o;o.select_set(True)
    bpy.ops.object.modifier_apply(modifier='b');bpy.data.objects.remove(c)
def cube(loc,dim,rot=(0,0,0)):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc,rotation=rot);o=bpy.context.object;o.scale=dim;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);return o
def base(R):
    """pé Staunton: disco, toro, garganta"""
    return [(0,0,1),(R*.96,0,1),(R,.03),(R,.13),(R*.97,.17,1),(R*.93,.18,1),(R*.95,.25),(R*.88,.33),(R*.76,.38,1),(R*.74,.40,1),(R*.72,.46),(R*.6,.56)]
def col(r,z,h=.07):
    return [(r*.8,z,1),(r,z+h*.35),(r,z+h*.65),(r*.8,z+h,1)]
def joined(L,name):
    bpy.ops.object.select_all(action='DESELECT')
    for o in L:o.select_set(True)
    bpy.context.view_layer.objects.active=L[0];bpy.ops.object.join();o=bpy.context.object;o.name=name;return o
def pawn():
    b=lathe('p',base(.40)+[(.17,.72),(.125,.92),(.13,1.0,1)]+col(.215,1.0,.075)+[(.12,1.09,1),(.20,1.15),(.235,1.28),(.20,1.41),(.11,1.49),(0,1.515)]);return smooth(b)
def rook():
    b=lathe('r',base(.45)+[(.25,.75),(.215,1.0),(.225,1.17,1)]+col(.29,1.17,.07)+[(.25,1.25,1),(.30,1.33,1),(.315,1.36),(.315,1.60),(.305,1.62,1),(.225,1.62,1),(.22,1.50,1),(0,1.50,1)])
    for i in range(3):boole(b,cube((0,0,1.60),(.115,1,.16),(0,0,math.pi*i/3+.26)))
    return smooth(b,30)
def bishop():
    b=lathe('b',base(.43)+[(.19,.78),(.135,1.08),(.14,1.24,1)]+col(.25,1.24,.06)+col(.19,1.31,.05)+[(.12,1.37,1),(.185,1.46),(.21,1.58),(.17,1.75),(.085,1.90),(.05,1.94,1),(.05,1.945,1),(.075,1.985),(.05,2.03),(0,2.045)])
    boole(b,cube((.14,0,1.80),(.32,.6,.034),(0,math.radians(-52),0)));return smooth(b,35)
def queen():
    b=lathe('q',base(.47)+[(.22,.85),(.155,1.25),(.155,1.48,1)]+col(.28,1.48,.06)+col(.215,1.55,.05)+[(.145,1.61,1),(.165,1.75),(.235,1.98),(.265,2.06,1),(.24,2.06,1),(.19,1.99,1),(.12,2.04),(.05,2.08,1),(.05,2.085,1),(.07,2.12),(.05,2.165),(0,2.18)])
    for i in range(9):
        a=2*math.pi*i/9;bpy.ops.mesh.primitive_cylinder_add(radius=.058,depth=.3,vertices=32,location=(.27*math.cos(a),.27*math.sin(a),2.085),rotation=(0,math.pi/2,a));boole(b,bpy.context.object)
    return smooth(b,35)
def king():
    b=lathe('k',base(.49)+[(.235,.9),(.17,1.33),(.17,1.60,1)]+col(.30,1.60,.065)+col(.23,1.675,.05)+[(.155,1.74,1),(.175,1.88),(.25,2.12),(.255,2.16,1),(.235,2.18,1),(.14,2.235),(.055,2.26,1),(.05,2.28,1)])
    P=[(-.028,0),(.028,0),(.026,.09),(.10,.075),(.10,.155),(.026,.14),(.045,.235),(-.045,.235),(-.026,.14),(-.10,.155),(-.10,.075),(-.026,.09)]
    v=[(x,y,z+2.26) for y in(-.028,.028) for x,z in P];n=12;f=[tuple(range(n)),tuple(range(n,2*n))[::-1]]+[(i,i+n,(i+1)%n+n,(i+1)%n) for i in range(n)]
    m=bpy.data.meshes.new('c');m.from_pydata(v,[],f);c=bpy.data.objects.new('c',m);bpy.context.collection.objects.link(c)
    bv=c.modifiers.new('v','BEVEL');bv.width=.008;bv.segments=3
    smooth(b);smooth(c,50);c.parent=b;return b
# --- cavalo
HX,HY=(-.62,.62),(0,1.62);RES=420
def spl(P,n=10):
    P=[np.array(p[:2],float) for p in P];N=len(P);o=[]
    for i in range(N):
        p0,p1,p2,p3=P[i-1],P[i],P[(i+1)%N],P[(i+2)%N]
        for k in range(n):
            t=k/n;o.append(.5*(2*p1+(p2-p0)*t+(2*p0-5*p1+4*p2-p3)*t*t+(3*p1-p0-3*p2+p3)*t**3))
    return np.array(o)
# perfil olhando para a esquerda (x<0 = focinho)
KN=[(-.27,0),(-.25,.12),(-.17,.30),(-.105,.47),(-.12,.60),(-.20,.66),(-.30,.655),(-.375,.61),(-.44,.565),(-.505,.575),(-.55,.63),(-.545,.71),(-.49,.80),(-.42,.92),(-.355,1.05),(-.285,1.15),(-.225,1.21),(-.20,1.30),(-.155,1.41),(-.115,1.33),(-.075,1.245),(.03,1.22),(.15,1.13),(.255,.97),(.31,.77),(.325,.55),(.315,.32),(.30,.12),(.30,0)]
def seg(X,Y,pts):
    """distância à polilinha"""
    d=np.full(X.shape,9.)
    for (ax,ay),(bx,by) in zip(pts[:-1],pts[1:]):
        dx,dy=bx-ax,by-ay;t=np.clip(((X-ax)*dx+(Y-ay)*dy)/(dx*dx+dy*dy),0,1);d=np.minimum(d,np.hypot(X-ax-t*dx,Y-ay-t*dy))
    return d
def knight():
    w=int((HX[1]-HX[0])*RES);h=int((HY[1]-HY[0])*RES);S=spl(KN)
    img=np.zeros((h,w));rr,cc=polygon((S[:,1]-HY[0])*RES,(S[:,0]-HX[0])*RES,img.shape);img[rr,cc]=1
    # corte da boca
    X,Y=np.meshgrid(np.linspace(*HX,w),np.linspace(*HY,h))
    D=ndi.distance_transform_edt(img)/RES;D=ndi.gaussian_filter(D,1.2)
    # espessura: pescoço grosso embaixo, focinho mais fino
    T=.27-.075*np.clip((Y-.05)/1.1,0,1);sn=np.clip((-.18-X)/.3,0,1);T=T*(1-.36*sn);ear=np.clip((Y-1.20)/.12,0,1);T=T*(1-.45*ear)
    R=.17-.05*sn;q=np.clip(D/R,0,1);H=T*np.sqrt(np.clip(1-(1-q)**2.2,0,1))
    g=lambda d,s:np.exp(-(d/s)**2)
    # mandíbula e bochecha
    ck=np.hypot((X+.135),(Y-.80)*1.0);H+=.030*g(np.maximum(ck-.11,0),.05)*(q>0)
    H-=.026*g(seg(X,Y,[(-.10,.60),(-.02,.68),(.015,.80),(.0,.93),(-.045,1.05)]),.017)
    # crina: mechas
    for i,t in enumerate(np.linspace(0,1,9)):
        a=np.array([.0+.16*t,1.16-.62*t]);b=np.array([.10+.20*t,1.21-.70*t]);m=(a+b)/2+np.array([.03,.045])
        H-=.022*g(seg(X,Y,[tuple(a),tuple(m),tuple(b+np.array([.04,-.03]))]),.011)
    H-=.024*g(seg(X,Y,[(-.055,1.18),(.02,1.10),(.10,.95),(.15,.76),(.165,.52),(.16,.36)]),.014)
    # olho, narina, boca, orelha
    e=np.hypot((X+.225)*1.0,(Y-1.005)*1.35);H-=.040*g(e,.052);H+=.040*g(e,.026)
    H+=.022*g(seg(X,Y,[(-.31,1.03),(-.24,1.075),(-.165,1.05)]),.018)
    H-=.030*g(np.hypot(X+.49,(Y-.70)*1.2),.022);H-=.030*g(seg(X,Y,[(-.56,.622),(-.47,.645),(-.385,.70)]),.010)
    H-=.030*g(seg(X,Y,[(-.165,1.24),(-.152,1.35)]),.016)
    H+=.012*g(seg(X,Y,[(-.33,.94),(-.44,.78)]),.03)
    H=np.where(img>0,np.maximum(H,0),0);H=ndi.gaussian_filter(H,1.0)
    st=2;ys=np.arange(0,h,st);xs=np.arange(0,w,st);idx=-np.ones((len(ys),len(xs),2),int);v=[];f=[];M=(D[::st,::st]>.002)&(img[::st,::st]>0)
    # borda exata: fecha com espessura mínima
    for i,y in enumerate(ys):
        for j,x in enumerate(xs):
            if M[i,j]:
                z=float(H[y,x])
                for s in(0,1):idx[i,j,s]=len(v);v.append((X[y,x],(-z if s==0 else z),Y[y,x]))
    for i in range(len(ys)-1):
        for j in range(len(xs)-1):
            c=[(i,j),(i,j+1),(i+1,j+1),(i+1,j)];k=[M[a] for a in c]
            if all(k):
                f.append(tuple(idx[a[0],a[1],0] for a in c));f.append(tuple(idx[a[0],a[1],1] for a in c)[::-1])
    E={}
    for q4 in f[::2]:
        for a,b in zip(q4,q4[1:]+q4[:1]):
            if (b,a) in E:del E[(b,a)]
            else:E[(a,b)]=1
    for a,b in E:f.append((b,a,a+1,b+1))
    m=bpy.data.meshes.new('n');m.from_pydata(v,[],f);m.validate();o=bpy.data.objects.new('n',m);bpy.context.collection.objects.link(o)
    for p in m.polygons:p.use_smooth=True
    s=o.modifiers.new('s','SMOOTH');s.factor=.5;s.iterations=3
    o.location=(0,0,.42);b=lathe('nb',base(.45)[:-2]+[(.33,.44),(.31,.47,1),(0,.47,1)]);smooth(b);o.parent=b;return b
MK=dict(p=pawn,r=rook,b=bishop,q=queen,k=king,n=knight)

import sys;from kit import *
W=sys.argv[1]
def lights():
    area((-16,-6,22),(0,0,0),5200,7,(1,.93,.84));area((14,16,14),(0,0,1),3600,9,(.74,.86,1))
CD=Vector((1,-1,0)).normalized()*math.cos(math.radians(30))+Vector((0,0,math.sin(math.radians(30))))
if W=='bg':
    clean();mats();lights();board()
    fl=box(300,300,.1,(0,0,-.95));fl.data.materials.append(M['felt'])
    c=cam(CD*90,(0,0,0),ortho=64);c.data.shift_y=2.2/64;c.data.clip_end=400
    render('/tmp/b3/bg.png',1920,786,64)
elif W=='sp':
    for k in 'PRNBQK':
        for col in 'wb':
            sc=clean();TPL.clear();mats();lights()
            p=box(40,40,.1,(0,0,-.05));p.is_shadow_catcher=True;p.data.materials.append(M['felt'])
            put(k,col,0,0,(math.radians(-118) if col=='w' else math.radians(62)) if k=='N' else math.radians(35))
            c=cam(CD*60,(0,0,0),ortho=6.6);c.data.shift_y=(47-33)/66;c.data.shift_x=(26-22)/66 # quadro 52x66 css, base em (22,47)
            render(f'/tmp/b3/s_{col}{k}.png',208,264,72)
else:
    clean();mats();fl=box(120,120,.1,(0,0,-.05));fl.data.materials.append(M['felt'])
    key=(1,.92,.82);rim=(.72,.85,1)
    if W=='fr':
        put('N','w',-1.75,0,math.pi-.35);put('N','b',1.75,.1,.35)
        area((-7,-9,10),(0,0,1.4),900,4,key);area((7,8,6),(0,0,2),1100,5,rim);area((3,-9,3),(1.5,0,1.5),160,3)
        cam((0,-20,6),(0,0,1.75),90).data.shift_y=.13;render('/tmp/b3/c_fr.png',528,436,72)
    if W=='link':
        ph=box(2.9,5.6,.26,(-.1,.3,.13),(0,0,math.radians(-32)),.12);ph.data.materials.append(flat('ph',(.02,.022,.027),.25,.6))
        R=math.radians(-32);g1=flat('g1',(.62,.70,.48),.4,0,1.1);g2=flat('g2',(.12,.25,.07),.4,0,1.1);sc=flat('sc',(.03,.035,.045),.3,0,.6);ok=flat('ok',(.05,.45,.16),.4,0,1.2);gr=flat('gr',(.16,.18,.21),.4,0,1)
        def on(x,y,w,h,m,z=.268,b=0):
            o=box(w,h,.012,(-.1+x*math.cos(R)-y*math.sin(R),.3+x*math.sin(R)+y*math.cos(R),z),(0,0,R),0);o.data.materials.append(m)
        on(0,0,2.6,5.3,sc,.262);u=.29
        for i in range(8):
            for j in range(8):on((i-3.5)*u,(j-3.5)*u-.2,u,u,g1 if (i+j)%2 else g2,.27)
        on(-.45,1.95,1.4,.42,gr,.27);on(.45,-2.1,1.4,.42,ok,.27)
        put('K','w',1.95,-.9,.4);put('P','b',-2.1,1.7)
        area((-7,-8,10),(0,0,1),900,4,key);area((8,8,6),(0,0,1.5),1000,5,rim)
        cam((1.2,-17,10.5),(.35,.1,1.25),50).data.shift_y=.15;render('/tmp/b3/c_link.png',528,436,72)
    if W=='960':
        for i in range(9):
            for j in range(3):
                o=box(S*.998,S*.998,.3,((i-4)*S,(j)*S,-.1),bev=.012);o.data.materials.append(M['l' if (i+j)%2 else 'd'])
        for i,k in enumerate('RBNQKNBR'):
            put(k,'w',(i-3.5-.5)*S,0,math.pi-.5 if k=='N' else .3,.05);put('P','w',(i-4)*S,S,0,.05)
        area((-9,-9,12),(0,0,1),1700,4,key);area((9,10,7),(0,0,2),1700,6,rim)
        cam((-11.5,-15,7.6),(-1.2,.7,1.75),52,dof=(17.5,1.1)).data.shift_y=.17;render('/tmp/b3/c_960.png',528,436,72)
    if W=='tor':
        cup=lathe([[(0,0),(1.15,0)],[(1.15,0),(1.15,.55)],[(1.15,.55),(1.0,.62)],[(1.0,.62),(0,.62)]]);cup.data.materials.append(M['b'])
        g=lathe([[(0,.62),(.8,.62)],[(.8,.62),(.8,.74)],[(.8,.74),(.45,.9),(.2,1.2),(.17,1.5)],[(.17,1.5),(.32,1.58),(.17,1.66)],[(.17,1.66),(.55,1.95),(.98,2.5),(1.12,3.2),(1.12,3.75)],[(1.12,3.75),(1.2,3.79),(1.18,3.86),(1.08,3.86)],[(1.08,3.86),(1.04,3.2),(.9,2.55),(.4,2.1),(0,2.0)]]);g.data.materials.append(M['gold'])
        for sx in (-1,1):
            cu=bpy.data.curves.new('h','CURVE');cu.dimensions='3D';sp=cu.splines.new('BEZIER');P=[(1.08,3.55),(1.62,3.62),(1.68,3.0),(1.25,2.5),(.86,2.38)];sp.bezier_points.add(len(P)-1)
            for bp,(x,z) in zip(sp.bezier_points,P):bp.co=(sx*x,0,z);bp.handle_left_type=bp.handle_right_type='AUTO'
            cu.bevel_depth=.085;cu.bevel_resolution=6;o=bpy.data.objects.new('h',cu);bpy.context.collection.objects.link(o);cu.materials.append(M['gold'])
        put('N','b',-2.75,.9,math.pi-.5);put('Q','w',3.0,1.4)
        area((-7,-8,9),(0,0,2),900,5,key);area((8,7,6),(0,0,2),1300,5,rim);area((0,-10,1.5),(0,0,2.5),160,6,key)
        cam((0,-19,5.4),(0,0,2.45),66,dof=(19.4,1.6)).data.shift_y=.13;render('/tmp/b3/c_tor.png',528,436,72)
    if W=='arena':
        for i in range(12):
            for j in range(6):
                o=box(S*.998,S*.998,.3,((i-6)*S,(j-1)*S,-.1),bev=.012);o.data.materials.append(M['l' if (i+j)%2 else 'd'])
        def disc(x,y,z,c):
            o=lathe([[(0,0),(.98,0)],[(.98,0),(1.03,.05),(1.03,.33),(.98,.38)],[(.98,.38),(.8,.38)],[(.8,.38),(.76,.33),(.72,.38)],[(.72,.38),(.5,.38)],[(.5,.38),(.46,.33),(.42,.38)],[(.42,.38),(0,.38)]]);o.location=(x*S,y*S,.05+z*.39);o.data.materials.append(M[c])
        for x,y,z,c in [(1,0,0,'w'),(1,0,1,'w'),(3,0,0,'w'),(0,1,0,'w'),(2,1,0,'b'),(4,1,0,'b'),(4,1,1,'b'),(3,2,0,'b'),(5,0,0,'w'),(1,2,0,'b'),(5,2,0,'b'),(-1,0,0,'w'),(-1,2,0,'b')]:disc(x,y,z,c)
        area((-6,-10,11),(4,1,0),1500,4,key);area((16,12,7),(4,1,0),1900,6,rim)
        cam((5,-16,9.4),(1.7,1.9,.2),64,dof=(20,1.4));render('/tmp/b3/c_arena.png',1056,344,72)

# rend.py cena.blend saida.exr largura amostras [prefixos escondidos da câmera (a sombra fica)]
import bpy,sys,time
bpy.ops.wm.open_mainfile(filepath=sys.argv[1]);S=bpy.context.scene;R=S.render;R.resolution_x=int(sys.argv[3]);R.resolution_y=round(R.resolution_x/(float(sys.argv[6]) if len(sys.argv)>6 else 3.6));S.cycles.samples=int(sys.argv[4]);R.filepath=sys.argv[2]
for o in bpy.data.objects:
    if len(sys.argv)>5 and sys.argv[5] and o.name.startswith(tuple(sys.argv[5].split(','))):o.visible_camera=False
t=time.time();bpy.ops.render.render(write_still=True);print('render',round(time.time()-t))

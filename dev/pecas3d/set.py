import sys;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
import bpy,geo,rend,mats,os
nome,res,am=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);os.makedirs('/tmp/pecas3d/out',exist_ok=True)
import math
g,c,e=mats.SETS[nome]
for lado,fm in(('w',c),('b',e)):
  for k in (sys.argv[4] if len(sys.argv)>4 else 'KQRBNP'):
    s=rend.cena(res,am);a,b=fm();O=getattr(geo,g)(k)
    for o,p in O:
        M=o.data.materials;M.append(b if p=='metal' and b else a)
        if g=='peca' and b and p=='corpo' and o.type=='MESH' and not o.name.startswith('cav'):   # aneis em metal
            M.append(b)
            faixa={'P':[(.385,.419)],'R':[(.456,.492)],'B':[(.457,.491)],'Q':[(.522,.558)],'K':[(.532,.568)],'N':[(.200,.230)]}[k]
            ro={'P':.085,'R':.13,'B':.09,'Q':.1,'K':.1,'N':.19}[k]
            for f in o.data.polygons:
                z=f.center.z
                if len(o.data.polygons)>400 and any(u<=z<=v for u,v in faixa) and math.hypot(f.center.x,f.center.y)<.3: f.material_index=1
    s.cycles.max_bounces=10;s.render.threads_mode='FIXED';s.render.threads=2
    s.render.filepath=f'/tmp/pecas3d/out/{nome}_{lado}{k}.png';bpy.ops.render.render(write_still=True)

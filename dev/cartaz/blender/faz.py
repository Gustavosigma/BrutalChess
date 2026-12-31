# Refaz as cenas do cartaz: python faz.py [cena...]  (Python com bpy, numpy, scipy, pillow, opencv e OpenEXR)
# Depois, copiar as posições impressas para a tabela CZ de dev/index.full.html e rodar dev/split.py.
import subprocess as sp,sys,os,json
A=os.path.dirname(os.path.abspath(__file__));T='/tmp/cen/';os.makedirs(T,exist_ok=True)
FN=[[[[.79,.12],[.87,.31],[.90,.80],[.86,1.0],[.52,1.0],[.52,.56]],[.83,.22],1.25,[.30,.19,.07]]]
FR=[[[[a-.03,.04],[a+.03,.04],[b+.1,.92],[b-.11,.92]],[a,0],1.5,c] for a,b,c in((.583,.62,[.15,.15,.2]),(.704,.725,[.18,.17,.15]),(.825,.82,[.15,.15,.2]))]
# cena: ({variante: objetos escondidos da câmera}, variante de fundo, camadas, fachos)
C={'noite':({'a':'','b':'GATO_,wQ'},'b',['gato=901','dama=902'],FN),
'forja':({'a':'FB_','b':'FA_,FB_,MA_,CO_','c':'FA_'},'b',['fogo1=901','fogo2=902:c','coroa=904','martelo=903'],[]),
'jardim':({'a':'','b':'P1_,P2_,P3_,RG_'},'b',['p3=903','p2=902','p1=901','regador=904'],[]),
'ringue':({'a':'','b':'RE_,LE_,LD_','c':'LE_,LD_'},'b',['rei=901:c','luvaE=902','luvaD=903'],FR),
'escada':({'a':'','b':'PE_'},'b',['peao=901'],[]),
'sombra':({'a':'','b':'PE_,SO_,CH_'},'b',['vulto=902:a:2.2','vela=903','peao=901'],[])}
def r(*a):
    o=sp.run([sys.executable,*a],cwd=A,capture_output=True,text=True)
    if o.returncode or 'Error' in o.stderr+o.stdout:sys.exit(o.stdout[-1500:]+o.stderr[-1500:])
    return [l for l in o.stdout.splitlines() if l[:3] in('PT ','POS')]
for k in[x for x in sys.argv[1:] if x in C] or([] if sys.argv[1:] else C):
    V,b,L,F=C[k];print(k,*r(k+'.py'),sep='\n',flush=True)
    for v,e in V.items():r('rend.py',T+k+'.blend',T+f'{k}_{v}.exr','1584','40',e);r('acab.py',T+f'{k}_{v}.exr',T+f'{k}_{v}.png',json.dumps(F))
    print(*r('camadas.py',k,b,*L),sep='\n',flush=True)
# cartões de modo da Início
if not sys.argv[1:] or 'minis' in sys.argv:
    from PIL import Image
    r('minis.py')
    for k in('bots','online','amigo'):r('rend.py',T+k+'.blend',T+k+'.exr','720','40','','1.333');r('acab.py',T+k+'.exr',T+k+'.png');Image.open(T+k+'.png').save(A.rsplit('/dev/',1)[0]+f'/cartaz/m-{k}.webp',quality=84,method=6)

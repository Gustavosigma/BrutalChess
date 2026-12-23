"""Corta as gravações da Lumi (ElevenLabs) em frases e gera voice/lumi-nova.
Uso: python3 exportar.py PASTA   (PASTA tem bN.mp3 e bN.json com [início, fim] de cada frase do lote N de frases.json)"""
import json,os,re,subprocess,sys
from concurrent.futures import ThreadPoolExecutor
AQUI=os.path.dirname(os.path.abspath(__file__));OUT=os.path.join(AQUI,'..','..','voice','lumi-nova');SRC=sys.argv[1]
os.makedirs(OUT,exist_ok=True);LOTES=json.load(open(AQUI+'/frases.json'))
def chave(t):  # igual ao vkey() do app
  h=0
  for c in re.sub(r'[^a-z0-9à-ú]+',' ',t.lower()).strip():h=(h*31+ord(c))&0xffffffff
  h=abs(h-(1<<32) if h>>31 else h);s=''
  while h:h,r=divmod(h,36);s='0123456789abcdefghijklmnopqrstuvwxyz'[r]+s
  return s or '0'
def volume(f):
  r=subprocess.run(['ffmpeg','-hide_banner','-i',f,'-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr
  return -18-float(re.findall(r'I:\s+(-?[\d.]+) LUFS',r)[-1])
def corta(a):
  f,g,i,f2,k=a;ini=max(0,i-.04);d=f2-ini+.06
  subprocess.run(['ffmpeg','-v','error','-y','-ss',f'{ini:.3f}','-t',f'{d:.3f}','-i',f,'-af',f'volume={g:.1f}dB,alimiter=limit=0.89:level=false,afade=t=in:d=0.02,afade=t=out:st={d-.04:.3f}:d=0.04','-ac','1','-ar','44100','-c:a','libmp3lame','-b:a','64k','-map_metadata','-1',f'{OUT}/{k}.mp3'],check=True)
T=[];K=set()
for n,L in enumerate(LOTES):
  f=f'{SRC}/b{n}.mp3'
  if not os.path.exists(f):continue
  g=volume(f)
  for (i,f2),x in zip(json.load(open(f'{SRC}/b{n}.json')),L):k=chave(x[1]);T.append((f,g,i,f2,k));K.add(k)
with ThreadPoolExecutor(4) as p:list(p.map(corta,T))
json.dump({'k':sorted(K),'l':['rook','bishop','queen','king','knight','pawn','capture','mate','castle','m_corredor','m_pastor']},open(OUT+'/index.json','w'),separators=(',',':'))
print(len(K),'frases')

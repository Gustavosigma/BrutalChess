import json,wave,io,os,subprocess,re,time,sys
import numpy as np
from kokoro_onnx import Kokoro
SP=os.path.dirname(os.path.abspath(__file__));OUT=os.path.join(SP,'..','voice');os.makedirs(OUT,exist_ok=True)
lines=json.load(open(SP+'/vlines.json'))
KK=Kokoro(os.path.join(SP,'models','kokoro.onnx'),os.path.join(SP,'models','voices.npz'))
SR=24000;GAP=int(SR*.4)
cache=SP+'/vcache';os.makedirs(cache,exist_ok=True)
def synth(t,who='f'):
  fn=f'{cache}/{who}{abs(hash(t))%10**12}.npy'
  if os.path.exists(fn):return np.load(fn)
  f,_=KK.create(t,voice='pm_alex' if who=='f' else 'old_prof',speed=0.92 if who=='f' else 0.86,lang='pt-br');a=(np.clip(f,-1,1)*32767).astype(np.int16)
  # trim silence
  nz=np.where(np.abs(a)>300)[0]
  if len(nz):a=a[max(0,nz[0]-int(SR*.03)):nz[-1]+int(SR*.08)]
  np.save(fn,a);return a
idx={};groups=[];cur=[];dur=0
t0=time.time()
for i,L in enumerate(lines):
  k,t=L[0],L[1];who=L[2] if len(L)>2 else 'f'
  txt=re.sub(r'\s+([.,!?:;])',r'\1',t).strip()
  a=synth(txt,who)
  if not groups or groups[-1][0]!=who or groups[-1][2]>330:groups.append([who,[],0])
  groups[-1][1].append((k,a));groups[-1][2]+=len(a)/SR
  if i%100==0:print(i,round(time.time()-t0,1),flush=True)
BASE='highpass=f=60,equalizer=f=140:t=q:w=1.2:g=3,equalizer=f=5500:t=q:w=2:g=-3,acompressor=threshold=-20dB:ratio=1.8:attack=15:release=200,volume=1.35'
FIL={'f':'rubberband=pitch=0.88,'+BASE,'p':'rubberband=pitch=0.95,'+BASE}
for gi,(who,g,_) in enumerate(groups):
  parts=[];pos=0
  for k,a in g:
    parts.append(np.zeros(GAP,np.int16));pos+=GAP
    idx[k]=[f'v{gi}',round(pos/SR,3),round(len(a)/SR+.12,3)]
    parts.append(a);pos+=len(a)
  parts.append(np.zeros(GAP,np.int16))
  raw=np.concatenate(parts)
  wp=f'{SP}/vg{gi}.wav'
  with wave.open(wp,'wb') as w:w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes(raw.tobytes())
  subprocess.run(['ffmpeg','-nostdin','-loglevel','error','-y','-i',wp,'-af',FIL[who],'-ac','1','-ar',str(SR),'-c:a','libmp3lame','-b:a','48k',f'{OUT}/v{gi}.mp3'],check=True)
  print('group',gi,who,len(g),round(len(raw)/SR),'s',flush=True)
json.dump(idx,open(f'{OUT}/index.json','w'),separators=(',',':'))
print('done',len(idx))

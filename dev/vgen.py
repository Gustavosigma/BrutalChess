import json,wave,io,os,subprocess,re,time,sys
import numpy as np
from piper import PiperVoice,SynthesisConfig
SP=os.path.dirname(os.path.abspath(__file__));OUT=os.path.join(SP,'..','voice');os.makedirs(OUT,exist_ok=True)
lines=json.load(open(SP+'/vlines.json'))
voice=PiperVoice.load(os.path.join(SP,'models','pt_BR-cadu-medium.onnx'))
cfg=SynthesisConfig(length_scale=1.06,noise_scale=0.55,noise_w_scale=0.75)
SR=voice.config.sample_rate;GAP=int(SR*.4)
cache=SP+'/vcache';os.makedirs(cache,exist_ok=True)
def synth(t):
  fn=f'{cache}/{abs(hash(t))%10**12}.npy'
  if os.path.exists(fn):return np.load(fn)
  b=io.BytesIO()
  with wave.open(b,'wb') as w:voice.synthesize_wav(t,w,syn_config=cfg)
  b.seek(0);w=wave.open(b);a=np.frombuffer(w.readframes(w.getnframes()),dtype=np.int16)
  # trim silence
  nz=np.where(np.abs(a)>300)[0]
  if len(nz):a=a[max(0,nz[0]-int(SR*.03)):nz[-1]+int(SR*.08)]
  np.save(fn,a);return a
idx={};groups=[];cur=[];dur=0
t0=time.time()
for i,(k,t) in enumerate(lines):
  txt=re.sub(r'\s+([.,!?:;])',r'\1',t).strip()
  a=synth(txt);cur.append((k,a));dur+=len(a)/SR
  if dur>330:groups.append(cur);cur=[];dur=0
  if i%50==0:print(i,round(time.time()-t0,1),flush=True)
if cur:groups.append(cur)
FILT='asetrate=%d,aresample=%d,atempo=%.5f,equalizer=f=130:t=q:w=1:g=3.5,equalizer=f=3800:t=q:w=1.4:g=-3.5,lowpass=f=8000,acompressor=threshold=-20dB:ratio=2.2:attack=8:release=120,aecho=0.85:0.6:35:0.10,volume=1.6'%(int(SR*.94),SR,1/.94)
for gi,g in enumerate(groups):
  parts=[];pos=0
  for k,a in g:
    parts.append(np.zeros(GAP,np.int16));pos+=GAP
    idx[k]=[f'v{gi}',round(pos/SR,3),round(len(a)/SR+.12,3)]
    parts.append(a);pos+=len(a)
  parts.append(np.zeros(GAP,np.int16))
  raw=np.concatenate(parts)
  wp=f'{SP}/vg{gi}.wav'
  with wave.open(wp,'wb') as w:w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes(raw.tobytes())
  subprocess.run(['ffmpeg','-nostdin','-loglevel','error','-y','-i',wp,'-af',FILT,'-ac','1','-ar',str(SR),'-c:a','libmp3lame','-b:a','40k',f'{OUT}/v{gi}.mp3'],check=True)
  print('group',gi,len(g),round(len(raw)/SR),'s',os.path.getsize(f'{OUT}/v{gi}.mp3')//1024,'KB')
json.dump(idx,open(f'{OUT}/index.json','w'),separators=(',',':'))
print('done',len(idx))

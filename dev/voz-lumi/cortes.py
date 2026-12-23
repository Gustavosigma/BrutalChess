import json,sys,subprocess,re
import numpy as np
# uso: python3 cortes.py N PASTA
import os
n=int(sys.argv[1]);PASTA=sys.argv[2];f=f'{PASTA}/b{n}.mp3';B=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'frases.json')))[n];SR=44100
raw=subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','s16le','-'],capture_output=True).stdout
x=np.frombuffer(raw,np.int16).astype(np.float32)/32768
h=441;m=len(x)//h;e=np.sqrt((x[:m*h].reshape(m,h)**2).mean(1));db=20*np.log10(e+1e-6)
thr=np.percentile(db,90)-32
q=db<thr;S=[];i=0
while i<m:
  if q[i]:
    j=i
    while j<m and q[j]:j+=1
    if j-i>=6:S.append((i/100,j/100))
    i=j
  else:i+=1
if S and S[0][0]<.05:st=S.pop(0)[1]
else:st=0
end=S.pop()[0] if S and S[-1][1]>m/100-.05 else m/100
# tamanho falado: letras + pausas de pontuação interna
def w(t):
  t=re.sub(r'\d','xxxx',t);return len(re.sub(r'[^\wà-ú ]','',t))+4*len(re.findall(r'[,:]',t))+3
W=[w(b[2]) for b in B];N=len(B)
pos=[(s,t) for s,t in S]
def run(rate):
  # custo: log-razão da duração, menos bônus da pausa
  C=[(st,st)]+pos+[(end,end)];K=len(C);INF=1e9
  D=np.full((N+1,K),INF);P=np.zeros((N+1,K),int);D[0,0]=0
  for a in range(1,N+1):
    for k in range(a,K):
      if a==N and k!=K-1:continue
      if a<N and k==K-1:continue
      for l in range(max(0,k-14),k):
        if D[a-1,l]>=INF:continue
        d=C[k][0]-C[l][1]
        if d<=.15:continue
        c=D[a-1,l]+6*np.log(d/(W[a-1]*rate))**2-(0 if a==N else 5*min(C[k][1]-C[k][0],.6))
        if c<D[a,k]:D[a,k]=c;P[a,k]=l
  k=K-1;cut=[k]
  for a in range(N,0,-1):k=P[a,k];cut.append(k)
  cut=cut[::-1];return D[N,K-1],[(C[cut[a]][1],C[cut[a+1]][0]) for a in range(N)]
rate=(end-st)/sum(W)
for _ in range(4):
  c,seg=run(rate);rate=float(np.median([(b-a)/w_ for (a,b),w_ in zip(seg,W)]))
json.dump(seg,open(f'{PASTA}/b{n}.json','w'))
gaps=[seg[i+1][0]-seg[i][1] for i in range(N-1)];used={round(s[1],2) for s in seg[:-1]}
rest=sorted([(round(t-s,2),round(s,2)) for s,t in S if round(s,2) not in used],reverse=True)[:6]
print('custo',round(c,1),'taxa',round(rate,3),'menor pausa usada',round(min(gaps),2),'maiores pausas internas',rest)
for (a,b),b_,w_ in zip(seg,B,W):
  z=(b-a)/(w_*rate);print(f'{a:6.2f}-{b:6.2f} {z:4.2f}{"  <<<" if not .7<z<1.4 else ""} {b_[2]}')

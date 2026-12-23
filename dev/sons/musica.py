#!/usr/bin/env python3
"""Ambientes musicais para relaxar em sounds/ambiente/*.mp3, compostos e sintetizados aqui (sem gravação de terceiros).
Uso: python3 dev/sons/musica.py   (precisa de ffmpeg e numpy)
Laço de 64 s, mono: tudo é somado e reverberado em círculo, então não existe emenda. A harmonia se repete a cada 32 s, e o app toca o laço em dois pontos separados por 32 s, um para cada lado."""
import os,subprocess
import numpy as np
SR=44100;L=64;N=L*SR;OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../sounds/ambiente')
hz=lambda m:440*2**((m-69)/12)
def poe(o,t,x):
    i=np.arange(len(x))+int(t*SR);np.add.at(o,i%N,x)
def cama(m,d,R,entra=3.5,sai=5):
    """nota longa: três vozes quase iguais, sem ataque"""
    n=int((d+sai)*SR);t=np.arange(n)/SR;e=np.minimum(1,t/entra);e=np.sin(e*np.pi/2)**2*np.where(t>d,np.cos(np.minimum(1,(t-d)/sai)*np.pi/2)**2,1)
    f=hz(m);x=0
    for c in(-.12,0,.13):
        p=R.uniform(0,6.28);x=x+np.sin(2*np.pi*(f+c)*t+p)+.22*np.sin(4*np.pi*(f+c)*t+p*2)+.06*np.sin(6*np.pi*(f+c)*t+p*3)
    return x*e/3
def tecla(m,q=1.5,atq=.03,b=.16):
    """nota macia, como piano com feltro"""
    t=np.arange(int(q*5*SR))/SR;f=hz(m);x=np.exp(-t/q)*np.sin(2*np.pi*f*t)+b*np.exp(-t/(q*.45))*np.sin(4*np.pi*f*t)+b*.25*np.exp(-t/(q*.2))*np.sin(6*np.pi*f*t)
    return x*np.sin(np.minimum(1,t/atq)*np.pi/2)**2
def sala(o,q,mix,corte,R):
    h=R.standard_normal(N)*np.exp(-np.arange(N)/SR/q);h[:int(.03*SR)]*=np.linspace(0,1,int(.03*SR))
    w=np.fft.rfftfreq(N,1/SR);H=np.fft.rfft(h)/np.sqrt(1+(w/corte)**4);H/=np.sqrt((np.abs(H)**2).mean());X=np.fft.rfft(o)
    m=np.fft.irfft(X*H,N);m*=np.sqrt((o**2).mean()/(m**2).mean())
    y=np.fft.irfft(np.fft.rfft((1-mix)*o+mix*m)/np.sqrt(1+(w/3200)**4)*(w>70),N);return y
# acordes de 8 s; todos dentro de fá maior, a mesma escala do som de peça "Sereno"
FA=[[53,60,64,69],[50,57,60,65],[46,53,57,62],[48,55,58,64]]          # F7M Dm7 Bb7M C7
CEU=[[53,60,67,69],[46,53,60,62],[50,57,64,65],[46,53,60,65]]         # abertos, sem resolver
def sono(R):
    o=np.zeros(N)
    for b in range(8):
        for j,m in enumerate(FA[b%4]):poe(o,b*8,[.24,.38,.4,.36][j]*cama(m,8,R))
    # melodia: poucas notas, sempre do acorde ou da pentatônica, com respiro
    mel=[(1,72),(4,69),(9.5,65),(12.5,69),(17,65),(20.5,62),(25,67),(28.5,64),(33.5,69),(36,72),(41,69),(45,65),(49.5,74),(53,72),(57,67),(61,60)]
    for t,m in mel:poe(o,t,.36*tecla(m,1.7,.04))
    return sala(o,1.9,.55,2200,R)
def nuvens(R):
    o=np.zeros(N)
    for b in range(4):
        for j,m in enumerate(CEU[(b*2)%4]+[CEU[(b*2+1)%4][3]+12]):poe(o,b*16+j*1.6,[.24,.38,.4,.36,.1][j]*cama(m,13,R,6,8))
    return sala(o,2.6,.7,1800,R)
def ninar(R):
    o=np.zeros(N);p=8/6  # compasso de 3 tempos, dois por acorde
    for b in range(8):
        a=FA[b%4]
        for j,m in enumerate(a[:3]):poe(o,b*8,[.3,.24,.2][j]*cama(m,8,R))
        for k,i in enumerate([0,1,2,3,2,1]):poe(o,b*8+k*p,.13*tecla(a[i]+12,1,.02,.1))
    mel=[(0,72,2),(2,69,1),(3,72,2),(5,69,1),(6,69,2),(8,65,1),(9,69,3),(12,70,2),(14,69,1),(15,65,2),(17,62,1),(18,64,2),(20,67,1),(21,65,3)]
    for v in range(2):
        for i,(k,m,_) in enumerate(mel):
            if v and i in(3,7,11):continue
            poe(o,v*32+k*p,.34*tecla(m,1.5,.025,.12))
    return sala(o,1.7,.45,2400,R)
def grava(nome,x):
    r=subprocess.run(['ffmpeg','-hide_banner','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-af','ebur128','-f','null','-'],input=x.astype(np.float32).tobytes(),capture_output=True).stderr.decode()
    x=x*10**((-30-float(r.rsplit('I:',1)[1].split()[0]))/20);f=f'{OUT}/{nome}.mp3'
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-map_metadata','-1','-b:a','80k',f],input=np.concatenate([x,x[:int(.6*SR)]]).astype(np.float32).tobytes(),check=True)
    print(nome,os.path.getsize(f)//1024,'KB pico',round(float(np.abs(x).max()),3))
if __name__=='__main__':
    os.makedirs(OUT,exist_ok=True)
    for i,g in enumerate([sono,nuvens,ninar]):grava(g.__name__,g(np.random.default_rng(11+i)))

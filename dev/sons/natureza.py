#!/usr/bin/env python3
"""Cenas de natureza em sounds/natureza/*.mp3: laço de 60 s sem emenda, mono, bem baixo.
Uso: python3 dev/sons/natureza.py PASTA   (PASTA = audio/ do pacote npm sounds-for-focus 0.1.0; precisa de ffmpeg e numpy)
O app toca entre 0,2 s e 60,2 s em laço; o fim do arquivo repete o começo, então a volta não se ouve."""
import subprocess,sys,os
import numpy as np
SR=44100;L=60;X=5;EXTRA=.6
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../sounds/natureza')
# cena: (arquivo, início em s, volume em LUFS dentro da mistura, filtros do ffmpeg)
CENAS={
 'riacho':[('nature/river',8,-30,'highpass=f=90,lowpass=f=2400,lowpass=f=3200')],
 'bosque':[('nature/wind-in-trees',0,-31,'highpass=f=80,lowpass=f=2400')],
 'mar':[('nature/waves',12,-30,'highpass=f=60,lowpass=f=4200,acompressor=threshold=.02:ratio=2:attack=200:release=1500')],
 'chuva':[('rain/light-rain',20,-31,'highpass=f=120,lowpass=f=2600,lowpass=f=3600')],
 'noite':[('animals/crickets',20,-36,'highpass=f=300,lowpass=f=6500'),('nature/wind-in-trees',0,-36,'highpass=f=60,lowpass=f=1100')],
 'fogueira':[('nature/campfire',20,-31,'highpass=f=60,lowpass=f=6000,acompressor=threshold=.03:ratio=3:attack=2:release=120')],
}
def ler(base,arq,ini,lufs,filtros):
    cmd=['ffmpeg','-v','error','-stream_loop','3','-i',f'{base}/{arq}.mp3','-ss',str(ini),'-t',str(L+X+1),'-af',filtros,'-ac','1','-ar',str(SR),'-f','f32le','-']
    a=np.frombuffer(subprocess.run(cmd,capture_output=True,check=True).stdout,np.float32).astype(float)
    return a[:int((L+X)*SR)]*10**((lufs-medir(a))/20)
def medir(a):
    r=subprocess.run(['ffmpeg','-hide_banner','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-af','ebur128','-f','null','-'],input=a.astype(np.float32).tobytes(),capture_output=True).stderr.decode()
    return float(r.rsplit('I:',1)[1].split()[0])
def amacia(a,teto):
    """segura estalos: nenhum trecho de 10 ms passa de `teto` vezes o nível em volta"""
    n=SR//100;m=len(a)//n;e=np.sqrt((a[:m*n].reshape(m,n)**2).mean(1))+1e-9
    med=np.array([np.median(e[max(0,i-60):i+60]) for i in range(m)]);g=np.minimum(1,teto*med/e)
    g=np.array([g[max(0,i-1):i+2].min() for i in range(m)]);return a*np.interp(np.arange(len(a)),(np.arange(m)+.5)*n,g)
def laco(a):
    n,x=L*SR,X*SR;k=np.linspace(0,np.pi/2,x);o=a[:n].copy()
    o[:x]=a[:x]*np.sin(k)+a[n:n+x]*np.cos(k);return o
def main(base):
    os.makedirs(OUT,exist_ok=True)
    for nome,camadas in CENAS.items():
        m=sum(laco(amacia(ler(base,*c),4 if nome=='fogueira' else 1.5)) for c in camadas)
        m*=10**((-32-medir(m))/20);p=np.abs(m).max();lim=.32
        if p>lim:m=lim*np.tanh(m/lim)
        m=np.concatenate([m,m[:int(EXTRA*SR)]]).astype(np.float32)
        f=f'{OUT}/{nome}.mp3'
        subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-map_metadata','-1','-b:a','64k',f],input=m.tobytes(),check=True)
        print(nome,os.path.getsize(f)//1024,'KB pico',round(float(p),3))
if __name__=='__main__':main(sys.argv[1])

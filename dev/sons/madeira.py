#!/usr/bin/env python3
"""Sons de peça e de aviso feitos só de gravações reais: madeira batendo em madeira e uma marimba. Nada aqui é sintetizado.
Uso: python3 dev/sons/madeira.py PASTA_MADEIRA FluidR3_GM.sf2   (precisa de ffmpeg e numpy; origem e licenças em sounds/tabuleiro/LICENCAS.md)"""
import os,struct,subprocess,sys
import numpy as np
SR=44100;OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../sounds')
def ogg(f):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).astype(float)
def sf2(f):
    b=open(f,'rb').read();i=b.index(b'smpl',b.index(b'sdta'));base=i+8;j=b.index(b'shdr');n=struct.unpack('<I',b[j+4:j+8])[0];D={}
    for k in range(0,n,46):
        h=b[j+8+k:j+54+k];s,e=struct.unpack('<II',h[20:28]);D[h[:20].split(b'\0')[0].decode('latin1')]=(base+s*2,base+e*2)
    return lambda nome:np.frombuffer(b[D[nome][0]:D[nome][1]],'<i2').astype(float)/32768
def tom(x,r):return np.interp(np.arange(0,len(x)-1,r),np.arange(len(x)),x)   # r>1: mais agudo e mais curto
def filtro(x,lo,hi):
    N=len(x)+SR//4;w=np.fft.rfftfreq(N,1/SR);return np.fft.irfft(np.fft.rfft(x,N)/np.sqrt(1+(w/hi)**4)/np.sqrt(1+(lo/np.maximum(w,1))**4),N)[:len(x)]
def toque(x,dur,cheio=.03):
    """só a batida: começa no ataque, segura `cheio` s e some até `dur` s (seco, sem cauda)"""
    p=np.abs(x).max();i=max(0,int(np.argmax(np.abs(x)>.12*p))-int(.0015*SR));x=x[i:i+int(dur*SR)].copy();n=len(x);t=np.arange(n)/SR
    x*=np.where(t<cheio,1,np.cos(np.clip((t-cheio)/(n/SR-cheio),0,1)*np.pi/2)**2);k=int(.0012*SR);x[:k]*=np.linspace(0,1,k);return x/np.abs(x).max()
def junta(d,*P):
    o=np.zeros(int(d*SR))
    for t,g,x in P:
        i=int(t*SR);n=min(len(x),len(o)-i);o[i:i+n]+=g*x[:n]
    return o
def grava(nome,x,pico):
    x=x*pico/np.abs(x).max();f=f'{OUT}/{nome}.mp3';os.makedirs(os.path.dirname(f),exist_ok=True)
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-map_metadata','-1','-b:a','96k',f],input=np.concatenate([x,np.zeros(SR//50)]).astype(np.float32).tobytes(),check=True)
def main(pasta,fonte):
    M=[ogg(f'{pasta}/default_dig_choppy.{i}.ogg') for i in(1,2,3)];S=sf2(fonte);par=S('Sticks(L)')
    # pousar: a batida em madeira cheia, com os agudos ásperos abafados como pelo feltro da base
    pousa=lambda i,r=1.,hi=2600:toque(filtro(tom(M[i],r),150,hi),.105)
    bate=lambda r=1.:toque(filtro(tom(par,r),250,4200),.06,.012)   # madeira contra madeira, mais clara
    v=[(0,1.22),(2,1.1),(1,1.3),(0,1.12)]
    for n,(i,r) in enumerate(v):grava(f'tabuleiro/Move{n+1}',pousa(i,r),.5)
    for n,(i,r) in enumerate([(0,1.02),(2,.96),(0,.95)]):grava(f'tabuleiro/Capture{n+1}',junta(.14,(0,.3,bate(1.04+.05*n)),(.003,1,pousa(i,r,4200))),.62)   # uma batida só: o mesmo pouso, mais pesado e mais claro
    grava('tabuleiro/Castle',junta(.3,(0,.85,pousa(0,1.2)),(.135,1,pousa(2,1.06))),.52)
    grava('tabuleiro/Check',junta(.24,(0,1,pousa(0,1.12,3600)),(.095,.6,pousa(2,1.5,3600))),.55)   # pouso e um toque mais agudo; toca no lugar do lance
    grava('tabuleiro/Mate',junta(.42,(0,.9,pousa(0,1.12,3600)),(.11,.6,pousa(2,1.25)),(.24,1,pousa(1,.86))),.58)
    grava('tabuleiro/Promote',junta(.36,(0,.9,pousa(0,1.15)),(.12,.45,bate(.8)),(.2,.8,pousa(2,1.35))),.52)
    grava('tabuleiro/Illegal',pousa(1,.78,700),.3)
    grava('tabuleiro/Start',junta(.34,(0,.7,pousa(0,1.25)),(.11,.8,pousa(1,1.3)),(.2,1,pousa(2,1.1))),.4)
    grava('tabuleiro/Tick',bate(.9),.14)
    grava('tabuleiro/Pre',toque(filtro(tom(M[0],1.75),300,3200),.05,.012),.2)   # pré-lance: toque curto e leve
    # avisos: marimba de verdade, poucas notas e baixinho
    C={60:S('Marimba C 4(L)'),72:S('Marimba C 5(L)'),84:S('Marimba C 6(L)')}
    def nota(m,d=.9):
        b=min(C,key=lambda c:abs(c-m));x=filtro(tom(C[b],2**((m-b)/12)),90,3000)[:int(d*SR)];n=len(x);x*=np.cos(np.clip((np.arange(n)/n-.4)/.6,0,1)*np.pi/2)**2;return x/np.abs(x).max()
    mel=lambda d,*N:junta(d,*[(t,g,nota(m)) for t,g,m in N])
    grava('avisos/Correct',mel(.8,(0,1,72)),.2)
    grava('avisos/Notify',mel(.95,(0,.8,69),(.12,1,72)),.22)
    grava('avisos/Win',mel(1.4,(0,.8,65),(.15,.85,69),(.3,1,72)),.3)
    grava('avisos/Level',mel(1.4,(0,.8,65),(.13,.85,72),(.26,1,77)),.28)
    grava('avisos/Lose',mel(1.3,(0,1,65),(.24,.8,60)),.24)
    grava('avisos/Draw',mel(1.2,(0,1,65),(.2,.8,65)),.22)
if __name__=='__main__':main(*sys.argv[1:3])

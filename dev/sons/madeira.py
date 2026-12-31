#!/usr/bin/env python3
"""Sons de peça e de aviso feitos só de gravações reais: madeira batendo em madeira. Nada aqui é sintetizado.
Uso: python3 dev/sons/madeira.py PASTA_MADEIRA FluidR3_GM.sf2 tnt_explode.ogg   (precisa de ffmpeg e numpy; origem e licenças em sounds/tabuleiro/LICENCAS.md)"""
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
def main(pasta,fonte,boom):
    M=[ogg(f'{pasta}/default_dig_choppy.{i}.ogg') for i in(1,2,3)];S=sf2(fonte);par=S('Sticks(L)')
    # pousar: a batida em madeira cheia, com os agudos ásperos abafados como pelo feltro da base
    pousa=lambda i,r=1.,hi=2600:toque(filtro(tom(M[i],r),150,hi),.105)
    bate=lambda r=1.:toque(filtro(tom(par,r),250,4200),.06,.012)   # madeira contra madeira, mais clara
    def tomba(n):
        """o rei cai: a batida do corpo e os quiques, cada vez mais juntos e mais fracos, em tempos irregulares"""
        T=[(0,1,0,1.18),(.137,.5,2,1.52),(.229,.36,1,1.66),(.291,.2,0,1.49),(.338,.17,2,1.8),(.371,.09,1,1.71)] if n==0 else [(0,1,2,1.1),(.158,.44,0,1.6),(.247,.38,2,1.47),(.322,.21,1,1.77),(.366,.13,0,1.63),(.409,.1,2,1.86),(.436,.05,1,1.7)]
        return junta(.6,*[(t,g,pousa(i,r,3000 if k==0 else 3600)) for k,(t,g,i,r) in enumerate(T)])
    v=[(0,1.22),(2,1.1),(1,1.3),(0,1.12)]
    for n,(i,r) in enumerate(v):grava(f'tabuleiro/Move{n+1}',pousa(i,r),.5)
    for n,(i,r) in enumerate([(0,1.02),(2,.96),(0,.95)]):grava(f'tabuleiro/Capture{n+1}',junta(.14,(0,.3,bate(1.04+.05*n)),(.003,1,pousa(i,r,4200))),.62)   # uma batida só: o mesmo pouso, mais pesado e mais claro
    grava('tabuleiro/Castle',junta(.3,(0,.85,pousa(0,1.2)),(.135,1,pousa(2,1.06))),.52)
    grava('tabuleiro/Check',junta(.24,(0,1,pousa(0,1.12,3600)),(.095,.6,pousa(2,1.5,3600))),.55)   # pouso e um toque mais agudo; toca no lugar do lance
    grava('tabuleiro/Mate',junta(1.05,(0,1,pousa(0,1.08,3600)),(.21,.62,tomba(0))),.6)   # a peça pousa e o rei tomba
    grava('tabuleiro/Promote',junta(.36,(0,.9,pousa(0,1.15)),(.12,.45,bate(.8)),(.2,.8,pousa(2,1.35))),.52)
    grava('tabuleiro/Illegal',pousa(1,.78,700),.3)
    grava('tabuleiro/Start',junta(.34,(0,.7,pousa(0,1.25)),(.11,.8,pousa(1,1.3)),(.2,1,pousa(2,1.1))),.4)
    grava('tabuleiro/Tick',bate(.9),.14)
    grava('tabuleiro/Pre',toque(filtro(tom(M[0],1.75),300,3200),.05,.012),.2)   # pré-lance: toque curto e leve
    # avisos: um gesto com peças de madeira para cada um, nunca melodia
    for n in(0,1):grava(f'avisos/Resign{n+1}',tomba(n),.42)                                      # o rei tomba e rola
    for n,(i,r) in enumerate([(2,.72),(0,.76)]):grava(f'avisos/Lose{n+1}',pousa(i,r,850),.34)      # peça deitada, som abafado
    for n,(i,r) in enumerate([(2,.88),(0,.9)]):grava(f'avisos/Win{n+1}',junta(.24,(0,.22,bate(.98)),(.004,1,toque(filtro(tom(M[i],r),90,3800),.2,.06))),.66)   # peça pesada, firme
    grava('avisos/Draw',junta(.4,(0,.9,pousa(2,1.1,2000)),(.172,1,pousa(0,1.04,2000))),.34)        # os dois reis postos lado a lado
    grava('avisos/Level',junta(.36,(0,.3,bate(.86)),(.083,1,toque(filtro(tom(M[1],.74),80,2400),.22,.05)),(.139,.16,bate(.92))),.5)   # tampa da caixa de peças
    grava('avisos/Notify',junta(.34,(0,.85,pousa(1,1.42,3200)),(.148,1,pousa(1,1.36,3200))),.34)   # dois toques com o nó do dedo
    for n,r in enumerate((1.6,1.72,1.52)):grava(f'avisos/Correct{n+1}',toque(filtro(tom(M[n],r),260,3600),.07,.018),.26)
    grava('avisos/Vira',junta(.2,(0,.45,bate(1.12)),(.071,.8,pousa(1,1.4))),.3)                   # peça virada sobre a mesa
    grava('avisos/Estalo',toque(filtro(tom(par,1.0),300,6500),.075,.014),.36)                    # vareta seca
    b=ogg(boom);grava('avisos/Boom',toque(filtro(b,45,1500),.85,.16),.62)
if __name__=='__main__':main(*sys.argv[1:4])

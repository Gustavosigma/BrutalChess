#!/usr/bin/env python3
"""Sons de peça relaxantes (sintetizados aqui, sem gravação de terceiros) em sounds/{sereno,feltro,bambu,gota,seixo}/*.mp3.
Uso: python3 dev/sons/pecas.py   (precisa de ffmpeg e numpy)"""
import os,subprocess
import numpy as np
SR=44100;OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../sounds')
R=np.random.default_rng(7)
T=lambda d:np.arange(int(d*SR))/SR
def baixa(x,f):
    X=np.fft.rfft(x,len(x)*2);w=np.fft.rfftfreq(len(x)*2,1/SR);return np.fft.irfft(X/np.sqrt(1+(w/f)**4))[:len(x)]
def modos(d,L,atq=.0015):
    t=T(d);return sum(a*np.exp(-t/q)*np.sin(2*np.pi*f*t+p) for f,a,q,p in L)*np.minimum(1,t/atq)
def ruido(d,q,f):
    t=T(d);return baixa(R.standard_normal(len(t)),f)*np.exp(-t/q)*np.minimum(1,t/.001)
def soma(d,*P):
    o=np.zeros(int(d*SR))
    for t,g,x in P:
        i=int(t*SR);n=min(len(x),len(o)-i);o[i:i+n]+=g*x[:n]
    return o
def sala(x,q=.09,mix=.16,f=2600,pre=.008):
    n=int(q*5*SR);h=baixa(R.standard_normal(n),f)*np.exp(-np.arange(n)/SR/q);h/=np.sqrt((h**2).sum());h=np.concatenate([np.zeros(int(pre*SR)),h])
    N=len(x)+len(h);return np.concatenate([x,np.zeros(len(h))])+mix*np.fft.irfft(np.fft.rfft(x,N)*np.fft.rfft(h,N),N)[:N]
def nota(f,q=.3,b=.2):return modos(q*5,[(f,1,q,0),(f*2,b,q*.5,0),(f*3.98,b*.5,q*.18,0)],.004)
# cada toque: v muda um pouco a altura para não cansar
def feltro(v,forca=1):
    f=236*v;corpo=modos(.3,[(f,.75,.036,0),(f*2.05,1,.024,.4),(f*3.55,.6,.015,.9),(f*5.9,.22,.008,.2)])
    return baixa(corpo+.9*forca*ruido(.3,.006,2600),3000)
def bambu(v,forca=1):
    f=523.3*v;return modos(.7,[(f,1,.095,0),(f*2.76,.22,.035,.3),(f*5.4,.07,.012,.6)],.0025)+.12*forca*ruido(.7,.006,2200)
def gota(v,forca=1):
    d=.35;t=T(d);f=520*v*(1+.75*(1-np.exp(-t/.045)));return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t/.05)*np.minimum(1,t/.004)+.05*forca*ruido(d,.004,3000)
def seixo(v,forca=1):
    f=760*v;return baixa(modos(.25,[(f,1,.018,0),(f*1.58,.55,.013,.7),(f*2.9,.2,.008,.2),(f*.52,.45,.02,0)],.001)+.3*forca*ruido(.25,.004,3500),4200)
def sereno(v,forca=1):
    # toque abafado quase sem ataque e uma nota macia por baixo, na mesma escala dos ambientes musicais (fá pentatônica)
    f=349.2*v;t=T(1.6);n=(np.exp(-t/.2)*np.sin(2*np.pi*f*t)+.1*np.exp(-t/.08)*np.sin(4*np.pi*f*t))*np.sin(np.minimum(1,t/.014)*np.pi/2)**2
    return soma(1.6,(0,.5,baixa(modos(.3,[(210,.8,.03,0),(430,.6,.018,.4)],.005),900)),(.004,.62,n))
PACS={'sereno':(sereno,[1,1.1225,1.26,1.4983],.32,.34,[349.2,523.3]),'feltro':(feltro,[1,.95,1.06,1.02],.07,.13,[293.7,440]),'bambu':(bambu,[1,1.125,.89,1.335],.12,.18,[523.3,784]),
 'gota':(gota,[1,1.12,.9,1.26],.22,.3,[523.3,784]),'seixo':(seixo,[1,.94,1.08,1.03],.08,.14,[440,659.3])}
GANHO={'sereno':.42,'feltro':1,'bambu':.6,'gota':.5,'seixo':.95}
def grava(p,n,x,pico):
    pico*=GANHO[p]
    x=x*pico/np.abs(x).max();k=int(.02*SR);x[-k:]*=np.linspace(1,0,k);f=f'{OUT}/{p}/{n}.mp3'
    # o silêncio inicial do mp3 é pulado pelo app
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-map_metadata','-1','-b:a','64k',f],input=x.astype(np.float32).tobytes(),check=True)
for p,(g,V,q,mix,S) in PACS.items():
    os.makedirs(f'{OUT}/{p}',exist_ok=True);s=lambda x:sala(x,q,mix)
    for i,v in enumerate(V):grava(p,f'Move{i+1}',s(g(v)),.6)
    for i,v in enumerate(V[:3]):grava(p,f'Capture{i+1}',s(soma(2,(0,.8,g(v*1.4983 if i<1 else v*1.3348 if i>1 else v*1.3363)),(.11,.9,g(v)))) if p=='sereno' else s(soma(.8,(0,1,g(v*.8,1.6)),(.055,.6,g(v*1.12,1.2)))),.7)
    grava(p,'Castle',s(soma(.9,(0,.9,g(V[0])),(.13,1,g(V[1])))),.6)
    grava(p,'Check',s(soma(1.5,(.02,1,nota(S[0],.2)),(.13,1,nota(S[1],.28)))),.3)  # só as notas: o app toca o lance antes
    grava(p,'Promote',s(soma(2.2,(0,.9,g(V[0])),*[(.07+i*.09,.3,nota(S[0]*r,.3)) for i,r in enumerate([1,1.25,1.5,2])])),.55)
    grava(p,'Illegal',s(soma(.5,(0,1,g(.62,.6)),(.09,.6,g(.56,.5)))) if p!='sereno' else s(g(.6674)),.4)
    grava(p,'Correct',s(soma(1.8,(0,.8,nota(S[0]*1.5,.24)),(.1,.8,nota(S[0]*2,.32)))),.36)

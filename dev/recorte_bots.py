"""Recorte dos retratos de bots que vinham com fundo (av/<id>_<expressão>.webp) para av/hd.
Uso: python3 dev/recorte_bots.py <pasta com os mapas .npy do BiRefNet> [pasta de saída]
Mapas: BiRefNet-general (modelo do rembg), entrada 1024px clareada com gama 0.6, porque as artes antigas têm fundo quase preto.
Os bots de ORIG já vinham sem fundo: a expressão normal é a cópia exata de av/<id>_cut.webp; só as outras expressões usam mapa."""
import cv2,numpy as np,os,re,shutil,sys
from scipy import ndimage as nd
from PIL import Image
sys.path.insert(0,os.path.dirname(__file__))
from recorte import hd
FUNDO=set('bia caio dante duda edu gustavo kenji l_beethoven l_napoleao l_npc m_nano m_titan neide skynet l_vlad ze l_davinci lucia vitor l_ki l_farmer'.split())
NOVOS={'custom','c_denis','c_nico','c_saulo','c_teo','l_viking','jade','l_musashi','e_moai','arthur','m_atlas'}
# o mapa às vezes fura olhos, sobrancelhas e roupa da cor do fundo: buracos fechados são preenchidos, menos os vãos de verdade
VAO={'lucia_h','l_speedrun_t','turbo_t','r2_t','glitch_s','m_titan_n','m_titan_h','m_nano_n','m_nano_h'}
BRINCO=('carla','fernanda')  # argola: buraco abaixo da altura dos olhos fica
BORDA={'fernanda_t','f_alien_t','hugo_h','l_alekhine_h','l_ferro_h','l_sigma_h','helena_h','helena_t','m_atlas_h'}  # roupa vazada até a beira do quadro
# no original destes a roupa não aparece inteira: as outras expressões seguem o mesmo contorno do pescoço para baixo, para a roupa não piscar na troca
CORPO={'hugo':.77,'l_alekhine':.76,'l_don':.75,'l_ferro':.76,'l_einstein':.74,'marta':.8}
def corpo(i,a):
    N=len(a);o=np.array(Image.open(f'av/{i}_cut.webp').convert('RGBA').resize((N,N),Image.LANCZOS))[...,3].astype(np.float32)/255
    o=cv2.dilate(o,np.ones((5,5),np.uint8))
    t=np.clip((np.arange(N)/N-CORPO[i])/.03,0,1)[:,None];return a*(1-t)+np.minimum(a,o)*t
def fura(f,a):
    if f in VAO:return a
    N=len(a);s=np.pad(a>.5,1)
    if f in BORDA:s[-1]=True;s[int(N*.72):,[0,-1]]=True
    ch=nd.binary_fill_holes(s);h=ch&~s
    if f.split('_')[0] in BRINCO:
        l,n=nd.label(h);k=[i for i in range(1,n+1) if N*.58<np.where(l==i)[0].mean()<N*.75 and abs(np.where(l==i)[1].mean()-N/2)>N*.1];ch&=~nd.binary_dilation(np.isin(l,k),iterations=2)
    ch=ch[1:-1,1:-1];return np.where(nd.binary_erosion(ch,iterations=3,border_value=1),1,a)
def ombros(rgb,a):
    """a arte do Gustavo tem dois remendos quadrados do fundo por cima dos ombros: completa a camisa"""
    k=512/600;E=[(122,470),(96,482),(74,502),(58,526),(46,560),(35,600)];D=[(600-x,y) for x,y in E];D[-1]=(568,600)
    z=4;esc=lambda P:(np.array(P)*k*z).astype(np.int32);M=np.zeros((512*z,512*z),np.uint8);L=M.copy()
    for P,x in ((E,122),(D,478)):
        cv2.fillPoly(M,[esc(P+[(x+(9 if x<300 else -9),600),(x+(9 if x<300 else -9),472)])],255);cv2.polylines(L,[esc(P)],False,255,int(3*k*z),cv2.LINE_AA)
    r=lambda m:cv2.resize(m,(512,512),interpolation=cv2.INTER_AREA).astype(np.float32)/255
    M,L=r(M),r(L);a=np.maximum(a,M);yy=np.mgrid[0:512,0:512][0]/k;novo=(M*(yy<546))[...,None];rgb=rgb*(1-novo)+np.median(rgb[415:460,120:140],(0,1))*novo
    rgb=rgb*(1-L[...,None])+np.array([42,39,58],np.float32)*L[...,None]
    fora=(yy>470)&(np.mgrid[0:512,0:512][1]/k<122)|(yy>470)&(np.mgrid[0:512,0:512][1]/k>478)
    return rgb,np.where(fora,np.maximum(M,L),a)
def recorta(src,mapa,S,nitido):
    N=512;rgb=np.array(Image.open(src).convert('RGB').resize((N,N),Image.LANCZOS)).astype(np.float32)
    a=np.clip((mapa.astype(np.float32)-.3)/.6,0,1)
    a=fura(os.path.basename(src)[:-5],a)
    i=os.path.basename(src)[:-7]
    if i in CORPO:a=corpo(i,a)
    if 'gustavo_n' in src:rgb,a=ombros(rgb,a)
    lb,n=nd.label(a>.5)
    if n>1:
        t=nd.sum(np.ones_like(a),lb,range(1,n+1));ok=np.isin(lb,[i+1 for i,v in enumerate(t) if v>t.max()*.01]);a=a*nd.binary_dilation(ok,iterations=4)
    # cor da borda vem de dentro do desenho, para não sobrar contorno do fundo antigo
    m=nd.binary_erosion(a>.97,iterations=2,border_value=1);ix=nd.distance_transform_edt(~m,return_distances=False,return_indices=True)
    d=nd.distance_transform_edt(np.pad(a>.97,1,mode='edge'))[1:-1,1:-1];w=np.clip(d/3,0,1)[...,None]
    rgb=rgb*w+rgb[ix[0],ix[1]]*(1-w)
    o=np.dstack([rgb*a[...,None],a*255]);b=256 if nitido else S;o=cv2.resize(o,(b,b),interpolation=cv2.INTER_AREA)
    A=o[...,3:]/255;im=Image.fromarray(np.dstack([np.where(A>.004,o[...,:3]/np.maximum(A,.004),0),o[...,3]]).clip(0,255).astype(np.uint8),'RGBA')
    if not nitido:return im
    # meio a meio entre a ampliação lisa e a afiada: nítido sem serrilhar
    p=lambda x:(lambda v:np.dstack([v[...,:3]*v[...,3:]/255,v[...,3]]))(np.array(x).astype(np.float32))
    m=(p(hd(im,S))+p(amplia(im,S)))/2;A=m[...,3:]/255
    return Image.fromarray(np.dstack([np.where(A>.004,m[...,:3]/np.maximum(A,.004),0),m[...,3]]).clip(0,255).astype(np.uint8),'RGBA')
def amplia(im,S):return mini(im,S,cv2.INTER_CUBIC)
def mini(im,S,modo=cv2.INTER_AREA):
    x=np.array(im).astype(np.float32);A=x[...,3:]/255;p=cv2.resize(np.dstack([x[...,:3]*A,x[...,3]]),(S,S),interpolation=modo).clip(0,255);A=p[...,3:]/255
    return Image.fromarray(np.dstack([np.where(A>.004,p[...,:3]/np.maximum(A,.004),0),p[...,3]]).clip(0,255).astype(np.uint8),'RGBA')
if __name__=='__main__':
    M=sys.argv[1];O=sys.argv[2] if len(sys.argv)>2 else 'av/hd';os.makedirs(O+'/s',exist_ok=True)
    B=dict(re.findall(r"(\w+):'(\w+)'",re.search(r"BCHD=\{(.*?)\}",open('dev/index.full.html',encoding='utf8').read()).group(1)))
    for i,ms in B.items():
        if i in NOVOS:continue
        for k in ms:
            f=f'{i}_{k}'
            if k=='n' and i not in FUNDO:
                for d in (O,O+'/s'):shutil.copyfile(f'av/{i}_cut.webp',f'{d}/{f}.webp')
                continue
            if not os.path.exists(f'{M}/{f}.npy'):print('sem mapa',f);continue
            im=recorta(f'av/{f}.webp',np.load(f'{M}/{f}.npy'),416,i in FUNDO)
            im.save(f'{O}/{f}.webp',quality=92,method=4);mini(im,232).save(f'{O}/s/{f}.webp',quality=90,method=4)

#!/usr/bin/env python3
"""Conjunto Suave: 2D em vetor, cheio, com sombra curva e um relevo claro nas bordas. python3 dev/pecas2d/suave.py pieces"""
import sys,json,base64
def cr(P):  # curva suave pelos pontos; ponto repetido = quina
    segs=[];c=[P[0]]
    for a,b in zip(P,P[1:]):
        if a==b: segs.append(c);c=[b]
        else: c.append(b)
    segs.append(c);d=f'M{P[0][0]} {P[0][1]}'
    for s in segs:
        if len(s)<2: continue
        e=[s[0]]+s+[s[-1]]
        for i in range(1,len(e)-2):
            p0,p1,p2,p3=e[i-1:i+3];d+='C'+' '.join(f'{v:.2f}' for v in (p1[0]+(p2[0]-p0[0])/6,p1[1]+(p2[1]-p0[1])/6,p2[0]-(p3[0]-p1[0])/6,p2[1]-(p3[1]-p1[1])/6,*p2))
    return d+'Z'
ci=lambda x,y,r:f'M{x-r} {y}a{r} {r} 0 1 0 {2*r} 0a{r} {r} 0 1 0 {-2*r} 0Z'
def pe(a,b,y=67):  # base gorda, de fundo arredondado
    return f'M{50-a} {y}Q50 {y+9} {50+a} {y}C{50+b-1} {y+4} {50+b+1.5} {y+11} {50+b} {y+15.5}C{50+b-5} {y+25} {50-b+5} {y+25} {50-b} {y+15.5}C{50-b-1.5} {y+11} {50-b+1} {y+4} {50-a} {y}Z'
# cavalo liso: duas orelhas, focinho reto e curto, pescoço numa curva só
N=cr([(70,77),(70,77),(31,77),(31,77),(31,70),(34.5,63.5),(41.5,58.5),(47.5,53),(49.5,46),(49.5,46),(45,49.5),(38.5,50.5),(34.5,54.5),(30.5,58.5),(24.5,57.8),(19,54.5),(18.3,49),(21.5,42.5),(25.5,34),(29.5,25),(35,19.5),(42.5,17),(42.5,17),(44,12),(47.3,7.6),(48.8,7.6),(53,12),(56,18),(56,18),(65.5,23.5),(73,34.5),(75.5,48),(74,63),(70,77)])
OR=cr([(33,24),(33,24),(34.5,14),(37,8.5),(38.500,8.3),(42.5,12.5),(46,20),(46,20),(33,24)])
# (caminho, tom, sombra): tom 0 normal, 1 parte de trás mais escura; sombra = quanto a curva escura entra pela direita
# arco da frente da coroa do rei: só relevo, sem traço
FAIXA='M42.500 74L41.800 35.500C41.800 30 45 27.500 50 27.500C55 27.500 58.200 30 58.200 35.500L57.500 74Z'
P={
'P':[('M42 48C42 60 24.500 63.500 24.500 77.500C24.500 91 75.500 91 75.500 77.500C75.500 63.500 58 60 58 48Z',0,(42,72,21,24)),('M36.500 44H63.500C68.500 45.500 69 51.500 64.500 53.800Q50 58.500 35.500 53.800C31 51.500 31.500 45.500 36.500 44Z',0,(44,48,17.5,14)),(ci(50,30,15.3),0,(46.5,27.5,14.8,14.8))],
'R':[('M33.500 42L31 73H69L66.500 42Z',0,(40,56,20,20)),(pe(20.5,26.5),0,17),# coroa: ameias de trás, vão, e as três da frente em curva
  ('M34.500 30V14.300Q34.500 11.900 36.900 11.700L43.600 11.200Q46 11.100 46 13.500V20H54V13.500Q54 11.100 56.400 11.200L63.100 11.700Q65.500 11.900 65.500 14.300V30Z',1,0),
  ('M24.700 19.500Q24.200 16.300 27.300 15.700L33.200 14.900Q36.300 14.600 36.700 17.600L38 28.300Q40.500 29.200 42.700 29.500L42.900 21.700Q43 18.900 45.800 18.900H54.200Q57 18.900 57.100 21.700L57.300 29.500Q59.500 29.200 62 28.300L63.300 17.600Q63.700 14.600 66.800 14.900L72.700 15.700Q75.800 16.300 75.300 19.500L73 37Q71.800 44.500 64 46.300Q50 49.300 36 46.300Q28.200 44.500 27 37Z',0,(42,31,25,24))],
'B':[('M47 42.500H60V54H47Z',1,0),('M50 17C35.500 27 27.500 38.500 28 51.500C28.300 60 31.500 67 34 74H66C68.500 67 71.700 60 72 51.500C72 42.500 68.500 35 63.600 29.300Q62.200 27.800 61.100 29.700C58 35.500 56.600 41.500 56.500 49.500Q56.500 51 55 51H50.500Q49 51 49 49.500C49.100 39.500 51.500 31.500 56 25Q57.300 23 55.600 21.300Z',0,(38,46,26.5,36)),(pe(20,26),0,16),(ci(50,13.5,7),0,(48.3,12.2,6.8,6.8))],
'Q':[(ci(35.500,17,5.6),1,0),(ci(64.500,17,5.6),1,0),('M27 44L34.500 20H37L50 42L63 20H65.500L73 44Z',1,0),
  ('M19.500 29.500Q21.500 26.500 24 29.500L36.500 45.500L47 23.500Q50 20 53 23.500L63.500 45.500L76 29.500Q78.500 26.500 80.500 29.500L69 74H31Z',0,(38,44,28,32)),(pe(20.5,26.5),0,17),(ci(18.5,24.500,6.3),0,2.4),(ci(81.5,24.500,6.3),0,2.4),(ci(50,18,6.6),0,2.4)],
'K':[('M45.800 6Q45.800 4 47.800 4H52.200Q54.200 4 54.200 6V11H59.300Q61.300 11 61.300 13V17Q61.300 19 59.300 19H54.200V34H45.800V19H40.700Q38.700 19 38.700 17V13Q38.700 11 40.700 11H45.800Z',0,(47.500,15,12,20)),
  # arcos: dois anéis de grossura igual que descem para a base; o vão mostra a casa
  ('M50 31C45 26.500 38.500 24.300 32 24.300C21.500 24.300 14 31 14 40.500C14 52.500 27 59 34 74H66C73 59 86 52.500 86 40.500C86 31 78.500 24.300 68 24.300C61.500 24.300 55 26.500 50 31ZM45 56.500C38.500 53.500 25.500 48 24.800 40.700C24.500 36.300 28 33.800 32.500 34C38.500 34.300 43 37.500 45 42ZM55 56.500C61.500 53.500 74.500 48 75.200 40.700C75.500 36.300 72 33.800 67.500 34C61.500 34.300 57 37.500 55 42Z',0,(37,38,37,37)),
  (FAIXA,0,(47.800,46,8.200,40)),(pe(20.5,26.5),0,17)],
'N':[(OR,0,0),(N,0,(35,36,36,48)),(pe(20,25.5),0,16)],
}
T={'w':dict(f='#f1efeb',h='#ffffff',s='#d4d0c9',b='#bcb7af',l='#47413c',g='#d9d5cf'),'b':dict(f='#625e5b',h='#918c87',s='#4c4845',b='#3f3b39',l='#282422',g='#56524f')}
SOM={'N':(1,'M49.500 46C54.500 43.500 57 39.500 57 34C60 42 56.500 50 47 54Z'),'K':(1,'M57 29C61.500 36 61.500 56 59.800 74H56Z'),'R':(0,'M30 44H70V48.500Q50 56 30 48.500Z'),'P':(0,'M34 50H66V55.500Q50 63 34 55.500Z')}
def svg(k,c,P=P,T=T,SOM=SOM,det=None):
    t=T[c];o=[];E=2.0
    o.append('<ellipse cx="51" cy="87.500" rx="29" ry="5.500" fill="#000" fill-opacity=".16"/>')
    o.append(f'<g fill="{t["l"]}" stroke="{t["l"]}" stroke-width="{2*E}" stroke-linejoin="round" fill-rule="evenodd">'+''.join(f'<path d="{d}"/>' for d,_,_ in P[k])+'</g>')
    for i,(d,tom,sh) in enumerate(P[k]):
        f={0:t['f'],1:t['b'],2:t.get('g'),3:t.get('p'),4:t.get('v'),5:t.get('d'),6:t.get('c'),7:t.get('k')}[tom];h=t.get(f'h{tom}',t['h'] if tom!=1 else t['s']);sb=t.get(f's{tom}',t['s']);cur=sh and (tom<2 or f's{tom}' in t);q=f'<path fill-rule="evenodd" clip-rule="evenodd" d="{d}"'
        o.append(f'<clipPath id="a{i}">{q}/></clipPath><g clip-path="url(#a{i})">')
        # relevo: borda clara em cima e à esquerda; sombra curva à direita
        o.append(f'{q} fill="{h}"/><g transform="translate(1.300 1.700)">{q} fill="{sb if cur else f}"/>')
        if sh:
            if not cur: o.append(f'</g><g transform="translate({-sh} -1)" >{q} fill="{f}" opacity="0"/>')
            elif isinstance(sh,tuple): o.append(f'<clipPath id="b{i}">{q}/></clipPath><ellipse clip-path="url(#b{i})" cx="{sh[0]}" cy="{sh[1]}" rx="{sh[2]}" ry="{sh[3]}" fill="{f}"/>')
            else: o.append(f'<clipPath id="b{i}">{q}/></clipPath><g clip-path="url(#b{i})"><path transform="translate({-sh-1.3} {-1.5 if sh<12 else -2.5})" d="{d}" fill="{f}"/></g>')
        o.append('</g></g>')
        # sombra que a parte de cima faz na de baixo
        som=SOM.get(k)
        if som and som[0]==i: o.insert(-1,f'<path clip-path="url(#a{i})" d="{som[1]}" fill="{t["s"]}"/>')
    L=lambda d,w=2.4,op=1,cor=None:o.append(f'<path d="{d}" fill="none" stroke="{cor or t["l"]}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" opacity="{op}"/>')
    if det: det(k,c,t,o)
    elif k=='R':
        # lado de cada ameia da frente em sombra
        o.append(f'<path d="M33.600 16.200L36 16.300L38 28.300L35.900 27.600ZM54.300 20.300L57 20.300L57.300 29.500L54.600 29.700Z" fill="{t["s"]}"/>')
    elif k=='N':
        # olho em gota, escuro nos dois lados
        o.append(f'<path d="M36.500 33.200C37.500 29 41 26.300 44.200 27.800C47 29.200 46.500 33 43.500 33.600C41 34.100 38.500 32.300 36.500 33.200Z" fill="{t["l"]}"/>')
        # raiz da orelha: dois cortes que nascem no contorno e afinam
        o.append(f'<path d="M42.300 8.500L45.300 9.500C43.800 13 44 18.500 40 24.500C41.500 19 40.800 13 42.300 8.500ZM55 15L58.500 17.500Q57.800 21.500 55 24.500Q56.300 20 55 15Z" fill="{t["l"]}"/>')
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">'+''.join(o)+'</svg>'
def grava(pasta,nome,**a):
    json.dump({c+k:'data:image/svg+xml;base64,'+base64.b64encode(svg(k,c,**a).encode()).decode() for c in'wb' for k in'KQRBNP'},open(f'{pasta}/{nome}.json','w'))
if __name__=='__main__': grava(sys.argv[1],'suave')

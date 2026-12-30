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
N=cr([(66,76),(66,76),(31,76),(31,76),(31,69),(35.5,62),(42.5,55.5),(46.5,49),(46.5,49),(41,51.5),(36,52.5),(32.5,56),(28,59.5),(22,59),(17.5,54.5),(16.8,48.5),(20,42),(24.5,34.5),(29,27.5),(35,22),(40,19.5),(40,19.5),(39.5,13),(42.5,7),(42.5,7),(48,11),(52,16.5),(52,16.5),(61,25),(67,38),(68,56),(66,76)])
CR='M49 17.500C54 12.500 63 14 66 20.500C72 22 75.500 28 74.500 34C79 38 80 45 77 50C79.500 55 78 62 74.500 65.500C74.500 70 73 74 70 77H58C64 68 66 58 65 48C63.800 36 58.500 26 49 17.500Z'
# (caminho, tom, sombra): tom 0 normal, 1 parte de trás mais escura; sombra = quanto a curva escura entra pela direita
P={
'P':[('M42 48C42 60 24.500 63.500 24.500 77.500C24.500 91 75.500 91 75.500 77.500C75.500 63.500 58 60 58 48Z',0,(42,72,21,24)),('M36.500 44H63.500C68.500 45.500 69 51.500 64.500 53.800Q50 58.500 35.500 53.800C31 51.500 31.500 45.500 36.500 44Z',0,(44,48,17.5,14)),(ci(50,30,15.3),0,(46.5,27.5,14.8,14.8))],
'R':[('M33.500 42L31 73H69L66.500 42Z',0,(40,56,20,20)),(pe(20.5,26.5),0,17),('M31 23.500Q50 19.500 69 23.500V34H31Z',1,0),
  ('M25.500 19.500Q24.900 16 28 15.300L34 14.600Q37 14.500 37.200 17.200L37.700 27Q40.500 27.700 42.800 27.800L43 18.500Q43.200 15.800 46 15.800H54Q56.800 15.800 57 18.500L57.200 27.800Q59.500 27.700 62.300 27L62.800 17.200Q63 14.500 66 14.600L72 15.300Q75.100 16 74.500 19.500L72.500 37Q71.300 44.500 64 46.300Q50 49.300 36 46.300Q28.700 44.500 27.500 37Z',0,(42,30,25,24))],
'B':[('M47 42.500H60V54H47Z',1,0),('M50 17C35.500 27 27.500 38.500 28 51.500C28.300 60 31.500 67 34 74H66C68.500 67 71.700 60 72 51.500C72 42.500 68.500 35 63.600 29.300Q62.200 27.800 61.100 29.700C58 35.500 56.600 41.500 56.500 49.500Q56.500 51 55 51H50.500Q49 51 49 49.500C49.100 39.500 51.500 31.500 56 25Q57.300 23 55.600 21.300Z',0,(38,46,26.5,36)),(pe(20,26),0,16),(ci(50,13.5,7),0,(48.3,12.2,6.8,6.8))],
'Q':[(ci(35.500,17,5.6),1,0),(ci(64.500,17,5.6),1,0),('M27 44L34.500 20H37L50 42L63 20H65.500L73 44Z',1,0),
  ('M19.500 29.500Q21.500 26.500 24 29.500L36.500 45.500L47 23.500Q50 20 53 23.500L63.500 45.500L76 29.500Q78.500 26.500 80.500 29.500L69 74H31Z',0,(38,44,28,32)),(pe(20.5,26.5),0,17),(ci(18.5,24.500,6.3),0,2.4),(ci(81.5,24.500,6.3),0,2.4),(ci(50,18,6.6),0,2.4)],
'K':[('M46.300 6.500Q46.300 4.500 48.300 4.500H51.700Q53.700 4.500 53.700 6.500V11.300H58.500Q60.500 11.300 60.500 13.300V16.500Q60.500 18.500 58.500 18.500H53.700V32H46.300V18.500H41.500Q39.500 18.500 39.500 16.500V13.300Q39.500 11.300 41.500 11.300H46.300Z',0,2.4),
  ('M50 30C55 24 63 22 70.500 23.500C80 25.500 84.500 33.500 82.500 43C80.500 53 73 60 69.500 74H30.500C27 60 19.500 53 17.500 43C15.500 33.500 20 25.500 29.500 23.500C37 22 45 24 50 30ZM45.500 57V42C43 36.500 37 33.700 32.500 34.500C27.500 35.500 26 40.500 28.500 45C31.500 50.500 39.500 52.500 45.500 57ZM54.500 57V42C57 36.500 63 33.700 67.500 34.500C72.500 35.500 74 40.500 71.500 45C68.500 50.500 60.500 52.500 54.500 57Z',0,(38,36,36,34)),('M45.200 31Q45.200 27.300 50 27.300Q54.800 27.300 54.800 31V74H45.200Z',0,(48,45,5.600,40)),(pe(20.5,26.5),0,17)],
'N':[(CR,2,0),(N,0,0),(pe(20,25.5),0,16)],
}
T={'w':dict(f='#f1efeb',h='#ffffff',s='#d4d0c9',b='#bcb7af',l='#47413c',g='#d9d5cf'),'b':dict(f='#625e5b',h='#918c87',s='#4c4845',b='#3f3b39',l='#282422',g='#56524f')}
def svg(k,c):
    t=T[c];o=[];E=2.0
    o.append('<ellipse cx="51" cy="87.500" rx="29" ry="5.500" fill="#000" fill-opacity=".16"/>')
    o.append(f'<g fill="{t["l"]}" stroke="{t["l"]}" stroke-width="{2*E}" stroke-linejoin="round" fill-rule="evenodd">'+''.join(f'<path d="{d}"/>' for d,_,_ in P[k])+'</g>')
    for i,(d,tom,sh) in enumerate(P[k]):
        f={0:t['f'],1:t['b'],2:t['g']}[tom];h=t['h'] if tom!=1 else t['s'];q=f'<path fill-rule="evenodd" clip-rule="evenodd" d="{d}"'
        o.append(f'<clipPath id="a{i}">{q}/></clipPath><g clip-path="url(#a{i})">')
        # relevo: borda clara em cima e à esquerda; sombra curva à direita
        o.append(f'{q} fill="{h}"/><g transform="translate(1.300 1.700)">{q} fill="{t["s"] if sh and tom!=2 else f}"/>')
        if sh:
            if tom==2: o.append(f'</g><g transform="translate({-sh} -1)" >{q} fill="{f}" opacity="0"/>')
            elif isinstance(sh,tuple): o.append(f'<clipPath id="b{i}">{q}/></clipPath><ellipse clip-path="url(#b{i})" cx="{sh[0]}" cy="{sh[1]}" rx="{sh[2]}" ry="{sh[3]}" fill="{f}"/>')
            else: o.append(f'<clipPath id="b{i}">{q}/></clipPath><g clip-path="url(#b{i})"><path transform="translate({-sh-1.3} {-1.5 if sh<12 else -2.5})" d="{d}" fill="{f}"/></g>')
        o.append('</g></g>')
        # sombra que a parte de cima faz na de baixo
        som={'N':(1,'M46.500 49C54 47 59.500 40 59.500 22L72 40V80H52C57 68 56 56 46.500 49Z'),'R':(0,'M30 44H70V48.500Q50 56 30 48.500Z'),'P':(0,'M34 50H66V55.500Q50 63 34 55.500Z')}.get(k)
        if som and som[0]==i: o.insert(-1,f'<path clip-path="url(#a{i})" d="{som[1]}" fill="{t["s"]}"/>')
    L=lambda d,w=2.4,op=1,cor=None:o.append(f'<path d="{d}" fill="none" stroke="{cor or t["l"]}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" opacity="{op}"/>')
    if k=='N':
        olho=t['l'] if c=='w' else '#e9e5df'
        o.append(f'<ellipse cx="36" cy="32" rx="2.300" ry="2.700" fill="{olho}"/><ellipse cx="22" cy="50" rx="1.300" ry="1.700" fill="{olho}"/>')
        for d in('M66 20.500Q61 20.500 58 23.500','M74.500 34Q69 33 65 36','M77 50Q72 48 67.500 50.500','M74.500 65.500Q70 62.500 66.500 64'): L(d,2,1,t['b'])
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">'+''.join(o)+'</svg>'
if __name__=='__main__':
    json.dump({c+k:'data:image/svg+xml;base64,'+base64.b64encode(svg(k,c).encode()).decode() for c in'wb' for k in'KQRBNP'},open(sys.argv[1]+'/suave.json','w'))

#!/usr/bin/env python3
"""Peças 2D minimalistas em vetor. python3 dev/pecas2d/conjuntos.py pieces escreve {limpo,silhueta,duotom,traco}.json"""
import sys,json,base64,math
def cr(P):  # Catmull-Rom -> Bezier; ponto repetido = quina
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
rr=lambda x,y,w,h,r:f'M{x+r} {y}h{w-2*r}a{r} {r} 0 0 1 {r} {r}v{h-2*r}a{r} {r} 0 0 1 {-r} {r}h{-(w-2*r)}a{r} {r} 0 0 1 {-r} {-r}v{-(h-2*r)}a{r} {r} 0 0 1 {r} {-r}Z'
ci=lambda x,y,r:f'M{x-r} {y}a{r} {r} 0 1 0 {2*r} 0a{r} {r} 0 1 0 {-2*r} 0Z'
base=lambda w:rr(50-w/2,82,w,10,3.2)
corpo=lambda y,t,b:f'M{50-t} {y}H{50+t}C{50+t} {y+(82-y)*.55:.1f} {50+b-3} {82-(82-y)*.32:.1f} {50+b} 82H{50-b}C{50-b+3} {82-(82-y)*.32:.1f} {50-t} {y+(82-y)*.55:.1f} {50-t} {y}Z'
# contorno do cavalo (olhando para a esquerda)
N=[(74,82),(74,82),(29,82),(29,82),(30.5,73),(38,64),(45,56.5),(47.5,50),(47.5,50),(41,52.5),(35,53),(31.5,56.5),(28,59.5),(23.5,59),(19.5,55.5),(18.5,50.5),(21.5,45),(26,37.5),(29.5,30),(35,24.5),(40.5,21.5),(40.5,21.5),(41,15),(43.5,9.5),(43.5,9.5),(48.5,13.5),(52,18.5),(52,18.5),(62,22.5),(70.5,31),(75.5,43),(77,57),(76,70),(74,82)]
P={ # partes de baixo para cima; det = detalhes em linha
 'P':([corpo(47,7,19.5),base(50),ci(50,30.5,14.5),rr(35.5,43.5,29,7,3.2)],[]),
 'R':([corpo(42,15.5,21.5),base(56),'M26 15.5a2.5 2.5 0 0 1 2.5-2.5H36a2.5 2.5 0 0 1 2.5 2.5V22H44V15.5a2.5 2.5 0 0 1 2.5-2.5h7a2.5 2.5 0 0 1 2.5 2.5V22h5.500V15.5A2.500 2.500 0 0 1 64 13h7.500A2.500 2.500 0 0 1 74 15.500V31q0 2-1.400 3.400L66 41.200q-.800.800-2 .800H36q-1.200 0-2-.800l-6.600-6.800Q26 33 26 31Z'],[]),
 'B':([corpo(58,8,20.5),base(52),'M50 15C60.500 23 67.500 32.500 67.500 42.500C67.500 49.500 63.500 54 58.500 56H41.500C36.500 54 32.500 49.500 32.500 42.500C32.500 32.500 39.500 23 50 15Z',ci(50,12,5.2),rr(35,53.5,30,7,3.2)],['M51 41.500L60.500 29.500']),
 'Q':([corpo(58,12,22),base(58),'M17.500 26.500L31.500 39.500L34 18.500L45 36L50 14L55 36L66 18.500L68.500 39.500L82.500 26.500L72 58.500Q71.300 61 68.800 61H31.200Q28.700 61 28 58.500Z',ci(16.5,24.5,5),ci(33.5,16,5),ci(50,12,5.2),ci(66.5,16,5),ci(83.5,24.5,5)],[]),
 'K':(['M46.800 6.500h6.400v5.800h6v6.400h-6V25.500h-6.400V18.700h-6v-6.400h6Z',corpo(58,12,22),base(58),'M50 28.500C54.500 24.500 61.500 23.500 68.500 24.500C77 25.800 82 32.500 80.500 41C79 49 74 54 71 59.300Q70 61 68 61H32Q30 61 29 59.300C26 54 21 49 19.500 41C18 32.500 23 25.800 31.500 24.500C38.500 23.500 45.500 24.500 50 28.500Z'],[]),
 'N':([cr([(round(50+(x-48)*1.05,2),round(82-(82-y)*1.05,2)) for x,y in N]),base(56)],['M60.500 28C68 35 70.500 45 69.500 59']),
}
OLHO=(38.2,31.6);NAR=(25.6,50.2)
def svg(k,s,claro):
    pt,det=P[k];F=''.join(pt);g=lambda d,a:f'<path d="{d}" {a}/>'
    S={ # preenchimento, contorno, sombra, detalhe, espessura
     'limpo':(('#fff','#3d3a36','#dedad2','#3d3a36',3.4) if claro else ('#4b4845','#1f1d1b','#383533','#c9c5be',3.4)),
     'silhueta':(('#fffdf8','#625c52','#fffdf8','#625c52',2.3) if claro else ('#2b2e34','#2b2e34','#2b2e34','#f1efe9',1.6)),
     'duotom':(('#fbf3e4','#54442f','#e3d0b0','#54442f',2.8) if claro else ('#3e5068','#1c2634','#2d3c51','#dfe6ef',2.4)),
     'traco':(('#fff','#1d1d1f','#fff','#1d1d1f',4.6) if claro else ('#1d1d1f','#1d1d1f','#1d1d1f','#fff',4.6)),
    }[s];f,o,sh,d,w=S
    out=f'<g stroke="{o}" stroke-width="{2*w}" stroke-linejoin="round" fill="{o}">'+''.join(g(p,'') for p in pt)+'</g>'
    if s in('limpo','silhueta','duotom'):
        # cada parte com sua divisão: contorno fino da cor escura entre elas
        sep={'limpo':2.2,'silhueta':0,'duotom':0}[s]
        for p in pt: out+=g(p,f'fill="{f}"'+(f' stroke="{o}" stroke-width="{sep}" stroke-linejoin="round"' if sep else ''))
    else:
        for p in pt: out+=g(p,f'fill="{f}" stroke="{d}" stroke-width="{3.2 if claro else 2.6}" stroke-linejoin="round"')
    if s=='limpo': # uma sombra chapada na direita
        out+=f'<clipPath id="c">'+''.join(g(p,'') for p in pt)+'</clipPath>'
    if s=='duotom':
        out+='<clipPath id="c">'+''.join(g(p,'') for p in pt)+f'</clipPath><path clip-path="url(#c)" fill="{sh}" d="'+('M50 0H100V100H50Z' if k!='N' else 'M58 0H100V100H50C60 80 58 60 54 48C51 38 50 26 50 0Z')+'"/>'
    if s=='silhueta' or s=='duotom':
        if k in'PB': out+=g({'P':'M35 47H65','B':'M35 57H65'}[k],f'stroke="{o if claro else d}" stroke-width="0" ')
        out+=g(f'M{50-28} 80.600H{50+28}'.replace('.600','.6'),f'stroke="{d}" stroke-width="2.2" stroke-opacity="{1 if s=="silhueta" else .55}" fill="none" clip-path="url(#b)"')
        out='<clipPath id="b">'+''.join(g(p,'') for p in pt)+'</clipPath>'+out
        if k in'QK': out+=g('M29 62.200H71'.replace('.200','.2'),f'stroke="{d}" stroke-width="2.200" stroke-opacity="{1 if s=="silhueta" else .55}" fill="none" clip-path="url(#b)"')
        if k in'PB': 
            y={'P':51.8,'B':61.8}[k];out+=g(f'M34 {y}H66',f'stroke="{d}" stroke-width="2.200" stroke-opacity="{1 if s=="silhueta" else .55}" clip-path="url(#b)"')
        if k=='R': out+=g('M30 43.200H70',f'stroke="{d}" stroke-width="2.200" stroke-opacity="{1 if s=="silhueta" else .55}" clip-path="url(#b)"')
    for q in det: out+=g(q,f'fill="none" stroke="{d}" stroke-width="{3.4 if s!="traco" else 3.6}" stroke-linecap="round"')
    if k=='N': out+=f'<circle cx="{OLHO[0]}" cy="{OLHO[1]}" r="2.700" fill="{d}"/><circle cx="{NAR[0]}" cy="{NAR[1]}" r="1.500" fill="{d}"/>'
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">{out}</svg>'
SETS=['limpo','silhueta','duotom','traco']
if __name__=='__main__':
    for s in SETS:
        d={l+k:'data:image/svg+xml;base64,'+base64.b64encode(svg(k,s,l=='w').encode()).decode() for l in'wb' for k in'KQRBNP'}
        json.dump(d,open(f'{sys.argv[1]}/{s}.json','w'))

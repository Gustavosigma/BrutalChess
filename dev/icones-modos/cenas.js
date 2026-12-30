/* medidas em % da caixa: centro x, centro y, tamanho, giro. Cada modo é uma lista de camadas [desenho, movimento];
   ['g', movimento, camadas] agrupa. Rosto A é o de repouso (mv "ra") e o B aparece durante a animação (mv "rb") */
module.exports=({N,T,P,F})=>{const R=(a,b)=>[[a,'ra'],[b,'rb']],G=(m,...c)=>['g',m,c],
 peao=(x,y,s,d,m)=>G(m,[P('wP',x,y,s)],...R(F(x,y-s*.13,s*.0066,d[0]),F(x,y-s*.13,s*.0066,d[1])));
return{
exercito:[G('marcha',[P('wQ',50,58,86)],...R(F(50,68,.8,{sob:'bravo',boca:'lado',olho:'meio'}),F(50,68,.8,{sob:'bravo',boca:'grito'}))),[N('military-helmet',52,32,70,-2,{tira:[1,2,3,4,5,6,7,8,9,13]}),'capa']],
canibal:[G('sobe',[P('wP',50,50,96)],...R(F(50,37,.72,{boca:'lingua',olha:[0,1]}),F(50,37,.72,{olho:'feliz',boca:'grito'}))),[N('fork-and-knife',37,60,62,-8,{tira:[4,5,6,7]}),'bate1'],[N('fork-and-knife',63,60,62,8,{tira:[0,1,2,3]}),'bate2']],
atirador:[G('recua',[P('wB',38,50,94)],...R(F(37,64,.7,{olho:'mira',olha:[2,0],boca:'lingua'}),F(37,64,.7,{olho:'mira',olha:[2,0],boca:'sorriso',sob:'bravo'}))),[N('bow-and-arrow',65,62,50,45,{tira:[2,3,5,6]}),''],[N('bow-and-arrow',65,62,50,45,{tira:[0,1,4]}),'tiro']],
peoes:[G('ginga',[P('wP',50,50,96)],...R(F(50,37,.66,{sob:'bravo',boca:'reta'}),F(50,37,.66,{sob:'bravo',boca:'dentes'}))),[N('boxing-glove',23,60,42,12),'soco1'],[N('boxing-glove',77,60,42,-12,{fx:1}),'soco2']],
brigada:[G('choca1',[P('wQ',27,58,62)],...R(F(28,66,.5,{sob:'bravo',boca:'reta',olha:[2,0]}),F(28,66,.5,{sob:'bravo',boca:'dentes',olha:[2,0]}))),G('choca2',[P('bN',73,58,62)],[F(71,48,.6,{so1:1,sob:'bravo',olha:[-2,0]})]),[N('collision',50,22,30),'estoura']],
extincao:[G('treme',[P('wR',34,50,84)],...R(F(30,58,.66,{sob:'medo',boca:'onda',olha:[2,0]}),F(30,58,.66,{sob:'medo',boca:'grito',olha:[2,0],gota:1}))),[N('t-rex',75,63,56),'morde']],
atomico:[G('treme',[P('wK',46,48,94)],...R(F(45,56,.76,{sob:'medo',boca:'onda',olha:[2,2],gota:1}),F(45,56,.76,{sob:'medo',boca:'grito',olho:'susto',gota:1}))),[N('bomb',70,72,52),'incha'],[N('collision',70,68,70),'boom']],
pato:[G('amassa',[P('wR',50,70,62)],...R(F(50,76,.56,{olho:'meio',olha:[0,-2],boca:'reta'}),F(50,76,.56,{olho:'aperta',boca:'dentes'}))),[N('duck',51,28,52),'pula']],
nevoa:[G('espia',[P('wN',50,44,92)],...R(F(43,37,.8,{so1:1,olho:'susto',sob:'medo',olha:[-3,0]}),F(43,37,.8,{so1:1,olho:'susto',sob:'medo',olha:[3,0]}))),[N('cloud',34,76,58),'nuv1'],[N('cloud',72,80,50),'nuv2']],
crazy:[G('balanca',[T('parachute',50,42,84,-30,{sem:[7,8,9,10,11,12,13],cor:'#66757f'})],[P('wN',50,72,52)],[F(46,69,.5,{so1:1,olho:'susto'})])],
escondida:[G('ladino',[P('wQ',50,50,96)],[N('disguised-face',50,60,56,0,{so:[2,3,4,5,6,7,8,9,10,11]})],...R(F(50,56,.5,{pup:1,olha:[-5,0]}),F(50,56,.5,{pup:1,olha:[5,0]})))],
960:[G('sobe',[P('wR',42,46,90)],...R(F(42,55,.76,{boca:'grito',olha:[2,2]}),F(42,55,.76,{olho:'tonto',boca:'onda'}))),[N('game-die',74,74,44,10),'rola']],
colina:[['<svg viewBox="0 0 100 100" style="left:0;top:0;width:100%;height:100%"><path d="M3 90C8 74 28 66 50 66s42 8 47 24c1 5-94 5-94 0z" fill="#5f9f48"/><path d="M62 66.700C82 69 94 78 97 90c.5 3-12 4-27 4 5-11 1-21-8-27.300z" fill="#467a36"/></svg>',''],[N('triangular-flag',82,46,56),'bandeira'],G('pula',[P('wK',38,44,74)],...R(F(38,52,.62,{boca:'sorriso',sob:'n'}),F(38,52,.62,{olho:'feliz',boca:'grito'})))],
xeques:[G('treme',[P('wK',50,64,72)],...R(F(50,71,.6,{olho:'susto',sob:'medo',boca:'onda',olha:[0,-2]}),F(50,71,.6,{olho:'tonto',boca:'grito'}))),[N('high-voltage',22,30,30,-8),'raio1'],[N('high-voltage',50,15,30,0),'raio2'],[N('high-voltage',78,30,30,8),'raio3']],
corrida:[[N('dashing-away',14,76,24),'fumo'],G('corre',[P('wK',46,42,66)],...R(F(48,48,.54,{sob:'bravo',boca:'lado',olha:[2,0]}),F(48,48,.54,{sob:'bravo',boca:'grin',olha:[2,0]})),[N('racing-car',56,60,80,0,{fx:1})])],
perde:[G('pula',[P('wP',40,50,96)],...R(F(40,36,.74,{olho:'roxo',boca:'grin'}),F(40,36,.74,{olho:'feliz',boca:'grin'})),[N('adhesive-bandage',52,20,24,-10)]),[N('trophy',76,62,48,8),'ergue']],
horda:[peao(22,40,54,[{sob:'bravo',boca:'reta'},{sob:'bravo',boca:'grito'}],'onda2'),peao(78,40,54,[{sob:'bravo',boca:'reta'},{sob:'bravo',boca:'grito'}],'onda3'),peao(50,34,54,[{sob:'bravo',boca:'dentes'},{sob:'bravo',boca:'grito'}],'onda1'),peao(33,68,60,[{sob:'bravo',boca:'dentes'},{sob:'bravo',boca:'grito'}],'onda3'),peao(67,68,60,[{sob:'bravo',boca:'lado'},{sob:'bravo',boca:'grito'}],'onda2')],
torpedo:[G('voa',[N('rocket',50,64,80,45,{tira:[1,2,3]})],[P('wP',44,36,62)],...R(F(45,28,.5,{boca:'grin',olha:[2,0]}),F(45,28,.5,{olho:'feliz',boca:'grito'})))]
}}

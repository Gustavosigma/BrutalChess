/* medidas em % da caixa: centro x, centro y, tamanho, giro. Cada modo é uma lista de camadas [desenho, movimento];
   ['g', movimento, camadas] agrupa. Regra (30/12): peça normal, sem rosto; a graça vem da pose e da ação */
module.exports=({N,P,D})=>{const G=(m,...c)=>['g',m,c.map(x=>[x])],SVG=b=>`<svg viewBox="0 0 100 100" style="left:0;top:0;width:100%;height:100%">${b}</svg>`,
 flecha=(x,y,r,s=54)=>N('bow-and-arrow',x,y,s,r,{tira:[0,1,4]}),
 risco=(d,c='#c9d2dd')=>SVG(`<path d="${d}" fill="none" stroke="${c}" stroke-width="3.400" stroke-linecap="round"/>`);
return{
exercito:[[N('pirate-flag',68,25,44,8),'gira'],[P('wQ',30,61,58,-12),'esq'],[P('wQ',71,62,58,12),'dir'],[P('wQ',50,57,74,-3),'sobe']],
canibal:[[P('wN',37,53,88,-6),'dir'],G('gira',N('fork-and-knife',87,62,74,10,{tira:[4,5,6,7]}),P('bP',80,27,42,10),N('fork-and-knife',87,62,74,10,{tira:[4,5,6,7],css:'clip-path:inset(0 0 74% 0)'}))],
atirador:[[P('wB',36,55,86,-8),'esq'],[N('bullseye',76,66,48),''],[flecha(64,57,60,44),'flecha']],
peoes:[[P('bP',74,47,72,34),'cai'],[N('collision',55,42,42),'cresce'],[P('wP',30,54,86,16),'dir']],
brigada:[[P('wQ',31,56,66,-10),'esq'],[P('bN',69,50,82,10),'empina']],
extincao:[[P('wR',30,52,76,-14),'esq'],[N('t-rex',64,56,72),'morde']],
atomico:[[N('collision',50,66,84),'estoura'],[P('wK',52,40,72,14),'sobe']],
pato:[[P('wR',50,67,66,-4),''],[D(51,28,52),'gira']],
nevoa:[[N('cloud',70,30,48),'esq'],[P('wN',46,50,88,-4),'dir'],[N('cloud',30,79,54),'dir'],[N('cloud',76,80,46),'esq']],
crazy:[G('balanca',SVG('<g transform="rotate(10 50 50)"><g stroke="#8a94a3" stroke-width="2" fill="none"><path d="M10 32L42 62M50 30V62M90 32L58 62"/></g><g stroke="#3a1d1f" stroke-width="2.4" stroke-linejoin="round"><path d="M8 33C10 11 30 2 50 2s40 9 42 31q-10-6-21 0q-10-6-21 0q-10-6-21 0q-11-6-21 0z" fill="#d8433f"/><path d="M29 33C29 16 39 5 50 2c11 3 21 14 21 31q-10-6-21 0q-11-6-21 0z" fill="#f6f2ea"/></g></g>'),P('wN',44,71,58,10))],
escondida:[G('espia',P('wQ',50,51,92,-7),N('disguised-face',52,61,66,-7,{so:[2,3,4,5,6,7,8,9,10,11,12],troca:{'#fde030':'#f3b88d','#f7c02b':'#dd9467','#4fc3f7':'#dfe9f2','#e1f5fe':'#ffffff'}}))],
960:[[P('wR',42,47,92),''],[N('game-die',74,73,46,10),'gira']],
colina:[[SVG('<path d="M4 93C10 79 30 71 50 71s40 8 46 22c1 5-92 5-92 0z" fill="#5f9f48"/><path d="M62 71.600C80 74 92 81 96 93c.5 3-12 4-26 4 5-11 0-19-8-25.400z" fill="#467a36"/>'),''],[N('triangular-flag',74,46,50,4),'gira'],[P('wK',38,43,80,-6),'sobe']],
xeques:[[P('wK',44,51,92,-10),'treme'],[flecha(76,32,-150),''],[flecha(82,55,-133),''],[flecha(75,78,-116),'flecha']],
corrida:[[N('chequered-flag',78,27,48,8),'gira'],[P('wK',52,54,84,16),'dir'],[risco('M4 42H20M2 58H15M6 74H18'),'esq']],
perde:[[P('wKs',41,55,88,-68),'tomba'],[N('party-popper',75,34,52,0),'cresce']],
horda:[[P('bK',81,42,52,20),'dir'],[P('wP',21,42,58,10),''],[P('wP',48,38,58,12),''],[P('wP',30,66,70,12),'dir'],[P('wP',61,68,70,14),'dir']],
torpedo:[G('voa',N('rocket',49,63,82,30,{tira:[1,2,3],esc:'1,1.12'}),P('wP',52,35,62,-10))]
}}

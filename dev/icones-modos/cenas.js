/* medidas em % da caixa: centro x, centro y, tamanho, giro. Cada modo é uma lista de camadas [desenho, movimento];
   ['g', movimento, camadas] agrupa. Regra (30/12): peça normal, sem rosto; a graça vem da pose e da ação */
module.exports=({N,P,D,S})=>{const G=(m,...c)=>['g',m,c.map(x=>Array.isArray(x)?x:[x])],SVG=b=>`<svg viewBox="0 0 100 100" style="left:0;top:0;width:100%;height:100%">${b}</svg>`,
 /* flecha com a ponta em (x,y), voando no ângulo a (0 = para a direita); sem a ponta de ferro, parece cravada */
 crava=(x,y,a,s=54)=>N('bow-and-arrow',x-.41*s*Math.cos(a*Math.PI/180),y-.41*s*Math.sin(a*Math.PI/180),s,a+45,{tira:[0,1,3,4]}),
 rex=c=>N('t-rex',63,55,76,0,{css:`clip-path:${c}`}),
 missil=SVG('<g transform="translate(74 27) rotate(40) scale(.8)"><path d="M-7-19Q-9-30-3-33Q-2-39 1-43Q3-37 5-33Q9-29 7-19z" fill="#ff9a2e"/><path d="M-3.500-19Q-4-27 0-31Q4-27 3.500-19z" fill="#ffe27a"/><g stroke="#14191f" stroke-width="2.200" stroke-linejoin="round"><path d="M-8-9L-16-21L-7-20zM8-9L16-21L7-20z" fill="#c9302f"/><path d="M-8-20H8V9Q7 20 0 27Q-7 20-8 9z" fill="#e6ebf0"/><path d="M-8 9H8Q7 20 0 27Q-7 20-8 9z" fill="#e23c39"/></g><path d="M3-18.500H6.800V8H3z" fill="#b4bec9"/><path d="M-7-12H7V-7.500H-7z" fill="#e23c39"/></g>'),
 mordido=(x,y,s)=>`<svg viewBox="0 0 100 100" style="left:${x-s/2}%;top:${y-s/2}%;width:${s}%;height:${s}%"><mask id="md"><path fill="#fff" d="M0 0H100V100H0z"/><g fill="#000"><circle cx="31" cy="20" r="11"/><circle cx="34" cy="36" r="10"/><circle cx="45" cy="13" r="9"/></g></mask><image href="${S.bP}" width="100" height="100" mask="url(#md)"/></svg>`,
 risco=(d,c='#c9d2dd')=>SVG(`<path d="${d}" fill="none" stroke="${c}" stroke-width="3.400" stroke-linecap="round"/>`);
return{
exercito:[[N('pirate-flag',68,25,44,8),'gira'],[P('wQ',30,61,58,-12),'sobe'],[P('wQ',71,62,58,12),'sobe.2'],[P('wQ',50,57,74,-3),'sobe.1']],
canibal:[[SVG('<ellipse cx="73" cy="85" rx="25" ry="8" fill="#aab6c3" stroke="#14191f" stroke-width="2"/><ellipse cx="73" cy="83" rx="24" ry="6.500" fill="#f1f4f7"/><ellipse cx="73" cy="83.500" rx="15" ry="3.600" fill="#cfd8e1"/>'),''],[mordido(75,64,50),'sobra'],[P('bP',75,64,50),'some'],[P('wN',35,49,84,4,1),'come']],
atirador:[[P('wB',27,56,78,-6),'recua'],[N('bow-and-arrow',45,57,40,45,{tira:[2,3,5,6]}),'recua'],G('susto',P('bP',78,71,52),N('red-apple',78,37,29)),[crava(75,37,14,46),'tiro']],
peoes:[[P('bP',74,47,72,34),'cai'],[N('collision',55,42,42),'cresce.1'],[P('wP',30,54,86,16),'dir']],
brigada:[[P('wQ',31,56,66,-10),'esq'],[P('bN',69,50,82,10),'empina']],
extincao:[[P('wR',25,57,70,-14),'foge'],G('pisa',[rex('polygon(68% 0,100% 0,100% 60%,68% 50%)'),'rabo'],rex('polygon(40% 0,76% 0,76% 100%,0 100%,0 52%,40% 52%)'),[rex('polygon(0 0,50% 0,50% 40%,44% 56%,0 56%)'),'boca'])],
atomico:[[P('wK',39,61,76,-8),'alvo'],[P('bK',39,61,76,-8),'torra'],[N('collision',44,58,92),'bum'],[missil,'missil']],
pato:[[P('wR',50,67,66,-4),'treme'],[D(51,28,52),'quica']],
nevoa:[[N('cloud',70,30,48),'esq'],[P('wN',46,50,88,-4),'dir'],[N('cloud',30,79,54),'dir'],[N('cloud',76,80,46),'esq']],
crazy:[G('balanca',SVG('<g transform="rotate(10 50 50)"><g stroke="#8a94a3" stroke-width="2" fill="none"><path d="M10 32L42 62M50 30V62M90 32L58 62"/></g><g stroke="#3a1d1f" stroke-width="2.4" stroke-linejoin="round"><path d="M8 33C10 11 30 2 50 2s40 9 42 31q-10-6-21 0q-10-6-21 0q-10-6-21 0q-11-6-21 0z" fill="#d8433f"/><path d="M29 33C29 16 39 5 50 2c11 3 21 14 21 31q-10-6-21 0q-11-6-21 0z" fill="#f6f2ea"/></g></g>'),P('wN',44,71,58,10))],
escondida:[[P('wQ',50,51,92,-7),'espia'],[N('disguised-face',52,61,66,-7,{so:[2,3,4,5,6,7,8,9,10,11,12],troca:{'#fde030':'#f3b88d','#f7c02b':'#dd9467','#4fc3f7':'#dfe9f2','#e1f5fe':'#ffffff'}}),'escorrega']],
960:[[P('wR',42,47,92),''],[N('game-die',74,73,46,10),'rola']],
colina:[[SVG('<path d="M4 93C10 79 30 71 50 71s40 8 46 22c1 5-92 5-92 0z" fill="#5f9f48"/><path d="M62 71.600C80 74 92 81 96 93c.5 3-12 4-26 4 5-11 0-19-8-25.400z" fill="#467a36"/>'),''],[N('triangular-flag',74,46,50,4),'gira'],[P('wK',38,43,80,-6),'sobe']],
xeques:[[P('wK',50,54,88,0),'leva'],[crava(37,45,28,46),'fa'],[crava(63,42,152,46),'fb'],[crava(61,65,193,46),'fc']],
corrida:[[N('chequered-flag',78,27,48,8),'gira'],[P('wK',52,54,84,16),'dir'],[risco('M4 42H20M2 58H15M6 74H18'),'esq']],
perde:[[P('wKs',41,55,88,-68),'tomba'],[N('party-popper',75,34,52,0),'cresce']],
horda:[[P('bK',81,42,52,20),'dir'],[P('wP',21,42,58,10),'sobe.1'],[P('wP',48,38,58,12),'sobe.2'],[P('wP',30,66,70,12),'sobe'],[P('wP',61,68,70,14),'sobe.1']],
torpedo:[G('voa',N('rocket',49,63,82,30,{tira:[1,2,3],esc:'1,1.12'}),P('wP',52,35,62,-10))]
}}

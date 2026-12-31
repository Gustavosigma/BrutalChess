/* medidas em % da caixa: centro x, centro y, tamanho, giro. Cada modo é uma lista de camadas [desenho, movimento];
   ['g', movimento, camadas] agrupa. Regra (30/12): uma peça normal, sem rosto, e no máximo um objeto, menor e no canto */
module.exports=({N,P,D})=>{const G=(m,...c)=>['g',m,c.map(x=>[x])],SVG=b=>`<svg viewBox="0 0 100 100" style="left:0;top:0;width:100%;height:100%">${b}</svg>`,
 selo=(x,y,r,cor,b)=>SVG(`<circle cx="${x}" cy="${y}" r="${r}" fill="${cor}" stroke="#14191f" stroke-width="3"/>${b}`);
return{
exercito:[[P('wQ',30,57,60,-8),'esq'],[P('wQ',70,57,60,8),'dir'],[P('wQ',50,52,78),'']],
canibal:[[P('wN',42,49,94),''],[N('fork-and-knife',77,66,56,8),'gira']],
atirador:[[P('wB',40,49,94),''],[N('bullseye',75,70,46),'cresce']],
peoes:[[P('wP',29,49,86,9),'dir'],[P('bP',71,49,86,-9),'esq'],[N('crossed-swords',50,74,42,0,{css:'overflow:hidden'}),'cresce']],
brigada:[[P('wQ',29,53,66),'dir'],[P('bN',74,52,70),'esq']],
extincao:[[P('wR',38,48,92),''],[N('t-rex',74,68,52),'esq']],
atomico:[[N('collision',50,50,94),'estoura'],[P('wK',50,52,74),'treme']],
pato:[[P('wR',50,65,70),''],[D(50,26,44),'gira']],
nevoa:[[P('wN',50,46,92),''],[N('cloud',58,76,66),'dir']],
crazy:[G('balanca',SVG('<g stroke="#8a94a3" stroke-width="2" fill="none"><path d="M14 30L42 60M50 28V60M86 30L58 60"/></g><g stroke="#3a1d1f" stroke-width="2.4" stroke-linejoin="round"><path d="M12 31C14 11 31 3 50 3s36 8 38 28q-9-6-19 0q-9-6-19 0q-9-6-19 0q-10-6-19 0z" fill="#c9423f"/><path d="M31 31C31 15 40 5 50 3c10 2 19 12 19 28q-9-6-19 0q-10-6-19 0z" fill="#f1efeb"/></g>'),P('wN',50,68,62))],
escondida:[[P('wQ',50,50,94),''],[N('disguised-face',50,60,56,0,{so:[2,3,4,5,6,7,8,9,10,11,12],troca:{'#fde030':'#f3b88d','#f7c02b':'#dd9467','#4fc3f7':'#dfe9f2','#e1f5fe':'#ffffff'}}),'sobe']],
960:[[P('wR',42,47,92),''],[N('game-die',74,73,46,10),'gira']],
colina:[[SVG('<path d="M4 92C10 76 30 69 50 69s40 7 46 23c1 5-92 5-92 0z" fill="#5c8a4c"/><path d="M62 69.600C80 72 92 80 96 92c.5 3-12 4-26 4 5-11 0-20-8-26.400z" fill="#476f3b"/>'),''],[P('wK',50,42,82),'sobe']],
xeques:[[P('wK',42,49,94),''],[selo(75,72,21,'#d4451f','<path d="M64.500 66q1-4 5.500-4c7 0 7 8.500 0 9.500c8 0 8 10.500 0 10.500q-5 0-6-4.500M85 66.500v11M79.500 72h11" fill="none" stroke="#fff" stroke-width="3.400" stroke-linecap="round" stroke-linejoin="round"/>'),'cresce']],
corrida:[[N('chequered-flag',74,36,58,8),'gira'],[P('wK',42,50,92),'']],
perde:[[P('wKs',44,49,92,180),'tomba'],[selo(76,72,19,'#4f9a58','<path d="M67 72.500l6.500 6.500l11.500-13" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>'),'cresce']],
horda:[[P('wP',50,37,72),''],[P('wP',29,60,76),'esq'],[P('wP',71,60,76),'dir']],
torpedo:[G('voa',N('rocket',50,66,72,45,{tira:[1,2,3],esc:'1,1.2'}),P('wP',55,36,66))]
}}

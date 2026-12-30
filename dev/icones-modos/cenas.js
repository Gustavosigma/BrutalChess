/* medidas em % da caixa: centro x, centro y, tamanho, giro. Cada modo é uma lista de camadas [desenho, movimento];
   ['g', movimento, camadas] agrupa. Peça sem rosto: pedido do dono em 30/12 */
module.exports=({N,T,P,D})=>{const G=(m,...c)=>['g',m,c.map(x=>[x])],SVG=b=>`<svg viewBox="0 0 100 100" style="left:0;top:0;width:100%;height:100%">${b}</svg>`;
return{
exercito:[[P('wQ',50,57,88),'marcha'],[N('military-helmet',52,33,70,-2,{tira:[1,2,3,4,5,6,7,8,9,13]}),'capa']],
canibal:[[N('fork-and-knife-with-plate',50,76,104,0,{tira:[4,5,6,7,8,9,10,11],esc:'1.05,.5'}),''],[P('wN',50,45,76),'sobe'],[N('fork-and-knife',33,58,66,-8,{tira:[4,5,6,7]}),'bate1'],[N('fork-and-knife',67,58,66,8,{tira:[0,1,2,3]}),'bate2']],
atirador:[[P('wB',38,50,94),'recua'],[N('bow-and-arrow',64,58,54,45,{tira:[2,3,5,6]}),''],[N('bow-and-arrow',64,58,54,45,{tira:[0,1,4]}),'tiro']],
peoes:[G('choca1',P('wP',25,54,82),N('boxing-glove',38,54,32,82)),G('choca2',P('bP',75,54,82),N('boxing-glove',62,54,32,-82,{fx:1,css:'filter:hue-rotate(215deg) brightness(1.3)'}))],
brigada:[[P('wQ',29,55,68),'choca1'],[P('bN',73,54,70),'choca2']],
extincao:[[P('wR',34,50,86),'treme'],[N('t-rex',71,63,56),'morde']],
atomico:[[P('wK',38,50,94),'treme'],[N('droplet',13,20,13,12),'gota1'],[N('droplet',62,17,13,-12),'gota2'],[N('bomb',76,70,46),'cai']],
pato:[[P('wR',50,66,68),'amassa'],[D(50,27,46),'pula']],
nevoa:[[P('wN',50,44,92),'espia'],[N('cloud',34,76,58),'nuv1'],[N('cloud',72,80,50),'nuv2']],
crazy:[G('balanca',SVG('<g stroke="#8a94a3" stroke-width="1.5" fill="none"><path d="M7 37L43 66M28 35L46 66M50 34V66M72 35L54 66M93 37L57 66"/></g><g stroke="#3a1216" stroke-width="2" stroke-linejoin="round"><path d="M6 37C8 14 27 3 50 3s42 11 44 34q-11-7-22 0q-11-7-22 0q-11-7-22 0q-11-7-22 0z" fill="#e0323f"/><path d="M28 37C28 18 38 5 50 3c12 2 22 15 22 34q-11-7-22 0q-11-7-22 0z" fill="#fbf4e6"/><path d="M50 3v34" stroke-width="1.6"/></g><path d="M14 24C18 15 24 11 31 9" stroke="#ff7d85" stroke-width="2.6" fill="none" stroke-linecap="round"/>'),P('wN',50,73,52))],
escondida:[[P('wQ',50,50,96),'ladino1'],[N('disguised-face',50,60,66,0,{so:[2,3,4,5,6,7,8,9,10,11,12],troca:{'#fde030':'#f3b88d','#f7c02b':'#dd9467','#4fc3f7':'#dfe9f2','#e1f5fe':'#ffffff'}}),'ladino']],
960:[[P('wR',42,46,90),'sobe'],[N('game-die',74,74,44,10),'rola']],
colina:[[SVG('<path d="M3 90C8 74 28 66 50 66s42 8 47 24c1 5-94 5-94 0z" fill="#5f9f48"/><path d="M62 66.700C82 69 94 78 97 90c.5 3-12 4-27 4 5-11 1-21-8-27.300z" fill="#467a36"/>'),''],[N('triangular-flag',82,46,56),'bandeira'],[P('wK',38,44,74),'pula']],
xeques:[[P('wK',50,62,76),'treme'],[N('high-voltage',20,32,32,-8),'raio1'],[N('high-voltage',50,17,30),'raio2'],[N('high-voltage',80,32,32,8),'raio3']],
corrida:[[N('chequered-flag',75,28,46,6),'bandeira'],[P('bK',66,60,66,8),'corre2'],[P('wK',36,56,78,8),'corre'],[N('dashing-away',11,82,22),'fumo']],
perde:[[P('wQ',50,38,72),'salta'],[T('wrapped-gift',50,60,72,0,{css:'clip-path:inset(42% -9% -9% -9%)'}),''],[N('ribbon',50,68,42,0,{css:'filter:hue-rotate(22deg) saturate(1.3) brightness(.92)'}),'laco']],
horda:[[P('wP',22,40,58),'onda2'],[P('wP',78,40,58),'onda3'],[P('wP',50,34,58),'onda1'],[P('wP',34,66,66),'onda3'],[P('wP',66,66,66),'onda2']],
torpedo:[G('voa',N('rocket',50,65,76,45,{tira:[1,2,3],esc:'1,1.28'}),P('wP',55,37,60))]
}}

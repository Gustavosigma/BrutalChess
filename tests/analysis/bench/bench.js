/* Bench do classificador (sem motor: usa evals.json gerado por collect.js com Stockfish 18 NNUE).
   Roda a versão ANTES (commit BASE, padrão c12c506) e a ATUAL sobre as MESMAS avaliações e escreve tests/analysis/BENCH.md.
   Uso: node tests/analysis/bench/bench.js   [BASE=<commit>] */
const fs=require('fs'),path=require('path');const {loadCls,Chess}=require('./cls.js');
const BASE=process.env.BASE||'c12c506';
const G=require('./games.json').games,A=require('./acc_games.json').games,EV=JSON.parse(fs.readFileSync(path.join(__dirname,'evals.json'),'utf8'));
const V={antes:loadCls({git:BASE}),depois:loadCls()};
const VALS={p:1,n:3,b:3,r:5,q:9,k:0};
const pgnFix=p=>p.replace(/\]\s*\[/g,']\n[').replace(/\]\s*\n(?=\s*1\.)/,']\n\n');
function parse(pgn){const c=new Chess();if(!c.load_pgn(pgnFix(pgn)))throw new Error('pgn');const H=c.header(),h=c.history({verbose:true}),s=new Chess(H.FEN||undefined),fens=[s.fen()];for(const m of h){s.move(m);fens.push(s.fen())}return{H,moves:h,fens}}
const key=(i,m)=>(Math.floor(i/2)+1)+(i%2?'...':'.')+m.san;
function run(api,g){const e=EV[g.id];if(!e)return null;const P=parse(g.pgn);if(P.fens.join()!==e.fens.join())throw new Error('fens diferem '+g.id);
 const evs=e.evs.map(x=>x||{e:{cp:0},lines:[]});const F=api.feats(P.fens,P.moves,evs,e.book);const r=api.classifyCore(F,evs,e.elo,api.gameMode(P.H));return{...r,P}}
/* rótulos: fonte (pos/neg) + regra (recaptura, troca) + partida sem nenhum brilhante no Chess.com */
function labels(g,P){const L={};P.moves.forEach((m,i)=>{const k=key(i,m),s=g.labels[k];
 if(s)L[i]={y:s.startsWith('pos')?1:0,why:'fonte: '+s.slice(4)};
 else if(g.noBrilliant)L[i]={y:0,why:'Chess.com: 0 brilhantes nesta partida'};
 else if(i>0&&P.moves[i-1].captured&&P.moves[i-1].to===m.to&&m.captured)L[i]={y:0,why:'regra: recaptura'};
 else if(m.captured&&VALS[m.captured]>=VALS[m.piece]&&m.piece!=='k')L[i]={y:0,why:'regra: troca (captura peça de valor ≥)'}});return L}
const out={};const lines=[];
for(const [vn,api] of Object.entries(V)){let tp=0,fp=0,fn=0,tn=0;const det=[],cnt={};
 for(const g of G){const r=run(api,g);if(!r)continue;const L=labels(g,r.P);
  r.cls.forEach((c,i)=>{cnt[c]=(cnt[c]||0)+1;const lb=L[i],pb=c==='brilliant';if(pb||lb&&lb.y)det.push({g:g.id,mv:key(i,r.P.moves[i]),cls:c,lab:lb?(lb.y?'pos':'neg'):'–',why:lb?lb.why:'sem rótulo',l:r.det[i].l});
   if(!lb)return;if(lb.y&&pb)tp++;else if(lb.y)fn++;else if(pb)fp++;else tn++})}
 const P=tp/(tp+fp)||0,R=tp/(tp+fn)||0,F1=P+R?2*P*R/(P+R):0;out[vn]={tp,fp,fn,tn,P,R,F1,det,cnt};
 /* precisão vs Chess.com oficial (API) */
 const accs=[];for(const g of [...A,{id:'karol',pgn:G.find(x=>x.id==='karol').pgn,acc:{white:69.6,black:87.67},ratings:[279,296]}]){const r=run(api,g);if(!r)continue;accs.push({id:g.id,r:g.ratings,cc:[g.acc.white,g.acc.black],br:[r.acc.w,r.acc.b]})}
 out[vn].accs=accs}
const f2=x=>x.toFixed(2),f1=x=>x==null?'–':(+x).toFixed(1);
const accStat=(a,filt)=>{const d=[];a.filter(filt).forEach(x=>[0,1].forEach(k=>{if(x.br[k]!=null)d.push(x.br[k]-x.cc[k])}));return d.length?{n:d.length,mae:d.reduce((s,v)=>s+Math.abs(v),0)/d.length,bias:d.reduce((s,v)=>s+v,0)/d.length,gt10:d.filter(v=>Math.abs(v)>10).length}:null};
const md=[`# Bench do classificador — antes (${BASE}, v${V.antes.CLSV}) × depois (v${V.depois.CLSV})`,'',
`Gerado por \`tests/analysis/bench/bench.js\` em ${new Date().toISOString().slice(0,16).replace('T',' ')} UTC. Mesmas avaliações para as duas versões (\`evals.json\`, Stockfish 18 NNUE, pipeline da Revisão: MultiPV 2 em tudo + MultiPV 3 nas críticas, profundidade-alvo ${Object.values(EV)[0]?.depth}).`,
'Partidas, fontes e rótulos: `games.json` (cada rótulo cita a anotação publicada). Lances sem rótulo não entram em precisão/recall.','',
'## Brilhante: precisão / recall / F1 (só lances rotulados)','','| Versão | VP | FP | FN | VN | Precisão | Recall | F1 |','|---|---|---|---|---|---|---|---|',
...Object.entries(out).map(([k,o])=>`| ${k} | ${o.tp} | ${o.fp} | ${o.fn} | ${o.tn} | ${f2(o.P)} | ${f2(o.R)} | ${f2(o.F1)} |`),'',
'## Lances brilhantes previstos ou esperados','','| Partida | Lance | Rótulo | Por quê | Antes | Depois |','|---|---|---|---|---|---|'];
const M={};for(const [vn,o] of Object.entries(out))for(const d of o.det){const k=d.g+' '+d.mv;M[k]=M[k]||{...d,antes:'',depois:''};M[k][vn]=d.cls}
for(const [vn,o] of Object.entries(out))for(const g of G){}/* preenche a classe da outra versão quando o lance só apareceu numa */
const cl={};for(const vn of Object.keys(V)){cl[vn]={};for(const g of G){const r=run(V[vn],g);if(r)r.cls.forEach((c,i)=>cl[vn][g.id+' '+key(i,r.P.moves[i])]=c)}}
for(const [k,d] of Object.entries(M))md.push(`| ${d.g} | ${d.mv} | ${d.lab} | ${d.why} | ${cl.antes[k]} | ${cl.depois[k]} |`);
md.push('','## Contagem de classes no bench (todos os lances, '+Object.values(out.depois.cnt).reduce((a,b)=>a+b,0)+')','','| Classe | Antes | Depois |','|---|---|---|');
for(const k of [...new Set([...Object.keys(out.antes.cnt),...Object.keys(out.depois.cnt)])])md.push(`| ${k} | ${out.antes.cnt[k]||0} | ${out.depois.cnt[k]||0} |`);
{const T=[],NM={tricky:'Complicado',miss:'Perdeu chance',brilliant:'Brilhante'};for(const g of [...G,...A]){const r=run(V.depois,g),r0=run(V.antes,g);if(r)r.cls.forEach((c,i)=>{const isA=g.id.startsWith('acc');if(c==='tricky'||c==='miss'||isA&&(c==='brilliant'||r0.cls[i]==='brilliant'))T.push(`| ${g.id} | ${key(i,r.P.moves[i])} | ${r0.cls[i]} → ${NM[c]||c} | ${c==='tricky'?r.det[i].thr:'–'} | ${r.det[i].l.toFixed(3)} |`)})}
 md.push('','## Complicado e Perdeu chance (todas as partidas) e Brilhante nas partidas da API (sem rótulo)','','Não há rótulo público lance a lance para essas classes: a API do Chess.com não traz a classificação de cada lance. A lista é para conferência manual.','','| Partida | Lance | Antes → depois | Ameaça | Perda PE |','|---|---|---|---|---|',...T)}
md.push('','## Precisão × Chess.com (CAPS2 oficial da API pública)','','| Grupo | n | Antes: erro médio (viés) | Depois: erro médio (viés) | Antes >10 pts | Depois >10 pts |','|---|---|---|---|---|---|');
for(const [nm,fl] of [['todos',x=>1],['rating < 1000',x=>x.r[0]<1000],['rating ≥ 2500',x=>x.r[0]>=2500]]){const a=accStat(out.antes.accs,fl),b=accStat(out.depois.accs,fl);if(a&&b)md.push(`| ${nm} | ${a.n} | ${f1(a.mae)} (${a.bias>=0?'+':''}${f1(a.bias)}) | ${f1(b.mae)} (${b.bias>=0?'+':''}${f1(b.bias)}) | ${a.gt10} | ${b.gt10} |`)}
md.push('','| Partida | Ratings | Chess.com B/P | Antes B/P | Depois B/P |','|---|---|---|---|---|');
out.depois.accs.forEach((x,j)=>{const a=out.antes.accs[j];md.push(`| ${x.id} | ${x.r.join('/')} | ${x.cc.map(f1).join(' / ')} | ${a.br.map(f1).join(' / ')} | ${x.br.map(f1).join(' / ')} |`)});
md.push('','## O que mudou no Brilhante (v4 → v5) e por quê','',
'- **Sacrifício depois da melhor resposta** (`sacKeep`): a peça oferecida tem que continuar en prise depois da melhor resposta do motor (recusa) ou, se for tomada, o material não pode voltar no nosso lance seguinte. Troca e combinação de recuperação imediata deixam de contar.',
'- **A resposta da partida não decide mais**: a v4 media o "sacrifício" também pela continuação jogada, então uma resposta ruim do rival criava brilhante (ex.: 13.Txd7 da Ópera: a melhor resposta, 13...Cxd7, deixa 14.Bxe7 recuperar; a partida seguiu 13...Txd7). Agora a continuação da partida só entra quando não há linha do motor.',
'- **Peça deixada en prise** (`leftHang`): uma peça que já estava atacada, podia fugir para casa segura e foi deixada lá conta como oferta (17...Be6!! de Fischer). Sem saída segura não conta (peça presa não é sacrifício); em xeque nada conta.',
'- **Posição não perdida depois** (PE ≥ 0,40; antes 0,48): 0,48 barrava sacrifícios corretos em posição igual (24.Txd4!! de Kasparov, PE 0,47).',
'- Sem casos especiais por partida: as regras são as mesmas para todo lance.','',
'## Limites deste bench','',
`- Amostra pequena: ${out.depois.tp+out.depois.fn} positivos rotulados. Precisão e recall têm intervalo largo; servem para ver regressões, não para afirmar paridade com o Chess.com.`,
'- Os rótulos positivos são anotações humanas (Wikipedia), não a classificação do Chess.com, que não é pública lance a lance. Os FN que sobram são, em geral, discordância de definição: 18.Bd6 da Imortal é erro grave para o motor; 22.Df6+ vem com mate em 2 já garantido (posição decidida); 10.Cxb5 da Ópera entrega cavalo por 2 peões (sacrifício líquido <2); 19.e5 da Imortal perde 0,044 PE (não é o melhor nem quase).',
'- Os negativos por regra (recaptura e troca) são verdade por definição; os outros negativos vêm de "?", "??" e "?!" publicados.',
'- Brilhantes previstos **sem rótulo** (lista acima) não entram em precisão/recall. Vários têm "!" na fonte (11.Tg1 da Imortal, 30...Dc4 de Topalov), mas sem a palavra "sacrifício".');
fs.writeFileSync(path.join(__dirname,'..','BENCH.md'),md.join('\n')+'\n');
fs.writeFileSync(path.join(__dirname,'bench_result.json'),JSON.stringify(Object.fromEntries(Object.entries(out).map(([k,o])=>[k,{tp:o.tp,fp:o.fp,fn:o.fn,tn:o.tn,P:o.P,R:o.R,F1:o.F1,cnt:o.cnt}])),null,1));
for(const [k,o] of Object.entries(out))console.log(k,`VP ${o.tp} FP ${o.fp} FN ${o.fn} VN ${o.tn} P ${f2(o.P)} R ${f2(o.R)} F1 ${f2(o.F1)}`,JSON.stringify(o.cnt));

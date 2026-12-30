/* Compara os selos do classificador com os do Chess.com em partidas públicas (cc_public.json), sem motor.
   As regras só podem ser ajustadas olhando as partidas "ajustar"; as "conferir" dizem se a mudança vale fora delas.
   Uso: node tests/analysis/bench/ccbench.js [commit para comparar] */
const fs=require('fs'),path=require('path');const {loadCls,Chess}=require('./cls.js');
const J=require('./cc_public.json').games,E=JSON.parse(fs.readFileSync(path.join(__dirname,'evals.json'),'utf8'));
const G=J.map(g=>{const e=g.evs?g:E[g.id],c=new Chess(),fens=[c.fen()],moves=e.san.map(s=>{const m=c.move(s);fens.push(c.fen());return m});
 const hi=Math.max(e.elo.w,e.elo.b);return{g,e,fens,moves,faixa:hi<1200?'até 1200':hi<2300?'1200 a 2300':'mestres'}});
const same=k=>k==='excellent'?'best':k,SEL=['brilliant','great','miss','mistake','blunder','inaccuracy'];
function run(api){const S={},per={},fake=[];let near=0;
 for(const x of G){const F=api.clsFeats(x.fens,x.moves,x.e.evs,x.e.book),R=api.classifyCore(F,x.e.evs,x.e.elo,x.e.mode);
  R.cls.forEach((k,i)=>{const cc=x.g.cc[i];if(cc==='forced')return;
   for(const key of [x.faixa,x.g.uso]){const s=S[key]=S[key]||{n:0,ig:0,jun:0};s.n++;if(k===cc)s.ig++;if(same(k)===same(cc))s.jun++}
   for(const q of SEL){const r=per[q]=per[q]||[0,0,0];if(k===q&&cc===q)r[0]++;else if(k===q)r[1]++;else if(cc===q)r[2]++}
   if(cc!=='brilliant'){if(R.det[i]&&R.det[i].l<=.03&&(F[i].off||F[i].sac>=2||F[i].give>=2))near++;if(k==='brilliant')fake.push(`${x.g.id} ${x.e.san[i]} (${cc})`)}})}
 return{S,per,near,fake}}
if(require.main===module){const pc=(a,b)=>(100*a/b).toFixed(1)+'%';
 for(const [n,api] of [...(process.argv[2]?[[process.argv[2],loadCls({git:process.argv[2]})]]:[]),['atual',loadCls()]]){const r=run(api);console.log(`\n${n} (v${api.CLSV})`);
  for(const k in r.S)console.log(' ',k.padEnd(12),pc(r.S[k].ig,r.S[k].n),'iguais ·',pc(r.S[k].jun,r.S[k].n),'juntando Melhor e Excelente ·',r.S[k].n,'lances');
  console.log('  iguais/só nosso/só deles:',SEL.map(q=>q+' '+r.per[q].join('/')).join(' · '));
  console.log(`  parecem brilhante e não são: ${r.near}; marcados por engano: ${r.fake.length}${r.fake.length?' → '+r.fake.join(', '):''}`)}}
module.exports={run,G};

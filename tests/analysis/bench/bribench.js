/* Brilhante × não brilhante em sacrifícios de partidas públicas revisadas no Chess.com (brilhantes.json), sem motor.
   Cada linha traz o lance anterior, porque a regra olha se a peça já estava oferecida e se foi retomada.
   Uso: node tests/analysis/bench/bribench.js [commit para comparar] */
const {loadCls}=require('./cls.js');const B=require('./brilhantes.json').linhas;
const ev=x=>x==null?null:typeof x==='string'?{m:+x.slice(1)}:{cp:x};
function run(A){const r={certos:0,mais:[],faltam:[],n:B.length};for(const [f0,u0,u1,rt,e0,e1,e2,alt,best,of] of B){
  const c=new A.Chess(f0),fens=[f0],ms=[];for(const u of [u0,u1]){ms.push(c.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]||undefined}));fens.push(c.fen())}
  const L=(e,pv)=>({e:ev(e),pv}),evs=[{e:ev(e0),best:'',lines:[L(e0,[])]},{e:ev(e1),best,lines:[L(e1,[best])].concat(alt==null?[]:[L(alt,[])])},{e:ev(e2),best:'',lines:[L(e2,[])]}];
  const nosso=A.classifyCore(A.clsFeats(fens,ms,evs,[0,0]),evs,{w:rt,b:rt},'rapid').cls[1]==='brilliant',deles=of==='brilliant';
  if(nosso&&deles)r.certos++;else if(nosso)r.mais.push(ms[1].san+' '+fens[1]);else if(deles)r.faltam.push(ms[1].san+' '+fens[1])}
 return r}
if(require.main===module)for(const [n,A] of [...(process.argv[2]?[[process.argv[2],loadCls({git:process.argv[2]})]]:[]),['atual',loadCls()]]){const r=run(A);
 console.log(`\n${n} (v${A.CLSV}): ${r.n} sacrifícios · iguais ${r.certos} · a mais ${r.mais.length} · faltando ${r.faltam.length}`);for(const x of r.mais)console.log('  a mais   ',x);for(const x of r.faltam)console.log('  faltando ',x)}
module.exports={run};

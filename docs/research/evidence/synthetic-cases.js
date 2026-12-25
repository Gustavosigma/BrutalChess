/* Audit evidence, sections 9.1, 9.2 and 10. Run from the repository root: node docs/research/evidence/synthetic-cases.js
   Calls the real rule functions of dev/index.full.html with INVENTED evaluations. It tests logic, not chess strength. */
const {loadCls,Chess}=require('../../../tests/analysis/bench/cls.js');const A=loadCls();
const mk=(fen,uci,pv,cp,cpN)=>{const c=new Chess(fen);const m=c.move({from:uci.slice(0,2),to:uci.slice(2,4),promotion:'q'});const F2=c.fen();
 const evs=[{e:{cp},best:uci,lines:[{e:{cp},pv:[uci]}]},{e:{cp:cpN},best:pv[0],lines:[{e:{cp:cpN},pv}]}];
 const F=A.clsFeats([fen,F2],[m],evs,[0]);const R=A.classifyCore(F,evs,{w:1500,b:1500},'rapid');return {san:m.san,sac:F[0].sac,sk:F[0].sk,cls:R.cls[0],cf:R.det[0].cf}};
console.log('9.2 temporary queen sacrifice',mk('6rk/pp3p1p/2q5/3N4/6Q1/8/PP3PPP/6K1 w - - 0 1','g4g8',['h8g8','d5e7','g8f8','e7c6'],300,300));
console.log('9.1 pawn attacks bishop, square protected',mk('r2qkb1r/ppp1pppp/2n2n2/3p3b/3P4/4PN1P/PPP2PP1/RNBQKB1R w KQkq - 0 1','g2g4',['h5g6','f3e5'],20,20));
console.log('9.3 exchange sacrifice',mk('2r2rk1/pp1qppbp/3p1np1/8/3NP3/2N1BP2/PPPQ2PP/2KR3R b - - 0 1','c8c3',['b2c3','f6e4'],-40,-40));
console.log('10 missing evaluation',mk('r2qkb1r/ppp1pppp/2n2n2/3p3b/3P4/4PN1P/PPP2PP1/RNBQKB1R w KQkq - 0 1','g2g4',['h5g6'],undefined,undefined));
// variantes nas partidas reais

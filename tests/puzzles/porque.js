/* Confere as explicações dos puzzles contra o chess.js. Uso: node tests/puzzles/porque.js [quantos] */
const fs=require('fs'),path=require('path'),R=path.join(__dirname,'../..');
const {Chess}=require(R+'/chess.min.js');global.Chess=Chess;const {porque}=require(R+'/dev/porque.js');
const N=+process.argv[2]||4000;let sd=20261224;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
const all=[];for(const f of fs.readdirSync(R+'/pz'))if(/^b\d+\.json$/.test(f))all.push(...JSON.parse(fs.readFileSync(R+'/pz/'+f)));
const NM={peão:'p',cavalo:'n',bispo:'b',torre:'r',dama:'q',rei:'k'},V={p:1,n:3,b:3,r:5,q:9};
let ok=0,bad=[],nulo=0,claims=0;const fail=(p,x,w)=>bad.push(w+' | '+x.l.join(' ')+' | '+x.h);
/* geometria escrita à parte da do dev/porque.js: a peça de a alcança b com o caminho livre? */
const alcanca=(c,a,b)=>{const p=c.get(a);if(!p||a===b)return false;const x=b.charCodeAt(0)-a.charCodeAt(0),y=b[1]-a[1],X=Math.abs(x),Y=Math.abs(y);
 if(p.type==='n')return X*Y===2;if(p.type==='k')return X<2&&Y<2;if(p.type==='p')return X===1&&y===(p.color==='w'?1:-1);
 if(!((p.type!=='b'&&(!x||!y))||(p.type!=='r'&&X===Y)))return false;const n=Math.max(X,Y);for(let k=1;k<n;k++)if(c.get(String.fromCharCode(a.charCodeAt(0)+x/n*k)+(+a[1]+y/n*k)))return false;return true};
const casas=[];for(const f of'abcdefgh')for(let r=1;r<9;r++)casas.push(f+r);
for(let i=0;i<N;i++){const p=all[Math.floor(rnd()*all.length)],g=new Chess(p[0]),u=p[1].split(' '),mv=(c,x)=>c.move({from:x.slice(0,2),to:x.slice(2,4),promotion:x[4]||'q'});mv(g,u[0]);const f0=g.fen(),s=f0.split(' ')[1],x=porque(f0,u.slice(1),p[3]);if(!x){nulo++;continue}
 const fens=[f0];for(const y of u.slice(1)){mv(g,y);fens.push(g.fen())}const h=x.h.replace(/<\/?b>/g,'');
 if(/undefined|NaN|null/.test(x.t+h)||/\s{2}/.test(h))fail(p,x,'texto');
 if(/^Mate (em|de|abafado)/.test(x.t)!==g.in_checkmate())fail(p,x,'mate');
 let m;for(const re=/(?:O|A) (peão|cavalo|bispo|torre|dama|rei) em ([a-h][1-8]) ataca ao mesmo tempo (.+?)\./g;m=re.exec(h);){claims++;const al=[...m[3].matchAll(/(cavalo|bispo|torre|dama|rei) de ([a-h][1-8])/g)];if(al.length<2||!fens.some(f=>{const c=new Chess(f),a=c.get(m[2]);return a&&a.type===NM[m[1]]&&a.color===s&&al.every(z=>{const b=c.get(z[2]);return b&&b.type===NM[z[1]]&&b.color!==s&&alcanca(c,m[2],z[2])})}))fail(p,x,'garfo')}
 for(const re=/(?:O|A) (cavalo|bispo|torre|dama) de ([a-h][1-8]) estava sem defesa/g;m=re.exec(h);){claims++;if(!fens.some(f=>{const c=new Chess(f),a=c.get(m[2]);return a&&a.type===NM[m[1]]&&a.color!==s&&!casas.some(q=>{const z=c.get(q);return z&&z.color!==s&&alcanca(c,q,m[2])})}))fail(p,x,'defesa')}
 for(const re=/(?:O|A) (cavalo|bispo|torre|dama) de ([a-h][1-8]) não pode sair da linha/g;m=re.exec(h);){claims++;if(!fens.some(f=>{const c=new Chess(f),a=c.get(m[2]);if(!a||a.type!==NM[m[1]]||a.color===s)return false;const k=casas.find(q=>{const z=c.get(q);return z&&z.type==='k'&&z.color!==s});c.remove(m[2]);const so=casas.some(q=>{const z=c.get(q);return z&&z.color===s&&'brq'.includes(z.type)&&alcanca(c,q,k)});return so}))fail(p,x,'cravada')}
 const r=h.match(/ganha (.+)\.$/i);if(r){claims++;const pt=f=>{let a=0;for(const c of f.split(' ')[0]){const l=c.toLowerCase();if(V[l])a+=(c===l?'b':'w')===s?V[l]:-V[l]}return a};if(pt(fens[fens.length-1])<=pt(f0))fail(p,x,'material')}
 ok++}
console.log(`${ok} explicações, ${nulo} sem explicação, ${claims} afirmações conferidas, ${bad.length} erradas`);bad.slice(0,12).forEach(b=>console.log('  ERRO',b));process.exit(bad.length||nulo>N*.02?1:0);

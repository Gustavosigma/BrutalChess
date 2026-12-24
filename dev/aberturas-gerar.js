/* Lê dev/aberturas.txt e gera dev/aberturas.js: posição → nome e ideia da abertura.
   Uso: node dev/aberturas-gerar.js   (falha se algum lance for ilegal ou se a mesma posição tiver dois nomes) */
const fs=require('fs'),path=require('path'),{Chess}=require('../chess.min.js');
const chave=f=>{const p=f.split(' ');let h=2166136261;for(const c of p[0]+p[1]){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return (h>>>0).toString(36)};
const L=fs.readFileSync(path.join(__dirname,'aberturas.txt'),'utf8').split('\n').filter(l=>l&&l[0]!=='#'),K={},N=[],S={},de={};let erros=0;
for(const l of L){const [m,n,d='']=l.split('|'),c=new Chess();let ok=1;for(const s of m.split(' ')){const r=c.move(s);if(!r||r.san!==s){console.error('lance ilegal ou mal escrito:',s,'em',l);ok=0;erros++;break}}if(!ok)continue;
 const k=chave(c.fen()),v=n+'|'+d;if(de[k]&&de[k].f!==c.fen().split(' ').slice(0,2).join()){console.error('chave repetida',l);erros++}if(de[k]&&de[k].n!==n){console.error('dois nomes para a mesma posição:',de[k].l,'×',l);erros++}de[k]={n,l,f:c.fen().split(' ').slice(0,2).join()};let i=N.indexOf(v);if(i<0)i=N.push(v)-1;K[k]=i;S[m]=i;if(d.length>62)console.error('ideia longa',d.length,l)}
if(erros)process.exit(1);
fs.writeFileSync(path.join(__dirname,'aberturas.js'),`/* gerado por dev/aberturas-gerar.js a partir de dev/aberturas.txt; não editar à mão */
(()=>{const K=${JSON.stringify(K)},N=${JSON.stringify(N)},S=${JSON.stringify(S)};
const chave=f=>{const p=f.split(' ');let h=2166136261;for(const c of p[0]+p[1]){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return (h>>>0).toString(36)};
/* recebe a partida em SAN e devolve a última abertura reconhecida: {n: nome, d: ideia, p: lance em que apareceu, t: ainda está na posição do livro} */
let M=[],R=[],C=null;
window.abertura=san=>{const n=Math.min(san.length,24);let i=0;while(i<n&&i<M.length&&M[i]===san[i])i++;
 if(!C||i<M.length){C=new Chess();M=[];R=R.slice(0,i);for(let k=0;k<i;k++){C.move(san[k]);M.push(san[k])}}
 for(;i<n;i++){if(!C.move(san[i]))break;M.push(san[i]);const x=K[chave(C.fen())],v=x==null?null:N[x].split('|');R[i]=v?{n:v[0],d:v[1],p:i+1}:R[i-1]||null}
 const r=R[Math.min(n,R.length)-1];return r?{...r,t:r.p===san.length}:null};
/* só o nome e só pela ordem dos lances: barato o bastante para listas longas */
window.aberturaSan=san=>{for(let k=Math.min(san.length,18);k;k--){const x=S[san.slice(0,k).join(' ')];if(x!=null)return N[x].split('|')[0]}return''}})();
`);console.log(L.length+' linhas, '+N.length+' textos,',fs.statSync(path.join(__dirname,'aberturas.js')).size,'bytes');

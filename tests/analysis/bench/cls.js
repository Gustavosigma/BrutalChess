/* Carrega o classificador puro direto da fonte única (dev/index.full.html, entre CLS:BEGIN e CLS:END) em Node, com chess.js.
   loadCls()            → versão atual do arquivo
   loadCls({git:'REV'}) → versão de um commit (para o "antes" do bench). Commits anteriores à v5 não têm os marcadores:
                          aí o trecho vai de "Revisão V2: Pontos Esperados" até "function classify(D)" (bookNet/anElo vêm junto e não são usados). */
const fs=require('fs'),path=require('path'),{execSync}=require('child_process');
const ROOT=path.join(__dirname,'..','..','..');
const Chess=new Function(fs.readFileSync(path.join(ROOT,'chess.min.js'),'utf8')+';return Chess')();
function loadCls(o={}){const src=o.git?execSync(`git show ${o.git}:dev/index.full.html`,{cwd:ROOT,maxBuffer:1<<28}).toString():fs.readFileSync(path.join(ROOT,'dev/index.full.html'),'utf8');
 let a=src.indexOf('/*==CLS:BEGIN=='),b=src.indexOf('/*==CLS:END==*/'),code;
 if(a>=0&&b>a)code=src.slice(a,b);
 else{a=src.indexOf('/* ===== Revisão V2: Pontos Esperados');b=src.indexOf('function classify(D)');code=src.slice(a,b)}
 if(a<0||b<0)throw new Error('classificador não encontrado');
 const stub='const VAL={p:1,n:3,b:3,r:5,q:9,k:0},isBook=()=>false,fkey=f=>f,localStorage={getItem:()=>null,setItem(){}};';
 const api=new Function('Chess',stub+code+';return {classifyCore,gameMode,calculateExpectedPoints,epS,WPL,accGame:typeof accGame!=="undefined"?accGame:null,ACCP:typeof ACCP!=="undefined"?ACCP:0,ACCK:typeof ACCK!=="undefined"?ACCK:0,sacInfo,seeSq,'+
  'CLSV:typeof CLSV!=="undefined"?CLSV:null,clsFeats:typeof clsFeats!=="undefined"?clsFeats:null,anFeats:typeof anFeats!=="undefined"?anFeats:null,'+
  'leftHang:typeof leftHang!=="undefined"?leftHang:null,trkThreat:typeof trkThreat!=="undefined"?trkThreat:null,sacKeep:typeof sacKeep!=="undefined"?sacKeep:null,sacGiven:typeof sacGiven!=="undefined"?sacGiven:null}')(Chess);
 /* feats(fens,moves,evs,book): mesma assinatura para as duas versões */
 api.feats=(fens,moves,evs,book)=>{if(api.clsFeats)return api.clsFeats(fens,moves,evs,book);const F=api.anFeats({fens,moves,evs,bkN:null});F.forEach((f,i)=>f.book=book&&book[i]?1:0);return F};
 api.Chess=Chess;return api}
module.exports={loadCls,Chess,ROOT};

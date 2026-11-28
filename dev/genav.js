const {createAvatar}=require('@dicebear/core');const c=require('@dicebear/collection');const fs=require('fs');const path=require('path');
const SP=__dirname;const OUTF=path.join(__dirname,'..','avatars.json');
// id, head, hairColor, skin, accessory, facialHair, clothColor, bg, faces(n,h,s,t)
const P=[
['lia','bun2','c93305','ffdbb4',null,null,'e279c7','f4a6c8',['smile','lovingGrin1','concerned','explaining']],
['nina','buns','4a312c','edb98a','glasses5',null,'ffcf77','f3c77a',['cheeky','smileBig','concernedFear','explaining']],
['tonho','flatTop','2c1b18','d08b5b',null,null,'e78276','f0997a',['driven','smileLOL','angryWithFang','suspicious']],
['bia','longCurly','2c1b18','ae5d29',null,null,'78e185','8fd6a0',['smile','smileTeethGap','concerned','explaining']],
['caio','hatHip','4a312c','edb98a','sunglasses',null,'9ddadb','8fc7d8',['cheeky','smileLOL','hectic','suspicious']],
['ze','grayShort','e8e1e1','d08b5b',null,'moustache4','fdea6b','e6cf8a',['old','smileBig','tired','solemn']],
['carla','longBangs','c93305','ffdbb4','glasses4',null,'e78276','e98d8d',['contempt','smileBig','concerned','suspicious']],
['neide','grayBun','e8e1e1','edb98a','glasses',null,'e279c7','d9a6d6',['calm','lovingGrin2','concerned','old']],
['duda','mediumBangs2','724133','ffdbb4',null,null,'8fa7df','9fb4e6',['smile','smileBig','concernedFear','explaining']],
['rafa','mohawk','a55728','edb98a',null,'goatee1','ffcf77','f2b36f',['driven','smileLOL','rage','cheeky']],
['leo','medium3','4a312c','ffdbb4','glasses3',null,'8fa7df','93b7e0',['explaining','smileBig','concerned','suspicious']],
['marta','bangs','724133','edb98a','glasses2',null,'9ddadb','9fd3cf',['calm','smile','concerned','solemn']],
['edu','short2','d6b370','ffdbb4','glasses5','full3','8fa7df','a3b6d9',['calm','smileBig','concerned','suspicious']],
['jade','long','2c1b18','edb98a',null,null,'2c1b18','b9a1e6',['driven','cheeky','veryAngry','suspicious']],
['yuki','mediumStraight','2c1b18','ffdbb4',null,null,'e279c7','e6a7da',['serious','smileBig','concernedFear','suspicious']],
['fernanda','longAfro','2c1b18','694d3d',null,null,'ffcf77','f0c56f',['contempt','lovingGrin1','concerned','driven']],
['dante','dreads2','2c1b18','694d3d','sunglasses2','goatee2','e78276','f08f6c',['driven','smileLOL','rage','suspicious']],
['omar','afro','2c1b18','ae5d29',null,'full','78e185','95cfa0',['calm','smileBig','concerned','explaining']],
['lucia','grayMedium','e8e1e1','edb98a','glasses',null,'8fa7df','a7b9e8',['serious','smile','concerned','explaining']],
['gustavo','pomp','4a312c','d08b5b',null,'full2','9ddadb','8fd0d6',['serious','cheeky','concerned','suspicious']],
['helena','hijab','2c1b18','d08b5b',null,null,'2c1b18','c79ad1',['solemn','smile','concerned','suspicious']],
['ivan','noHair2','e8e1e1','ffdbb4',null,'full4','8fa7df','9ab0c8',['serious','smile','tired','solemn']],
['sofia','mediumBangs3','c93305','ffdbb4',null,null,'e78276','e99b9b',['contempt','cheeky','concerned','driven']],
['hugo','short5','2c1b18','ae5d29','glasses2','moustache7','2c1b18','d2b06d',['contempt','smile','concerned','solemn']],
['coach','grayShort','e8e1e1','edb98a','glasses','full','8fa7df','a9c3e8',['calm','smileBig','concerned','explaining']],
['l_napoleao','short3','2c1b18','ffdbb4',null,null,'2c1b18','8fa7df',['contempt','smile','concerned','driven']],
['l_einstein','grayMedium','e8e1e1','ffdbb4',null,'moustache4','8fa7df','a7b9e8',['explaining','smileLOL','awe','eyesClosed']],
['l_tesla','short4','2c1b18','edb98a',null,'moustache1','2c1b18','7fb3d5',['serious','smile','concerned','suspicious']],
['l_davinci','long','e8e1e1','edb98a',null,'full4','e78276','d8a37a',['calm','smile','concerned','explaining']],
['l_beethoven','medium2','724133','ffdbb4',null,null,'2c1b18','b9a1e6',['serious','smileBig','veryAngry','solemn']],
['l_sherlock','short2','4a312c','ffdbb4','glasses5',null,'9ddadb','8fb5a8',['suspicious','cheeky','concerned','explaining']],
['l_musashi','bun','2c1b18','edb98a',null,'goatee2','e78276','c96b6b',['driven','smile','angryWithFang','serious']],
['l_dumont','short1','2c1b18','edb98a',null,'moustache3','fdea6b','e6cf8a',['calm','smileBig','concerned','explaining']],
['l_vlad','long','2c1b18','ffdbb4',null,'moustache6','e78276','8a3b4a',['contempt','angryWithFang','concerned','suspicious']],
['l_suntzu','bun2','2c1b18','edb98a',null,'goatee2','ffcf77','d2b06d',['solemn','smile','concerned','eyesClosed']],
['l_morphy','short3','4a312c','ffdbb4',null,'moustache2','8fa7df','93b7e0',['calm','smileBig','concerned','suspicious']],
['l_capa','pomp','2c1b18','d08b5b',null,null,'2c1b18','7da3c9',['cheeky','smile','concerned','serious']],
['l_alekhine','shaved1','d6b370','ffdbb4','glasses5',null,'2c1b18','9ab0c8',['driven','smile','rage','suspicious']],
['l_viking','flatTopLong','d6b370','ffdbb4',null,'full3','8fa7df','6f93c8',['cheeky','smileBig','concerned','calm']],
['l_don','grayShort','e8e1e1','d08b5b',null,'moustache5','2c1b18','6b5a4a',['contempt','smile','veryAngry','solemn']],
['l_prof','short2','2c1b18','ffdbb4','glasses2','full2','e78276','b85b5b',['calm','smileBig','concerned','explaining']],
['l_ki','mohawk','f59797','ffdbb4',null,null,'ffcf77','f0a55c',['driven','smileLOL','angryWithFang','hectic']],
['l_shinobi','bangs2','2c1b18','edb98a',null,null,'2c1b18','5f6d8a',['serious','cheeky','concernedFear','suspicious']],
['l_sigma','pomp','2c1b18','edb98a','sunglasses2','full2','2c1b18','3d4f66',['contempt','cheeky','serious','solemn']],
['l_npc','noHair1','2c1b18','edb98a',null,null,'9ddadb','8a949e',['blank','blank','blank','blank']],
['l_farmer','twists','2c1b18','694d3d','sunglasses',null,'78e185','5f9e7a',['cheeky','smileLOL','contempt','driven']],
// irados (profile)
['u_shades','short1','2c1b18','edb98a','sunglasses','goatee1','2c1b18','f0b25c',['cheeky','smileBig','contempt','suspicious']],
['u_mohawk','mohawk2','c93305','ffdbb4','sunglasses2',null,'e78276','e98d6c',['driven','smileLOL','rage','contempt']],
['u_dread','dreads1','2c1b18','694d3d','sunglasses',null,'78e185','7fd09a',['cheeky','smileLOL','contempt','driven']],
['u_beard','shaved2','4a312c','d08b5b',null,'full4','2c1b18','a3a3c2',['serious','smileBig','contempt','solemn']],
['u_queen','longAfro','2c1b18','ae5d29','sunglasses2',null,'e279c7','e4a1d8',['contempt','lovingGrin1','driven','cheeky']],
['u_punk','bangs2','f59797','ffdbb4','eyepatch',null,'2c1b18','f2a3a3',['angryWithFang','smileLOL','rage','cheeky']],
['u_cool','hatBeanie','2c1b18','edb98a','glasses4','moustache2','9ddadb','8fc7d8',['calm','smileBig','contempt','suspicious']],
['u_boss','pomp','2c1b18','ffdbb4','sunglasses','full2','2c1b18','d8c08a',['contempt','smile','serious','driven']],
['u_twist','twists2','2c1b18','694d3d',null,null,'fdea6b','e7d277',['cheeky','smileTeethGap','contempt','driven']],
['u_monster','noHair1','2c1b18','ae5d29',null,null,'e78276','c96b6b',['monster','smileLOL','veryAngry','cyclops']],
];
const mix=(h,t)=>{const a=parseInt(h,16),b=0x1a1715;const f=s=>Math.round(((a>>s)&255)*(1-t)+((b>>s)&255)*t);return [16,8,0].map(s=>f(s).toString(16).padStart(2,'0')).join('')};
const out=fs.existsSync(OUTF)?JSON.parse(fs.readFileSync(OUTF,'utf8')):{};const K=['n','h','s','t'];
for(const [id,head,hc,skin,acc,fh,cc,bg,faces] of P){out[id]={};K.forEach((k,i)=>{const o={seed:id,head:[head],headContrastColor:[hc],skinColor:[skin],clothingColor:[cc],face:[faces[i]],accessoriesProbability:acc?100:0,facialHairProbability:fh?100:0,maskProbability:0,backgroundColor:[mix(bg,.25),mix(bg,.62)],backgroundType:['gradientLinear'],backgroundRotation:[160],scale:92,translateY:4};if(acc)o.accessories=[acc];if(fh)o.facialHair=[fh];
 out[id][k]='data:image/svg+xml;utf8,'+encodeURIComponent(createAvatar(c.openPeeps,o).toString())})}
for(const [id,seed,bg,bc] of [['r2','R2-Xeque','c4b5fd','1e88e5'],['turbo','TurboFish-9','fca5a5','546e7a'],['skynet','Neuron-X','93c5fd','26a69a'],['glitch','Glitch','f9a8d4','8e24aa']]){out[id]={};for(const k of K){const o={seed,backgroundColor:[mix(bg,.45),mix(bg,.82)],backgroundType:['gradientLinear'],backgroundRotation:[150],baseColor:[bc],mouth:[k==='s'?'grill03':k==='h'?'smile01':'bite']};out[id][k]='data:image/svg+xml;utf8,'+encodeURIComponent(createAvatar(c.bottts,o).toString())}}
// portraits (legends + aura statues) and memes (emoji)
const b64=f=>'data:image/'+(f.endsWith('.png')?'png':'webp')+';base64,'+fs.readFileSync(f).toString('base64');

if(fs.existsSync(SP+'/emo2'))for(const f of fs.readdirSync(SP+'/emo2').filter(f=>f.endsWith('.webp'))){const id='e_'+f.slice(0,-5);const u=b64(SP+'/emo2/'+f);out[id]={n:u}}
fs.writeFileSync(OUTF,JSON.stringify(out));
let html='<body style="margin:0;background:#1d1a17;display:flex;flex-wrap:wrap;gap:6px;padding:6px">';for(const id in out)for(const k of (out[id].h?['n','h','s']:['n']))html+=`<img src="${out[id][k]}" width=96 style="border-radius:16px" title="${id}">`;fs.writeFileSync(SP+'/avprev2.html',html);
console.log(Object.keys(out).length,'avatars',fs.statSync(OUTF).size);

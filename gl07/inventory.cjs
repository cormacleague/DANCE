'use strict';
// Does the mix of sounds in a language predict its resting posture? Method and results: docs/setting.md
// Run `node gl07/inventory.cjs` for the table, or with --write to rebuild gl07/inventory.js.
const G=require('../gl04/geometry.js'),V=require('../gl08/model.js'),C=require('../gl09/model.js');
// Percent of running speech. English: Gonzales Iturri et al. (2025), Table 14, General American, text frequency.
// French: F. Wioland (1985), Les structures syllabiques du français, as reproduced in S. Narainen (2022), doctoral thesis,
// Université d'Orléans, Figure 58, p. 205. We have not seen the book. Wioland gives one share, 4.31, for /ə ø œ/: 3.26 spelled e
// and 1.05 spelled eu. We take the first as /ə/ and split the second evenly.
// French schwa is rounded. It takes the mean of /ø/ and /œ/, since its resonances fall between theirs. See docs/setting.md
const english='n 7.39 t 7.65 s 4.42 l 3.92 k 3.30 r 2.88 p 2.16 d 3.65 m 2.88 f 1.90 b 2.72 v 2.44 ʃ .90 j 1.19 w 1.98 z 1.10 ɡ .88 dʒ .54 ŋ .60 tʃ .56 h 1.72 θ .45 ð 3.86 ʒ .05 '+
  'ə 7.30 ɪ 6.08 iː 4.23 ɛ 2.32 eɪ 1.79 æ 3.62 aɪ 1.86 ɑː 2.98 ʌ 1.60 oʊ 1.28 uː 2.53 oɚ 1.03 ɑɚ .26 ɚ 2.10 aʊ .63 ɛɚ .45 ʊ .40 ɪɚ .25 oɪ .09 ʊɚ .06';
const french='a 8.55 i 5.115 e 5.02 ɛ 5.58 ɑ̃ 3.09 ə 3.26 u 2.425 o 1.965 ɔ̃ 2.255 y 1.90 ɔ 1.395 ɛ̃ 1.395 ø .525 œ .525 œ̃ .45 '+
  'ʁ 7.25 s 6.00 l 5.63 t 5.335 d 4.035 k 4.06 p 3.715 m 3.845 n 3.095 v 2.755 j 2.00 z 1.535 ʒ 1.66 f 1.40 w 1.40 b 1.31 ʃ .535 ɡ .475 ɥ .515';
const read=text=>text.split(' ').reduce((list,x,i,all)=>i%2?list:[...list,[x,+all[i+1]]],[]);
// The chart symbols that stand for each sound. A diphthong or r-coloured vowel is half of each end.
const as={en:{r:'ɹ','dʒ':'d͡ʒ','tʃ':'t͡ʃ','iː':'i','eɪ':'eɪ','aɪ':'aɪ','ɑː':'ɑ','oʊ':'oʊ','uː':'u','oɚ':'ɔɹ','ɑɚ':'ɑɹ','ɚ':'əɹ','aʊ':'aʊ','ɛɚ':'ɛɹ','ɪɚ':'ɪɹ','oɪ':'ɔɪ','ʊɚ':'ʊɹ'},
  fr:{'ə':'øœ','ɑ̃':'ɑ','ɔ̃':'ɔ','ɛ̃':'ɛ','œ̃':'œ','ɥ':'y'}};
const known=s=>V.find(s)||C.find(s);
const split=(s,map)=>{const x=map[s]??s;return known(x)?[x]:[...x]};
// What is read off each posture, in mm. Larger means higher, or further forward for the lips.
const at=(m,wall)=>m.rows.reduce((a,b)=>Math.abs(b.wall-wall)<Math.abs(a.wall-wall)?b:a);
function reading(p){
  const m=G.measure(p),neutral=G.measure(G.neutral);
  const rise=s=>G.line(G.neutral,s).raw-G.line({edge:0,edgeAt:155,...p},s).raw;
  return {tip:rise(145),body:rise(115),root:rise(42),protrusion:p.extension*G.dx,opening:Math.max(0,m.minima[3].raw),jaw:p.jaw};
}
const keys=['tip','body','root','protrusion','opening','jaw'];
const average=list=>{const total=list.reduce((s,[,w])=>s+w,0);return Object.fromEntries(keys.map(k=>[k,list.reduce((s,[x,w])=>s+x[k]*w,0)/total]))};
const cache=new Map();
function posture(c,v){const id=c+v;if(!cache.has(id))cache.set(id,reading(C.peak(C.find(c),V.find(v)).top));return cache.get(id)}
function language(text,map){
  const sounds=read(text).map(([symbol,share])=>({symbol,share,parts:split(symbol,map)}));
  for(const s of sounds)for(const x of s.parts)if(!known(x))throw Error('No posture for '+s.symbol+' ('+x+')');
  // Vowels in this language, weighted by how often they occur. Consonants take the average over them.
  const isVowel=s=>!!V.find(s.parts[0]),around=new Map();
  for(const s of sounds)if(isVowel(s))for(const x of s.parts)if(V.find(x))around.set(x,(around.get(x)??0)+s.share/s.parts.length);
  for(const s of sounds)s.values=average(s.parts.map(x=>[V.find(x)?reading(V.find(x).posture):average([...around].map(([v,w])=>[posture(x,v),w])),1]));
  return sounds.map(s=>({symbol:s.symbol,share:s.share,vowel:isVowel(s),values:s.values}));
}
const mix=(sounds,keep=()=>true)=>average(sounds.filter(keep).map(s=>[s.values,s.share]));
const build=()=>({en:language(english,as.en),fr:language(french,as.fr)});
// The same, with French schwa given another posture: neutral lips ('ə'), or exactly /ø/ or /œ/.
const withSchwa=symbol=>({en:language(english,as.en),fr:language(french,{...as.fr,'ə':symbol})});
// How far the English minus French difference moves when the inputs do.
function strain(data,runs=2000,spread=.25){
  let seed=20261230;const random=()=>{seed=seed*16807%2147483647;return seed/2147483647};
  const range=Object.fromEntries(keys.map(k=>[k,{drop:[Infinity,-Infinity],shift:[Infinity,-Infinity]}]));
  const add=(kind,e,f)=>{for(const k of keys){const r=range[k][kind],d=e[k]-f[k];r[0]=Math.min(r[0],d);r[1]=Math.max(r[1],d)}};
  // Leave out one sound of one language at a time.
  for(const x of data.en)add('drop',mix(data.en,s=>s!==x),mix(data.fr));
  for(const x of data.fr)add('drop',mix(data.en),mix(data.fr,s=>s!==x));
  // Change every share at once by up to 25% either way.
  const jolt=list=>average(list.map(s=>[s.values,s.share*(1-spread+2*spread*random())]));
  for(let i=0;i<runs;i++)add('shift',jolt(data.en),jolt(data.fr));
  return range;
}
module.exports={build,withSchwa,mix,keys,strain};
if(require.main===module){
  const data=build(),round=x=>+x.toFixed(3);
  for(const [name,keep] of [['all sounds',()=>true],['vowels only',s=>s.vowel],['consonants only',s=>!s.vowel]]){
    const e=mix(data.en,keep),f=mix(data.fr,keep);
    console.log(name);for(const k of keys)console.log('  '+k.padEnd(11)+'EN '+e[k].toFixed(2).padStart(6)+'  FR '+f[k].toFixed(2).padStart(6)+'  EN-FR '+(e[k]-f[k]).toFixed(2).padStart(6));
  }
  const range=strain(data),show=([a,b])=>a.toFixed(2)+' to '+b.toFixed(2);
  console.log('EN-FR when one sound is left out, and when every share moves by up to 25%');
  for(const k of keys)console.log('  '+k.padEnd(11)+show(range[k].drop).padEnd(18)+show(range[k].shift));
  if(process.argv.includes('--write')){
    const pack=l=>'[\n'+l.map(s=>'    '+JSON.stringify([s.symbol,s.share,+s.vowel,...keys.map(k=>round(s.values[k]))])).join(',\n')+']';
    require('fs').writeFileSync(__dirname+'/inventory.js',"'use strict';\n// Written by gl07/inventory.cjs. Sound, percent of speech, vowel, then "+keys.join(', ')+" (mm; jaw in degrees).\nconst Inventory={keys:"+JSON.stringify(keys)+',\n  en:'+pack(data.en)+',\n  fr:'+pack(data.fr)+',\n  range:'+JSON.stringify(range,(k,v)=>typeof v==='number'?round(v):v)+"};\nif(typeof module!=='undefined')module.exports=Inventory;\n");
  }
}

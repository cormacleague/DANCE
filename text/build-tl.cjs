'use strict';
// Writes text/tagalog.js from a word list. Run: node text/build-tl.cjs path/to/tgl_latn_narrow.tsv
// The list is data/scrape/tsv/tgl_latn_narrow.tsv of WikiPron, https://github.com/CUNY-CL/wikipron.
// Tagalog spelling leaves out the stress and a last glottal stop. The list has no stress marks, but it marks the long vowel that stress brings, and
// reduced vowels elsewhere. This writes each word with the accents of dictionaries, and keeps those that the plain spelling would get wrong.
const fs=require('node:fs'),path=require('node:path'),P=require('./pronounce.js');
const OFF='\u032f',isV=s=>/^[aɐiɪuʊeɛoə]/.test(s)&&!s.includes(OFF);
// Both pronunciations as rough sounds: what the two notations write differently is made the same.
const rough=s=>s.normalize('NFD').replace(/[\u032a\u0320\u031aː.ˈˌ\u0361]/g,'').replace(/ɐ/g,'a').replace(/ɪ/g,'i').replace(/ʊ/g,'u').replace(/[ɛə]/g,'e').replace(/ɔ/g,'o').replace(/x/g,'k').replace(/ɣ/g,'ɡ')
  .replace(/i\u032f/g,'j').replace(/u\u032f/g,'w').replace(/d+[ʒj]j?/g,'J').replace(/t+[ʃsj]j?/g,'C').replace(/ʃj?|sj/g,'S').replace(/n?ɲj?|nj/g,'N').replace(/f/g,'p').replace(/v/g,'b').replace(/z/g,'s');
const ADD={'\u0301':{a:'á',e:'é',i:'í',o:'ó',u:'ú'},'\u0300':{a:'à',e:'è',i:'ì',o:'ò',u:'ù'},'\u0302':{a:'â',e:'ê',i:'î',o:'ô',u:'û'}};
// Where one spelling has several words, the one we put first. The others follow in the order of the list, those with a second stress last (ours).
const FIRST='akó siyá isá limá pitó gabí tuwâ matá pulá putî paá tatló táyo táo óo sampû dalá walâ batà hápon káin óras bansâ gustó larô alám buwán'.split(' ');
const words=new Map;let read=0,lost=0;
for(const line of fs.readFileSync(path.resolve(process.argv[2]),'utf8').split('\n')){
  const [w,text]=line.normalize('NFC').split('\t');if(!text||!/^[A-Z]?[a-z]+(-[a-z]+)*$/.test(w)||w==='ng'||w==='mga')continue;
  const plain=w.toLowerCase(),sounds=text.split(' '),vs=sounds.map((s,i)=>({s,i})).filter(t=>isV(t.s)),n=vs.length;if(!n)continue;
  read++;
  const shut=sounds.at(-1)==='ʔ',long=vs.map((v,k)=>v.s.includes('ː')?n-k:0).filter(Boolean),last=vs[n-1],pen=vs[n-2];
  const closed=pen&&(()=>{const between=sounds.slice(pen.i+1,last.i).filter(s=>!isV(s));return between.length>1||between.some(s=>s.includes(OFF))})();
  // The main stress, counted from the end: on a long second vowel from the end, on a last full [a], on the full vowel of a closed syllable before the last, or on the last.
  let main;
  if(n===1)main=1;
  else if(long.includes(2))main=2;
  else if(last.s==='a')main=1;
  else if(long.includes(3)&&!shut&&/^[ɐoɛ]$/.test(last.s)&&last.i===sounds.length-1)main=3;
  else if(last.s==='ɐ')main=2;
  else if(closed&&/^[aiueɛo]$/.test(pen.s)&&!shut)main=2;
  else main=1;
  // Long vowels well before the main stress carry a second stress.
  const second=long.filter(k=>k>main);
  const letters=[...plain.matchAll(/[aeiou]/g)].map(m=>m.index),want=rough(sounds.join(''));
  // Try each place in the spelling, and keep the one whose sounds and stress agree with the list.
  const found=[];
  for(const at of letters){
    const out=[...plain],grave=shut&&main===2;
    if(grave){out[letters.at(-1)]=ADD['\u0300'][plain[letters.at(-1)]];if(at!==letters.at(-1))continue}
    else out[at]=ADD[shut&&at===letters.at(-1)?'\u0302':'\u0301'][plain[at]];
    if(shut&&!grave&&at!==letters.at(-1))continue;
    let ipa;try{[ipa]=P.tagalog(out.join(''))}catch{continue}
    const list=P.read(ipa,'tl');if(rough(ipa)!==want||list.length-list.findIndex(y=>y.stress===1)!==(n===1?0:main)&&n>1)continue;
    found.push(out.join(''));
  }
  if(!found.length){lost++;if(process.argv[3])console.log(w,sounds.join(''),main);continue}
  let form=found[0];
  // Second stresses, if the word still reads the same.
  if(second.length){const places=[...form].map((c,i)=>/[aeiouáàâéèêíìîóòôúùû]/.test(c)?i:-1).filter(i=>i>=0),out=[...form];
    for(const k of second){const i=places.at(-k);if(i!==undefined&&ADD['\u0301'][out[i]])out[i]=ADD['\u0301'][out[i]]}
    // A grave accent leaves the main stress to the rule, so it cannot stand with others.
    if(!/[àèìòù]/.test(form))try{const t=out.join('');if(rough(P.tagalog(t)[0])===want)form=t}catch{}}
  if(!words.has(plain))words.set(plain,new Set);
  // If the plain word already says this, keep it plain.
  words.get(plain).add(form);
}
const rank=f=>FIRST.includes(f)?0:1+([...f.normalize('NFD').matchAll(/[\u0300-\u0302]/g)].length>1);
for(const [w,f] of words)words.set(w,new Set([...f].sort((a,b)=>rank(a)-rank(b))));
const lines=[...words].filter(([w,f])=>f.size>1||P.tagalog([...f][0])[0]!==P.tagalog(w)[0]).sort(([a],[b])=>a<b?-1:1).map(([w,f])=>w+' '+[...f].join(' '));
fs.writeFileSync(path.join(__dirname,'tagalog.js'),`// Tagalog words with the accents of dictionaries, which show the stress and a last glottal stop, from WikiPron, https://github.com/CUNY-CL/wikipron,
// which takes them from Wiktionary, https://en.wiktionary.org, by its contributors.
// License: Creative Commons Attribution-ShareAlike, https://creativecommons.org/licenses/by-sa/4.0/
// This file is an adaptation and keeps that license. Written by text/build-tl.cjs, which leaves out the words that the rules get right.
const TagalogWords={count:${lines.length},of:${words.size},
text:${JSON.stringify('\n'+lines.join('\n')+'\n')}};
if(typeof module!=='undefined')module.exports=TagalogWords;
`);
console.log(lines.length+' of '+words.size+' words; '+lost+' of '+read+' entries did not fit their spelling');

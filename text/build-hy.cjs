'use strict';
// Writes text/armenian.js from a word list. Run: node text/build-hy.cjs path/to/hye_armn_e_narrow.tsv
// The list is data/scrape/tsv/hye_armn_e_narrow.tsv of WikiPron, https://github.com/CUNY-CL/wikipron. It has Eastern Armenian words with their stress.
// Armenian spelling leaves out the vowel [ə] and does not always show a puff of breath. This keeps the words that the rules of text/pronounce.js get wrong.
const fs=require('node:fs'),path=require('node:path'),P=require('./pronounce.js');
const STRESS='\u0301',V=s=>/^[ɑeəiou]/.test(s),KNOWN=/^(ɑ|e|ə|i|o|u|[bɡdzʒlhmjnŋrsvɾf]|[ptk]ʰ?|[ʃχʁ]|t͡[sʃ]ʰ?|d͡[zʒ])$/;
const words=new Map;let read=0,odd=0;
for(const line of fs.readFileSync(path.resolve(process.argv[2]),'utf8').split('\n')){
  const [w,text]=line.split('\t');if(!text||!/^[\u0561-\u0587\u0531-\u0556]+$/.test(w)||/^[\u0531-\u0556]{2}/.test(w))continue;
  read++;
  // A long consonant is written twice, and a stop that is not released is the plain one.
  const list=text.normalize('NFD').split(' ').flatMap(s=>{const t=s.replace('\u031a','').replace('ɹ','ɾ');return t.endsWith('ː')?[t.slice(0,-1),t.slice(0,-1)]:[t]});
  const vowels=list.filter(V);
  // Left out: entries with sounds the page does not have, and those where no vowel is marked among several.
  if(!vowels.length||list.some(s=>!KNOWN.test(s.replace(STRESS,'')))||vowels.length>1&&!vowels.some(s=>s.includes(STRESS))){odd++;continue}
  const key=w.toLowerCase(),form=vowels.length>1?list.join(''):list.join('').replace(STRESS,'');
  if(!words.has(key))words.set(key,new Set);words.get(key).add(form);
}
const rule=w=>{const {sounds,stress}=P.armenianSounds(w);return sounds.map((s,i)=>s+(i===stress&&sounds.filter(V).length>1?STRESS:'')).join('')};
const lines=[...words].filter(([w,f])=>f.size>1||!f.has(rule(w))).sort(([a],[b])=>a<b?-1:1).map(([w,f])=>w+' '+[...f].join(' '));
fs.writeFileSync(path.join(__dirname,'armenian.js'),`// Eastern Armenian words that the spelling rules of text/pronounce.js get wrong, from WikiPron, https://github.com/CUNY-CL/wikipron,
// which takes them from Wiktionary, https://en.wiktionary.org, by its contributors.
// License: Creative Commons Attribution-ShareAlike, https://creativecommons.org/licenses/by-sa/4.0/
// This file is an adaptation and keeps that license. Written by text/build-hy.cjs.
const ArmenianWords={count:${lines.length},of:${words.size},
text:${JSON.stringify('\n'+lines.join('\n')+'\n')}};
if(typeof module!=='undefined')module.exports=ArmenianWords;
`);
console.log(lines.length+' of '+words.size+' words kept; '+odd+' of '+read+' entries left out');

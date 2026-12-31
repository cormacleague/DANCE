'use strict';
// Writes text/hindi.js from a word list. Run: node text/build-hi.cjs path/to/hin_deva_broad.tsv
// Source: https://github.com/CUNY-CL/wikipron, data/scrape/tsv/hin_deva_broad.tsv, taken on 31 December 2026.
// WikiPron (Lee et al. 2020) takes its pronunciations from the English Wiktionary.
const SUM='7f154171876cfe807196b96d788a053d589d802fe62e992618030859fb50f03c';
const fs=require('node:fs'),crypto=require('node:crypto'),P=require('./pronounce.js');
const raw=fs.readFileSync(process.argv[2]);
if(crypto.createHash('sha256').update(raw).digest('hex')!==SUM)throw Error('Not the expected version of the list');
// The list's sounds in the terms of text/pronounce.js. q x ɣ are read as k kʰ ɡ, as in the speech of Ohala (1994).
const as={'ɑː':'aː','ɑ':'aː','w':'ʋ','ʂ':'ʃ','q':'k','x':'kʰ','ɣ':'ɡ','ɲ':'n','ɔ':'ɔː','æ':'ɛː','i':'iː','u':'uː','jᵊ':'jə','ɾᵊ':'ɾə','ʋᵊ':'ʋə','lᵊ':'lə','nᵊ':'nə','mᵊ':'mə','e':'eː','o':'oː','ɛ':'ə','ʔ':''};
const short=new Set(['ə','ɪ','ʊ']),long=new Set(['aː','iː','uː','eː','oː','ɛː','ɔː']),plain=s=>s.normalize('NFD').replace('\u0303','');
const good=new Set('p b t̪ d̪ ʈ ɖ k ɡ pʰ bʱ t̪ʰ d̪ʱ ʈʰ ɖʱ kʰ ɡʱ t͡ʃ d͡ʒ t͡ʃʰ d͡ʒʱ m n ɳ ŋ f s z ʃ ɦ l ɾ ɽ ɽʱ j ʋ'.split(' '));
function sounds(said){
  const list=said.normalize('NFD').replace(/ə\u032f i j/g,'ɛː j').replace(/ə\u032f u ʋ/g,'ɔː ʋ').split(' ').flatMap(s=>{
    const wavy=s.includes('\u0303'),x=as[plain(s)]??plain(s);
    return x.length===2&&/[jɾʋlnm]ə/.test(x)?[x[0],'ə']:x?[wavy?x.replace(/^./,'$&\u0303'):x]:[]});
  // A long consonant is written as two of the same, also for a stop before its affricate.
  list.forEach((s,i)=>{if(s==='t̪'&&/^t͡ʃ/.test(list[i+1]))list[i]='t͡ʃ';if(s==='d̪'&&/^d͡ʒ/.test(list[i+1]))list[i]='d͡ʒ'});
  return list.every(s=>good.has(s)||short.has(plain(s))||long.has(plain(s)))&&list.some(s=>short.has(plain(s))||long.has(plain(s)))?P.hindiWrite(list.map(s=>({s,v:short.has(plain(s))||long.has(plain(s))}))):null;
}
const words=new Map(),out={read:0,odd:0,sounds:0,same:0};
for(const line of raw.toString('utf8').split('\n')){
  let [word,said]=line.split('\t');if(!said)continue;out.read++;word=word.normalize('NFD').replace(/[\u200c\u200d]/g,'');
  if(/[^\u0900-\u0963]/.test(word)){out.odd++;continue}
  const ipa=sounds(said);if(!ipa){out.sounds++;continue}
  const list=words.get(word)??[];if(!list.includes(ipa))list.push(ipa);words.set(word,list);
}
const all=words.size,lines=[];
for(const [w,list] of [...words].sort(([a],[b])=>a<b?-1:1)){let rule;try{rule=P.hindiIpa(w)}catch{}if(list.includes(rule))out.same++;else lines.push(w+' '+list.slice(0,4).join(' '))}
fs.writeFileSync(__dirname+'/hindi.js',`// Hindi words that the rules of text/pronounce.js get wrong, with their sounds, from WikiPron, https://github.com/CUNY-CL/wikipron,
// which takes them from Wiktionary, https://en.wiktionary.org, by its contributors.
// License: Creative Commons Attribution-ShareAlike, https://creativecommons.org/licenses/by-sa/4.0/
// This file is an adaptation and keeps that license. Written by text/build-hi.cjs, which leaves out the words that the rules get right.
const HindiWords={count:${lines.length},of:${all},\ntext:${JSON.stringify(lines.join('\n'))}};\nif(typeof module!=='undefined')module.exports=HindiWords;\n`);
console.log(lines.length+' of '+all+' spellings written',JSON.stringify(out));

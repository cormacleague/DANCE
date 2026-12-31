'use strict';
// Writes text/thai.js from a word list. Run: node text/build-th.cjs path/to/tha_thai_broad.tsv
// Source: https://github.com/CUNY-CL/wikipron, data/scrape/tsv/tha_thai_broad.tsv, taken on 31 December 2026.
// WikiPron (Lee et al. 2020) takes its pronunciations from the English Wiktionary.
const SUM='50378019531efa0bc8d5e370ff410c3ceed4ba2cd8e54312413fe9147bebbc6c';
const fs=require('node:fs'),crypto=require('node:crypto');
const raw=fs.readFileSync(process.argv[2]);
if(crypto.createHash('sha256').update(raw).digest('hex')!==SUM)throw Error('Not the expected version of the list');
// One letter for each sound. A colon makes the vowel before it long, and a digit is the tone that ends a syllable.
const sounds={p:'p',P:'pʰ',b:'b',t:'t',T:'tʰ',d:'d',k:'k',K:'kʰ',c:'t͡ɕ',C:'t͡ɕʰ',f:'f',s:'s',h:'h',m:'m',n:'n',N:'ŋ',l:'l',r:'ɾ',w:'w',y:'j',Q:'ʔ',
  B:'p̚',D:'t̚',G:'k̚',i:'i',I:'ɯ',u:'u',e:'e',E:'ɤ',o:'o',A:'ɛ',O:'ɔ',a:'a','-':'a̯',':':'ː',1:'˧',2:'˨˩',3:'˥˩',4:'˦˥',5:'˩˩˦'};
const code=Object.fromEntries(Object.entries(sounds).map(([k,v])=>[v.normalize('NFD'),k]));code.r='r';
const words=new Map(),out={read:0,letters:0,sounds:0,long:0};
for(const line of raw.toString('utf8').split('\n')){
  let [word,said]=line.split('\t');if(!said)continue;out.read++;word=word.normalize('NFC').replace(/\u200d/g,'');
  if(/[^\u0e01-\u0e4e]/.test(word)){out.letters++;continue}
  const text=said.normalize('NFD').split(' ').map(s=>/^.ː$/.test(s)?(code[s[0]]??'?')+':':code[s]??'?').join('');
  // Only p t k ʔ m n ŋ w j end a Thai syllable. Loans that end in s, f, l or ch are left out.
  if(!/^([pPbtTdkKcCfshmnNlrwyQ][lrw]?[iIueEoAOa][:-]?[BDGQmnNwy]?[1-5])+$/.test(text)){out.sounds++;continue}
  if(text.match(/[1-5]/g).length>8){out.long++;continue}
  const list=words.get(word)??[];if(!list.includes(text))list.push(text);words.set(word,list);
}
const lines=[...words].sort(([a],[b])=>a<b?-1:1).map(([w,l])=>w+' '+l.slice(0,5).join(' '));
fs.writeFileSync(__dirname+'/thai.js',`// Thai words and their sounds, from WikiPron, https://github.com/CUNY-CL/wikipron, which takes them from
// Wiktionary, https://en.wiktionary.org, by its contributors.
// License: Creative Commons Attribution-ShareAlike, https://creativecommons.org/licenses/by-sa/4.0/
// This file is an adaptation and keeps that license. Written by text/build-th.cjs, which drops words with sounds that cannot end a
// Thai syllable and words of more than eight syllables, and writes one letter for each sound.
const ThaiWords={count:${words.size},\nsounds:${JSON.stringify(sounds)},\ntext:${JSON.stringify('\n'+lines.join('\n')+'\n')}};\nif(typeof module!=='undefined')module.exports=ThaiWords;\n`);
console.log(words.size+' spellings written',JSON.stringify(out));

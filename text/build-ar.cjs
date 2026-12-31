'use strict';
// Writes text/arabic.js from a word list. Run: node text/build-ar.cjs path/to/ara_arab_broad.tsv
// Source: https://github.com/CUNY-CL/wikipron, data/scrape/tsv/ara_arab_broad.tsv, taken on 30 December 2026.
// WikiPron (Lee et al. 2020) takes its pronunciations from the English Wiktionary.
const SUM='edff24977dadc85f0886991428f3d4b3cd5ea9f617da0c44ca3a53f3b77ad197';
const fs=require('node:fs'),crypto=require('node:crypto'),P=require('./pronounce.js');
const raw=fs.readFileSync(process.argv[2]);
if(crypto.createHash('sha256').update(raw).digest('hex')!==SUM)throw Error('Not the expected version of the list');
// One letter for each sound.
const sounds={b:'b',t:'t',V:'θ',J:'d͡ʒ',H:'ħ',x:'x',d:'d',v:'ð',r:'r',z:'z',s:'s',c:'ʃ',S:'sˤ',D:'dˤ',T:'tˤ',Z:'ðˤ',E:'ʕ',G:'ɣ',f:'f',q:'q',k:'k',l:'l',L:'lˤ',m:'m',n:'n',h:'h',w:'w',y:'j',Q:'ʔ',a:'a',i:'i',u:'u','_':'ː'};
const code=Object.fromEntries(Object.entries(sounds).map(([k,v])=>[v,k]));code['ɫ']='L';code['zˤ']='Z';code['ʒ']='J';
const words=new Map(),out={read:0,letters:0,sounds:0,spelling:0,syllables:0};
for(const line of raw.toString('utf8').split('\n')){
  let [word,said]=line.split('\t');if(!said)continue;out.read++;word=word.normalize('NFC');
  if(/[^\u0621-\u064a]/.test(word)||word.length<2){out.letters++;continue}
  const parts=said.normalize('NFC').replace(/d ʒ/g,'d͡ʒ').split(' ').flatMap(s=>s.length>1&&s.endsWith('ː')?[s.slice(0,-1),'ː']:[s]);
  if(!parts.every(s=>s in code)||/[aiu] [aiu]/.test(parts.join(' '))){out.sounds++;continue}
  // The consonants must be those of the spelling. This drops dialect forms such as [ʔahwa] for قهوة, and mistakes.
  // A hamza that the spelling or the list leaves out at the start is allowed.
  const bones=x=>[...x].reduce((a,c)=>a.at(-1)===c?a:[...a,c],[]).join('').replace(/^Q/,''),told=bones(parts.map(s=>code[s]).filter(c=>!'aiu_wy'.includes(c)).join(''));
  const shown=bones(P.arabicBones(word,s=>code[s]));
  if(told!==shown&&told!==shown+'n'&&!(word==='الله'&&told==='Lh')){out.spelling++;continue}
  const text=parts.map(s=>code[s]).join('');
  const tokens=[];for(const c of text){if(c==='_')tokens.at(-1).long=true;else tokens.push({s:sounds[c]})}
  try{P.arabicWord(tokens)}catch{out.syllables++;continue}
  // Forms that end in a short vowel are mostly past tense verbs. A noun with the same spelling goes first, then the shorter form (ours).
  const verb=/[aiu]$/.test(text)&&!/[ةاى]$/.test(word)?1:0;
  const list=words.get(word)??[];if(!list.some(x=>x.text===text))list.push({text,verb});words.set(word,list);
}
const lines=[...words].sort(([a],[b])=>a<b?-1:1).map(([w,l])=>w+' '+l.sort((a,b)=>a.verb-b.verb||a.text.length-b.text.length).slice(0,5).map(x=>x.text).join(' '));
fs.writeFileSync(__dirname+'/arabic.js',`// Arabic words and their sounds, from WikiPron, https://github.com/CUNY-CL/wikipron, which takes them from
// Wiktionary, https://en.wiktionary.org, by its contributors.
// License: Creative Commons Attribution-ShareAlike, https://creativecommons.org/licenses/by-sa/4.0/
// This file is an adaptation and keeps that license. Written by text/build-ar.cjs, which drops entries whose consonants do not
// match their spelling, puts verb forms last, and writes one letter for each sound.
const ArabicWords={count:${words.size},\nsounds:${JSON.stringify(sounds)},\ntext:${JSON.stringify('\n'+lines.join('\n')+'\n')}};\nif(typeof module!=='undefined')module.exports=ArabicWords;\n`);
console.log(words.size+' spellings written',JSON.stringify(out));

'use strict';
// Writes text/german.js from de.txt. Run: node text/build-de.cjs path/to/de.txt
// Source: https://github.com/open-dict-data/ipa-dict, data/de.txt, taken on 29 December 2026.
// It comes from https://github.com/devio-at/german-ipa-dict, which was extracted from the German Wiktionary.
const fs=require('node:fs'),crypto=require('node:crypto'),P=require('./pronounce.js');
const SUM='d36d11dbcc226468a22f0fb3a0794ee0ce142bf277e26e517a8bfd0de1ec2653',FIRST=33,MOST=+(process.argv[3]??4);
const raw=fs.readFileSync(process.argv[2]);
if(crypto.createHash('sha256').update(raw).digest('hex')!==SUM)throw Error('Not the expected version of the dictionary');
// Every sound that is kept. A word with any other symbol is left out.
const sound=/[ˈˌ]|[tdp]\u0361[sʃʒf]|[ɑɛɔœ]\u0303ː?|[nmlŋ]\u0329|[ɪʊɐ]\u032f|[aɛiɔouyøœe]ː|[aɛɪiɔoʊuœøʏyeəɐ]|[ptkbdɡfvszʃʒçxhjlʁmnŋwθðɥʔ]/gu;
const tidy=s=>s.normalize('NFD').replace(/c\u0327/g,'ç').replace(/[./]|\u034f/g,'').replace(/ŋ\u030d/g,'ŋ\u0329').replace(/i\u032f/g,'j').replace(/[uo]\u032f/g,'w').replace(/y\u032f/g,'ɥ').replace(/g/g,'ɡ');
const words=new Map();let left=0,long=0;
for(const line of raw.toString('utf8').split('\n')){
  const [word,ipa]=line.split('\t');if(!ipa)continue;
  const w=word.toLowerCase().normalize('NFC');
  if(!/^[a-zäöüßàâçéèêëîïôûñ]+$/.test(w)){left++;continue}
  for(const one of ipa.split(', ')){
    const s=tidy(one.trim()),list=s.match(sound)??[],beats=list.filter(x=>/^[aɛɪiɔoʊuœøʏyeəɐɑ]/.test(x)&&!x.includes('\u032f')||x.includes('\u0329')).length;
    if(!beats||list.join('')!==s){left++;continue}
    if(beats>MOST){long++;continue}
    try{P.read(list.map(x=>/\u0329/.test(x)?'ə'+x[0]:x).join(''),'de')}catch{left++;continue}
    const all=words.get(w)??[];if(!all.some(x=>x.join(' ')===list.join(' ')))all.push(list);words.set(w,all);
  }
}
// Shorter words first, so that a word is only left out if what stays gives it back exactly.
const kept=new Map(),same=(a,b)=>a.length===b.length&&a.every((x,i)=>x.join(' ')===b[i].join(' '));let derived=0;
for(const [w,all] of [...words].sort(([a],[b])=>a.length-b.length||(a<b?-1:1))){
  const guess=P.germanForms(w,x=>kept.get(x));
  if(guess&&same(guess,all))derived++;else kept.set(w,all);
}
const sounds=[],code=s=>{let i=sounds.indexOf(s);if(i<0)i=sounds.push(s)-1;return String.fromCharCode(FIRST+i)};
const text='\n'+[...kept].sort(([a],[b])=>a<b?-1:1).map(([w,all])=>w+' '+all.map(s=>s.map(code).join('')).join(' ')).join('\n')+'\n';
if(FIRST+sounds.length>126)throw Error('Too many sounds for one character each');
fs.writeFileSync(__dirname+'/german.js',`// German spellings and sounds from the German Wiktionary, https://de.wiktionary.org, by its contributors.
// Extracted by https://github.com/devio-at/german-ipa-dict and taken from https://github.com/open-dict-data/ipa-dict
// License: Creative Commons Attribution-ShareAlike, https://creativecommons.org/licenses/by-sa/4.0/
// This file is an adaptation and keeps that license. Written by text/build-de.cjs, which lists the changes: words of more than
// ${MOST} syllables, phrases, and forms that follow from a shorter word are left out, and each sound is stored as one character.
const GermanWords={first:${FIRST},count:${kept.size},sounds:${JSON.stringify(sounds)},\ntext:${JSON.stringify(text)}};\nif(typeof module!=='undefined')module.exports=GermanWords;\n`);
console.log(words.size+' words: '+kept.size+' kept, '+derived+' follow from shorter ones. '+left+' other and '+long+' longer pronunciations left out. '+sounds.length+' sounds, '+(text.length/1e6).toFixed(1)+' million characters');

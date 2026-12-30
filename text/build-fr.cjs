'use strict';
// Writes text/lexique.js from Lexique400.tsv. Run: node text/build-fr.cjs path/to/Lexique400.tsv
// Source: https://lexique.org/databases/Lexique400/Lexique400.tsv, file dated 10 February 2026
const fs=require('node:fs'),crypto=require('node:crypto');
const SUM='fe333b4f9e1797f23922d5863cde28635ee13685813af0f9b4b4b9f7d4610a5a',FIRST=33;
const raw=fs.readFileSync(process.argv[2]);
if(crypto.createHash('sha256').update(raw).digest('hex')!==SUM)throw Error('Not the expected version of the dictionary');
const [head,...lines]=raw.toString('utf8').split('\n').filter(Boolean).map(l=>l.replace(/\r$/,'').split('\t')),col=name=>head.indexOf(name);
const W=col('1_Mot'),IPA=col('3_Phono_IPA'),FREQ=col('10_FreqMot'),words=new Map();
const sound=/[ɑɛɔœ]\u0303|[aeiouyøœɛɔəɑptkbdɡfvszʃʒmnɲŋlʁjwɥ]/gu;
let left=0;
for(const l of lines){
  const w=l[W].normalize('NFC').replace(/œ/g,'oe').replace(/æ/g,'ae'),ipa=l[IPA].normalize('NFD').replace(/g/g,'ɡ'),list=ipa.match(sound)??[];
  // Leaves out phrases with spaces and entries with other symbols or no vowel.
  if(!/^[a-zàâäçéèêëîïôöùûüÿñ'-]+$/.test(w)||!list.some(s=>/^[aeiouyøœɛɔəɑ]/.test(s))||list.join('')!==ipa){left++;continue}
  // Nine entries have /ø/ before a final /ʁ/, where thousands have /œ/.
  const fixed=list.map((s,i)=>s==='ø'&&list[i+1]==='ʁ'&&i===list.length-2?'œ':s).join(' ');
  const all=words.get(w)??new Map();all.set(fixed,(all.get(fixed)??0)+(+l[FREQ]||0));words.set(w,all);
}
const ordered=new Map([...words].map(([w,all])=>[w,[...all].sort((a,b)=>b[1]-a[1]).map(([s])=>s)]));
// A plural in -s that sounds like its singular can be found from it.
let plurals=0;
for(const [w,all] of [...ordered])if(/[^s]s$/.test(w)){const one=words.get(w.slice(0,-1));if(one&&one.size===all.length&&all.every(s=>one.has(s))){ordered.delete(w);plurals++}}
const sounds=[],code=s=>{let i=sounds.indexOf(s);if(i<0)i=sounds.push(s)-1;return String.fromCharCode(FIRST+i)};
const text='\n'+[...ordered].sort(([a],[b])=>a<b?-1:1).map(([w,all])=>w+' '+all.map(s=>s.split(' ').map(code).join('')).join(' ')).join('\n')+'\n';
if(FIRST+sounds.length>126)throw Error('Too many sounds for one character each');
fs.writeFileSync(__dirname+'/lexique.js',`// French spellings and sounds from Lexique 4.00, by Boris New, Christophe Pallier and others. http://www.lexique.org
// New, B., Pallier, C., Schalchli, G., Bourgin, J., & Gimenes, M. (2026). Lexique 4: a major upgrade of the "Lexique" French
// lexical database. Behavior Research Methods.
// License: Creative Commons Attribution-ShareAlike 4.0, https://creativecommons.org/licenses/by-sa/4.0/
// This file is an adaptation and keeps that license. Written by text/build-fr.cjs, which lists the changes: only spelling and
// sounds are kept, phrases and plurals that sound like their singular are left out, and each sound is stored as one character.
const Lexique={first:${FIRST},count:${ordered.size},sounds:${JSON.stringify(sounds)},\ntext:${JSON.stringify(text)}};\nif(typeof module!=='undefined')module.exports=Lexique;\n`);
console.log(ordered.size+' words, '+plurals+' plurals and '+left+' other entries left out, '+sounds.length+' sounds');

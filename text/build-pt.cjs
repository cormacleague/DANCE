'use strict';
// Writes text/portuguese.js from a word list. Run: node text/build-pt.cjs path/to/por_latn_bz_broad.tsv
// Source: https://github.com/CUNY-CL/wikipron, data/scrape/tsv/por_latn_bz_broad.tsv, taken on 30 December 2026.
// WikiPron (Lee et al. 2020) takes its pronunciations from the English Wiktionary.
const SUM='352e2ca603dbf4d3e71a771ed279196cd759b8219e3d0891e68c1baa4b3ac6f4';
const fs=require('node:fs'),crypto=require('node:crypto'),P=require('./pronounce.js');
const raw=fs.readFileSync(process.argv[2]);
if(crypto.createHash('sha256').update(raw).digest('hex')!==SUM)throw Error('Not the expected version of the list');
// Which quality each word has where its spelling leaves it open: o for open, c for closed, b for both.
const heard=new Map();let unclear=0;
for(const line of raw.toString('utf8').split('\n')){
  const [word,said]=line.split('\t');if(!said||/[^a-zàáâãçéêíóôõúü]/.test(word))continue;
  let at;try{at=P.portuguese(word,null,true)}catch{continue}if(!at)continue;
  const v=said.split(' ').filter(x=>/^[aeiouɐɛɔɪʊə]/.test(x)&&!x.includes('\u032f')).at(-1-at.after)?.normalize('NFD')[0],q=at.letter==='e'?{e:'c','ɛ':'o'}[v]:{o:'c','ɔ':'o'}[v];
  if(!q){unclear++;continue}
  const old=heard.get(word);heard.set(word,old&&old!==q?'b':q);
}
const plain=[...heard].filter(([,q])=>q!=='b');
// Ending rules. A longer ending gets its own rule if that corrects at least `gain` words.
function learn(list,gain=4,most=7){
  const rules={'':'c'};
  for(let n=1;n<=most;n++){
    const seen=new Map();
    for(const [w,q] of list)if(w.length>=n){const e=w.slice(-n),x=seen.get(e)??{o:0,c:0};x[q]++;seen.set(e,x)}
    const add={};for(const [e,x] of seen){const now=P.endingRule(e,rules),other=now==='o'?'c':'o';if(x[other]-x[now]>=gain)add[e]=other}
    Object.assign(rules,add);
  }
  return rules;
}
// How often the rules are right for words they were not made from: ten parts, each left out once. Words are grouped by their first
// five letters, so that forms of one verb stay together.
const part=w=>crypto.createHash('md5').update(w.slice(0,5)).digest()[0]%10;let right=0;
for(let k=0;k<10;k++){const rules=learn(plain.filter(([w])=>part(w)!==k));for(const [w,q] of plain)if(part(w)===k&&P.endingRule(w,rules)===q)right++}
const rules=learn(plain),except=plain.filter(([w,q])=>P.endingRule(w,rules)!==q).map(([w])=>w).sort(),both=[...heard].filter(([,q])=>q==='b').map(([w])=>w).sort();
fs.writeFileSync(__dirname+'/portuguese.js',`// Open and closed e and o in Brazilian Portuguese, from WikiPron, https://github.com/CUNY-CL/wikipron, which takes them from
// Wiktionary, https://en.wiktionary.org, by its contributors.
// License: Creative Commons Attribution-ShareAlike, https://creativecommons.org/licenses/by-sa/4.0/
// This file is an adaptation and keeps that license. Written by text/build-pt.cjs, which reduces the list to rules for endings,
// the words that do not follow them, and the words that are said in both ways.
const PortugueseVowels={count:${heard.size},\nrules:${JSON.stringify(rules)},\nexcept:${JSON.stringify(' '+except.join(' ')+' ')},\nboth:${JSON.stringify(' '+both.join(' ')+' ')}};\nif(typeof module!=='undefined')module.exports=PortugueseVowels;\n`);
console.log(heard.size+' words: '+Object.keys(rules).length+' rules, '+except.length+' exceptions, '+both.length+' in both ways, '+unclear+' lines unclear. On words left out, the rules are right for '+(100*right/plain.length).toFixed(1)+'%. Always closed would be '+(100*plain.filter(([,q])=>q==='c').length/plain.length).toFixed(1)+'%');

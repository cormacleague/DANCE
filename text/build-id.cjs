'use strict';
// Writes text/indonesian.js from a word list. Run: node text/build-id.cjs path/to/ind_broad.tsv
// The list is data/scrape/tsv/ind_latn_broad.tsv of WikiPron, https://github.com/CUNY-CL/wikipron.
// Indonesian writes [e] and [ə] with one letter. This keeps the words with [e], spelled with é, and those whose last ai or au is two vowels, spelled with ï or ü.
const fs=require('node:fs'),path=require('node:path'),P=require('./pronounce.js');
const words=new Map;
for(const line of fs.readFileSync(path.resolve(process.argv[2]),'utf8').split('\n')){
  const [w,sounds]=line.normalize('NFC').split('\t');if(!sounds||!/^[A-Z]?[a-z]+$/.test(w))continue;
  const plain=w.toLowerCase(),letters=[...plain.matchAll(/[aeiou]/g)],heard=sounds.split(' ').filter(s=>/^[aeiouəɛɔɪʊäɑ]/.test(s));
  if(!letters.length||letters.length!==heard.length)continue; // The sounds do not line up with the spelling.
  const out=[...plain];letters.forEach((m,i)=>{if(m[0]==='e'&&/^[eɛ]/.test(heard[i]))out[m.index]='é'});
  const n=letters.length;if(n>2&&/[aeo][iu]$/.test(plain)&&!/\u032f/.test(heard[n-1]))out[out.length-1]={i:'ï',u:'ü'}[plain.at(-1)];
  const form=out.join('');try{P.indonesianIpa(form)}catch{continue}
  if(!words.has(plain))words.set(plain,new Set);words.get(plain).add(form);
}
const lines=[...words].filter(([w,f])=>f.size>1||!f.has(w)).sort(([a],[b])=>a<b?-1:1).map(([w,f])=>w+' '+[...f].join(' '));
fs.writeFileSync(path.join(__dirname,'indonesian.js'),`// Indonesian words with [e], marked é, or with a last ai or au that is two vowels, from WikiPron, https://github.com/CUNY-CL/wikipron,
// which takes them from Wiktionary, https://en.wiktionary.org, by its contributors.
// License: Creative Commons Attribution-ShareAlike, https://creativecommons.org/licenses/by-sa/4.0/
// This file is an adaptation and keeps that license. Written by text/build-id.cjs, which leaves out the words that the rules get right.
const IndonesianWords={count:${lines.length},of:${words.size},
text:${JSON.stringify('\n'+lines.join('\n')+'\n')}};
if(typeof module!=='undefined')module.exports=IndonesianWords;
`);
console.log(lines.length+' of '+words.size);

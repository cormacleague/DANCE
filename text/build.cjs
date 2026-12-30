'use strict';
// Writes text/cmudict.js from cmudict.dict. Run: node text/build.cjs path/to/cmudict.dict path/to/LICENSE
// Source: https://github.com/cmusphinx/cmudict, commit 74790861f652b15e4ac49015a90074ad62a27690
const fs=require('node:fs'),crypto=require('node:crypto');
const SUM='81917843c7f44ce2b094ac63873c2c7a4cf802040792c455ba3ca406891c3d22',FIRST=33;
const raw=fs.readFileSync(process.argv[2]);
if(crypto.createHash('sha256').update(raw).digest('hex')!==SUM)throw Error('Not the expected version of the dictionary');
const words=new Map(),sounds=[];
for(const line of raw.toString('utf8').split('\n')){
  const m=/^([a-z']+)(?:\(\d+\))? ([A-Z0-9 ]+?)\s*(?:#.*)?$/.exec(line);
  if(!m)continue; // Skips abbreviations with dots, hyphens and digits.
  words.set(m[1],[...(words.get(m[1])??[]),m[2].split(' ').map(s=>{let i=sounds.indexOf(s);if(i<0)i=sounds.push(s)-1;return i})]);
}
if(FIRST+sounds.length>126)throw Error('Too many sounds for one character each');
const code=i=>String.fromCharCode(FIRST+i);
const text='\n'+[...words].sort(([a],[b])=>a<b?-1:1).map(([w,all])=>w+' '+all.map(p=>p.map(code).join('')).join(' ')).join('\n')+'\n';
const notice=fs.readFileSync(process.argv[3],'utf8').trim().split('\n').map(l=>('// '+l).trimEnd()).join('\n');
fs.writeFileSync(__dirname+'/cmudict.js',"// Written by text/build.cjs from the CMU Pronouncing Dictionary. Entries with dots, hyphens or digits are left out,\n// and each sound is stored as one character.\n"+notice+
  "\nconst CMUDict={first:"+FIRST+",count:"+words.size+",sounds:"+JSON.stringify(sounds)+",\ntext:"+JSON.stringify(text)+"};\nif(typeof module!=='undefined')module.exports=CMUDict;\n");
console.log(words.size+' words, '+sounds.length+' sounds');

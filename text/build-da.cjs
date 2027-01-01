'use strict';
// Writes text/danish.js from the Danish lexicon of NST. Run: node text/build-da.cjs path/to/dan030224NST.pron
// Source: https://www.nb.no/sprakbanken/en/resource-catalogue/oai-nb-no-sbr-26/, file da_leksikon.tar.gz, taken on 1 January 2027.
// Made by Nordisk Språkteknologi (NST) and published by the National Library of Norway. License: CC0.
const fs=require('node:fs'),crypto=require('node:crypto'),P=require('./pronounce.js');
const SUM='e60f5ecd3c79df8ac0d651eb669acfcc715af557e424b66898c0dc0b5e9c2984',MOST=+(process.argv[3]??4);
const raw=fs.readFileSync(process.argv[2]);
if(crypto.createHash('sha256').update(raw).digest('hex')!==SUM)throw Error('Not the expected version of the lexicon');
const words=new Map();let long=0,other=0,names=0;
for(const line of raw.toString('latin1').split('\n')){
  const c=line.split(';');if(c.length<40||c[6]!=='DAN')continue;
  // The frequency list of NST, and names of places and first names from its other lists. Surnames and companies are left out.
  if(c[29]!=='ref.dic'&&!/^PM\|(place|person\|FIR)/.test(c[1])){names++;continue}
  const w=c[0].toLowerCase().normalize('NFC');if(!/^[a-zæøåéüäö]+$/.test(w)){other++;continue}
  if(c[11].split('$').length>MOST){long++;continue}
  const s=c[11].replace(/s'/g,'S').replace(/"/g,'!').replace(/¤/g,'%');
  try{const ipa=P.fromNst(s);if(P.write(P.read(ipa,'da'))!==ipa)throw Error(ipa)}catch(e){other++;if(process.argv[4])console.log(w,s,e.message);continue}
  const all=words.get(w)??[];if(!all.includes(s))all.push(s);words.set(w,all);
}
const text='\n'+[...words].sort(([a],[b])=>a<b?-1:1).map(([w,all])=>w+' '+all.join(' ')).join('\n')+'\n';
fs.writeFileSync(__dirname+'/danish.js',`// Danish spellings and sounds from the lexicon of Nordisk Språkteknologi (NST), published by the National Library of Norway:
// https://www.nb.no/sprakbanken/en/resource-catalogue/oai-nb-no-sbr-26/
// License: CC0, https://creativecommons.org/publicdomain/zero/1.0/
// Written by text/build-da.cjs. Words of more than ${MOST} syllables, phrases, surnames and companies are left out. Sounds keep the letters of NST,
// with ! for stress, % for second stress, $ between syllables, ? for stød and S for [ɕ].
const DanishWords={count:${words.size},\ntext:${JSON.stringify(text)}};\nif(typeof module!=='undefined')module.exports=DanishWords;\n`);
console.log(words.size+' words, '+(text.length/1e6).toFixed(1)+' million characters. Left out: '+long+' longer, '+names+' names, '+other+' others');

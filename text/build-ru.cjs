'use strict';
// Writes text/russian.js. Run: node text/build-ru.cjs folder path/to/rus_cyrl_narrow.tsv
// The folder holds nouns.csv, verbs.csv, adjectives.csv and others.csv from https://github.com/Badestrand/russian-dictionary, the data of
// OpenRussian.org, taken on 31 December 2026. They mark the stress of every form of a word. The second file is from WikiPron,
// https://github.com/CUNY-CL/wikipron, data/scrape/tsv. It has no stress, but shows consonants that stay hard before е, and where our
// rules give its sounds with only one place of stress, it adds words that OpenRussian lacks.
const SUMS={nouns:'c388f9e6dde51932832be8d7e9afdbe9f0acee72fcf70677f0fe25ea61293c84',
  verbs:'8659de6799b949fb35f080b08088fb7d347ed300490954ebb380a31642646e1d',
  adjectives:'89ab5d10dcd2f21f6b485de704aef372f32251468e3aa96f18b21e259f26b80a',
  others:'9f22a16b17fc9a564298112168b667fced11aafb254ccebf5b7544fc37cdaa92',
  wikipron:'d5757af45238153792940d5b2577503867d7fb9a9bb3e1ed1a7ec829d4d72014'};
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),P=require('./pronounce.js');
const load=(file,sum)=>{const raw=fs.readFileSync(file);if(crypto.createHash('sha256').update(raw).digest('hex')!==sum)throw Error('Not the expected version of '+file);return raw.toString('utf8')};
const [,,folder,list]=process.argv,V=/[аеёиоуыэюя]/g,count=s=>(s.match(V)??[]).length,out={forms:0,odd:0,unmarked:0,hard:0,added:0,same:0,compared:0};
const words=new Map(); // Spelling: {main: stressed vowels in the order found, hard: numbers of е}.
function add(cell){
  for(let f of cell.split(/[,;/]/)){
    f=f.trim().toLowerCase().normalize('NFC').replace(/\*/g,'');if(!f)continue;
    if(!/^[а-яё']+(-[а-яё']+)*$/.test(f)||/^[ьъ]/.test(f)){out.odd++;continue}
    const word=f.replace(/'/g,''),n=count(word);if(!n)continue;
    let main=f.includes("'")?count(f.slice(0,f.lastIndexOf("'")))-1:n===1?0:(word.match(V)??[]).indexOf('ё');
    if(main<0){out.unmarked++;continue}
    const w=words.get(word)??{main:[],hard:[]};if(!w.main.includes(main))w.main.push(main);words.set(word,w);out.forms++;
  }
}
const skip=new Set(['translations_en','translations_de','gender','partner','animate','indeclinable','sg_only','pl_only','aspect','bare']);
for(const name of ['nouns','verbs','adjectives','others']){
  const [head,...lines]=load(path.join(folder,name+'.csv'),SUMS[name]).split('\n'),keys=head.trim().split('\t');
  for(const line of lines)line.replace(/\r$/,'').split('\t').forEach((c,i)=>{if(c&&keys[i]&&!skip.has(keys[i]))add(c)});
}
// Compare sounds, leaving out what the two sources only write differently: long consonants, stress, and softness inside a group.
const same=x=>x.normalize('NFC').replace(/[ˈˌ. ]/g,'').replace(/ː/g,'').replace(/⁽ʲ⁾/g,'').replace(/(.)\1/gu,'$1').replace(/([ptkbdɡmnfvszxlrɣ])ʲ?(?=\1ʲ)/gu,'').replace(/ʈ͡ʂ/g,'t͡ʂ').replace(/ɖ͡ʐ/g,'d͡ʐ').replace(/t(?=t͡)/g,'').replace(/ʔ/g,'').replace(/([szn])ʲ(?=[^aeiouæɐəɨɪɵɛʉʊj])/g,'$1').replace(/ɐɐ/g,'ɐ').replace(/e$/,'ɪ').normalize('NFD');
const said=new Map();
for(const line of load(list,SUMS.wikipron).split('\n')){const [w,x]=line.split('\t'),k=w.toLowerCase().normalize('NFC');if(x&&/^[а-яё]+$/.test(k)&&!/^[ьъ]/.test(k)&&count(k))(said.get(k)??said.set(k,[]).get(k)).push(same(x))}
for(const [word,his] of said){
  const w=words.get(word),letters=word.match(V),n=letters.length,es=letters.flatMap((c,i)=>c==='е'?[i]:[]);
  const mains=w?.main??(letters.includes('ё')?[letters.lastIndexOf('ё')]:letters.map((_,i)=>i));
  if(w)out.compared++;
  // The first reading of the list comes first, since a loan may have both a hard and a soft one.
  let plain=[],hard=[];
  for(const one of his){
    const fits=h=>mains.filter(m=>one===same(P.russianIpa(word,m,h)));
    plain=fits(hard=[]);
    if(!plain.length&&es.length<7)for(let b=1;b<1<<es.length&&!plain.length;b++)plain=fits(hard=es.filter((_,i)=>b>>i&1));
    if(plain.length)break;
  }
  if(!plain.length)continue;
  if(w){if(hard.length){w.hard=hard;out.hard++}else out.same++}
  else if(plain.length===1){words.set(word,{main:plain,hard});out.added++}
}
// A word with one vowel needs no entry, unless it has ё, which is often printed as е, or a hard consonant before е.
for(const [w,x] of words)if(count(w)===1&&!w.includes('ё')&&!x.hard.length)words.delete(w);
const SMALL='абвгдеёжзийклмнопрстуфхцчшщъыьэюя-',CODE='abcdefghijklmnopqrstuvwxyzABCDEFG-',digits=l=>l.map(n=>String.fromCharCode(48+n)).join('');
const all=[...words].map(([w,x])=>[[...w].map(c=>CODE[SMALL.indexOf(c)]).join(''),x]).sort(([a],[b])=>a<b?-1:1),blocks=[];let last='';
all.forEach(([w,x],i)=>{
  if(i%60===0){blocks.push('');last=''}
  let n=0;while(n<last.length&&n<54&&w[n]===last[n])n++;
  blocks[blocks.length-1]+=String.fromCharCode(72+n)+w.slice(n)+digits(x.main)+(x.hard.length?'!'+digits(x.hard):'');last=w;
});
fs.writeFileSync(path.join(__dirname,'russian.js'),`// Where Russian words have their stress, from OpenRussian.org, https://github.com/Badestrand/russian-dictionary, and from WikiPron,
// https://github.com/CUNY-CL/wikipron, which takes its words from Wiktionary, https://en.wiktionary.org, by its contributors.
// License: Creative Commons Attribution-ShareAlike, https://creativecommons.org/licenses/by-sa/4.0/
// This file is an adaptation and keeps that license. Written by text/build-ru.cjs. text/pronounce.js says how to read it.
const RussianWords={count:${words.size},text:${JSON.stringify(blocks.join('\n'))}};\nif(typeof module!=='undefined')module.exports=RussianWords;\n`);
console.log(words.size+' words written',JSON.stringify(out));

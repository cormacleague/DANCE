'use strict';
// The page for blogs has "we" in every language of the vocal tract page, with the IPA that the rules and dictionaries give, and each word runs.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const E=require('../embed/words.js'),P=require('../text/pronounce.js'),W=require('../text/plan.js'),R=require('../gl04/run.js');
const app=fs.readFileSync(path.join(__dirname,'../gl04/app.js'),'utf8'),from=app.indexOf('const languages={'),to=app.indexOf('\n};',from);
const languages=new Function('Pronounce',app.slice(from,to)+'\n};return languages')(P);
assert.deepEqual(Object.keys(E).sort(),Object.keys(languages).sort(),'Add the word for "we" to embed/words.js');
const names=Object.values(E).map(x=>x.name);assert.deepEqual(names,[...names].sort((a,b)=>a.replace(/’/g,'').localeCompare(b.replace(/’/g,''),'en')));
// A blog post with ?by=2027-01-01 keeps the 52 languages of that day. A later one gives the day it was added.
const first='ar arn da de din el en es et eu eve fi fr ga gn haw hi ht hts hy id it ja ka kbd kk kl ko mi mn moh ngu nv pjt pl pt qu quc ru shi sw ta th tl tpi tr trq vi xh yo yuw zh'.split(' ');
for(const [l,{added}] of Object.entries(E)){if(first.includes(l))assert(!added,l);else assert(/^\d{4}-\d\d-\d\d$/.test(added??'')&&added>'2027-01-01',l+': say when it was added, as in added:\'2027-02-03\'')}
assert(first.every(l=>E[l]),'A language of January 1, 2027 is gone');
let count=0;
for(const [lang,{name,note,source,words}] of Object.entries(E)){
  const {file,look,...page}=languages[lang],dictionary=file&&require(path.join(__dirname,'../gl04',file.replace(/\?.*/,'')));
  assert.equal(name,page.name);assert.equal(!!note,words.length>1,lang);assert(!note||/[.]”?$/.test(note),lang);assert(!source||source[0]&&/^https:/.test(source[1]),lang);
  for(const [word,ipa,means] of words){
    // Two words are read one by one.
    const found=word.split(' ').map(w=>look(w,dictionary).map(x=>x.ipa??x)).reduce((a,b)=>a.flatMap(x=>b.map(y=>x+'.'+y))).map(x=>P.write(P.read(x,lang)));
    assert(found.includes(ipa),word+' ['+ipa+']: '+found);assert.equal(!!means,words.length>1,word);
    const run=R.build(W.graph(P.read(ipa,lang),word,lang).graph);assert(run.last>0&&run.last<=3000,word);count++;
  }
}
console.log('PASS '+count+' words for "we" in '+names.length+' languages');

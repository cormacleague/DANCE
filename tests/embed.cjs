'use strict';
// The page for blogs has "we" in every language of the vocal tract page, with the IPA that the rules and dictionaries give, and each word runs.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const E=require('../embed/words.js'),P=require('../text/pronounce.js'),W=require('../text/plan.js'),R=require('../gl04/run.js');
const app=fs.readFileSync(path.join(__dirname,'../gl04/app.js'),'utf8'),from=app.indexOf('const languages={'),to=app.indexOf('\n};',from);
const languages=new Function('Pronounce',app.slice(from,to)+'\n};return languages')(P);
assert.deepEqual(Object.keys(E).sort(),Object.keys(languages).sort(),'Add the word for "we" to embed/words.js');
const names=Object.values(E).map(x=>x.name);assert.deepEqual(names,[...names].sort((a,b)=>a.replace(/’/g,'').localeCompare(b.replace(/’/g,''),'en')));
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
// The frame loads the same versions of the shared scripts as the vocal tract page, so an old copy is never kept.
const scripts=f=>[...fs.readFileSync(path.join(__dirname,'..',f,'index.html'),'utf8').matchAll(/<script src="([^"]+)\?v=([^"]+)"/g)].map(([,s,v])=>[path.posix.join(f,s),v]);
const main=new Map(scripts('gl04'));for(const [s,v] of scripts('embed'))if(main.has(s))assert.equal(v,main.get(s),s);
console.log('PASS '+count+' words for "we" in '+names.length+' languages');

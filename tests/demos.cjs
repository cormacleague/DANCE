'use strict';
// Every word to try on the vocal tract page is read as its description says, and runs.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const D=require('../gl04/demos.js'),P=require('../text/pronounce.js'),W=require('../text/plan.js'),R=require('../gl04/run.js');
// The page's own list of languages, with the dictionary each one loads.
const app=fs.readFileSync(path.join(__dirname,'../gl04/app.js'),'utf8'),from=app.indexOf('const languages={'),to=app.indexOf('\n};',from);
const languages=new Function('Pronounce',app.slice(from,to)+'\n};return languages')(P);
assert.deepEqual(Object.keys(D).sort(),Object.keys(languages).sort());
let count=0;
for(const [lang,list] of Object.entries(D)){
  assert(list.length>=3&&list.length<=6,lang);
  assert.equal(new Set(list.map(([w,,,ipa])=>w+' '+(ipa??''))).size,list.length,lang);
  const {file,look}=languages[lang],words=file&&require(path.join(__dirname,'../gl04',file.replace(/\?.*/,'')));
  for(const [word,label,shows,ipa] of list){
    assert(word&&label&&label.length<=26&&/[.]”?$/.test(shows),word);
    const found=look(word,words).map(x=>x.ipa??x);assert(found.length,word);
    assert(!ipa||found.includes(ipa),word+': '+found);
    const text=P.write(P.read(ipa??found[0],lang)),plain=s=>s.normalize('NFD').replace(/[ˈˌ.]/g,'');
    // A sentence that compares may name sounds of the other words, so only those before "Compare" or "beside" count.
    if(word!=='saada')for(const [,sound] of shows.split(/Compare|beside|Written the same|unlike|but the lips/)[0].matchAll(/\[([^\]]+)\]/g))
      for(const s of sound.split(' '))assert(plain(text).includes(plain(s)),word+' ['+text+'] has no ['+s+']');
    const run=R.build(W.graph(P.read(ipa??found[0],lang),word,lang).graph);assert(run.last>0&&run.last<=3000,word);count++;
  }
}
console.log('PASS '+count+' words to try in '+Object.keys(D).length+' languages');

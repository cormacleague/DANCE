'use strict';
// The charts by language are up to date, complete, and every sound on them has a name, a place, a word that has it, and a run.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const S=require('../charts/data.js'),B=require('../charts/build.cjs'),K=require('../charts/sounds.js'),D=require('../gl04/demos.js'),P=require('../text/pronounce.js'),R=require('../gl04/run.js'),A=require('../text/sources.js');
assert.equal(fs.readFileSync(path.join(__dirname,'../charts/data.js'),'utf8'),B.make(),'Run node charts/build.cjs');
assert.deepEqual(Object.keys(S).sort(),Object.keys(D).sort());
let count=0,runs=0;const done=new Set();
for(const [lang,sounds] of Object.entries(S)){
  assert(A[lang],lang);
  const spots=new Map();
  for(const kind of 'vgct')for(const [sound,word,ipa,ends] of sounds[kind]){
    const at=lang+' '+sound+' in '+word,list=P.read(ipa,lang);count++;
    assert.equal(P.write(list),ipa,at);
    // The word has the sound.
    const bare=sound.replace(/ː+$/,'');
    assert(list.some(y=>kind==='c'?y.onset.includes(sound)||y.coda.includes(sound):kind==='t'?[y.tone].flat().map((l,i)=>l+(y.creak===i+1?'ˀ':'')).join('')===sound:y.nucleus.join(' ')===bare),at);
    if(kind==='c'){
      const c=K.consonant(sound);assert(K.PLACES.includes(c.place)&&K.MANNERS.includes(c.manner)&&c.name,at);
      const spot=c.name+c.place;assert(!spots.has(spot),at+' and '+spots.get(spot)+' share a name');spots.set(spot,sound);
    }
    if(kind==='v'&&K.vowel(sound).kind!=='syllabic')assert(K.origin(lang,bare,sound!==bare?1:0).posture,at);
    if(kind==='t')assert(K.tone(sound).mark,at);
    // What is played has the sound too, and moves the tract without a fault.
    const show=K.show(lang,sounds,kind,sound,ends);assert(P.write(show).length,at);
    const run=R.build(K.graph(lang,show,sound),10);assert(run.last>0&&run.last<2500,at);runs++;
  }
}
// Sounds that a chart must have, from what is commonly said of each language.
const has=(lang,kind,list)=>{for(const s of list.split(' '))assert(S[lang][kind].some(x=>x[0].replace(' ','')===s),lang+' '+s)};
has('xh','c','k͡ǀ k͡ǃ k͡ǁ ɬ ɮ ɓ');has('hi','c','ʈ ʈʰ ɖ ɖʱ t̪ t̪ʰ d̪ d̪ʱ');has('ka','c','pʼ tʼ kʼ qʼ t͡sʼ t͡ʃʼ');has('et','v','e eː eːː ɤ');has('ru','c','bʲ b lʲ ɫ ɕː');has('nv','t','H L');
assert.deepEqual(S.haw.c.map(x=>x[0]).filter(s=>s!=='v').sort(),['h','k','l','m','n','p','w','ʔ'].sort());
assert.deepEqual(S.es.v.map(x=>x[0]).sort(),['a','e','i','o','u']);assert.equal(S.zh.t.length,4);assert.equal(S.th.t.length,5);assert.equal(S.vi.t.length,8);assert.equal(S.yo.t.length,3);
// Whose vowels are fitted, and whose are borrowed.
const own=l=>K.origin(l,K.around(S[l]),0).own;assert(own('fi')&&own('ru')&&own('ja')&&!own('es')&&!own('en')&&!own('xh'));
console.log('PASS '+count+' sounds in '+Object.keys(S).length+' languages, each named, placed, found in its word, and run');

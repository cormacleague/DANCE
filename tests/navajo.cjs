'use strict';
// Checks Navajo spelling, vowels, lengths, ejectives, and tones. Numbers and sources: docs/text.md, docs/vowels.md and docs/pitch.md.
// It says nothing about how the words sound to a listener.
const assert=require('node:assert/strict');
const P=require('../text/pronounce.js'),W=require('../text/plan.js'),L=require('../gl04/link.js'),V=require('../gl08/model.js'),G=require('../gl04/geometry.js'),A=require('../engine/airflow.js');
const near=(x,to,by,what)=>assert(Math.abs(x-to)<=by,what+' '+x+', expected '+to);
// 1. Spelling.
const words={'yáʼátʼééh':'jɑ́.ʔɑ́.tʼéːh','Diné':'tɪ̀.nɛ́','bizaad':'pɪ̀.zɑ̀ːt','łééchąąʼí':'ɬéː.t͡ʃʰɑ̃̀ː.ʔɪ́','tłʼízí':'t͡ɬʼɪ́.zɪ́','tsʼin':'t͡sʼɪ̀n','chʼil':'t͡ʃʼɪ̀l','kʼaaʼ':'kʼɑ̀ːʔ','shimá':'ʃɪ̀.mɑ́',
  'hózhǫ́':'hó.ʒṍ','naaltsoos':'nɑ̀ːl.t͡sʰòːs','kwii':'kʰwìː','atsʼa':'ʔɑ̀.t͡sʼɑ̀','łitsooí':'ɬɪ̀.t͡sʰòː.ɪ́','gáagii':'kɑ̂ː.kìː','dláád':'t͡ɬɑ́ːt','łichxííʼ':'ɬɪ̀.t͡ʃʰxíːʔ','bighan':'pɪ̀.ɣɑ̀n','náshdóítsoh':'nɑ́ʃ.tóɪ̯.t͡sʰòh','jį́':'t͡ʃĩ́'};
for(const w in words)words[w]=words[w].normalize('NFD'); // Accents are separate characters.
for(const [w,ipa] of Object.entries(words)){assert.deepEqual(P.navajo(w),[ipa],w);assert.equal(P.write(P.read(ipa,'nv')),ipa,w)}
for(const same of ["yá'át'ééh",'yá’át’ééh','YÁʼÁTʼÉÉH'])assert.equal(P.navajo(same)[0],words['yáʼátʼééh'],same);
for(const bad of ['ńdaʼ','ndaga','rat','','pat'])assert.throws(()=>P.navajo(bad),RangeError,bad);
assert.throws(()=>P.read('tɑ̂','nv'),RangeError); // A short vowel holds one tone.
// 2. Vowels sit at their references.
for(const v of V.navajo)G.resonances(G.shape(v.posture).areas,2).forEach((x,i)=>assert(Math.abs(x/v.reference[i]-1)<.01,v.symbol+' '+x));
// The page names a vowel by its posture, so no other list may hold the same one under another symbol.
const parts9=['jaw','root','body','place','front','lip','extension','tip','blade'];
for(const n of V.navajo)for(const v of ['list','japanese','german','mandarin','korean','brazilian','turkish','finnish','arabic','italian'].flatMap(k=>V[k]))
  assert(v.symbol===n.symbol||parts9.some(k=>v.posture[k]!==n.posture[k]),n.symbol+' has the posture of '+v.symbol);
// 3. Whole words. Stops close, vowels are voiced, and every link settles.
const make=ipa=>{const {graph,nodes,rules}=W.graph(P.read(ipa,'nv'),ipa,'nv'),run=L.run(graph),air=L.breathe(run);return {nodes,rules,run,air,tune:L.melody(run)}};
for(const w of ['yáʼátʼééh','łééchąąʼí','tłʼízí','hózhǫ́','naaltsoos','náshdóítsoh']){
  const {nodes,rules,air}=make(words[w]);
  for(const r of rules)assert(Math.abs(r.settled_deg-r.lag_deg)<1e-3,w+' '+r.rule);
  for(const n of nodes){
    if(n.role==='vowel')assert(air.can.slice(Math.round(n.on)+20,Math.round(n.on+n.long)).filter(Boolean).length>30,w+' '+n.sound+' is voiced');
    if(/^([ptkmn]|t͡ɬ|t͡s|t͡ʃ)[ʰʼ]?$/.test(n.sound)&&n.role!=='nose')assert(air.spans.some(([a,b])=>a<n.on+n.long+60&&b>n.on),w+' '+n.sound+' closes');
  }
}
// 4. Lengths. They were set from the measurements, given here in ms.
function parts(ipa){ // Stretches that sound with the mouth open, and closures.
  const {air}=make(ipa),shut=t=>air.spans.some(([a,b])=>t>=a&&t<b),open=[];let from=-1;
  for(let t=0;t<=air.can.length;t++){const on=t<air.can.length&&air.can[t]&&!shut(t);if(on&&from<0)from=t;if(!on&&from>=0){if(t-from>40)open.push([from,t]);from=-1}}
  return {open,spans:air.spans,air};
}
const last=ipa=>{const [a,b]=parts(ipa).open.at(-1);return b-a}, row=(list,by)=>list.map(([ipa,want])=>{const x=last(ipa);near(x,want,by,ipa);return x});
const short=row([['pɪ̀.tɪ̀',109],['pɪ̀.nɪ̀ʔ',96],['pɪ̀.tʰɪ̀n',95]],20),long=row([['tʼɑ̀.tʼìː',209],['pɪ̀.nìːʔ',291],['pɪ̀.tìːn',313]],35);
assert(Math.min(...long)>1.8*Math.max(...short));
const release=ipa=>{const {spans,open}=parts(ipa),b=spans.at(-1)[1];return open.find(([a])=>a>=b)[0]-b};
const vot=[['ʔɑ̀.tɑ̀',6],['ʔɑ̀.kɑ̀',45],['ʔɑ̀.tʰɑ̀',130],['ʔɑ̀.kʰɑ̀',154],['ʔɑ̀.tʼɑ̀',108],['ʔɑ̀.kʼɑ̀',94]].map(([ipa,want])=>{const x=release(ipa);near(x,want,16,ipa);return x});
// 5. An ejective builds far more pressure than the lungs give. Then nothing sounds until the folds part.
for(const c of ['tʼ','kʼ','t͡sʼ','t͡ʃʼ','t͡ɬʼ']){const {air}=make('ʔɑ̀.'+c+'ɑ̀'),top=Math.max(...air.mouth);assert(top>15&&top<30,c+' '+top)}
assert(Math.max(...make('ʔɑ̀.tʰɑ̀').air.mouth)<=8.01);
// Every ejective can be used in any language.
for(const c of ['pʼ','qʼ','cʼ'])assert(Math.max(...L.breathe(L.run(W.graph(P.read('ɑ'+c+'ɑ','en'),c,'en').graph)).mouth)>12,c);
// The air model with a wall that never changes is the old one, and tensing a wall under pressure raises it.
const t=[...Array(60).keys()],flat=x=>t.map(()=>x),k={...A.BASE};
A.pressure(t,flat(.04),flat(0),k).forEach((p,i)=>near(p,A.pressure(t,flat(.04),flat(0),{...k,wall:flat(k.wall)})[i],1e-9,'wall'));
near(A.pressure(t,flat(0),flat(0),{...k,wall:t.map(i=>.68-.48*i/59)},{start:4}).at(-1),4*.73/.25,1e-6,'tensed wall');
assert.throws(()=>A.pressure(t,flat(0),flat(0),{...k,wall:[1]}),RangeError);
// 6. High and low lie about 4 semitones apart. A falling vowel starts high and ends low.
const at=(ipa,share)=>{const {tune}=make(ipa),[a,b]=parts(ipa).open.at(-1);return tune[Math.round(a+share*(b-a))]};
near(at('sɪ̀.tɪ́',.9)-at('sɪ̀.tɪ̀',.9),4,.4,'high over low');
assert(at('kɑ̀.tɑ̂ː',.2)>0&&at('kɑ̀.tɑ̂ː',.95)<-1);assert(at('kɑ̀.tɑ̌ː',.2)<-1&&at('kɑ̀.tɑ̌ː',.95)>.5);
console.log('PASS Navajo: '+Object.keys(words).length+' spellings, vowels, short '+short.join(', ')+' and long '+long.join(', ')+' ms, release to voice '+vot.join(', ')+' ms, ejective pressure, and tones');

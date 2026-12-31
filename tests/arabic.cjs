'use strict';
// Checks Arabic spelling, the dictionary, vowels, lengths, pitch, and emphatic consonants. Numbers and sources: docs/text.md,
// docs/vowels.md and docs/pitch.md. It says nothing about how the words sound to a listener.
const assert=require('node:assert/strict');
const P=require('../text/pronounce.js'),D=require('../text/arabic.js'),W=require('../text/plan.js'),L=require('../gl04/link.js'),V=require('../gl08/model.js'),G=require('../gl04/geometry.js');
const near=(x,to,by,what)=>assert(Math.abs(x-to)<=by,what+' '+x+', expected '+to);
// 1. Words from the dictionary, with vowel marks, and in Latin letters.
const words={'طبيعة':'tˤaˈbiː.ʕa','كتاب':'kʰiˈtʰaːb','مدرسة':'ˈmad.ra.sa','شمس':'ʃams','الشمس':'ʔaʃˈʃams','القمر':'ˈʔal.qa.mar','قلب':'qalb','صباح':'sˤaˈbaːħ','قهوة':'ˈqah.wa','الله':'ʔalˤˈlˤaːh','استقلال':'ʔis.tʰiqˈlaːl','بيت':'bajt'};
const marked={'كَتَبَ':'ˈkʰa.tʰa.ba','مُدَرِّس':'muˈdar.ris','كِتَابٌ':'kʰiˈtʰaː.bun','اَلشَّمْسُ':'ʔaʃˈʃam.su','قُرْآن':'qurˈʔaːn','مُوسِيقَى':'muːˈsiː.qaː','مَدِينَة':'maˈdiː.na','ضَوْء':'dˤawʔ'};
const latin={'madīna':'maˈdiː.na','ṣabāḥ':'sˤaˈbaːħ','al-shams':'ʔaʃˈʃams','al-qamar':'ˈʔal.qa.mar','ʿarabī':'ˈʕa.ra.biː','7ubb':'ħubb','kitaab':'kʰiˈtʰaːb'};
for(const [list,dictionary] of [[words,D],[marked,null],[latin,null]])for(const [w,ipa] of Object.entries(list)){
  const all=P.arabic(w,dictionary);assert.equal(all[0],ipa,w);for(const x of all)assert.equal(P.write(P.read(x,'ar')),x,w);
}
assert(P.arabic('كتاب',D).length>1);assert.deepEqual(P.arabic('ظظظ',D),[]);
for(const bad of ['xa','كتابx','bio'])assert.throws(()=>P.arabic(bad,D),RangeError,bad);assert.throws(()=>P.arabic('كتاب',null),RangeError);
// Every word of the dictionary can be read back.
let count=0;for(const line of D.text.trim().split('\n')){const w=line.slice(0,line.indexOf(' '));if(count++%7)continue;const all=P.arabic(w,D);assert(all.length,w);for(const x of all)assert.equal(P.write(P.read(x,'ar')),x,w)}
assert.equal(count,D.count);
// 2. Vowels sit at their references.
for(const v of V.arabic)G.resonances(G.shape(v.posture).areas,2).forEach((x,i)=>assert(Math.abs(x/v.reference[i]-1)<.015,v.symbol+' '+x));
// 3. Whole words. Stops and nasals close, vowels are voiced, and every link settles.
const make=ipa=>{const {graph,nodes,rules}=W.graph(P.read(ipa,'ar'),ipa,'ar'),run=L.run(graph),air=L.breathe(run);return {nodes,rules,run,air,tune:L.melody(run)}};
for(const w of ['طبيعة','كتاب','شمس','القمر','الله','قلب']){
  const {nodes,rules,air}=make(P.arabic(w,D)[0]);
  for(const r of rules)assert(Math.abs(r.settled_deg-r.lag_deg)<1e-3,w+' '+r.rule);
  for(const n of nodes){
    if(n.role==='vowel')assert(air.can.slice(Math.round(n.on)+20,Math.round(n.on+n.long)).filter(Boolean).length>30,w+' '+n.sound+' is voiced');
    if(/^([ptkcbdqmn]ʰ?|[td]ˤ)$/.test(n.sound)&&n.role!=='nose')assert(air.spans.some(([a,b])=>a<n.on+n.long+60&&b>n.on),w+' '+n.sound+' closes');
  }
}
// 4. Vowel lengths against Norlin (1984), and F2 after emphatic consonants against Abudalbuh (2011). One value was set from the second.
function vowel(ipa){
  const {run,air}=make(ipa),open=t=>air.can[t]&&!air.spans.some(([a,b])=>t>=a&&t<b);let best=[],now=[];
  for(let t=0;t<=air.can.length;t++){if(t<air.can.length&&open(t))now.push(t);else{if(now.length>best.length)best=now;now=[]}}
  return {long:best.length,f2:G.resonances(run.frames[best[Math.floor(.06*best.length)]].areas,2)[1]};
}
const drops={};
for(const [v,long,drop] of [['a',84,422],['iː',131,437],['uː',139,268]]){
  const [t,T,s,S]=['tʰ','tˤ','s','sˤ'].map(c=>vowel(c+v+'b'));for(const x of [t,T,s,S])near(x.long,long,12,v+' lasts');
  drops[v]=Math.round((t.f2-T.f2+s.f2-S.f2)/2);near(drops[v],drop,80,'F2 drop of '+v);
}
near(vowel('saːb').long/vowel('sab').long,158/84,.15,'long over short');
// 5. A long consonant is held about 100 ms longer, or 68 for m.
const shut=ipa=>{const [,[a,b]]=make(ipa).air.spans;return b-a};near(shut('ˈbab.ba')-shut('ˈba.ba'),100,12,'bb');near(shut('ˈmam.ma')-shut('ˈma.ma'),68,10,'mm');
// 6. Pitch rises on the stressed syllable by about as much as in Hellmuth (2006), then falls.
const {air,tune}=make('maˈdiː.na'),sung=tune.filter((_,t)=>air.can[t]),top=Math.max(...sung);near(top-Math.min(...sung),3.7,.5,'pitch range');assert(sung.at(-1)<top-3);
console.log('PASS Arabic: '+count+' dictionary words, '+(Object.keys(marked).length+Object.keys(latin).length)+' spellings, vowels, closures, lengths, pitch, and F2 drops of '+Object.values(drops).join(', ')+' Hz');

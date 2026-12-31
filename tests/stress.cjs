'use strict';
// Checks the pitch of stressed syllables. The numbers and their sources are in docs/pitch.md.
const assert=require('node:assert/strict');
const L=require('../gl04/link.js'),P=require('../text/pronounce.js'),W=require('../text/plan.js');
// Pitch in each vowel, from the end of the consonant before it to the next closure or the end of voicing.
const say=(ipa,lang)=>{
  const {graph,nodes}=W.graph(P.read(ipa,lang),ipa,lang),run=L.run(graph),air=L.breathe(run),tune=L.melody(run),vs=nodes.filter(n=>n.role==='vowel');
  assert(tune,ipa+' has pitch');
  const own=k=>nodes.filter(n=>n.syllable===k&&/onset|vowel/.test(n.role)),shut=t=>air.spans.some(([a,b])=>t>=a&&t<b);
  const vowels=vs.map((v,i)=>{
    const x=[],to=vs[i+1]?.on??tune.length;
    for(let t=Math.round(Math.max(v.on,...own(v.syllable).filter(n=>n.role==='onset').map(n=>n.on+n.long-15)));t<to;t++){if(air.can[t]&&!shut(t))x.push(tune[t]);else if(x.length>25)break;else x.length=0}
    const s=[...x].sort((a,b)=>a-b),mean=x.reduce((a,b)=>a+b,0)/x.length;
    return {first:x[0],last:x.at(-1),median:s[s.length>>1],range:s.at(-1)-s[0],sd:Math.sqrt(x.reduce((a,b)=>a+(b-mean)**2,0)/x.length)};
  });
  const heard=[...tune.keys()].filter(t=>air.can[t]),top=heard.reduce((a,t)=>tune[t]>tune[a]?t:a,heard[0]);
  return {graph,run,tune,vowels,top,starts:vs.map(v=>Math.min(...own(v.syllable).map(n=>n.on)))};
};
const near=(x,y,by,name)=>assert(Math.abs(x-y)<=by,name+' '+x.toFixed(2)+', expected '+y);
// 1. English and German: the peak comes 174 and 205 ms into the stressed syllable (Grabe 1998, Table 1 of Chapter 4). Set.
const en=say('fəˈneɪʃ','en'),de=say('baˈnaːnə','de');
near(en.top-en.starts[1],174,10,'English peak');near(de.top-de.starts[1],205,10,'German peak');
// German cuts the fall short in a short vowel (Grabe 1998, Chapter 5). Not set: it follows from the late peak.
const fall=v=>v.first-v.last,long=fall(say('ʃiːf','de').vowels[0]),short=fall(say('ʃɪf','de').vowels[0]);assert(short<.4*long,'German falls '+short+' '+long);
// 2. English: about 2.9 semitones higher under stress in word lists (Eriksson & Heldner 2015, Figure 1, men, by eye). Fitted.
const ba=say('bəˈnænə','en').vowels.map(v=>v.median);near(ba[1]-(ba[0]+ba[2])/2,2.9,.6,'English stress');
const info=say('ˌɪnfəˈmeɪʃən','en').vowels;assert(info[0].median>2&&info[3].median<-2,'The secondary stress is high too');
// 3. Spanish: 5 semitones above, level, or falling 2.5 at the end of a word (Yao 2014, men). Fitted.
const es=say('ˈpapa','es').vowels,last=say('paˈpa','es').vowels[1];
near(es[0].median-es[1].median,5,.6,'Spanish stress');assert(es[0].range<1.5);near(last.first-last.last,2.5,.6,'Spanish final stress');
// 4. Portuguese: standard deviation of pitch in the vowel, 1.1 semitones, or 2.0 at the end of a word (Barbosa et al. 2013). Fitted.
near(say('ˈpapɐ','pt').vowels[0].sd,1.1,.2,'Portuguese stress');near(say('paˈpa','pt').vowels[1].sd,2,.2,'Portuguese final stress');
// 5. French falls on the last syllable. A Greek word without a mark has no stress and stays flat.
const fr=say('ʃɔkɔla','fr').vowels;assert(fr[1].median>fr[0].median+1&&fr[2].median<-3);
assert.equal(L.melody(L.run(W.graph(P.read('pa.pa','el'),'papa','el').graph)),null);assert(say('paˈpa','el').vowels[1].first>2);
// 6. Pitch changes nothing else: without its gestures every opening of the tract is the same.
for(const [w,l] of [['bəˈnænə','en'],['baˈnaːnə','de'],['kaˈmino','es'],['θaˈlasa','el'],['ʃɔkɔla','fr'],['paˈpa','pt']]){
  const {graph,run}=say(w,l),plain=structuredClone(graph);for(const o of plain.oscillators)o.gestures=o.gestures.filter(g=>g.task!=='PITCH');
  const other=L.run(plain);assert.equal(L.melody(other),null);
  run.frames.forEach((f,t)=>f.areas.forEach((a,i)=>assert(Math.abs(a-other.frames[t].areas[i])<1e-6,w)));
}
console.log('PASS stress: English peak '+Math.round(en.top-en.starts[1])+' ms, German '+Math.round(de.top-de.starts[1])+' ms, and pitch in Spanish, Portuguese, French and Greek');

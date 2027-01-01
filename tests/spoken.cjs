'use strict';
// Shared by the checks of single languages: a word from IPA to air and pitch, and what to measure in it.
const assert=require('node:assert/strict');
const P=require('../text/pronounce.js'),W=require('../text/plan.js'),L=require('../gl04/link.js'),V=require('../gl08/model.js'),G=require('../gl04/geometry.js');
const near=(x,to,by,what)=>assert(Math.abs(x-to)<=by,what+' '+x+', expected '+to);
const make=(ipa,lang)=>{const {graph,nodes,rules}=W.graph(P.read(ipa,lang),ipa,lang),run=L.run(graph),air=L.breathe(run);return {nodes,rules,run,air,tune:L.melody(run)}};
// Stretches with voice and an open mouth (ms).
const open=(ipa,lang)=>{const {air}=make(ipa,lang),shut=t=>air.spans.some(([a,b])=>t>=a&&t<b),out=[];let from=-1;
  for(let t=0;t<=air.can.length;t++){const on=t<air.can.length&&air.can[t]&&!shut(t);if(on&&from<0)from=t;if(!on&&from>=0){if(t-from>20)out.push(t-from);from=-1}}return out};
// From the release of the closure around the consonant to steady voice (ms).
const breath=(ipa,lang,k=0)=>{const {air}=make(ipa,lang),end=air.spans[k][1];let t=end;while(!air.can[t])t++;return t-end};
function spellings(list,f,lang){
  for(const [w,x] of Object.entries(list)){const ipa=P.write(P.read(x,lang));assert.equal(f(w)[0].normalize('NFD'),x.normalize('NFD'),w);assert.equal(ipa.normalize('NFD'),x.normalize('NFD'),w+' read back')}
}
// Vowels sit at their references, or as close as `far` says where the tract cannot reach one, and none has the posture of another symbol.
function vowels(name,far={}){
  const keys=['jaw','root','body','place','front','lip','extension','tip','blade'],lists=Object.keys(V).filter(k=>Array.isArray(V[k])&&V[k][0]?.posture);
  assert(lists.length>12);
  for(const n of V[name]){
    G.resonances(G.shape(n.posture).areas,2).forEach((x,i)=>assert(Math.abs(x/n.reference[i]-1)<(far[n.symbol]??.01),n.symbol+' '+x));
    for(const v of lists.flatMap(k=>V[k]))assert(v.symbol===n.symbol||keys.some(k=>v.posture[k]!==n.posture[k]),n.symbol+' has the posture of '+v.symbol);
  }
}
// Stops close, vowels have voice (not a voiceless consonant that fills a syllable, as in Tashlhiyt), and a link that nothing competes with settles where it was asked to.
// A vowel can sound for up to `late` ms after the next consonant starts to form. That matters only where vowels are very short.
function words(list,lang,late=0){
  for(const ipa of list){
    const {nodes,rules,air}=make(ipa,lang);
    for(const r of rules)if(!/cluster|competing|together/i.test(r.rule)&&!nodes.some(n=>n.role==='onset'&&[r.to,r.from].includes(n.id)))assert(Math.abs(r.settled_deg-r.lag_deg)<1,ipa+' '+r.rule);
    for(const n of nodes){
      if(n.role==='vowel'&&n.long>60&&!/^[ptkqfsʃχħ].*\u0329$/.test(n.sound))assert(air.can.slice(Math.round(n.on)+20,Math.round(n.on+n.long)+late).filter(Boolean).length>20,ipa+' '+n.sound+' has voice');
      if(/^[ᵐⁿᶮᵑ]?([ptkcqbdɡɟmnɲŋɴɓɗʄɠ]|.͡.)[ʰʼʱʲ]?$/.test(n.sound)&&n.role!=='nose')assert(air.spans.some(([a,b])=>a<n.on+n.long+60&&b>n.on),ipa+' '+n.sound+' closes');
    }
    assert(!air.can.slice(0,150).some(Boolean)&&!air.can.slice(-60).some(Boolean),ipa+' is silent at both ends');
  }
}
module.exports={assert,P,W,L,V,G,near,make,open,breath,spellings,vowels,words};

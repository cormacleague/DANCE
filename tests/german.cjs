'use strict';
// Checks German spellings, vowels, and timing. The numbers and their sources are in docs/text.md and docs/vowels.md.
// It says nothing about how the words sound to a listener.
const assert=require('node:assert/strict');
const P=require('../text/pronounce.js'),D=require('../text/german.js'),W=require('../text/plan.js'),L=require('../gl04/link.js'),A=require('../audio/engine.js'),V=require('../gl08/model.js'),G=require('../gl04/geometry.js');
// 1. Dictionary words, some of them found from a shorter word.
assert.equal(D.count,187385);
const words={Apfelstrudel:'ˈa.p͡fəlˌʃtʁuː.dəl',Haus:'haʊs','Häuser':'ˈhɔɪ.zɐ',Computer:'kʰɔmˈpʰjuː.tɐ',Schmetterling:'ˈʃmɛ.tɐ.lɪŋ',sprechen:'ˈʃpʁɛ.çən',Pferd:'p͡feːɐ̯t','Straße':'ˈʃtʁaː.sə',beantworten:'bəˈʔant.vɔʁ.tən',
  Kiste:'ˈkʰɪs.tə',Hunde:'ˈhʊn.də',Hund:'hʊnt','Könige':'ˈkʰøː.nɪ.ɡə',Restaurant:'ʁɛs.toˈʁɑ̃ː',Familie:'faˈmiː.ljə',Pflanze:'ˈp͡flan.t͡sə','Haustür':'ˈhaʊsˌtʰyːɐ̯'};
for(const [w,ipa] of Object.entries(words)){
  const all=P.german(w,D);assert.equal(all[0],ipa,w);assert.deepEqual(P.german(w.toUpperCase().replace('SS','ss'),D).length>0||/ß/.test(w),true,w);
  for(const i of all)assert.equal(P.write(P.read(i,'de')),i,w);
}
assert.deepEqual(P.german('Mädchen',D),['ˈmeːt.çən','ˈmɛːt.çən']);assert.deepEqual(P.german('xyz',D),[]);
// Endings give back forms that the file leaves out.
for(const w of ['machst','kindern','hunde','computers'])assert(!D.text.includes('\n'+w+' ')&&P.german(w,D).length,w);
for(const bad of ['ːa','aꜜ'])assert.throws(()=>P.read(bad,'de'),RangeError,bad);
assert.throws(()=>P.read('aː','en'),RangeError);
// 2. Vowels sit at the medians of Pätzold & Simpson (1997).
assert.equal(V.german.length,16);
for(const v of V.german)G.resonances(G.shape(v.posture).areas,2).forEach((x,i)=>assert(Math.abs(x/v.reference[i]-1)<.02,v.symbol+' '+x));
for(const [s,long] of [['a',true],['a',false],['e',false],['ə',false]])assert.deepEqual(W.vowelFor(s,'de',long).posture,V.german.find(v=>v.symbol===(long?s+'ː':s==='e'?'eː':s)).posture);
// 3. Whole words.
const make=ipa=>{const {graph,nodes,rules}=W.graph(P.read(ipa,'de'),ipa,'de'),run=L.run(graph);return {graph,nodes,rules,run,air:L.breathe(run)}};
for(const w of ['Apfelstrudel','Haus','beantworten','Pferd','Strumpf','sprechen','Zwetschge','Eichhörnchen','Restaurant','Feuer','Hunde','abzuweichen']){
  const ipa=P.german(w,D)[0],{graph,nodes,run,air}=make(ipa);
  assert(!air.can.slice(0,W.LEAD).some(Boolean)&&!air.can.slice(-60).some(Boolean),w+' voiced at rest');
  for(const n of nodes){
    if(n.role==='vowel'){const on=air.can.slice(Math.round(n.on)+20,Math.round(n.on+n.long)).filter(Boolean).length;assert(on>45,w+' '+n.sound+' voiced '+on)}
    if(/^([ptkbdɡmnŋ]ʰ?|.͡.)$/.test(n.sound)&&n.role!=='nose')assert(air.spans.some(([a,b])=>a<n.on+n.long+60&&b>n.on),w+' '+n.sound+' closes');
  }
  const x=A.render(run.frames.map(f=>f.areas),135,air.flow);let top=0;for(const v of x){assert(Number.isFinite(v));top=Math.max(top,Math.abs(v))}
  assert(top>.05&&top<=1,w);
  const score=L.toScore(graph);assert.deepEqual(JSON.parse(JSON.stringify(L.toScore(JSON.parse(JSON.stringify(score))))),JSON.parse(JSON.stringify(score)));
}
// The voice stops for [ʔ]. The mouth stays shut from [m] into [p͡f].
{
  const {nodes,air}=make('bəˈʔan'),q=nodes.find(n=>n.sound==='ʔ');assert(air.can.slice(Math.round(q.on)+40,Math.round(q.on+q.long)).some(x=>!x));
  assert.equal(make('ʃtʁʊmp͡f').air.spans.length,2);
}
// 4. Length. Set: a long vowel under stress sounds for about twice as long as a short one, and stressed syllables take 1.2 times as long.
{
  const heard=ipa=>{const {air}=make(ipa),[a,b]=air.spans;return b[0]-a[1]};
  for(const [long,short] of [['biːt','bɪt'],['ˈbiː.tə','ˈbɪ.tə'],['ˈbaː.tə','ˈba.tə']]){const r=heard(long)/heard(short);assert(r>1.8&&r<2.2,long+' '+r)}
  const second=ipa=>{const v=make(ipa).nodes.filter(n=>n.role==='vowel');return v[2].on-v[1].on},r=second('taˈta.ta')/second('ˈta.ta.ta');
  assert(Math.abs(r-1.2)<.05,'stress '+r);
}
console.log('PASS German: dictionary, endings, vowels, 12 words, long and short vowels, stress');

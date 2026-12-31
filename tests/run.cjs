// Runs travel from the worker to the page as flat arrays. Nothing may be lost on the way. See docs/performance.md.
const assert=require('node:assert/strict'),fs=require('node:fs');
const R=require('../gl04/run.js'),L=require('../gl04/link.js'),W=require('../gl04/words.js'),P=require('../text/pronounce.js'),T=require('../text/plan.js');
const word=(ipa,lang)=>T.graph(P.read(ipa,lang),ipa,lang).graph,long=word('ˈkɑn.tʃə','en');
for(const [name,source,every] of [['pie',W.pie,1],['sibilants',long,1],['preview',long,5],['ejective',word(P.navajo('yáʼátʼééh')[0].ipa??P.navajo('yáʼátʼééh')[0],'nv'),1]]){
  const run=R.build(source,every),packed=structuredClone(R.pack(run),{transfer:[]}),page=R.open(packed,source);
  assert.deepEqual(page.frames(),run.frames.map(f=>({...f,minima:f.minima,areas:[...f.areas]})),name+' frames');
  const plain=p=>({...p,...(p.slits&&{slits:p.slits.map(c=>({...c}))})});
  assert.deepEqual(page.postures(),run.postures.map(plain),name+' postures');
  run.rows.forEach((r,t)=>assert.deepEqual([...page.q(t)],r.q));
  assert.deepEqual([page.last,page.peak,page.sections,page.gap,page.ticks,page.score],[run.last,run.peak,run.sections,run.gap,run.ticks,run.score]);
  assert.equal(run.frames[page.tight].tightest.raw,Math.min(...run.frames.map(f=>f.tightest.raw)));
  if(every>1){assert.equal(page.air,undefined);assert.deepEqual(page.frame(12),page.frames()[2]);continue}
  assert.deepEqual([...page.air.mouth],run.air.mouth);assert.deepEqual(page.air.can,run.air.can);
  for(const k of Object.keys(run.air.flow))assert.deepEqual([...page.air.flow[k]],[...run.air.flow[k]],k);
  assert.deepEqual(page.tune&&[...page.tune],L.melody(run));
  assert.deepEqual(page.areas().map(a=>[...a]),run.frames.map(f=>f.areas));
  assert(R.buffers(packed).every(b=>b instanceof ArrayBuffer));
}
// The longest score, with more sections than a function can take arguments.
{const s={...L.toScore(long),duration_ms:3000},r=R.build(s);assert(r.last===3000&&r.peak===r.frames.reduce((m,f)=>Math.max(m,...f.rows.map(x=>x.area)),0))}
console.log('PASS packed runs, the 3 s limit and playback data');

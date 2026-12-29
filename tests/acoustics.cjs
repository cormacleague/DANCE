const assert=require('node:assert/strict');
const G=require('../gl04/geometry.js');
const A=require('../audio/engine.js');
const {sharedJaw}=require('../gl03/model.js');
const near=(a,b)=>assert(Math.abs(a-b)<1e-9,[a,b]);
const held=(p,f=135)=>A.render(Array(901).fill(G.shape(p).areas),f);
const fixed=held(G.neutral);
assert.equal(fixed.length,39690);
assert.deepEqual(fixed,held(G.neutral));
assert.notDeepEqual(fixed,held(G.neutral,200));
const identities=new Set();
for(const [name,p] of Object.entries(G.presets)){
  const g=G.shape(p);
  const audio=held(p);
  const rms=Math.sqrt(audio.reduce((s,v)=>s+v*v,0)/audio.length);
  assert(rms>.01&&rms<.4,name+' RMS '+rms);
  assert(audio.every(v=>Math.abs(v)<.81));
  assert.equal(audio[0],0);
  assert(Math.abs(audio.at(-1))===0);
  identities.add(Buffer.from(A.wav(audio)).toString('base64'));
}
assert.equal(identities.size,5);
for(const jaw of [-3,0,9])for(const body of [-5,16])for(const tip of [0,14])
for(const extension of [0,1,2,3])for(const lip of [0,10]){
  const m=G.shape({...G.neutral,jaw,body,tip,extension,lip});
  near(m.length,(44+extension)*350000/88200);
  assert.equal(m.rows.length,44+extension);
  for(const r of m.rows){
    near(Math.hypot(r.x-r.lx,r.y-r.ly),r.gap);
    near(r.area,Math.PI*r.gap*r.gap/4);
    near(m.areas[r.i],Math.max(Math.PI/16,r.area));
  }
  for(const a of m.minima)near(a.raw,Math.min(...m.rows.filter(r=>r.region===a.region).map(r=>r.raw)));
}
const neutral=G.shape(G.neutral);
near(neutral.rows.at(-1).gap,9);
assert(G.shape({...G.neutral,jaw:9}).rows.at(-1).gap>9);
assert.equal(G.shape({...G.neutral,lip:10}).rows.at(-1).area,0);
assert.equal(G.shape(G.presets['Tip constriction']).tightest.region,'Tip');
assert.equal(G.shape(G.presets['High front']).tightest.region,'Body');
assert.throws(()=>G.shape({...G.neutral,blade:200}));
assert.throws(()=>A.render([Array(44).fill(0),neutral.areas]));
const voice=p=>A.render(sharedJaw(p).rows.map(r=>A.proxy(r.lip,r.tip)));
const reference=voice({lag:0});
assert.deepEqual(reference,voice({lag:0,cost:10}));
assert.notDeepEqual(reference,voice({lag:50}));
const wav=new DataView(A.wav(reference));
assert.equal(wav.getUint32(24,true),44100);
assert.equal(wav.getUint32(40,true),26460*2);
console.log('PASS 96 geometry settings, held postures, WAV, lag effects and jaw-cost invariance');

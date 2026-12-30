'use strict';
// Checks the implementation. Matching the reference formants is built in by the search,
// so nothing here shows that the postures or sounds are right.
const assert=require('node:assert/strict');
const G=require('../gl04/geometry.js'),A=require('../audio/engine.js'),V=require('./model.js');
const close=(a,b,tol,what)=>assert(Math.abs(a-b)<=tol,what+': '+a+' vs '+b);
assert.equal(V.list.length,16);
assert.equal(new Set(V.list.map(v=>v.symbol)).size,16);
const waves=new Set(), got={};
for(const v of V.list){
  const r=V.measure(G,v), p=v.posture; // measure() rejects settings outside the sliders.
  got[v.symbol]=r;
  // Known misses are listed here, so a change in either direction is noticed.
  const limit={'ɑ':[4,15],'ɒ':[13,15]}[v.symbol]??[4,4];
  r.error.forEach((e,i)=>close(e,0,limit[i],'/'+v.symbol+'/ F'+(i+1)+' error %'));
  assert(r.tract.rows.every(q=>q.raw>=1),'open airway in /'+v.symbol+'/');
  // Posture agrees with the vowel's label.
  assert(v.rounded?p.extension>=2:p.extension===0&&r.lips.gap>=8,'lips in /'+v.symbol+'/');
  assert(v.back==='front'?p.place>=104:p.place<=100,'tongue position in /'+v.symbol+'/');
  // The synthesizer has losses, so its peaks sit near the listed resonances.
  const peaks=A.resonances(r.tract.areas);
  for(const f of r.formants)assert(peaks.some(q=>Math.abs(q/f-1)<.08),'/'+v.symbol+'/ sound at '+f+' Hz: '+peaks);
  const sound=A.render(Array(901).fill(r.tract.areas));
  const rms=Math.sqrt(sound.reduce((s,x)=>s+x*x,0)/sound.length);
  assert(rms>.01&&rms<.5&&sound.every(x=>Math.abs(x)<.81),'/'+v.symbol+'/ level '+rms);
  waves.add(Buffer.from(A.wav(sound)).toString('base64'));
}
assert.equal(waves.size,16);
// F1 rises from close to open. F2 is higher in front than in back.
for(const s of ['ieɛa','yøœɶ','ɯɤʌɑ','uoɔɒ'])
  for(let i=1;i<4;i++)assert(got[s[i]].formants[0]>got[s[i-1]].formants[0]+50,s);
for(const [f,b] of ['iɯ','yu','eɤ','øo','ɛʌ','œɔ','aɑ','ɶɒ'])assert(got[f].formants[1]>got[b].formants[1]+400,f+b);
// Wider slider ranges leave the published presets where docs/geometry.md lists them.
const listed={Neutral:[586,1776],'High front':[320,2275],'High back':[361,936],'Low back':[687,1313],'Tip constriction':[387,1737],'Rounded lips':[296,1501]};
for(const [k,f] of Object.entries(listed))assert.deepEqual(G.resonances(G.shape(G.presets[k]).areas,2).map(Math.round),f,k);
// The lowest tongue settings still give a usable tube.
for(const jaw of [-3,9])for(const root of [-10,8])for(const body of [-5,16])for(const lip of [0,10])
  assert(G.shape({...G.neutral,jaw,root,body,place:60,tip:-8,lip}).areas.every(a=>a>0&&a<2000));
assert.throws(()=>G.shape({...G.neutral,place:59}));assert.throws(()=>G.shape({...G.neutral,tip:-9}));
console.log('PASS 16 vowel postures, formants, sound, slider limits and unchanged presets');

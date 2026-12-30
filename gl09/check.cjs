'use strict';
// Checks that the consonants do what docs/consonants.md says. Nothing here shows that they sound right.
const assert=require('node:assert/strict');
const G=require('../gl04/geometry.js'),A=require('../audio/engine.js'),V=require('../gl08/model.js'),C=require('./model.js'),F=require('../engine/airflow.js');
const areas=r=>r.frames.map(f=>f.areas);
assert.equal(C.list.length,15);
// 1. The noise source leaves every earlier sound unchanged, and repeats exactly.
{
  const f=Array(301).fill(G.shape(G.neutral).areas),n=f.length,fill=x=>Array(n).fill(x);
  const plain=A.render(f),quiet={voice:fill(1),breath:fill(0),hiss:fill(0),at:fill(20)};
  assert.deepEqual(A.render(f,135,quiet),plain);
  const loud={...quiet,voice:fill(0),breath:fill(.1),hiss:fill(.1)};
  assert.deepEqual(A.render(f,135,loud),A.render(f,135,loud));
  assert.notDeepEqual(A.render(f,135,loud),plain);
  assert(A.render(f,135,{...quiet,voice:fill(0)}).every(x=>x===0),'silent without voice or noise');
  for(const bad of [{...quiet,hiss:fill(-1)},{...quiet,voice:[1]},{voice:fill(1)}])assert.throws(()=>A.render(f,135,bad));
}
// 2. The approximants match Klatt (1980), Table III, within 10%.
for(const c of C.list.filter(c=>c.reference))
  G.resonances(G.shape(c.to).areas,3).forEach((f,i)=>assert(Math.abs(f/c.reference[i]-1)<.1,c.symbol+' F'+(i+1)+' '+f));
const onset=(r,from)=>r.can.findIndex((on,t)=>t>=from&&on)-from;
const f2=(r,t)=>G.resonances(r.frames[t].areas,2)[1];
const runs={};
for(const c of C.list)for(const v of V.list){
  const r=C.run(c,v),what=v.symbol+c.symbol+v.symbol;runs[c.symbol+v.symbol]=r;
  // The vowel is intact before the consonant and again at the end.
  assert.deepEqual(r.postures[0],v.posture);
  for(const k in v.posture)assert(Math.abs(r.postures[r.last][k]-v.posture[k])<=.003*Math.abs(r.top[k]-v.posture[k]),what+' returns '+k);
  assert(r.can[0]&&r.can[r.last],what+' voiced vowel');
  const gaps=r.frames.map(f=>f.tightest.raw),low=Math.min(...gaps);
  if(c.manner==='plosive'){
    // One closure, 3 mm past contact, that opens again. Pressure builds behind it.
    assert(low<-2.7&&low>-3.3,what+' closure '+low);
    gaps.forEach((g,t)=>assert.equal(g<=0,t>=r.shut[0]&&t<r.shut[1],what+' closes once'));
    assert(Math.max(...r.mouth)>6.5,what+' pressure');
    const wait=onset(r,r.shut[1]);
    assert(c.voiced?wait>=0&&wait<=40:wait>=55&&wait<=100,what+' voice onset '+wait);
    // AIR/1 gives the same onset.
    const vot=F.onset({t:gaps.map((_,t)=>t),open:r.shut[1],release:r.shut[1]-1,P:r.mouth,area:r.glottis},F.BASE);
    assert(Math.abs(vot-1-wait)<=1,what+' agrees with AIR/1: '+vot);
  }else assert(low>.4&&!r.shut,what+' stays open '+low);
  if(c.manner==='fricative')assert(r.can.some(x=>!x),what+' voiceless');
  if(c.manner==='approximant'){
    assert(r.can.every(Boolean),what+' voiced throughout');
    // Between vowels the shared tube length loosens the match to Klatt.
    G.resonances(r.frames[r.peak].areas,3).forEach((f,i)=>assert(Math.abs(f/c.reference[i]-1)<(c.symbol==='w'?.17:.1),what+' F'+(i+1)));
  }
  // The hiss of a tongue tip fricative starts at the tongue tip.
  if(c.make==='tip'&&c.manner==='fricative')for(let t=340;t<=390;t++)assert(Math.abs(r.frames[t].rows[r.flow.at[t]].wall-c.to.blade)<5,what+' hiss');
}
// Only the glottis separates each pair.
for(const [a,b] of ['pb','td','kɡ'])for(const v of V.list){
  const x=runs[a+v.symbol],y=runs[b+v.symbol];
  assert.deepEqual(x.postures,y.postures);
  assert(onset(x,x.shut[1])>onset(y,y.shut[1])+30,a+b+' '+v.symbol);
}
// 3. F2 rises from /d/ into /i/ and falls into /ɑ/.
{const at=v=>{const r=runs['d'+v];return f2(r,r.shut[1]+10)-f2(r,0)};assert(at('i')<-100&&at('ɑ')>300)}
// 4. F2 after release against F2 in the vowel. Speakers order the slopes b > ɡ > d. The model does not:
// /b/ comes out too low. The ranges are the documented values, so a change is noticed.
for(const [s,want] of [['b',.50],['d',.52],['ɡ',1.09]]){
  const p=V.list.map(v=>{const r=runs[s+v.symbol];return [f2(r,0),f2(r,r.shut[1]+10)]});
  const [mx,my]=[0,1].map(i=>p.reduce((a,q)=>a+q[i],0)/p.length);
  const slope=p.reduce((a,q)=>a+(q[0]-mx)*(q[1]-my),0)/p.reduce((a,q)=>a+(q[0]-mx)**2,0);
  assert(Math.abs(slope-want)<.02,s+' slope '+slope);
}
// 5. Sound: finite and bounded, stops nearly silent while closed, /s/ higher in pitch than /ʃ/.
const rms=(x,a,b)=>{let s=0;for(let i=Math.round(a*44.1);i<b*44.1;i++)s+=x[i]**2;return Math.sqrt(s/((b-a)*44.1))};
const peak=(x,from)=>{
  const a=Math.round(from*44.1),n=2205,p=[];
  for(let f=200;f<12000;f+=100){let re=0,im=0;for(let i=0;i<n;i++){const y=x[a+i]*(1-Math.cos(2*Math.PI*i/n)),w=2*Math.PI*f*i/44100;re+=y*Math.cos(w);im+=y*Math.sin(w)}p.push(re*re+im*im)}
  const s=p.map((_,i)=>p.slice(Math.max(0,i-2),i+3).reduce((q,z)=>q+z,0));
  return 200+100*s.indexOf(Math.max(...s));
};
for(const v of ['a','i','u']){
  const top={};
  for(const c of C.list){
    const r=runs[c.symbol+v],x=A.render(areas(r),135,r.flow),what=v+c.symbol+v,vowel=rms(x,60,160);
    assert(x.every(q=>Number.isFinite(q)&&Math.abs(q)<.81),what);
    if(r.shut)assert(rms(x,r.shut[1]-15,r.shut[1])<.1*vowel,what+' closed');
    if(c.manner==='fricative'){const l=rms(x,340,390)/vowel;assert(l>.03&&l<1.1,what+' level '+l);top[c.symbol]=peak(x,340)}
  }
  assert(top.s>top['ʃ']+500,v+': '+JSON.stringify(top));
}
assert.deepEqual(A.render(areas(runs.sa),135,runs.sa.flow),A.render(areas(runs.sa),135,C.run(C.find('s'),V.find('a')).flow));
console.log('PASS 15 consonants with 25 vowels: closure, pressure, voice onset, noise and unchanged earlier sound');

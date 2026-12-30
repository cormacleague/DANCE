'use strict';
const assert=require('node:assert/strict');
const P=require('./planner'), S=require('../gl06/score');
const G=require('../scope/bridge'), A=require('../audio/engine');
const near=(a,b,tol=1e-8)=>assert(Math.abs(a-b)<tol,a+' vs '+b);
const run=(overrides={},n=1)=>P.plan({...P.defaults,...overrides},n);
const pair=p=>run({mode:'pair',...p});
for(const target of [-180,-90,0,90,180]){
  const initial=target>0?target-65:target+65;
  const r=pair({initial,target,strength:2,settle:450});
  // Exact solution of error' = -2 K sin(error).
  const expected=2*Math.atan(Math.tan((initial-target)*Math.PI/360)*Math.exp(-4*.45));
  near(r.lags[0]*2*Math.PI,expected+target*Math.PI/180);
}
for(const hz of [2,4,7]){
  near(pair({target:180,initial:180,hz}).ms[0],500/hz);
  near(pair({target:0,initial:0,hz}).ms[0],0);
}
const drift=pair({initial:0,strength:0,detune:.75});
near(drift.rows.at(-1).x[1]-drift.rows.at(-1).x[0],1.5*Math.PI);
near(drift.ms[0],250/4.375);
const locked=pair({detune:.5,settle:2000});
near(locked.lags[0],Math.asin(-Math.PI/12)/(2*Math.PI));
const symmetry=run({settle:2000});
near(symmetry.ms[0],-1000/24,1e-5);
near(symmetry.ms[1],1000/24,1e-5);
near(run({initial:25}).ms[1],run().ms[0]);
for(const mode of ['cluster','pair'])for(const strength of [0,3,12])
for(const detune of [-1,0,1])for(const initial of [-155,47]){
  const options={mode,strength,detune,initial,competition:11,settle:720};
  const r=run(options), fine=run(options,2);
  r.rows.forEach(({v})=>near(v.reduce((a,b)=>a+b)/v.length,2*Math.PI*r.mean));
  r.rows.at(-1).x.forEach((x,i)=>near(x,fine.rows.at(-1).x[i],1e-7));
  const score=S.fromPlan(r);
  assert.deepEqual(S.check(JSON.parse(JSON.stringify(score))),score);
  assert.equal(Math.min(...score.events.map(e=>e.start)),100);
}
const score=S.fromPlan(run());
for(const bad of [{start:-1},{track:'__proto__'},{target:99},{target:NaN},{duration:1801},{start:1.2}]){
  assert.throws(()=>S.check({...score,events:[{...score.events[0],...bad}]}));
}
const lip={track:'lip',start:20,duration:100,target:9};
const rows=S.sample({...score,events:[lip,{...lip,target:3}]});
near(rows[20].lip,0);
near(rows[120].lip,6*(1-5*Math.exp(-4)));
near(rows[120].lipVelocity,6*160*Math.exp(-4));
assert.equal(rows[120].lipTarget,0);
assert.equal(rows.filter(r=>r.conflicts).length,100);
assert.equal(rows.filter(r=>r.active>1).length,0);
const shape=S.tract(G);
for(const cfg of [{lip:0,tip:0,body:0},{lip:5,tip:12,body:8},{lip:10,tip:14,body:16}]){
  const g=G.fixedFrame({...G.neutral,...cfg}), derived=shape(cfg);
  g.rows.forEach((r,i)=>{near(r.gap,derived.gap[i]);near(g.areas[i],derived.areas[i])});
}
const audio=s=>A.render(S.sample(s).map(r=>shape(r).areas));
const a=audio(score), b=audio({...score,events:score.events.map(e=>e.track==='tip'?{...e,start:e.start+40}:e)});
assert.equal(a.length,b.length);
assert(a.every(Number.isFinite)&&a.some((v,i)=>Math.abs(v-b[i])>.001));
assert.equal(new DataView(A.wav(a)).getUint32(40,true),2*a.length);
console.log('PASS exact pair, drift, lock, symmetric cluster, 36 refinement cases, score validation, motion, GL-04 gaps, WAV and timing sensitivity');
// Each score reader refuses the other's format and says where to go.
const E=require('../engine/dynamics'),example=JSON.parse(require('node:fs').readFileSync(__dirname+'/../engine/examples/overlap.json','utf8'));
assert.throws(()=>S.check(example),/Vocal tract shape/);
assert.throws(()=>E.run(score),/score editor/);
assert.throws(()=>require('../gl04/link').run(score),/score editor/);
// A held posture must close wherever the editor closes, whatever the section count.
const T=require('../gl04/geometry'),touch={...T.neutral,tip:13,body:8};
assert(Math.min(...shape({lip:0,tip:13,body:8}).gap)===0);
for(let n=38;n<=48;n++){
  const m=T.measure(touch,n);
  assert(m.tightest.raw<=0&&m.tightest.region==='Tip'&&m.areas.length===n);
  m.rows.slice(1).forEach((r,i)=>assert(r.wall>m.rows[i].wall));
}
assert(T.shape({...touch,tip:12}).tightest.gap>.5);
console.log('PASS score format messages and tongue tip closure at every section count');

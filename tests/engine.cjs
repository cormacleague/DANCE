// TD-linear/1 against the three existing models, plus invariants and rejection.
const fs=require('node:fs'), assert=require('node:assert/strict');
const E=require('../engine/dynamics.js');
const {sharedJaw}=require('../gl03/model.js');
const code=fs.readFileSync(__dirname+'/../gl02/index.html','utf8').split('<script>')[1].split('const $=')[0];
const simulate=require('node:vm').runInNewContext(code+';simulate');
let worst=0;
function near(x,y,e,msg=''){
  const d=Math.abs(x-y);
  assert(d<e,msg+' '+x+' vs '+y);
  worst=Math.max(worst,d);
}
const report=msg=>{console.log('PASS',msg,'| largest difference',worst.toExponential(1));worst=0};

for(const [cost,upper,jaw] of [[1,1.816844,1.816844],[8,2.564956,.320619]]){
  const r=E.run(E.convert['GL-01']({cost})).rows[100];
  near(r.tasks[0].z,6*(1-5*Math.exp(-4)),1e-9);
  near(r.q[0],upper,1e-6);near(r.q[2],jaw,1e-6);
}
report('GL-01 published endpoints [mm, rounded table]');

function boundary(p,tolerance,dt){
  const old=simulate(p,dt),now=E.run(E.convert['GL-02'](p));
  now.events.forEach((e,i)=>{near(e.on_ms,old.e[2*i],1e-9);near(e.off_ms,old.e[2*i+1],1e-9)});
  for(const r of now.rows){
    const d=old.at(r.t);
    near(r.s,d.s,1e-9);near(r.rate,d.rate,1e-9);near(r.tasks[0].gain,d.a,1e-9,'t='+r.t);
    near(r.tasks[0].z,d.z,tolerance);near(r.q[2],d.jaw,tolerance);near(r.q[0],d.lip,tolerance);
  }
}
for(const alpha of [0,.5,.8])for(const center of [100,140,180])
for(const width of [25,80,100])for(const duration of [40,80,110])
  boundary({alpha,center,width,duration,omega:width===25?20:width===80?40:65,cost:duration===40?1:8,ramp:0},1e-8);
report('GL-02 rectangular pulses, 81 settings [mm, ms]');
for(const p of [{ramp:15},{ramp:20,omega:65,duration:40,alpha:.8},{ramp:1,omega:20}])
  boundary({alpha:.5,center:140,width:80,omega:40,cost:1,duration:80,...p},2e-5,.0125);
report('GL-02 ramps against its midpoint method at 0.0125 ms [mm]');

for(const lag of [-100,-50,0,50,100])for(const duration of [50,100,150])for(const cost of [1,3,10]){
  const p={lag,duration,cost},old=sharedJaw(p).rows,now=E.run(E.convert['GL-03'](p)).rows;
  assert.equal(now.length,old.length);
  now.forEach((r,i)=>{
    const o=old[i];
    [[r.tasks[0].z,o.lip],[r.tasks[1].z,o.tip],[r.q[0],o.upper],[r.q[1],o.lower],[r.q[2],o.jaw],[r.q[3],o.tongue]]
      .forEach(([a,b])=>near(a,b,1e-8));
    for(const t of r.tasks)assert(Math.abs(t.residual)<1e-7);
  });
}
report('GL-03, 45 schedules [mm]');

// Blending. An isolated weight cancels, copies change nothing, and an
// unequal steady blend settles at the stiffness-weighted target.
const base=E.convert['GL-01']({cost:3}), close=base.gestures[0];
const final=(gestures,duration_ms=300,extra={})=>E.run({...base,...extra,duration_ms,gestures}).rows;
const compare=(a,b,e)=>a.forEach((r,i)=>r.q.forEach((x,j)=>near(x,b[i].q[j],e)));
compare(final([close]),final([{...close,weight:7}]),1e-12);
compare(final([close]),final([close,{...close,id:'copy'}]),1e-12);
const pair=[{...close,off:2000},{...close,id:'b',target:-3,omega:20,weight:2,off:2000}];
near(final(pair,1500).at(-1).tasks[0].z,(1600*6-2*400*3)/(1600+800),1e-9);
// That blend has damping ratio (40+2*20)/sqrt(3*(1600+800)) = 0.943 and overshoots.
assert(Math.max(...final(pair,1500).map(r=>r.tasks[0].z))>3+1e-4);
// Complementary cosine ramps keep full gain through a crossfade.
const fade=final([{...close,ramp:20},{...close,id:'b',on:80,off:200,ramp:20}]);
for(const r of fade)if(r.t>=20&&r.t<180)near(r.tasks[0].gain,1,1e-12);
report('blending rules [mm]');

// An inactive task must be absent. Adding one changes nothing.
const lone=E.convert['GL-03']({lag:0,cost:3,duration:100},false);
lone.gestures=lone.gestures.filter(g=>g.task==='LC');
const bare={...lone,tasks:[lone.tasks[0]]};
compare(E.run(lone).rows,E.run(bare).rows,1e-14);
// The lip-only trial then follows GL-03's fixed share while the lips are active.
for(const r of E.run(lone).rows)if(r.t<=220)near(r.q[2],r.tasks[0].z/7,1e-10);
report('inactive rows removed [mm]');

// Refinement on a score with ramps, blending, a slow clock and shared effectors.
const demo=JSON.parse(fs.readFileSync(__dirname+'/../engine/examples/overlap.json','utf8'));
const snapshot=JSON.stringify(demo),fine=E.run(demo,{step:.0625}).rows;
const error=step=>Math.max(...E.run(demo,{step}).rows.flatMap((r,i)=>r.q.map((x,j)=>Math.abs(x-fine[i].q[j]))));
const e1=error(1),e2=error(.5),e3=error(.25);
assert(e3<1e-9&&e1/e2>12&&e2/e3>12,[e1,e2,e3]);
console.log('PASS step refinement 1, 0.5, 0.25 ms [mm]',e1,e2,e3);
// Display sampling must not move the solution.
const coarse=E.run(demo,{sample:10}).rows,dense=E.run(demo).rows;
coarse.forEach((r,i)=>r.q.forEach((x,j)=>near(x,dense[10*i].q[j],1e-9)));
const round=E.normalize(JSON.parse(JSON.stringify(E.normalize(demo))));
assert.deepEqual(round,E.normalize(demo));
assert.equal(E.csv(E.run(round)),E.csv(E.run(demo)));
assert.equal(JSON.stringify(demo),snapshot);
report('sampling independence and score round trip [mm]');

const reject=(change,pattern)=>assert.throws(()=>{
  const s=structuredClone(demo);change(s);E.run(s);
},pattern);
reject(s=>s.model='TD-linear/2',/Unsupported model/);
reject(s=>s.schema='x',/Unsupported schema/);
reject(s=>s.gestures[0].tagret=1,/Unknown field/);
reject(s=>s.gestures[0].task='XX',/Unknown task/);
reject(s=>s.gestures[0].ramp=61,/ramp/);
reject(s=>s.gestures[0].off=50,/no duration/);
reject(s=>s.gestures[1].id='close',/repeated/);
reject(s=>s.articulators[0].cost=0,/cost/);
reject(s=>s.articulators[0].cost=null,/cost/);
reject(s=>s.tasks[0].map={XX:1},/Unknown field/);
reject(s=>s.clock.push({alpha:.1,center:250,width:60}),/Overlapping/);
reject(s=>{s.tasks[1].map={UL:2,LL:2,JAW:2};s.gestures[0].ramp=s.gestures[2].ramp=0},/Dependent/);
console.log('PASS 12 invalid scores rejected');

// Reported in docs/engine.md. Holding an idle task at zero is a model choice.
for(const lag of [-50,0,50]){
  const p={lag,cost:3,duration:100},rms=x=>Math.sqrt(x.reduce((s,v)=>s+v*v,0)/x.length);
  const held=E.run(E.convert['GL-03'](p)).rows,free=E.run(E.convert['GL-03'](p,false)).rows;
  const d=held.map((r,i)=>r.q[2]-free[i].q[2]);
  console.log('Jaw, idle tasks held minus released, lag',lag,'RMS',rms(d).toFixed(3),'max',Math.max(...d.map(Math.abs)).toFixed(3),'mm');
}

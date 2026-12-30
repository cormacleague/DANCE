'use strict';
const assert=require('node:assert/strict'), S=require('./model');
const near=(x,y)=>assert(Math.abs(x-y)<1e-9,x+' ≠ '+y);
const contrasts=[[16,-.58,.93],[18,-1.46,-5.41],[19,.40,1.53],[20,-3.43,3.26],[21,1.37,1.22],[22,-.36,3.93],[23,1.53,4.58],[24,.63,-1.06]];
for(const [speaker,tip,lip] of contrasts){
  const p={...S.defaults,speaker};
  const a=S.run(p), b=S.run({...p,reverse:true});
  near(a.end[0]-a.start[0],tip);near(a.end[1]-a.start[1],lip);
  assert.deepEqual(a.start,b.end);assert.deepEqual(a.end,b.start);
  for(const [i,k] of ['tip','lip'].entries()){
    near(a.rows[249]['step_'+k+'_mm'],a.start[i]);
    near(a.rows[250]['step_'+k+'_mm'],a.end[i]);
    near(a.rows[250+p.common]['shared_'+k+'_mm'],(a.start[i]+a.end[i])/2);
    near(a.rows[250+p[k]+i*p.delay]['distributed_'+k+'_fraction'],.5);
    for(const m of ['shared','distributed','step']){
      let prev=0;
      for(const r of a.rows){
        const u=r[m+'_'+k+'_fraction'];
        assert(u>=prev&&u<=1);prev=u;
        near(r[m+'_'+k+'_mm']+b.rows[r.time_ms+250][m+'_'+k+'_mm'],a.start[i]+a.end[i]);
      }
    }
  }
}
assert.deepEqual(Object.keys(S.native),Object.keys(S.people));
assert.deepEqual(Object.keys(S.native).filter(k=>S.native[k]==='Both'),['19','21','22','23']);
assert.deepEqual(S.people[18][0],[63.19,1.72,64.65,1.23,false]);
assert.deepEqual(S.people[23],[[64.16,1.04,62.63,.99,true],[39.44,1.52,34.86,1.68,true]]);
const p={...S.defaults,tip:200,lip:200,delay:0};
const a=S.run(p),b=S.run({...p,pause:800});
assert.deepEqual(a.rows,b.rows);
for(const r of a.rows)for(const k of ['tip','lip'])near(r['shared_'+k+'_mm'],r['distributed_'+k+'_mm']);
const early=S.run({...p,delay:-200});
near(early.rows[250].distributed_lip_fraction,.5);
near(early.rows[250].distributed_tip_fraction,0);
const text=S.csv(early).split('\n');
assert.equal(text.length,1852);
assert(text.every(s=>s.split(',').length===text[0].split(',').length));
for(const bad of [{speaker:17},{tip:0},{lip:Infinity},{delay:-201},{model:'other'},{pause:801}])assert.throws(()=>S.run({...p,...bad}));
console.log('PASS eight paired contrasts, reverse transitions, anticipation, limits, pause invariance, nested models, CSV and validation');

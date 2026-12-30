// Contact and airflow against closed forms. Synthetic input only.
const assert=require('node:assert/strict');
const E=require('../engine/dynamics.js'), A=require('../engine/airflow.js');
const near=(a,b,e)=>assert(Math.abs(a-b)<=e,a+' vs '+b);
const lips=(gestures,contacts,duration=1500)=>({schema:E.SCHEMA,model:contacts?E.CONTACT:E.MODEL,duration_ms:duration,
  articulators:[['UL',1],['LL',1],['JAW',3]].map(([id,cost])=>({id,cost,omega:24})),
  tasks:[{id:'LC',map:{UL:1,LL:1,JAW:1}}],gestures,...(contacts&&{contacts})});
const close=[{id:'c',task:'LC',target:13,omega:50,on:0,off:1500}];
// Held closure settles where the two springs balance.
for(const omega of [100,150,300])for(const zeta of [.2,1]){
  const z=E.run(lips(close,[{id:'k',task:'LC',at:10,omega,zeta}])).rows.at(-1).tasks[0].z;
  near(z-10,2500*3/(2500+omega**2),1e-9);
}
// A contact that is never reached changes nothing. TD-linear/1 refuses contacts.
const far=E.run(lips(close,[{id:'k',task:'LC',at:14,omega:150}])),plain=E.run(lips(close));
far.rows.forEach((r,i)=>r.q.forEach((x,j)=>near(x,plain.rows[i].q[j],1e-12)));
assert.throws(()=>E.run({...lips(close,[]),model:E.MODEL}),/contacts need/);
assert.throws(()=>E.run(lips(close,[{id:'k',task:'LC',at:1,omega:9},{id:'m',task:'LC',at:2,omega:9}])),/One contact/);
// Contact never pulls, and lowers peak closure.
const pulse=[{...close[0],off:120},{id:'o',task:'LC',target:0,omega:50,on:120,off:300}];
const hit=E.run(lips(pulse,[{id:'k',task:'LC',at:10,omega:150}],400));
assert(hit.rows.every(r=>r.push[0]>=0&&(r.tasks[0].z>10||r.push[0]===0)));
assert(Math.max(...hit.rows.map(r=>r.tasks[0].z))<Math.max(...E.run(lips(pulse,undefined,400)).rows.map(r=>r.tasks[0].z)));
// Constants: 40 and 8 cm H2O/(l/s) at 8 cm H2O.
near(A.orifice(8,40),.0539,5e-4);near(A.orifice(8,8),.2696,5e-4);near(A.BASE.limit,.1206,5e-4);
const k=A.BASE,t=Array.from({length:801},(_,i)=>i*.25),flat=x=>t.map(()=>x);
// Steady flow through two openings in series.
for(const [g,l] of [[.3,.05],[.04,.3],[.1,.1]])near(A.pressure(t,flat(g),flat(l),k).at(-1),k.lung*g*g/(g*g+l*l),1e-6);
// Filling a closed mouth: the root of the drop falls linearly to zero.
const C=k.wall+k.air,rate=(a,p)=>a*Math.sqrt(2*980.665/k.density)/(2*C*Math.sqrt(p))/1000;
let worst=0;
A.pressure(t,flat(.1),flat(0),k,{step:.005}).forEach((p,i)=>{
  worst=Math.max(worst,Math.abs(p-k.lung*(1-Math.max(0,1-rate(.1,k.lung)*t[i])**2)));
});
assert(worst<.01,worst);
// Emptying through the lips with a shut glottis.
A.pressure(t,flat(0),flat(.1),k,{step:.005,start:8}).forEach((p,i)=>near(p,8*Math.max(0,1-rate(.1,8)*t[i])**2,.01));
// A sealed space: pressure changes by the volume moved over the compliance, up or down.
{
  const rate=t.map(()=>20),volume=20*(t.at(-1)-t[0])/1000;
  near(A.pressure(t,flat(0),flat(0),k,{start:2,squeeze:rate}).at(-1),2+volume/C,1e-6);
  near(A.pressure(t,flat(0),flat(0),k,{start:2,squeeze:rate.map(x=>-x)}).at(-1),2-volume/C,1e-6);
  assert.deepEqual(A.pressure(t,flat(.1),flat(.05),k,{squeeze:flat(0)}),A.pressure(t,flat(.1),flat(.05),k));
  assert.throws(()=>A.pressure(t,flat(0),flat(0),k,{squeeze:[1]}));
}
// Voicing logic with movement that has an exact answer. Lips part at 50 ms.
const trace={t,closure:t.map(t=>10+(50-t)*(t>20?.1:-.1)*(t>20?1:0)-(t<=20?1:0)),gap:10};
const ramp=t.map(t=>Math.max(0,6-Math.max(0,t-50)*.1)); // mm, closing at 0.1 mm/ms
const s=.05,exact=(6-(k.limit-k.modal)/s)/.1;
near(A.voice({...trace,glottis:ramp},s,k).release,50,1e-9);
near(A.voice({...trace,glottis:ramp},s,k).vot,exact,1e-6);
assert.equal(A.voice({...trace,glottis:flat(6)},s,k).vot,null);
assert(A.voice({...trace,glottis:flat(0)},s,k).vot<20);
assert.throws(()=>A.voice({...trace,closure:flat(3),glottis:flat(0)},s,k),/never meet/);
// The values reported in docs/airflow.md. Contact also shortens the closure.
const V=require('../engine/vot.cjs'),{study}=V,r=study();
near(r.lag,11.2,.1);near(r.base['pie retimed'].release,165.6,.1);
for(const [n,x] of [['pie as planned',126],['pie retimed',80.8],['spy',7.8]])near(r.base[n].vot,x,.1);
assert.equal(r.grid.length,972);
for(const n of ['pie as planned','pie retimed'])assert(r.grid.every(g=>g.vot.spy!==null&&g.vot[n]>g.vot.spy));
console.log('PASS contact balance, steady flow, filling, emptying and voicing logic. Largest filling error',worst.toFixed(4),'cm H2O');

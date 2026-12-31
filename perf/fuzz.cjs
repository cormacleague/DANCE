'use strict';
// Random scores through two versions of the engine, compared bit for bit, signed zeros included.
//   node perf/fuzz.cjs DIR [COUNT]     DIR is another checkout, such as one of the published version
// The scores overlap gestures, share articulators, use contact, clocks and uneven starts, including a start at -0.
const path=require('node:path'),P=require('./pipeline.cjs');P.roomy();
const [dir,count=300]=process.argv.slice(2),a=P.load(path.resolve(dir)),b=P.load();
let s=20261230;const r=()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296};
const pick=x=>x[Math.floor(r()*x.length)],num=(lo,hi)=>r()<.3?Math.round(lo+(hi-lo)*r()):lo+(hi-lo)*r();
function score(i){
  const n=2+Math.floor(r()*7),art=Array.from({length:n},(_,k)=>({id:'A'+k,cost:num(1,9),omega:num(8,60)}));
  const tasks=Array.from({length:1+Math.floor(r()*n)},(_,k)=>({id:'T'+k,map:{['A'+k]:1,...(r()<.5?{['A'+Math.floor(r()*n)]:pick([1,-1,.5])}:{})}}));
  const long=num(60,400),gestures=Array.from({length:Math.floor(r()*12)},(_,k)=>{const on=num(0,long-30),off=on+num(12,long);return {id:'g'+k,task:pick(tasks).id,target:pick([0,-0,num(-15,15)]),omega:num(10,90),zeta:pick([1,1,.7,1.4]),weight:pick([1,1,.25,8]),on,off,ramp:r()<.2?0:Math.min(10,(off-on)/2)}});
  const zero=()=>pick([0,-0,num(-3,3)]),clock=r()<.2?[{alpha:.5,width:20,center:45}]:[];
  return {schema:'DANCE-score/1',model:i%3?'TD-linear/1':'TD-contact/1',duration_ms:long,articulators:art,tasks,gestures,clock,
    initial:{q:Object.fromEntries(art.map(x=>[x.id,zero()])),v:Object.fromEntries(art.map(x=>[x.id,zero()]))},...(i%3?{}:{contacts:[{id:'c',task:'T0',at:num(0,5),omega:150}]})};
}
const show=(m,x)=>{try{const o=m.E.run(x);return {bits:P.hash(Float64Array.from(o.rows.flatMap(w=>[w.t,w.s,w.rate,...w.q,...w.v,...(w.push??[]),...w.tasks.flatMap(t=>[t.gain,t.z,t.v,t.residual??NaN])]).concat(o.minPivot))),rows:o.rows}}catch(e){return {bits:'error: '+e.message}}};
let bad=0,failed=0;
for(let i=0;i<count;i++){
  const x=score(i),p=show(a,x),q=show(b,x);
  if(p.bits.startsWith('error'))failed++;
  if(p.bits!==q.bits){bad++;if(bad<4)console.log('score '+i,p.bits,q.bits)}
}
console.log(bad?`FAIL ${bad} of ${count} scores differ`:`PASS ${count} random scores are bit for bit the same (${failed} rejected alike)`);process.exitCode=bad?1:0;

// PHASE/1 against closed forms and published phases, plus refusals.
const fs=require('node:fs'), assert=require('node:assert/strict');
const P=require('../engine/planner.js'), E=require('../engine/dynamics.js');
const {variants,measure}=require('../engine/pie.cjs');
const near=(x,y,e=1e-7)=>assert(Math.abs(x-y)<e,x+' vs '+y);
const deg=180/Math.PI;
const graph=(nodes,links)=>({schema:P.SCHEMA,model:P.MODEL,lead_ms:0,duration_ms:100,articulators:[],tasks:[],
  oscillators:nodes.map(([id,start_lag_deg=0,hz=3])=>({id,hz,start_lag_deg,gestures:[]})),
  couplings:links.map(([from,to,lag_deg,strength=10])=>({from,to,lag_deg,strength}))});
const settled=(...a)=>P.settle(graph(...a)).couplings.map(c=>c.settled_deg);

// One pair locks at sin(e) = (w_from - w_to)/(2k), and drifts beyond that.
for(const [a,b,k] of [[3,3,1],[3.2,3,1],[3,3.5,4],[2,2.6,2]]){
  const r=P.settle(graph([['a',10,a],['b',50,b]],[['a','b',30,k]]));
  near(r.couplings[0].error_deg,Math.asin(Math.PI*(a-b)/k)*deg,1e-6);
  near(r.hz,(a+b)/2);
}
assert.throws(()=>P.settle(graph([['a',0,3],['b',0,3.4]],[['a','b',0,1]]),{limit:5}),/did not lock/);
console.log('PASS pair locking, detuning and loss of locking');

// Nam & Saltzman (2003), Experiment 1. Second-order oscillators there gave
// 59.94, 39.96, 19.98 for the onset and 49.96, 29.94, 79.90 for the coda.
const onset=settled([['C1',0],['C2',140],['V',50]],[['C1','V',50],['C2','V',50],['C1','C2',30]]);
[60,40,20].forEach((x,i)=>near(onset[i],x));
[59.94,39.96,19.98].forEach((x,i)=>near(onset[i],x,.1));
near((onset[0]+onset[1])/2,50);
const coda=P.settle(graph([['V'],['C1'],['C2']],[['V','C1',50],['C1','C2',30]])).lag_deg;
[0,50,80].forEach((x,i)=>near(coda[i],x));
[49.96,79.90].forEach((x,i)=>near(coda[i+1],x,.11));
console.log('PASS published onset and coda phases, within 0.1 degrees');

// In-phase CV against antiphase CC: cos(x) = k_cv/(2 k_cc). Centre stays put.
for(const [cv,cc] of [[10,10],[10,20],[10,6],[3,30]]){
  const [c1,c2]=settled([['V'],['C1',-40],['C2',40]],[['V','C1',0,cv],['V','C2',0,cv],['C1','C2',180,cc]]);
  const x=Math.acos(cv/(2*cc))*deg;
  near(c1,-x,1e-6);near(c2,x,1e-6);
}
const cluster=(a,b)=>graph([['V'],['C1',a],['C2',b]],[['V','C1',0],['V','C2',0],['C1','C2',180]]);
assert.throws(()=>P.settle(cluster(40,-40)),/order conflicts/);  // Mirror image.
assert.throws(()=>P.settle(cluster(0,0)),/unstable/);           // Exact symmetry.
assert.throws(()=>P.settle(graph([['a'],['b',180]],[['a','b',0]])),/unstable/);
assert.throws(()=>P.settle(graph([['a'],['b']],[])),/not connected/);
console.log('PASS cluster closed form, mirrored order, unstable rest and disconnection');

// Trees meet every target whatever the start, so pie's timing is specified.
const pie=JSON.parse(fs.readFileSync(__dirname+'/../engine/examples/pie.json','utf8'));
const text=JSON.stringify(pie);
for(const shift of [-60,0,35,90]){
  const g=structuredClone(pie);
  g.oscillators.forEach((o,i)=>o.start_lag_deg+=shift*Math.sin(i+1));
  const r=P.plan(g);
  [0,60,0,180].forEach((x,i)=>near(r.lag_deg[i]-r.lag_deg[2],x));
}
assert.equal(JSON.stringify(pie),text);
const reject=(change,pattern)=>assert.throws(()=>{const g=structuredClone(pie);change(g);P.plan(g)},pattern);
reject(g=>g.model='PHASE/2',/Unsupported model/);
reject(g=>g.couplings[0].lag=3,/Unknown field/);
reject(g=>g.couplings[0].to='X',/Invalid coupling/);
reject(g=>g.oscillators[1].id='P',/repeated/);
reject(g=>g.couplings[0].strength=0,/strength/);
reject(g=>g.oscillators[0].gestures[0].off_deg=0,/no duration/);
console.log('PASS start independence and 6 invalid graphs rejected');

const all=Object.fromEntries(Object.entries(variants()).map(([k,g])=>[k,measure(g)]));
const on=(v,id)=>all[v].plan.score.gestures.find(g=>g.id===id).on;
near(on('pie','p_close'),on('pie','a_low'),1e-6);
near(on('spy','p_close')-on('spy','a_low'),1000/18,1e-6);  // 60 degrees at 3 Hz.
near((on('spy','p_close')+on('spy','s_narrow'))/2,on('spy','a_low'),1e-6);
// Qualitative checks. These describe the example, not a speaker.
assert(all.pie.m.onset<0&&all.sequential.m.onset>0);
assert(all.pie.m.jaw<all['no vowel'].m.jaw);
for(const {out} of Object.values(all))assert(out.minPivot>.1);
const fine=E.run(all.pie.plan.score,{step:.125}).rows;
all.pie.out.rows.forEach((r,i)=>r.q.forEach((x,j)=>near(x,fine[i].q[j],1e-6)));
console.log('PASS pie and spy timing');

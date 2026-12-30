'use strict';
const assert=require('node:assert/strict');
const M=require('./data'),G=require('../gl04/geometry'),B=require('./bridge'),S=require('../gl06/score');
const near=(a,b,tol=1e-8)=>assert(Math.abs(a-b)<tol,a+' versus '+b);
const {simulate}=require('../gl02/model'),{sharedJaw}=require('../gl03/model');
const m=simulate({alpha:.5,center:140,width:80,duration:80,ramp:10,omega:40,cost:1});
const timing=M.timing(m,m,500),jaw=M.sharing(sharedJaw({}).rows);
for(const d of [timing,jaw])for(const f of [...d.frames,...d.reference]){
  const {UL,LL,JAW}=f.points;
  near(UL[1]-LL[1],6-f.tasks.closure);near(JAW[1]-68,f.tasks.jaw);
  near(B.moving(f.tasks.closure,f.tasks.tip).rows.at(-1).gap,f.tasks.aperture);
}
for(const p of Object.values(G.presets)){
  const f=M.posture(G,G.shape(p),p).frames[0];
  assert(Object.values(f.points).flat().every(Number.isFinite));
  near(f.points.UL[1]-f.points.LL[1],f.tasks.aperture);
}
const run=require('../gl05/planner');
const rows=S.sample(S.fromPlan(run.plan(run.defaults)));
const score=M.score(rows,rows,B,S.tract(B),'demo');
for(const f of score.frames){
  const outline=score.outline(f);
  near(outline.upper.at(-1)[1]-outline.lower.at(-1)[1],f.tasks.aperture);
}
const setting=require('../gl07/model');
const bilingual=M.setting(setting.run(setting.defaults),setting.people);
assert(bilingual.scalar&&!bilingual.frames[0].points);
// Speaker 23 in English: the last sound is 8 mm below the resting posture, and both rulers cover every position.
assert.equal(bilingual.start,-200);
near(bilingual.frames[0].values.TT,64.16-8);near(bilingual.frames[200+400].values.TT,64.16,.01);near(bilingual.reference[200+400].values.TT,64.16-8);
for(const f of [...bilingual.frames,...bilingual.reference])for(const [i,k] of ['TT','LL'].entries())assert(f.values[k]>=bilingual.range[i][0]&&f.values[k]<=bilingual.range[i][1]);
const csv='time_ms,TT_y,TT_x\n-5,0,2\n0,4,5\n5,8,8';
for(const text of [csv,csv.replaceAll(',','\t')]){
  const d=M.readCSV(text);
  assert.equal(d.start,-5);assert.equal(d.dt,5);
  assert.deepEqual(M.trace(d,'TT','speed'),[1000,1000,1000]);
  assert.deepEqual(M.trace(d,'TT','acc'),[0,0,0]);
}
for(const bad of ['TT_x','time_ms',',4,',',8,8'])assert.throws(()=>M.readCSV(csv.replace(bad,',')));
assert.throws(()=>M.readCSV(csv.replace('5,8,8','6,8,8')));
// Rounded stamps from common and awkward rates, over a long recording.
const table=times=>'time_ms,TT_x,TT_y\n'+times.map(t=>t+',0,1').join('\n');
for(const hz of [60,100,120,145.65,200,240,300,400,500,1250])for(const places of [1,2,3,4,6]){
  const d=M.readCSV(table(Array.from({length:5000},(_,i)=>(-300+i*1000/hz).toFixed(places))));
  assert(Math.abs(d.dt*hz/1000-1)<1e-4,hz+' Hz, '+places+' places: '+d.dt);
}
// Gaps, repeats and drift are still refused, and the message names the line.
const even=Array.from({length:1000},(_,i)=>(i*1000/240).toFixed(3));
for(const [times,line] of [[even.filter((_,i)=>i!==500),502],[even.filter((_,i)=>i!==1),3],[even.toSpliced(700,0,even[700]),703]])
  assert.throws(()=>M.readCSV(table(times)),RegExp('Check line '+line+'$'));
assert.throws(()=>M.readCSV(table(even.map((t,i)=>(+t+(i/100)**2*.02).toFixed(3)))),/uniformly/);
assert.throws(()=>M.readCSV(table(['0','4','8','13'])),/uniformly/);
assert.throws(()=>M.readCSV(table(['0','.005','.01'])),/time is in ms/);
const signal=Float32Array.from({length:1024},(_,i)=>Math.cos(2*Math.PI*i*20/1024));
const spectrum=M.spectrum(signal,512);
assert.equal(spectrum.indexOf(Math.max(...spectrum)),20);near(spectrum[20],0,1e-5);
near(spectrum[19],-6.0206,.001);
console.log('PASS lab adapters, neutral grid, measured anchors, EMA parsing, movement derivatives and spectrum');
const L=require('../gl04/link'),W=require('../gl04/words');
for(const input of [W.pie,W.spy,{model:'GL-03/2',parameters:{lag:50,cost:3,duration:100,neutralOmega:24}}]){
  const run=L.run(input);
  const view=M.movingWord(G,{...run,rest:G.measure(run.rest,run.sections),name:'trial'});
  near(view.reference[0].tasks.aperture,input.model==='GL-03/2'?6:10);
  assert.equal(view.frames.length,run.rows.length);
  for(const [i,f] of view.frames.entries()){
    assert(Object.values(f.points).flat().every(Number.isFinite));
    near(f.points.UL[1]-f.points.LL[1],run.frames[i].rows.at(-1).gap);
  }
}
console.log('PASS moving word landmarks, GL-03/2 import and neutral lip gap');

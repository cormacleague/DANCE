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
// The 3D view: each cross section must have the area the sound model uses, however open the tract and in every region.
const V=require('./solid');
const enclosed=p=>Math.abs(p.reduce((a,[x,y],i)=>{const [u,v]=p[(i+1)%p.length];return a+x*v-y*u},0))/2;
for(let s=4;s<=184;s+=2)for(const gap of [0,.4,3,5,9,20,31])for(const protrusion of [0,2*G.dx]){
  const exact=G.areaAt(s,gap,protrusion);
  near(enclosed(V.ring(s,gap,protrusion,4000)),exact,.002*exact+1e-9);
  near(enclosed(V.ring(s,gap,protrusion)),exact,.06*exact+1e-9); // The tube is drawn more coarsely.
}
for(const p of Object.values(G.presets)){
  const tract=G.shape(p),{outline}=M.posture(G,tract,p).frames[0];
  for(const r of tract.rows){
    const cut=V.sectionAt(outline,r.wall);
    near(cut.wall,r.wall);near(cut.gap,r.gap);near(cut.area,r.area,1e-6);
  }
  assert(V.faces(outline).every(f=>f.points.flat().every(Number.isFinite)&&f.floor>=0&&f.floor<=1));
}
// The side view is the profile. From the front the speaker's right is on the reader's left. From above the lips point right.
const seen=(view,p)=>V.camera(...V.views[view].slice(1))(...p);
for(const [view,x,y] of [['side',10,20],['front',-5,20],['top',10,-5]]){const q=seen(view,[10,20,5]);near(q[0],x);near(q[1],y)}
const run=require('../gl05/planner');
const rows=S.sample(S.fromPlan(run.plan(run.defaults)));
const score=M.score(rows,rows,B,S.tract(B),'demo');
for(const f of score.frames){
  const outline=score.outline(f);
  near(outline.upper.at(-1)[1]-outline.lower.at(-1)[1],f.tasks.aperture);
  assert.equal(outline.wall.length,outline.lower.length);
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
    if(i%20===0)for(const r of run.frames[i].rows)near(V.sectionAt(f.outline,r.wall).area,r.area,1e-6);
  }
}
console.log('PASS moving word landmarks, GL-03/2 import and neutral lip gap, 3D cross sections and areas');

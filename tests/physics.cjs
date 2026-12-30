'use strict';
const assert=require('node:assert/strict');
const G=require('../gl04/geometry'),A=require('../audio/engine');
function near(a,b,tol){assert(Math.abs(a-b)<tol,a+' expected '+b)}
for(const n of [44,47]){
  const peaks=A.resonances(Array(n).fill(100));
  assert.equal(peaks.length,4);
  peaks.forEach((f,i)=>near(f,(2*i+1)*88200/(4*n),1));
}
for(const hz of [100,135,200]){
  const y=A.render(Array(501).fill(G.shape(G.neutral).areas),hz);
  // First near-exact repetition of steady PCM. An octave error fails.
  let best=Infinity,lag=0;
  const energy=y.slice(6000,12000).reduce((s,x)=>s+x*x,0);
  for(let d=100;d<=600;d++){
    let err=0;
    for(let i=6000;i<12000;i++)err+=(y[i]-y[i+d])**2;
    if(best<.003*energy&&err>best)break; if(err<best){best=err;lag=d}
    if(err<1e-8)break;
  }
  near(44100/lag,hz,.6);
}
const front=G.shape(G.presets['High front']);
const [f1,f2]=A.resonances(front.areas);
const theoretical=G.resonances(front.areas);
near(f1,theoretical[0],60);near(f2,theoretical[1],60);
near(require('../scope/bridge').moving(3,2).rows.at(-1).gap,3,1e-8);
const {sharedJaw}=require('../gl03/model');
for(const [lag,slow,matched] of [[-50,.179406,.043481],[0,.158604,0],[50,.170108,.043481]]){
  near(sharedJaw({lag,neutralOmega:24}).controllerRMSE,slow,1e-6);
  near(sharedJaw({lag}).controllerRMSE,matched,1e-6);
}
const beforeTip=sharedJaw({lag:100}).rows[200];
near(beforeTip.freeJaw,beforeTip.freeLip/7,1e-10);
near(beforeTip.jaw,beforeTip.lip/9,1e-10);
console.log('PASS projection, neutral controls, regional areas and rotation');
console.log('PASS tube modes, preset spectrum and voiced fundamental');

{ // Pushing the jaw. With the jaw fixed lower, solve again for the least effort that keeps each controlled task.
  const {pushJaw}=require('../gl03/model'),near=(a,b)=>{if(Math.abs(a-b)>1e-9)throw Error(a+' vs '+b)};
  for(const push of [0,1,3])for(const cost of [1,3])for(const [gesture,L,T] of [['lip',6,0],['tip',0,4]]){
    const j=(L+2*T)/(3+2*cost),solve=jaw=>({u:(L-jaw)/2,l:(L-jaw)/2,b:T-jaw}),a=solve(j),b=solve(j-push),r=pushJaw('always',gesture,push);
    near(r.upper,b.u-a.u);near(r.lower,b.l-a.l);near(r.tongue,b.b-a.b);near(r.lipClosure,0);near(r.tipHeight,0);
    const f=pushJaw('released',gesture,push);
    near(f.upper+f.lower-push,f.lipClosure);near(f.tongue-push,f.tipHeight);
    near(f.upper,gesture==='lip'?push/2:0);near(f.tongue,gesture==='tip'?push:0);
  }
  console.log('PASS jaw push: controlled tasks are kept, released parts do not react');
}

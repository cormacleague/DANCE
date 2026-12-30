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

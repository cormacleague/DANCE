'use strict';
// Time in ms at the interface, seconds in the exact step response.
function sharedJaw({lag=50,cost=3,duration=100,neutralOmega=40}={}) {
  for (const [v,min,max] of [[lag,-100,100],[cost,1,10],[duration,50,150]]) {
    if (!Number.isInteger(v)||v<min||v>max) throw new RangeError('Invalid GL-03 settings');
  }
  function response(ms) {
    if (ms<=0) return 0;
    const x=.04*ms;
    return 1-(1+x)*Math.exp(-x);
  }
  function pulse(t) { return response(t)-response(t-duration); }
  const rows=[];
  let xy=0,xx=0;
  for(let t=0;t<=600;t++) {
    const l=t-120, s=l-lag;
    const lip=6*pulse(l), tip=4*pulse(s);
    // Minimize (lip-jaw)^2/2 + (tip-jaw)^2 + cost*jaw^2.
    const jaw=(lip+2*tip)/(3+2*cost);
    const upper=(lip-jaw)/2, lower=upper, tongue=tip-jaw;
    const fixed=lip/(1+2*cost);
    xy+=lip*jaw;
    xx+=lip*lip;
    rows.push({t,lipOn:+(l>=0&&l<duration),tipOn:+(s>=0&&s<duration),
      lip,tip,jaw,upper,lower,tongue,fixed});
  }
  const share=xy/xx;
  let fixedSS=0,fitSS=0;
  for(const row of rows) {
    row.fit=share*row.lip;
    fixedSS+=(row.jaw-row.fixed)**2;
    fitSS+=(row.jaw-row.fit)**2;
  }
  const controllerRMSE=released(rows,cost,neutralOmega);
  return {controllerRMSE,rows,share,fixedRMSE:Math.sqrt(fixedSS/rows.length),
    fitRMSE:Math.sqrt(fitSS/rows.length),overlap:Math.max(0,duration-Math.abs(lag))};
}
function jawCSV(p) {
  const {rows}=sharedJaw(p);
  const head='model,lag_ms,jaw_cost,duration_ms,time_ms,lip_active,tip_active,lip_mm,tip_mm,jaw_mm,upper_mm,lower_relative_mm,tip_relative_mm,fixed_mm,refit_mm,free_jaw_mm,free_lip_mm,free_tip_mm,neutral_rad_s';
  return [head,...rows.map(r=>['GL-03/2',p.lag,p.cost,p.duration,r.t,r.lipOn,r.tipOn,
    r.lip,r.tip,r.jaw,r.upper,r.lower,r.tongue,r.fixed,r.fit,r.freeJaw,r.freeLip,r.freeTip,p.neutralOmega??40].join(','))].join('\n');
}
// Settled answer of each part (mm) if something holds the jaw `push` mm lower during a gesture.
// A controlled task keeps its value, so its own parts make up the difference. A task that is not controlled gets no answer.
function pushJaw(controller,gesture,push){
  const held=task=>controller==='always'||gesture===task;
  return {upper:held('lip')?push/2:0,lower:held('lip')?push/2:0,tongue:held('tip')?push:0,
    lipClosure:held('lip')?0:-push,tipHeight:held('tip')?0:-push};
}
if(typeof module!=='undefined') module.exports={sharedJaw,jawCSV,pushJaw};
// Exact propagation on each constant active set. P maps active task
// coordinates to the W-minimum solution. (I-PJ) evolves toward neutral.
function released(rows,cost,neutralOmega=40){
  const step=typeof module==='undefined'?criticalStep:require('../core/step');
  if(![24,40].includes(neutralOmega))throw RangeError('Invalid neutral rate');
  // q = upper, lower relative, tip relative, jaw.
  let q=[0,0,0,0],v=[0,0,0,0],ss=0;
  for(const r of rows){
    r.freeJaw=q[3];
    r.freeLip=q[0]+q[1]+q[3];
    r.freeTip=q[2]+q[3];
    ss+=(r.freeJaw-r.jaw)**2;
    const L=r.lipOn,T=r.tipOn;
    function project(l,t){
      const j=L&&T?(l+2*t)/(3+2*cost):L?l/(1+2*cost):T?t/(1+cost):0;
      const u=L?(l-j)/2:0;
      return [u,u,T?t-j:0,j];
    }
    const lv=v[0]+v[1]+v[3],tv=v[2]+v[3];
    const [l,dl]=step(r.freeLip,lv,6,40,.001);
    const [t,dt]=step(r.freeTip,tv,4,40,.001);
    const x=project(r.freeLip,r.freeTip),w=project(lv,tv);
    const a=project(l,t),b=project(dl,dt);
    for(let i=0;i<4;i++){
      const [z,dz]=step(q[i]-x[i],v[i]-w[i],0,neutralOmega,.001);
      q[i]=a[i]+z;v[i]=b[i]+dz;
    }
  }
  return Math.sqrt(ss/rows.length);
}

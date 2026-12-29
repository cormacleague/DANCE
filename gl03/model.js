'use strict';
// Time in ms at the interface, seconds in the exact step response.
function sharedJaw({lag=50,cost=3,duration=100}={}) {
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
  return {rows,share,fixedRMSE:Math.sqrt(fixedSS/rows.length),
    fitRMSE:Math.sqrt(fitSS/rows.length),overlap:Math.max(0,duration-Math.abs(lag))};
}
function jawCSV(p) {
  const {rows}=sharedJaw(p);
  const head='model,lag_ms,jaw_cost,duration_ms,time_ms,lip_active,tip_active,lip_mm,tip_mm,jaw_mm,upper_mm,lower_relative_mm,tip_relative_mm,fixed_mm,refit_mm';
  return [head,...rows.map(r=>['GL-03/1',p.lag,p.cost,p.duration,r.t,r.lipOn,r.tipOn,
    r.lip,r.tip,r.jaw,r.upper,r.lower,r.tongue,r.fixed,r.fit].join(','))].join('\n');
}
if(typeof module!=='undefined') module.exports={sharedJaw,jawCSV};

'use strict';
// Model AIR/1. One air space between two openings. See docs/airflow.md.
// Inputs in ms, cm^2 and cm H2O. Flow in ml/s, compliance in ml/cm H2O.
const DanceAirflow=(()=>{
  const MODEL='AIR/1', CGS=980.665; // dyn/cm^2 per cm H2O
  const BASE=Object.freeze({lung:8,density:.00114,wall:.68,air:.05,modal:.04,peak:.3,
    threshold:3,limit:Math.sqrt(orifice(8,40)*orifice(8,8)),width:30});
  // Area in cm^2 that passes a flow of pressure/resistance, resistance in cm H2O/(l/s).
  function orifice(pressure,resistance,density=.00114){
    return 1000*pressure/resistance/Math.sqrt(2*pressure*CGS/density);
  }
  const flow=(area,drop,density)=>area*Math.sign(drop)*Math.sqrt(2*Math.abs(drop)*CGS/density);
  // Mouth pressure by implicit Euler. Each step has one root, since net inflow
  // falls as mouth pressure rises. t may be uneven. Areas are linear in between.
  // `squeeze` (ml/s, optional) is the rate at which the air space shrinks. Negative values enlarge it.
  // `wall` can be one value, or one for each time. Tensing a wall under pressure keeps the air it holds.
  // `effort` (0 to 1, optional) scales the lung pressure at each time.
  function pressure(t,glottis,lips,{lung:most,density,wall,air},{step=.02,start=0,squeeze,effort}={}){
    const n=t.length,moving=Array.isArray(wall),C=(moving?Math.min(...wall):wall)+air,out=[start];
    for(const a of [...glottis,...lips])if(!(a>=0&&Number.isFinite(a)))throw new RangeError('Invalid area');
    if(![most,density,C].every(x=>x>0&&Number.isFinite(x)))throw new RangeError('Invalid constant');
    if(moving&&!(wall.length===n&&wall.every(x=>x>=0&&Number.isFinite(x))))throw new RangeError('Invalid wall');
    if(squeeze&&!(squeeze.length===n&&squeeze.every(Number.isFinite)))throw new RangeError('Invalid volume change');
    if(effort&&!(effort.length===n&&effort.every(x=>x>=0&&x<=1)))throw new RangeError('Invalid effort');
    let p=start;
    for(let i=1;i<n;i++){
      const m=Math.max(1,Math.ceil((t[i]-t[i-1])/step-1e-9)),h=(t[i]-t[i-1])/m/1000;
      if(!(h>0))throw new RangeError('Times must increase');
      for(let j=1;j<=m;j++){
        const g=glottis[i-1]+(glottis[i]-glottis[i-1])*j/m,l=lips[i-1]+(lips[i]-lips[i-1])*j/m;
        const lung=effort?most*(effort[i-1]+(effort[i]-effort[i-1])*j/m):most;
        const q=squeeze?squeeze[i-1]+(squeeze[i]-squeeze[i-1])*j/m:0;
        if(moving){
          // The air held by the walls and the space, before and after this step.
          const at=k=>wall[i-1]+(wall[i]-wall[i-1])*k/m+air,was=at(j-1),now=at(j),share=was/now;
          const f=x=>share*p+h/now*(flow(g,lung-x,density)-flow(l,x,density)+q)-x;
          let lo=Math.min(0,p,share*p)-h/now*Math.max(0,-q),hi=Math.max(lung,p,share*p)+h/now*Math.max(0,q);
          for(let k=0;k<60&&hi-lo>1e-12;k++){const c=(lo+hi)/2;if(f(c)>0)lo=c;else hi=c}
          p=(lo+hi)/2;continue;
        }
        const f=x=>p+h/C*(flow(g,lung-x,density)-flow(l,x,density)+q)-x;
        let lo=Math.min(0,p)-h/C*Math.max(0,-q),hi=Math.max(lung,p)+h/C*Math.max(0,q);
        for(let k=0;k<60&&hi-lo>1e-12;k++){const c=(lo+hi)/2;if(f(c)>0)lo=c;else hi=c}
        p=(lo+hi)/2;
      }
      out.push(p);
    }
    return out;
  }
  // Voice onset after release from closure and glottal width traces in mm.
  // scale converts glottal width to extra area in cm^2 per mm.
  function voice({t,closure,glottis,gap},scale,constants=BASE){
    const k={...BASE,...constants};
    const shut=closure.findIndex(z=>z>=gap);
    if(shut<1)throw new RangeError('The lips never meet');
    let open=shut;while(open<closure.length&&closure[open]>=gap)open++;
    if(open===closure.length)throw new RangeError('The lips never part');
    const release=t[open-1]+(t[open]-t[open-1])*(closure[open-1]-gap)/(closure[open-1]-closure[open]);
    const lips=closure.map(z=>k.width/10*Math.max(0,gap-z)/10);
    const area=glottis.map(w=>k.modal+scale*Math.max(0,w));
    const P=pressure(t,area,lips,k);
    return {release,vot:onset({t,open,release,P,area},k),open,P,area,lips,
      glottal:t.map((_,i)=>flow(area[i],k.lung-P[i],k.density)),oral:t.map((_,i)=>flow(lips[i],P[i],k.density))};
  }
  // Both margins must be positive. Interpolate the later crossing.
  function onset({t,open,release,P,area},k){
    const margin=i=>Math.min((k.lung-P[i]-k.threshold)/k.lung,(k.limit-area[i])/k.limit);
    const w=(release-t[open-1])/(t[open]-t[open-1]);
    if(margin(open-1)+(margin(open)-margin(open-1))*w>0)return 0;
    for(let i=open;i<t.length;i++)if(margin(i)>0){
      const a=margin(i-1),b=margin(i);
      return Math.max(0,(a<0?t[i-1]+(t[i]-t[i-1])*a/(a-b):t[i-1])-release);
    }
    return null;
  }
  return {MODEL,BASE,orifice,pressure,voice,onset};
})();
if(typeof module!=='undefined')module.exports=DanceAirflow;

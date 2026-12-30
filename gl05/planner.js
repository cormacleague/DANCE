'use strict';
const Planner = (() => {
  const tau = 2*Math.PI;
  const defaults = {mode:'cluster', hz:4, detune:0, strength:6, competition:6, target:0, initial:-25, settle:1000};
  const ranges = {hz:[2,7,.1], detune:[-1,1,.05], strength:[0,12,.1], competition:[0,12,.1],
    target:[-180,180,1], initial:[-180,180,1], settle:[0,2000,10]};
  function validate(p) {
    if(!p || !['pair','cluster'].includes(p.mode)) throw Error('Unknown network');
    for(const [key,[min,max]] of Object.entries(ranges)){
      if(!Number.isFinite(p[key]) || p[key]<min || p[key]>max ||
         (key==='settle' && !Number.isInteger(p[key]))) throw Error('Invalid '+key);
    }
    return Object.fromEntries(Object.keys(defaults).map(k=>[k,p[k]]));
  }
  // Coordinates are vowel, first consonant, optional second consonant.
  // A positive target lag means the consonant phase trails the vowel.
  function plan(input, substeps=1){
    const p=validate(input), cluster=p.mode==='cluster';
    const f=[p.hz,p.hz+p.detune], links=[[0,1,p.strength,cluster?0:p.target/360]];
    let x=[0,-p.initial/360];
    if(cluster){
      f.push(p.hz); x.push(p.initial/360);
      links.push([0,2,p.strength,0],[1,2,p.competition,.5]);
    }
    const mean=f.reduce((a,b)=>a+b)/f.length;
    function velocity(state){
      const v=f.map(h=>tau*h);
      for(const [i,j,k,d] of links){
        const pull=k*Math.sin(state[i]-state[j]-tau*d);
        v[i]-=pull; v[j]+=pull;
      }
      return v;
    }
    x=x.map(c=>c*tau);
    const rows=[], dt=.001/substeps;
    const add=(state,v,t)=>state.map((a,i)=>a+v[i]*t);
    for(let t=0;t<=p.settle;t++){
      const v=velocity(x);
      rows.push({t,x,v,spread:Math.max(...v)-Math.min(...v)});
      if(t===p.settle) break;
      for(let n=0;n<substeps;n++){
        const a=velocity(x), b=velocity(add(x,a,dt/2));
        const c=velocity(add(x,b,dt/2)), d=velocity(add(x,c,dt));
        x=x.map((q,i)=>q+dt*(a[i]+2*b[i]+2*c[i]+d[i])/6);
      }
    }
    // Pick the cycle nearest the requested lag. Freeze offsets at readout.
    const center=cluster?0:p.target/360;
    const lags=x.slice(1).map(a=>{
      const cycles=(x[0]-a)/tau;
      return cycles-Math.round(cycles-center);
    });
    const ms=lags.map(c=>1000*c/mean);
    const anchor=Math.round(100-Math.min(0,...ms));
    const events=[{track:'body',start:anchor,duration:250,target:8},
      ...ms.map((lag,i)=>({track:cluster && !i?'tip':'lip',start:Math.round(anchor+lag),
        duration:100,target:cluster && !i?13:9}))];
    return {p,rows,mean,lags,ms,events};
  }
  return {plan,validate,ranges,defaults};
})();
if(typeof module!=='undefined') module.exports=Planner;

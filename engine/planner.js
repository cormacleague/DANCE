'use strict';
// Model PHASE/1. Coupled phase oscillators that write a DANCE-score/1.
// A lag is how far one oscillator runs behind another. See docs/planning.md.
const DancePlanner=(()=>{
  const SCHEMA='DANCE-graph/1', MODEL='PHASE/1', RAD=Math.PI/180;
  const fail=msg=>{throw new RangeError(msg)};
  const finite=(v,lo,hi,name)=>Number.isFinite(v)&&v>=lo&&v<=hi?v:fail('Invalid '+name);
  function keys(o,allowed,name){
    if(!o||typeof o!=='object'||Array.isArray(o))fail('Invalid '+name);
    for(const k of Object.keys(o))if(!allowed.includes(k))fail('Unknown field '+name+'.'+k);
  }
  const wrap=x=>x-2*Math.PI*Math.round(x/(2*Math.PI));
  function check(g){
    keys(g,['schema','model','title','lead_ms','duration_ms','articulators','tasks','clock','tempo','oscillators','couplings'],'graph');
    if(g.schema!==SCHEMA)fail('Unsupported schema '+g.schema);
    if(g.model!==MODEL)fail('Unsupported model '+g.model);
    finite(g.lead_ms,0,10000,'lead_ms');
    if(!Array.isArray(g.oscillators)||!g.oscillators.length||g.oscillators.length>80)fail('Invalid oscillators');
    if(!Array.isArray(g.couplings)||g.couplings.length>500)fail('Invalid couplings');
    // `tempo` runs the settled plan faster or slower between two phases, as stress does. Phases count from the first oscillator.
    if(!Array.isArray(g.tempo??[])||g.tempo?.length>200)fail('Invalid tempo');
    (g.tempo??[]).forEach((x,i,all)=>{
      keys(x,['from_deg','to_deg','rate'],'tempo');
      finite(x.from_deg,i?all[i-1].to_deg:0,36000,'from_deg');finite(x.to_deg,x.from_deg,36000,'to_deg');finite(x.rate,.25,4,'rate');
    });
    const index=new Map();
    g.oscillators.forEach((o,i)=>{
      keys(o,['id','hz','start_lag_deg','gestures'],'oscillator');
      if(typeof o.id!=='string'||!o.id||index.has(o.id))fail('Invalid or repeated oscillator id');
      index.set(o.id,i);
      finite(o.hz,.1,20,'hz');finite(o.start_lag_deg??0,-720,720,'start_lag_deg');
      if(!Array.isArray(o.gestures))fail('Invalid gestures');
      for(const x of o.gestures){
        finite(x.on_deg,0,3600,'on_deg');finite(x.off_deg,0,3600,'off_deg');
        if(x.off_deg<=x.on_deg)fail('Gesture '+x.id+' has no duration');
      }
    });
    const edges=g.couplings.map(c=>{
      keys(c,['from','to','lag_deg','strength'],'coupling');
      if(!index.has(c.from)||!index.has(c.to)||c.from===c.to)fail('Invalid coupling '+c.from+' to '+c.to);
      return {from:index.get(c.from),to:index.get(c.to),
        target:finite(c.lag_deg,-360,360,'lag_deg')*RAD,k:finite(c.strength,1e-3,1000,'strength')};
    });
    return edges;
  }
  // In a long chain the last small errors fade slowly. Once lags are close to locking, find the state they approach by Newton's
  // method, with the first oscillator held. Gives nothing back if that state is not near or not stable.
  function finish(lag,edges,rate){
    const n=lag.length,x=lag.slice(),v=new Float64Array(n);
    for(let round=0;round<20;round++){
      rate(x,v);if(v.every(r=>Math.abs(r)<1e-11))return x;
      const A=Array.from({length:n},(_,i)=>{const row=new Float64Array(n+1);row[n]=v[i];return row});
      for(const {from,to,target,k} of edges){const c=k*Math.cos(x[to]-x[from]-target);A[to][to]+=c;A[from][from]+=c;A[to][from]-=c;A[from][to]-=c}
      A[0].fill(0);for(const row of A)row[0]=0;A[0][0]=1;
      for(let i=0;i<n;i++){
        if(A[i][i]<1e-9)return null; // The state is stable only if every pivot is positive.
        for(let r=i+1;r<n;r++){const f=A[r][i]/A[i][i];if(f)for(let c=i;c<=n;c++)A[r][c]-=f*A[i][c]}
      }
      const d=new Float64Array(n);
      for(let i=n-1;i>=0;i--){let sum=A[i][n];for(let c=i+1;c<n;c++)sum-=A[i][c]*d[c];d[i]=sum/A[i][i];if(Math.abs(d[i])>.5)return null}
      for(let i=0;i<n;i++)x[i]+=d[i];
    }
    return null;
  }
  // Integrate lags in a frame turning at the mean frequency until they lock.
  function settle(graph,{step=.5,limit=60}={}){
    finite(step,.01,5,'step');finite(limit,.1,600,'limit');
    const edges=check(graph),n=graph.oscillators.length;
    const omega=graph.oscillators.map(o=>2*Math.PI*o.hz),mean=omega.reduce((a,b)=>a+b)/n;
    let lag=graph.oscillators.map(o=>(o.start_lag_deg??0)*RAD);
    const free=omega.map(w=>mean-w),room=()=>new Float64Array(n),R1=room(),R2=room(),R3=room(),R4=room(),X=room();
    const rate=(x,v)=>{
      for(let i=0;i<n;i++)v[i]=free[i];
      for(let i=0;i<edges.length;i++){
        const {from,to,target,k}=edges[i],pull=k*Math.sin(x[to]-x[from]-target);
        v[to]-=pull;v[from]+=pull;
      }
      return v;
    };
    const add=(x,y,c)=>{for(let i=0;i<n;i++)X[i]=x[i]+c*y[i];return X};
    // Keep a fast coupling resolved regardless of its strength.
    const total=edges.reduce((s,e)=>s+e.k,0),h=Math.min(step/1000,.1/Math.max(1,total));
    let t=0,tried=false;
    for(;;){
      const a=rate(lag,R1);
      let most=0;for(let i=0;i<n;i++)most=Math.max(most,Math.abs(a[i]));
      if(most<1e-11)break;
      if(!tried&&t>10&&most<1e-2){tried=true;const end=finish(lag,edges,rate);if(end){lag=end;break}}
      if(t>limit)fail('Oscillators did not lock within '+limit+' s');
      const b=rate(add(lag,a,h/2),R2),c=rate(add(lag,b,h/2),R3),d=rate(add(lag,c,h),R4);
      lag=lag.map((x,i)=>x+h/6*(a[i]+2*b[i]+2*c[i]+d[i]));
      t+=h;
    }
    const error=edges.map(e=>wrap(lag[e.to]-lag[e.from]-e.target));
    // Unwrap along couplings, taking each target as given, so 180 stays after.
    const order=Array(n).fill(null);
    order[0]=0;
    for(let pass=0;pass<n;pass++)edges.forEach((e,i)=>{
      const d=e.target+error[i];
      if(order[e.from]!==null&&order[e.to]===null)order[e.to]=order[e.from]+d;
      if(order[e.to]!==null&&order[e.from]===null)order[e.from]=order[e.to]-d;
    });
    if(order.includes(null))fail('Coupling graph is not connected');
    // Potential curvature with the first lag fixed. All pivots must be positive.
    const M=Array.from({length:n},()=>Array(n).fill(0));
    edges.forEach((e,i)=>{
      const c=e.k*Math.cos(error[i]);
      M[e.from][e.from]+=c;M[e.to][e.to]+=c;M[e.from][e.to]-=c;M[e.to][e.from]-=c;
    });
    const scale=Math.max(1e-300,...edges.map(e=>e.k));
    for(let i=1;i<n;i++){
      if(!(M[i][i]>1e-7*scale))fail('Oscillators rest at an unstable phase. Change start_lag_deg');
      for(let r=i+1;r<n;r++){
        const f=M[r][i]/M[i][i];
        for(let c=i;c<n;c++)M[r][c]-=f*M[i][c];
      }
    }
    edges.forEach((e,i)=>{
      if(Math.abs(order[e.to]-order[e.from]-e.target-error[i])>1e-6)
        fail('Settled order conflicts with the targets around a loop. Change start_lag_deg');
    });
    const first=Math.min(...order);
    return {hz:mean/(2*Math.PI),lag_deg:order.map(x=>(x-first)/RAD),settled_s:t,
      couplings:graph.couplings.map((c,i)=>({...c,settled_deg:(edges[i].target+error[i])/RAD,error_deg:error[i]/RAD}))};
  }
  // A phase after the tempo is applied, in degrees of the plain clock.
  const warp=(tempo,x)=>(tempo??[]).reduce((y,{from_deg:a,to_deg:b,rate})=>y+Math.max(0,Math.min(x,b)-a)*(1/rate-1),x);
  function plan(graph,options){
    const locked=settle(graph,options),ms=1000/(360*locked.hz),time=x=>graph.lead_ms+warp(graph.tempo,x)*ms;
    const gestures=graph.oscillators.flatMap((o,i)=>o.gestures.map(({on_deg,off_deg,...rest})=>({
      ...rest,on:time(locked.lag_deg[i]+on_deg),off:time(locked.lag_deg[i]+off_deg)})));
    const score={schema:'DANCE-score/1',model:'TD-linear/1',duration_ms:graph.duration_ms,
      articulators:graph.articulators,tasks:graph.tasks,gestures,clock:graph.clock??[]};
    if(graph.title!==undefined)score.title=graph.title;
    return {...locked,score};
  }
  return {SCHEMA,MODEL,settle,plan,warp};
})();
if(typeof module!=='undefined')module.exports=DancePlanner;

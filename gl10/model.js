'use strict';
// LOCK/1. Repeated words timed by clocks that can slip from every other word to every word.
// Clock events become a DANCE-score/1. Equations, sources and choices are in docs/errors.md.
const LockModel=(()=>{
  const MODEL='LOCK/1', TAU=2*Math.PI, REFERENCE=80, LEAD=200;
  const fail=msg=>{throw new RangeError(msg)};
  const phrases={'top cop':['t','k',1],'cop top':['k','t',1],'top top':['t','t',1],'cop cop':['k','k',1],
    'taa kaa':['t','k',0],'kaa taa':['k','t',0],'taa taa':['t','t',0],'kaa kaa':['k','k',0]};
  // [default, lowest, highest]. Pulls in 1/s, noise in rad/sqrt(s), times in s, rate in phrases per minute.
  const ranges={rate:[120,40,160],repetitions:[12,3,40],learned:[12,0,40],coda:[11,0,40],vowel:[3,0,40],apart:[0,0,40],
    growth:[1,0,4],build:[2,0,20],noise:[.7,0,10],shorten:[.5,.1,1],spread:[1,0,5],seed:[1,0,4294967295]};
  const defaults={phrase:'top cop',...Object.fromEntries(Object.entries(ranges).map(([k,[d]])=>[k,d]))};
  function validate(input={}){
    for(const k of Object.keys(input))if(!(k in defaults))fail('Unknown setting '+k);
    const p={...defaults,...input};
    if(!Object.hasOwn(phrases,p.phrase))fail('Unknown phrase '+p.phrase);
    for(const [k,[,lo,hi]] of Object.entries(ranges))
      if(!Number.isFinite(p[k])||p[k]<lo||p[k]>hi||(['repetitions','seed'].includes(k)&&!Number.isInteger(p[k])))fail('Invalid '+k);
    return p;
  }
  // Mulberry32 with Box-Muller, so a seed gives the same trial everywhere.
  function normal(seed){
    let s=seed>>>0;
    const u=()=>{s=s+0x6D2B79F5>>>0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296};
    return ()=>Math.sqrt(-2*Math.log(1-u()))*Math.cos(TAU*u());
  }
  // The word clock runs exactly once per word. Each consonant clock x feels
  //   x' = own rate + learned sin(m(L) - n x) + B sin(L - x) + apart sin(x - other)
  // B = (coda + vowel) (rate/80)^growth (1 - exp(-t/build)). Without a final consonant, coda = 0.
  function clocks(input,step=1){
    const p=validate(input),[first,second,coda]=phrases[p.phrase],alternating=first!==second;
    const words=2*p.repetitions,f=2*p.rate/60,w=TAU*f,period=1000/f;
    const names=alternating?[first,second]:[first],share=alternating?2:1;
    const strength=(p.coda*coda+p.vowel)*(p.rate/REFERENCE)**p.growth;
    const n=Math.ceil(period/step),h=period/n/1000,random=normal(p.seed),kick=p.noise*Math.sqrt(h);
    const pull=t=>p.build?strength*(1-Math.exp(-t/p.build)):strength;
    const speed=(x,t)=>x.map((v,i)=>w/share+p.learned*Math.sin(w*t-share*v)+pull(t)*Math.sin(w*t-v)
      +(alternating?p.apart*Math.sin(v-x[1-i]):0));
    let x=alternating?[0,-Math.PI]:[0];
    const top=x.map(v=>Math.floor(v/TAU)),events=[{clock:names[0],time:0}],phases=[[0,...x]];
    for(let j=0;j<words*n;j++){
      const t=j*h,add=(v,c)=>x.map((e,i)=>e+c*v[i]);
      const a=speed(x,t),b=speed(add(a,h/2),t+h/2),c=speed(add(b,h/2),t+h/2),d=speed(add(c,h),t+h);
      const y=x.map((v,i)=>v+h/6*(a[i]+2*b[i]+2*c[i]+d[i])+(kick?kick*random():0));
      // A clock starts a gesture the first time it completes each cycle. Noise cannot start it twice.
      y.forEach((v,i)=>{
        if(Math.floor(v/TAU)<=top[i])return;
        top[i]=Math.floor(v/TAU);
        events.push({clock:names[i],time:1000*(t+h*(top[i]*TAU-x[i])/(v-x[i]))});
      });
      x=y;phases.push([1000*(t+h),...x]);
    }
    const plan=Array.from({length:words},(_,i)=>i%2?second:first);
    const placed=events.map(e=>({...e,word:Math.round(e.time/period)})).filter(e=>e.word<words)
      .map(e=>({...e,intended:plan[e.word]===e.clock})).sort((a,b)=>a.time-b.time);
    return {p,names,plan,period,coda:!!coda,events:placed,phases};
  }
  // Counts from the clocks alone, before any movement.
  function tally({plan,events}){
    const has=(i,c)=>events.some(e=>e.word===i&&e.clock===c);
    return plan.map((c,i)=>({word:i,added:events.some(e=>e.word===i&&!e.intended),missing:!has(i,c)}));
  }
  const articulators=[['UL',1,24],['LL',1,24],['JAW',3,18],['TB',1,18],['TBX',1,18],['TT',1,24]].map(([id,cost,omega])=>({id,cost,omega}));
  const tasks=[{id:'LC',map:{UL:1,LL:1,JAW:1}},{id:'TBH',map:{TB:1,JAW:1}},{id:'TBF',map:{TBX:1}},{id:'TTE',map:{TT:1,JAW:1}}];
  const onset={t:['TTE',12],k:['TBH',12]};
  // Synthetic movement settings. An unwanted gesture stops early: `shorten` is its share of the normal duration.
  function score(run){
    const {p,plan,period,coda,events}=run,random=normal(p.seed^0x9E3779B9),gestures=[];
    const put=(id,task,target,omega,on,length,ramp,weight=1)=>gestures.push({id,task,target:target+(p.spread?p.spread*random():0),omega,
      on:LEAD+on,off:LEAD+on+length,ramp:Math.min(ramp,length/2),weight});
    // Start from the vowel posture. A trial that starts from rest would make the first word look like an error.
    [['TBH',-8,30],['TBF',-5,25],['TTE',-4,30]].forEach(([task,target,omega])=>put('ready_'+task,task,target,omega,-LEAD,LEAD,15));
    plan.forEach((_,i)=>{
      put('a_low'+i,'TBH',-8,30,i*period,.9*period,15);put('a_back'+i,'TBF',-5,25,i*period,.9*period,15);put('a_tip'+i,'TTE',-4,30,i*period,.9*period,15);
      if(coda)put('p'+i,'LC',13,50,(i+.5)*period,.35*period,10);
    });
    events.forEach((e,i)=>{const [task,target]=onset[e.clock];put(e.clock+i,task,target,60,e.time,.4*period*(e.intended?1:p.shorten),8,20)});
    // Half a word of room before the first and after the last word.
    return {schema:'DANCE-score/1',model:'TD-linear/1',title:p.phrase+', simulated repetition',duration_ms:Math.ceil(LEAD+(plan.length+.6)*period),
      articulators,tasks,gestures:gestures.filter(g=>g.on>=0)};
  }
  // A trial the detector can read. TT is tongue tip height and TD is tongue height, both in mm from neutral.
  function trial(run,rows,dt=2){
    const at={t:'TT',k:'TD'},index={TT:3,TD:1};
    return {start:0,dt,channels:Object.fromEntries(Object.entries(index).map(([k,i])=>[k,rows.map(r=>r.tasks[i].z)])),
      tokens:run.plan.map((c,i)=>({target:at[c],from:LEAD+(i-.25)*run.period,to:LEAD+(i+.6)*run.period}))};
  }
  function simulate(input,engine,{dt=2,step=.5}={}){
    const run=clocks(input),s=score(run),out=engine.run(s,{step,sample:dt});
    return {...run,score:s,rows:out.rows,trial:trial(run,out.rows,dt)};
  }
  return {MODEL,LEAD,phrases,ranges,defaults,validate,normal,clocks,tally,score,trial,simulate};
})();
if(typeof module!=='undefined')module.exports=LockModel;

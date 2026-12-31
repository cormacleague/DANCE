'use strict';
// LOCK/1. Repeated words timed by clocks that can slip from every other word to every word.
// Clock events become a DANCE-score/1. Equations, sources and choices are in docs/errors.md.
const LockModel=(()=>{
  const MODEL='LOCK/1', TAU=2*Math.PI, REFERENCE=80, LEAD=200;
  const fail=msg=>{throw new RangeError(msg)};
  // [first alternating consonant, second, do the words share a consonant, do the final consonants alternate, a third word's].
  const phrases={'top cop':['t','k',1],'cop top':['k','t',1],'top top':['t','t',1],'cop cop':['k','k',1],
    'taa kaa':['t','k',0],'kaa taa':['k','t',0],'taa taa':['t','t',0],'kaa kaa':['k','k',0],'taa kaa taa':['t','k',0,0,'t'],'kaa taa kaa':['k','t',0,0,'k'],
    'top tock':['p','k',1,1],'tock top':['k','p',1,1],'top top (final)':['p','p',1,1],'tock tock':['k','k',1,1],
    // '-' is a word without the consonant. Its controls differ only in which articulator is watched.
    'top op':['t','-',1],'cop op':['k','-',1],'op op (tip)':['-','-',1],'op op (body)':['-','-',1]};
  // [default, lowest, highest]. Pulls in 1/s, noise in rad/sqrt(s), build and wander in s, rate in phrases per minute,
  // scatter in rad, added in ms, lower and spread in mm.
  const ranges={rate:[120,40,160],repetitions:[12,3,40],learned:[7.8,0,40],shared:[8.4,0,40],vowel:[3.9,0,40],apart:[3,0,40],
    growth:[2,0,4],build:[7,0,20],start:[0.12,0,1],vary:[0.5,0,2],wander:[0.86,.05,100],scatter:[0.14,0,2],noise:[1.2,0,10],added:[104,20,200],lower:[4,0,12],spread:[1,0,5],seed:[1,0,4294967295]};
  // Settings used before taa kaa was added to the search. Kept so that earlier results can be repeated.
  const first={learned:4,shared:2.6,vowel:0.65,apart:0,growth:3,build:4.4,start:0.25,vary:0.65,wander:1.8,scatter:0.45,noise:0.55};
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
  // B = (shared + vowel) (rate/80)^growth F (start + (1-start)(1 - exp(-t/build))).
  // F = exp(vary z) wanders. z is a stationary Gaussian process with mean 0, SD 1 and correlation exp(-lag/wander).
  // When the words share no consonant, shared = 0.
  function clocks(input,step=1){
    const p=validate(input),[first,second,common,final,third]=phrases[p.phrase],alternating=first!==second;
    const words=2*p.repetitions,f=2*p.rate/60,w=TAU*f,period=1000/f;
    // One clock per word of the phrase, each turning once per phrase. Words that never change need only one.
    const slots=third?[first,second,third]:alternating?[first,second]:[first],share=slots.length;
    const place=slots.map((_,i)=>i).filter(i=>slots[i]!=='-'),names=place.map(i=>slots[i]);
    const drift=normal(p.seed^0x5BD1E995);
    let z=p.vary?drift():0;
    const strength=(p.shared*common+p.vowel)*(p.rate/REFERENCE)**p.growth;
    const n=Math.ceil(period/step),h=period/n/1000,random=normal(p.seed),keep=Math.exp(-h/p.wander),fresh=Math.sqrt(1-keep*keep),kick=p.noise*Math.sqrt(h);
    const pull=t=>Math.exp(p.vary*z)*(p.build?strength*(1-(1-p.start)*Math.exp(-t/p.build)):strength);
    const speed=(x,t)=>x.map((v,i)=>w/share+p.learned*Math.sin(w*t-share*v)+pull(t)*Math.sin(w*t-v)
      +(alternating?p.apart*x.reduce((a,o,j)=>j===i?a:a+Math.sin(v-o),0):0));
    // Trials start near the learned pattern, `scatter` away from it. A clock already past zero has just started its gesture.
    const begin=normal(p.seed^0x3C6EF372);
    let x=place.map(i=>i?-TAU*i/share:0).map(v=>p.scatter?v+p.scatter*begin():v);
    const top=x.map(v=>Math.floor(v/TAU)),events=x.flatMap((v,i)=>v>=0?[{clock:names[i],time:-1000*v/(w/share)}]:[]),phases=[[0,...x]],factors=[Math.exp(p.vary*z)];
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
      if(p.vary)z=keep*z+fresh*drift();
      x=y;factors.push(Math.exp(p.vary*z));phases.push([1000*(t+h),...x]);
    }
    const plan=Array.from({length:words},(_,i)=>slots[i%share]);
    const placed=events.map(e=>({...e,word:Math.round(e.time/period)})).filter(e=>e.word>=0&&e.word<words)
      .map(e=>({...e,intended:plan[e.word]===e.clock})).sort((a,b)=>a.time-b.time);
    return {p,factors,names,plan,period,common:!!common,final:!!final,events:placed,phases};
  }
  // Counts from the clocks alone, before any movement.
  function tally({plan,events}){
    const has=(i,c)=>events.some(e=>e.word===i&&e.clock===c);
    return plan.map((c,i)=>({word:i,added:events.some(e=>e.word===i&&!e.intended),missing:c!=='-'&&!has(i,c)}));
  }
  const articulators=[['UL',1,24],['LL',1,24],['JAW',3,18],['TB',1,18],['TBX',1,18],['TT',1,24]].map(([id,cost,omega])=>({id,cost,omega}));
  const tasks=[{id:'LC',map:{UL:1,LL:1,JAW:1}},{id:'TBH',map:{TB:1,JAW:1}},{id:'TBF',map:{TBX:1}},{id:'TTE',map:{TT:1,JAW:1}}];
  const vowelRate=60;
  const move={t:['TTE',12,-4],k:['TBH',12,-8],p:['LC',12,0]};
  // Synthetic movement settings. Lengths are set from published holds: a hold lasts about 68 ms less than its gesture.
  // An unwanted gesture lasts `added` ms and aims `lower` mm lower. A rival model may give each gesture an activation
  // instead, which scales both its length and its rise from the vowel posture.
  function score(run){
    const {p,plan,period,common,final,events}=run,normalLength=Math.min(68+.3*period,run.longest??Infinity),shift=final?.5*period:0,random=normal(p.seed^0x9E3779B9),gestures=[];
    const put=(id,task,target,omega,on,length,ramp,weight=1)=>gestures.push({id,task,target:target+(p.spread?p.spread*random():0),omega,
      on:LEAD+on,off:LEAD+on+length,ramp:Math.min(ramp,length/2-1e-6),weight});
    // Start from the vowel posture. A trial that starts from rest would make the first word look like an error.
    [['TBH',-8,vowelRate],['TBF',-5,vowelRate],['TTE',-4,vowelRate]].forEach(([task,target,omega])=>put('ready_'+task,task,target,omega,-LEAD,LEAD,15));
    plan.forEach((_,i)=>{
      put('a_low'+i,'TBH',-8,vowelRate,i*period,.9*period,15);put('a_back'+i,'TBF',-5,vowelRate,i*period,.9*period,15);put('a_tip'+i,'TTE',-4,vowelRate,i*period,.9*period,15);
      if(final)put('t'+i,'TTE',12,60,i*period,normalLength,8,20);
      else if(common)put('p'+i,'LC',13,50,(i+.5)*period,.35*period,10);
    });
    events.forEach((e,i)=>{const [task,target,low]=move[e.clock],a=e.activation;
      if(a===undefined)put(e.clock+'_clock'+i,task,target-(e.intended?0:p.lower),60,shift+e.time,e.intended?normalLength:p.added,8,20);
      else put(e.clock+'_part'+i,task,low+a*(target-low),60,shift+e.time,a*normalLength,8,20)});
    // Half a word of room before the first and after the last word.
    return {schema:'DANCE-score/1',model:'TD-linear/1',title:p.phrase+', simulated repetition',duration_ms:Math.ceil(LEAD+(plan.length+(final?1.2:.8))*period),
      articulators,tasks,gestures:gestures.filter(g=>g.on>=0)};
  }
  // A trial the detector can read. TT is tongue tip height, TD is tongue height, and LC is lip closing, in mm from neutral.
  // A gesture peaks as it is released, about half a word after it starts. The window is centred there, so that one
  // that starts up to a third of a word late still peaks inside it.
  // Starts are looked for from `begin`, a quarter of a word before the beat.
  function trial(run,rows,dt=2){
    const at={t:'TT',k:'TD',p:'LC','-':run.names.includes('k')||run.p.phrase.includes('body')?'TT':'TD'},index=run.final?{LC:0,TD:1}:{TT:3,TD:1},shift=run.final?.5:0;
    return {start:0,dt,channels:Object.fromEntries(Object.entries(index).map(([k,i])=>[k,rows.map(r=>r.tasks[i].z)])),
      tokens:run.plan.map((c,i)=>({target:at[c],begin:LEAD+(i+shift-.25)*run.period,from:LEAD+(i+shift+.05)*run.period,to:LEAD+(i+shift+1)*run.period}))};
  }
  function simulate(input,engine,{dt=2,step=.5}={}){
    const run=clocks(input),s=score(run),out=engine.run(s,{step,sample:dt});
    return {...run,score:s,rows:out.rows,trial:trial(run,out.rows,dt)};
  }
  return {MODEL,LEAD,first,phrases,ranges,defaults,validate,normal,clocks,tally,score,trial,simulate};
})();
if(typeof module!=='undefined')module.exports=LockModel;

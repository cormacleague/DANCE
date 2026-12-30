'use strict';
// GRAD/1. A rival to LOCK/1 without clocks. Both consonants can be partly active in every word.
// Uses the same phrases, movement and trials as LOCK/1. Equations, sources and choices are in docs/errors.md.
const GradientModel=(()=>{
  const M=typeof module!=='undefined'?require('./model.js'):LockModel, MODEL='GRAD/1', FLOOR=.1;
  const fail=msg=>{throw new RangeError(msg)};
  // [default, lowest, highest]. memory in s, the rest without units except rate, added and spread as in LOCK/1.
  const ranges={rate:[120,40,160],repetitions:[12,3,40],memory:[0.32,.05,20],shared:[8.8,0,40],vowel:[2.2,0,40],
    threshold:[8.1,0,40],own:[7.2,0,40],rivalry:[3.2,0,40],noise:[3,0,20],ready:[0.1,0,10],spread:[1,0,5],seed:[1,0,4294967295]};
  const defaults={phrase:'top cop',...Object.fromEntries(Object.entries(ranges).map(([k,[d]])=>[k,d]))};
  function validate(input={}){
    for(const k of Object.keys(input))if(!(k in defaults))fail('Unknown setting '+k);
    const p={...defaults,...input};
    if(!Object.hasOwn(M.phrases,p.phrase))fail('Unknown phrase '+p.phrase);
    for(const [k,[,lo,hi]] of Object.entries(ranges))
      if(!Number.isFinite(p[k])||p[k]<lo||p[k]>hi||(['repetitions','seed'].includes(k)&&!Number.isInteger(p[k])))fail('Invalid '+k);
    return p;
  }
  const squash=x=>1/(1+Math.exp(-x));
  // Each consonant k keeps a trace R_k of its recent activations, which fades with time constant `memory`.
  // In a word that should have w, with other consonant o:
  //   A_o = squash((shared + vowel) R_o - threshold + noise)     A_w = squash(own - rivalry A_o + noise)
  // Then R_k becomes (R_k + A_k) exp(-word duration / memory). Without a shared consonant, shared = 0.
  function activations(input){
    const p=validate(input),[first,second,common,final,third]=M.phrases[p.phrase],pattern=third?[first,second,third]:[first,second];
    const words=2*p.repetitions,period=30000/p.rate,fade=Math.exp(-period/1000/p.memory),random=M.normal(p.seed),gain=p.shared*(common||0)+p.vowel;
    const names=[...new Set(pattern)],trace=Object.fromEntries(names.map(k=>[k,names.length>1?p.ready:0])),plan=[],active=[],traces=[],events=[];
    for(let i=0;i<words;i++){
      const w=pattern[i%pattern.length],o=names.find(k=>k!==w),now={},a=p.noise*random(),b=p.noise*random();
      traces.push({...trace});
      if(o)now[o]=squash(gain*trace[o]-p.threshold+a);
      now[w]=squash(p.own-p.rivalry*(o?now[o]:0)+b);
      for(const k of names){
        trace[k]=(trace[k]+now[k])*fade;
        if(now[k]>=FLOOR)events.push({clock:k,time:i*period,word:i,intended:k===w,activation:now[k]});
      }
      plan.push(w);active.push(now);
    }
    // M.score reads the settings that both models share.
    return {p,names,plan,period,common:!!common,final:!!final,events,active,traces};
  }
  // A gesture counts as added or missing when its activation passes these limits.
  // They are close to where the control rule starts to see an error.
  function tally({plan,active},[added,missing]=[.22,.88]){
    return plan.map((w,i)=>({word:i,added:Object.entries(active[i]).some(([k,v])=>k!==w&&v>added),missing:active[i][w]<missing}));
  }
  function simulate(input,engine,{dt=2,step=.5}={}){
    const run=activations(input),s=M.score(run),out=engine.run(s,{step,sample:dt});
    return {...run,score:s,rows:out.rows,trial:M.trial(run,out.rows,dt)};
  }
  return {MODEL,FLOOR,ranges,defaults,validate,activations,tally,simulate};
})();
if(typeof module!=='undefined')module.exports=GradientModel;

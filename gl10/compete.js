'use strict';
// GRAD/2. GRAD/1 changed so that errors need two consonants competing for one place in the word.
// Handles words where the first, the last, or both consonants alternate. Equations and sources are in docs/errors.md.
const CompetitionModel=(()=>{
  const M=typeof module!=='undefined'?require('./model.js'):LockModel, MODEL='GRAD/2', FLOOR=.1;
  const fail=msg=>{throw new RangeError(msg)};
  // First consonants of each word, then last ones. '-' is a word without one. '' is a place this model does not follow.
  const phrases={'top cop':['tk','pp'],'cop top':['kt','pp'],'taa kaa':['tk',''],'taa kaa taa':['tkt',''],'top tock':['tt','pk'],
    'top op':['t-','pp'],'cop op':['k-','pp'],'pop tot':['pt','pt'],'top pop':['tp','pp'],'pop pot':['pp','pt']};
  // The same words with one consonant repeated, so nothing competes: top cop gives top top and cop cop.
  function controls(phrase){
    const places=phrases[phrase],set=[...new Set(places.filter(x=>new Set(x).size>1).join(''))];
    return set.map(k=>places.map(x=>new Set(x).size>1?k+k:x));
  }
  // [default, lowest, highest]. memory in s. open is between 0 and 1.
  const ranges={rate:[120,40,160],repetitions:[12,3,40],memory:[0.6,.05,20],shared:[3.9,0,40],vowel:[0.7,0,40],
    threshold:[7.8,0,40],own:[11.3,0,40],rivalry:[7.6,0,40],open:[0.48,0,1],noise:[3.5,0,20],ready:[0.68,0,10],spread:[1,0,5],seed:[1,0,4294967295]};
  const defaults={phrase:'top cop',...Object.fromEntries(Object.entries(ranges).map(([k,[d]])=>[k,d]))};
  function validate(input={}){
    for(const k of Object.keys(input))if(!(k in defaults))fail('Unknown setting '+k);
    const p={...defaults,...input};
    if(!Array.isArray(p.phrase)&&!Object.hasOwn(phrases,p.phrase))fail('Unknown phrase '+p.phrase);
    for(const [k,[,lo,hi]] of Object.entries(ranges))
      if(!Number.isFinite(p[k])||p[k]<lo||p[k]>hi||(['repetitions','seed'].includes(k)&&!Number.isInteger(p[k])))fail('Invalid '+k);
    return p;
  }
  const squash=x=>1/(1+Math.exp(-x));
  // One trace R_k per consonant, whichever place it was spoken in. In a place that should hold w, and where o also occurs:
  //   A_o = squash(D (shared + vowel) R_o - threshold + noise),  D = 1, or `open` when the word has no consonant there
  //   A_w = squash(own - rivalry A_o + noise)
  // Traces fade as exp(-time / memory), and each consonant spoken adds its activation. A place with one consonant
  // throughout has no competition, so that consonant is fully active. Without a shared consonant, shared = 0.
  function activations(input){
    const p=validate(input),places=Array.isArray(p.phrase)?p.phrase:phrases[p.phrase],words=2*p.repetitions,period=30000/p.rate,random=M.normal(p.seed);
    const alternates=places.map(x=>new Set(x).size>1),common=places.some((x,i)=>x&&!alternates[i]&&x[0]!=='-');
    const gain=p.shared*common+p.vowel,half=Math.exp(-period/2000/p.memory);
    const trace={},spots=[],events=[];
    const any=alternates.some(Boolean);
    for(const x of places)for(const k of x)if(k!=='-')trace[k]=any?p.ready:0;
    for(let i=0;i<words;i++)for(const place of [0,1]){
      const x=places[place],time=(i+place/2)*period,now={};
      if(x){
        const w=x[i%x.length],o=[...new Set(x)].find(k=>k!==w&&k!=='-');
        // Controls keep the noise of the consonant itself.
        if(alternates[place]||!any){
          const a=p.noise*random(),b=p.noise*random();
          if(o)now[o]=squash((w==='-'?p.open:1)*gain*trace[o]-p.threshold+a);
          if(w!=='-')now[w]=squash(p.own-p.rivalry*(o?now[o]:0)+b);
        }else if(w!=='-')now[w]=1;
        spots.push({word:i,place,wanted:w,other:o,active:now,trace:{...trace}});
        for(const k in now)if(now[k]>=FLOOR)events.push({clock:k,time,word:i,place,intended:k===w,activation:now[k]});
      }
      for(const k in trace)trace[k]=(trace[k]+(now[k]??0))*half;
    }
    return {p,period,places,alternates,spots,events};
  }
  // Plan errors, for one place in the word. The limits are GRAD/1's.
  function tally(run,place,[added,missing]=[.22,.88]){
    return run.spots.filter(s=>s.place===place).map(({word,wanted,other,active})=>({word,wanted,added:other!==undefined&&active[other]>added,missing:wanted!=='-'&&active[wanted]<missing}));
  }
  const channel={t:['TT',3],k:['TD',1],p:['LC',0]};
  // Every consonant is a gesture of LOCK/1's score. `short` keeps gestures within 40% of a word. Phrases such as pop
  // need it, because the lips must open between two /p/s.
  // `watch` names the two consonants whose articulators are measured, in the given place.
  function simulate(input,engine,{place,watch,short=false,dt=2,step=.5}={}){
    const run=activations(input),{p,period,places}=run;
    const s=M.score({p,plan:Array(2*p.repetitions+1).fill(''),period,common:false,final:false,events:run.events,longest:short?.4*period:undefined});
    const {rows}=engine.run(s,{step,sample:dt}),[lo,hi]=short?[.15,.65]:[.05,1];
    const tokens=run.spots.filter(q=>q.place===place).map(({word,wanted})=>{
      const at=M.LEAD+(word+place/2)*period,seen=wanted==='-'?watch[1]:wanted;
      return {target:channel[seen][0],begin:at-(short?.1:.25)*period,from:at+lo*period,to:at+hi*period};
    });
    return {...run,score:s,rows,trial:{start:0,dt,channels:Object.fromEntries([...watch].map(k=>[channel[k][0],rows.map(r=>r.tasks[channel[k][1]].z)])),tokens}};
  }
  return {MODEL,FLOOR,phrases,controls,tally,simulate,ranges,defaults,validate,activations};
})();
if(typeof module!=='undefined')module.exports=CompetitionModel;

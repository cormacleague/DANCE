'use strict';
// Consonants between two like vowels on the GL-04/2 tract. Sources and choices: docs/consonants.md
const Consonants=(()=>{
  const node=typeof module!=='undefined';
  const G=node?require('../gl04/geometry.js'):Geometry;
  const V=node?require('../gl08/model.js'):Vowels;
  const F=node?require('../engine/airflow.js'):DanceAirflow;
  const MODEL='GL-09/1';
  // Timing follows engine/examples/pie.json: 50 rad/s, and 120 degrees of a 3 Hz cycle for a stop.
  // The glottis starts opening 60 degrees after a stop begins, and together with a fricative.
  const CYCLE=1000/3, FAST=50, SLOW=25, STOP=CYCLE/3, LEAD=200, TAIL=330;
  const BEYOND=-3; // mm past contact, as in pie.json
  const SLIT=10; // square mm at the narrowest point of a fricative
  // `to` lists control targets. `pull` says how far each one overrides the vowel, from 0 to 1.
  // Anything not listed stays with the vowel. `make` names the control that forms the constriction.
  const tongue={d:{body:8,place:118,front:0,root:0},k:{place:98,root:0}};
  const lift={jaw:.5}, tip={body:.8,place:.8,front:.8,root:.8,...lift}, back={place:.6,root:.5,...lift};
  const rows=[
    ['p','bilabial','plosive',0,'lip',{jaw:0},lift],
    ['b','bilabial','plosive',1,'lip',{jaw:0},lift],
    ['t','alveolar','plosive',0,'tip',{jaw:0,blade:145,...tongue.d},{blade:1,...tip}],
    ['d','alveolar','plosive',1,'tip',{jaw:0,blade:145,...tongue.d},{blade:1,...tip}],
    ['k','velar','plosive',0,'body',{jaw:0,...tongue.k},back],
    ['ɡ','velar','plosive',1,'body',{jaw:0,...tongue.k},back],
    ['ɸ','bilabial','fricative',0,'lip',{jaw:0},lift],
    ['s','alveolar','fricative',0,'tip',{jaw:0,blade:151,...tongue.d},{blade:1,...tip}],
    ['ʃ','postalveolar','fricative',0,'tip',{jaw:0,blade:139,...tongue.d,body:12,extension:2},{blade:1,extension:1,...tip}],
    ['ç','palatal','fricative',0,'body',{jaw:0,place:122,front:0,root:0},{...back,place:1,front:1}],
    ['x','velar','fricative',0,'body',{jaw:0,...tongue.k},back],
    ['h','glottal','fricative',0,null,{},{}],
    // Whole postures, matched to Klatt (1980), Table III.
    ['ɹ','alveolar','approximant',1,null,{jaw:0,root:-10,body:10,place:72,front:0,tip:14,blade:136,lip:4,extension:3},1,[310,1060,1380]],
    ['j','palatal','approximant',1,null,{jaw:0,root:1,body:15,place:126,front:0,tip:0,blade:137,lip:0,extension:0},1,[260,2070,3020]],
    ['w','labial-velar','approximant',1,null,{jaw:0,root:-10,body:16,place:92,front:0,tip:0,blade:136,lip:7,extension:2},1,[290,610,2150]]
  ];
  const list=rows.map(([symbol,place,manner,voiced,make,to,pull,reference])=>({symbol,place,manner,voiced:!!voiced,make,to,
    pull:pull===1?Object.fromEntries(Object.keys(to).map(k=>[k,1])):pull,reference,
    name:(voiced?'voiced ':'voiceless ')+place+' '+manner}));
  const find=symbol=>list.find(c=>c.symbol===symbol);
  const region={lip:3,tip:2,body:1};
  function solve(f){ // f falls as the control rises
    let lo=-30,hi=60;
    for(let i=0;i<40;i++){const m=(lo+hi)/2;f(m)>0?lo=m:hi=m}
    return (lo+hi)/2;
  }
  // The posture at the height of the consonant, given the vowel around it.
  function peak(c,v){
    const p={...v.posture};
    for(const k in c.pull)p[k]+=c.pull[k]*(c.to[k]-p[k]);
    // A raised jaw would also close the lips. Unless the lips make the consonant, they keep the vowel's opening.
    // The sound engine keeps one tube length, so solve at the mean of the vowel and the consonant.
    const sections=Math.round((G.measure(v.posture).length+G.measure(p).length)/2/G.dx);
    if(c.make&&c.make!=='lip'){
      const gap=G.measure(v.posture,sections).minima[3].raw;
      p.lip=solve(x=>G.measure({...p,lip:x},sections).minima[3].raw-gap);
    }
    if(c.make){
      const i=region[c.make];
      // The tongue tip can be narrowest between two sections, so a slit is sized on a finer grid.
      const stop=c.manner==='plosive',grid=stop?sections:5*sections;
      p[c.make]=solve(x=>{const m=G.measure({...p,[c.make]:x},grid).minima[i];return stop?m.raw-BEYOND:m.area-SLIT});
    }
    return {top:p,sections};
  }
  // Critically damped rise from `on` and return from `off`, scaled to peak at 1.
  function pulse(on,off,w){
    const s=t=>t<=0?0:1-(1+w*t/1000)*Math.exp(-w*t/1000),raw=t=>s(t-on)-s(t-off);
    let at=on;for(let t=on;t<off+200;t++)if(raw(t)>raw(at))at=t;
    return Object.assign(t=>raw(t)/raw(at),{at});
  }
  function run(c,v){
    const {top,sections}=peak(c,v),stop=c.manner==='plosive',glide=c.manner==='approximant';
    const w=glide?SLOW:FAST,off=LEAD+(stop?STOP:200),last=Math.round(off+TAIL);
    const k=pulse(LEAD,off,w),open=pulse(LEAD+(stop?CYCLE/6:0),stop?LEAD+CYCLE/2:off,FAST);
    const postures=Array.from({length:last+1},(_,t)=>Object.fromEntries(Object.keys(top).map(n=>[n,v.posture[n]+k(t)*(top[n]-v.posture[n])])));
    const frames=postures.map(p=>G.measure(p,sections));
    const tight=frames.map(f=>f.rows.filter(r=>r.region!=='Larynx').reduce((a,b)=>a.area<=b.area?a:b));
    // Contact can end between frames, so closure uses the gap at the place of articulation.
    const shut=[];tight.forEach((r,t)=>{if(r.raw<=0)shut.push(t)});
    return {c,v,last,sections,postures,frames,top,shut:shut.length?[shut[0],shut.at(-1)+1]:null,peak:Math.round(k.at),
      ...air(tight,frames.map((_,t)=>c.voiced?0:open(t)))};
  }
  // Mouth pressure from AIR/1, then what it allows at the glottis and the constriction.
  // Turbulence follows Stevens (1971): level rises with pressure drop^1.5. The square root of area is our choice.
  const LOUD=.008, SETTLE=5; // Overall noise level and the voicing time constant (ms): choices.
  function air(tight,open){
    const B=F.BASE,glottis=open.map(x=>B.modal+(B.peak-B.modal)*x),area=tight.map(r=>r.area/100);
    const start=B.lung*B.modal**2/(B.modal**2+area[0]**2);
    const mouth=F.pressure(tight.map((_,t)=>t),glottis,area,B,{step:.1,start});
    const turbulence=(drop,a)=>LOUD*Math.max(0,drop)**1.5*Math.sqrt(a);
    const can=mouth.map((p,t)=>B.lung-p>B.threshold&&glottis[t]<B.limit);
    let level=1;
    const voice=can.map(on=>level+=((on?1:0)-level)*(1-Math.exp(-1/SETTLE)));
    return {mouth,glottis,can,flow:{voice,breath:mouth.map((p,t)=>turbulence(B.lung-p,glottis[t]-B.modal)),
      hiss:mouth.map((p,t)=>turbulence(p,area[t])),at:tight.map(r=>r.i)}};
  }
  return {MODEL,LEAD,list,find,peak,run};
})();
if(typeof module!=='undefined')module.exports=Consonants;

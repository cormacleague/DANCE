'use strict';
// Model LINK/2. Turns engine articulators into GL-04 postures, one per ms.
// Mapping, choices and limits: docs/tract-link.md
const TractLink=(()=>{
  const node=typeof module!=='undefined';
  const G=node?require('./geometry.js'):Geometry;
  const E=node?require('../engine/dynamics.js'):DanceEngine;
  const P=node?require('../engine/planner.js'):DancePlanner;
  const S=node?require('../audio/flow.js'):DanceFlow;
  // LINK/2 adds postures, the nose and airflow. LINK/1 files still open.
  const MODEL='LINK/2', OLD='LINK/1', GAP=10, LAB_GAP=6, LIMIT=40, MAX_MS=3000;
  const known=['UL','LL','JAW','TB','TBX','TT','GLO','VEL','RND','VT','BODY','PLACE','FRONT','ROOT','BLADE','EXT'];
  // A posture is one gesture for each control of the held tract. Each has its own task.
  // The jaw is shared with the other tasks. The lips and tip have separate parts, so a consonant can add to them.
  const parts={jaw:'JAW',lip:'RND',tip:'VT',body:'BODY',place:'PLACE',front:'FRONT',root:'ROOT',blade:'BLADE',extension:'EXT'};
  const taskOf=k=>'P_'+k, poseOf=id=>/^(pose\d+)_(\w+)$/.exec(id);
  // Jaw raising is measured at the lower lip, so its lever is the distance to there.
  const lip=G.measure(G.neutral).rows.find(r=>r.wall>=165), lever=lip.lx-G.hinge.x;
  const angle=raise=>-Math.asin(raise/lever)*180/Math.PI;
  // GL-04 rests with a 9 mm lip gap. Scores assume 10 mm. GL-02 and GL-03
  // start 6 mm apart and aim for 6 mm of closure.
  const labs={'GL-02/0.1':'GL-02','GL-02/0.2':'GL-02','GL-03/1':'GL-03','GL-03/2':'GL-03'};
  function posture(q,gap=GAP){
    const n=G.neutral;
    return {...n,jaw:angle(q.JAW??0),lip:9-gap+(q.UL??0)+(q.LL??0)+(q.RND??0),
      upper:q.UL??0,tip:(q.TT??0)+(q.VT??0),up:q.TB??0,forward:q.TBX??0,root:q.ROOT??0,body:q.BODY??0,
      place:n.place+(q.PLACE??0),front:q.FRONT??0,blade:n.blade+(q.BLADE??0),extension:q.EXT??0};
  }
  // Target of each posture part, in the units of its articulator, and back again.
  const toPart=(k,x)=>k==='jaw'?-lever*Math.sin(x*Math.PI/180):k==='lip'?x+GAP-9:x-G.neutral[k];
  const fromPart=(k,x)=>k==='jaw'?angle(x):k==='lip'?x-GAP+9:x+G.neutral[k];
  // Add what postures and the nose need. The added lip and tip parts are stiff, so other gestures barely use them.
  function extend(score){
    const s=structuredClone(score),has=(list,id)=>list.some(x=>x.id===id);
    for(const [id,cost,omega] of [...Object.values(parts).filter(a=>a!=='JAW').map(a=>[a,a==='RND'||a==='VT'?1000:1,25]),['VEL',1,50],['TBX',1,18],['GLO',1,30],['TT',1,24],['TB',1,18]])
      if(!has(s.articulators,id))s.articulators.push({id,cost,omega});
    for(const [id,map] of [['TTE',{TT:1,JAW:1}],['TBH',{TB:1,JAW:1}],['TBF',{TBX:1}],['NAS',{VEL:1}],['GLW',{GLO:1}],...Object.entries(parts).map(([k,a])=>[taskOf(k),{[a]:1}])])
      if(!has(s.tasks,id))s.tasks.push({id,map});
    for(const [task,part] of [['LC','RND'],['TTE','VT']]){const t=s.tasks.find(t=>t.id===task);if(t)t.map[part]??=1}
    return E.normalize(s);
  }
  // Gestures that hold a posture from `on` to `off`. Speed and edges follow the vowels of *pie*.
  const pose=(n,p,on,off,omega=25)=>Object.keys(parts).map(k=>({id:'pose'+n+'_'+k,task:taskOf(k),target:toPart(k,p[k]),
    omega,zeta:1,weight:1,on,off,ramp:Math.min(20,(off-on)/2)}));
  // Read a posture back from the gestures that hold it, in whole steps of the sliders.
  function readPose(gestures){
    return {...G.neutral,...Object.fromEntries(gestures.map(g=>{const k=poseOf(g.id)[2];return [k,Math.round(fromPart(k,g.target))]}))};
  }
  // Glottis and nose in the tract's units. An 8 mm spread gives the peak area of docs/airflow.md. 10 mm at the velum gives 100 mm2.
  const glottisArea=mm=>Math.max(0,S.BASE.modal+(S.BASE.peak-S.BASE.modal)*mm/8), noseArea=mm=>Math.max(0,10*mm);
  const VOLUME=9, BAR=.25; // As in the consonant chart.
  // Air pressure, voicing and noise for a run with one frame per ms.
  function breathe(run){
    const at=id=>{const i=run.score.articulators.findIndex(a=>a.id===id);return run.rows.map(r=>i<0?0:r.q[i])};
    const spread=at('GLO'),nose=at('VEL').map(noseArea),glottis=spread.map(glottisArea);
    const tight=S.narrow(run.frames),spans=S.closures(tight);
    // While the airway is shut and the glottis stays together, the space behind grows, as in /b/.
    const voiced=spans.filter(([a,b])=>Math.max(...spread.slice(a,b).map(Math.abs))<.8&&Math.max(...nose.slice(a,b))<5);
    const squeeze=run.rows.map((_,t)=>voiced.reduce((x,[a,b])=>x-VOLUME*1000*(S.ease(t+.5,a-40,b)-S.ease(t-.5,a-40,b)),0));
    const out=S.run(tight,glottis,nose,voiced.length?squeeze:undefined);
    if(voiced.length)out.flow.walls=run.rows.map((_,t)=>BAR*voiced.reduce((x,[a,b])=>x+S.ease(t,a-10,a)-S.ease(t,b-5,b),0));
    return {...out,spans};
  }
  // Accepts a coupling graph, a score, or a saved GL-02 or GL-03 run.
  // Lip contact is added to a planned graph, as in docs/airflow.md.
  function toScore(data){
    const lab=labs[data?.model];
    if(lab)return E.normalize(E.convert[lab](data.parameters));
    if(data?.schema!==P.SCHEMA)return E.normalize(data);
    const {score}=P.plan(data);
    if(score.tasks.some(t=>t.id==='LC')){
      score.model=E.CONTACT;score.contacts=[{id:'lips',task:'LC',at:GAP,omega:150}];
    }
    return E.normalize(score);
  }
  // `every` thins the tract to one frame per so many ms, for a quick look while editing.
  function run(data,{every=1}={}){
    const score=toScore(data), gap=labs[data.model]?LAB_GAP:GAP, names=score.articulators.map(a=>a.id);
    const odd=names.filter(n=>!known.includes(n));
    if(odd.length)throw RangeError('No place in the tract for '+odd.join(', '));
    if(score.duration_ms>MAX_MS)throw RangeError('Scores can last up to '+MAX_MS/1000+' s');
    const out=E.run(score);
    const postures=out.rows.filter((r,i)=>i%every===0).map(r=>{
      if(r.q.some((x,i)=>Math.abs(x)>(names[i]==='PLACE'?60:LIMIT)))throw RangeError('Movement beyond '+LIMIT+' mm');
      return posture(Object.fromEntries(names.map((n,i)=>[n,r.q[i]])),gap);
    });
    // The waveguide keeps one section count, so use the average midline length.
    const lengths=postures.map(p=>G.measure(p).length);
    const sections=Math.round(lengths.reduce((a,b)=>a+b)/lengths.length/G.dx);
    const frames=postures.map(p=>G.measure(p,sections));
    return {...out,every,postures,frames,sections,gap,rest:posture({},gap),
      stretch:Math.max(...lengths.map(l=>Math.abs(l-sections*G.dx)))};
  }
  // Find the target that takes a region 3 mm past contact at time t, whatever the vowel around it.
  function reach(score,g,region,t){
    // Only the moments up to t matter, and only one shape.
    const names=score.articulators.map(a=>a.id),raw=x=>{
      g.target=x;
      const {q}=E.run({...score,duration_ms:Math.max(1,t)}).rows.at(-1);
      return G.measure(posture(Object.fromEntries(names.map((n,i)=>[n,q[i]])))).minima[region].raw;
    };
    let lo=-15,hi=40;
    for(let i=0;i<8;i++){const m=(lo+hi)/2;if(raw(m)>-3)lo=m;else hi=m}
    g.target=Math.round(10*lo)/10;
  }
  const isLab=data=>!!labs[data?.model];
  return {MODEL,OLD,GAP,isLab,lever,angle,posture,toScore,run,parts,toPart,taskOf,poseOf,extend,pose,readPose,breathe,reach};
})();
if(typeof module!=='undefined')module.exports=TractLink;

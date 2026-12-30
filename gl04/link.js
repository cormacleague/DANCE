'use strict';
// Model LINK/1. Turns engine articulators into GL-04 postures, one per ms.
// Mapping, choices and limits: docs/tract-link.md
const TractLink=(()=>{
  const node=typeof module!=='undefined';
  const G=node?require('./geometry.js'):Geometry;
  const E=node?require('../engine/dynamics.js'):DanceEngine;
  const P=node?require('../engine/planner.js'):DancePlanner;
  const MODEL='LINK/1', GAP=10, LAB_GAP=6, LIMIT=25, MAX_MS=3000;
  const known=['UL','LL','JAW','TB','TBX','TT','GLO'];
  // Jaw raising is measured at the lower lip, so its lever is the distance to there.
  const lip=G.measure(G.neutral).rows.find(r=>r.wall>=165), lever=lip.lx-G.hinge.x;
  const angle=raise=>-Math.asin(raise/lever)*180/Math.PI;
  // GL-04 rests with a 9 mm lip gap. Scores assume 10 mm. GL-02 and GL-03
  // start 6 mm apart and aim for 6 mm of closure.
  const labs={'GL-02/0.1':'GL-02','GL-02/0.2':'GL-02','GL-03/1':'GL-03','GL-03/2':'GL-03'};
  function posture(q,gap=GAP){
    return {...G.neutral,jaw:angle(q.JAW??0),lip:9-gap+(q.UL??0)+(q.LL??0),
      upper:q.UL??0,tip:q.TT??0,up:q.TB??0,forward:q.TBX??0};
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
      if(r.q.some(x=>Math.abs(x)>LIMIT))throw RangeError('Movement beyond '+LIMIT+' mm');
      return posture(Object.fromEntries(names.map((n,i)=>[n,r.q[i]])),gap);
    });
    // The waveguide keeps one section count, so use the average midline length.
    const lengths=postures.map(p=>G.measure(p).length);
    const sections=Math.round(lengths.reduce((a,b)=>a+b)/lengths.length/G.dx);
    const frames=postures.map(p=>G.measure(p,sections));
    return {...out,every,postures,frames,sections,gap,rest:posture({},gap),
      stretch:Math.max(...lengths.map(l=>Math.abs(l-sections*G.dx)))};
  }
  const isLab=data=>!!labs[data?.model];
  return {MODEL,GAP,isLab,lever,angle,posture,toScore,run};
})();
if(typeof module!=='undefined')module.exports=TractLink;

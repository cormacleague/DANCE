'use strict';
// How far apart two consonants are held, measured in a run as Crouch, Katsika & Chitoran (2023) measured it in speakers: from the first
// release to the second target, as a share of the time from the first target to the second release. Targets and releases are where the
// movement falls below 20% of its highest speed.
const {W,P,L}=require('./spoken.cjs');
const held=(run,{osc,on,long},score)=>{
  const g=osc.gestures.find(g=>!/^(GLW|NAS|BREATH|LARYNX|PITCH)$/.test(g.task)),task=score.tasks.find(t=>t.id===g.task),ids=score.articulators.map(a=>a.id);
  const z=run.rows.map(r=>Object.entries(task.map).reduce((x,[a,k])=>x+k*r.q[ids.indexOf(a)],0)),sign=g.target>=0?1:-1,v=z.map((x,t)=>sign*((z[t+1]??x)-x));
  const from=Math.round(on),end=Math.round(on+long),up=v.slice(from,end),rise=Math.max(...up);
  const near=up.findIndex((x,i)=>i>up.indexOf(rise)&&x<.2*rise),target=near<0?end:from+near,down=v.slice(target,end+120),fall=Math.min(...down);
  const release=target+down.findIndex(x=>x<.2*fall);
  return [target,release];
};
// The lag as a share, and in ms, between the first two consonants of a word.
module.exports=ipa=>{
  const {graph,nodes}=W.graph(P.read(ipa,'ka'),'x','ka'),run=L.run(graph);
  const [a,b]=nodes.filter(n=>n.role==='onset'&&n.syllable===0).sort((a,b)=>a.on-b.on).map(n=>held(run,{...n,osc:graph.oscillators.find(o=>o.id===n.id)},run.score));
  return {share:(a[1]-b[0])/(b[1]-a[0]),ms:b[0]-a[1],a,b};
};

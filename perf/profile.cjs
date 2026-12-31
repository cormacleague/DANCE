'use strict';
// CPU profile of one stage, by function. node perf/profile.cjs [score|preview|pcm] [CASE] [--out FILE.cpuprofile]
// Self time belongs to the function itself. Functions that V8 has inlined are still listed under their own names.
const {Session}=require('node:inspector'),fs=require('node:fs'),path=require('node:path'),P=require('./pipeline.cjs');
P.roomy();
const [what='score',name='computer']=process.argv.slice(2).filter(a=>!a.startsWith('--')&&!a.endsWith('.cpuprofile')),o=process.argv.indexOf('--out');
const m=P.load(),src=P.source(m,name),full=m.build(src);
const job={score:()=>m.build(src),preview:()=>m.build(full.score,5),pcm:()=>P.render(m,full)}[what];
for(let i=0;i<3;i++)job();
const s=new Session();s.connect();const post=(k,v)=>new Promise((y,n)=>s.post(k,v,(e,r)=>e?n(e):y(r)));
(async()=>{
  await post('Profiler.enable');await post('Profiler.setSamplingInterval',{interval:200});await post('Profiler.start');
  const t=performance.now();let n=0;while(performance.now()-t<6000||n<5){job();n++}
  const each=(performance.now()-t)/n,{profile}=await post('Profiler.stop'),by=new Map(),nodes=new Map(profile.nodes.map(x=>[x.id,x]));let all=0;
  profile.samples.forEach((id,i)=>{const {functionName:f,url,lineNumber:l}=nodes.get(id).callFrame,k=(f||'(anonymous)')+'  '+(url?path.basename(url)+':'+(l+1):''),d=profile.timeDeltas[i];by.set(k,(by.get(k)??0)+d);all+=d});
  console.log(`${what} ${name}: ${each.toFixed(1)} ms per run, ${n} runs`);
  for(const [k,d] of [...by].sort((a,b)=>b[1]-a[1]).slice(0,16))console.log((100*d/all).toFixed(1).padStart(5)+'%  '+(each*d/all).toFixed(1).padStart(7)+' ms  '+k);
  if(o>0)fs.writeFileSync(process.argv[o+1],JSON.stringify(profile));
})();

'use strict';
// Node benchmark of the Open the Tract pipeline. Raw samples are kept, so any other statistic can be taken later.
//   node perf/bench.cjs [--warm 20] [--cold 7] [--out perf/results/NAME.json] [--root DIR]
// Warm: repeated in one process after a discarded run. Cold: the first run of a new process, as for a page just opened.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{execFileSync}=require('node:child_process');
const P=require('./pipeline.cjs'),args=process.argv.slice(2),arg=(k,d)=>{const i=args.indexOf('--'+k);return i<0?d:args[i+1]};
P.roomy();
const root=path.resolve(arg('root',path.join(__dirname,'..')));
const names=['pie','spy','computer','barriga','Apfelstrudel','tōkyō','yáʼátʼééh','ìgbàgbọ́','sparse-3s','dense-3s'];
const clock=f=>{const a=performance.now(),x=f();return [performance.now()-a,x]};
if(arg('child')){ // One cold sample.
  const name=arg('child'),out={},[load,m]=clock(()=>P.load(root));out.modules=load;let src;
  if(P.words[name]){
    const d=P.words[name][2];
    void m.text;void m.plan;
    if(d)out.dictionary=clock(()=>m.dict(d))[0];
    let ipa;[out.lookup,ipa]=clock(()=>P.lookup(m,name));[out.graph,src]=clock(()=>P.graph(m,name,ipa));
  }else src=P.source(m,name);
  let run;[out.score,run]=clock(()=>m.build(src));out.pcm=clock(()=>P.render(m,run))[0];
  out.preview=clock(()=>m.build(run.score,5))[0];
  console.log(JSON.stringify(out));process.exit();
}
const m=P.load(root),warm=+arg('warm',20),cold=+arg('cold',7),results={};
// Time inside named functions of a run. The outermost call counts once.
function stages(f){
  const spent={},calls={},undo=[];let depth=0;
  const wrap=(o,k,name)=>{const was=o[k];o[k]=(...a)=>{calls[name]=(calls[name]??0)+1;if(depth++){try{return was(...a)}finally{depth--}}const t=performance.now();try{return was(...a)}finally{depth--;spent[name]=(spent[name]??0)+performance.now()-t}};undo.push(()=>{o[k]=was})};
  wrap(m.P,'plan','planner');wrap(m.E,'run','dynamics');wrap(m.G,'measure','geometry');wrap(m.G,'resonances','resonances');wrap(m.L,'breathe','airflow');
  // Postures, with their slits, are what is left of TractLink.run.
  const run=m.L.run;let link=0,inside=0;m.L.run=(...a)=>{const b=()=>(spent.planner??0)+(spent.dynamics??0)+(spent.geometry??0),was=b(),t=performance.now(),x=run(...a);link=performance.now()-t;inside=b()-was;return x};
  const [total]=clock(f);m.L.run=run;for(const u of undo)u();
  spent.postures=link-inside;spent.other=total-Object.values(spent).reduce((a,b)=>a+b,0);
  return {total,spent,calls};
}
const mid=a=>{const s=[...a].sort((x,y)=>x-y),n=s.length;return n%2?s[n>>1]:(s[n/2-1]+s[n/2])/2},p95=a=>[...a].sort((x,y)=>x-y)[Math.ceil(.95*a.length)-1];
const sum=a=>({n:a.length,median:+mid(a).toFixed(2),p95:+p95(a).toFixed(2),min:+Math.min(...a).toFixed(2),raw:a.map(x=>+x.toFixed(3))});
const started=new Date().toISOString();
for(const name of names){
  const src=P.source(m,name),t={score:[],preview:[],pcm:[]},parts={full:{},preview:{}},r=results[name]={};
  let run=m.build(src);P.render(m,run);m.build(run.score,5);
  Object.assign(r,{duration_ms:run.score.duration_ms,sections:run.sections,articulators:run.score.articulators.length,tasks:run.score.tasks.length,gestures:run.score.gestures.length});
  for(let i=0;i<warm;i++){
    let x;[x,run]=clock(()=>m.build(src));t.score.push(x);
    t.preview.push(clock(()=>m.build(run.score,5))[0]);t.pcm.push(clock(()=>P.render(m,run))[0]);
  }
  for(let i=0;i<Math.min(warm,7);i++)for(const [k,every] of [['full',1],['preview',5]]){
    const s=stages(()=>m.build(every===1?src:run.score,every));
    for(const [n,x] of Object.entries(s.spent))(parts[k][n]??=[]).push(x);r[k+'Calls']=s.calls;
  }
  r.warm=Object.fromEntries(Object.entries(t).map(([k,a])=>[k,sum(a)]));
  r.stages=Object.fromEntries(Object.entries(parts).map(([k,o])=>[k,Object.fromEntries(Object.entries(o).map(([n,a])=>[n,sum(a)]))]));
  if(P.words[name])r.warm.lookup=sum(Array.from({length:warm},()=>clock(()=>P.lookup(m,name))[0])),r.warm.graph=sum(Array.from({length:warm},()=>clock(()=>P.graph(m,name))[0]));
  const c={};for(let i=0;i<cold;i++)for(const [k,x] of Object.entries(JSON.parse(execFileSync(process.execPath,[P.ROOM,__filename,'--child',name,'--root',root],{encoding:'utf8'}))))(c[k]??=[]).push(x);
  r.cold=Object.fromEntries(Object.entries(c).map(([k,a])=>[k,sum(a)]));
  const f=o=>o?`${String(Math.round(o.median)).padStart(5)} /${String(Math.round(o.p95)).padStart(5)}`:'';
  console.log(name.padEnd(14),'score',f(r.warm.score),' preview',f(r.warm.preview),' pcm',f(r.warm.pcm),' | cold score',f(r.cold.score),' lookup',f(r.cold.lookup),
    ' | '+Object.entries(r.stages.full).map(([k,v])=>k+' '+Math.round(v.median)).join(', '),' | preview: '+Object.entries(r.stages.preview).map(([k,v])=>k+' '+Math.round(v.median)).join(', '));
}
const git=(...a)=>{try{return execFileSync('git',['-C',root,...a],{encoding:'utf8'}).trim()}catch{return null}};
const out={started,commit:git('rev-parse','HEAD'),changed:git('status','--porcelain','--','gl04','engine','audio','text','core','gl08'),node:process.version,v8:process.versions.v8,cpu:os.cpus()[0].model,cores:os.cpus().length,
  memory_gb:+(os.totalmem()/2**30).toFixed(1),system:os.type()+' '+os.release(),load:os.loadavg(),warm,cold,unit:'ms, median and p95',results};
if(arg('out'))fs.writeFileSync(arg('out'),JSON.stringify(out,null,1)+'\n');

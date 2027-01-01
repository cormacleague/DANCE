'use strict';
// Scores and sound for the vocal tract page. `build` answers at once, from a finished run or by running the score here.
// `ready` and `render` use a worker where there is one, so that the page can still move. They return nothing or a finished
// sound where there is none, as for a page opened from a folder. See docs/performance.md.
const TractJobs=(()=>{
  const KEEP=3; // Finished runs kept, for undo and comparison.
  const done=new Map(),waiting=new Map(),queue=[];let worker,busy=null,count=0,dead=false;
  const keyOf=(source,every)=>every+JSON.stringify(source);
  function keep(key,x){
    done.delete(key);done.set(key,x);
    while(done.size>KEEP)done.delete(done.keys().next().value);
    return x;
  }
  function begin(){
    if(worker||dead||typeof Worker==='undefined'||!/^https?:$/.test(location.protocol))return;
    try{
      const uses=/\/(airflow|flow|planner|dynamics|geometry|link|run|audio\/engine)\.js/;
      worker=new Worker('../gl04/worker.js?v=1'); // From the page's folder, and embed/ uses it too.
      worker.onerror=worker.onmessageerror=fail;
      worker.onmessage=({data})=>{const job=busy;busy=null;if(data.id===undefined||!job||data.id!==job.id){fail();return}job.end(data);next()};
      worker.postMessage({scripts:[...document.scripts].map(s=>s.src).filter(s=>uses.test(s))});
    }catch{fail()}
  }
  // Without a worker the page does the work itself, as it always could.
  function fail(){
    dead=true;worker?.terminate();worker=null;
    const jobs=[busy,...queue].filter(Boolean);busy=null;queue.length=0;
    for(const j of jobs)j.end({});
  }
  function next(){if(!busy&&queue.length){busy=queue.shift();worker.postMessage({id:busy.id,...busy.work},busy.move??[])}}
  // A new preview takes the place of one that has not begun. Everything else waits its turn, ahead of previews.
  function ask(work,preview,end,move){
    if(preview||work.source){const i=queue.findIndex(j=>j.preview);if(i>=0)queue.splice(i,1)[0].end({dropped:true})}
    queue.push({id:++count,work,preview,end,move});next();
  }
  function build(source,every=1){
    const key=keyOf(source,every),was=done.get(key);
    if(was?.error)throw RangeError(was.error);
    return keep(key,was??TractRun.open(TractRun.pack(TractRun.build(source,every)),source));
  }
  // A promise that ends when `build` can answer at once: true, or false if a later preview replaced this one.
  function ready(source,every=1){
    const key=keyOf(source,every);
    begin();
    if(!worker||done.has(key))return null;
    if(waiting.has(key))return waiting.get(key);
    const copy=JSON.parse(key.slice(1)),p=new Promise(yes=>ask({source:copy,every},every>1,({run,error,dropped})=>{
      waiting.delete(key);
      if(run)keep(key,TractRun.open(run,copy));else if(error)keep(key,{error});
      yes(!dropped);
    }));
    waiting.set(key,p);return p;
  }
  // Sound belongs to one run or one held shape, at one pitch. A changed score is another run, so nothing stale can be heard.
  const heard=new WeakMap();
  function render(of,hz,make,voice){
    let all=heard.get(of);if(!all)heard.set(of,all=new Map());
    if(voice)return other(all,hz,make);
    if(!all.has(hz)){
      const args=make();begin();
      const pcm=!worker?DanceAudio.render(...args):new Promise((yes,no)=>ask({sound:args},false,({pcm})=>{
        try{pcm??=DanceAudio.render(...args);if(all.has(hz))all.set(hz,pcm);yes(pcm)}catch(e){all.delete(hz);no(e)}
      }));
      keepPitch(all,hz);all.set(hz,pcm);
    }
    return all.get(hz);
  }
  // One pitch at a time, in both voices, so that switching between them is quick.
  function keepPitch(all,hz){for(const k of all.keys())if(k!==hz&&k!=='vtl'+hz)all.delete(k)}
  // The VocalTractLab voice. It takes about as long as half the sound lasts, so it has a worker of its own.
  let singer,lost=false,calls=0;const asked=new Map();
  function sing(input){
    if(!singer&&!lost&&typeof Worker!=='undefined'&&/^https?:$/.test(location.protocol))try{
      singer=new Worker('../vtl/worker.js?v=2');
      singer.onmessage=({data:{id,pcm,error}})=>{const job=asked.get(id);if(!job)return;asked.delete(id);if(pcm)job.yes(pcm);else job.no(Error(error))};
      singer.onerror=singer.onmessageerror=()=>{lost=true;singer.terminate();singer=null;for(const job of asked.values())VtlAudio.render(job.input).then(job.yes,job.no);asked.clear()};
    }catch{lost=true}
    if(!singer)return VtlAudio.render(input);
    return new Promise((yes,no)=>{asked.set(++calls,{input,yes,no});singer.postMessage({id:calls,input})});
  }
  function other(all,hz,make){
    const key='vtl'+hz;
    if(!all.has(key)){
      const pcm=sing(make()).then(x=>{if(all.has(key))all.set(key,x);return x},e=>{all.delete(key);throw e});
      keepPitch(all,hz);all.set(key,pcm);
    }
    return all.get(key);
  }
  return {build,ready,render,begin,working:()=>!!worker};
})();

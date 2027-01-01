'use strict';
// PAVANE, DANCE's own voice, on the pages. The model (audio/pavane.js) is fetched, in a worker, only when it first plays.
// Without a worker, as for a page opened from a folder, the page does the work itself.
// Input is that of audio/vtl.js. A high voice, 175 Hz or more on average, gets the high voice.
const PavaneVoice=(()=>{
  const MODEL='PAVANE/0',KEEP=4,here=document.currentScript.src,kept=[],asked=new Map();let worker,calls=0,lost=false,model;
  // Creak is slow in either voice, so it does not count, unless there is nothing else.
  function speaker({hz,creak}){
    if(typeof hz==='number')return hz>=175?'high':'low';
    const all=Array.from(hz),plain=creak?all.filter((_,t)=>!creak[t]):all,x=plain.length?plain:all;return x.reduce((a,b)=>a+b,0)/x.length>=175?'high':'low';
  }
  const list=x=>x&&Float32Array.from(x);
  function plain(x){
    const out={areas:x.areas.map(a=>Float32Array.from(a)),walls:Array.from(x.walls),hz:typeof x.hz==='number'?x.hz:list(x.hz),holds:(x.holds??[]).filter(q=>q.pressure<0)};
    for(const k of ['glottis','port','effort','wall','sides','teeth','creak'])if(x[k])out[k]=list(x[k]);
    const squeeze=x.raw??x.squeeze;if(squeeze)out.squeeze=list(squeeze); // An ejective keeps its change of volume.
    return out;
  }
  function send(x){
    if(!worker&&!lost)try{if(!/^https?:$/.test(location.protocol))throw 0;worker=start()}catch{lost=true}
    if(!worker)return render(x);
    return new Promise((yes,no)=>{asked.set(++calls,{x,yes,no});worker.postMessage({id:calls,input:x,speaker:speaker(x)})});
  }
  // On the page itself, which already has audio/engine.js and engine/airflow.js.
  const load=()=>model??=new Promise((yes,no)=>{
    const s=document.createElement('script');s.src=new URL('pavane.js?v=quick-1',here);s.onload=yes;
    s.onerror=()=>{s.remove();model=undefined;no(Error('This voice could not be loaded'))};document.head.append(s);
  });
  const render=x=>load().then(()=>PavaneModel.render(x,{speaker:speaker(x)}));
  function start(){
    const w=new Worker(new URL('pavane-worker.js?v=quick-1',here));
    w.onmessage=({data:{id,pcm,error}})=>{const job=asked.get(id);if(!job)return;asked.delete(id);if(pcm)job.yes(pcm);else job.no(Error(error))};
    w.onerror=w.onmessageerror=()=>{lost=true;w.terminate();worker=null;for(const job of asked.values())render(job.x).then(job.yes,job.no);asked.clear()};
    return w;
  }
  // The last few sounds are kept, and found again by all that they were made from.
  async function sing(input){
    const x=plain(input),key=JSON.stringify(x,(k,v)=>ArrayBuffer.isView(v)?Array.from(v):v),i=kept.findIndex(k=>k.key===key);
    if(i>=0){const [k]=kept.splice(i,1);kept.push(k);return k.pcm}
    const entry={key,pcm:send(x)};kept.push(entry);if(kept.length>KEEP)kept.shift();
    entry.pcm.catch(()=>{const i=kept.indexOf(entry);if(i>=0)kept.splice(i,1)});
    return entry.pcm;
  }
  return {MODEL,sing};
})();

'use strict';
// The VocalTractLab voice: DANCE's areas through the acoustic core of VocalTractLab (vtl/core.js).
// How DANCE's numbers become its settings, and what is ours: docs/vocaltractlab.md
const VtlAudio=(()=>{
  const node=typeof module!=='undefined';
  const F=node?require('../engine/airflow.js'):DanceAirflow,B=F.BASE;
  const MODEL='VTL-2.4.2/1',RATE=44100,DX=350/88.2,CGS=980.665;
  const THROAT=16,MOUTH=24,SECTIONS=THROAT+MOUTH,VELUM=17; // Their nose joins after section 16, ours after 17.
  const CLOSED=Math.PI*.5**2/4+1e-9; // The smallest area that the other engine gets, in square mm. Here it is a closed tract.
  const TONGUE=1,LIP=3,OTHER=4,LARYNX=20,LIPS=160; // Who narrows the tract, and where along the wall (mm) that changes.
  const LEAD=60; // Time for pressure to build before the sound starts, in ms.
  const GAIN=1.7;  // One level for every sound, so that a held vowel is about as loud as in the other voice.
  const LOOSE=.02; // How much farther apart the ends lie in full breathy voice, in cm (ours).
  const TIGHT=-.03; // The ends of the folds in full creak, in cm: where they lie when the glottis is shut. See docs/creak.md.
  const ease=(t,a,b)=>{const u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u)};
  // Which of our sections make up each of theirs. Neighbours that stay wide throughout are joined, so that no narrowing is
  // blurred. A short tract has wide sections cut in two instead.
  function grid(areas,part){
    const n=areas[0].length,least=Float64Array.from({length:n},(_,i)=>{let m=Infinity;for(const a of areas)if(a[i]<m)m=a[i];return m});
    function fit(from,to,want){
      const cells=[];for(let i=from;i<to;i++)cells.push({from:i,to:i+1,length:DX});
      while(cells.length>want){
        let best=-1,most=-1;
        for(let i=0;i+1<cells.length;i++){
          const a=cells[i],b=cells[i+1];if(a.to-a.from>1||b.to-b.from>1)continue;
          const x=Math.min(least[a.from],least[b.from])*(part[a.from]===part[b.from]?1:1e-3);
          if(x>most){most=x;best=i}
        }
        cells.splice(best,2,{from:cells[best].from,to:cells[best+1].to,length:2*DX});
      }
      while(cells.length<want){
        let best=0;cells.forEach((c,i)=>{if(least[c.from]*c.length>least[cells[best].from]*cells[best].length)best=i});
        const c={...cells[best],length:cells[best].length/2};cells.splice(best,1,c,{...c});
      }
      return cells;
    }
    return [...fit(0,VELUM,THROAT),...fit(VELUM,n,MOUTH)];
  }
  // `areas` in square mm, one list per ms. `walls` is where each section lies along the wall. All else is optional, per ms:
  // glottis (square cm), port (square mm), squeeze (ml/s), effort (0 to 1), wall (ml/cm H2O), sides (-1 to 1),
  // teeth (what a jet strikes, in mm along the wall), creak (0 to 1, or breathy down to -1), and `holds`, places where the air is kept at a pressure {from, to, first, last, pressure}.
  function pack({areas,walls,hz,glottis,port,squeeze,effort,wall,sides,teeth,creak,holds=[]}){
    const count=areas.length,n=areas[0]?.length;
    if(count<2||count>6001||!(n>=36&&n<=52)||walls.length!==n)throw RangeError('Invalid tract');
    if(areas.some(a=>a.length!==n||Array.from(a).some(v=>!(v>=0&&v<=2000))))throw RangeError('Invalid area');
    for(const x of [glottis,port,squeeze,effort,wall,sides,teeth,creak])if(x&&(x.length!==count||!Array.from(x).every(Number.isFinite)))throw RangeError('Invalid level');
    const pitch=typeof hz==='number'?()=>hz:t=>hz[t];
    for(let t=0;t<count;t++)if(!(pitch(t)>=40&&pitch(t)<=600))throw RangeError('Invalid source');
    const part=walls.map(s=>s<LARYNX?OTHER:s<LIPS?TONGUE:LIP),cells=grid(areas,part),stride=SECTIONS+11,data=new Float64Array(count*stride);
    for(let t=0;t<count;t++){
      const o=t*stride,f=pitch(t),a=areas[t];
      for(let k=0;k<SECTIONS;k++){
        const {from,to}=cells[k];
        let x=0;for(let i=from;i<to;i++)x+=a[i]<=CLOSED?Infinity:1/a[i]; // The narrower of two decides, as it does for flow.
        data[o+k]=(to-from)/x/100;
      }
      // An opening of the glottis moves the folds apart, over the length they have at this pitch.
      const open=glottis?glottis[t]:B.modal,apart=(open-B.modal)/(1.6*Math.sqrt(f/120)),shut=ease(open,.25*B.modal,.5*B.modal);
      const lung=B.lung*(effort?effort[t]:1),strike=place(walls,teeth?teeth[t]:163);
      const c=creak?creak[t]:0,ends=(x=>c>0?x+c*Math.min(0,TIGHT-x):x-c*LOOSE)(shut?.01+apart:-.03);
      data.set([f,lung*CGS,ends,ends,0,shut*(1-ease(open,1.5*B.modal,B.limit))*ease(lung,.75*B.threshold,1.25*B.threshold),
        port?port[t]/100:0,sides?sides[t]:0,squeeze?squeeze[t]:0,wall?(B.wall+B.air)/(wall[t]+B.air):1,strike],o+SECTIONS);
    }
    const cell=i=>cells.findIndex(c=>i>=c.from&&i<c.to);

    return {count,stride,data,length:Float64Array.from(cells,c=>c.length/10),part:Int32Array.from(cells,c=>part[c.from]),holds:holds.map(q=>({...q,first:cell(q.first),last:cell(q.last)})),cells,samples:Math.round((count-1)*RATE/1000)};
  }
  // Distance along the tube, in cm, of a place on the wall.
  function place(walls,s){
    let i=walls.findIndex(w=>w>=s);if(i<0)i=walls.length-1;if(i===0)return .5*DX/10;
    const u=Math.min(1,(s-walls[i-1])/(walls[i]-walls[i-1]));
    return (i-.5+u)*DX/10;
  }
  // The core is fetched only when someone chooses this voice.
  let core;const here=node?null:typeof document==='undefined'?self.location.href:document.currentScript.src;
  async function fetchCore(){
    if(node)return require('../vtl/core.js');
    if(typeof VtlCore==='undefined'){
      const url=new URL('../vtl/core.js?v=auto',here).href;
      if(typeof document==='undefined')importScripts(url);
      else await new Promise((yes,no)=>{const s=document.createElement('script');s.src=url;s.onload=yes;s.onerror=()=>{s.remove();no(Error('This voice could not be loaded'))};document.head.append(s)});
    }
    return VtlCore;
  }
  const load=()=>core??=fetchCore().then(make=>make()).catch(e=>{core=undefined;throw e});
  async function render(input){
    const x=input.data?input:pack(input),m=await load();
    const at=[],put=(a,heap,size)=>{const p=m._malloc(a.length*size);at.push(p);m[heap].set(a,p/size);return p};
    try{
      const data=put(x.data,'HEAPF64',8),length=put(x.length,'HEAPF64',8),part=put(x.part,'HEAP32',4);
      const holds=put(Float64Array.from(x.holds.flatMap(q=>[q.from,q.to,q.first,q.last,q.pressure*CGS])),'HEAPF64',8);
      const out=m._malloc(4*x.samples),pressure=m._malloc(4*x.count);at.push(out,pressure);
      if(m._vtl_stride()!==x.stride)throw Error('vtl/core.js does not match audio/vtl.js');
      if(m._vtl_render(x.count,data,length,part,x.holds.length,holds,LEAD,x.samples,out,pressure))throw Error('Nonfinite acoustic output');
      const pcm=m.HEAPF32.slice(out/4,out/4+x.samples),last=x.samples-1;
      for(let k=0;k<=last;k++)pcm[k]=.8*Math.tanh(GAIN*pcm[k])*Math.sin(Math.min(1,k/441,(last-k)/441)*Math.PI/2)**2;
      render.pressure=m.HEAPF32.slice(pressure/4,pressure/4+x.count-1).map(p=>p/CGS); // For the tests, in cm H2O.
      return pcm;
    }finally{at.forEach(p=>m._free(p))}
  }
  // The same away from the page, where there is a worker. It takes about as long as half the sound lasts, so the last few sounds are kept.
  // A sound is found again by all that it was made from, so a changed page cannot get an old one.
  const KEEP=4,kept=[],asked=new Map();let worker,lost=false,calls=0;
  const same=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);
  function sing(input){
    const x=pack(input),key=JSON.stringify([x.holds,...x.length,...x.part]);
    const i=kept.findIndex(k=>k.key===key&&same(k.x.data,x.data));
    if(i>=0){const [k]=kept.splice(i,1);kept.push(k);return k.pcm}
    const entry={key,x,pcm:send(x)};kept.push(entry);if(kept.length>KEEP)kept.shift();
    entry.pcm.catch(()=>{const i=kept.indexOf(entry);if(i>=0)kept.splice(i,1)});
    return entry.pcm;
  }
  function send(x){
    if(!worker&&!lost&&typeof Worker!=='undefined'&&typeof location!=='undefined'&&/^https?:$/.test(location.protocol))try{
      worker=new Worker(new URL('../vtl/worker.js?v=auto',here));
      worker.onmessage=({data:{id,pcm,error}})=>{const job=asked.get(id);if(!job)return;asked.delete(id);if(pcm)job.yes(pcm);else job.no(Error(error))};
      worker.onerror=worker.onmessageerror=()=>{lost=true;worker.terminate();worker=null;for(const job of asked.values())render(job.x).then(job.yes,job.no);asked.clear()};
    }catch{lost=true}
    if(!worker)return render(x);
    return new Promise((yes,no)=>{asked.set(++calls,{x,yes,no});worker.postMessage({id:calls,input:x})});
  }
  return {MODEL,render,sing,pack,load,LEAD};
})();
if(typeof module!=='undefined')module.exports=VtlAudio;

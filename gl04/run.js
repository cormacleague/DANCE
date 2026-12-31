'use strict';
// A finished run of the vocal tract page: how it is made, and how it travels from the worker (gl04/worker.js) to the page.
// The page reads every run through `open`, whichever side made it. See docs/performance.md.
const TractRun=(()=>{
  const node=typeof module!=='undefined';
  const G=node?require('./geometry.js'):Geometry,L=node?require('./link.js'):TractLink;
  // Run a source and check it. Throws before anything changes.
  function build(source,every=1){
    const run=L.run(source,{every});
    let peak=-Infinity;
    for(const f of run.frames){
      for(const a of f.areas)if(a>2000)throw RangeError('The tract opens too wide');
      for(const r of f.rows)if(r.area>peak)peak=r.area;
    }
    const thin=run.frames.filter((f,i)=>i*every%5===0);
    return {...run,source,...(every===1&&{air:L.breathe(run)}),rest:G.measure(run.rest,run.sections),last:run.rows.length-1,
      ticks:thin.map((f,i)=>({t:5*i,gaps:f.minima.map(m=>m.gap),f:f.rows.some(r=>r.raw<.5)?null:G.resonances(f.areas,2)})),peak};
  }
  // Numbers go into a few flat arrays that can be handed over without copying. Objects are made again only for the frames in use.
  const cells=['s','wall','x','y','lx','ly','mx','my','raw','gap','area'],C=cells.length+1; // The last is the area that is heard.
  const shape=['jaw','lip','upper','tip','up','forward','root','body','place','front','blade','extension','side'],P=shape.length;
  const slit=['at','width','by','where','on','teeth','exact'],regions=['Larynx','Pharynx','Body','Tip','Lips'],M=6; // Length, tube, and where the five narrowest places are.
  function pack(run){
    const {frames,postures,rows,sections:n}=run,count=frames.length,m=run.score.articulators.length;
    const cell=new Float64Array(count*n*C),kind=new Uint8Array(count*n),mark=new Float64Array(count*(M+1)),pose=new Float64Array(count*P),q=new Float64Array(rows.length*m);
    const slits=[],from=new Uint32Array(count+1);
    let tight=0;
    frames.forEach((f,t)=>{
      f.rows.forEach((r,i)=>{const o=(t*n+i)*C;for(let k=0;k<C-1;k++)cell[o+k]=r[cells[k]];cell[o+C-1]=f.areas[i];kind[t*n+i]=regions.indexOf(r.region)});
      mark.set([f.length,f.tube,...f.minima.map(r=>r.i),f.tightest.i],t*(M+1));
      const p=postures[t];for(let k=0;k<P;k++)pose[t*P+k]=p[shape[k]]??NaN;
      for(const c of p.slits??[])slits.push(...slit.map(k=>k in c?+c[k]:NaN));
      from[t+1]=slits.length;
      if(f.tightest.raw<frames[tight].tightest.raw)tight=t;
    });
    rows.forEach((r,t)=>q.set(r.q,t*m));
    const {air}=run,flat=o=>Object.fromEntries(Object.entries(o).map(([k,x])=>[k,Array.isArray(x)&&typeof x[0]!=='object'?Float64Array.from(x):x]));
    return {score:run.score,every:run.every,sections:n,gap:run.gap,rest:run.rest,last:run.last,peak:run.peak,ticks:run.ticks,tight,count,
      cell,kind,mark,pose,slits:Float64Array.from(slits),from,q,tune:run.air?tuneOf(run):null,
      ...(air&&{air:{can:air.can,mouth:Float64Array.from(air.mouth),flow:flat(air.flow),drive:flat(air.drive),spans:air.spans,...(air.clicks&&{clicks:air.clicks})}})};
  }
  const tuneOf=run=>{const t=L.melody(run);return t&&Float64Array.from(t)};
  // The buffers of a packed run, to transfer.
  const buffers=x=>[...new Set([x.cell,x.kind,x.mark,x.pose,x.slits,x.from,x.q,x.tune,x.air?.mouth,...Object.values(x.air?.flow??{}),...Object.values(x.air?.drive??{})].filter(ArrayBuffer.isView).map(a=>a.buffer))];
  function open(x,source){
    const {cell,kind,mark,pose,q,sections:n}=x,m=x.score.articulators.length,at=t=>Math.min(x.count-1,Math.round(t/x.every));
    function frame(i){
      const rows=[],areas=[];
      for(let k=0;k<n;k++){
        const o=(i*n+k)*C,r={i:k};
        for(let c=0;c<C-1;c++)r[cells[c]]=cell[o+c];
        r.region=regions[kind[i*n+k]];rows.push(r);areas.push(cell[o+C-1]);
      }
      const [length,tube,...low]=mark.subarray(i*(M+1),(i+1)*(M+1));
      return {rows,minima:low.slice(0,4).map(k=>rows[k]),tightest:rows[low[4]],length,tube,areas};
    }
    function posture(i){
      const p={};for(let k=0;k<P;k++){const v=pose[i*P+k];if(!Number.isNaN(v))p[shape[k]]=v}
      const {from,slits}=x;
      if(from[i+1]>from[i]){
        p.slits=[];
        for(let o=from[i];o<from[i+1];o+=slit.length){const c={};slit.forEach((k,j)=>{const v=slits[o+j];if(!Number.isNaN(v))c[k]=j>4?!!v:v});p.slits.push(c)}
      }
      return p;
    }
    return {score:x.score,every:x.every,sections:n,gap:x.gap,rest:x.rest,last:x.last,peak:x.peak,ticks:x.ticks,air:x.air,tune:x.tune,tight:x.tight,source,
      frame:t=>frame(at(t)),posture:t=>posture(at(t)),q:t=>q.subarray(t*m,(t+1)*m),
      // One array of areas per frame, for sound.
      areas:()=>Array.from({length:x.count},(_,i)=>Float64Array.from({length:n},(_,k)=>cell[(i*n+k)*C+C-1])),
      frames:()=>Array.from({length:x.count},(_,i)=>frame(i)),postures:()=>Array.from({length:x.count},(_,i)=>posture(i))};
  }
  return {build,pack,buffers,open};
})();
if(typeof module!=='undefined')module.exports=TractRun;

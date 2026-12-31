'use strict';
// Scientific regression check. Every number of every reference run must stay bit for bit the same.
//   node perf/reference.cjs                 check against perf/reference.json
//   node perf/reference.cjs --write         record a new reference (say why in the commit)
//   node perf/reference.cjs --against DIR   run DIR, another checkout, beside this one and report the largest difference
const fs=require('node:fs'),path=require('node:path'),P=require('./pipeline.cjs');
P.roomy();
const file=path.join(__dirname,'reference.json'),args=process.argv.slice(2),at=args.indexOf('--against');
// One flat table per case. Previews and other pitches are checked where they can differ, not everywhere.
function* results(m,name){
  const src=P.source(m,name),full=m.build(src);
  yield ['full',P.numbers(full)];
  yield ['preview',P.numbers(m.build(src,5))];
  const tune=m.L.melody(full);if(tune)yield ['melody',{st:Float64Array.from(tune)}];
  for(const hz of name==='pie'||name==='computer'?[100,135,200]:[135]){
    const pcm=P.render(m,full,hz);yield ['pcm'+hz,{pcm}];
    if(hz===135)yield ['wav',{bytes:new Uint8Array(m.A.wav(pcm))}];
  }
}
function* held(m){ // The held postures of the page, with their resonances and sound.
  for(const [name,p] of Object.entries(m.G.presets)){
    const s=m.G.shape(p);
    yield [name,{areas:Float64Array.from(s.areas),rows:Float64Array.from(s.rows.flatMap(r=>[r.wall,r.x,r.y,r.lx,r.ly,r.raw,r.area])),
      hz:Float64Array.from(m.G.resonances(s.areas)),peaks:Float64Array.from(m.A.resonances(s.areas)),pcm:m.A.render(Array(901).fill(s.areas),135)}];
  }
}
const cases=m=>[['held',()=>held(m)],...P.all.map(n=>[n,()=>results(m,n)])];
// Hashes catch any change. The samples show its size when the full arrays of the old version are not at hand.
const brief=a=>{const n=Math.min(12,a.length);return {n:a.length,hash:P.hash(a),some:Array.from({length:n},(_,i)=>{const x=a[Math.floor(i*(a.length-1)/Math.max(1,n-1))];return Number.isNaN(x)?null:x})}};
const mine=P.load();
if(at>=0){
  const other=P.load(path.resolve(args[at+1])),theirs=new Map(cases(other));let worst=0,changed=0;
  for(const [name,run] of cases(mine)){
    const old=[...theirs.get(name)()];let k=0;
    for(const [part,now] of run()){
      const [was,before]=old[k++];if(was!==part)throw Error(name+': parts differ');
      for(const key of new Set([...Object.keys(now),...Object.keys(before)])){
        const a=before[key],b=now[key];
        if(!a||!b||a.length!==b.length){console.log(`CHANGED ${name}/${part}/${key}: size ${a?.length} -> ${b?.length}`);changed++;worst=Infinity;continue}
        if(P.hash(a)===P.hash(b))continue;
        let most=0,scale=0,count=0;
        for(let i=0;i<a.length;i++){const d=Number.isNaN(a[i])&&Number.isNaN(b[i])?0:Math.abs(a[i]-b[i]);if(!(d<=most))most=d;if(d!==0)count++;scale=Math.max(scale,Math.abs(a[i])||0)}
        console.log(`CHANGED ${name}/${part}/${key}: ${count} of ${a.length} values, largest difference ${most} (largest value ${scale})`);
        changed++;worst=Math.max(worst,Number.isNaN(most)?Infinity:most/(scale||1));
      }
    }
  }
  console.log(changed?`${changed} arrays differ, by up to ${worst} of their own scale`:'IDENTICAL: every number matches');
  process.exitCode=changed?1:0;
}else{
  const out={};
  for(const [name,run] of cases(mine))for(const [part,arrays] of run())for(const [key,a] of Object.entries(arrays))if(a.length)out[name+'/'+part+'/'+key]=brief(a);
  if(args.includes('--write')){
    fs.writeFileSync(file,JSON.stringify({node:process.version,v8:process.versions.v8,platform:process.platform+'-'+process.arch,arrays:out},(k,v)=>v,0).replace(/("[^"]+\/[^"]+":\{)/g,'\n$1')+'\n');
    console.log('Wrote '+Object.keys(out).length+' arrays');
  }else{
    const saved=JSON.parse(fs.readFileSync(file,'utf8')),bad=[];
    for(const key of new Set([...Object.keys(saved.arrays),...Object.keys(out)])){
      const a=saved.arrays[key],b=out[key];
      if(a?.hash===b?.hash)continue;
      bad.push(key+': '+(!a?'new':!b?'missing':a.n!==b.n?`size ${a.n} -> ${b.n}`:'sampled difference up to '+Math.max(...a.some.map((x,i)=>Math.abs((x??0)-(b.some[i]??0))))));
    }
    console.log(bad.length?bad.join('\n')+`\nFAIL ${bad.length} of ${Object.keys(out).length} arrays changed (reference made with Node ${saved.node}, ${saved.platform}; this is ${process.version}, ${process.platform}-${process.arch})`:
      `PASS all ${Object.keys(out).length} arrays are bit for bit the same`);
    process.exitCode=bad.length?1:0;
  }
}

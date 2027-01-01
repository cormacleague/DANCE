'use strict';
// Tongue Twister Bench, rendered with PAVANE. Follows render-brief.md.
// node experiments/pavane-listening/render.cjs OUT [--speaker high] [--seed 11] [--only A1,C1]
// OUT gets reel.wav, cues.md, clips/, trials/ (shuffled and without names), key.json (private) and manifest.json. Nothing there belongs in the repository.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),crypto=require('node:crypto'),{execFileSync}=require('node:child_process');
const {Worker,isMainThread,parentPort,workerData}=require('node:worker_threads');
const X=require('./prepare.cjs'),M=require('./measure.cjs'),C=require(X.top+'/audio/pavane.js'),R=require(X.top+'/gl04/run.js'),T=require(X.top+'/gl04/voice.js');
const HZ=44100,BETWEEN=350,GROUPS=700,PEAK=10**(-3/20),AGAIN=[1,2,3],DRILLS=/^(name|vowel|nasal|implosive|stop|click|frication|Spanish|Japanese|Danish)$/;
function wav(file,x){
  const b=Buffer.alloc(44+2*x.length);b.write('RIFF');b.writeUInt32LE(36+2*x.length,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(HZ,24);b.writeUInt32LE(2*HZ,28);b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(2*x.length,40);
  for(let i=0;i<x.length;i++){if(Math.abs(x[i])>1)throw RangeError('Clipped');b.writeInt16LE(Math.round(x[i]*32767),44+2*i)}
  fs.writeFileSync(file,b);return crypto.createHash('sha256').update(b).digest('hex');
}
const join=list=>{const out=new Float32Array(list.reduce((s,x)=>s+x.length,0));let at=0;for(const x of list){out.set(x,at);at+=x.length}return out};
const peak=x=>x.reduce((m,v)=>Math.max(m,Math.abs(v)),0);
// The moving tract path of tests/pavane.cjs.
function sound(o,speaker,seed){
  const run=R.open(R.pack({...o.run,air:o.air,last:o.run.rows.length-1,source:{},rest:null,ticks:[],peak:0}),{}),hz=C.SPEAKERS[speaker].hz;
  const x=C.render(C.moving(run,Array.from(o.tune,s=>hz*2**(s/12)),T),{speaker,seed});return {x,trace:C.render.trace,hz};
}
if(!isMainThread){
  const {speaker,seed}=workerData;
  parentPort.on('message',row=>{
    try{
      const p=X.prepare(row),made=p.parts.map(o=>{const {x,trace,hz}=sound(o,speaker,seed);if(!x.every(Number.isFinite))throw Error('Not finite');if(peak(x)<.01)throw Error('Silent');
        const again=/^(stop|frication)$/.test(row.group)?AGAIN.map(s=>sound(o,speaker,seed+s).x):[];return {x,m:{...M.measure(row,o,x,trace,hz,speaker,again),said:o.ipa,length_ms:Math.round(x.length/44.1)}}});
      const gap=new Float32Array(Math.round(X.PAUSE*HZ/1000)),pcm=join(made.flatMap((a,i)=>i?[gap,a.x]:[a.x]));let at=0;
      const parts=made.map(a=>{const start_ms=at;at+=a.m.length_ms+X.PAUSE;return {start_ms,...a.m}});
      parentPort.postMessage({id:row.id,status:p.kind,input:p.input,connected:!!p.connected,parts,pcm},[pcm.buffer]);
    }catch(e){parentPort.postMessage({id:row.id,status:'failed',reason:e.message})}
  });
}else main();
async function main(){
  const args=process.argv.slice(2),opt=(n,d)=>{const i=args.indexOf('--'+n);return i<0?d:args[i+1]},out=args[0],speaker=opt('speaker','high'),seed=+opt('seed','11'),only=opt('only','')?.split(',').filter(Boolean);
  if(!out||out.startsWith('--')){console.error('Say where the files should go.');process.exit(2)}
  if(!C.SPEAKERS[speaker])throw RangeError('Unknown speaker');
  for(const d of ['clips','trials'])fs.mkdirSync(path.join(out,d),{recursive:true});
  const rows=X.rows().filter(r=>!only.length||only.includes(r.id)),done={},queue=[...rows];
  await Promise.all(Array.from({length:Math.max(1,Math.min(4,os.cpus().length-1))},()=>new Promise((end,bad)=>{
    const w=new Worker(__filename,{workerData:{speaker,seed}}),next=()=>{const r=queue.shift();if(r)w.postMessage(r);else{w.terminate();end()}};
    w.on('message',m=>{done[m.id]=m;next()});w.on('error',bad);next()})));
  // Raw clips, all at the level the model gave them.
  for(const r of rows){const d=done[r.id];if(d.pcm){d.sha256=wav(path.join(out,'clips',r.id+'.wav'),d.pcm);d.peak=M.round(peak(d.pcm),3);d.duration_ms=Math.round(d.pcm.length/44.1)}}
  // The reel. Silence at both ends of a clip is cut, so that the pauses are what is heard.
  const cues=rows.filter(r=>r.reel!=='-').sort((a,b)=>a.reel-b.reel),list=[],sheet=[];let at=0,group=null;
  for(const r of cues){const d=done[r.id];if(!d.pcm){sheet.push({...r,missing:d.reason});continue}
    const quiet=10**(-60/20)*peak(d.pcm);let a=d.pcm.findIndex(v=>Math.abs(v)>quiet),b=d.pcm.findLastIndex(v=>Math.abs(v)>quiet);a=Math.max(0,a-220);b=Math.min(d.pcm.length,b+220);
    const rest=group===null?200:group===r.group?BETWEEN:GROUPS;group=r.group;list.push(new Float32Array(Math.round(rest*44.1)));at+=list.at(-1).length;
    sheet.push({...r,from:at/HZ,to:(at+b-a)/HZ,cut_ms:a/44.1});list.push(d.pcm.slice(a,b));at+=b-a}
  const missing=cues.filter(r=>!done[r.id].pcm),reel=join([...list,new Float32Array(Math.round(300*44.1))]),gain=reel.length?PEAK/peak(reel):1;
  const name=missing.length||cues.length<37?'reel-partial.wav':'reel.wav',hash=list.length?wav(path.join(out,name),reel.map(v=>v*gain)):null;
  const time=s=>Math.floor(s/60)+':'+(s%60).toFixed(1).padStart(4,'0');
  fs.writeFileSync(path.join(out,'cues.md'),`# Tongue Twister Bench, by Cormac League\n\nPAVANE, ${speaker} voice. ${time(reel.length/HZ)} long${missing.length?', **partial**':''}. Listen once before you read on.\n\n| Cue | At | Said | IPA | Listen for |\n| --- | --- | --- | --- | --- |\n`+
    sheet.map(r=>`| ${r.reel} ${r.id} | ${r.missing?'missing: '+r.missing:time(r.from)} | ${r.prompt}${done[r.id].status==='word sequence'?' (separate words)':''} | ${r.ipa_words} | ${r.listen_for} |`).join('\n')+'\n');
  // Trials: each item of a family three times, in random order, without its name. The seed stays in the key.
  const draw=crypto.randomInt(2**31),key=[];let z=draw;const random=()=>{z=(Math.imul(z,1664525)+1013904223)>>>0;return z/2**32};
  for(const g of [...new Set(rows.map(r=>r.group))].filter(g=>DRILLS.test(g))){
    const own=rows.filter(r=>r.group===g&&done[r.id].pcm),deck=[];
    for(let k=0;k<3;k++){const s=[...own];for(let i=s.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[s[i],s[j]]=[s[j],s[i]]}deck.push(...s)}
    deck.forEach((r,i)=>{const file=g.toLowerCase()+'-'+String(i+1).padStart(2,'0')+'.wav';wav(path.join(out,'trials',file),done[r.id].pcm);key.push({file,id:r.id,ipa:r.ipa_words})});
  }
  fs.writeFileSync(path.join(out,'key.json'),JSON.stringify({seed:draw,key},null,1));
  const git=(...a)=>{try{return execFileSync('git',a,{cwd:X.top,encoding:'utf8'}).trim()}catch{return null}};
  const manifest={title:'Tongue Twister Bench, by Cormac League',bench:'0.1',source_sha:git('rev-parse','HEAD'),changed_files:git('status','--porcelain')?.split('\n').filter(Boolean)??[],engine_sha256:crypto.createHash('sha256').update(['audio/pavane.js','audio/engine.js','audio/flow.js','gl04/voice.js','gl04/link.js','text/plan.js','text/phrase.js'].map(f=>fs.readFileSync(path.join(X.top,f))).reduce((a,b)=>Buffer.concat([a,b]))).digest('hex'),
    node:process.version,models:X.versions,voice:'PAVANE',pavane:C.MODEL??null,speaker,hz:C.SPEAKERS[speaker].hz,seed,rate:HZ,added:{long_i_ms:X.HOLD,between_words_ms:X.PAUSE},reel:{file:name,sha256:hash,seconds:M.round(reel.length/HZ,1),gain_db:M.round(20*Math.log10(gain),2),partial:!!missing.length},
    rows:rows.map(r=>{const {pcm,...d}=done[r.id],c=sheet.find(s=>s.id===r.id);return {...d,ipa:r.ipa_words,...(c?.from!==undefined&&{reel_from_s:M.round(c.from,3),reel_to_s:M.round(c.to,3),reel_cut_ms:M.round(c.cut_ms)})}})};
  fs.writeFileSync(path.join(out,'manifest.json'),JSON.stringify(manifest,null,1));
  const count=s=>manifest.rows.filter(r=>r.status===s).length;
  console.log(`${rows.length} rows: ${count('rendered')} rendered, ${count('word sequence')} as separate words, ${count('failed')} failed. ${name}, ${manifest.reel.seconds} s, gain ${manifest.reel.gain_db} dB.`);
  for(const r of manifest.rows)if(r.status==='failed')console.log('failed',r.id,r.reason);
}

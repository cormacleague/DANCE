// Pink Trombone with its own tract, moved by a script of touches. See method.md.
// npm pack pink-trombone-mod@0.1.0, unpack it, then:
// node experiments/pavane-listening/compare/trombone.mjs PACKAGE fit     finds the tongue positions of the vowels
// node experiments/pavane-listening/compare/trombone.mjs PACKAGE OUT     writes movements.json here, and the sounds into OUT
// The package is used as it is. Everything that moves goes through the same code as a finger on its picture (TractUi).
import fs from 'node:fs';import path from 'node:path';import {registerHooks,createRequire} from 'node:module';import {pathToFileURL,fileURLToPath} from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url)),require=createRequire(import.meta.url),from=path.resolve(process.argv[2]),RATE=44100,BLOCK=512;
// The package leaves out the endings of its own files.
registerHooks({resolve:(s,c,next)=>next(s.startsWith('./')&&!path.extname(s)&&c.parentURL?.startsWith(pathToFileURL(from).href)?s+'.js':s,c),
  load:(u,c,next)=>next(u,u.startsWith(pathToFileURL(from).href)?{...c,format:'module'}:c)});
const load=f=>import(pathToFileURL(path.join(from,f+'.js')).href);
const {Synthesizer}=await load('Synthesizer'),{TractUi}=await load('TractUi'),{setSeed}=await load('NoiseGenerator');
// The same chance every time.
let seed=11;const reset=()=>{seed=11;setSeed(11)};Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2**32};
const TRIAL=['M1','S1','E1','A2','P1'];
// It cannot make the clicks, ejectives, and implosives of these, so each is the closest that it can do.
const CLOSEST=['B2','E3','C1','C2','C3','P2','P3','T3'];
// Where a finger goes for each consonant: [place along the tract, 0 throat to 44 lips; distance from the palate]. Below 0 shuts the mouth. Below -1.65 it only opens the nose. Ours.
const TOUCH={m:[41,-.28],n:[36,-.28],t:[36,-.28],s:[36,.51],k:[24,-.28],v:[41,.51],l:[36,.9]},NOSE=[40,-1.8];
// What takes the place of a sound that it cannot make: the same place, without the pressure. A click is two closures at once, and the front one opens first.
const INSTEAD=s=>/[ǀǃǁ]/.test(s)?'click':{ɓ:'m',b:'m',ɗ:'t',d:'t',ɠ:'k',ɡ:'k',ŋ:'k','ð̞':'l'}[s=s.replace(/^[ᵐⁿᵑ]/,'').replace(/[ʰʼʱ]$/,'')]??s;
const VOWELS=JSON.parse(fs.readFileSync(path.join(here,'vowels.json'),'utf8'));
const TENSE=.6,OPEN=15,SHUT=30; // Its usual voice, and the speed of its tract in its own units per second (TractShaper.js).
const finger=(ui,id,[index,diameter],time)=>{const {angle,r}=ui.getPolar(index,diameter);return {id,x:340-r*Math.cos(angle),y:449-r*Math.sin(angle),index,diameter,startTime:time,alive:true}};
function voice(hz){const s=new Synthesizer(RATE),g=s.glottis;g.alwaysVoice=false;g.autoWobble=false;g.targetTenseness=TENSE;g.targetFrequency=hz;return {s,ui:new TractUi(s.tract,s.tractShaper)}}
// Resonances of its tract, held still with the glottis closed.
function resonances(touches){
  const {s,ui}=voice(135),{tract,tractShaper}=s;ui.handleTouches(touches.map((t,i)=>finger(ui,i,t,0)),0);
  for(let i=0;i<200;i++){tractShaper.adjustTractShape(.012);tract.calculateNewBlockParameters()}
  tract.transients=[];tract.turbulencePoints=[];const N=4096,x=new Float64Array(N);for(let i=0;i<N;i++)x[i]=tract.step(i?0:1,1);
  const at=f=>{let a=0,b=0;for(let i=0;i<N;i++){const p=2*Math.PI*f*i/(2*RATE);a+=x[i]*Math.cos(p);b+=x[i]*Math.sin(p)}return Math.hypot(a,b)},out=[];
  for(let f=150,a=0,b=at(150);f<3600&&out.length<3;f+=15){const c=at(f+15);if(b>a&&b>c)out.push(f);a=b;b=c}return out;
}
function fit(){
  const W=require('../../../text/plan.js'),G=require('../../../gl04/geometry.js'),out={};
  const grid=[];for(let i=12;i<=29;i++)for(const d of [2.05,2.3,2.6,2.9,3.2,3.5])for(const lip of [null,.7,1,1.3])grid.push([[i,d],lip]);
  const made=grid.map(([t,lip])=>({tongue:t,lip,f:resonances([t,...(lip?[[41,lip]]:[])])}));
  for(const [v,lang,round] of [['a','es'],['i','es'],['e','es'],['ɪ','en'],['ə','en'],['ɔ','en',1],['u','es',1],['ɛ','en']]){
    const want=G.resonances(G.shape(W.vowelFor(v,lang,true,false).posture).areas,2),far=m=>Math.hypot(...want.map((f,i)=>Math.log2(m.f[i]/f)));
    const best=made.filter(m=>!!m.lip===!!round).reduce((a,b)=>far(b)<far(a)?b:a);
    out[v]={tongue:best.tongue,...(best.lip&&{lips:best.lip}),hz:best.f,wanted_hz:want.map(Math.round)};console.log(v,JSON.stringify(out[v]));
  }
  fs.writeFileSync(path.join(here,'vowels.json'),'{\n'+Object.entries(out).map(([k,v])=>' '+JSON.stringify(k)+': '+JSON.stringify(v)).join(',\n')+'\n}\n');
}
// From the timing sheet to a list of touches: who touches where, from when to when (ms).
function movements(part){
  const list=[],v=part.sounds.filter(s=>['vowel','glide'].includes(s.role)||s.sound==='j'),c=part.sounds.filter(s=>!v.includes(s));
  v.forEach((s,i)=>{const {tongue,lips}=VOWELS[{j:'i','m̩':'ə'}[s.sound]??s.sound],a=i?s.from:0,b=i+1<v.length?v[i+1].from:part.length_ms;list.push({for:s.sound,tongue,from:a,to:b});if(lips)list.push({for:s.sound,touch:[41,lips],from:a,to:b})});
  // The stretch of a track that holds the narrowest moment of the sound. Where DANCE's own mouth does not quite shut, 20 ms around that moment.
  const near=(track,s)=>track.find(([a,b])=>s.tightest>=a-15&&s.tightest<=b+15)??[s.tightest-10,s.tightest+10];
  for(const s of c){const as=INSTEAD(s.sound),touch=TOUCH[as];
    if(as==='click'){const [a,b]=near(part.shut,s),pop=part.clicks.find(t=>t>a-60&&t<b+60);if(pop==null)throw Error('No click for '+s.sound);
      const from=Math.round(a-1000*1.5/SHUT);list.push({for:s.sound,touch:TOUCH.k,from,to:Math.max(b,pop+15)},{for:s.sound,touch:TOUCH.t,from,to:pop});continue}
    if(!touch)throw Error('No touch for '+s.sound);
    // It starts early by the time that the tract needs to shut. The hiss of Pink Trombone takes 100 ms to come and to go, so both are centered on the sheet.
    if(as==='l'){list.push({for:s.sound,touch,from:s.from,to:s.from+s.ms-50});continue}
    if(as==='s'||as==='v'){const [a,b]=near(part.hiss,s);list.push({for:s.sound,touch,from:a-50,to:b-50})}
    else{const [a,b]=near(part.shut,s);list.push({for:s.sound,touch,from:Math.round(a-1000*1.5/SHUT),to:b})}}
  // Its nose takes 110 ms to open and 270 ms to shut, so it is let go 130 ms early, but never while the mouth is shut for [m] or [n].
  const nasal=list.filter(x=>/^[mnŋᵐⁿᵑ]/.test(x.for));
  for(const [a,b] of part.nose)list.push({for:'nose',touch:NOSE,from:a,to:Math.max(b-130,...nasal.filter(x=>x.to>a&&x.from<b).map(x=>x.to+15))});
  return {length_ms:part.length_ms,list:list.sort((a,b)=>a.from-b.from),voice:part.voice,pitch:part.pitch};
}
function play(m,step,hz=135){
  reset();const {s,ui}=voice(hz),total=Math.ceil((m.length_ms+200)*RATE/1000/BLOCK)*BLOCK,out=new Float64Array(total),held=new Map(),first=m.voice[0][0],last=m.voice.at(-1)[1];
  // A tongue stays where it was left, as in the program.
  s.tractShaper.tongueIndex=m.list.find(x=>x.tongue).tongue[0];s.tractShaper.tongueDiameter=m.list.find(x=>x.tongue).tongue[1];s.tractShaper.shapeMainTract();
  for(let i=0;i<total;i+=BLOCK){
    const ms=1000*i/RATE,time=s.tract.time,g=s.glottis;
    m.list.forEach((x,k)=>{const on=ms>=x.from&&ms<x.to,t=held.get(k);
      if(on&&!t)held.set(k,finger(ui,k,x.tongue??x.touch,time));
      if(!on&&t?.alive){t.alive=false;t.endTime=time}
      if(t&&!t.alive&&time>t.endTime+1)held.delete(k)});
    const all=[...held.values()],tongues=new Set([...held].filter(([k])=>m.list[k].tongue).map(([,t])=>t));
    ui.tongueTouch=all.find(t=>t.alive&&tongues.has(t));ui.handleTouches(all,time);
    s.tract.turbulencePoints=s.tract.turbulencePoints.filter((_,k)=>!tongues.has(all[k]));
    g.isTouched=ms>=first-45&&ms<last-60;g.targetTenseness=m.voice.some(([a,b])=>ms>=a&&ms<b)||ms<first?TENSE:0;
    g.targetFrequency=hz*2**((m.pitch[Math.min(m.pitch.length-1,Math.round(ms/step))])/12);
    s.synthesizeBlock(out.subarray(i,i+BLOCK));
  }
  return out;
}
// As loud as the sounds on the page: the loudest 40 ms is the same (voices/app.js).
function level(x){let top=0,peak=0;for(const v of x)peak=Math.max(peak,Math.abs(v));for(let i=0;i+1764<=x.length;i+=441){let e=0;for(let k=i;k<i+1764;k++)e+=x[k]**2;top=Math.max(top,e/1764)}return Math.min(.12/Math.sqrt(top),.95/peak)}
function wav(file,x){const b=Buffer.alloc(44+2*x.length);b.write('RIFF');b.writeUInt32LE(36+2*x.length,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(RATE,24);b.writeUInt32LE(2*RATE,28);b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(2*x.length,40);x.forEach((v,i)=>b.writeInt16LE(Math.round(v*32767),44+2*i));fs.writeFileSync(file,b)}
if(process.argv[3]==='fit')fit();
else{
  const sheet=JSON.parse(fs.readFileSync(path.join(here,'timing.json'),'utf8')),out=process.argv[3],rows=[];fs.mkdirSync(out,{recursive:true});
  for(const id of [...TRIAL,...CLOSEST]){const r=sheet.rows.find(r=>r.id===id),parts=r.parts.map(movements),made=parts.map(m=>play(m,sheet.pitch_step_ms));
    // Parts follow each other after the pause of the sheet, and share one loudness.
    const gap=Math.round(sheet.pause_ms*RATE/1000),x=new Float64Array(made.reduce((t,m)=>t+m.length,0)+(made.length-1)*gap);let at=0;for(const m of made){x.set(m,at);at+=m.length+gap}
    if(!x.every(Number.isFinite))throw Error('Not finite');const gain=level(x);wav(path.join(out,id+'.wav'),x.map(v=>v*gain));rows.push({cue:r.cue,id,ipa:r.ipa,...(CLOSEST.includes(id)&&{missing:true}),parts});console.log(id,r.ipa,(x.length/RATE).toFixed(2)+' s, gain '+gain.toFixed(2))}
  fs.writeFileSync(path.join(here,'movements.json'),'{\n "engine": "pink-trombone-mod 0.1.0, its own tract",\n "units": "Times in ms. tongue and touch are [place along the tract, distance from the palate] in its own units.",\n "rows": [\n'+rows.map(r=>'  '+JSON.stringify(r)).join(',\n')+'\n ]\n}\n');
}

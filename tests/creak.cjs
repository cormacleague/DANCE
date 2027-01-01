'use strict';
// Checks creaky voice: the rate and shape of its cycles in both voices, the score, and where K’iche’ has it. Numbers and sources: docs/creak.md.
// It says nothing about how the voice sounds to a listener.
const {assert,P,near,make}=require('./spoken.cjs');
const A=require('../audio/engine.js'),S=require('../audio/flow.js'),V=require('../audio/vtl.js'),L=require('../gl04/link.js'),T=require('../gl04/voice.js');
const N=800,HZ=135,all=x=>Array(N).fill(x),mean=x=>x.reduce((a,b)=>a+b,0)/x.length;
const rms=x=>10*Math.log10(mean(Array.from(x.slice(8820,26460),v=>v*v)));
// Lengths of the cycles that a pitch track gives, in ms.
const cycles=hz=>{let phase=0,from=0;const out=[];hz.forEach((f,t)=>{phase+=f/1000;if(phase>=1){phase%=1;out.push(t-from);from=t}});return out.slice(1)};
// 1. The rate. No creak changes nothing. In full creak each cycle has a rate of its own between 40 and 70 Hz.
assert.equal(S.pitch(HZ),HZ);assert.deepEqual([...S.pitch(HZ,null,all(0))],all(HZ));assert.deepEqual(S.pitch(HZ,[0,12]),[HZ,2*HZ]);
const full=S.pitch(HZ,null,all(1)),half=S.pitch(HZ,null,all(.5));
assert(Math.min(...full)>=40&&Math.max(...full)<=70);assert.deepEqual(full,S.pitch(HZ,null,all(1)),'the same each time');
for(const hz of [70,200,350])assert(S.pitch(hz,null,all(1)).every(f=>f>=40&&f<=70),hz+'');
const long=cycles(full),spread=mean(long.slice(1).map((x,i)=>Math.abs(x-long[i])))/mean(long);
near(1000/mean(long),53,4,'rate');assert(spread>.1,'uneven: '+spread);
assert(mean(half)>mean(full)+20&&mean(half)<HZ-30,'half way');
// 2. Both voices on a held vowel. Creak is quieter, and the first harmonic is weaker beside the second.
const {run}=make('ma','haw'),f=run.frames[Math.round(run.frames.length*.6)],frames=all(f.areas),walls=f.rows.map(r=>r.wall);
const tone=(x,hz)=>{x=x.slice(8820,26460);let a=0,b=0;x.forEach((v,i)=>{const h=.5-.5*Math.cos(2*Math.PI*i/x.length),w=2*Math.PI*hz*i/44100;a+=h*v*Math.cos(w);b+=h*v*Math.sin(w)});return Math.hypot(a,b)};
const gap=(x,hz)=>20*Math.log10(tone(x,hz)/tone(x,2*hz)),flow=creak=>({voice:all(1),breath:all(0),hiss:all(0),at:all(0),...(creak&&{creak})});
(async()=>{
  const was=A.render(frames,all(HZ),flow());assert.deepEqual(A.render(frames,all(HZ),flow(all(0))),was,'no creak, no change');
  // At one steady rate, so that only the shape of the pulses differs.
  const same=A.render(frames,all(HZ),flow(all(1)));const drop=gap(was,HZ)-gap(same,HZ);assert(drop>5,'first harmonic '+drop);
  const creaky=A.render(frames,full,flow(all(1))),loss=rms(was)-rms(creaky);assert(loss>2&&loss<8,'quieter '+loss);
  for(const bad of [all(1.1),all(-1.1),[1]])assert.throws(()=>A.render(frames,HZ,flow(bad)),RangeError);
  const say=(hz,creak)=>V.render({areas:frames,walls,hz,...(creak&&{creak})}),plain=await say(HZ);
  assert.deepEqual(await say(all(HZ),all(0)),plain,'no creak, no change');
  const other=rms(plain)-rms(await say(full,all(1)));assert(other>5&&other<13,'quieter '+other);
  assert.throws(()=>V.pack({areas:frames,walls,hz:HZ,creak:[1]}),RangeError);
  // 3. A score. Creak comes and goes with its gesture, and the glottis stays as it was.
  const blank=require('../gl04/score.js').blank(L.toScore(require('../engine/examples/pie.json'))),score=L.withCreak(blank);
  score.gestures.push({id:'added1',task:'CREAK',target:1,omega:L.CREAK.omega,zeta:1,weight:1,on:100,off:300,ramp:10});
  const ran=L.run(score),air=L.breathe(ran),{creak}=air.flow;
  assert(creak[90]===0&&creak[200]>.9&&creak[450]===0&&Math.max(...creak)<=1);assert.equal(air.drive.creak,creak);assert(new Set(air.drive.glottis).size===1);
  assert.equal(L.breathe(L.run(L.withCreak(blank))).flow.creak,undefined,'a score without the gesture');
  // 4. K’iche’ (Wood 2025, Table 14). Creaky: a glottalized vowel before a voiceless consonant, and a vowel before a last glottal stop.
  const count=[];
  for(const [w,yes,low,high] of [["pö't",1,4,8],["sü't",1,4,8],["ch'a'k",1,4,8],["ka'",1,2.5,5.5],["meb'a'",1,2.5,5.5],["k'a'n",0],["jë'lïk",0],['mam',0]]){
    const {run,air,tune,rules}=make(P.kiche(w)[0],'quc'),{creak}=air.flow;
    assert.equal(!!creak,!!yes,w);if(!yes)continue;
    const hz=S.pitch(HZ,tune,creak),turns=hz.reduce((x,f,t)=>x+(air.can[t]&&creak[t]>.5?f/1000:0),0);count.push(w+' '+turns.toFixed(1));
    assert(turns>low&&turns<high,w+' '+turns);assert(rules.every(r=>Math.abs(r.settled_deg-r.lag_deg)<1),w+' settles');
    const pcm=A.render(run.frames.map(f=>f.areas),hz,air.flow);assert(pcm.every(Number.isFinite));
    const pages={...run,last:run.frames.length-1,air,frames:()=>run.frames,postures:()=>run.postures};assert((await V.render(T.moving(pages,hz))).every(Number.isFinite));
  }
  console.log('PASS Creak: '+(1000/mean(long)).toFixed(0)+' Hz, neighbouring cycles differ by '+Math.round(100*spread)+'%, first harmonic '+drop.toFixed(1)+' dB lower, '+loss.toFixed(1)+' and '+other.toFixed(1)+' dB quieter, cycles in '+count.join(', '));
})().catch(e=>{console.error(e);process.exit(1)});

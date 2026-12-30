// GRAD/1: limits with known answers, then agreement between activations and measured movement.
const assert=require('assert/strict'),G=require('./rival.js'),D=require('./detect.js'),E=require('../engine/dynamics.js');
const near=(a,b,e,m)=>assert(Math.abs(a-b)<=e,(m||'')+' '+a+' '+b);
// With a full intended gesture and no added one, the traces are geometric series with ratio f = exp(-word/memory).
for(const rate of [80,120])for(const memory of [.3,1]){
  const r=G.activations({rate,memory,noise:0,threshold:40,own:40,ready:0,shared:0,vowel:0,repetitions:40}),f=Math.exp(-30/rate/memory),n=r.traces.length;
  near(r.traces[n-1].t,f/(1-f*f),1e-7);near(r.traces[n-1].k,f*f/(1-f*f),1e-7);
  const three=G.activations({phrase:'taa kaa taa',rate,memory,noise:0,threshold:40,own:40,ready:0,shared:0,vowel:0,repetitions:39}).traces;
  near(three[76].t,(f+f*f)/(1-f**3),1e-7);
}
console.log('PASS traces of recent words match geometric series, for two and three-word phrases');
// Faster speech leaves less time to forget, so competition grows with rate and over a trial without any rule for it.
{const other=r=>r.active.map((a,i)=>a[r.plan[i]==='t'?'k':'t']),q=rate=>other(G.activations({rate,noise:0}));
assert(q(120).at(-1)>q(104).at(-1)&&q(104).at(-1)>q(80).at(-1));assert(q(120).slice(16).every(v=>v>q(120)[1]));}
console.log('PASS without noise, the unwanted activation grows with rate and over the first words');
// Noise has the chosen spread on the scale before squashing.
{const x=[];for(let s=1;s<=60;s++)for(const a of G.activations({phrase:'top top',seed:s,own:0,noise:.8}).active)x.push(Math.log(a.t/(1-a.t))/.8);
const m=x.reduce((a,b)=>a+b)/x.length,v=x.reduce((a,b)=>a+(b-m)**2,0)/x.length;near(m,0,.1);near(v,1,.12);}
for(let seed=1;seed<=5;seed++)assert(G.tally(G.activations({phrase:'cop cop',seed})).every(x=>!x.added));
assert.deepEqual(G.activations({seed:7}),G.activations({seed:7}));assert.notDeepEqual(G.activations({seed:7}).active,G.activations({seed:8}).active);
console.log('PASS noise has the chosen spread, controls never add a gesture, and seeds repeat');
// Movement: activation sets height in order, and the split rule finds clearly added gestures.
{const norm={TT:{target:{mean:11.2,sd:1},other:{mean:-7,sd:.9}},TD:{target:{mean:11,sd:1},other:{mean:-2.6,sd:.5}}};let n=0,ok=0,hits=0;const pairs=[];
for(let seed=1;seed<=8;seed++){
  const r=G.simulate({rate:104,spread:0,seed},E,{step:1}),seen=D.byControl(r.trial,norm).rows;
  seen.forEach((x,i)=>{const o=r.active[i][r.plan[i]==='t'?'k':'t'],w=r.active[i][r.plan[i]];
    if(!(o>.15&&o<.35)){n++;const a=o>=.35;hits+=a;ok+=+(!!x.intrusion===a)}
    if(o>.35)pairs.push([x.other,o,x.otherHeight]);if(w>.97)assert(!x.reduction);if(w<.75)assert(x.reduction)});
}
assert(hits>=20&&ok/n>=.98,ok+' of '+n+', '+hits);
for(const k of ['TT','TD']){const p=pairs.filter(x=>x[0]===k).sort((a,b)=>a[1]-b[1]);for(let i=5;i<p.length;i++)assert(p[i][2]>p[i-5][2]-.6)}
console.log('PASS measured height follows activation, and '+ok+' of '+n+' clear cases are named correctly, '+hits+' with an added gesture');}
const bad=[{phrase:'tip kip'},{rate:0},{memory:0},{repetitions:2.5},{seed:-1},{noise:-1},{own:NaN},{wobble:1}];
for(const x of bad)assert.throws(()=>G.activations(x),RangeError);
console.log('PASS '+bad.length+' bad settings are refused');

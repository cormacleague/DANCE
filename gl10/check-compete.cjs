// GRAD/2: limits with known answers, then agreement between activations and measured movement.
const assert=require('assert/strict'),C=require('./compete.js'),G=require('./rival.js'),D=require('./detect.js'),E=require('../engine/dynamics.js');
const near=(a,b,e=1e-6)=>assert(Math.abs(a-b)<=e,a+' '+b),still={noise:0,threshold:40,own:40,ready:0,repetitions:40};
// With every wanted consonant full and none added, a trace is a sum of fading copies, one for each time it was spoken.
for(const rate of [85,120])for(const memory of [.3,.8])for(const [phrase,gaps] of [['top cop',[2]],['pop tot',[2,1.5]],['top pop',[1.5,.5]]]){
  // Gaps are in words, from the place under test back to each time the other consonant was spoken, every two words.
  const r=C.activations({...still,phrase,rate,memory}),P=30/rate,f=t=>Math.exp(-t*P/memory);
  const at=r.spots.filter(s=>s.place===0&&s.word>=70&&s.other===(phrase==='top cop'?'k':'p')).at(-1);
  const steps={'top cop':[1],'pop tot':[1,.5],'top pop':[1,.5]}[phrase];
  near(at.trace[at.other]+0,steps.reduce((a,g)=>a+f(g),0)/(1-f(2))+(phrase==='top pop'?f(1.5)/(1-f(2)):0));
}
console.log('PASS traces match sums of fading copies, for one and two alternating places');
// With one alternating place and d = 1, the redesign is GRAD/1.
{const s={memory:.5,shared:3,vowel:1,threshold:5,own:8,rivalry:6,noise:0,ready:.4};
for(const phrase of ['top cop','taa kaa','taa kaa taa'])for(const rate of [80,120]){
  const a=C.activations({...s,phrase,rate}).spots.filter(x=>x.place===0),b=G.activations({...s,phrase,rate}).active;
  a.forEach((x,i)=>{near(x.active.t,b[i].t,1e-12);near(x.active.k,b[i].k,1e-12)});
}}
console.log('PASS with one alternating place it gives the same activations as GRAD/1');
{const added=open=>C.activations({phrase:'top op',noise:0,threshold:3,open}).spots.filter(x=>x.wanted==='-').at(-1).active.t;
assert(added(1)>added(.5)&&added(.5)>added(0));near(added(0),1/(1+Math.exp(3)),1e-12);}
assert.deepEqual(C.activations({seed:7}),C.activations({seed:7}));assert.notDeepEqual(C.activations({seed:7}).events,C.activations({seed:8}).events);
for(const c of C.controls('top cop'))assert(C.tally(C.activations({phrase:c,noise:3}),0).every(x=>!x.added));
console.log('PASS an empty place weakens the trace as set, controls add nothing, and seeds repeat');
// Movement: clear cases must be named as the activations say, in both places and with short gestures.
let n=0,ok=0,hits=0;
for(const [phrase,place,watch,short] of [['top cop',0,'tk',false],['top tock',1,'pk',false],['top pop',0,'pt',true],['pop pot',1,'pt',true]])for(let seed=1;seed<=6;seed++){
  const r=C.simulate({phrase,seed,rate:100,spread:0},E,{place,watch,short,step:1}),t=r.trial,h=D.heights(t),spots=r.spots.filter(s=>s.place===place);
  h.forEach((x,i)=>{const {other,wanted,active}=spots[i],a=active[other],w=active[wanted];
    if(a<.2||a>.85){n++;hits+=a>.85;ok+=+((x.otherHeight>5)===(a>.85))}
    if(w>.97||w<.3){n++;ok+=+((x.targetHeight>7)===(w>.97))}});
}
assert(hits>=30&&ok/n>=.98,ok+' of '+n+', '+hits);
console.log('PASS '+ok+' of '+n+' clear cases are measured as planned, '+hits+' of them added gestures');
const bad=[{phrase:'tip kip'},{rate:0},{memory:0},{repetitions:2.5},{seed:-1},{noise:-1},{open:2},{wobble:1}];
for(const x of bad)assert.throws(()=>C.activations(x),RangeError);
console.log('PASS '+bad.length+' bad settings are refused');

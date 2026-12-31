// LOCK/1: known limits of the clocks, then agreement between clock slips and measured movement.
const assert=require('assert/strict'),M=require('./model.js'),D=require('./detect.js'),E=require('../engine/dynamics.js'),{slips,RATES}=require('./batch.cjs');
const quiet={noise:0,spread:0,vary:0,scatter:0,apart:0},wrong=t=>t.filter(x=>x.added||x.missing).length;

// With no pull toward every word, the clocks keep their learned places exactly.
for(const rate of RATES){
  const r=M.clocks({...quiet,rate,shared:0,vowel:0});
  assert.equal(wrong(M.tally(r)),0);assert.equal(r.events.length,24);
  r.events.forEach((e,i)=>assert(Math.abs(e.time-i*r.period)<1e-6));
  // Final consonants: the same clocks, half a word later, on the lips and the tongue.
  const f=M.clocks({...quiet,rate,shared:0,vowel:0,phrase:'top tock'}),g=M.score(f).gestures.filter(x=>x.id.includes('clock'));
  assert(g.every((x,i)=>x.task===(i%2?'TBH':'LC')&&Math.abs(x.on-M.LEAD-(i+.5)*f.period)<1e-6));
}
console.log('PASS without a pull toward every word, each gesture starts exactly on its own word');

// Theory: phase difference y = L - 2x obeys y' = -2 learned sin y - 2B sin(L-x). A strong pull with no learned link gives one gesture per word.
const locked=M.clocks({...quiet,learned:0,shared:40,vowel:0,growth:0,build:0,vary:0}),late=locked.phases.filter(([t])=>t>4000),turns=late.at(-1).map((v,i)=>i?(v-late[0][i])/(2*Math.PI):v-late[0][0]);
for(const n of turns.slice(1))assert(Math.abs(n-turns[0]/locked.period)<1e-6);
// Locked clocks lag the word clock by asin((own speed - word speed)/B).
const lag=2*Math.PI*late.at(-1)[0]/locked.period-late.at(-1)[1],wrap=x=>Math.atan2(Math.sin(x),Math.cos(x));
assert(Math.abs(wrap(lag)-Math.asin(2*Math.PI*1000/locked.period/2/40))<1e-6);
assert(M.tally(locked).slice(12).every(x=>x.added&&!x.missing));
console.log('PASS a strong pull locks both clocks to every word, with the lag that theory gives');

// The same number of words with one consonant cannot contain the other.
for(const phrase of ['top top','cop cop','taa taa'])for(let seed=1;seed<=5;seed++)assert(M.tally(M.clocks({phrase,seed})).every(x=>!x.added&&!x.missing));
const a=M.clocks({seed:7}),b=M.clocks({seed:7}),c=M.clocks({seed:8});
assert.deepEqual(a,b);assert.notDeepEqual(a.phases,c.phases);
console.log('PASS control phrases never slip, and a seed always gives the same trial');

// Noise: with no pulls, the spread of a clock after T seconds is noise * sqrt(T).
{const T=5,x=Array.from({length:400},(_,i)=>{const r=M.clocks({learned:0,shared:0,vowel:0,apart:0,noise:1,scatter:0,rate:120,repetitions:10,seed:i+1},5),w=r.phases.at(-1);return w[1]-Math.PI*2*w[0]/r.period/2});
const m=x.reduce((p,v)=>p+v,0)/x.length,sd=Math.sqrt(x.reduce((p,v)=>p+(v-m)**2,0)/(x.length-1));
assert(Math.abs(sd/Math.sqrt(T)-1)<.12&&Math.abs(m)<.35)}
console.log('PASS noise spreads a free clock by the expected amount');
// The pull wanders as log-normal with the chosen SD, and forgets its past at the chosen speed. Starts scatter by the chosen SD.
{const L=Array.from({length:600},(_,i)=>{const r=M.clocks({vary:.6,wander:.5,scatter:.4,repetitions:3,seed:i+1},5),z=r.factors.map(v=>Math.log(v)/.6),k=Math.round(.5/(r.phases[1][0]/1000));return [z[0],z[k],r.phases[0][1]/.4,(r.phases[0][2]+Math.PI)/.4]});
const cov=(i,j)=>L.reduce((a,v)=>a+v[i]*v[j],0)/L.length;
assert(Math.abs(cov(0,0)-1)<.2&&Math.abs(cov(1,1)-1)<.2&&Math.abs(cov(0,1)-Math.exp(-1))<.13&&Math.abs(cov(2,2)-1)<.2&&Math.abs(cov(3,3)-1)<.2&&Math.abs(cov(2,3))<.13);}
console.log('PASS the pull wanders, and starting phases scatter, as specified');

// Movement: with no noise in the movement, both rules must find an added or missing gesture where the clocks put one
// at its full length, and nothing where the clocks put none. Compare words, not totals.
{const settings={rate:104,spread:0,lower:0},norm={TT:{target:{mean:11.7,sd:1},other:{mean:-5.2,sd:1}},TD:{target:{mean:11.7,sd:1},other:{mean:-2,sd:1}}};
let words=0,agree=0,slipped=0;
for(let seed=1;seed<=8;seed++){
  const r=M.simulate({...settings,seed},E,{step:1}),truth=M.tally(r),seen=D.byControl(r.trial,norm).rows;
  seen.forEach((x,i)=>{words++;slipped+=+(truth[i].added||truth[i].missing);agree+=+(!!x.intrusion===truth[i].added&&!!x.reduction===truth[i].missing)});
}
assert(slipped>=15&&agree/words>=.97,agree+' of '+words+', '+slipped+' slipped');
console.log('PASS the detector agrees with the clocks on '+agree+' of '+words+' words, '+slipped+' of them with a slip');}

// What the demonstration shows. These are properties of the chosen settings, not tests against speakers.
{const s=RATES.map(rate=>slips({rate},120)),k=RATES.map(rate=>slips({rate,growth:0},120));
assert(s[2].intrusion>s[0].intrusion+.1&&s.every(x=>x.intrusion>x.reduction&&x.late>x.early));
assert(k[2].intrusion<k[0].intrusion);
for(const rate of RATES)assert(slips({rate,phrase:'taa kaa'},60).intrusion<.02);}
console.log('PASS slips rise with rate only if the pull does, and mostly need the shared consonant at these settings');

const bad=[{phrase:'tip kip'},{rate:0},{rate:NaN},{repetitions:2.5},{seed:-1},{noise:-1},{added:0},{wobble:1}];
for(const x of bad)assert.throws(()=>M.clocks(x),RangeError);
console.log('PASS '+bad.length+' bad settings are refused');

// ERR/1 on synthetic movement whose errors are known in advance.
const assert=require('node:assert/strict');
const D=require('./detect.js');
const near=(x,y,e=1e-9)=>assert(Math.abs(x-y)<e,x+' vs '+y);
// A raised cosine bump: centre, half width, height. Its true landmarks have closed forms.
const bump=(t,[c,w,h])=>Math.abs(t-c)<w?h*(1+Math.cos(Math.PI*(t-c)/w))/2:0;
const PERIOD=250, H=10;
// Token i is centred at 250 i + 130. `plan` gives [wanted height, other height] for each token.
function make(plan,{dt=2,targets=i=>i%2?'TD':'TT',lag=0,width=80,otherWidth=80}={}){
  const n=Math.round(plan.length*PERIOD/dt)+1,ch={TT:Array(n).fill(0),TD:Array(n).fill(0)},tokens=[];
  plan.forEach(([a,b],i)=>{
    const c=PERIOD*i+130,target=targets(i),o=target==='TT'?'TD':'TT';
    for(let j=0;j<n;j++){ch[target][j]+=bump(j*dt,[c,width,a]);ch[o][j]+=bump(j*dt,[c+lag,otherWidth,b])}
    tokens.push({target,from:PERIOD*i,to:PERIOD*(i+1)});
  });
  return {start:0,dt,channels:ch,tokens};
}
// Controls with a known spread: wanted 10 ± 1, other 1 ± 0.5.
const spread=[-1,0,1,-1,0,1,-1,0,1],s=Math.sqrt(6/8);
const control=t=>make(spread.map((e,i)=>[H+e/s,1+.5*spread[(i*4+1)%9]/s]),{targets:()=>t});
const norm=D.norms([control('TT'),control('TD')]);
for(const t of ['TT','TD']){near(norm[t].target.mean,10);near(norm[t].target.sd,1);near(norm[t].other.mean,1);near(norm[t].other.sd,.5)}
console.log('PASS control means and spreads');

// Thresholds: intrusion above 1 + 2(.5) = 2, full from 8. Reduction below 8, full at or below 2.
const cases=[[10,1,'none',null,null],[10,1.9,'none',null,null],[10,2.1,'intrusion','partial',null],[10,7.9,'intrusion','partial',null],
  [10,8.1,'intrusion','full',null],[8.1,1,'none',null,null],[7.9,1,'reduction',null,'partial'],[1.9,1,'reduction',null,'full'],
  [5,5,'substitution','partial','partial'],[1,10,'substitution','full','full']];
for(const shift of [0,1]){
  const trial=make(cases.map(c=>c.slice(0,2)),{targets:i=>(i+shift)%2?'TD':'TT'}),r=D.byControl(trial,norm);
  cases.forEach(([,,error,i,red],k)=>{assert.equal(r.rows[k].error,error,'case '+k);assert.equal(r.rows[k].intrusion,i);assert.equal(r.rows[k].reduction,red)});
  assert.deepEqual([r.summary.intrusion,r.summary.reduction,r.summary.substitution,r.summary.tokens],[3,2,2,10]);
  near(r.summary.rate,.7);assert.equal(r.summary.excluded,false);
}
assert.equal(D.byControl(make(Array(8).fill([10,6])),norm).summary.excluded,true);
console.log('PASS 10 known tokens on both sides of every control threshold, for /t/ and /k/');

// Split rule: wanted near 10, other near 0, so the threshold is close to 5 whatever the few errors do.
const plan=Array.from({length:24},()=>[10,0]);
plan[5]=[10,6];plan[12]=[4,0];plan[17]=[3,8];plan[20]=[10,4];
const split=D.bySplit(make(plan)),errors=split.rows.flatMap(r=>r.error==='none'?[]:[[r.index,r.error]]);
assert.deepEqual(errors,[[5,'intrusion'],[12,'reduction'],[17,'substitution']]);
for(const v of Object.values(split.threshold))assert(v>4.4&&v<5.1,v);
near(D.middle([1,2,3,4,100]),3);near(D.middle([0,0,0,0]),0);
// The two rules disagree on the same small intrusion. That is why both are reported.
assert.equal(D.byControl(make(plan),norm).rows[20].error,'intrusion');
assert.equal(split.rows[20].error,'none');
// Blind spot: errors in every token become the trial's norm, so the split rule finds none.
assert.equal(D.bySplit(make(Array(12).fill([10,8]))).summary.intrusion,0);
console.log('PASS split rule, its disagreement with the control rule, and its blind spot');

// Landmarks of a raised cosine: speed is a sine, so 20% is crossed at w*asin(.2)/pi from each end of the rise.
for(const dt of [1,2,5]){
  const u=80*Math.asin(.2)/Math.PI,trial=make([[10,0]],{dt}),m=D.landmarks(trial,'TT',0,250);
  near(m.onset,130-80+u,.4*dt);near(m.hold,130-u,.4*dt);near(m.release,130+u,.4*dt);near(m.peak,130,dt/2+1e-9);near(m.plateau,2*u,.6*dt);
}
for(const lag of [-30,0,20]){
  const trial=make([[10,5]],{lag,otherWidth:50}),t=D.timing(trial,D.heights(trial)[0]);
  // The narrower gesture is centred at +lag, so its start is 30 ms later than its centre alone implies.
  near(t.onsetLag,lag+(80-50)*(1-Math.asin(.2)/Math.PI),1);near(t.peakLag,lag,2);
  near(t.otherPlateau/t.wantedPlateau,50/80,.1);near(t.otherHeight,5,.05);
}
assert.equal(D.timing(make([[10,0]]),D.heights(make([[10,0]]))[0]),null);   // No second gesture, no timing.
// A ripple slower than a fifth of that articulator's nearby speed is not a gesture. A clear one is.
for(const [h,seen] of [[1.5,false],[4,true]]){const t=make([[10,0],[10,h],[10,0]],{targets:i=>i===1?'TT':'TD'});assert.equal(!!D.timing(t,D.heights(t)[1]),seen)}
console.log('PASS starts, holds, lags and releases against closed forms at 200 to 1000 Hz');

// Adding a constant to a channel, or changing the clock origin, changes no decision.
const moved=make(plan);moved.channels.TD=moved.channels.TD.map(v=>v-37);moved.start=5000;moved.tokens.forEach(w=>{w.from+=5000;w.to+=5000});
assert.deepEqual(D.bySplit(moved).rows.map(r=>r.error),split.rows.map(r=>r.error));
const bad=(change,why)=>assert.throws(()=>{const t=make(plan);change(t);D.bySplit(t)},why);
bad(t=>t.channels.TT[3]=NaN,/missing samples/);bad(t=>t.channels.TD.pop(),/different length/);bad(t=>t.tokens[0].target='LL',/Unknown target/);
bad(t=>t.tokens[0].from=-10,/outside/);bad(t=>t.tokens[0].to=4,/too short/);bad(t=>delete t.channels.TD,/two channels/);bad(t=>t.tokens=[],/No tokens/);
bad(t=>t.tokens=t.tokens.filter(w=>w.target==='TT'),/both consonants/);
assert.throws(()=>D.byControl(make(plan),{TT:norm.TT}),/both consonants/);assert.throws(()=>D.norms([make([[10,0]])]),/Too few/);
console.log('PASS offsets do not matter, and 10 bad inputs are refused');

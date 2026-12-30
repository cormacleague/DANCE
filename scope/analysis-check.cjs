'use strict';
const assert=require('node:assert/strict'),M=require('./analysis'),D=require('./data');
const near=(x,y)=>assert(Number.isFinite(x)&&Math.abs(x-y)<1e-8,x+' vs '+y);
const pulse=[0,0,1,3,5,6,6];
function create(y,dt=10){
  return D.readCSV(['time_ms,TT_x,TT_y,JAW_x,JAW_y,UL_x,UL_y,LL_x,LL_y',
    ...y.map((v,i)=>[-20+i*dt,1,v,0,v+3,0,10,0,v].join(','))].join('\n'));
}
const d=create([...pulse,...pulse.map(v=>v+2)]);
const a={key:'TT_y',direction:'rise',start:0,end:6},b={...a,start:7,end:13};
const r=M.compare(d,[a,b],50);
const s=r.a.summary;
near(s.mean_mm,3);near(s.sd_mm,Math.sqrt(44/6));near(s.net_mm,6);
near(s.peak_speed_mm_s,200);near(s.peak_ms,10);near(s.threshold_mm_s,100);
near(s.onset_ms,-5);near(s.offset_ms,25);near(s.duration_ms,30);
near(r.mean,2);near(r.lag,70);near(r.onsetLag,70);
assert.equal(s.flags,'ok');
const lower=M.compare(d,[{...a,key:'aperture',direction:'fall'},b],50);
assert.equal(lower.mean,null);near(lower.a.summary.peak_speed_mm_s,200);
near(lower.a.summary.net_mm,-6);
near(lower.a.summary.onset_ms,-5);
const flat=M.measure(d,{...a,key:'TT_minus_JAW_y'},50).summary;
near(flat.mean_mm,-3);near(flat.sd_mm,0);
assert.equal(flat.flags,'no_directional_motion');
for(const key of ['peak_ms','onset_ms','offset_ms','duration_ms'])assert.equal(flat[key],null);
const clipped=M.measure(d,{...a,start:2,end:4},20).summary;
assert.equal(clipped.duration_ms,null);assert(clipped.flags.includes('peak_at_edge'));assert(clipped.flags.includes('left_clipped')&&clipped.flags.includes('right_clipped'));
// A window that stops before the true peak (180 ms) must not report landmarks.
const smooth=create(Array.from({length:81},(_,i)=>{
  const u=Math.min(160,Math.max(0,i*5-100));return .15*(u/2-80/Math.PI/2*Math.sin(Math.PI*u/80));
}),5);
const whole=M.measure(smooth,{...a,end:80},20).summary;
assert.equal(whole.flags,'ok');near(whole.peak_ms,160);
// Exact 20% crossing of a sine-squared speed profile. The recording starts at -20 ms.
assert(Math.abs(whole.onset_ms-(80+160/Math.PI*Math.asin(Math.sqrt(.2))))<.3);
for(const end of [26,28,32,35]){
  const s=M.measure(smooth,{...a,end},20).summary;
  assert(s.flags.includes('peak_at_edge')&&s.flags.includes('right_clipped'));
  for(const key of ['peak_ms','peak_speed_mm_s','threshold_mm_s','onset_ms','offset_ms','duration_ms'])assert.equal(s[key],null);
  assert.equal(M.compare(smooth,[{...a,end},{...a,end:80}],20).onsetLag,null);
}
// Past the peak, the onset is safe even though the offset is missing.
const past=M.measure(smooth,{...a,end:40},20).summary;
near(past.onset_ms,whole.onset_ms);assert.equal(past.offset_ms,null);assert(!past.flags.includes('peak_at_edge'));
const double=M.measure(create([...pulse,...pulse.map(v=>v+6)]),{...a,end:13},50).summary;
assert(double.flags.includes('multiple_bouts')&&double.flags.includes('tied_peak'));near(double.peak_ms,10);
for(const key of ['mean_mm','onset_ms','offset_ms','peak_speed_mm_s'])
  near(s[key],M.measure(create([...pulse,925]),a,50).summary[key]);
const slow=M.measure(create(pulse,20),a,50).summary;
near(slow.duration_ms,60);near(slow.peak_speed_mm_s,100);
assert(M.measure(d,a,60).summary.duration_ms<s.duration_ms);
for(const bad of [{start:-1},{end:88},{end:1},{key:'constructor'},{direction:'sideways'}])
  assert.throws(()=>M.measure(d,{...a,...bad},50));
for(const bad of [0,90,NaN,25.1])assert.throws(()=>M.measure(d,a,bad));
for(const [csv,count] of [[M.summaryCSV(r),3],[M.traceCSV(r),15]]){
  const rows=csv.trim().split('\n');assert.equal(rows.length,count);
  assert(rows.every(row=>row.split(',').length===rows[0].split(',').length));
  assert(!/NaN|undefined|null/.test(csv));
}
const tg=M.textGrid(r);
assert(tg.includes('xmin = -0.02\nxmax = 0.11'));
assert(tg.includes('number = -0.005')&&tg.includes('number = 0.095'));
assert.equal(tg.match(/class = "IntervalTier"/g).length,2);
assert.equal(tg.match(/class = "TextTier"/g).length,2);
const overlap=M.compare(create(pulse),[a,a],50);
assert.equal(M.textGrid(overlap).match(/intervals: size = 1/g).length,2);
const still=M.compare(create([0,0,0,0,0,0,0]),[a,a],50);
assert.equal(M.textGrid(still).match(/points: size = 0/g).length,2);
console.log('PASS independent landmark times, directions, posture, latency, clipping, tie handling, sample rates, CSV and TextGrid structure');
const sweep=M.sensitivity(d,[a,b],25);
assert.deepEqual(sweep.map(v=>v.percent),[10,20,25,30,40]);
for(const row of sweep){near(row.lag,70);assert(!row.flag)}
assert.equal(M.sensitivityCSV(r,sweep).trim().split('\n').length,6);
const difference=M.sensitivity(d,[a,{...b,direction:'fall'}],20);
assert(difference.every(v=>v.flag&&v.lag==null));
console.log('PASS threshold comparisons and missing onsets');

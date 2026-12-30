const assert=require('node:assert/strict');
const G=require('../gl04/geometry.js');
const A=require('../audio/engine.js');
const {sharedJaw}=require('../gl03/model.js');
const near=(a,b)=>assert(Math.abs(a-b)<1e-9,[a,b]);
const held=(p,f=135)=>A.render(Array(901).fill(G.shape(p).areas),f);
const fixed=held(G.neutral);
assert.equal(fixed.length,39690);
assert.deepEqual(fixed,held(G.neutral));
assert.notDeepEqual(fixed,held(G.neutral,200));
const identities=new Set();
for(const [name,p] of Object.entries(G.presets)){
  const g=G.shape(p);
  const audio=held(p);
  const rms=Math.sqrt(audio.reduce((s,v)=>s+v*v,0)/audio.length);
  assert(rms>.01&&rms<.4,name+' RMS '+rms);
  assert(audio.every(v=>Math.abs(v)<.81));
  assert.equal(audio[0],0);
  assert(Math.abs(audio.at(-1))===0);
  identities.add(Buffer.from(A.wav(audio)).toString('base64'));
}
assert.equal(identities.size,Object.keys(G.presets).length);
for(const jaw of [-3,0,9])for(const body of [-5,16])for(const tip of [0,14])
for(const extension of [0,1,2,3])for(const lip of [0,10]){
  const m=G.shape({...G.neutral,jaw,body,tip,extension,lip});
  near(m.tube,m.rows.length*350000/88200);
  assert(Math.abs(m.tube-m.length)<=G.dx/2+1e-9);
  assert(m.areas.every(a=>a>0&&a<2000));
  for(const r of m.rows){
    near(Math.hypot(r.x-r.lx,r.y-r.ly),r.gap);
    near(r.area,G.areaAt(r.wall,r.gap,extension*G.dx));
    near(m.areas[r.i],Math.max(Math.PI/16,r.area));
  }
  for(const a of m.minima)near(a.raw,Math.min(...m.rows.filter(r=>r.region===a.region).map(r=>r.raw)));
}
const neutral=G.shape(G.neutral);
near(neutral.rows.at(-1).gap,9);
assert(G.shape({...G.neutral,jaw:9}).rows.at(-1).gap>9);
assert.equal(G.shape({...G.neutral,lip:10}).rows.at(-1).area,0);
assert.equal(G.shape(G.presets['Tip constriction']).tightest.region,'Tip');
assert.equal(G.shape(G.presets['High front']).tightest.region,'Body');
assert.equal(G.shape(G.presets['Low back']).tightest.region,'Pharynx');
assert.throws(()=>G.shape({...G.neutral,blade:200}));
assert.throws(()=>A.render([Array(44).fill(0),neutral.areas]));
const voice=p=>A.render(sharedJaw(p).rows.map(r=>A.proxy(r.lip,r.tip)));
const reference=voice({lag:0});
assert.deepEqual(reference,voice({lag:0,cost:10}));
assert.notDeepEqual(reference,voice({lag:50}));
const wav=new DataView(A.wav(reference));
assert.equal(wav.getUint32(24,true),44100);
assert.equal(wav.getUint32(40,true),26460*2);
// Physics. Expected values below come from theory, hand calculation or a second method.
const within=(a,b,tol,what)=>assert(Math.abs(a-b)<=tol,what+': '+a+' vs '+b);
// 1. A uniform tube closed at one end resonates at odd multiples of c/4L.
const uniform=Array(44).fill(200), quarter=350000/(4*44*G.dx);
G.resonances(uniform,4).forEach((f,i)=>within(f,(2*i+1)*quarter,.01,'uniform tube'));
// Two halves, closed behind and open in front: back tan(kl) = front cot(kl).
const halves=[...Array(22).fill(100),...Array(22).fill(400)];
within(G.resonances(halves,1)[0],Math.atan(Math.sqrt(400/100))*350000/(2*Math.PI*22*G.dx),.01,'two-tube resonance');
// 2. The synthesizer against the same tube solved in the frequency domain.
const mul=([a,b],[c,d])=>[a*c-b*d,a*d+b*c],add=(a,b)=>[a[0]+b[0],a[1]+b[1]],scale=(k,a)=>[k*a[0],k*a[1]];
const divide=(a,[c,d])=>scale(1/(c*c+d*d),mul(a,[c,-d]));
function gain(areas,hz){
  const w=2*Math.PI*hz/88200, D=[.999*Math.cos(w),-.999*Math.sin(w)];
  let back=scale(-.85,D), through=[1,0];
  for(let i=areas.length-1;i>0;i--){
    const s=(areas[i-1]-areas[i])/(areas[i-1]+areas[i]);
    const step=divide(scale(1-s,D),add([1,0],scale(s,mul(D,back))));
    through=mul(through,step);
    back=mul(D,add([s,0],scale(1+s,mul(back,step))));
  }
  return Math.hypot(...mul(through,divide(D,add([1,0],scale(-.75,mul(D,back))))));
}
function level(x,hz){
  let re=0,im=0;const n=22050;
  for(let i=0;i<n;i++){const a=2*Math.PI*hz*i/44100,v=x[i+8820]*(1-Math.cos(2*Math.PI*i/n));re+=v*Math.cos(a);im+=v*Math.sin(a)}
  return Math.hypot(re,im)/n;
}
const plain=A.render(Array(901).fill(uniform),100);
for(const [name,p] of Object.entries(G.presets)){
  const {areas}=G.shape(p), sound=held(p,100);
  const off=Array.from({length:35},(_,i)=>{
    const hz=100*(i+1);
    return Math.abs(20*Math.log10(level(sound,hz)/level(plain,hz)*gain(uniform,hz)/gain(areas,hz)));
  }).sort((a,b)=>a-b);
  assert(off[17]<.5&&off[31]<2,name+' spectrum differs by '+off[17]+' dB, '+off[31]+' dB');
  // Losses shift the peaks only slightly from the displayed resonances.
  for(const f of G.resonances(areas,2)){
    let best=0;for(let hz=.9*f;hz<1.1*f;hz+=2)if(gain(areas,hz)>gain(areas,best||.9*f))best=hz;
    within(best,f,.08*f,name+' resonance');
  }
}
// 3. The source repeats at F0, not an octave below.
for(const hz of [100,200])assert(level(held(G.neutral,hz),hz/2)<.001*level(held(G.neutral,hz),hz));
// 4. Published area formulas at 1 cm, by hand, in square mm.
within(G.areaAt(30,10),100*Math.PI/4*(1.5+1.5*30/67.7),1e-9,'pharynx');
[[75,200],[115,160],[150,225],[165,100*Math.PI/4*3.5]].forEach(([s,a])=>within(G.areaAt(s,10),a,1e-9,'area at '+s));
within(G.areaAt(165,5,10),100*Math.PI/4*.5*1.25,1e-9,'rounded lips');
// 5. Opening the jaw lowers the front, moves the lower lip back and narrows the pharynx.
const chin=G.rotate(98,-81,9);
within(chin.x-98,-4.51,.01,'lip backward');within(chin.y+81,19.32,.01,'lip downward');
// Mermelstein (1973, p. 1072): 11.3 cm from the joint to the lower incisors.
const front=G.shape(G.neutral).rows.find(r=>r.wall>=153);
within(Math.hypot(front.lx-G.hinge.x,front.ly-G.hinge.y),113,4,'joint to lower incisors');
const gapAt=(p,s)=>G.shape({...G.neutral,...p}).rows.find(r=>r.wall>=s).gap;
assert(gapAt({jaw:9},40)<gapAt({},40)-2&&gapAt({jaw:9},165)>gapAt({},165)+15);
// 6. The tongue root shapes the pharynx and leaves the mouth alone.
within(gapAt({root:-8},42)-gapAt({root:8},42),-16,1.5,'tongue root');
within(gapAt({root:-8},120),gapAt({root:8},120),.2,'mouth with root movement');
// 7. The midline is shorter than the outer wall and matches its exported points.
{
  const m=G.shape(G.neutral), mid=m.rows.map(r=>[(r.x+r.lx)/2,(r.y+r.ly)/2]);
  const sum=mid.slice(1).reduce((t,q,i)=>t+Math.hypot(q[0]-mid[i][0],q[1]-mid[i][1]),0);
  within(sum*m.rows.length/(m.rows.length-1),m.length,.6,'midline');
  assert(m.length<44*G.dx-8);
}
// 8. Presets land in the expected regions of the vowel space.
const [f,b,l,r]=['High front','High back','Low back','Rounded lips'].map(k=>G.resonances(G.shape(G.presets[k]).areas));
assert(f[0]<350&&f[1]>2150&&b[0]<400&&b[1]<1000&&l[0]>620&&l[1]<1350&&r[0]>250&&r[0]<450,[f,b,l,r]);
const bridge=require('../scope/bridge'), i=33,s=bridge.moving(0).rows[i].s;
const tipGain=Math.exp(-.5*((s-145)/6)**2);
within(A.proxy(0,1)[i],G.areaAt(s,bridge.moving(0).rows[i].gap-tipGain),1e-9,'tongue tip mapping');
console.log('PASS resonances, synthesized spectra, F0, area formulas, jaw, tongue root and midline');
console.log('PASS 96 geometry settings, held postures, WAV, lag effects and jaw-cost invariance');

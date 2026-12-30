const assert=require('node:assert/strict');
const {simulate}=require('./model.js');
function close(x, y, tol=1e-9) {
  assert(Math.abs(x-y)<tol, x+' vs '+y);
}
const base={alpha:0,center:140,width:80,duration:100,omega:40,cost:1};
const plain=simulate(base);
close(plain.at(120).z,6*(1-5*Math.exp(-4)));
for(const alpha of [0,.5,.8]) for(const center of [100,140,180])
for(const width of [25,80,100]) for(const duration of [40,80,110]){
  const p={...base,alpha,center,width,duration};
  const m=simulate(p), expensive=simulate({...p,cost:8});
  for(let t=0;t<=700;t+=2){
    const d=m.at(t);
    close(m.physical(d.s),t);
    close(m.score(m.physical(t)),t);
    close((m.score(t+.001)-m.score(t-.001))/.002,d.rate,1e-7);
    close(d.z,expensive.at(t).z);
    close(d.z,17*expensive.at(t).jaw);
    if(!alpha) close(d.s,t);
  }
  m.e.forEach((t,i)=>{
    const left=m.at(t-1e-7), right=m.at(t);
    assert.equal(left.a,i%2);
    assert.equal(right.a,1-i%2);
    close(left.z,right.z,1e-7);
    close(left.v,right.v,1e-5);
    close(right.s,[120-duration,120,160,160+duration][i]);
  });
  // Compare with a different proposed clock at peak activation.
  close(m.at(m.physical(center)).rate,1-alpha);
  if(alpha>0) assert(1-alpha < 1/(1+alpha));
}
// Ramps with slowing. The page reads the reference to the end of the slower trial.
let extended=0;
for(const alpha of [.4,.5,.8]) for(const center of [100,140,180])
for(const width of [25,80,100]) for(const duration of [40,80,110]) for(const ramp of [1,10,20]){
  const trial=simulate({...base,alpha,center,width,duration,ramp});
  const reference=simulate({...base,duration,ramp});
  const end=Math.ceil((trial.e[3]+160)/50)*50;
  if(end>=reference.e[3]+220) extended++;
  for(const m of [trial,reference]){
    const a=m.at(end), b=m.at(end+500), off=m.at(m.e[3]);
    assert([a.z,a.v,b.z,b.v].every(Number.isFinite));
    // After the last offset only the 24 rad/s return acts, which has an exact answer.
    const h=(end-m.e[3])/1000, k=off.v+24*off.z;
    close(a.z,(off.z+k*h)*Math.exp(-24*h),1e-4);
    assert(Math.abs(b.z)<.01);
  }
}
assert(extended>0);
console.log('PASS GL-02 ramps with slowing to the end of the plot (243 settings, '+extended+' past the initial grid)');
console.log('PASS GL-02 clock, event continuity, allocation and step response (81 settings)');

for(const ramp of [1,10,20]){
  const m=simulate({...base,ramp,alpha:.5});
  for(const t of [0,m.e[3],m.e[3]+220,700,10000])assert(Number.isFinite(m.at(t).z));
  const {z,v}=m.at(m.e[3]);
  close(m.at(m.e[3]+500).z,(z+.5*(v+24*z))*Math.exp(-12));
  for(const t of [-1,NaN,Infinity])assert.throws(()=>m.at(t),RangeError);
}
assert.throws(()=>simulate({...base,ramp:51}),RangeError);
console.log('PASS ramp bounds and exact neutral tail');

{ // Slowing at the boundary makes the opening between the two closures longer and larger, and usually faster, as in Kim et al. (2017).
  // Long closures with gentle ramps are the exception: their opening is already near its top speed.
  const opening=p=>{
    const m=simulate(p),z=[];for(let t=0;t<=m.e[3];t+=.2)z.push(m.at(t));
    let i=0,j;while(z[i+1].z>=z[i].z)i++;for(j=i;z[j+1].z<=z[j].z;)j++;
    return [j-i,z[i].z-z[j].z,Math.max(...z.slice(i,j+1).map(d=>-d.v))];
  };
  let n=0,slower=0;
  for(const ramp of [0,20])for(const omega of [20,40,65])for(const duration of [40,80,110]){
    const p={...base,ramp,omega,duration},plain=opening({...p,alpha:0});
    for(const alpha of [.1,.5,.8])for(const width of [25,80]){
      const x=opening({...p,alpha,width});
      assert(x[0]>plain[0]&&x[1]>plain[1]+1e-6,JSON.stringify({ramp,omega,duration,alpha,width}));
      if(x[2]<=plain[2]+1e-6){slower++;assert(duration===110&&ramp)}
      n++}
  }
  console.log('PASS opening before a boundary: longer and larger ('+n+' settings), faster in all but '+slower);
}
{ // Lengthening fades with distance, never turns negative, and adds up to the closed-form delay.
  const {reach}=require('./model');
  for(const alpha of [0,.3,.8])for(const width of [25,80,100]){
    const m=simulate({...base,ramp:0,alpha,width,center:140}),bars=reach(m);
    bars.forEach((b,i)=>{assert(b.percent>-1e-9);close(b.percent,bars[8-i].percent,1e-6);if(i&&i<=4)assert(b.percent>=bars[i-1].percent-1e-9)});
    close(bars.reduce((s,b)=>s+.4*b.percent,0),2*width*(1/Math.sqrt(1-alpha)-1),1e-6);
  }
  console.log('PASS reach of the slowing: symmetric, fading, never shortening, total delay');
}
// A syntax error in the shared evidence file would leave every page's comparison empty.
new (require('node:vm').Script)(require('node:fs').readFileSync(require('node:path').join(__dirname,'../evidence.js'),'utf8'));
console.log('PASS evidence file parses');

// Read the actual standalone demo, avoiding a second copy of its equations.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const source = fs.readFileSync(__dirname + '/index.html', 'utf8');
const code = source.split('<script>')[1].split('const $=')[0];
const simulate = require('node:vm').runInNewContext(code + '\nsimulate');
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
console.log('PASS GL-02 clock, event continuity, allocation and step response (81 settings)');

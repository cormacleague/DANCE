const fs=require('node:fs'), assert=require('node:assert/strict');
const {execFileSync:run}=require('node:child_process');
const {sharedJaw,jawCSV}=require('../gl03/model.js');
const code=fs.readFileSync(__dirname+'/../gl02/index.html','utf8').split('<script>')[1].split('const $=')[0];
const {simulate,movement}=require('node:vm').runInNewContext(code+';({simulate,movement})');
function near(x,y,e=1e-9){assert(Math.abs(x-y)<e,x+' vs '+y)}
const base={alpha:.5,center:140,width:80,omega:40,cost:1,duration:80,ramp:0};
const input=[],expected=[];
for(const alpha of [0,.5,.8])for(const center of [100,140,180])
for(const width of [25,80,100])for(const duration of [40,80,110]){
  const cost=duration===40?1:duration===80?3:8;
  const omega=width===25?20:width===80?40:65;
  const m=simulate({alpha,center,width,duration,cost,omega});
  input.push([omega,cost,...m.e].join(' '));
  for(const t of m.e){
    const d=m.at(t);
    expected.push(d.lip,d.lip,d.jaw,d.v);
  }
}
const tmp=fs.mkdtempSync(require('node:os').tmpdir()+'/dance-');
try{
  run(process.env.CXX||'c++',['-std=c++17',__dirname+'/events.cpp','-o',tmp+'/events']);
  const actual=run(tmp+'/events',[],{input:input.join('\n'),encoding:'utf8'}).trim().split(/\s+/).map(Number);
  assert.equal(actual.length,expected.length);
  actual.forEach((x,i)=>near(x,expected[i]));
}finally{fs.rmSync(tmp,{recursive:true,force:true})}
console.log('PASS 324 GL-01 / GL-02 event comparisons');
for(const [p,vals] of [[base,[50.50,3.015,16.75]],[{...base,alpha:0},[28.99,1.546,18.746]]]){
  const m=simulate(p);
  near(movement(m,0)[0],88.291,.001);
  vals.forEach((v,i)=>near(movement(m,1)[i],v,.006));
}
for(const p of [{...base,ramp:15},{...base,ramp:20,omega:65,duration:40,alpha:.8},{...base,ramp:1,omega:20}]){
  const m=simulate(p), fine=simulate(p,.025);
  near(m.at(m.physical(120-p.duration+p.ramp/2)).a,.5);
  for(let i=0;i<=m.e[3]+160;i+=2){
    near(m.at(i).z,fine.at(i).z,5e-5);
    near(m.at(i).v,fine.at(i).v,.003);
  }
}
console.log('PASS movement measures and ramp refinement');
for(const lag of [-100,-50,0,50,100])for(const duration of [50,100,150])for(const cost of [1,3,10]){
  const p={lag,duration,cost},m=sharedJaw(p);
  assert.equal(m.overlap,Math.max(0,duration-Math.abs(lag)));
  assert.equal(m.rows.filter(r=>r.lipOn&&r.tipOn).length,m.overlap);
  assert(lag?m.fitRMSE>.001:m.fitRMSE<1e-12);
  assert(m.fitRMSE<=m.fixedRMSE);
  let dot=0;
  for(const r of m.rows){
    near(r.upper+r.lower+r.jaw,r.lip);
    near(r.tongue+r.jaw,r.tip);
    near(r.lower,r.upper);
    near(cost*r.jaw,r.upper+r.tongue);
    near(r.fixed,r.lip/(1+2*cost));
    dot+=(r.jaw-r.fit)*r.lip;
  }
  near(dot,0);
  const response=1-(1+.04*duration)*Math.exp(-.04*duration);
  near(m.rows[120+duration].lip,6*response);
  near(m.rows[120+duration+lag].tip,4*response);
  assert.equal(jawCSV(p).split('\n').length,602);
}
console.log('PASS 45 GL-03 schedules, constraints, optimality and baselines');
// Exploratory scale comparison only. Hermes et al. (2008), Table 2, closing.
console.log('GL-02 second reference closure [mm/s, mm, 1/s, ms]',movement(simulate({...base,alpha:0}),1));
for(const [id,peak,mm,ms] of [['DM',128,5.2,68],['AH',114,5,70]]){
  console.log(id,'background [mm/s, mm, ratio of means in 1/s, ms]',peak,mm,peak/mm,ms);
}

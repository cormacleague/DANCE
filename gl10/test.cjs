// Held-out tests with settings chosen on "top cop". Pass marks are in docs/errors.md and were committed before the
// first run. node gl10/test.cjs [lock|grad] [trials], about two minutes for each model.
const M=require('./model.js'),G=require('./rival.js'),D=require('./detect.js'),E=require('../engine/dynamics.js'),{norms,RATES}=require('./batch.cjs');
const name=process.argv[2]??'lock',model={lock:M,grad:G}[name],trials=+(process.argv[3]??40),FIRST=5001;
if(!model||!Number.isInteger(trials)||trials<5)throw Error('Usage: node gl10/test.cjs [lock|grad] [trials], at least 5');
console.log(model.MODEL);
const mean=x=>x.reduce((a,b)=>a+b,0)/x.length,share=(rows,f)=>mean(rows.map(r=>+f(r))),median=x=>[...x].sort((a,b)=>a-b)[x.length>>1];
const data={},added={};
for(const phrase of ['top cop','top tock','taa kaa','taa kaa taa'])for(const rate of RATES){
  const norm=norms(phrase,{rate},4,model),runs=Array.from({length:trials},(_,i)=>model.simulate({phrase,rate,seed:FIRST+i},E,{step:1}));
  for(const [rule,find] of [['control',t=>D.byControl(t,norm)],['split',D.bySplit]]){
    const all=runs.map(r=>find(r.trial)),found=all.filter(f=>!f.summary.excluded).map(({rows})=>({
      intrusion:share(rows,r=>r.error==='intrusion'),reduction:share(rows,r=>r.error==='reduction'),substitution:share(rows,r=>r.error==='substitution'),
      error:share(rows,r=>r.error!=='none'),early:share(rows.slice(0,8),r=>r.error!=='none'),late:share(rows.slice(16),r=>r.error!=='none')}));
    data[[phrase,rate,rule]]=found;
    console.log([phrase,rate,rule,'kept '+found.length+' of '+trials,...['intrusion','reduction','substitution','early','late'].map(k=>k+' '+(found.length?mean(found.map(t=>t[k])).toFixed(3):'-'))].join('  '));
    if(phrase==='top cop'&&rule==='control'){
      // Height is compared with what the same articulator reaches in control phrases, where it is wanted.
      const x=all.flatMap((f,i)=>f.rows.filter(r=>r.error==='intrusion').map(r=>{const t=D.timing(runs[i].trial,r);return t&&{hold:t.otherPlateau,lag:t.onsetLag,wanted:t.wantedPlateau,below:norm[r.other].target.mean-t.otherHeight}})).filter(Boolean);
      added[rate]=x.length?{n:x.length,...Object.fromEntries(['hold','lag','wanted','below'].map(k=>[k,median(x.map(v=>v[k]))]))}:null;
    }
  }
}
// 95% interval from 4000 resamples of whole trials.
const u=(()=>{const z=M.normal(20261230);return n=>Math.floor((z()*1e6%1+1)%1*n)})();
function interval(sets,value){
  if(sets.some(s=>s.length<5))return null;
  const x=Array.from({length:4000},()=>value(sets.map(s=>s.map(()=>s[u(s.length)])))).sort((a,b)=>a-b);
  return [value(sets),x[100],x[3899]];
}
const of=(s,k)=>mean(s.map(t=>t[k])),get=(p,r,rule)=>data[[p,r,rule]],marks=[];
for(const rule of ['control','split']){
  for(const rate of RATES)marks.push(['1 intrusions above reductions, '+rate+', '+rule,interval([get('top tock',rate,rule)],([s])=>of(s,'intrusion')-of(s,'reduction'))]);
  marks.push(['2 intrusions rise from 80 to 120, '+rule,interval([80,120].map(r=>get('top tock',r,rule)),([a,b])=>of(b,'intrusion')-of(a,'intrusion'))]);
  marks.push(['3 errors build up at 120, '+rule,interval([get('top tock',120,rule)],([s])=>of(s,'late')-of(s,'early'))]);
}
marks.push(['4 more intrusions than top cop, split',interval(['top tock','top cop'].flatMap(p=>RATES.map(r=>get(p,r,'split'))),s=>mean(s.slice(0,3).map(x=>of(x,'intrusion')))-mean(s.slice(3).map(x=>of(x,'intrusion'))))]);
for(const rule of ['control','split']){
  marks.push(['5 more errors in taa kaa taa than in taa kaa, '+rule,interval(['taa kaa taa','taa kaa'].flatMap(p=>RATES.map(r=>get(p,r,rule))),s=>mean(s.slice(0,3).map(x=>of(x,'error')))-mean(s.slice(3).map(x=>of(x,'error'))))]);
  marks.push(['6 errors in taa kaa taa rise from 80 to 120, '+rule,interval([80,120].map(r=>get('taa kaa taa',r,rule)),([a,b])=>of(b,'error')-of(a,'error'))]);
}
for(const [label,x] of marks)console.log((x===null?'NO RESULT':x[1]>0?'PASS     ':'FAIL     ')+'  '+label+(x?'  '+x[0].toFixed(3)+' ['+x[1].toFixed(3)+', '+x[2].toFixed(3)+']':'  fewer than 5 trials kept'));
for(const rate of [80,120]){
  const a=added[rate],show=a?'hold '+a.hold.toFixed(0)+' ms, '+a.below.toFixed(1)+' mm lower, start '+a.lag.toFixed(0)+' ms later, intended hold '+a.wanted.toFixed(0)+' ms, n '+a.n:'none measured';
  console.log((a&&a.hold>=25&&a.hold<=50&&a.below>=2&&a.below<=6?'PASS     ':'FAIL     ')+'  7 added gesture in top cop, '+rate+'  '+show);
}

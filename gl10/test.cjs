// Held-out test: predict "top tock" with settings chosen on "top cop". Pass marks are in docs/errors.md and were
// committed before the first run. node gl10/test.cjs [trials], about a minute.
const M=require('./model.js'),D=require('./detect.js'),E=require('../engine/dynamics.js'),{norms,RATES}=require('./batch.cjs');
const trials=+(process.argv[2]??40),FIRST=5001;
if(!Number.isInteger(trials)||trials<5)throw Error('Usage: node gl10/test.cjs [trials], at least 5');
const mean=x=>x.reduce((a,b)=>a+b,0)/x.length,share=(rows,f)=>mean(rows.map(r=>+f(r)));
const data={};
for(const phrase of ['top cop','top tock'])for(const rate of RATES){
  const norm=norms(phrase,{rate}),runs=Array.from({length:trials},(_,i)=>M.simulate({phrase,rate,seed:FIRST+i},E,{step:1}));
  for(const [rule,find] of [['control',t=>D.byControl(t,norm)],['split',D.bySplit]]){
    const found=runs.map(r=>find(r.trial)).filter(f=>!f.summary.excluded).map(({rows})=>({
      intrusion:share(rows,r=>r.error==='intrusion'),reduction:share(rows,r=>r.error==='reduction'),substitution:share(rows,r=>r.error==='substitution'),
      early:share(rows.slice(0,8),r=>r.error!=='none'),late:share(rows.slice(16),r=>r.error!=='none')}));
    data[[phrase,rate,rule]]=found;
    console.log([phrase,rate,rule,'kept '+found.length+' of '+trials,...['intrusion','reduction','substitution','early','late'].map(k=>k+' '+(found.length?mean(found.map(t=>t[k])).toFixed(3):'-'))].join('  '));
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
for(const [name,x] of marks)console.log((x===null?'NO RESULT':x[1]>0?'PASS     ':'FAIL     ')+'  '+name+(x?'  '+x[0].toFixed(3)+' ['+x[1].toFixed(3)+', '+x[2].toFixed(3)+']':'  fewer than 5 trials kept'));

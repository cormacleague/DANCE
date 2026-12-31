// Tests of GRAD/2. Pass marks are in docs/errors.md and were committed before the first run.
// node gl10/test-compete.cjs new     marks 10 to 12, on pop tot
// node gl10/test-compete.cjs seen    marks 1 to 9, on phrases that had been seen or used for the settings
const C=require('./compete.js'),D=require('./detect.js'),E=require('../engine/dynamics.js'),M=require('./model.js');
const which=process.argv[2]??'new',FIRST=5001;
if(!['new','seen'].includes(which))throw Error('Usage: node gl10/test-compete.cjs [new|seen]');
const mean=x=>x.reduce((a,b)=>a+b,0)/x.length,median=x=>[...x].sort((a,b)=>a-b)[x.length>>1];
const u=(()=>{const z=M.normal(20261231);return n=>Math.floor((z()*1e6%1+1)%1*n)})();
// 95% interval from 4000 resamples of whole trials.
function interval(sets,value){
  if(sets.some(s=>s.length<5))return null;
  const x=Array.from({length:4000},()=>value(sets.map(s=>s.map(()=>s[u(s.length)])))).sort((a,b)=>a-b);
  return [value(sets),x[100],x[3899]];
}
const report=marks=>{for(const [label,x] of marks)console.log((x===null?'NO RESULT':x[1]>0?'PASS     ':'FAIL     ')+'  '+label+(x?'  '+x[0].toFixed(3)+' ['+x[1].toFixed(3)+', '+x[2].toFixed(3)+']':''))};
const of=(s,k)=>mean(s.map(t=>t[k]));
// One entry per kept trial and rule. Added gestures count chances, as in marks 8 and 9.
function measure(phrase,rate,place,watch,trials,options={}){
  const run=(ph,seed)=>C.simulate({phrase:ph,rate,seed},E,{place,watch,step:1,...options}),runs=Array.from({length:trials},(_,i)=>run(phrase,FIRST+i)),out={},sizes=[];
  let norm=null;
  if(!options.short)norm=D.norms(C.controls(phrase).flatMap((c,j)=>Array.from({length:4},(_,i)=>run(c,9000+100*j+i).trial)));
  const rules={...(norm&&{control:r=>D.byControl(r.trial,norm).rows}),split:r=>D.bySplit(r.trial).rows,
    plan:r=>C.tally(r,place).map(x=>({index:x.word,error:x.added&&x.missing?'substitution':x.added?'intrusion':x.missing?'reduction':'none'}))};
  for(const [rule,find] of Object.entries(rules)){
    out[rule]=[];
    for(const r of runs){
      const wanted=r.spots.filter(q=>q.place===place).map(q=>q.wanted),empty=wanted.includes('-');
      const rows=find(r).map(x=>{
        const more=x.error==='intrusion'||x.error==='substitution',less=x.error==='reduction'||x.error==='substitution',no=wanted[x.index]==='-';
        return {...x,open:!empty||no,held:!no,added:(!empty||no)&&more,missing:!no&&less};
      }),share=(set,f)=>set.length?mean(set.map(x=>+f(x))):0,bad=x=>x.added||x.missing;
      if(share(rows,bad)>=(rule==='split'?D.LIMIT.split:D.LIMIT.control))continue;
      out[rule].push({added:share(rows.filter(x=>x.open),x=>x.added),missing:share(rows.filter(x=>x.held),x=>x.missing),
        intrusion:share(rows,x=>x.added&&!x.missing),reduction:share(rows.filter(x=>x.held),x=>x.missing&&!x.added),
        error:share(rows,bad),early:share(rows.slice(0,8),bad),late:share(rows.slice(16),bad)});
      if(rule==='control')for(const x of rows)if(x.added&&!x.missing){const t=D.timing(r.trial,x);if(t)sizes.push([t.otherPlateau,norm[x.other].target.mean-t.otherHeight])}
    }
    console.log([phrase,rate,place?'last':'first',rule,'kept '+out[rule].length+' of '+trials,...['added','missing','intrusion','reduction','early','late'].map(k=>k+' '+(out[rule].length?of(out[rule],k).toFixed(3):'-'))].join('  '));
  }
  out.sizes=sizes;return out;
}
console.log(C.MODEL);
if(which==='new'){
  const rates=[85,100,115],get=(phrase,place)=>rates.map(r=>measure(phrase,r,place,'pt',60,{short:true}));
  const both=[get('pop tot',0),get('pop tot',1)],single=[get('top pop',0),get('pop pot',1)],marks=[];
  const avg=s=>mean(s.map(x=>of(x,'missing')));
  for(const rule of ['split','plan']){
    const pick=x=>x.map(r=>r[rule]),compare=(a,b)=>interval([...a,...b],s=>avg(s.slice(0,a.length))-avg(s.slice(a.length)));
    marks.push(['10 missing last consonants, pop tot above pop pot, '+rule,compare(pick(both[1]),pick(single[1]))]);
    marks.push(['11 missing consonants, pop tot above top pop and pop pot, '+rule,compare(both.flatMap(pick),single.flatMap(pick))]);
    marks.push(['12 pop tot, missing last above missing first, '+rule,compare(pick(both[1]),pick(both[0]))]);
  }
  report(marks);
}else{
  const rates=[80,104,120],get=(phrase,place,watch)=>Object.fromEntries(rates.map(r=>[r,measure(phrase,r,place,watch,40)])),marks=[];
  const cop=get('top cop',0,'tk'),tock=get('top tock',1,'pk'),taa=get('taa kaa',0,'tk'),three=get('taa kaa taa',0,'tk'),op=[get('top op',0,'tk'),get('cop op',0,'kt')];
  const all=(x,rule)=>rates.map(r=>x[r][rule]),avg=(s,k)=>mean(s.map(x=>of(x,k)));
  for(const rule of ['control','split']){
    for(const r of rates)marks.push(['1 top tock, intrusions above reductions, '+r+', '+rule,interval([tock[r][rule]],([s])=>of(s,'intrusion')-of(s,'reduction'))]);
    marks.push(['2 top tock, intrusions rise with rate, '+rule,interval([tock[80][rule],tock[120][rule]],([a,b])=>of(b,'intrusion')-of(a,'intrusion'))]);
    marks.push(['3 top tock, errors build up at 120, '+rule,interval([tock[120][rule]],([s])=>of(s,'late')-of(s,'early'))]);
    if(rule==='split')marks.push(['4 top tock above top cop, '+rule,interval([...all(tock,rule),...all(cop,rule)],s=>avg(s.slice(0,3),'intrusion')-avg(s.slice(3),'intrusion'))]);
    marks.push(['5 taa kaa taa above taa kaa, '+rule,interval([...all(three,rule),...all(taa,rule)],s=>avg(s.slice(0,3),'error')-avg(s.slice(3),'error'))]);
    marks.push(['6 taa kaa taa, errors rise with rate, '+rule,interval([three[80][rule],three[120][rule]],([a,b])=>of(b,'error')-of(a,'error'))]);
  }
  for(const [n,key,mine] of [[8,'added','added'],[9,'missing','reduction']])for(const rule of ['control','split','plan'])
    marks.push([n+' '+key+' per chance, top cop above top op and cop op, '+rule,interval([...all(cop,rule),...op.flatMap(x=>all(x,rule))],s=>avg(s.slice(0,3),mine)-avg(s.slice(3),mine))]);
  report(marks);
  for(const r of [80,120]){const s=cop[r].sizes;console.log('7 top cop, '+r+'  hold '+median(s.map(x=>x[0])).toFixed(0)+' ms, '+median(s.map(x=>x[1])).toFixed(1)+' mm lower, n '+s.length)}
}

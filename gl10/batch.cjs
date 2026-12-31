// Repeats phrases at three rates, measures them with both error rules, and prints a table.
// node gl10/batch.cjs [trials]              movement measured with both rules, as CSV
// node gl10/batch.cjs --rival [trials]      the same for the rival model
// node gl10/batch.cjs --clocks [trials]      clock slips alone, for the default and four changed models
// node gl10/batch.cjs --phases top_cop 120 1 noise-free clock phases and events, as JSON for check.py
// node gl10/batch.cjs --trial top_cop 120 1  one trial's movement, as CSV for the EMA viewer
const M=require('./model.js'),G=require('./rival.js'),D=require('./detect.js'),E=require('../engine/dynamics.js');
const RATES=[80,104,120], mean=x=>x.reduce((a,b)=>a+b,0)/x.length;
const median=x=>{const s=[...x].sort((a,b)=>a-b),i=s.length>>1;return s.length%2?s[i]:(s[i-1]+s[i])/2};
function norms(phrase,settings,trials=4,model=M){
  const [,,common,final]=M.phrases[phrase],pair=phrase==='top op'?['top top','op op (tip)']:phrase==='cop op'?['cop cop','op op (body)']:final?['top top (final)','tock tock']:common?['top top','cop cop']:['taa taa','kaa kaa'];
  return D.norms(pair.flatMap((c,j)=>Array.from({length:trials},(_,i)=>model.simulate({...settings,phrase:c,seed:9000+100*j+i},E,{step:1}).trial)));
}
function condition(phrase,rate,trials,settings={},first=1,model=M){
  const s={...settings,rate},norm=norms(phrase,s,4,model),runs=Array.from({length:trials},(_,i)=>model.simulate({...s,phrase,seed:first+i},E,{step:1}));
  const out={phrase,rate};
  for(const [rule,find] of [['control',t=>D.byControl(t,norm)],['split',D.bySplit]]){
    const found=runs.map(r=>find(r.trial));
    for(const [set,list] of [['all',found],['kept',found.filter(f=>!f.summary.excluded)]]){
      const rows=list.flatMap(f=>f.rows),share=k=>rows.length?rows.filter(r=>r.error===k).length/rows.length:NaN;
      out[rule+'_'+set]={trials:list.length,intrusion:share('intrusion'),reduction:share('reduction'),substitution:share('substitution')};
    }
    // By repetition of the phrase, from kept trials.
    out[rule+'_course']=Array.from({length:12},(_,k)=>mean(found.filter(f=>!f.summary.excluded).flatMap(f=>f.rows.slice(2*k,2*k+2).map(r=>+(r.error!=='none')))));
    if(rule==='control'){
      const times=runs.flatMap((r,i)=>found[i].rows.filter(x=>x.error==='intrusion').map(x=>D.timing(r.trial,x))).filter(Boolean);
      out.timing={n:times.length,...(times.length&&Object.fromEntries(Object.keys(times[0]).map(k=>[k,median(times.map(t=>t[k]))])))};
      const rows=found.flatMap(f=>f.rows),avg=x=>x.length?mean(x):null;
      out.heights=Object.fromEntries(Object.keys(norm).map(k=>[k,{control:norm[k].target.mean,
        wanted:avg(rows.filter(x=>x.target===k&&!x.reduction).map(x=>x.targetHeight)),added:avg(rows.filter(x=>x.other===k&&x.intrusion).map(x=>x.otherHeight))}]));
    }
  }
  const clock=runs.flatMap(r=>model.tally(r));
  out.clock={intrusion:mean(clock.map(c=>+(c.added&&!c.missing))),reduction:mean(clock.map(c=>+(c.missing&&!c.added))),substitution:mean(clock.map(c=>+(c.added&&c.missing)))};
  return out;
}
// Goldstein et al. (2007) count errors per measured articulator, two per word, so `course` halves the word counts.
function course(settings,trials){
  const t=Array.from({length:trials},(_,i)=>M.tally(M.clocks({...settings,repetitions:12,seed:i+1},4)));
  return Array.from({length:12},(_,k)=>mean(t.flatMap(x=>x.slice(2*k,2*k+2)).map(w=>(w.added+w.missing)/2)));
}
// Clock slips alone. Early and late are the shares of words with any slip in repetitions 1 to 4 and 9 to 12.
function slips(settings,trials){
  const t=Array.from({length:trials},(_,i)=>M.tally(M.clocks({...settings,repetitions:12,seed:i+1},4))),all=t.flat(),share=(x,f)=>mean(x.map(w=>+f(w))),any=w=>w.added||w.missing;
  return {intrusion:share(all,w=>w.added&&!w.missing),reduction:share(all,w=>w.missing&&!w.added),substitution:share(all,w=>w.added&&w.missing),
    early:share(all.filter(w=>w.word<8),any),late:share(all.filter(w=>w.word>=16),any)};
}
const VARIANTS={default:{},'constant pull':{growth:0},'no build-up':{build:0},'steady pull':{vary:0},'no shared consonant':{phrase:'taa kaa'}};
module.exports={condition,norms,slips,course,RATES,VARIANTS};
if(require.main===module){
  const a=process.argv.slice(2),mode=a[0]?.startsWith('--')?a.shift():'',f=v=>v==null||Number.isNaN(v)?'':typeof v==='number'?+v.toFixed(3):v;
  const print=row=>console.log(row.map(f).join(','));
  if(mode==='--trial'||mode==='--phases'){
    const s={phrase:(a[0]??'top_cop').replaceAll('_',' '),rate:+(a[1]??120),seed:+(a[2]??1)};
    if(mode==='--phases'){const s0={...s,noise:0,apart:1.5,vary:0,scatter:0},r=M.clocks(s0,1);console.log(JSON.stringify({settings:r.p,phases:r.phases,events:r.events}))}
    else{
      const r=M.simulate(s,E),{dt,channels:c}=r.trial;
      print(['time_ms','TT_mm','TD_mm','LC_mm']);c.TT.forEach((v,i)=>print([i*dt,v,c.TD[i],r.rows[i].tasks[0].z]));
    }
  }else if(['','--rival','--clocks'].includes(mode)){
    const trials=+(a[0]??(mode==='--clocks'?200:10));
    if(!Number.isInteger(trials)||trials<1)throw Error('Usage: node gl10/batch.cjs [--rival|--clocks] [trials]');
    if(mode==='--clocks'){
      print(['model','phrases_per_min','intrusion','reduction','substitution','early','late']);
      for(const [name,v] of Object.entries(VARIANTS))for(const rate of RATES)print([name,rate,...Object.values(slips({...v,rate},trials))]);
    }else{
      print(['phrase','phrases_per_min','rule','kept','of','intrusion','reduction','substitution','early','late','onset_lag_ms','wanted_hold_ms','added_hold_ms','wanted_mm','added_mm']);
      for(const phrase of ['top cop','cop top','taa kaa'])for(const rate of RATES){
        const r=condition(phrase,rate,trials,{},1,mode?G:M),t=r.timing;
        for(const rule of ['control','split']){
          const k=r[rule+'_kept'],c=r[rule+'_course'];
          print([phrase,rate,rule,k.trials,trials,k.intrusion,k.reduction,k.substitution,mean(c.slice(0,4)),mean(c.slice(8)),
            ...(rule==='control'?[t.onsetLag,t.wantedPlateau,t.otherPlateau,t.wantedHeight,t.otherHeight]:Array(5).fill(''))]);
        }
      }
    }
  }else throw Error('Unknown option '+mode);
}

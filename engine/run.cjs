// node engine/run.cjs file.json > traces.csv
// Accepts a coupling graph, a score, or a saved GL-02 or GL-03 run.
// --plan prints settled phases for a graph. --score prints the score itself.
const E=require('./dynamics.js'), P=require('./planner.js');
const args=process.argv.slice(2), flags=args.filter(a=>a.startsWith('--')), files=args.filter(a=>!a.startsWith('--'));
if(files.length!==1||flags.some(f=>!['--score','--plan'].includes(f)))throw Error('Usage: node engine/run.cjs [--plan | --score] file.json');
let data=JSON.parse(require('node:fs').readFileSync(files[0],'utf8'));
const lab={'GL-02/0.1':'GL-02','GL-02/0.2':'GL-02','GL-03/1':'GL-03'}[data.model];
if(lab)data=E.convert[lab](data.parameters);
let planned;
if(data.schema===P.SCHEMA){
  const {score,lag_deg,...rest}=P.plan(data);
  planned={...rest,lag_deg:Object.fromEntries(data.oscillators.map((o,i)=>[o.id,lag_deg[i]]))};
  data=score;
}
if(flags.includes('--plan')){
  if(!planned)throw Error('--plan needs a coupling graph');
  console.log(JSON.stringify(planned,null,2));
}else console.log(flags.includes('--score')?JSON.stringify(E.normalize(data),null,2):E.csv(E.run(data)));

// node engine/run.cjs score.json > traces.csv
// Also accepts saved GL-02 and GL-03 runs. Add --score to print the score itself.
const E=require('./dynamics.js');
const args=process.argv.slice(2), asScore=args.includes('--score');
const files=args.filter(a=>a!=='--score');
if(files.length!==1)throw Error('Usage: node engine/run.cjs [--score] score.json');
let data=JSON.parse(require('node:fs').readFileSync(files[0],'utf8'));
const lab={'GL-02/0.1':'GL-02','GL-02/0.2':'GL-02','GL-03/1':'GL-03'}[data.model];
if(lab)data=E.convert[lab](data.parameters);
console.log(asScore?JSON.stringify(E.normalize(data),null,2):E.csv(E.run(data)));

const {sharedJaw,jawCSV}=require('./model.js');
const files=process.argv.slice(2);
if(files.length){
  for(const [i,file] of files.entries()){
    const {model,parameters:p}=JSON.parse(require('node:fs').readFileSync(file,'utf8'));
    if(!['GL-03/1','GL-03/2'].includes(model)||!['lag','duration','cost'].every(k=>Number.isInteger(p[k])))throw Error('Invalid GL-03 run');
    console.log(jawCSV(p).split('\n').slice(i?1:0).join('\n'));
  }
}else{
  console.log('lag_ms,overlap_ms,fixed_rmse_mm,refit_rmse_mm,refit_share');
  for(const lag of [-50,0,50]){
    const r=sharedJaw({lag});
    console.log([lag,r.overlap,r.fixedRMSE,r.fitRMSE,r.share].join(','));
  }
}

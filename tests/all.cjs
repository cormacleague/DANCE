'use strict';
// Runs the checks listed in .github/workflows/checks.yml, a few at a time.
// node tests/all.cjs            numerical checks
// node tests/all.cjs --browser  browser tests too (needs Playwright and Chromium)
const fs=require('node:fs'), os=require('node:os'), path=require('node:path'), {spawn}=require('node:child_process');
const root=path.join(__dirname,'..'), browser=process.argv.includes('--browser');
const list=[...fs.readFileSync(path.join(root,'.github/workflows/checks.yml'),'utf8').matchAll(/^\s*- run: ((?:node|python) \S+\.(?:cjs|py).*)$/gm)]
  .map(m => m[1].trim()).filter(c => browser || !/(browser|worker|voices|navigation)\.py/.test(c));
if(!list.length) throw Error('No checks found in checks.yml');
const queue=[...list], failed=[];
function next(){
  const command=queue.shift();
  if(!command) return Promise.resolve();
  return new Promise(done => {
    const [tool,...args]=command.split(' ');
    const child=spawn(tool==='node' ? process.execPath : process.env.PYTHON||'python3',args,{cwd:root});
    let output='', ended=false;
    const end=ok => {
      if(ended) return;
      ended=true;
      console.log((ok ? 'ok    ' : 'FAIL  ')+command);
      if(!ok){ failed.push(command); console.log(output.trimEnd()); }
      done();
    };
    child.stdout.on('data',d => output+=d);
    child.stderr.on('data',d => output+=d);
    child.on('error',e => { output+=e.message; end(false); });
    child.on('close',code => end(code===0));
  }).then(next);
}
const workers=Math.max(1,Math.min(6,os.cpus().length-1));
Promise.all(Array.from({length:workers},next)).then(() => {
  console.log(failed.length ? `${failed.length} of ${list.length} checks failed` : `PASS all ${list.length} checks`);
  process.exitCode=failed.length ? 1 : 0;
});

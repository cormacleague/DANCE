'use strict';
// Adds a report to feedback/log.js, after you have read it. Give it a GitHub issue:
//   gh api repos/cormacleague/DANCE/issues/NUMBER | node feedback/add.cjs
// or a report that someone sent, as text:
//   node feedback/add.cjs < report.txt
// --author marks a report by the author of DANCE: it takes no name and does not count as a judgment by someone else.
// node feedback/add.cjs --check  only checks the log.
const fs=require('node:fs'),path=require('node:path'),F=require('./form.js'),languages=require('./words.js');
const file=path.join(__dirname,'log.js'),now=fs.readFileSync(file,'utf8');
function check(log){
  const seen=new Set();
  for(const e of log){
    const {issue,date,items,...rest}=e,at='Report '+(issue??date)+': ';
    if(!/^\d{4}-\d\d-\d\d$/.test(date))throw Error(at+'invalid date');
    if(issue!==undefined&&(!Number.isInteger(issue)||issue<1||seen.has(issue)))throw Error(at+'invalid or repeated issue');
    seen.add(issue);
    if(e.author!==undefined&&(e.author!==true||e.credit))throw Error(at+'an author report has no name');
    F.read(JSON.stringify({format:F.FORMAT,...rest,items}),languages);
    for(const x of items){
      if(!Object.hasOwn(F.STATUS,x.status))throw Error(at+'invalid status');
      if(x.status!=='new'&&!x.reply)throw Error(at+'say in `reply` what came of it');
      if(x.link&&!x.link.startsWith('https://github.com/cormacleague/DANCE/'))throw Error(at+'invalid link');
    }
  }
}
function add(log,text,today,author=false){
  let issue,date=today,body=text;
  try{const x=JSON.parse(text);if(Number.isInteger(x.number)&&typeof x.body==='string'){if(x.pull_request)throw Error('This is a pull request');issue=x.number;date=x.created_at.slice(0,10);body=x.body}}catch(e){if(!(e instanceof SyntaxError))throw e}
  const {credit,...report}=F.read(body,languages);
  if(report.unlisted)throw Error('This person wants the report kept off the website. The log is published, so leave it out. Read it in the issue instead');
  const next=[...log,{...(issue&&{issue}),date,...(author?{author}:credit&&{credit}),...report}];check(next);return next;
}
const write=log=>now.replace(/const FeedbackLog=\[[\s\S]*?\];\n(?=if)/,()=>'const FeedbackLog=['+(log.length?'\n'+log.map(e=>JSON.stringify(e)).join(',\n')+'\n':'')+'];\n');
module.exports={add,check,write};
if(require.main===module){
  const log=require('./log.js');
  if(process.argv[2]==='--check'){check(log);console.log('PASS '+log.length+' reports in the feedback log')}
  else{const next=add(log,fs.readFileSync(0,'utf8'),new Date().toISOString().slice(0,10),process.argv[2]==='--author');fs.writeFileSync(file,write(next));console.log('Added. Read it in feedback/log.js:\n'+JSON.stringify(next.at(-1),null,1))}
}

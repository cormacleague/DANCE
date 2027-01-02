'use strict';
// Notes in feedback/log.js that a report came in, after you have read it: the date, the language, and the name if the person gave one. What they
// said stays out, because that file is published. Give it a GitHub issue:
//   gh api repos/cormacleague/DANCE/issues/NUMBER | node feedback/add.cjs
// or a report that someone sent, as text:
//   node feedback/add.cjs < report.txt
// node feedback/add.cjs --check  only checks the log.
const fs=require('node:fs'),path=require('node:path'),F=require('./form.js'),languages=require('./words.js');
const file=path.join(__dirname,'log.js'),now=fs.readFileSync(file,'utf8'),FIELDS=['issue','date','language','page','credit'];
function check(log){
  const seen=new Set();
  for(const e of log){
    const {issue,date,language,page,credit}=e,at='Report '+(issue??date)+': ';
    for(const k of Object.keys(e))if(!FIELDS.includes(k))throw Error(at+k+' does not belong in the log');
    if(!/^\d{4}-\d\d-\d\d$/.test(date))throw Error(at+'invalid date');
    if(issue!==undefined&&(!Number.isInteger(issue)||issue<1||seen.has(issue)))throw Error(at+'invalid or repeated issue');
    seen.add(issue);
    if(!Object.hasOwn(languages,language)||!['feedback','gl04','gl10'].includes(page))throw Error(at+'invalid language or page');
    if(credit!==undefined&&(typeof credit!=='string'||!credit.trim()||credit.length>F.MAX.credit))throw Error(at+'invalid name');
  }
}
function add(log,text,today){
  let issue,date=today,body=text;
  try{const x=JSON.parse(text);if(Number.isInteger(x.number)&&typeof x.body==='string'){if(x.pull_request)throw Error('This is a pull request');issue=x.number;date=x.created_at.slice(0,10);body=x.body}}catch(e){if(!(e instanceof SyntaxError))throw e}
  const {credit,language,page}=F.read(body,languages),next=[...log,{...(issue&&{issue}),date,language,page,...(credit&&{credit})}];check(next);return next;
}
const write=log=>now.replace(/const FeedbackLog=\[[\s\S]*?\];\n(?=if)/,()=>'const FeedbackLog=['+(log.length?'\n'+log.map(e=>JSON.stringify(e)).join(',\n')+'\n':'')+'];\n');
module.exports={add,check,write};
if(require.main===module){
  const log=require('./log.js');
  if(process.argv[2]==='--check'){check(log);console.log('PASS '+log.length+' reports noted')}
  else{const next=add(log,fs.readFileSync(0,'utf8'),new Date().toISOString().slice(0,10));fs.writeFileSync(file,write(next));console.log('Added. Read it in feedback/log.js:\n'+JSON.stringify(next.at(-1),null,1))}
}

'use strict';
// Makes feedback/words.js: the words to try on the vocal tract page with their IPA, so that the feedback page needs no dictionaries.
// node feedback/build.cjs          writes it
// node feedback/build.cjs --check  checks that it is up to date
const fs=require('node:fs'),path=require('node:path'),D=require('../gl04/demos.js'),P=require('../text/pronounce.js');
const app=fs.readFileSync(path.join(__dirname,'../gl04/app.js'),'utf8'),from=app.indexOf('const languages={'),to=app.indexOf('\n};',from);
const languages=new Function('Pronounce',app.slice(from,to)+'\n};return languages')(P);
const lines=Object.entries(D).map(([lang,list])=>{
  const {name,file,look}=languages[lang],words=file&&require(path.join(__dirname,'../gl04',file.replace(/\?.*/,'')));
  return [name,JSON.stringify(lang)+':'+JSON.stringify({name,words:list.map(([word,,,ipa])=>{const x=ipa??look(word,words)[0];return [word,P.write(P.read(x.ipa??x,lang))]})})];
}).sort((a,b)=>a[0].localeCompare(b[0],'en')).map(x=>x[1]);
const text='// Made by feedback/build.cjs from gl04/demos.js. Each word with its IPA.\nconst FeedbackWords={\n'+lines.join(',\n')+'};\nif(typeof module!==\'undefined\')module.exports=FeedbackWords;\n';
const out=path.join(__dirname,'words.js');
if(process.argv[2]==='--check'){if(fs.readFileSync(out,'utf8')!==text)throw Error('Run node feedback/build.cjs');console.log('PASS '+lines.length+' languages in feedback/words.js')}
else fs.writeFileSync(out,text);

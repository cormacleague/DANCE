'use strict';
// Every language on the vocal tract page says what its model rests on. This checks form, not whether the claims are true.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8'),S=require('../text/sources.js');
const page=read('gl04/index.html'),app=read('gl04/app.js'),docs=['text','vowels','pitch','tract-link'].map(f=>read('docs/'+f+'.md')).join('\n');
const langs=[.../<select id="language"[^]*?<\/select>/.exec(page)[0].matchAll(/value="(\w+)"/g)].map(m=>m[1]);
assert.deepEqual(Object.keys(S).sort(),langs.slice().sort());
let links=0;
for(const lang of langs){
  const {voice,rows,ours}=S[lang];assert(voice&&ours,lang);assert(rows.length>1,lang);
  assert(new RegExp('^  '+lang+':\\{name:','m').test(app),lang+' is on the page');
  const all=rows.flatMap(([name,text])=>{assert(name&&text,lang);return [...text.matchAll(/\]\(([^)\s]+)\)/g)].map(m=>m[1])});
  assert(all.some(a=>a.startsWith('https://')||a.startsWith('http://')),lang+' cites something');
  for(const a of all){
    links++;
    if(a.startsWith('../')){assert(fs.existsSync(path.join(root,'gl04',a)),a);continue}
    new URL(a);assert(docs.includes(a),lang+': '+a+' is explained in the docs');
  }
  for(const t of [voice,ours,...rows.map(r=>r[1])])assert.equal((t.replace(/\]\([^)\s]+\)/g,'').match(/\*/g)??[]).length%2,0,t);
}
console.log('PASS sources: '+langs.length+' languages, '+links+' links, each one also in the docs');

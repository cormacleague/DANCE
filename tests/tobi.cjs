'use strict';
// Checks the ToBI labels of Prosody Studio against the plan they describe. Sources are in docs/prosody.md.
// This verifies the translation. It does not show that a trained labeler would write the same.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const F=require('../text/phrase.js'),T=require('../text/tobi.js'),read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const LANGS=Object.keys(F.EXAMPLES),make=(lang,i,more={})=>{const p=F.plan({lang,...structuredClone(F.EXAMPLES[lang][i]),...more});return {p,...T.label(p,F.tuneOf(lang,p.prosody))}};
const row=x=>x.tones.map(t=>t.label).join(' '),numbers=x=>x.breaks.map(b=>b.label).join('');
// What each system allows, from its guide.
const INVENTORY={en:/^(H\*|L\*|L\+H\*|L-L%|H-H%|L-H%|H-)$/,es:/^(H\*|L\*|L\+H\*|L\+>H\*|L%|H%|HH%|LH%|H-)$/,de:/^(L\*\+H|L\+H\*|!?H\*|L\*|L-%|H-\^H%|H-%|L-H%|H-|L-)$/,el:/^(>?L\*\+H|L\+H\*|H\*|L\*|L-L%|H-L%|H-H%|L-H%|H-|L-)$/,fr:/^(aL|Hi|L|H\*|L\* L%|H\* H%)$/,ko:/^(L|H|\+H|L\+|Ha|L%|H%)$/,ja:/^(%L|H-|H\*\+L|L%|H%|L%H%)$/,zh:/^%(reset|q-raise|e-prom|compressed)$/};
let count=0,long=0;
for(const lang of LANGS)F.EXAMPLES[lang].forEach((x,i)=>{
  const n=x.words.length,sets=[x.breaks,x.breaks.map((_,j)=>j%3),x.breaks.map((_,j)=>(j+1)%3),x.breaks.map((_,j)=>(j+2)%3)];
  for(const prosody of Object.keys(F.PROSODY).filter(p=>F.allowed(lang,p)))for(const breaks of prosody===lang?i?sets.slice(0,1):sets:i?[]:sets.slice(1,2))for(const question of [false,true])for(let f=-1;f<n;f++)for(const after of F.tuneOf(lang,prosody)==='ko'?['join','keep']:['join']){
    let made;try{made=make(lang,i,{prosody,breaks,question,focus:f<0?null:f,after})}catch(e){if(!/limit is 6 s/.test(e.message))throw e;long++;continue}
    const {p,own,tones,breaks:B}=made,at=JSON.stringify({lang,i,prosody,breaks,question,f,after})+' '+tones.map(t=>t.syllable+t.label).join(' ');count++;
    for(const t of tones){assert(INVENTORY[own].test(t.label),at);assert(t.syllable>=0&&t.syllable<p.ipa.length,at);assert(/\.$/.test(t.why)&&t.cites.length,at)}
    assert.equal(new Set(tones.map(t=>t.syllable+t.edge+t.label)).size,tones.length,at);
    assert.equal(B.length,n);B.forEach((b,j)=>{assert(b.why&&b.cites.length,at);if(j<n-1)assert.equal(+b.label>=2,p.breaks[j]>0,at)});
    if(own==='zh')continue;
    // Every big group has one label at its end, and it goes the way of the model's last target. German H-% and L-% stand for both groups at once. No group has more than one.
    p.phrases.forEach(q=>{
      const ends=tones.filter(t=>t.syllable>=q.from&&t.syllable<=q.to&&t.edge==='end'&&!/^(Ha)$/.test(t.label)),last=p.tones.filter(t=>t.syllable===q.to&&/%$/.test(t.name)).at(-1);
      assert(ends.length<=1,at);assert(ends.every(t=>t.syllable===q.to),at);
      if(q.end===2)assert(/%$/.test(ends[0]?.label),at);else assert(own==='ja'||!/%$/.test(ends[0]?.label??''),at);
      if(q.end===2&&last)assert.equal(ends[0].label.replace('-%','%').at(-2),last.name[0],at);
    });
    // Accents stand on stressed syllables that carry a target, one for each, and none follow the focus in its big group.
    if(own==='en'||own==='es'||own==='el'||own==='de'){
      const marked=tones.filter(t=>t.edge==='mid').map(t=>t.syllable);assert.deepEqual(marked,p.tones.filter(t=>/\*/.test(t.name)).map(t=>t.syllable).sort((a,b)=>a-b),at);assert(marked.every(k=>p.heavy[k]),at);
      if(f>=0&&!question){const mine=marked.filter(k=>p.owner[k]===f);assert(mine.length,at);const mark=tones.find(t=>t.edge==='mid'&&t.syllable===mine.at(-1));assert.equal(mark.label,'L+H*',at)}
    }
    if(own==='ja')assert.equal(tones.filter(t=>t.label==='H*+L').length,p.tones.filter(t=>t.name==='L'&&t.lag).length,at);
  }
});
assert(count>400&&long<count/10,count+' '+long);
// The plain cases, written out.
assert.equal(row(make('en',0)),'H* H* H* L-L%');assert.equal(numbers(make('en',0)),'0101004');
assert.equal(row(make('en',0,{question:true})),'H* H* L* H-H%');assert.equal(row(make('en',2,{focus:0})),'L+H* L-L%');
assert.equal(row(make('es',0)),'L+>H* L+>H* L+H* L%');assert.equal(row(make('es',0,{question:true})),'L+>H* L+>H* L* HH%');
assert.equal(row(make('el',0)),'L* H- L*+H H* L-L%');assert.equal(numbers(make('el',0)),'00213');assert.equal(numbers(make('el',0,{breaks:[0,1,0,0]})),'02013'); // μου goes with one neighbor or the other.
assert.equal(row(make('de',0)),'L*+H L*+H !H* L-%');assert.equal(row(make('de',0,{focus:0})),'L+H* L-%');assert.equal(row(make('de',1,{question:true,focus:1})),'L* H-^H%');assert.equal(row(make('de',2,{breaks:[0,0,2,0]})),'L*+H L*+H H* H-% L+H* L-%');assert.equal(numbers(make('de',1,{breaks:[0,1,0]})),'1314');
assert.equal(row(make('el',1,{focus:0})),'L+H* L-L%');assert.equal(row(make('el',1,{question:true,focus:0})),'L* H-L%');assert.equal(row(make('el',1,{question:true})),'L*+H L* H-L%');assert.equal(row(make('el',0,{breaks:[0,0,2,0]})).slice(0,7),'L* H-H%');
assert.equal(row(make('fr',0)),'aL H* aL H* aL Hi L* L%');assert.equal(numbers(make('fr',0)),'22014');
assert.equal(row(make('ko',0)),'L +H L+ Ha L +H L+ Ha L +H L%');assert.equal(numbers(make('ko',0)),'223');assert(row(make('ko',2)).startsWith('H +H L+ Ha'));
assert.equal(row(make('ja',0)),'H*+L L% H*+L L% H*+L L% H*+L L%');assert(row(make('ja',2)).startsWith('%L H- H*+L L%'));assert.equal(numbers(make('ja',0)),'2223');
assert.equal(row(make('zh',0)),'%reset');assert.equal(row(make('zh',0,{focus:1})),'%reset %e-prom %compressed');assert.equal(row(make('zh',0,{question:true})),'%q-raise');assert.equal(numbers(make('zh',0)),'115');
// Borrowed prosody brings its own labels, and strict timing keeps those of the words.
assert.equal(make('en',0,{prosody:'es'}).own,'es');assert.equal(make('en',0,{prosody:'even'}).own,'en');
// Every source is in the docs and in the list of references on the page.
const docs=read('docs/prosody.md'),refs=read('evidence.js'),urls=new Set();
for(const lang of LANGS)for(const i of [0,1,2])for(const t of [...make(lang,i).tones,...make(lang,i).breaks,T.SYSTEMS[lang]])for(const c of t.cites)urls.add(c.url);
for(const u of urls){assert(docs.includes(u),u);assert(refs.includes(u),u)}
console.log('PASS ToBI labels: '+count+' sentences in '+LANGS.length+' systems, '+urls.size+' sources');

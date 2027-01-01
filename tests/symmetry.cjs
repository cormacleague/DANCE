'use strict';
// The phonemes behind the charts, the symmetry score, and what the pages say of it.
const assert=require('node:assert/strict'),D=require('../charts/data.js'),P=require('../charts/phonemes.js'),Y=require('../charts/symmetry.js'),fs=require('node:fs'),path=require('node:path');
const list=s=>s?s.split(' ').map(x=>[x]):[],near=(a,b)=>assert(Math.abs(a-b)<1e-9,a+' is not '+b);
// Scores worked out by hand. Three places, two rows: 3 of 3 partners, then 2, then 0.
const stops=s=>Y.consonants(list(s)).find(g=>g.title==='Stops');
near(stops('p t k b d ɡ').score,1);near(stops('p t k b d').score,2/3);near(stops('p t ɡ').score,0);assert.equal(stops('p t k'),undefined);
const v=s=>Y.vowels(list(s));near(v('i u e o a').find(g=>/Front/.test(g.title)).score,1);near(v('i iː u uː a').find(g=>/sets/.test(g.title)).score,2/3);
// A dental stop lines up with an alveolar nasal, unless the language has both places.
assert.equal(Y.consonants(list('t̪ d̪ n')).at(-1).room,1);assert.equal(Y.consonants(list('t̪ t n̪ n')).at(-1).room,2);
assert.equal(Y.consonants(list('p b f v s z'))[1].columns[0],'labial');
// Every choice names a sound that its chart has, and every phoneme can be placed.
for(const [lang,t] of Object.entries(P.VARIANTS)){const have=new Set([...D[lang].c,...D[lang].v].map(x=>x[0].normalize('NFC')));for(const x of t.split(' '))assert(have.has(x.split('=')[0].normalize('NFC')),lang+' has no '+x)}
const scores={};
for(const [lang,d] of Object.entries(D)){
  const r=Y.of(d,lang),p=P.phonemes(d,lang);scores[lang]=r;
  for(const k of ['phonemes','phones'])assert(r[k].score>=0&&r[k].score<=1,lang);
  // No phoneme is itself a variant, and every sound on the chart is somewhere.
  for(const [s] of [...p.c,...p.v])assert.equal(P.phoneme(s,lang),s,lang+' '+s);
  const g=P.groups(d,lang),seen=[...g.c.values(),...g.v.values()].flat().length,left=[...d.c,...d.v].filter(([s])=>{const q=P.phoneme(s,lang);return !q||q.includes('+')}).length;
  assert.equal(seen+left,d.c.length+d.v.length,lang);assert(p.c.length+p.v.length<=d.c.length+d.v.length,lang);
}
const names=p=>p.map(x=>x[0]).sort().join(' ');
assert.equal(names(P.phonemes(D.zh,'zh').v),'a i u y ə');assert.equal(names(P.phonemes(D.es,'es').v),'a e i o u');
// As the page says: each language is more symmetrical than the average of 200 random systems of its size, made from the phonemes of all.
let z=7;const rnd=()=>{z=(z*1664525+1013904223)>>>0;return (z+1)/2**32};let checked=0;
for(const kind of ['c','v']){
  const f=kind==='c'?Y.consonants:Y.vowels,all=Object.entries(D).map(([l,d])=>[l,P.phonemes(d,l)[kind]]),n=new Map();for(const [,p] of all)for(const [s] of p)n.set(s,(n.get(s)??0)+1);
  for(const [lang,p] of all){
    const real=Y.pool(f(p));if(real===null)continue;let sum=0,m=0;
    for(let i=0;i<200;i++){const q=Y.pool(f([...n].map(([s,c])=>[s,rnd()**(1/c)]).sort((a,b)=>b[1]-a[1]).slice(0,p.length).map(([s])=>[s])));if(q!==null){sum+=q;m++}}
    assert(real>sum/m,lang+' '+kind+' '+real+' against '+sum/m);checked++;
  }
}
const mean=k=>Object.values(scores).reduce((a,r)=>a+r.phonemes[k],0)/Object.keys(scores).length;assert(mean('vowels')>mean('consonants'));
// The page names the two that reach 100.
const page=fs.readFileSync(path.join(__dirname,'../gl12/index.html'),'utf8');for(const l of ['mi','pjt']){assert.equal(scores[l].phonemes.score,1);assert(page.includes(D[l].name),l)}
assert(fs.readFileSync(path.join(__dirname,'../docs/phonemes.md'),'utf8').includes(P.rows(D).join('\n')),'The table in docs/phonemes.md is not that of charts/phonemes.js');
const doc=fs.readFileSync(path.join(__dirname,'../docs/symmetry.md'),'utf8');assert(doc.includes(Math.round(100*mean('vowels'))+' against '+Math.round(100*mean('consonants'))+' on ours'));
console.log('PASS symmetry: '+Object.keys(scores).length+' languages, '+checked+' systems against chance, means '+Math.round(100*mean('consonants'))+' and '+Math.round(100*mean('vowels')));

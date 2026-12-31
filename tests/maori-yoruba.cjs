'use strict';
// Checks Maori and Yoruba spelling, vowels, lengths, double stops, and tones. Numbers and sources: docs/text.md, docs/vowels.md and docs/pitch.md.
// It says nothing about how the words sound to a listener.
const assert=require('node:assert/strict');
const P=require('../text/pronounce.js'),W=require('../text/plan.js'),L=require('../gl04/link.js'),V=require('../gl08/model.js'),G=require('../gl04/geometry.js');
const near=(x,to,by,what)=>assert(Math.abs(x-to)<=by,what+' '+x+', expected '+to);
// 1. Spelling.
const maori={whanaungatanga:'faˈnau̯.ŋa.ta.ŋa',whare:'ˈfa.ɾe',manaakitanga:'maˈnaː.ki.ta.ŋa','koirā':'koi̯ˈɾaː',tangata:'ˈta.ŋa.ta',manuhiri:'ˈma.nu.hi.ɾi',whakaputa:'fa.kaˈpu.ta',whakaako:'faˈkaː.ko',whakarongo:'fa.kaˈɾo.ŋo',
  'whānau':'ˈfaː.nau̯','kāinga':'ˈkaːi̯.ŋa',wahine:'ˈwa.hi.ne',kai:'kai̯',taniwha:'ˈta.ni.fa'};
const yoruba={'ìgbàgbọ́':'ì.ɡ͡bà.ɡ͡bɔ́','Yorùbá':'jō.ɾù.bá','ẹnu':'ɛ̄.nũ̄','ìbọn':'ì.bɔ̃̄','oúnjẹ':'ō.ṹ.d͡ʒɛ̄','àpẹẹrẹ':'à.k͡pɛ̄.ɛ̄.ɾɛ̄','ẹṣin':'ɛ̄.ʃĩ̄','ọjọ́':'ɔ̄.d͡ʒɔ́',gbogbo:'ɡ͡bō.ɡ͡bō',omi:'ō.mĩ̄','ìyá':'ì.já','dán':'dã́'};
for(const [list,f,lang] of [[maori,P.maori,'mi'],[yoruba,P.yoruba,'yo']])for(const [w,x] of Object.entries(list)){
  const ipa=list[w]=x.normalize('NFD');assert.deepEqual(f(w).map(s=>s.normalize('NFD')),[ipa],w);assert.equal(P.write(P.read(ipa,lang)).normalize('NFD'),ipa,w);
}
assert.deepEqual(P.maori('whaanau'),P.maori('whānau'));assert.deepEqual(P.yoruba('ẹ̀kọ́'.normalize('NFC')),P.yoruba('ẹ̀kọ́'.normalize('NFD')));
for(const bad of ['','mas','s','kat','gata','ha ka'])assert.throws(()=>P.maori(bad),RangeError,bad);
for(const bad of ['','ńlá','ǹjẹ́','báǹkì','kat','cọ','ên','zo'])assert.throws(()=>P.yoruba(bad),RangeError,bad);
assert.throws(()=>P.read('kâ','yo'),RangeError);assert.throws(()=>P.read('kā','nv'),RangeError);
// 2. Vowels sit at their references, and none has the posture of another symbol.
const keys=['jaw','root','body','place','front','lip','extension','tip','blade'],lists=['list','japanese','german','mandarin','korean','brazilian','turkish','finnish','arabic','italian','navajo','maori','yoruba'];
for(const n of [...V.maori,...V.yoruba]){
  G.resonances(G.shape(n.posture).areas,2).forEach((x,i)=>assert(Math.abs(x/n.reference[i]-1)<.01,n.symbol+' '+x));
  for(const v of lists.flatMap(k=>V[k]))assert(v.symbol===n.symbol||keys.some(k=>v.posture[k]!==n.posture[k]),n.symbol+' has the posture of '+v.symbol);
}
// 3. Whole words. Stops close, vowels are voiced, and every link settles.
const make=(ipa,lang)=>{const {graph,nodes,rules}=W.graph(P.read(ipa,lang),ipa,lang),run=L.run(graph),air=L.breathe(run);return {nodes,rules,run,air,tune:L.melody(run)}};
for(const [w,ipa,lang] of [...['whanaungatanga','manaakitanga','whakaako','kāinga'].map(w=>[w,maori[w],'mi']),...['ìgbàgbọ́','Yorùbá','oúnjẹ','àpẹẹrẹ','ẹṣin'].map(w=>[w,yoruba[w],'yo'])]){
  const {nodes,rules,air}=make(ipa,lang);
  for(const r of rules)assert(Math.abs(r.settled_deg-r.lag_deg)<1e-3,w+' '+r.rule);
  for(const n of nodes){
    if(n.role==='vowel')assert(air.can.slice(Math.round(n.on)+20,Math.round(n.on+n.long)).filter(Boolean).length>(n===nodes[0]?15:30),w+' '+n.sound+' is voiced');
    if(/^([ptkmnŋbdɡ]|k͡p|ɡ͡b|d͡ʒ)$/.test(n.sound)&&n.role!=='nose')assert(air.spans.some(([a,b])=>a<n.on+n.long+60&&b>n.on),w+' '+n.sound+' closes');
  }
}
// 4. Lengths (ms). They were set from the measurements.
const open=(ipa,lang)=>{const {air}=make(ipa,lang),shut=t=>air.spans.some(([a,b])=>t>=a&&t<b),out=[];let from=-1;
  for(let t=0;t<=air.can.length;t++){const on=t<air.can.length&&air.can[t]&&!shut(t);if(on&&from<0)from=t;if(!on&&from>=0){if(t-from>25)out.push(t-from);from=-1}}return out};
const kiwi=[['a',76,145],['e',71,120],['i',75,147],['o',84,130],['u',69,146]].map(([v,short,long])=>{
  const got=[v,v+'ː'].map(x=>open('ta.n'+x+'.na','mi')[1]);near(got[0],short,14,v);near(got[1],long,14,v+'ː');return got.join('/')});
const first=[['i',48],['e',66],['ɛ',71],['a',83],['ɔ',66],['o',61]].map(([v,want])=>{const x=open(v+'\u0304.bā','yo')[0];near(x,want,14,v);return x});
// 5. A double stop is shut at the soft palate and at the lips. The tongue leads at both ends.
const row=(f,lo,hi)=>Math.min(...f.rows.filter(r=>r.wall>=lo&&r.wall<=hi).map(r=>r.area));
for(const c of ['k͡p','ɡ͡b']){
  const {run,air}=make('ā.'+c+'ā','yo'),shut=(lo,hi)=>{const t=run.frames.map((f,i)=>row(f,lo,hi)<=0?i:-1).filter(i=>i>=0);return [t[0],t.at(-1)]},[a,b]=shut(82,114),[x,y]=shut(160,185);
  assert(x-a>=5&&x-a<30&&y-b>=5&&y-b<30,c+' '+[a,b,x,y]);assert.equal(air.spans.length,1,c);
  const middle=Math.round((x+b)/2);assert.equal(air.can[middle],c==='ɡ͡b',c+' voice');
  assert(L.breathe(L.run(W.graph(P.read('a'+c+'a','en'),c,'en').graph)).spans.length===1,c+' in any language');
}
// 6. Yoruba tones. High, mid and low as far apart as in Shittu (2022, Table 3), in semitones.
const end=ipa=>{const {tune,air}=make(ipa,'yo');return tune[air.can.lastIndexOf(true)]},[high,mid,low]=['bá.bá','bā.bā','bà.bà'].map(end);
near(high-mid,2.3,.15,'high over mid');near(mid-low,2.9,.15,'mid over low');
// Maori pitch rises on the stressed syllable and then falls.
{const {nodes,tune}=make(maori.whanaungatanga,'mi'),top=tune.indexOf(Math.max(...tune)),v=nodes.filter(n=>n.role==='vowel');assert(top>v[1].on&&top<v[2].on+60,'peak '+top);assert(tune.at(-200)<-2)}
console.log('PASS Maori and Yoruba: '+(Object.keys(maori).length+Object.keys(yoruba).length)+' spellings, vowels, Maori short/long '+kiwi.join(', ')+' ms, Yoruba first vowels '+first.join(', ')+' ms, double stops, tones');

'use strict';
// Checks the path from spelling to movement. It verifies the rules in docs/text.md. It says nothing about whether listeners
// recognize the words.
const assert=require('node:assert/strict');
const P=require('../text/pronounce.js'),D=require('../text/cmudict.js'),W=require('../text/plan.js'),L=require('../gl04/link.js'),S=require('../gl04/score.js');
const A=require('../audio/engine.js'),F=require('../audio/flow.js'),V=require('../gl08/model.js');
const same=(a,b)=>assert.deepEqual(JSON.parse(JSON.stringify(a)),JSON.parse(JSON.stringify(b)));
// Spelling to IPA.
const spanish={pato:'ˈpa.to',perro:'ˈpe.ro',pero:'ˈpe.ɾo',queso:'ˈke.so',guitarra:'ɡiˈta.ra','pingüino':'piŋˈɡwi.no',gente:'ˈxen.te',llave:'ˈʝa.β̞e','niño':'ˈni.ɲo',hoy:'oi̯',ciudad:'sjuˈð̞að̞','país':'paˈis',
  'tía':'ˈti.a',agua:'ˈa.ɣ̞wa',huevo:'ˈwe.β̞o',examen:'ekˈsa.men','también':'tamˈbjen','árbol':'ˈaɾ.β̞ol','construcción':'kons.tɾukˈsjon','extraño':'eksˈtɾa.ɲo',Enrique:'enˈri.ke','México':'ˈme.xi.ko',Uruguay:'u.ɾuˈɣ̞wai̯','búho':'ˈbu.o',nada:'ˈna.ð̞a',onda:'ˈon.da',caldo:'ˈkal.do',alba:'ˈal.β̞a',tengo:'ˈteŋ.ɡo',hablar:'aˈβ̞laɾ'};
for(const [w,ipa] of Object.entries(spanish))assert.deepEqual(P.spanish(w),[ipa],w);
const english={cat:'kʰæt',spot:'spɑt',street:'stɹit',water:'ˈwɔ.ɾəɹ',extra:'ˈɛk.stɹə',hotel:'hoʊˈtʰɛl',tomato:'tʰəˈmeɪ.ɾoʊ',judge:'d͡ʒʌd͡ʒ',yellow:'ˈjɛ.loʊ',bird:'bɜɹd'};
for(const [w,ipa] of Object.entries(english))assert.equal(P.english(w,D)[0],ipa,w);
assert.equal(P.english('read',D).length,2);assert.deepEqual(P.english('blorptag',D),[]);
for(const bad of ['', 'a b','q','pst'])assert.throws(()=>P.read(bad),RangeError,bad);
assert.throws(()=>P.spanish('w0w'),RangeError);
assert.equal(P.write(P.read('[ˈna.ða]')),'ˈna.ða');assert.equal(P.write(P.read('spɑt')),'spɑt');
// Links are met exactly, except around consonants that begin a syllable together. Those settle at a compromise: two pull to
// 2 acos(kV / 2 kC) apart, which is 79 degrees (120 before a tap), and three sit 75 degrees apart.
const near=(a,b)=>Math.abs(a-b)<.1,pair=2*Math.acos(10/13)*180/Math.PI;
const meets=r=>/neighbor/.test(r.rule)?[pair,120,75].some(x=>near(r.settled_deg,x)):r.rule==='Starts with its vowel'?[0,pair/2,60,75].some(x=>near(Math.abs(r.settled_deg),x)):near(r.settled_deg,r.lag_deg);
// Writing and reading IPA agree over the dictionary, and coupled clocks settle for a sample of it.
const lines=D.text.trim().split('\n');assert.equal(lines.length,D.count);let read=0,planned=0,long=0;
lines.forEach((line,i)=>{
  if(i%97)return;const w=line.split(' ')[0];
  for(const ipa of P.english(w,D)){assert.equal(P.write(P.read(ipa)),ipa,w);read++}
  if(i%388)return;
  try{for(const r of W.graph(P.read(P.english(w,D)[0]),w).rules)assert.ok(meets(r),w+' '+r.rule+' '+r.settled_deg);planned++}
  catch(e){if(!/The limit is 3 s/.test(e.message))throw e;long++}
});
// Whole words, through movement, air and sound.
const words=[['es','pato'],['es','perro'],['es','niño'],['es','campo'],['es','truena'],['es','construcción'],['es','onda'],['es','caldo'],['es','tengo'],['es','ambos'],['es','boda'],['en','cat'],['en','spot'],['en','street'],['en','hand'],['en','church'],['en','yellow'],['en','extra'],['en','banana'],['en','apple']];
const shut=(air,from,to)=>air.spans.some(([a,b])=>a<to&&b>from);
for(const [lang,w] of words){
  const list=P.read((lang==='en'?P.english(w,D):P.spanish(w))[0],lang),{graph,nodes}=W.graph(list,w,lang),run=L.run(graph),air=L.breathe(run);
  // Breath stops at both ends, so nothing is voiced there.
  assert.ok(!air.can.slice(0,W.LEAD).some(Boolean)&&!air.can.slice(-60).some(Boolean),w+' voiced at rest');
  for(const n of nodes){
    if(n.role==='nose')continue;
    const s=n.sound.replace('ʰ','');
    if(/^[ptkbdɡmnŋɲ]$/.test(s)||s.includes('͡')||s==='ɾ')assert.ok(shut(air,n.on,n.on+n.long+60),w+' /'+s+'/ does not close');
    if(n.role==='vowel')assert.ok(air.can.slice(Math.round(n.on),Math.round(n.on+n.long)).filter(Boolean).length>60,w+' /'+s+'/ is not voiced');
  }
  if(w==='perro')assert.equal(air.spans.filter(([a])=>a>470).length,3); // Four with stress.
  if(w==='yellow')assert.equal(air.spans.length,0);
  const x=A.render(run.frames.map(f=>f.areas),120,air.flow);let top=0;for(const v of x){assert.ok(Number.isFinite(v));top=Math.max(top,Math.abs(v))}
  assert.ok(top>.05&&top<=1,w+' peak '+top);
  // The editor can name each gesture and a saved score opens again.
  const score=L.toScore(graph);same(L.toScore(JSON.parse(JSON.stringify(score))),score);
}
// Each new consonant between two vowels.
for(const s of L.extras){
  const {graph,nodes}=W.graph(P.read('ˈa.'+s+'a','es'),s,'es'),air=L.breathe(L.run(graph)),n=nodes.find(n=>n.sound===s&&n.role==='onset');
  assert.equal(shut(air,n.on,n.on+n.long+60),!('lɹjw'.includes(s)||s in L.soft),s);
}
// One target for Spanish b d ɡ (Parrell 2011): short, it leaves a gap. The same gesture held longer closes.
for(const [ipa,s] of [['ˈa.β̞a','β̞'],['ˈa.ð̞a','ð̞'],['ˈa.ɣ̞a','ɣ̞'],['aˈβ̞a','β̞']]){
  const {graph,nodes}=W.graph(P.read(ipa,'es'),ipa,'es'),n=nodes.find(n=>n.sound===s),score=L.toScore(graph),gap=r=>Math.min(...r.frames.slice(Math.round(n.on),Math.round(n.on+200)).map(f=>Math.min(...f.rows.filter(x=>x.region!=='Larynx').map(x=>x.area))));
  const soft=gap(L.run(score));assert.ok(soft>0&&soft<100,ipa+' '+soft);
  const mine=score.gestures.filter(g=>/^(con|fri)/.test(g.id));for(const g of mine)g.off=g.on+200;
  assert.equal(gap(L.run(score)),0,ipa+' held 200 ms');
}
// With stress the gap is smaller.
const tightest=(ipa,s)=>{const {graph,nodes}=W.graph(P.read(ipa,'es'),'x','es'),n=nodes.find(n=>n.sound===s);return Math.min(...L.run(graph).frames.slice(Math.round(n.on),Math.round(n.on+160)).map(f=>Math.min(...f.rows.filter(x=>x.region!=='Larynx').map(x=>x.area))))};
for(const s of ['β̞','ð̞','ɣ̞'])assert.ok(tightest('a'+'ˈ'+s+'a',s)<tightest('ˈa.'+s+'a',s),s+' with stress');
// Stress. The clock slows, so vowels last longer, and vowels without stress sit nearer to the middle. Same place in the word.
const G=require('../gl04/geometry.js');
function vowels(ipa){
  const {graph,nodes}=W.graph(P.read(ipa,'es'),ipa,'es'),r=L.run(graph),air=L.breathe(r);
  return nodes.filter(n=>n.role==='vowel').map(n=>{// From the start of voicing with the mouth open to the next closure or the end of voicing.
    let best=0,from=0;for(let t=Math.round(n.on),s=t;t<=air.can.length&&s<n.on+n.long-50;t++)if(!air.can[t]||air.spans.some(([a,b])=>t>=a&&t<b)){if(t-s>best){best=t-s;from=s}s=t+1}
    return [best,...G.resonances(r.frames[Math.round(from+.6*best)].areas,2)]});
}
const pairs=['a','e','o'].map(v=>[vowels('ˈt'+v+'.t'+v),vowels('t'+v+'ˈt'+v)]);
for(const i of [0,1])for(const [a,b] of pairs){const [on,off]=i?[b[1],a[1]]:[a[0],b[0]];assert.ok(on[0]/off[0]>1.2&&on[0]/off[0]<1.4,'length '+on[0]/off[0])}
assert.ok(pairs[0][0][0][1]>pairs[0][1][0][1]+30);
for(const [a,b] of pairs.slice(1))assert.ok(Math.abs(b[0][2]-1500)<.95*Math.abs(a[0][2]-1500));
// Without a mark on any syllable, none is reduced. A tempo of 1 changes nothing.
assert.equal(W.graph(P.read('pa.to','es'),'x','es').graph.tempo,undefined);
const Q=require('../engine/planner.js'),plainGraph=W.graph(P.read('pa.to','es'),'x','es').graph;
assert.deepEqual(Q.plan({...plainGraph,tempo:[{from_deg:0,to_deg:500,rate:1}]}).score,Q.plan(plainGraph).score);
assert.throws(()=>Q.plan({...plainGraph,tempo:[{from_deg:0,to_deg:500,rate:0}]}),RangeError);
// Saved files name sounds by position. This order must not change.
assert.equal(L.sounds.indexOf('h'),20);assert.equal(L.sounds.length,new Set(L.sounds).size);
assert.deepEqual(L.sounds.slice(-L.extras.length),L.extras);
// Full effort gives exactly the old pressure, breath and hiss.
const tight=Array.from({length:300},(_,t)=>({area:t>100&&t<180?0:60,i:20})),glottis=tight.map(()=>.1),nose=glottis;
const plain=F.run(tight,glottis,nose),full=F.run(tight,glottis,nose,undefined,undefined,tight.map(()=>1));
for(const k of ['mouth','can'])same(plain[k],full[k]);
for(const k of ['breath','hiss'])same(plain.flow[k],full.flow[k]);
// The voice itself starts from silence, then catches up.
assert.equal(plain.flow.voice.length,full.flow.voice.length);assert.ok(full.flow.voice[0]<.5&&Math.abs(plain.flow.voice.at(-1)-full.flow.voice.at(-1))<1e-6);
assert.ok(!F.run(tight,glottis,nose,undefined,undefined,tight.map(()=>0)).can.some(Boolean));
console.log('PASS text: '+Object.keys(spanish).length+' Spanish and '+Object.keys(english).length+' English spellings, '+read+' dictionary round trips, '+planned+' planned words ('+long+' too long), '+words.length+' words run to sound');

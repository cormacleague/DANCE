'use strict';
// Checks pitch, kana, and Japanese timing. The numbers and their sources are in docs/pitch.md and docs/text.md.
// It says nothing about how the words sound to a listener.
const assert=require('node:assert/strict');
const P=require('../text/pronounce.js'),W=require('../text/plan.js'),L=require('../gl04/link.js'),A=require('../audio/engine.js'),V=require('../gl08/model.js'),G=require('../gl04/geometry.js'),S=require('../gl04/score.js');
// 1. A steady list of frequencies sounds like a single one. A changing one has the right number of cycles.
{
  const f=Array(501).fill(G.shape(G.neutral).areas),a=A.render(f,135),b=A.render(f,Array(501).fill(135));
  a.forEach((x,i)=>assert(Math.abs(x-b[i])<1e-6));
  // The repeat that fits best in 40 ms around a moment gives the pitch there.
  const pitch=(x,ms)=>{const n=1764,i=Math.round(ms*44.1)-n/2;let best=[-Infinity,0];
    for(let lag=196;lag<=551;lag++){let s=0,p=0,q=0;for(let k=0;k<n;k++){const u=x[i+k-(lag>>1)],v=x[i+k-(lag>>1)+lag];s+=u*v;p+=u*u;q+=v*v}const r=s/Math.sqrt(p*q);if(r>best[0])best=[r,44100/lag]}return best[1]};
  const up=A.render(f,Array.from({length:501},(_,t)=>100+t*.2));
  for(const ms of [100,250,400])assert(Math.abs(pitch(up,ms)/(100+.2*ms)-1)<.03,'pitch at '+ms+' ms: '+pitch(up,ms));
  for(const bad of [[],[100],Array(501).fill(NaN),Array(501).fill(2000),null])assert.throws(()=>A.render(f,bad),RangeError);
}
// 2. Kana to IPA. The first version has no fall.
const words={'はな':'ha.na','すし':'sɯ̥.ɕi','きっぷ':'ki̥p.pɯ','とうきょう':'toː.kjoː','がっこう':'ɡak.koː','ひと':'çi̥.to','でんわ':'deɰ̃.wa','マッチ':'mat.t͡ɕi','ざっし':'d͡zaɕ.ɕi','かぜ':'ka.ze','じかん':'d͡ʑi.kaɴ',
  'さんぽ':'sam.po','せんせい':'seɰ̃.seː','にほん':'ɲi.hoɴ','りんご':'ɾiŋ.ɡo','おんな':'on.na','コーヒー':'koː.çiː','パーティー':'paː.tiː','つなみ':'t͡sɯ.na.mi','ファイル':'ɸa.i.ɾɯ','きゃく':'kja.kɯ','さけ':'sa.ke','くすり':'kɯ̥.sɯ.ɾi','みかん':'mi.kaɴ','ふじさん':'ɸɯ.ʑi.saɴ','ぎんこう':'ɡiŋ.koː','さん':'saɴ','きん':'kiɲ'};
for(const [w,ipa] of Object.entries(words)){
  const all=P.japanese(w);assert.equal(all[0],ipa,w);
  for(const i of all)assert.equal(P.write(P.read(i,'ja')),i,w);
}
assert.deepEqual(P.japanese('はな'),['ha.na','haꜜ.na','ha.naꜜ']);
for(const w of ['いらっしゃ＼い','いらっしゃꜜい','イラッシャ＼イ'])assert.deepEqual(P.japanese(w),['i.ɾaɕ.ɕaꜜ.i']);
assert.deepEqual(P.japanese('ほん＼'),['hoꜜɴ']); // The fall moves off ん.
for(const bad of ['漢字','neko','っか','ん','かっ','＼か','か＼か＼'])assert.throws(()=>P.japanese(bad),RangeError,bad);
assert.throws(()=>P.read('aː','es'),RangeError);assert.throws(()=>P.read('ːa','ja'),RangeError);
assert.throws(()=>W.graph(P.read('kat','ja'),'x','ja'),RangeError);
// 3. Vowels sit at the values of Nishi et al. (2008).
for(const v of V.japanese)G.resonances(G.shape(v.posture).areas,2).forEach((x,i)=>assert(Math.abs(x/v.reference[i]-1)<.02,v.symbol+' '+x));
// 4. Whole words.
const make=ipa=>{const {graph,nodes,rules}=W.graph(P.read(ipa,'ja'),ipa,'ja'),run=L.run(graph),air=L.breathe(run);return {graph,nodes,rules,run,air,tune:L.melody(run)}};
const spans=can=>{const o=[];can.forEach((x,t)=>{if(x)o.at(-1)?.[1]===t?o.at(-1)[1]++:o.push([t,t+1])});return o};
for(const ipa of ['i.ɾaɕ.ɕaꜜ.i','sɯ̥.ɕi','ɕiŋ.kaꜜɰ̃.seŋ','d͡ʑi.kaɴ','mat.t͡ɕi','kja.kɯ']){
  const {graph,nodes,rules,run,air,tune}=make(ipa);
  for(const r of rules)assert(Math.abs(r.settled_deg-r.lag_deg)<1e-3,ipa+' '+r.rule);
  assert(!air.can.slice(0,W.LEAD).some(Boolean)&&!air.can.slice(-60).some(Boolean),ipa+' voiced at rest');
  for(const n of nodes){
    if(n.role==='vowel'){
      const on=air.can.slice(Math.round(n.on)+20,Math.round(n.on+n.long)).filter(Boolean).length;
      if(n.sound.includes('\u0325'))assert(on<10,ipa+' voiceless vowel '+on);else assert(on>45,ipa+' '+n.sound+' voiced '+on);
    }
    if(/^[ptkɾnŋɴ]$|͡/.test(n.sound)&&n.role!=='nose')assert(air.spans.some(([a,b])=>a<n.on+n.long+60&&b>n.on),ipa+' '+n.sound+' closes');
  }
  const x=A.render(run.frames.map(f=>f.areas),tune.map(s=>120*2**(s/12)),air.flow);let top=0;for(const v of x){assert(Number.isFinite(v));top=Math.max(top,Math.abs(v))}
  assert(top>.05&&top<=1);
  const score=L.toScore(graph);assert.deepEqual(JSON.parse(JSON.stringify(L.toScore(JSON.parse(JSON.stringify(score))))),JSON.parse(JSON.stringify(score)));
}
// 5. Beats. Long consonants, long vowels and ん each add one beat.
{
  const last=ipa=>make(ipa).nodes.filter(n=>n.role==='vowel').at(-1).on-W.LEAD;
  for(const ipa of ['tet.te','teː.te','ten.te','te.te.te'])assert(Math.abs(last(ipa)-2*W.BEAT)<1,ipa+' '+last(ipa));
  // Set: the closure as a share of its beats. Hirata and Amano (2010) measured .22 and .45.
  const shutFor=ipa=>{const [a,b]=make(ipa).air.spans.at(-1);return b-a},one=shutFor('te.te')/(2*W.BEAT),two=shutFor('tet.te')/(3*W.BEAT);
  assert(Math.abs(one-.22)<.02&&Math.abs(two-.45)<.05,'closures '+one+' '+two);
  // Not set: long vowels are 2.6 to 3.4 times as long as short ones (Nishi et al. 2008).
  const voiced=ipa=>{const [a,b]=spans(make(ipa).air.can)[0];return b-a},ratio=voiced('teː.te')/voiced('te.te');
  assert(ratio>2.6&&ratio<3.4,'long to short '+ratio);
}
// 6. Pitch, against Lee (2015). Heard beats start with the first closure.
{
  const peak=ipa=>{const {tune,air,run}=make(ipa),top=Math.max(...tune),at=tune.indexOf(top),end=run.rows.length-200;
    return {top,at:(at-air.spans[0][0])/W.BEAT+1,fall:top-Math.min(...tune.slice(at,end)),speed:1000*Math.max(...tune.map((x,i)=>i?tune[i-1]-x:0))}};
  const first=peak('naꜜ.na.me.mo'),second=peak('na.naꜜ.me.mo'),flat=peak('na.na.me.mo'),last=peak('na.na.me.moꜜ');
  assert(Math.abs(second.at-3.2)<.1,'second beat '+second.at); // Set.
  assert(first.at>2&&first.at<2.5,'first beat '+first.at); // Not set. About 2.4 in the figure.
  for(const p of [first,second])assert(Math.abs(p.fall-9.35)<.5&&p.speed>55&&p.speed<72,'fall '+p.fall+' '+p.speed);
  assert(flat.top<second.top&&flat.fall<.1);assert(last.fall<.1); // With nothing after it, a fall on the last beat is not heard.
}
// 7. The editor's empty score can hold pitch. A Greek word without an accent mark stays flat.
{
  const blank=S.blank(L.toScore(require('../engine/examples/pie.json')));assert(blank.tasks.some(t=>t.id==='PITCH')&&L.melody(L.run(blank))===null);
  blank.gestures.push({id:'added1',task:'PITCH',target:5,omega:19,zeta:1,weight:1,on:100,off:500,ramp:10});
  const tune=L.melody(L.run(blank));assert(Math.max(...tune)>4.8&&Math.max(...tune)<=5&&tune[0]===0&&tune.at(-1)<2);
  assert.equal(L.melody(L.run(W.graph(P.read('pa.to','el'),'x','el').graph)),null);
}
console.log('PASS Japanese: '+Object.keys(words).length+' kana spellings, vowels, beats, long sounds, and pitch height, timing and speed');

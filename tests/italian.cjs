'use strict';
// Checks Italian spelling, the word list, vowels, lengths, and pitch. Numbers and sources: docs/text.md, docs/vowels.md and
// docs/pitch.md. It says nothing about how the words sound to a listener.
const assert=require('node:assert/strict');
const P=require('../text/pronounce.js'),D=require('../text/italian.js'),W=require('../text/plan.js'),L=require('../gl04/link.js'),V=require('../gl08/model.js'),G=require('../gl04/geometry.js');
const near=(x,to,by,what)=>assert(Math.abs(x-to)<=by,what+' '+x+', expected '+to);
// 1. Spelling, with what it hides from the list.
const words={cappuccino:'kap.putˈt͡ʃiː.no',casa:'ˈkaː.sa','città':'t͡ʃitˈta','perché':'perˈke',telefono:'teˈlɛ.fo.no',amico:'aˈmiː.ko',famiglia:'faˈmiʎ.ʎa',gnocchi:'ˈɲɔk.ki',pizza:'ˈpit.t͡sa',mezzo:'ˈmɛd.d͡zo',
  zucchero:'ˈd͡zuk.ke.ro',scienza:'ˈʃɛn.t͡sa',azione:'atˈt͡sjoː.ne',acqua:'ˈak.kwa',guerra:'ˈɡwɛr.ra',ghiaccio:'ˈɡjat.t͡ʃo',spiaggia:'ˈspjad.d͡ʒa',farmacia:'far.maˈt͡ʃiː.a',paura:'paˈuː.ra',causa:'ˈkau̯.sa',sbaglio:'ˈzbaʎ.ʎo',
  banco:'ˈbaŋ.ko',strada:'ˈstraː.da',psicologia:'psi.ko.loˈd͡ʒiː.a',lasciare:'laʃˈʃaː.re',aiuto:'aˈjuː.to','più':'pju','può':'pwɔ',poi:'pɔi̯',uomo:'ˈwɔː.mo',rosa:'ˈrɔː.za',Italia:'iˈtaː.lja',subito:'ˈsu.bi.to'};
for(const [w,ipa] of Object.entries(words)){const all=P.italian(w,D);assert.equal(all[0],ipa,w);for(const x of all)assert.equal(P.write(P.read(x,'it')),x,w)}
// Words with two readings: peach and fishing, still and anchor, princes and principles.
for(const [w,...both] of [['pesca','ˈpɛs.ka','ˈpes.ka'],['ancora','aŋˈkoː.ra','ˈaŋ.ko.ra'],['principi','ˈprin.t͡ʃi.pi','prinˈt͡ʃiː.pi']])assert.deepEqual(P.italian(w,D),both,w);
// Rules alone still give an answer. An unknown word does too.
assert.deepEqual(P.italian('amico',null),['aˈmiː.ko']);assert.equal(P.italian('blafetto',D).length,1);
for(const bad of ['l’amico','ça','xyz','brr'])assert.throws(()=>P.italian(bad,D),RangeError,bad);
const lines=D.words.trim().split('\n');assert(D.count>75000&&lines.length>10000);
lines.forEach((l,i)=>{if(i%11)return;const w=l.split(' ')[0];for(const x of P.italian(w,D))assert.equal(P.write(P.read(x,'it')),x,w)});
let planned=0;lines.forEach((l,i)=>{if(i%97)return;const w=l.split(' ')[0];for(const x of P.italian(w,D)){W.graph(P.read(x,'it'),w,'it');planned++}});
// 2. Vowels sit at their references.
for(const v of V.italian)G.resonances(G.shape(v.posture).areas,2).forEach((x,i)=>assert(Math.abs(x/v.reference[i]-1)<.031,v.symbol+' '+x));
// 3. Whole words. Stops and nasals close, vowels are voiced, and every link settles.
const make=ipa=>{const {graph,nodes,rules}=W.graph(P.read(ipa,'it'),ipa,'it'),run=L.run(graph),air=L.breathe(run);return {nodes,rules,run,air,tune:L.melody(run)}};
for(const w of ['cappuccino','telefono','famiglia','gnocchi','mezzo','amico']){
  const {nodes,rules,air}=make(P.italian(w,D)[0]);
  for(const r of rules)assert(Math.abs(r.settled_deg-r.lag_deg)<1e-3,w+' '+r.rule);
  for(const n of nodes){
    if(n.role==='vowel')assert(air.can.slice(Math.round(n.on)+20,Math.round(n.on+n.long)).filter(Boolean).length>30,w+' '+n.sound+' is voiced');
    if(/^([ptkbdɡmnɲ]|t͡ʃ|d͡z)$/.test(n.sound)&&n.role!=='nose')assert(air.spans.some(([a,b])=>a<n.on+n.long+60&&b>n.on),w+' '+n.sound+' closes');
  }
}
// 4. Lengths against Di Benedetto & De Nardis (2020), Table XX. They were set from it.
// The voiced stretch before the consonant, and the consonant itself: closed, or without voice for f, or both for t͡ʃ.
function parts(ipa){
  const {air}=make(ipa),shut=t=>air.spans.some(([a,b])=>t>=a&&t<b),open=[];let from=-1;
  for(let t=0;t<=air.can.length;t++){const on=t<air.can.length&&air.can[t]&&!shut(t);if(on&&from<0)from=t;if(!on&&from>=0){if(t-from>40)open.push([from,t]);from=-1}}
  assert.equal(open.length,2,ipa);return {vowel:open[0][1]-open[0][0],held:open[1][0]-open[0][1]};
}
const got={};
for(const [name,one,two,C,CC] of [['p','ˈpaː.pa','ˈpap.pa',91,182],['n','ˈpaː.na','ˈpan.na',91,212],['m','ˈpaː.ma','ˈpam.ma',91,212],['f','ˈpaː.fa','ˈpaf.fa',135,233],['t͡ʃ','ˈpaː.t͡ʃa','ˈpat.t͡ʃa',177,255]]){
  const a=parts(one),b=parts(two);near(a.held,C,14,name);near(b.held,CC,14,name+name);near(a.vowel,171,26,'vowel before '+name);near(b.vowel,122,26,'vowel before long '+name);assert(a.vowel>b.vowel+30,name);got[name]=b.held;
}
// 5. Pitch peaks near the end of the stressed vowel and is low 160 to 205 ms later (Gili Fivela 2002, Pisa).
const {air,tune}=make('ˈpaː.la.la'),sung=tune.map((x,t)=>air.can[t]?x:-99),top=Math.max(...sung),at=sung.indexOf(top),stop=make('ˈpaː.pa').air.spans[1][0];
near(at,stop,20,'peak');assert(top>2&&top-sung[at+205]>.75*(top-Math.min(...sung.filter(x=>x>-99))),'low in time');
console.log('PASS Italian: '+Object.keys(words).length+' spellings, '+D.count+' words behind the list, '+planned+' planned, vowels, lengths ('+Object.entries(got).map(([k,v])=>k+k+' '+v).join(', ')+' ms), and pitch');

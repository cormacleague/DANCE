'use strict';
// Checks Brazilian Portuguese spelling, vowels, and the length of nasal vowels. Numbers and sources: docs/text.md and docs/vowels.md.
// It says nothing about how the words sound to a listener.
const assert=require('node:assert/strict');
const P=require('../text/pronounce.js'),W=require('../text/plan.js'),L=require('../gl04/link.js'),A=require('../audio/engine.js'),V=require('../gl08/model.js'),G=require('../gl04/geometry.js');
// 1. Spelling to IPA.
const words={'tradição':'tɾa.d͡ʒiˈsɐ̃ũ̯','coração':'ko.ɾaˈsɐ̃ũ̯','felicidade':'fe.li.siˈda.d͡ʒi','pão':'pɐ̃ũ̯','mãe':'mɐ̃ĩ̯','põe':'põĩ̯','muito':'ˈmũĩ̯.tu','homem':'ˈõ.mẽĩ̯','cantaram':'kɐ̃ˈta.ɾɐ̃ũ̯','bom':'bõ','campo':'ˈkɐ̃.pu','Brasil':'bɾaˈziu̯','sol':'sɔu̯','dia':'ˈd͡ʒi.ɐ','rio':'ˈhi.u','história':'isˈtɔ.ɾjɐ','água':'ˈa.ɡwɐ','cama':'ˈkɐ̃.mɐ','vinho':'ˈvĩ.ɲu','rainha':'haˈĩ.ɲɐ','juiz':'ʒuˈis','saída':'saˈi.dɐ','ruim':'huˈĩ','filho':'ˈfi.ʎu','carro':'ˈka.hu','honra':'ˈõ.hɐ','guerra':'ˈɡe.hɐ','quatro':'ˈkwa.tɾu','língua':'ˈlĩ.ɡwɐ','gente':'ˈʒẽ.t͡ʃi','viagem':'viˈa.ʒẽĩ̯','caixa':'ˈkai̯.ʃɐ','exame':'eˈzɐ̃.mi','táxi':'ˈtak.si','próximo':'ˈpɾɔ.si.mu','mesmo':'ˈmez.mu','advogado':'a.d͡ʒi.voˈɡa.du','pneu':'piˈneu̯','mulher':'muˈʎeɾ','café':'kaˈfɛ','avô':'aˈvo','fácil':'ˈfa.siu̯','órfão':'ˈɔɾ.fɐ̃ũ̯','irmãs':'iɾˈmɐ̃s','limões':'liˈmõĩ̯s','noite':'ˈnoi̯.t͡ʃi','português':'poɾ.tuˈɡes','João':'ʒoˈɐ̃ũ̯','cinquenta':'sĩˈkwẽ.tɐ','tranquilo':'tɾɐ̃ˈkwi.lu','problema':'pɾoˈblẽ.mɐ','excelente':'e.seˈlẽ.t͡ʃi','jogo':'ˈʒo.ɡu'};
for(const [w,ipa] of Object.entries(words)){assert.equal(P.portuguese(w)[0],ipa,w);for(const i of P.portuguese(w))assert.equal(P.write(P.read(i,'pt')),i,w)}
// An e or o whose openness the spelling hides gives two versions. An accent mark, a nasal or a glide settles it.
assert.deepEqual(P.portuguese('jogo'),['ˈʒo.ɡu','ˈʒɔ.ɡu']);assert.equal(P.portuguese('papel')[0],'paˈpɛu̯');
for(const w of ['café','avô','nome','noite','tempo'])assert.equal(P.portuguese(w).length,1,w);
for(const bad of ['año','','b','дом'])assert.throws(()=>P.portuguese(bad),RangeError,bad);
// 2. Vowels against Escudero et al. (2009) and Seara (2000). Fitted.
for(const v of V.brazilian)G.resonances(G.shape(v.posture).areas,2).forEach((x,i)=>assert(Math.abs(x/v.reference[i]-1)<.04,v.symbol+' '+x));
// 3. Whole words.
const make=ipa=>{const {graph,nodes}=W.graph(P.read(ipa,'pt'),ipa,'pt'),run=L.run(graph);return {graph,nodes,run,air:L.breathe(run)}};
for(const w of ['tradição','muito','homem','campo','quente','índio','Brasil','carro','advogado','viagem','língua','limões']){
  const {graph,nodes,run,air}=make(P.portuguese(w)[0]);
  assert(!air.can.slice(0,140).some(Boolean)&&!air.can.slice(-60).some(Boolean),w+' voiced at rest');
  const vowels=nodes.filter(n=>n.role==='vowel');
  for(const [i,v] of vowels.entries()){const n=air.can.slice(Math.round(v.on),Math.round(vowels[i+1]?.on??v.on+v.long)).filter(Boolean).length;assert(n>60,w+' '+v.sound+' voiced '+n)}
  for(const n of nodes)if(/^[ptkbdɡmnŋɲɾ]|͡/.test(n.sound)&&n.role!=='nose')assert(air.spans.some(([a,b])=>a<n.on+n.long+40&&b>n.on+5),w+' '+n.sound+' closes');
  const x=A.render(run.frames.map(f=>f.areas),120,air.flow);let top=0;for(const v of x){assert(Number.isFinite(v));top=Math.max(top,Math.abs(v))}
  assert(top>.05&&top<=1);
  const score=L.toScore(graph);assert.deepEqual(JSON.parse(JSON.stringify(L.toScore(JSON.parse(JSON.stringify(score))))),JSON.parse(JSON.stringify(score)));
}
// 4. A stressed nasal vowel lasts about 1.54 times as long as an oral one (Seara 2000). Set. Before a nasal consonant it does not.
// Counted from the release to the end of the voice, or to the nasal closure.
const long=ipa=>{const {air,nodes}=make(ipa),open=air.spans[0][1],stop=air.can.indexOf(false,open+100);return Math.min(stop,nodes.find(n=>n.sound==='m')?.on??1e9)-open};
const ratio=long('ˈpɐ̃.pɐ')/long('ˈpa.pɐ');assert(Math.abs(ratio-1.54)<.12,'nasal '+ratio);
assert(Math.abs(long('ˈpɐ̃.mɐ')-long('ˈpa.mɐ'))<2);
console.log('PASS Portuguese: '+Object.keys(words).length+' spellings, vowels, closures, nasal vowels '+ratio.toFixed(2)+' times as long');

'use strict';
// Checks Turkish and Finnish spelling, vowels, lengths, and pitch. Numbers and sources: docs/text.md, docs/vowels.md and docs/pitch.md.
// It says nothing about how the words sound to a listener.
const assert=require('node:assert/strict');
const P=require('../text/pronounce.js'),W=require('../text/plan.js'),L=require('../gl04/link.js'),V=require('../gl08/model.js'),G=require('../gl04/geometry.js');
const near=(x,to,by,what)=>assert(Math.abs(x-to)<=by,what+' '+x+', expected '+to);
// 1. Spelling.
const tr={'kırmızı':'kʰɯɾ.mɯˈzɯ','dağ':'daː','değil':'deˈjil','öğretmen':'øː.ɾetˈmen','ağaç':'aːt͡ʃ','soğuk':'soˈuk','güzel':'ɟyˈzel',kitap:'cʰiˈtʰap','kâr':'cʰaːɾ','İstanbul':'isˈtʰan.bul',Ankara:'ˈaŋ.kʰa.ɾa',
  geliyorum:'ɟeˈli.jo.ɾum',anne:'ˈan.ne',dikkat:'dikˈkʰat',kontrol:'kʰonˈtɾol',renk:'ɾeɲc','IŞIK':'ɯˈʃɯk'};
const fi={kaappikello:'ˈkɑːp.piˌkel.lo',tuli:'ˈtu.li',tuuli:'ˈtuː.li',tulli:'ˈtul.li','kenkä':'ˈkeŋ.kæ','kengät':'ˈkeŋ.ŋæt','hyvää':'ˈhy.ʋæː','työ':'tyø̯',vihko:'ˈʋiç.ko',tuhka:'ˈtux.kɑ',vapaus:'ˈʋɑ.pɑ.us',
  kaupunki:'ˈkɑu̯.puŋ.ki',opiskelija:'ˈo.pisˌke.li.jɑ','linja-auto':'ˈlin.jɑˌɑu̯.to',pankki:'ˈpɑŋk.ki'};
for(const [words,f,lang] of [[tr,P.turkish,'tr'],[fi,P.finnish,'fi']])for(const [w,ipa] of Object.entries(words)){
  const all=f(w);assert.equal(all[0].normalize('NFD'),ipa.normalize('NFD'),w);
  for(const i of all)assert.equal(P.write(P.read(i,lang)),i,w);
}
assert.equal(P.turkish('İstanbul').length,2);assert.equal(P.turkish('kitap').length,1);
for(const bad of ['','ğa','wax','dom ek','b','İstanbul’da'])assert.throws(()=>P.turkish(bad),RangeError,bad);
for(const bad of ['','çay','tuli-','b','kissa koira'])assert.throws(()=>P.finnish(bad),RangeError,bad);
// 2. Vowels sit at their references. Finnish [i] misses F2 by 4%.
for(const v of [...V.turkish,...V.finnish])G.resonances(G.shape(v.posture).areas,2).forEach((x,i)=>assert(Math.abs(x/v.reference[i]-1)<.045,v.symbol+' '+x));
// 3. Whole words. Stops and nasals close, vowels are voiced, and every link settles except where consonants compete.
const make=(ipa,lang)=>{const {graph,nodes,rules}=W.graph(P.read(ipa,lang),ipa,lang),run=L.run(graph),air=L.breathe(run);return {nodes,rules,run,air,tune:L.melody(run)}};
for(const [w,f,lang] of [...['kırmızı','görüşürüz','öğretmen','dikkat','çocuk','yağmur'].map(w=>[w,P.turkish,'tr']),...['kaappikello','hyvää','kengät','tanssi','työ','sininen'].map(w=>[w,P.finnish,'fi'])]){
  const {nodes,rules,run,air}=make(f(w)[0],lang);
  for(const r of rules)assert(Math.abs(r.settled_deg-r.lag_deg)<1e-3,w+' '+r.rule);
  for(const n of nodes){
    // Voice runs on into the closure of a plain stop.
    if(n.role==='vowel'){const on=air.can.slice(Math.round(n.on)+20,Math.round(n.on+n.long)+40).filter(Boolean).length;assert(on>30,w+' '+n.sound+' voiced '+on)}
    if(/^[ptkcbdɡɟmnŋɾ]ʰ?$/.test(n.sound)&&n.role!=='nose')assert(air.spans.some(([a,b])=>a<n.on+n.long+60&&b>n.on),w+' '+n.sound+' closes');
  }
  assert(run.frames.length<3000);
}
// 4. Finnish lengths, against Isei-Jaakkola (2003). Used to set them.
const parts=(ipa,lang='fi')=>{const {air}=make(ipa,lang),shut=air.spans.map(([a,b])=>b-a),[one,two]=air.spans;let open=0;for(let t=one[1];t<two[0];t++)open+=!!air.can[t];return {open,shut:shut[1]}};
const pa=parts('ˈpɑ.pɑ'),paa=parts('ˈpɑː.pɑ'),pp=parts('ˈpɑp.pɑ'),m=parts('ˈmɑ.mɑ'),mm=parts('ˈmɑm.mɑ');
near(pa.open,79.3,10,'short vowel');near(paa.open,180.5,22,'long vowel');near(pa.shut,94.4,18,'p');near(pp.shut,188.3,22,'pp');near(m.shut,69.1,8,'m');near(mm.shut,137.3,25,'mm');
// The last vowel is longer after a short first syllable (Suomi 2006).
const tail=ipa=>{const {air}=make(ipa,'fi');return air.can.lastIndexOf(true)-air.spans.at(-1)[1]};
assert(tail('ˈpɑ.pɑ')>1.3*tail('ˈpɑː.pɑ'));
// 5. Finnish pitch peaks near the end of the first beat and falls over the second, inside a long first vowel (Suomi et al. 2001).
for(const ipa of ['ˈmɑ.mɑ','ˈmɑː.mɑ','ˈmɑm.mɑ','ˈmɑ.mɑː']){
  const {air,tune}=make(ipa,'fi'),on=air.spans[0][0],peak=tune.indexOf(Math.max(...tune))-on;near(peak,160,30,ipa+' peak');
  assert(tune[on+peak]-tune[on+peak+170]>3.5,ipa+' falls '+(tune[on+peak]-tune[on+peak+170]));
}
// 6. Turkish pitch, against Pycha (2006): peaks 2.7 semitones apart with final stress, 5.3 with earlier stress. Fitted.
const vowels=ipa=>{const {nodes,air,tune}=make(ipa,'tr'),vs=nodes.filter(n=>n.role==='vowel');return vs.map((v,i)=>{const from=Math.round(v.on+110),to=Math.min(Math.round(vs[i+1]?.on??1e9),tune.length),x=[];for(let t=from;t<to;t++)if(air.can[t]&&!air.spans.some(([a,b])=>t>=a&&t<b))x.push(tune[t]);return x})};
const peakOf=x=>Math.max(...x.slice(x.length>>2));
const [a,b]=vowels('beˈbe'),[,c,d]=vowels('beˈbe.mi');near(peakOf(b)-peakOf(a),2.7,.7,'final stress');near(peakOf(c)-peakOf(d),5.3,1.2,'earlier stress');assert(b.at(-1)>2.5,'level to the end');
console.log('PASS Turkish and Finnish: '+(Object.keys(tr).length+Object.keys(fi).length)+' spellings, vowels, closures, vowels of '+pa.open+' and '+paa.open+' ms, closures of '+pa.shut+' and '+pp.shut+' ms, and pitch');

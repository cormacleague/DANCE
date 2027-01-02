'use strict';
// Checks Mohawk spelling, accents, vowels, timing, breath, creaky voice, and pitch. Numbers and sources: docs/text.md, docs/vowels.md and docs/pitch.md.
// It says nothing about how the words sound to a listener.
const {assert,P,near,make,open,breath,spellings,vowels,words}=require('./spoken.cjs');
const list={"kanien'kéha'":'ɡa.ɲʌ̃ʔˈɡé.ɦaʔ',"kaná:ta'":'ɡaˈnǎː.daʔ',"kanákta'":'ɡaˈnák.daʔ','kà:sere':'ˈɡâː.ze.ɾe','sakón:ne':'zaˈɡũ̌ː.ne',"otsikhè:ta'":'o.d͡ʒiˈkʰêː.daʔ',"kátshe'":'ˈɡáts.heʔ',"kenòn:we's":'ɡeˈnũ̂ː.weʔs',
  "oyà:ta'":'oˈjâː.daʔ',"raksá:'a":'ɾakˈsǎː.ʔa','akwé:kon':'aˈɡʷěː.ɡũ',"ki'":'ɡiʔ','tsyá:ta':'ˈd͡ʒǎː.da',"onón:ta'":'oˈnũ̌ː.daʔ',"onòn:ta'":'oˈnũ̂ː.daʔ','tyotyerénhton':'d͡ʒjo.d͡ʒjeˈɾʌ̃́h.dũ','tékeni':'ˈdé.ɡe.ni','énska':'ˈʌ̃́s.ɡa'};
spellings(list,P.mohawk,'moh');
// A glottal stop that ends a longer word can be said or not. The spelling without it has one reading, and a short word always says it.
for(const [w,...all] of [["kátshe'",'ˈɡáts.heʔ','ˈɡáts.he'],['kátshe','ˈɡáts.he'],["ki'",'ɡiʔ']])assert.deepEqual(P.mohawk(w).map(x=>x.normalize('NFD')),all.map(x=>x.normalize('NFD')),w);
// Western y and eastern i, and other ways to type the marks.
for(const [a,b] of [["kanyen'kéha","kanien'kéha"],['oià:ta','oyà:ta'],['tsiá:ta','tsyá:ta'],['kaná꞉ta','kaná:ta'],['Kaná:ta'.normalize('NFD'),'kaná:ta'],['raksá:’a',"raksá:'a"]])assert.deepEqual(P.mohawk(a),P.mohawk(b),a);
for(const bad of ['','two words','pst','kaná:tá','ka:na','vaca'])assert.throws(()=>P.mohawk(bad),RangeError,bad);
vowels('mohawk');
words(Object.values(list),'moh');
// Renard 2023, Table 3: mean length of short and long vowels (ms), here as they sound between stops.
const lengths={a:[133,287],e:[109,298],i:[114,265],o:[139,268],en:[102,291]},mean=x=>x.reduce((a,b)=>a+b,0)/x.length,heard={short:[],long:[]},mark={a:'áà',e:'éè',i:'íì',o:'óò',en:'éè'};
for(const [v,want] of Object.entries(lengths))['short','long'].forEach((kind,i)=>{const x=open(P.mohawk('t'+mark[v][i]+v.slice(1)+(i?':':'')+'ta')[0],'moh')[0];near(x,want[i],35,v+' '+kind);heard[kind].push(x)});
near(mean(heard.long),282,12,'long');near(mean(heard.short),119,20,'short');
// Breath after stops in the same study: 15 ms for d, 30 for ɡ, and 92 for k before h.
const puffs=['tá:ta','ká:ta','khá:ta'].map(w=>breath(P.mohawk(w)[0],'moh'));[15,30,92].forEach((x,i)=>near(puffs[i],x,8,'breath'));
// Creaky voice comes before a glottal stop inside a word.
for(const w of ["raksá:'a","kanien'kéha","ki'"]){const {nodes}=make(P.mohawk(w)[0],'moh'),z=nodes.find(n=>n.sound==='creak'),g=nodes.find(n=>n.sound==='ʔ');assert(z&&z.on<g.on,w)}
// The three accents. Pitch is up at the start of a falling one and down at its end, and up to the end of a rising one.
const at=w=>{const {nodes,tune}=make(P.mohawk(w)[0],'moh'),v=nodes.filter(n=>n.role==='vowel')[1];return [.25,.5,.9].map(x=>tune[Math.round(v.on+40+(v.long-60)*x)])},rise=at('onón:ta'),fall=at('onòn:ta');
assert(rise[1]>3&&rise[2]>2.5,'rising '+rise);assert(fall[0]>2&&fall[2]<rise[2]-2.5,'falling '+fall);
// A falling accent in the first syllable is high when the voice starts, and falls by the end of the vowel.
for(const w of ["ì:'i",'kà:sere']){const {nodes,air,tune}=make(P.mohawk(w)[0],'moh'),v=nodes.find(n=>n.role==='vowel'),on=Math.max(v.on,air.can.indexOf(true)),off=v.on+v.long-20,[a,b,c]=[.1,.5,1].map(x=>tune[Math.round(on+(off-on)*x)]);assert(a>2.5&&b<a+1.5&&c<a-3,w+' falls '+[a,b,c])}
for(const w of ['onón:ta','onòn:ta','kanákta',"onón:ta'","onòn:ta'","kanákta'"]){const {air,tune}=make(P.mohawk(w)[0],'moh');assert(tune[air.can.lastIndexOf(true)]<-2.5,w+' ends low')}
console.log('PASS Mohawk: '+Object.keys(list).length+' spellings, vowels, long/short '+[heard.long,heard.short].map(x=>Math.round(mean(x))).join('/')+' ms, breath '+puffs.join('/')+' ms, creaky voice, rising '+rise.map(x=>x.toFixed(1))+' and falling '+fall.map(x=>x.toFixed(1)));

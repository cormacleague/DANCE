'use strict';
// Checks Quechua spelling, vowels, ejectives, and pitch. Numbers and sources: docs/text.md, docs/vowels.md and docs/pitch.md.
// It says nothing about how the words sound to a listener.
const {assert,P,near,make,open,breath,spellings,vowels,words}=require('./spoken.cjs');
const list={"q'uñi":'ˈqʼo.ɲi',"t'anta":'ˈtʼan.ta',sunqu:'ˈsoɴ.qo',sonqo:'ˈsoɴ.qo',urqu:'ˈoɾ.ʁo',wasi:'ˈwa.si',runa:'ˈɾu.na',punchaw:'ˈpun.t͡ʃaw',qhichwa:'ˈqʰeʃ.wa',muqu:'ˈmo.ʁo',"p'ajqa":'ˈpʼaχ.qa',llaqta:'ˈʎaχ.ta',"ch'aki":'ˈt͡ʃʼa.ki',
  arí:'aˈɾi',ñuqa:'ˈɲo.ʁa',runap:'ˈɾu.nax',paqarin:'paˈʁa.ɾin',phuyu:'ˈpʰu.ju',mikhuy:'ˈmi.kʰuj',kunka:'ˈkuŋ.ka'};
spellings(list,P.quechua,'qu');
assert.deepEqual(P.quechua('q’uñi'),P.quechua("q'uñi"));
for(const bad of ['','vz','st',"at'",'ha ka'])assert.throws(()=>P.quechua(bad),RangeError,bad);
vowels('quechua');
words(["q'uñi","t'anta",'sunqu','qhichwa','llaqta','mikhuy','kunka'].map(w=>list[w]),'qu');
// Ejectives: about 91 ms from release to voice. An ejective raises the pressure in the mouth above that of the lungs.
const out=['p','t','k','q'].map(c=>breath('ˈ'+c+'ʼa.ta','qu'));out.forEach(x=>near(x,91,12,'ejective'));
{const {air}=make('ˈtʼa.ta','qu'),[a,b]=air.spans[0];assert(Math.max(...air.mouth.slice(a,b))>12)}
near(breath('ˈqa.ta','qu'),20,8,'plain q');
{const {air,nodes}=make(list.muqu,'qu'),q=nodes.find(n=>n.sound==='ʁ');assert(air.can.slice(Math.round(q.on),Math.round(q.on+q.long)).every(Boolean),'q between vowels has voice')}
// O'Rourke (2009): the peak comes 50 to 85 ms before the stressed syllable ends, about 2.7 semitones up, then a fall of about 5.8.
const lag=[],up=[],down=[];
for(const w of ['wasi','warmi','puriran','sabino','pananwan','muqu']){
  const ipa=P.quechua(w)[0],{air,nodes,tune}=make(ipa,'qu'),n=ipa.split(/[.ˈ]/).filter(Boolean).length,next=nodes.find(x=>x.syllable===n-1&&x.role==='onset').on+25,high=Math.max(...tune);
  lag.push(tune.indexOf(high)-next);up.push(high);down.push(high-tune[air.can.lastIndexOf(true)]);
}
const mean=x=>x.reduce((a,b)=>a+b,0)/x.length;
near(mean(lag),-69,12,'peak');near(mean(up),2.7,.4,'rise');near(mean(down),5.8,.5,'fall');
console.log('PASS Quechua: '+Object.keys(list).length+' spellings, vowels, ejectives '+out.join('/')+' ms, peak '+Math.round(mean(lag))+' ms from the end of the syllable, rise '+mean(up).toFixed(1)+', fall '+mean(down).toFixed(1));

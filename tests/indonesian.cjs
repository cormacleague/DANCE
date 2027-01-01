'use strict';
// Checks Indonesian spelling, the word list, vowels, timing, held stops, and pitch. Numbers and sources: docs/text.md, docs/vowels.md and docs/pitch.md.
// It says nothing about how the words sound to a listener.
const {assert,P,near,make,open,breath,spellings,vowels,words}=require('./spoken.cjs'),D=require('../text/indonesian.js');
const look=w=>P.indonesian(w,D);
// As in the examples of Soderberg & Olson (2008), with their [ɾ] for r between vowels.
const list={pacat:'ˈpa.t͡ʃat̪̚',babat:'ˈba.bat̪̚',masuk:'ˈma.sʊʔ',wajah:'ˈwa.d͡ʒah',dacing:'ˈda.t͡ʃɪŋ',jarum:'ˈd͡ʒa.ɾʊm',nyaman:'ˈɲa.man',syarat:'ˈʃa.ɾat̪̚',ngengat:'ŋəˈŋat̪̚',maaf:'ˈma.ʔaf',becak:'ˈbe.t͡ʃaʔ',benar:'bəˈnar',bobot:'ˈbɔ.bɔt̪̚',pantai:'ˈpan.t̪ai̯',pisau:'ˈpi.sau̯',
  murid:'ˈmʊ.ɾɪt̪̚',seorang:'səˈʔo.ɾaŋ',keenam:'kə.ʔəˈnam',akhirnya:'aˈxir.ɲa',fakta:'ˈfak̚.t̪a',lihat:'ˈli.hat̪̚',sudah:'ˈsu.dah',
  laut:'ˈla.ʊt̪̚',perempuan:'pə.ɾəmˈpu.an','orang-orang':'ˌo.ɾaŋˈʔo.ɾaŋ'};
spellings(list,look,'id');
assert(D.count>2500&&D.count<D.of/4);assert.deepEqual(look('teras'),['ˈt̪e.ɾas','t̪əˈɾas']);assert.deepEqual(look('bésok'),look('besok'));
assert.deepEqual(look('belum'),['bəˈlʊm']);assert.deepEqual(P.indonesian('besok'),['bəˈsɔʔ']); // Without the list, e is [ə].
for(const bad of ['','ñam','two words','pst','x'])assert.throws(()=>look(bad),RangeError,bad);
// Every entry of the list can be read.
for(const line of D.text.trim().split('\n'))for(const ipa of look(line.split(' ')[0]))assert.equal(P.write(P.read(ipa,'id')),ipa,line);
vowels('indonesian');
words(Object.values(list),'id',25);
const sound=(w,k)=>open(look(w)[0],'id').at(k);
near(sound('kata',0),107,10,'inside');near(sound('babat',-1),130,15,'closed end');near(sound('kata',-1),200,15,'open end');near(sound('benar',0),48,10,'ə');
const puffs=['pipi','tahu','kata'].map(w=>breath(look(w)[0],'id'));[10,15,25].forEach((x,i)=>near(puffs[i],x,6,'breath'));
// A last stop is never released: the airway stays shut until the voice has long been over.
for(const w of ['babat','cakap']){const {air}=make(look(w)[0],'id'),end=air.spans.at(-1)[1];assert(end-air.can.lastIndexOf(true)>150,w)}
// Pitch is highest in or just after the syllable that stands out, and ends low.
for(const w of ['bahasa','kucing','benar']){const {nodes,air,tune}=make(look(w)[0],'id'),top=tune.indexOf(Math.max(...tune)),k=P.read(look(w)[0],'id').findIndex(y=>y.stress),v=nodes.find(n=>n.id==='V'+(k+1));assert(top>v.on&&top<v.on+300,w);assert(tune[air.can.lastIndexOf(true)]<-2,w)}
console.log('PASS Indonesian: '+Object.keys(list).length+' spellings, '+D.count+' listed words, vowels, lengths, held stops, breath '+puffs.join('/')+' ms, pitch');

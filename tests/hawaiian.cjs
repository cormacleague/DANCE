'use strict';
// Checks Hawaiian spelling, stress, vowels, lengths, breath, and pitch. Numbers and sources: docs/text.md, docs/vowels.md and docs/pitch.md.
// It says nothing about how the words sound to a listener.
const {assert,P,near,make,open,breath,spellings,vowels,words}=require('./spoken.cjs');
const list={aloha:'aˈlo.ha','Hawaiʻi':'haˈvai̯.ʔi','ʻāina':'ˈʔaːi̯.na',keiki:'ˈkei̯.ki',mahalo:'maˈha.lo',makuahine:'ma.ku.aˈhi.ne','ʻelemakule':'ʔe.le.maˈku.le',Honolulu:'ˌho.noˈlu.lu',kai:'kai̯','auwē':'ˌau̯ˈweː','ʻōlelo':'ˌʔoːˈle.lo',"mu'umu'u":'ˌmu.ʔuˈmu.ʔu',wahine:'vaˈhi.ne',
  'humuhumunukunukuāpuaʻa':'hu.mu.hu.mu.nu.ku.nu.kuˌaː.puˈa.ʔa','mānoa':'ˌmaːˈno.a'};
spellings(list,P.hawaiian,'haw');
assert.equal(P.hawaiian("Hawai'i")[0],P.hawaiian('Hawaiʻi')[0]);
for(const bad of ['','brad','sala','kalk','two words','ʻ'])assert.throws(()=>P.hawaiian(bad),RangeError,bad);
vowels('hawaiian');
words(['Hawaiʻi','ʻāina','keiki','mahalo','makuahine','Honolulu','humuhumunukunukuāpuaʻa'].map(w=>list[w]),'haw',30);
const voice=['p','k'].map(c=>breath('ˈ'+c+'a.la','haw'));near(voice[0],38,8,'p');near(voice[1],52,8,'k'); // Parker Jones 2018.
// A stressed vowel that glides, inside a word (Kettig 2023), and a long one against a short one.
const glide=Math.round(['ˈkai̯.ka','ˈkau̯.ka','ˈkei̯.ka','ˈkou̯.ka'].reduce((t,w)=>t+open(w,'haw')[0]/4,0)),long=open('ˈkaː.ka','haw')[0],short=open('ˈka.ka','haw')[0];
near(glide,160,25,'glide');assert(long>short*1.4);
// The voice stops for the ʻokina.
const {air,tune,nodes}=make(list['Hawaiʻi'],'haw'),k=nodes.find(n=>n.sound==='ʔ');assert(!air.can[Math.round(k.on+60)]);
const top=tune.indexOf(Math.max(...tune)),v=nodes.filter(n=>n.role==='vowel');assert(top>v[1].on&&top<v[2].on+60,'peak '+top);assert(tune[air.can.lastIndexOf(true)]<-2);
console.log('PASS Hawaiian: '+Object.keys(list).length+' spellings, vowels, breath '+voice.join('/')+' ms, lengths '+[short,long,glide].join('/')+' ms, ʻokina, pitch');

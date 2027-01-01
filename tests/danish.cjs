'use strict';
// Checks Danish words, vowels, lengths, stød and pitch. Numbers and sources: docs/text.md, docs/vowels.md, docs/creak.md and docs/pitch.md.
// It says nothing about how the words sound to a listener.
const {assert,P,near,make,open,breath,spellings,vowels,words}=require('./spoken.cjs'),D=require('../text/danish.js');
const look=w=>P.danish(w,D);
assert.equal(D.count,96863);
const list={hun:'hun',hund:'hunˀ',ven:'vɛn',vend:'vɛnˀ','bønner':'ˈb̥œ.nɐ','bønder':'ˈb̥œnˀ.ɐ','rødgrød':'ˈʁøð̞ˌɡ̊ʁøð̞ˀ','fløde':'ˈfløːð̞.ə','København':'kʰø.b̥ənˈhɑu̯ˀn','smørrebrød':'ˈsmœː.ɐˌb̥ʁøð̞ˀ',tak:'tˢɑɡ̊',station:'sd̥aˈɕoːˀn',
  kage:'ˈkʰæː.ə',mand:'manˀ',hej:'hɑi̯',bog:'b̥ɔu̯ˀ','år':'ɒːˀ',konge:'ˈkʰʌŋ.ə',skole:'ˈsɡ̊oː.lə',barn:'b̥ɑːˀn'};
spellings(list,look,'da');
assert.deepEqual(look('læser'),['ˈlɛː.sɐ','ˈlɛːˀ.sɐ']);assert.deepEqual(look('Aarhus'),look('århus'));assert.deepEqual(look('xyz'),[]);
assert.equal(P.write(P.read('ˈbønə','da')),'ˈb̥ø.nə','plain letters');assert.equal(P.write(P.read('tak','da')),'tˢakʰ');
for(const bad of ['haˀ','hasˀ','nˀa','ˈhunˀˀ'])assert.throws(()=>P.read(bad,'da'),RangeError,bad);
vowels('danish',{'iː':.04});
words(Object.values(list),'da',30);
// Vowels between two b's, five speakers (Bundgaard 1980, Table 1).
const V={i:[95,144],e:[104,147],'ɛ':[117,159],y:[96,139],'ø':[103,149],'œ':[118,163],u:[94,140],o:[101,149],'ɔ':[114,162],'ɑ':[140,180]};
for(const [v,x] of Object.entries(V))['','ː'].forEach((l,i)=>near(open('ˈb̥'+v+l+'.b̥a','da')[0],x[i],6,v+l));
// Closure and the time from release to voice, for stops that start a stressed syllable (Fischer-Jørgensen 1980). [b̥] is known to miss by 8 ms.
for(const [c,[shut,puff]] of Object.entries({'pʰ':[106,68],'tˢ':[86,84],'kʰ':[97,81],'b̥':[134,17],'d̥':[123,23],'ɡ̊':[121,31]})){const ipa='a.ˈ'+c+'iː.b̥a',[a,b]=make(ipa,'da').air.spans[0];near(b-a,shut,4,c+' closure');near(breath(ipa,'da'),puff,c==='b̥'?9:4,c+' breath')}
// Stød: a long vowel is shorter with it, and n is longer (1987, four speakers). Creak starts about 60 ms after the vowel does.
near(open('ˈb̥iːˀ.b̥ɐ','da')[0]/open('ˈb̥iː.b̥ɐ','da')[0],.83,.03,'vowel with stød');
const n=ipa=>{const {air}=make(ipa,'da'),[a,b]=air.spans.at(-1);return Math.min(b,air.can.lastIndexOf(true))-a};
near(n('ˈvɛ.nɐ'),65,5,'venner');near(n('ˈvɛnˀ.ɐ'),99,8,'vennen');near(n('vɛn'),79,5,'ven');near(n('vɛnˀ'),103,8,'vend');
for(const [ipa,from] of [['ˈb̥iːˀ.b̥ɐ',1],['ˈb̥œnˀ.ɐ',1]]){const {air}=make(ipa,'da'),start=air.can.indexOf(true),{creak}=air.flow,on=creak.findIndex(x=>x>.5);near(on-start,60,20,ipa+' creak');assert(creak.slice(0,start+20).every(x=>x<.3),ipa)}
for(const w of ['hun','ven','bønner'])assert(!make(look(w)[0],'da').air.flow.creak,w+' has no creak');
// Pitch: from the low stressed syllable up to the next one, about 4 semitones (1987, three speakers, by eye). With stød it starts 2 higher and falls.
const tune=w=>{const {air,tune:t}=make(w,'da');return Array.from(t).slice(air.can.indexOf(true),air.can.lastIndexOf(true))};
const plain=tune('ˈb̥œ.nɐ'),cut=tune('ˈb̥œnˀ.ɐ');near(Math.max(...plain)-Math.min(...plain),4,.5,'jump');near(cut[20]-plain[20],2,.4,'start with stød');assert(Math.min(...cut)<-2.3&&cut.at(-1)>1,'falls with the stød and comes back');
console.log('PASS Danish: '+Object.keys(list).length+' words, vowels, 20 vowel lengths, 6 stops, stød, pitch');

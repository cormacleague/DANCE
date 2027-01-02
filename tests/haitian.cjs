'use strict';
// Checks Haitian Creole spelling, vowels, lengths, breath and pitch. Numbers and sources: docs/text.md, docs/vowels.md and docs/pitch.md.
// It says nothing about how the words sound to a listener.
const {assert,P,W,near,make,open,breath,spellings,vowels,words}=require('./spoken.cjs');
const look=P.haitian;
// The first group is transcribed in the APiCS survey, which writes ẽ õ for our ɛ̃ ɔ̃. The second follows the spelling.
const list={lanmen:'lãˈmɛ̃',lanmè:'lãˈmɛ',bawon:'baˈwɔ̃',bawo:'baˈwo',lak:'lak',lank:'lãk',pi:'pi',pe:'pe',pè:'pɛ',pen:'pɛ̃',pa:'pa',pan:'pã',pò:'pɔ',pon:'pɔ̃',po:'po',pou:'pu',uit:'ɥit',uityèm:'ɥiˈtjɛm',lannuit:'lãˈnɥit',wi:'wi',
  nou:'nu',kreyòl:'kɣeˈjɔl',ayisyen:'a.jiˈsjɛ̃',moun:'mun',machin:'maˈʃin',chanm:'ʃãm',grenn:'ɡɣɛ̃n',konn:'kɔ̃n',lang:'lãŋ',mango:'mãˈɡo',pàn:'pan',kanna:'kãˈna',anana:'a.naˈna',diri:'diˈɣi',dlo:'dlo',zanmi:'zãˈmi',manje:'mãˈʒe',bonjou:'bɔ̃ˈʒu',
  rezon:'ɣeˈzɔ̃',oungan:'ũˈɡã',timoun:'tiˈmun',lekòl:'leˈkɔl',pyebwa:'pjeˈbwa',larivyè:'la.ɣiˈvjɛ',travay:'tɣaˈvaj',zòrèy:'zɔˈɣɛj',vwazen:'vwaˈzɛ̃',tchotcho:'t͡ʃoˈt͡ʃo',djaz:'d͡ʒaz',disk:'disk',taks:'taks',Ayiti:'a.jiˈti'};
spellings(list,look,'ht');
for(const [a,b] of [['KREYÒL','kreyòl'],['kreyo\u0300l','kreyòl'],["m'ap",'map'],['taks','tax']])assert.deepEqual(look(a),look(b),a);
for(const bad of ['','qa','cat','lune','m','pòt!','lah'])assert.throws(()=>look(bad),RangeError,bad);
vowels('haitian');
words(Object.values(list),'ht');
// The vowel before a stop, and the time the air is stopped with its breath (medians of one reading, Salesky et al. 2020).
for(const c of ['p','t','k','b','d','ɡ','m','n']){const [first,last]=open(`ta.${c}aˈta`,'ht');near(first,108,12,'a before '+c);near(last,108,12,'a after '+c)}
for(const [c,ms] of Object.entries({p:100,t:100,k:95,b:75,d:95,'ɡ':85,m:75,n:75})){const w=`ta.${c}aˈta`,[a,b]=make(w,'ht').air.spans[1];near(b-a+(/[ptk]/.test(c)?breath(w,'ht',1):0),ms,12,'length of '+c)}
near(open('ta.tɛ̃ˈta','ht')[1],115,12,'nasal vowel');near(open('ta.teˈta','ht')[1],85,12,'e');
// Each nasal vowel opens the nose and has its own mouth.
const nose=ipa=>JSON.stringify(W.graph(P.read(ipa,'ht'),ipa,'ht')).includes('"NAS"');assert(nose('pã')&&!nose('pa'));
// Pitch stays level and falls in the last syllable.
for(const w of ['kreyòl','lanmè','zanmi','ayisyen','Ayiti','timoun']){
  const {air,tune,nodes}=make(look(w)[0],'ht'),a=air.can.indexOf(true),z=air.can.lastIndexOf(true),last=nodes.filter(n=>n.role==='vowel').at(-1);
  near(tune[a],.2,.3,w+' start');near(tune[Math.round(last.on)],-.2,.5,w+' before the last vowel');near(tune[z],-2.8,.5,w+' end');
}
console.log('PASS Haitian Creole: '+Object.keys(list).length+' words, vowels, lengths around 8 consonants, closures, nasal vowels, pitch of 6 words');

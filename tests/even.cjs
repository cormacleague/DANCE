'use strict';
// Checks Even spelling, vowels, lengths, breath and pitch. Numbers and sources: docs/text.md, docs/vowels.md and docs/pitch.md.
// It says nothing about how the words sound to a listener.
const {assert,P,near,make,open,breath,spellings,vowels,words}=require('./spoken.cjs');
const look=P.even;
const list={'эвэн':'ˈe.wən','бу':'buː','мут':'mut','оран':'ˈɔ.rɐn','окат':'ˈɔ.qaːt','тунӈан':'ˈtʊn.ŋɐn','мо':'mɔː','мө':'moː','дю':'d͡ʒʊː','дӫр':'d͡ʒoːr','мян':'mɪa̯n','тек':'tie̯k','екэ':'ˈie̯.kə','як':'ɪa̯q','хил':'ħil','хиги':'ˈħɪ.ɣɪ','дыл':'dɪɫ','дыгэн':'ˈdi.ɣən',
  'абгар':'ˈab.ɡɐr','тог':'tɔɣ','агды':'ˈaɣ.dɪ','эгден':'ˈeɡ.d͡ʒən','эрэгэр':'ˈe.rə.ɣər','уркэ':'ˈur.kə','няри':'ˈɲa.rɪ','хунадь':'ˈħʊ.nɐd͡ʒ','гяки':'ˈɡɪa̯.kɪ','илчар':'ˈɪlʲ.t͡ʃɐr','бэлэн':'ˈbe.lən','нам':'nam','ньам':'ɲam','төӈэр':'ˈto.ŋeːr','икэли':'ˈi.keː.li','хоя':'ˈħɔː.jɐ','кам':'qam',
  'пэктэрэвун':'ˈpek.tə.reː.wun','чурит':'ˈt͡ʃʊː.rɪt','осикат':'ˈɔ.sɪ.qɐt','бэй':'bej'};
spellings(list,look,'eve');
for(const [a,b] of [['ЭВЭН','эвэн'],['окāт','окат'],['ока\u0304т','окат'],['тунңан','тунӈан'],['бӯ','бу'],['няри','ньари']])assert.deepEqual(look(a.replace('ā','а\u0304')),look(b),a);
for(const bad of ['','бт','even','жук','эка','ьа','б\u0304а','скат','эвэн!'])assert.throws(()=>look(bad),RangeError,bad);
// A word keeps to one set of vowels.
for(const x of Object.values(list))assert(!(/[aɔɪʊɐ]/.test(x)&&/[eouə]|i(?!̯)/.test(x.replace(/ie̯/g,''))),x);
vowels('even');
words(Object.values(list),'eve',40);
// Vowels beside each consonant, and by themselves (four speakers, Aralova 2015). [ə] is two thirds of [e] (Morozova and others 2023).
for(const c of 'p b t d k q ɡ s ħ t͡ʃ m n ɲ ŋ'.split(' ')){const [a,b]=open(`ˈba.${c}aː.ba`,'eve');near(a,99,12,'a before '+c);near(b,200,14,'aː after '+c)}
for(const [v,ms] of Object.entries({i:100,'ɪ':134,e:93,o:93,'ɔ':120,u:88,'ʊ':88,'iː':216,'ɪː':189,'eː':160,'oː':208,'ɔː':216,'uː':215,'ʊː':221,'ie̯':170,'ɪa̯':200}))near(open(`ˈt${v}.ta.ta`,'eve')[0],ms,14,v);
near(open('ˈta.tə.ta','eve')[1],62,12,'ə');
for(const c of ['k','q'])near(breath(c+'aː','eve'),47,12,'breath of '+c);
// Pitch is highest in the first syllable and lowest at the end (ours).
for(const w of ['эвэн','оран','окат','тунӈан','пэктэрэвун']){
  const {air,tune,nodes}=make(look(w)[0],'eve'),a=air.can.indexOf(true),z=air.can.lastIndexOf(true),all=Array.from(tune).slice(a,z+1),top=a+all.indexOf(Math.max(...all)),second=nodes.filter(n=>n.role==='vowel')[1];
  assert(top<second.on,w+' peak');assert(Math.max(...all)>1.4,w+' top');assert(tune[z]<-2&&tune[z]<=Math.min(...all)+.01,w+' end '+tune[z]);
}
console.log('PASS Even: '+Object.keys(list).length+' words, 10 vowels, lengths around 14 consonants, two sets of vowels, breath, pitch of 5 words');

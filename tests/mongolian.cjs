'use strict';
// Checks Mongolian spelling, vowels, lengths, breath and pitch. Numbers and sources: docs/text.md, docs/vowels.md and docs/pitch.md.
// It says nothing about how the words sound to a listener.
const {assert,P,near,make,open,breath,spellings,vowels,words}=require('./spoken.cjs');
const look=P.mongolian;
const list={'бид':'pit','морь':'mɔrʲ','монгол':'mɔŋ.ɢəɮ','хана':'xan','бага':'paɢ','баг':'paɡ','дотор':'tɔ.tʰər','тэмээ':'tʰe.meː','сайн':'sæːŋ','байна':'pæːn','баярлалаа':'pa.jər.ɮə.ɮaː','нар':'nar','ус':'ʊs','хүн':'xuŋ','алт':'aɬtʰ','татах':'tʰa.tʰəx','тал':'tʰaɮ','тос':'tʰɔs','эцэг':'e.t͡sʰəɡ','сургууль':'sʊr.ɢʊːlʲ','хөх':'xɵx','хөөр':'xoːr','гэр':'ɡer','гол':'ɢɔɮ','нохой':'nɔ.xɔi̯','уул':'ʊːɮ',
  'мянга':'mʲaŋɢ','хялбар':'xʲaɮ.bər','ерөнхий':'jɵ.rəŋ.xiː','юү':'juː','юу':'jʊː','ер':'jer','үйл':'ui̯ɮ','тийм':'tʰiːm','Улаанбаатар':'ʊ.ɮaːn.baː.tʰər','сонин':'sɔ.nʲəŋ','амиараа':'a.mʲaː.raː','хонь':'xɔnʲ','оюутан':'ɔ.jʊː.tʰəŋ','аймаг':'æː.məɡ','хоёр':'xɔ.jər','зураг':'t͡sʊ.rəɡ'};
spellings(list,look,'mn');
for(const [latin,cyrillic] of Object.entries({mongol:'монгол',Ulaanbaatar:'Улаанбаатар',sain:'сайн',khün:'хүн',mori:'мори',tsagaan:'цагаан',"mor'":'морь',yum:'юм',shuvuu:'шувуу'}))assert.deepEqual(look(latin),look(cyrillic),latin);
for(const bad of ['','монgol','кофе!','ррр'])assert.throws(()=>look(bad),RangeError,bad);
vowels('mongolian');
words(Object.values(list),'mn',30);
// The first vowel, long and short: in a word of one syllable, and before that in an open and a closed syllable (five speakers, Kenstowicz 2023).
for(const [w,ms] of Object.entries({'taːt':350,'taː.taːt':237,'taːt.taːt':186,tat:136,'ta.taːt':90,'tat.taːt':78,'tæːt':349,'nar':136,'saːs':350}))near(open(w,'mn')[0],ms,10,w);
// From release to voice, by what follows (eight speakers, Jatteau & Hejná 2018).
for(const [w,ms] of Object.entries({'tʰaɮ':63,'tʰaɡ':53,'tʰɔs':52,'tʰa.tʰəx':34,'taɮ':13}))near(breath(w,'mn'),ms,7,w+' breath');
// Breath comes before an aspirated stop inside and at the end of a word, and before no other.
for(const [w,ms] of [['ta.tʰəx',52],['tatʰ',46],['taːtʰ',46],['ta.taːt',0],['tʰaɡ',0]]){const {nodes,rules}=make(w,'mn'),b=nodes.filter(n=>n.role==='breathy');assert.equal(b.length,ms?1:0,w);if(ms){const early=rules.find(r=>r.to===b[0].id).lag_deg;near(early/-.72,ms,1,w)}}
// Pitch of a word of two syllables: high in a long first vowel, or low in a short one and high in the second. It ends low (one speaker, Karlsson, by eye).
const pitch=w=>{const {air,tune}=make(w,'mn');return Array.from(tune).slice(air.can.indexOf(true),air.can.lastIndexOf(true))};
for(const w of ['jaːɬ.tʰəɡ','taː.taːt']){const t=pitch(w),top=t.indexOf(Math.max(...t));near(Math.max(...t),4.2,.5,w+' top');assert(top<t.length*.8&&t[0]<2.6&&t.at(-1)<-1,w)}
for(const w of ['jaɬ.tʰəɡ','ta.taːt']){const t=pitch(w),top=t.indexOf(Math.max(...t));near(Math.min(...t.slice(0,t.length>>1)),-.6,.4,w+' low');assert(top>t.length*.4&&Math.max(...t)>.9&&t.at(-1)<-1,w)}
console.log('PASS Mongolian: '+Object.keys(list).length+' words, 9 in Latin letters, vowels, 9 vowel lengths, breath before and after stops, pitch');

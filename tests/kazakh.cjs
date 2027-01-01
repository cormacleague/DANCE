'use strict';
// Checks Kazakh spelling, vowels, lengths, breath and pitch. Numbers and sources: docs/text.md, docs/vowels.md and docs/pitch.md.
// It says nothing about how the words sound to a listener.
const {assert,P,near,make,open,breath,spellings,vowels,words}=require('./spoken.cjs');
const look=P.kazakh;
// Most are examples of McCollum & Chen 2021, without the marks for length, rounding and retraction.
const list={'дала':'d̪ɑ.ɫɑ','қазы':'qɑ.zə','қырық':'qə.rəq','кісі':'kɪ.sɪ','көп':'kɵp','құлақ':'qʊ.ɫɑq','күн':'kʏn','құн':'qʊn','мал':'mɑɫ','ит':'it̪','ет':'jet̪','екі':'je.kɪ','ту':'t̪u','тау':'t̪ɑw','сый':'səj','ілу':'ɪ.lu','қиын':'qi.jən','суық':'su.wəq','уақыт':'wɑ.qət̪','бауыр':'bɑ.wər',
  'бұлт':'bʊɫt̪','халық':'χɑ.ɫəq','халқы':'χɑɫ.qə','ауыз':'ɑ.wəz','баға':'bɑ.ʁɑ','мектеп':'mek.t̪ep','тәж':'t̪æʒ','жиһан':'ʒi.hɑn','вагон':'vɑ.ɡon','шапанға':'ʃɑ.pɑŋ.ʁɑ','кезсе':'kes.se','тасжол':'t̪ɑʃ.ʃoɫ','бесжүз':'beʃ.ʃʏz','аю':'ɑ.ju','домбыра':'d̪om.bə.rɑ'};
spellings(list,look,'kk');
for(const [latin,cyrillic] of Object.entries({Qazaqstan:'Қазақстан','İT':'ит',Iludıñ:'ілудің','jäne':'және',kün:'күн','qūqyq':'құқық',adamdarğa:'адамдарға',tiıs:'тиіс',bauyrmaldyq:'бауырмалдық'}))assert.deepEqual(look(latin),look(cyrillic),latin);
for(const bad of ['','қaзақ','кофе!','ррр'])assert.throws(()=>look(bad),RangeError,bad);
vowels('kazakh');
words(Object.values(list),'kk',30);
// Vowels in the first, a middle and the last syllable, between stops, one woman (Table 15).
for(const [v,lengths] of [['ɑ',[78,92,132]],['ə',[33,42,77]]])open(`q${v}.t̪${v}.t̪${v}t̪`,'kk').forEach((x,i)=>near(x,lengths[i],11,v+' in syllable '+(i+1)));
// From release to voice (Table 1), and voice before the release of b d ɡ at the start of a word.
for(const [c,ms] of Object.entries({p:49,'t̪':28,k:36,q:33}))near(breath(c+'ɑ.t̪ɑ','kk'),ms,4,c+' breath');
for(const [c,ms] of Object.entries({b:48,'d̪':46,'ɡ':72})){const {air}=make(c+'ɑ.t̪ɑ','kk');near(air.spans[0][1]-air.can.indexOf(true),ms,25,c+' has voice early')}
// Pitch sinks from the first syllable to the last by 1.6 semitones (Table 14).
for(const w of ['қазақ','балаларда']){const {air,tune}=make(look(w)[0],'kk'),t=Array.from(tune).slice(air.can.indexOf(true),air.can.lastIndexOf(true));near(t[0],0,.1,w);near(t.at(-1),-1.6,.3,w);assert(t.every((x,i)=>!i||x<=t[i-1]+.02),w+' only sinks')}
console.log('PASS Kazakh: '+Object.keys(list).length+' words, 9 in Latin letters, vowels, 6 vowel lengths, 7 stops, pitch');

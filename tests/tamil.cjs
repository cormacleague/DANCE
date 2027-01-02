'use strict';
// Checks Tamil spelling, vowels, lengths, breath and pitch. Numbers and sources: docs/text.md, docs/vowels.md and docs/pitch.md.
// It says nothing about how the words sound to a listener.
const {assert,P,near,make,open,breath,spellings,vowels,words}=require('./spoken.cjs');
const look=P.tamil;
// Words of Balasubramanian (1972), in the spelling and as he says them. A long consonant is written twice here, and his [ɑ] is [a].
const list={'பத்து':'pat̪.t̪ɨ','தலை':'t̪a.lɛ','இலை':'jɛ.lɛ','குடை':'ko.ɽɛ','கடை':'ka.ɽɛ','கூடை':'kuː.ɽɛ','புலி':'pʊ.lɪ','புளி':'pʊ.ɭɪ','பட்டு':'paʈ.ʈɨ','பாட்டு':'paːʈ.ʈɨ','பொட்டு':'poʈ.ʈʊ','பூட்டு':'puːʈ.ʈʊ',
  'பருப்பு':'pa.ɾɨp.pɨ','பொறுப்பு':'po.ɾʊp.pʊ','மரம்':'ma.ɾʌ̃','மலை':'ma.lɛ','மாலை':'maː.lɛ','முலை':'mo.lɛ','மூலை':'muː.lɛ','அம்மா':'am.maː','அப்பா':'ap.paː','அக்கா':'ak.kaː','தம்பி':'t̪am.bɪ','தங்கை':'t̪aŋ.ɡɛ','தாத்தா':'t̪aːt̪.t̪aː','பாட்டி':'paːʈ.ʈɪ',
  'எட்டு':'əʈ.ʈɨ','ஏழு':'əː.ɻɨ','ஆறு':'aː.ɾɨ','அஞ்சு':'aɲ.d͡ʒɨ','ஐந்து':'aɲ.d͡ʒɨ','ஒன்று':'won.nʊ','வண்டி':'ʋaɳ.ɖɪ','வண்டு':'ʋaɳ.ɖɨ','ஊர்':'uː.ɾʊ','ஆண்':'aː.ɳɨ','நாங்கள்':'naːŋ.ɡə','நான்':'nãː','ஏன்':'jẽː','அவன்':'a.ʋʌ̃','அவள்':'a.ʋə',
  'பசி':'pa.ɕɪ','பசை':'pa.ɕɛ','சீப்பு':'ɕiːp.pɨ','பகை':'pa.ɦɛ','முகம்':'mo.ɦʌ̃','முழம்':'mo.ɻʌ̃','பழி':'pa.ɻɪ','குழி':'kʊ.ɻɪ','கற்பு':'kaɾ.pɨ','தீர்ப்பு':'t̪iːɾ.pɨ','கிளி':'kɨ.ɭɪ','கீழே':'kɨː.ɻɛ','இடம்':'ə.ɽʌ̃','விஷம்':'ʋə.ʂʌ̃','பெட்டி':'pəʈ.ʈɪ',
  'யானை':'jaː.nɛ','தேன்':'t̪eːn','மீன்':'miːn','வரும்':'ʋa.ɾɯ̃','இருக்கும்':'ɪ.ɾɨk.kɯ̃','புத்தகம்':'pʊt̪.t̪ə.ɦʌ̃','பந்து':'pan̪.d̪ɨ','பங்கு':'paŋ.ɡɨ','கண்':'kaɳ','கல்':'kal','கள்':'kaɭ','பால்':'paːl','நாய்':'naːj','கை':'kaɪ','பையன்':'paɪ.jʌ̃','அது':'a.ðɨ',
  'கணக்கு':'ka.ɳək.kɨ','பணக்காரன்':'pa.ɳək.kaː.ɾʌ̃','ஆபத்து':'aː.βat̪.t̪ɨ','கழுத்து':'ka.ɻɨt̪.t̪ɨ','நெருப்பு':'nɛ.ɾɨp.pɨ','செருப்பு':'ɕɛ.ɾɨp.pɨ','பொருத்தம்':'po.ɾʊt̪.t̪ʌ̃','முட்டை':'mʊʈ.ʈɛ','ஓநாய்':'woː.naːj','ராஜா':'raː.d͡ʒaː','காற்று':'kaːt̪.t̪ɨ'};
spellings(list,look,'ta');
// Latin letters.
for(const [a,b] of [['paattu','பாத்து'],['pāṭṭu','பாட்டு'],['paaTTu','பாட்டு'],['pazham','பழம்'],['paḻam','பழம்'],['naangaL','நாங்கள்'],['tangai','தங்கை'],['thambi','தம்பி'],['Tambi','தம்பி'],['anju','அஞ்சு'],['vaNDi','வண்டி'],['pachchai','பச்சை'],['kuDai','குடை'],['visham','விஷம்'],['kaaRRu','காற்று']])assert.deepEqual(look(a),look(b),a);
// b d g that begin a word keep their voice. Tamil letters do not show it.
assert.equal(look('baayam')[0],'baː.jʌ̃');assert.equal(look('gaNDu')[0],'ɡaɳ.ɖɨ');
for(const bad of ['','ab cd','qaa','ம்','பத்து!'])assert.throws(()=>look(bad),RangeError,bad);
vowels('tamil');
words(Object.values(list),'ta');
// The first vowel of a word of two syllables, and of one syllable (Balasubramanian 1981, Tables III to V). Long and then short.
for(const c of ['p','t̪','ʈ','k','t͡ʃ']){near(open(`t̪aː${c}.${c}ɨ`,'ta')[0],176,9,'aː before long '+c);near(open(`t̪a${c}.${c}ɨ`,'ta')[0],84,7,'a before long '+c)}
for(const c of ['m','n','ɳ','ɾ','ɽ']){near(open(`t̪aː.${c}ɨ`,'ta')[0],210,9,'aː before '+c);near(open(`t̪a.${c}ɨ`,'ta')[0],104,7,'a before '+c)}
near(open('t̪aːk','ta')[0],261,15,'aː in one syllable');
// How long the air is stopped: 178 ms after a short vowel in a word of two syllables (1981), and about 115 elsewhere (1972, Appendix III).
const stop=(ipa,k=1)=>{const [a,b]=make(ipa,'ta').air.spans[k];return b-a};
for(const c of ['p','t̪','ʈ','k']){near(stop(`pa${c}.${c}ɨ`),178,8,'long '+c);near(stop(`paː${c}.${c}ɨ`),115,11,c+' after a long vowel');near(stop(`pa.la${c}.${c}ɨ`),115,11,c+' in a longer word')}
for(const c of ['m','n','ɳ'])near(stop(`pa${c}.${c}ɨ`),189,8,'long '+c);
// Breath: a little at the start of a word, least for p here, and hardly any inside one (Balasubramanian 1972, Table 17).
near(breath('t̪a.lɛ','ta'),13,4,'t̪');near(breath('pa.lɛ','ta'),9,5,'p');near(breath('ka.lɛ','ta'),12,7,'k');near(breath('pap.pɨ','ta',1),5,5,'p inside a word');
// Pitch climbs to the second-to-last syllable and falls in the last.
for(const w of ['பத்து','தங்கை','யானை','பணக்காரன்','நெருப்பு']){
  const {air,tune,nodes}=make(look(w)[0],'ta'),a=air.can.indexOf(true),z=air.can.lastIndexOf(true),top=Math.max(...tune.slice(a,z)),at=tune.indexOf(top),last=nodes.filter(n=>n.role==='vowel').at(-1);
  near(top,3.8,.5,w+' highest');near(tune[z],-2.3,.7,w+' end');assert(tune[a]<1,w+' starts low');assert(at<last.on+last.long&&at>(a+z)*.45,w+' peak is late');
}
console.log('PASS Tamil: '+Object.keys(list).length+' words, vowels, lengths before 10 consonants, closures, breath, pitch of 5 words');

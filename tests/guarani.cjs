'use strict';
// Checks Guaraní spelling, vowels, lengths, breath and pitch. Numbers and sources: docs/text.md, docs/vowels.md and docs/pitch.md.
// It says nothing about how the words sound to a listener.
const {assert,P,near,make,open,breath,spellings,vowels,words}=require('./spoken.cjs');
const look=P.guarani;
const list={'ñande':'ɲãˈⁿde','ore':'oˈɾe','ñandu':'ɲãˈⁿdu',aguara:'a.ɣʷaˈɾa',mbarakaja:'ᵐba.ɾa.kaˈd͡ʒa',guarani:'ɣʷã.ɾãˈnĩ',"avañe'ẽ":'ã.ʋã.ɲẽˈʔẽ','kuña':'kũˈɲã','mitã':'mĩˈtã','óga':'ˈo.ɣ̞a',"mba'e":'ᵐbaˈʔe',"mba'éichapa":'ᵐbaˈʔei̯.ʃa.pa','porã':'põˈɾã',jagua:'d͡ʒaˈɣʷa',y:'ɨ',yvy:'ɨˈʋɨ',"tembi'u":'tẽ.ᵐbiˈʔu',kuarahy:'kʷa.ɾaˈhɨ',"ñe'ẽ":'ɲẽˈʔẽ','tĩ':'tĩ','petỹ':'pẽˈtɨ̃',jasy:'d͡ʒaˈsɨ',che:'ʃe',hetu:'heˈtu',"mandi'o":'mã.ⁿdiˈʔo','ág̃a':'ˈã.ŋã','kuñataĩ':'kũ.ɲã.tãˈĩ','chénte':'ˈʃen.te','tupã':'tũˈpã',tupa:'tuˈpa',"sapy'a":'sa.pɨˈʔa',ama:'ãˈmã',vaka:'ʋaˈka',"angu'a":'ã.ᵑɡuˈʔa','g̃uahẽ':'ŋʷãˈhẽ','huã':'hwã'};
spellings(list,look,'gn');
for(const [a,b] of [['Ñe’ẽ',"ñe'ẽ"],['kuñataĩ'.normalize('NFD'),'kuñataĩ'],['MITÃ','mitã']])assert.deepEqual(look(a),look(b),a);
for(const bad of ['','tat','xa','ca','stra'])assert.throws(()=>look(bad),RangeError,bad);
vowels('guarani');
words(Object.values(list),'gn',30);
// The length of vowels, which is ours: under stress at the end of a word and before, and without stress.
for(const [w,k,ms] of [['taˈta',1,190],['taˈta',0,90],['ˈta.ta',0,150],['ˈta.ta',1,90],['pãˈpã',1,190]])near(open(w,'gn')[k],ms,8,w);
// A stop before a stressed vowel, oral and nasal: how long it is closed, and its breath (Walker 1998).
for(const [w,held,ms] of [['paˈpa',169,21],['taˈta',165,20],['kaˈka',163,40],['pãˈpã',159,31],['tãˈtã',163,27],['kãˈkã',153,40]]){const {air}=make(w,'gn');near(air.spans[1][1]-air.spans[1][0],held,11,w+' closed');near(breath(w,'gn',1),ms,8,w+' breath')}
// Pitch is high at first, dips before the stressed syllable, is high in it, and ends low (one woman, Jun & Zubizarreta 2022, by eye).
for(const w of [look('aguara')[0],look('mbarakaja')[0],'a.ɣʷaˈɾa.pe']){const {air,tune}=make(w,'gn'),t=Array.from(tune).slice(air.can.indexOf(true),air.can.lastIndexOf(true)),low=t.slice(0,t.length*.75|0),i=low.indexOf(Math.min(...low)),top=Math.max(...t.slice(i));near(t[0],4.9,.7,w+' start');near(low[i],-.9,.5,w+' dip');assert(top>2.3,w+' rises '+top);assert(t.at(-1)<-1,w+' ends low')}
console.log('PASS Guaraní: '+Object.keys(list).length+' words, vowels, 5 vowel lengths, 6 stops, pitch');

'use strict';
// Checks Balsas Nahuatl spelling, high tones, stress, vowels, lengths and pitch. Numbers and sources: docs/text.md, docs/vowels.md and docs/pitch.md.
// It says nothing about how the words sound to a listener.
const {assert,P,near,make,open,breath,spellings,vowels,words}=require('./spoken.cjs');
const look=P.nahuatl;
// Oapan words of Guion and others (2010), Tables 2 to 4 and examples 5 and 8, typed with the h of other villages. The last row is from Amith's abstract.
const list={'ahmōlli':'áˈmoːɬ.li','kihkīskētl':'kíˈkiːs.keːt͡ɬ',tlahsolli:'t͡ɬá.soɬˈli',kwehtomatl:'kʷé.toˈmat͡ɬ','āchihtsīn':'áː.t͡ʃiˈt͡siːn',montahtli:'món.taˈt͡ɬi','tlamahkētl':'t͡ɬá.maˈkeːt͡ɬ','chītahtli':'t͡ʃíː.taˈt͡ɬi',kamohtli:'ká.moˈt͡ɬi','tōmohtli':'tóː.moˈt͡ɬi',
  'ātēnpan':'aːˈteːm.pan','pilisāl':'piˈli.saːɬ','ākaxtetl':'aːˈkaʃ.tet͡ɬ','montsīntli':'monˈt͡siːn.t͡ɬi',kokoxki:'koˈkoʃ.ki',tlapechtli:'t͡ɬaˈpeʃ.t͡ɬi',tlamantli:'t͡ɬaˈman.t͡ɬi',chikiwtli:'t͡ʃiˈkih.t͡ɬi',kamaktli:'kaˈmah.t͡ɬi','tōnalli':'toːˈnaɬ.li',kwexomatl:'kʷeˈʃo.mat͡ɬ',
  nomalakatew:'no.ma.laˈka.teç','ōnowīkakeh':'oː.no.wiːˈka.keh',malakatetl:'ma.laˈka.tet͡ɬ','ōmitstēkakeh':'oː.mis.teːˈka.keh','ōpepetlakak':'oː.pe.peˈt͡ɬa.kak','tētlahtlatas':'téː.t͡ɬaˈt͡ɬa.tas','tēchwīkaskeh':'teːt͡ʃ.wiːˈkas.keh','mitstlapatilīs':'mis.t͡ɬa.paˈti.liːs','nēchtlakōwīskeh':'neːʃ.t͡ɬa.koːˈwiːs.keh','ōtlapākkeh':'oː.t͡ɬaˈpaːh.keh',
  'tēmachtihkētl':'teː.máʃ.tiˈkeːt͡ɬ',chalalahtli:'t͡ʃa.lá.laˈt͡ɬi',tamalayohtli:'ta.ma.lá.joˈt͡ɬi','ōtlakwahtahsikeh':'oː.t͡ɬá.kʷa.taˈsi.keh','tēmaltsīntli':'teː.maɬˈt͡siːn.t͡ɬi',mahtlapalli:'má.t͡ɬaˈpaɬ.li','ōtikpolohkeh':'oː.tih.pó.loˈkeh',
  nokwehton:'nó.kʷeˈton','kohkōlli':'kóˈkoːɬ.li',ohtli:'óˈt͡ɬi'};
spellings(list,look,'ngu');
// An accent places a tone by hand, and then h leaves none. A colon is a line over the vowel.
for(const [a,b] of [['náwá','náˈwá'],['tṓméh','tóːˈméh'],['to:nalli','toːˈnaɬ.li'],['KAMOHTLI','ká.moˈt͡ɬi']])assert.equal(look(a)[0].normalize('NFD'),b.normalize('NFD'),a);
// The older spelling.
for(const [a,b] of [['nahuatl','nawatl'],['quetzalli','ketsalli'],['cihuātl','siwātl'],['cuahuitl','kwawitl'],['coyōtl','koyōtl'],['yāuhtli','yāwtli'],['ajmōlli','ahmōlli']])assert.deepEqual(look(a),look(b),a);
for(const bad of ['','gato','tlp','strak','ñandu','kamu'])assert.throws(()=>look(bad),RangeError,bad);
vowels('nahuatl');
words(Object.values(list),'ngu',30);
// Short [a] without and with stress (Figures 9 and 10), and long vowels, which are ours, next to unlike consonants.
for(const c of ['t','p','k','t͡ɬ','t͡s','t͡ʃ','s','h','m','n']){near(open(`ˈta.${c}a.ta`,'ngu')[0],64,7,'stressed a before '+c);near(open(`ˈta.${c}a.ta`,'ngu')[1],55,7,'a after '+c)}
near(open('ˈtaː.ta','ngu')[0],100,7,'aː with stress');near(open('taːˈta','ngu')[0],85,7,'aː without');near(open('tá.taˈta','ngu')[0],55,7,'a high tone adds no length');
near(breath('ˈta.ta','ngu'),18,8,'breath of t');
// Two [t͡ɬ] with a short vowel between them both close.
assert.equal(make('téː.t͡ɬaˈt͡ɬa.tas','ngu').air.spans.length,4,'t͡ɬ closes again');
// Pitch in the middle of each vowel, in semitones from 140 Hz (Figure 4b, six speakers, by eye).
const mids=ipa=>{const {air,tune}=make(ipa,'ngu'),out=[];let a=-1;for(let t=0;t<=air.can.length;t++){const on=t<air.can.length&&air.can[t]&&!air.spans.some(([x,y])=>t>=x&&t<y);if(on&&a<0)a=t;if(!on&&a>=0){if(t-a>20)out.push(tune[(a+t)>>1]);a=-1}}return out};
for(const [w,want] of [['kokoxki',[-.9,1.5,-1]],['tlapechtli',[-.9,1.5,-1]],['kamaktli',[-.9,1.5,-1]],['montahtli',[.9,-.6,.8]],['kamohtli',[.9,-.6,.8]],['kwehtomatl',[.9,-.6,.8]],['kihkīskētl',[.9,1.4,-.3]]])mids(look(w)[0]).forEach((x,i)=>near(x,want[i],.35,w+' vowel '+(i+1)));
console.log('PASS Nahuatl: '+Object.keys(list).length+' words, tones and stress, vowels, lengths by 10 consonants, pitch of 7 words');

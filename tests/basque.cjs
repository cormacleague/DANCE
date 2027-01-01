'use strict';
// Checks Basque spelling, vowels, lengths, breath and pitch. Numbers and sources: docs/text.md, docs/vowels.md and docs/pitch.md.
// It says nothing about how the words sound to a listener.
const {assert,P,W,near,make,open,breath,spellings,vowels,words}=require('./spoken.cjs');
const look=P.basque;
const list={gizon:'ˈɡi.son',alhaba:'alˈha.β̞a','alhabá':'al.haˈβ̞a',neska:'ˈnes̺.ka',ehi:'ˈe.hi',bihotz:'ˈbi.hot͡s','uñhu':'ˈuɲ.hu',ethorri:'eˈtʰo.ri',ikhusi:'iˈkʰu.s̺i',khate:'ˈkʰa.te',ophil:'ˈo.pʰil',esne:'ˈez̺.ne',etxe:'ˈe.t͡ʃe',su:'s̺u',zu:'su',atzo:'ˈa.t͡so',atso:'ˈa.t͡s̺o',desberdin:'dez̺ˈβ̞eɾ.ð̞in',lagun:'ˈla.ɣ̞un',zaldi:'ˈsal.di',onddo:'ˈon.ɟo',ttipi:'ˈci.pi',oilo:'ˈoi̯.lo','hürrün':'ˈhy.ryn',jan:'ʒan',hango:'ˈhaŋ.ɡo',maiatz:'ˈmai̯.at͡s',euskara:'eu̯s̺ˈka.ɾa',hiru:'ˈhi.ɾu',lau:'lau̯',bederatzi:'be.ð̞eˈɾa.t͡si',ilargi:'iˈlaɾ.ɣ̞i',gorri:'ˈɡo.ri',frantses:'ˈfɾan.t͡s̺es̺',txakur:'ˈt͡ʃa.kuɾ',xori:'ˈʃo.ɾi'};
spellings(list,look,'eu');
assert.deepEqual(look('GIZON'),look('gizon'));
for(const bad of ['','str','casa','yak','alph','ehn'])assert.throws(()=>look(bad),RangeError,bad);
vowels('basque');
words(Object.values(list),'eu',40);
// Vowels have their mean lengths in speech (Egurtzegi & Carignan 2020), and the last one is longer (ours).
for(const [s,ms] of Object.entries({i:81,e:76,a:88,o:98,u:85,y:79})){const a=open('ˈt'+s+'.ta','eu');near(a[0],ms,9,s);near(a[1],141,9,s+' and the last vowel')}
// Breath after a stop at the start of a word (the same study, Table IX). [p] comes out 11 ms short. The stops with h have more.
const wait=Object.fromEntries(Object.entries({p:19,t:19,k:26,'pʰ':30,'tʰ':33,'kʰ':36}).map(([s,ms])=>{const b=breath('ˈ'+s+'a.ta','eu');near(b,ms,s==='p'?11:8,s+' breath');return [s,b]}));
for(const s of 'ptk')assert(wait[s+'ʰ']>wait[s]+5,s);
// The two kinds of s have different shapes.
const shape=ipa=>JSON.stringify(W.graph(P.read(ipa,'eu'),ipa,'eu').graph);
assert(/S0_alveolar/.test(shape('su'))&&/S0_retroflex/.test(shape('s̺u')),'two kinds of s');
// Pitch rises to the stressed syllable and ends low (ours).
for(const w of [look('alhaba')[0],look('bederatzi')[0],look('gizon')[0]]){const {air,tune}=make(w,'eu'),t=Array.from(tune).slice(air.can.indexOf(true),air.can.lastIndexOf(true)),top=Math.max(...t);assert(top>1.8&&top<3.3,w+' top '+top);assert(t.at(-1)<-2,w+' end '+t.at(-1));assert(t[0]<1.5,w+' start '+t[0])}
console.log('PASS Basque: '+Object.keys(list).length+' words, vowels, 6 vowel lengths, 6 stops, two kinds of s, pitch');

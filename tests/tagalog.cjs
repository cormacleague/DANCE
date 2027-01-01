'use strict';
// Checks Tagalog spelling, its word list, vowels, lengths, breath and pitch. Numbers and sources: docs/text.md, docs/vowels.md and docs/pitch.md.
// It says nothing about how the words sound to a listener.
const {assert,P,near,make,open,breath,spellings,vowels,words}=require('./spoken.cjs');
const Words=require('../text/tagalog.js'),look=w=>P.tagalog(w,Words);
// The accents of dictionaries: á stress, à a glottal stop at the end, â both.
const list={'bása':'ˈba.sa','basâ':'baˈsaʔ','batà':'ˈba.t̪aʔ','ábot':'ˈʔa.bot̪̚','abót':'ʔaˈbot̪̚','ngitî':'ŋiˈt̪iʔ','babáe':'baˈba.ʔɛ','siyá':'sja','puntá':'punˈt̪a','báhay':'ˈba.hai̯','tsaá':'t͡ʃaˈʔa','áraw':'ˈʔa.ɾau̯'};
const bare=w=>P.tagalog(w);
if(process.env.SHOW)for(const w of Object.keys(list))console.log(w,bare(w),look(w.normalize('NFD').replace(/[\u0300-\u0302]/g,'')));
spellings(list,bare,'tl');
// Without accents the list gives the stress. Without the list it is the second-last syllable if that is open.
assert.equal(look('bata')[0],'ˈba.t̪aʔ','the everyday word comes first');
assert(look('basa').includes('ˈba.sa')&&look('basa').includes('baˈsaʔ'),'basa is two words');
for(const [w,x] of Object.entries({hindi:'hinˈd̪iʔ',maganda:'ma.ɡanˈd̪a',babae:'baˈba.ʔɛ',mga:'maˈŋa',ng:'naŋ'}))assert(look(w).includes(x),w+' '+look(w));
for(const bad of ['','b','x1','ppp'])assert.throws(()=>bare(bad),RangeError,bad);
// Every word of the list reads back as it was written.
let n=0;
for(const line of Words.text.split('\n')){const w=line.split(/[\t ]/)[0];if(!w)continue;for(const ipa of look(w)){assert.equal(P.write(P.read(ipa,'tl')).normalize('NFD'),ipa.normalize('NFD'),w);n++}}
assert(n>13000,'list '+n);
vowels('tagalog');
words([...Object.values(list),...['nakakapagpabagabag','salamat','kumusta','telebisyon','dyip','lalaki','gabi','kamay','ngipin','eroplano'].map(w=>look(w)[0])],'tl',30);
// One speaker's ábot and abót (Zuraw & Roca 2025, Figure 1).
const pair=[open('ˈʔa.bot̪̚','tl'),open('ʔaˈbot̪̚','tl')];
[[149,167],[78,185]].forEach((to,i)=>to.forEach((x,k)=>near(pair[i][k],x,6,'vowel '+k+' of word '+i)));
for(const c of ['p','t̪','k','b','d̪','ɡ','m','n','ŋ','s','ʔ','ɾ']){near(open(`ˈt̪a.${c}a`,'tl')[0],149,6,'stressed a before '+c);near(open(`ˈ${c}a.ba`,'tl')[0],149,6,'stressed a after '+c);near(open(`t̪aˈ${c}a`,'tl')[0],78,6,'a without stress before '+c)}
for(const c of ['p','t̪','k','b','d̪','ɡ'])near(make(`ˈʔa.${c}a`,'tl').air.spans[0].reduce((a,b)=>b-a),120,8,c+' shut');
// Breath and early voice, means over the three places (Abella and others 2015, in Li 2021).
const mean=l=>l.map(c=>breath('ˈ'+c+'a.ma','tl')).reduce((a,b)=>a+b)/3,puff=mean(['p','t̪','k']);
near(puff,20,4,'breath of p t k');
const early=['b','d̪','ɡ'].map(c=>{const {air}=make('ˈ'+c+'a.ma','tl');return air.spans[0][1]-air.can.indexOf(true)});near(early.reduce((a,b)=>a+b)/3,65,8,'early voice of b d g');
// A last stop is held: no voice and no puff after it.
for(const w of ['ˈʔa.bot̪̚','ʔaˈbot̪̚']){const {air}=make(w,'tl');assert(!air.can.slice(Math.round(air.spans.at(-1)[0])+40).some(Boolean),w+' ends in silence')}
// Pitch starts high. It falls right after a stressed second-last vowel, and inside a stressed last one.
const fall=w=>{const {air,tune}=make(w,'tl'),a=air.can.indexOf(true),z=air.can.lastIndexOf(true);let t=a;while(t<z&&!(t>a+60&&tune[t]<0))t++;near(tune[a+70],2,.6,w+' starts high');assert(tune[z]<-1.5,w+' ends low');return {t,air}};
{const a=fall('ˈʔa.bot̪̚'),b=fall('ʔaˈbot̪̚'),[s,e]=b.air.spans[0];
  assert(Math.abs(a.t-a.air.spans[0][0])<100,'ábot falls around the b');const end=b.air.spans.at(-1)[0];assert(b.t>e+.3*(end-e)&&b.t<end,'abót falls inside its last vowel')}
console.log('PASS Tagalog: '+Object.keys(list).length+' spellings, '+n+' readings of '+Words.count+' listed words, vowels, lengths '+pair.flat().join('/')+' ms, breath '+puff.toFixed(0)+' ms, pitch');

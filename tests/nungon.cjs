'use strict';
// Checks Nungon spelling, stress, vowels, lengths, and pitch. Numbers and sources: docs/text.md, docs/vowels.md and docs/pitch.md.
// It says nothing about how the words sound to a listener.
const {assert,P,near,make,open,breath,spellings,vowels,words}=require('./spoken.cjs');
const bare=w=>P.nungon(w);
// Words of Sarvasy 2014, chapter 2, in our own letters.
const list={bot:'bɔt̚','bööt':'boːt̚','bök':'bok̚',yaarop:'ˈjaː.ɾɔp̚',tektek:'ˈtʰɛk̚.tʰɛk̚',obu:'ˈɔ.bu',ombu:'ˈɔ.ᵐbu',uyego:'uˈjɛ.ɣɔ','göot':'ɡoˈwɔt̚',yiip:'ʑiːp̚',undip:'uˈⁿdip̚',kondong:'kʰɔˈⁿdɔŋ',
  ewek:'ˈɛ.βɛk̚',oe:'ˈɔ.wɛ',oesit:'ɔi̯ˈsit̚','duo-k':'ˈdu.wɔk̚','wiang-o':'βiˈja.ŋɔ',pauk:'pʰau̯k̚',ngikngik:'ˈŋik̚.ŋik̚',kruk:'kʰɾuk̚','hagim-o':'ˈha.ɡi.mɔ','bumbum-ni':'bumˈbum.ni',inggouk:'iˈᵑɡɔu̯k̚',gungak:'ɡuˈŋak̚',yaanhi:'ˈjaːn.hi',non:'nɔn'};
spellings(list,bare,'yuw');
for(const bad of ['','x','bq','ppp','bl'])assert.throws(()=>bare(bad),RangeError,bad);
// The stress printed there, by syllable. In the words of the last list the rules alone would give another one.
const stress={1:'humbot-ti eep daa ngondo eto-ng-a gaam biigo-ni bunggo mag-a kikorok heharök balusi reringgi irising tom-no ino ng-engo bongon yama ong-u-mong ömben dimbu hombong ur-in moru morö yangam-o measi deogo guo-hi wakwak kombut hombom babiya kabasi tobarap sambat manggi homu uru dudu tutu ambarak nimbuharak dombisum kororok dada dada-na mama-ya waga waga-no yama-no bangan-o hana-na daar-o-ni ongo-go-morok honggit-dang-ka-morok poto-go-morok',
  2:'ibaa pahuk katnang nunggait hagam magim iwiw-o wakwag-o karup irom ngirop-mo amap idit suksug-o böwöp wie-na hiet höan huang iwip benben-no dudok ubok gadat obut-no gidong hodik gömbok-no kombut-ni agep dirong ingguk irot ganang omop hipat oruk ötek usak wonom wonom-ni obu-na homu-na owi-ya ura-ya inggur-o hinom-no',
  3:'dombisum-no kororok-ni bosagot-na'};
const listed={1:'balus yöröm ubit bising worin emok towet omok nungon inggun yawan hinom awang yangam bangan tanman',2:'apmano ketket moano udoni hambambi imbange imbogo indin kondok onding akka dogu imu ittu muyu imöndim hanggamba isuna orongmök pahamit yembönggire',3:'sisiyö ibason isunon somokoyo',4:'hesienare dirienare kurawiöng sowewerang'};
let n=0;for(const group of [stress,listed])for(const [k,text] of Object.entries(group))for(const w of text.split(' ')){const y=P.read(bare(w)[0],'yuw');assert.equal(y.length===1?1:y.findIndex(s=>s.stress===1)+1,+k,w+' '+bare(w));n++}
// An accent overrules them.
assert.equal(bare('obú')[0],'ɔˈbu');assert.equal(bare('ubít')[0],'uˈbit̚');assert.equal(bare('mörö́')[0],'moˈɾo');assert.equal(bare('mörö\u0301'.normalize('NFC'))[0],'moˈɾo');
vowels('nungon');
words([...Object.values(list),...['dombisum','yembönggire','hanggamba','yoi','amna','eepi','iyep','Kurawiöng'].map(w=>bare(w)[0])],'yuw',30);
// Seven people telling stories: 89 ms short and 175 long (Sarvasy and others 2022, Table 7). Stress changes neither.
for(const c of ['pʰ','tʰ','kʰ','b','d','ɡ','m','n','s','h','ᵐb','ⁿd','ᵑɡ']){
  near(open(`ˈba.${c}a`,'yuw')[0],89,8,'a before '+c);near(open(`ba.ˈ${c}a.ba`,'yuw')[1],89,8,'a after '+c);near(open(`ˈbaː.${c}a`,'yuw')[0],175,10,'long a before '+c)}
for(const v of ['i','ɛ','a','ɔ','o','u']){near(open(`b${v}t̚`,'yuw')[0],89,10,v);near(open(`b${v}ːt̚`,'yuw')[0],175,10,v+' long')}
const pair=[open('bɔt̚','yuw')[0],open('boːt̚','yuw')[0]];
for(const c of ['pʰ','tʰ','kʰ'])assert(breath('ˈ'+c+'a.ma','yuw')>30,c+' has a puff');
// A last stop is held: no voice and no puff after it.
for(const w of ['bɔt̚','ˈjaː.ɾɔp̚']){const {air}=make(w,'yuw');assert(!air.can.slice(Math.round(air.spans.at(-1)[0])+40).some(Boolean),w+' ends in silence')}
// Pitch is highest in the stressed vowel and then falls: about 4.4 semitones in yuugok (Sarvasy 2014, Figure 2.3).
const tune=w=>{const {air,tune}=make(w,'yuw'),a=air.can.indexOf(true),z=air.can.lastIndexOf(true);return tune.slice(a,z+1)};
{const t=tune('ˈjuː.ɣɔk̚');near(Math.max(...t)-t.at(-1),4.5,.5,'fall in yuugok');assert(t.indexOf(Math.max(...t))<t.length*.5,'it is high early')}
{const t=tune('uˈsak̚');assert(t.indexOf(Math.max(...t))>t.length*.5,'usak is high late')}
console.log('PASS Nungon: '+Object.keys(list).length+' spellings, stress of '+n+' words, vowels, lengths '+pair.join('/')+' ms, pitch');

'use strict';
// Checks Thai words from the dictionary, vowels, lengths, breath, tones and their timing. Numbers and sources: docs/text.md, docs/vowels.md and docs/pitch.md.
// It says nothing about how the words sound to a listener.
const {assert,P,W,V,G,near,make,breath,words}=require('./spoken.cjs'),D=require('../text/thai.js');
const say=w=>P.thai(w,D).map(x=>x.ipa);
// 1. Words. The first five differ only in tone.
const list={'คา':'kʰaː˧','ข่า':'kʰaː˨˩','ฆ่า':'kʰaː˥˩','ค้า':'kʰaː˦˥','ขา':'kʰaː˩˩˦','สวัสดี':'sa˨˩.wat̚˨˩.diː˧','กรุงเทพ':'kɾuŋ˧.tʰeːp̚˥˩','เขียว':'kʰia̯w˩˩˦','กล้วย':'klua̯j˥˩','เรือ':'ɾɯa̯˧','เงิน':'ŋɤn˧','ช้าง':'t͡ɕʰaːŋ˦˥','ครับ':'kʰɾap̚˦˥',
  'เพลง':'pʰleːŋ˧','ความสุข':'kʰwaːm˧.suk̚˨˩','ผลไม้':'pʰon˩˩˦.la˦˥.maːj˦˥','แมว':'mɛːw˧','หมา':'maː˩˩˦'};
for(const [w,x] of Object.entries(list)){assert.equal(say(w)[0].normalize('NFD'),x.normalize('NFD'),w);assert.equal(P.write(P.read(x,'th')).normalize('NFD'),x.normalize('NFD'),w+' read back')}
assert.equal(say('น้ำ').length,2);for(const x of ['น\u0e4d\u0e49า','น\u0e33\u0e49'])assert.deepEqual(say(x),say('น้ำ')); // The same word with its marks in another order.
const joined=P.thai('ต้มยำกุ้งแมว',D);assert(joined[0].joined&&joined[0].ipa.endsWith('mɛːw˧'));assert(!P.thai('หมา',D)[0].joined);
assert.deepEqual(P.thai('ฮฮฮ',D),[]);
for(const bad of ['','khaa','คาabc','๑๒'])assert.throws(()=>P.thai(bad,D),RangeError,bad);
assert.throws(()=>P.thai('คา',null),/did not load/);
assert.equal(P.write(P.read('raːk̚˥˩','th')),'ɾaːk̚˥˩'); // A typed r is a tap.
for(const bad of ['kʰaː','kʰaː˥','kas˧','kau̯˧','ˈkaː˧','kyː˧','k͈a˧'])assert.throws(()=>P.read(bad,'th'),RangeError,bad);
assert.throws(()=>P.read('tak̚','fi'),RangeError);
// 2. Vowels. [i] is as far forward as this tract goes.
assert.equal(V.thai.length,9);
for(const v of V.thai)G.resonances(G.shape(v.posture).areas,2).forEach((x,i)=>assert(Math.abs(x/v.reference[i]-1)<(v.symbol==='i'&&i?.045:.01),v.symbol+' '+x));
// 3. Whole words, from start to sound, and a sample of the dictionary.
words(Object.values(list),'th');
let n=0;const all=D.text.trim().split('\n');assert.equal(all.length,D.count);
for(let i=7;i<all.length;i+=60)for(const x of say(all[i].split(' ')[0])){assert.equal(P.write(P.read(x,'th')),x);W.graph(P.read(x,'th'),'x','th');n++}
// 4. Lengths (ms): from the end of the first consonant, or the start of voice after s, to the closure, and the sound of a last nasal.
const look=ipa=>{const {nodes,air}=make(ipa,'th'),c=nodes.find(n=>n.id==='C1'),shut=air.spans.at(-1);let on=Math.round(c.on+c.long);while(!air.can[on])on++;return [shut[0]-on,air.can.lastIndexOf(true)-shut[0]]};
const pairs=[['loːn˧','lon˧'],['saːŋ˧','saŋ˧'],['waːn˧','wan˧']].map(p=>p.map(look)),mean=(i,j)=>pairs.reduce((a,p)=>a+p[i][j],0)/3;
near(mean(0,0),207,15,'long vowel');near(mean(1,0),129,15,'short vowel');near(mean(0,1),83,18,'nasal after a long vowel');near(mean(1,1),118,18,'nasal after a short vowel');
const stops=['iː','eː','uː','oː','aː'].map(v=>[look('s'+v+'t̚˨˩')[0],look('s'+v[0]+'t̚˨˩')[0]]),ratio=stops.reduce((a,x)=>a+x[0],0)/stops.reduce((a,x)=>a+x[1],0);
assert(ratio>1.7&&ratio<2.15,'long to short before a stop '+ratio);
// 5. Breath and voice. Nothing is released at the end.
for(const c of ['pʰ','tʰ','kʰ'])near(breath(c+'aː˧','th'),75,4,c);for(const c of ['p','t','k'])assert(breath(c+'aː˧','th')<20,c);
const lead=['b','d'].map(c=>{const {air}=make(c+'aː˧','th');return air.spans[0][1]-air.can.indexOf(true)});for(const x of lead)near(x,100,12,'voice before the release');
for(const c of ['p̚','t̚','k̚']){const {air}=make('ma'+c+'˨˩','th'),end=air.spans.at(-1);assert(end[1]>=air.can.lastIndexOf(true)+100,c+' is held')}
// 6. Order: consonant, vowel, tone, with nothing competing.
{const {nodes,rules}=make('maː˧','th'),at=r=>nodes.find(n=>n.role===r).on;near(at('vowel')-at('onset'),16,1,'consonant first');near(at('tone')-at('vowel'),50,1,'tone last');assert(!rules.some(r=>/push/i.test(r.rule)))}
// 7. Tones on a word said alone: pitch at the start, at the turn, and at the end (semitones from the mid tone).
const tone=t=>{const {air,tune}=make('maː'+t,'th'),a=air.spans[0][1],b=air.can.lastIndexOf(true)-10;return x=>tune[Math.round(a+(b-a)*x)]};
const [mid,low,falling,high,rising]=['˧','˨˩','˥˩','˦˥','˩˩˦'].map(tone),end=f=>f(1);
for(const x of [0,.5,1])near(mid(x),0,.1,'mid');
near(end(low),-2.6,.3,'low');near(end(high),3.1,.3,'high');near(end(rising),2.2,.6,'rising');near(falling(.55),3.3,.3,'top of the falling tone');near(rising(.5),-3,.4,'bottom of the rising tone');
assert(end(falling)<1.4&&end(falling)>-4.1,'the falling tone ends between the two studies '+end(falling));assert(high(.2)<1&&low(0)>end(low));
console.log('PASS Thai: '+Object.keys(list).length+' words, '+n+' more planned, vowels, lengths '+[mean(0,0),mean(1,0)].map(Math.round).join('/')+' ms, nasals '+[mean(0,1),mean(1,1)].map(Math.round).join('/')+' ms, '+ratio.toFixed(2)+' before stops, voice '+lead.join(' and ')+' ms early, tones end at '+[mid,low,falling,high,rising].map(f=>end(f).toFixed(1)).join(', '));

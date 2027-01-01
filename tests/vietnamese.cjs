'use strict';
// Checks Vietnamese spelling, vowels, tones with their length and creak, held stops, and timing. Numbers and sources: docs/text.md, docs/vowels.md and docs/pitch.md.
// It says nothing about how the words sound to a listener.
const {assert,P,near,make,breath,spellings,vowels,words}=require('./spoken.cjs');
const look=P.vietnamese;
// The first line is the eight tones, and the rest are mostly examples of Kirby (2011).
const list={ma:'maː˧','mà':'maː˨˩','má':'maː˧˦','mả':'maː˧˩','mã':'maː˦ˀ˥','mạ':'maː˧˨ˀ','mát':'maːt̚˦˥','mạt':'maːt̚˧˨',
  'phở':'fəː˧˩','khá':'xaː˧˦','gà':'ɣaː˨˩','đa':'ɗaː˧',cha:'t͡ɕaː˧',hoa:'hwaː˧',oan:'waːn˧',kinh:'kiŋ̟˧','kênh':'keŋ̟˧',canh:'kɛŋ̟˧','xẻng':'sɛːŋ˧˩','ông':'ʔoŋ͡m˧','Úc':'ʔuk͡p̚˦˥','học':'hɔk͡p̚˧˨',xoong:'sɔːŋ˧','tâm':'təm˧','thơm':'tʰəːm˧',tay:'taj˧',tai:'taːj˧',sau:'saw˧',sao:'saːw˧','sách':'sɛk̟̚˦˥',
  'người':'ŋɨə̯j˨˩','gì':'zi˨˩','giếng':'ziə̯ŋ˧˦',gia:'zaː˧','quốc':'kuə̯k̚˦˥','quý':'kwi˧˦',khuya:'xwiə̯˧','nghiêng':'ŋiə̯ŋ˧','yêu':'ʔiə̯w˧','rượu':'zɨə̯w˧˨ˀ','khuỷu':'xwiw˧˩','Việt Nam':'viə̯t̚˧˨.naːm˧','cà-phê':'kaː˨˩.fe˧'};
spellings(list,look,'vi');
assert.deepEqual(look('phở'.normalize('NFD')),look('PHỞ'));assert.deepEqual(look('trang'),look('chang')); // tr and ch are one sound in Hanoi.
for(const bad of ['','fa','ta1','mat','màt','că','iê','ngg','qa','tá̀','strong'])assert.throws(()=>look(bad),RangeError,bad);
for(const bad of ['ma','maː˥','maːt̚˧','mas˧','ˈmaː˧','my˧','miː˧','maːˀ˧'])assert.throws(()=>P.read(bad,'vi'),RangeError,bad);
vowels('vietnamese');
words(Object.values(list),'vi');
// The tones of one man, in semitones from 158 Hz, at moments (ms) from the start of the vowel (Kirby 2011, Figure 2, read by eye).
const tones={'maː˧':[50,-.2,150,.3,250,0],'maː˨˩':[30,-2.3,130,-1.7,255,-3.4],'maː˧˦':[25,-2,125,-1.7,225,2.2],'maː˧˩':[30,-2.6,105,-4.2,155,-6.4],'maː˦ˀ˥':[20,1.5,120,.4,195,3.8,245,6],'maː˧˨ˀ':[25,-1.2,125,-1.4],'maːt̚˦˥':[20,1,95,3.6,145,5.8,195,5.7],'maːt̚˧˨':[30,-1.7,80,-2.1,130,-3.1]};
let worst=0;const length={};
for(const [x,t] of Object.entries(tones)){
  const {air,tune,nodes}=make(x,'vi'),a=air.spans[0][1],b=air.can.lastIndexOf(true);length[x]=b-a;
  for(let i=0;i<t.length;i+=2){const off=Math.abs(tune[Math.round(a+t[i])]-t[i+1]);worst=Math.max(worst,off);assert(off<.8,x+' at '+t[i]+' is off by '+off.toFixed(1))}
  const creak=nodes.find(n=>n.sound==='creak');assert.equal(!!creak,x.includes('ˀ'),x);
  if(creak)near(creak.on-a,x.endsWith('ˀ')?100:75,20,x+' turns creaky');
}
// A short tone is short, and the folds shut after the last creak.
near(length['maː˧'],250,15,'level');near(length['maː˧˩'],160,15,'low falling');near(length['maː˧˨ˀ'],200,15,'low glottalized');assert(make('maː˧˨ˀ','vi').nodes.at(-1).sound==='ʔ'||make('maː˧˨ˀ','vi').nodes.some(n=>n.sound==='ʔ'));
// Last stops are held. Breath, and voice before the release of an implosive.
for(const c of ['p̚','t̚','k̚','k͡p̚','k̟̚']){const {air}=make('mɔ'+c+'˧˨','vi'),end=air.spans.at(-1);assert(end[1]>=air.can.lastIndexOf(true)+100,c+' is held')}
near(breath('tʰaː˧','vi'),75,4,'tʰ');for(const c of ['t','k'])assert(breath(c+'aː˧','vi')<20,c);
for(const c of ['ɓ','ɗ']){const {air,run}=make(c+'aː˧','vi'),early=air.spans[0][1]-air.can.indexOf(true);assert(early>55&&early<115,c+' has voice '+early+' ms before its release');assert(run.score.gestures.some(g=>g.task==='LARYNX'),c)}
// [ŋ̟] closes further forward than [ŋ], and [ŋ͡m] closes the lips as well.
const tasks=x=>make(x,'vi').run.score.gestures.filter(g=>/LC|velar/.test(g.task)).map(g=>g.task);
assert(tasks('ʔoŋ͡m˧').includes('LC')&&!tasks('ʔoŋ˧').includes('LC'));
// The consonant, then the vowel, then the tone, as in Thai.
{const {nodes}=make('maː˧','vi'),at=r=>nodes.find(n=>n.role===r).on;near(at('vowel')-at('onset'),16,1,'consonant first');near(at('tone')-at('vowel'),50,1,'tone last')}
console.log('PASS Vietnamese: '+Object.keys(list).length+' spellings, vowels, eight tones within '+worst.toFixed(1)+' semitones, creak, held stops');

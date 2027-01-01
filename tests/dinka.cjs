'use strict';
// Checks Dinka spelling, its three vowel lengths, four tones and breathy voice. Numbers and sources: docs/text.md, docs/vowels.md, docs/pitch.md and docs/creak.md.
// It says nothing about how the words sound to a listener.
const {assert,P,near,make,open,vowels,words}=require('./spoken.cjs'),A=require('../audio/engine.js');
const look=w=>P.dinka(w).map(x=>x.ipa??x);
// Words printed in Remijsen & Manyang (2009), in Dinka letters with our accents.
const list={'pǎal':'pǎːl','thǎaal':'t̪ǎːːl','tǎap':'tǎːp','cáaal':'cáːːl','kâaal':'kâːːl','ràal':'ràːl','wàl':'wàl','bàaal':'bàːːl','dhâal':'d̪âːl','dǎal':'dǎːl','jä̌l':'ɟǎ̤l','gàal':'ɡàːl','lâal':'lâːl','yál':'jál','mâal':'mâːl','nhyâaal':'n̪jâːːl',
  'nǎal':'nǎːl','nyǎaal':'ɲǎːːl','ŋâaap':'ŋâːːp','ɣǎal':'ɣ̞ǎːl','tìik':'tìːk','kìiir':'kìːːr','kï̀iir':'kì̤ːːr','ròoor':'ròːːr','rö̀oor':'rò̤ːːr','láŋ':'láŋ','làaŋ':'làːŋ','lǎaaŋ':'lǎːːŋ','cól':'cól','cǒol':'cǒːl','còool':'còːːl','kwǐil':'kwǐːl','kwìil':'kwìːl',
  'ròok':'ròːk','róok':'róːk','kàl':'kàl','kâaal':'kâːːl','ajï̀th':'a.ɟì̤t̪','agö̀r':'a.ɡò̤r','ŋwàaar':'ŋwàːːr','ŋwár':'ŋwár','nhòm':'n̪òm','ɣòok':'ɣ̞òːk','ɣɛ̀ɛn':'ɦɛ̀ːn','aláath':'a.láːt̪','wwɔ̈̀ɔt':'wwɔ̤̀ːt'};
for(const [w,want] of Object.entries(list)){assert.deepEqual(look(w).map(x=>x.normalize('NFD')),[want.normalize('NFD')],w);assert.equal(P.write(P.read(look(w)[0],'din')),look(w)[0],w)}
// Without an accent any of the four tones will do. u is always breathy.
assert.equal(look('rial'.replace('i','')).length,4);assert(look('dhùk')[0].includes('\u0324'));assert.deepEqual(P.dinka('kal').map(x=>x.label),['Low','High','Rising','Falling']);
for(const bad of ['','k','stàn','kàlt','lɛ̀k','kàb','kàg','kāl','fàl','yyàl','kàaaal'])assert.throws(()=>P.dinka(bad),RangeError,bad);
for(const bad of ['kal','kɛ̀t','kàd','klàt','kāl'])assert.throws(()=>P.read(bad,'din'),RangeError,bad);
vowels('dinka');
words(Object.values(list),'din',30);
// Short, mid and long vowels inside a sentence, ten speakers (ms).
for(const c of ['p','t̪','t','c','k','b','d','m','n','l','r','w','ɣ̞'])[['',70],['ː',100],['ːː',150]].forEach(([long,ms])=>{for(const v of ['a','ɔ','i','a\u0324'])near(open(c+v+'\u0300'+long+'t','din')[0]-ms,0,['l','r','w','ɣ̞'].includes(c)?25:14,c+v+long)});
// Tones of one man at the end of an utterance, in Hz, read by eye from Figure 3a: [ms from the start of the vowel, Hz].
const lines={H:[[0,118],[50,121],[115,126],[150,123],[200,116]],HL:[[0,125],[45,134],[80,127],[110,121],[135,108],[170,103],[190,99]],L:[[0,118],[50,113],[90,114],[130,108],[170,98],[220,95]],LH:[[0,103],[70,107],[130,107],[160,108],[200,105]]},mark={H:'\u0301',HL:'\u0302',L:'\u0300',LH:'\u030c'};
for(const [k,points] of Object.entries(lines)){
  const {air,tune}=make('ma'+mark[k]+'ːːn','din'),a=Math.round(air.spans[0][1]),off=points.map(([t,hz])=>12*Math.log2(hz/110)-tune[a+t]);
  near(Math.sqrt(off.reduce((s,x)=>s+x*x,0)/off.length),0,.9,'tone '+k);
}
// Breathy voice: the first harmonic is about 5 dB stronger beside the second, as in the thesis of 2012 (Table 4.3, one man), and the voice goes on.
const tone=(x,hz)=>{let a=0,b=0;x.forEach((v,i)=>{const h=.5-.5*Math.cos(2*Math.PI*i/x.length),w=2*Math.PI*hz*i/44100;a+=h*v*Math.cos(w);b+=h*v*Math.sin(w)});return Math.hypot(a,b)};
const tilt=ipa=>{const {run,air}=make(ipa,'din'),pcm=A.render(run.frames.map(f=>f.areas),110,air.flow),from=air.can.indexOf(true)+30,x=pcm.slice(Math.round(from*44.1),Math.round((from+110)*44.1));assert(Math.min(...air.flow.voice.slice(from,from+110))>.7,ipa+' has voice');return 20*Math.log10(tone(x,110)/tone(x,220))};
for(const v of ['a','i','ɛ'])near(tilt('t'+v+'\u0324\u0300ːːl')-tilt('t'+v+'\u0300ːːl'),4.9,1,v+' is breathy');
console.log('PASS Dinka: '+Object.keys(list).length+' spellings, vowels, three lengths, four tones, breathy voice');

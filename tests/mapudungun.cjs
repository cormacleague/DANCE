'use strict';
// Checks Mapudungun spelling, stress, vowels, lengths and pitch. Numbers and sources: docs/text.md, docs/vowels.md and docs/pitch.md.
// It says nothing about how the words sound to a listener.
const {assert,P,near,make,open,breath,vowels,words}=require('./spoken.cjs');
const look=w=>P.mapudungun(w);
// Words printed in Sadowsky and others (2013), with the stress of their rule. A word of two syllables that ends in a vowel has both stresses.
const list={pura:['ˈpʊ.ʐɐ','pʊˈʐɐ'],"füt'a":['ˈfɘ.t̪ɐ','fɘˈt̪ɐ'],'füta':['ˈfɘ.tɐ','fɘˈtɐ'],chafon:['t͡ʃɐˈfon'],trafon:['ʈ͡ʂɐˈfon'],machi:['ˈmɐ.t͡ʃɪ','mɐˈt͡ʃɪ'],"mün'a":['ˈmɘ.n̪ɐ','mɘˈn̪ɐ'],'müna':['ˈmɘ.nɐ','mɘˈnɐ'],tranga:['ˈʈ͡ʂɐ.ŋɐ','ʈ͡ʂɐˈŋɐ'],lhufu:['ˈʎʊ.fʊ','ʎʊˈfʊ'],'dañe':['ˈθɐ.ɲe','θɐˈɲe'],'sañwe':['ˈsɐɲ.we','sɐɲˈwe'],lhushu:['ˈʎʊ.ʃʊ','ʎʊˈʃʊ'],
  rayen:['ʐɐˈjen'],"kagül'":['kɐˈɣɘl̪'],lhud:['ʎʊθ'],yud:['jʊθ'],trawa:['ˈʈ͡ʂɐ.wɐ','ʈ͡ʂɐˈwɐ'],pin:['pɪn'],pen:['pen'],'karü':['ˈkɐ.ʐɘ','kɐˈʐɘ'],elun:['eˈlʊn'],'elün':['eˈlɘn'],'kürüf':['kɘˈʐɘf'],'makuñ':['mɐˈkʊɲ'],mawida:['mɐˈwɪ.θɐ'],'iñchiñ':['ɪɲˈt͡ʃɪɲ'],mapudungun:['mɐ.pʊ.θʊˈŋʊn'],"an'tü":["ˈɐn̪.tɘ","ɐn̪ˈtɘ"]};
for(const [w,want] of Object.entries(list)){assert.deepEqual(look(w),want,w);for(const x of want)assert.equal(P.write(P.read(x,'arn')),x,w)}
assert.deepEqual(look('mápu'),['ˈmɐ.pʊ']);
for(const bad of ['','t','mapt','kap','bata','pura1','strawa','lluka x'])assert.throws(()=>look(bad),RangeError,bad);
vowels('mapudungun');
words(Object.values(list).flat(),'arn',30);
// One man's four words (Molineaux 2017, Figure 1, read by eye): how long the mouth is shut, and the breath or hiss after a stop (ms).
const table={p:[80,12],t:[75,15],'t̪':[75,15],k:[65,20],'t͡ʃ':[60,65],'ʈ͡ʂ':[60,65],m:[88],n:[79],'n̪':[79],'ɲ':[85],'ŋ':[80]};
for(const [c,[shut,puff]] of Object.entries(table)){let s=0,g=0;for(const v of ['ɐ','ɪ','ʊ']){const w=`p${v}.ˈ${c}${v}`,p=make(w,'arn').air.spans[1];s+=(p[1]-p[0])/3;if(puff)g+=breath(w,'arn',1)/3}near(s,shut,6,c+' is shut');if(puff)near(g,puff,12,c+' has breath')}
// Vowels: last and open, stressed and open, any other. Stress alone does not make the last one longer.
for(const v of ['ɐ','ɪ','ʊ']){
  near(open(`p${v}.ˈt${v}`,'arn').at(-1),115,15,v+' last');near(open(`ˈp${v}.t${v}`,'arn').at(-1),115,15,v+' last without stress');
  near(open(`ˈp${v}.t${v}`,'arn')[0],100,15,v+' stressed');for(const c of ['p','t','k','f','m','n','t͡ʃ','ʈ͡ʂ'])near(open(`${c}${v}.ˈt${v}`,'arn')[0],65,9,c+v+' before stress');
}
// Pitch is highest in the stressed syllable. It falls in a closed last syllable and after an earlier one, and stays high in an open last one.
const top=w=>{const {air,tune}=make(w,'arn');let a=0;for(let t=0;t<air.can.length;t++)if(air.can[t]&&(!air.can[a]||tune[t]>tune[a]))a=t;const z=air.can.lastIndexOf(true);return {at:a,fall:tune[a]-tune[z],end:z,spans:air.spans}};
let x=top('ˈmɐ.pʊ');assert(x.at<x.spans[1][0]+30&&x.fall>5,'early peak '+x.at);
x=top('mɐˈpʊ');assert(x.at>x.spans[1][1]&&x.fall<1,'late peak '+x.at);
x=top('mɐˈkʊɲ');assert(x.at>x.spans[1][0]&&x.fall>5,'fall in the last syllable '+x.fall);
console.log('PASS Mapudungun: '+Object.keys(list).length+' spellings, vowels, '+Object.keys(table).length+' consonants, lengths, pitch');

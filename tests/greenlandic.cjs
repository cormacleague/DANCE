'use strict';
// Checks Greenlandic spelling, vowels, lengths and pitch. Numbers and sources: docs/text.md, docs/vowels.md and docs/pitch.md.
// It says nothing about how the words sound to a listener.
const {assert,P,near,make,open,spellings,vowels,words}=require('./spoken.cjs');
const look=w=>P.greenlandic(w);
const list={illu:'iɬ.ɬu',ueqarpoq:'u.ə.qɑp.poq',illoqarpoq:'iɬ.ɬo.qɑp.poq',aarlaat:'ɑːɬ.ɬaːt',Maniitsoq:'ma.niːt.t͡soq',Guuti:'kuː.t͡si',baaja:'paː.ja',erneq:'ən.nəq',Nuuk:'nuːk',qajaq:'qa.jɑq',tuttu:'tut.tu',nanoq:'na.noq',
  anaana:'a.naː.na',ataatatta:'a.taː.tat.ta',agguarpaa:'ax.xu.ɑp.paː',nerrivik:'nəχ.χi.vik',arfineq:'ɑf.fi.nəq',inngili:'iŋ.ŋi.li',angut:'a.ŋut',tikeq:'t͡si.kəq',takuai:'ta.ku.ai̯',kalaallisut:'ka.laːɬ.ɬi.sut',sialuk:'si.a.luk',uagut:'u.a.ɣut'};
spellings(list,look,'kl');
for(const bad of ['','øre','two words','pst','aaa','nngu'])assert.throws(()=>look(bad),RangeError,bad);
vowels('greenlandic');
words(Object.values(list),'kl',25);
// Vowels, and consonants between them, in ms (Nagano-Madsen 1990). A consonant lasts from the end of one vowel to the start of the next.
const spans=w=>{const {air}=make(look(w)[0],'kl'),shut=t=>air.spans.some(([a,b])=>t>=a&&t<b),out=[];let from=-1;
  for(let t=0;t<=air.can.length;t++){const on=t<air.can.length&&air.can[t]&&!shut(t);if(on&&from<0)from=t;if(!on&&from>=0){if(t-from>20)out.push([from,t]);from=-1}}return out};
const gap=w=>{const s=spans(w);return s[1][0]-s[0][1]};
for(const [w,x] of Object.entries({tapaq:91,tappaq:209,tataq:95,tattaq:192,takaq:94,takkaq:180,taqaq:103,taqqaq:198}))near(gap(w),x,5,w);
near(open(look('tataq')[0],'kl')[0],91,5,'short');near(open(look('ataata')[0],'kl')[1],220,5,'long');
// Whole words (1988): each beat more adds about as much.
const totals=Object.entries({ataata:675,ataataa:833,ataataata:997,ataatatta:978}).map(([w,x])=>{const s=spans(w),all=s.at(-1)[1]-s[0][0];near(all,x,25,w);return all});
// High, low and high on the last three beats (1993, Figure 1): mean peak 2.3, low -1.4 and end 4.5 semitones from the start.
const rows=['anaana','ataata','ataataa'].map(w=>{const {air,tune}=make(look(w)[0],'kl'),t=tune.slice(air.can.indexOf(true),air.can.lastIndexOf(true)),dip=Math.min(...t.slice(300)),at=t.lastIndexOf(dip),top=Math.max(...t.slice(0,at));assert(top>0&&at>t.indexOf(top)+80,w);return [top-t[0],dip-t[0],t.at(-20)-t[0]]});
[2.3,-1.4,4.5].forEach((x,i)=>near(rows.reduce((a,r)=>a+r[i],0)/3,x,.6,'pitch '+i));
console.log('PASS Greenlandic: '+Object.keys(list).length+' spellings, vowels, single and long stops, words of '+totals.join('/')+' ms, pitch');

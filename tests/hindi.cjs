'use strict';
// Checks Hindi spelling, vowels, short and long consonants, breath, and pitch. Numbers and sources: docs/text.md, docs/vowels.md and docs/pitch.md.
// It says nothing about how the words sound to a listener.
const {assert,P,near,make,open,breath,spellings,vowels,words}=require('./spoken.cjs'),D=require('../text/hindi.js');
const list={'नमस्ते':'nə.məs.t̪eː','पहला':'pɛɦ.laː','शहर':'ʃɛ.ɦɛɾ','लड़का':'ləɽ.kaː','अच्छा':'ət͡ʃ.t͡ʃʰaː','पत्थर':'pət̪.t̪ʰəɾ','हिन्दी':'ɦɪn.d̪iː','हिंदी':'ɦɪn.d̪iː','ठंडा':'ʈʰəɳ.ɖaː','खटखटाना':'kʰəʈ.kʰə.ʈaː.naː','मैं':'mɛ̃ː','पाँच':'pãːt͡ʃ','विद्यालय':'ʋɪd̪.jaː.ləj',
  'संस्कृत':'səns.kɾɪt̪','राष्ट्र':'ɾaːʃ.ʈɾə','ज्ञान':'ɡjaːn','धर्म':'d̪ʱəɾm','घोड़ा':'ɡʱoː.ɽaː','पढ़ना':'pəɽʱ.naː','ज़मीन':'zə.miːn','शक्ति':'ʃək.t̪iː','भारत':'bʱaː.ɾət̪','समझना':'sə.məd͡ʒʱ.naː','सिंह':'sɪŋɡʱ','दुःख':'d̪ʊɦkʰ','नदी':'nə.d̪iː'};
spellings(list,w=>P.hindi(w,D),'hi');spellings({'भाषा':'bʱaː.ʃaː'},P.hindi,'hi'); // The rules also work alone.
for(const bad of ['','hindi','क्','ा','दो शब्द','क1'])assert.throws(()=>P.hindi(bad,D),RangeError,bad);
const lines=D.text.split('\n');assert.equal(lines.length,D.count);assert(D.count/D.of<.05);
for(const l of lines){const [w,...all]=l.split(' ');let rule;try{rule=P.hindiIpa(w)}catch{}for(const x of all){assert.equal(P.write(P.read(x,'hi')).normalize('NFD'),x.normalize('NFD'),w);assert.notEqual(rule,x,w)}}
vowels('hindi');
words(['नमस्ते','अच्छा','ठंडा','घोड़ा','खटखटाना','संस्कृत','भारत','पढ़ना','समझना','सिंह'].map(w=>list[w]),'hi');
// Closures between vowels, single and long (Ohala & Ohala 1992, Figure 4, by eye).
const shut=(c,twin)=>{const {spans}=make('ə'+(twin?c.replace(/[ʰʱ]/,''):'')+'.'+c+'aː','hi').air;return Math.round(spans[0][1]-spans[0][0])};
const closed={p:[95,165],'t̪':[80,166],'ʈ':[88,165],k:[83,148],'t͡ʃ':[70,141],n:[79,145],'d̪':[69,136],'t̪ʰ':[67,142],'ʈʰ':[62,133],'d͡ʒ':[46,119]},seen={};
for(const [c,[one,two]] of Object.entries(closed)){seen[c]=[shut(c),shut(c,true)];near(seen[c][0],one,9,c);near(seen[c][1],two,16,c+' long')}
const ratio=Object.values(seen).reduce((t,[a,b])=>t+b,0)/Object.values(seen).reduce((t,[a])=>t+a,0);near(ratio,1.96,.1,'long to single');
// Release to voice at the start of a word.
const voice=Object.fromEntries(Object.entries({p:17,'t̪':17,'ʈ':9,k:36,'pʰ':80,'t̪ʰ':78,'ʈʰ':81,'kʰ':98}).map(([c,to])=>{const x=breath(c+'aː','hi');near(x,to,16,c+' breath');return [c,x]}));
// Vowels: one syllable, then the first of two, before a single and a long consonant.
const mean=(l,k=0)=>Math.round(l.reduce((t,x)=>t+open(x,'hi')[k],0)/l.length);
const v={long:mean(['t̪iːt̪','t̪aːt̪','t̪uːt̪']),short:mean(['t̪ɪt̪','t̪ət̪','t̪ʊt̪']),first:mean(['paː.t̪aː','paː.kaː']),brief:mean(['pə.t̪aː','pə.kaː']),before:mean(['pət̪.t̪aː','pək.kaː'])};
near(v.long,182,20,'long');near(v.short,75,15,'short');near(v.first,120,25,'first long');near(v.brief,65,15,'first short');near(v.brief-v.before,12,5,'less before a long consonant');
// Voice goes on through a breathy stop, and the vowel after it is longer.
const plain=open('baː.t̪aː','hi')[0],breathy=open('bʱaː.t̪aː','hi')[0];near(breathy-plain,80,30,'breathy');
// The curled stops close further back than the dental ones.
const {run}=make('ə.ʈaː','hi');assert(run.score.gestures.some(g=>g.task==='S0_retroflex'));
// Pitch: low at the start, high as the last vowel starts, low at the end.
for(const w of ['नमस्ते','भारत','खटखटाना']){const {tune,air,nodes}=make(list[w],'hi'),on=air.can.indexOf(true),off=air.can.lastIndexOf(true),top=tune.indexOf(Math.max(...tune)),last=nodes.filter(n=>n.role==='vowel').at(-1);
  assert(tune[on]<tune[top]-2,w);assert(top>last.on&&top<last.on+last.long,w+' peak '+top);assert(tune[off]<tune[top]-3,w)}
console.log('PASS Hindi: '+Object.keys(list).length+' spellings, '+D.count+' exceptions, vowels '+Object.values(v).join('/')+' ms, long consonants '+ratio.toFixed(2)+' times single, breath '+Object.values(voice).join('/')+' ms, breathy +'+(breathy-plain)+', pitch');
if(process.argv[2])console.log(JSON.stringify(seen),plain,breathy);

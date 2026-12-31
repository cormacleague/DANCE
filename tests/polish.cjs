'use strict';
// Checks Polish spelling, vowels, long clusters, timing, and pitch. Numbers and sources: docs/text.md, docs/vowels.md and docs/pitch.md.
// It says nothing about how the words sound to a listener.
const {assert,P,near,make,open,breath,spellings,vowels,words}=require('./spoken.cjs');
const list={krzak:'kʂak',odtworzyć:'ɔtˈtfɔ.ʐɨt͡ɕ',kąt:'kɔnt',gęba:'ˈɡɛm.ba',pięć:'pjɛɲt͡ɕ',bąk:'bɔŋk',także:'ˈta.ɡʐɛ',szczęście:'ˈʂʈ͡ʂɛĩ̯ɕ.t͡ɕɛ',chrząszcz:'xʂɔũ̯ʂʈ͡ʂ',jabłko:'ˈjap.kɔ',mógł:'muk',źdźbło:'ʑd͡ʑbwɔ',pstrąg:'pstrɔŋk',
  wstręt:'fstrɛnt',kiedy:'ˈcɛ.dɨ',Chiny:'ˈçi.nɨ',Europa:'ɛwˈrɔ.pa',nauka:'naˈu.ka',autor:'ˈaw.tɔr',marznąć:'ˈmarz.nɔɲt͡ɕ',siostra:'ˈɕɔs.tra',Wrocław:'ˈvrɔ.t͡swaf',Łódź:'wut͡ɕ',dziękuję:'d͡ʑɛŋˈku.jɛ',trwać:'trfat͡ɕ',unii:'ˈuɲ.ji',
  muzyka:'ˈmu.zɨ.ka',matematyka:'ˌma.tɛˈma.tɨ.ka',robiliśmy:'rɔˈbi.liɕ.mɨ',prośba:'ˈprɔʑ.ba',wódka:'ˈvut.ka',idą:'ˈi.dɔũ̯',idę:'ˈi.dɛ'};
spellings(list,P.polish,'pl');
for(const bad of ['','xero','quiz','b','müsli','ab cd'])assert.throws(()=>P.polish(bad),RangeError,bad);
vowels('polish');
words(['krzak','szczęście','dziękuję','matematyka','pstrąg','Wrocław','kąt'].map(w=>list[w]),'pl');
// Four consonants start one after another, and only the last three pull on the vowel.
for(const w of ['pstrąg','wstręt','źdźbło']){
  const {nodes}=make(list[w],'pl'),first=nodes.filter(n=>n.role==='onset').sort((a,b)=>a.on-b.on),on=first.map(n=>n.on);
  assert.equal(first.map(n=>n.sound).join(''),P.read(list[w],'pl')[0].onset.join(''),w);assert.equal(on.length,4,w);on.slice(1).forEach((t,i)=>assert(t-on[i]>40&&t-on[i]<130,w+' '+on));
}
// A stressed vowel is about 1.2 times as long. Both are in the middle of a word here.
const [a,b]=[open('taˈta.ta.ta','pl')[1],open('ˈta.ta.ta','pl')[1]];near(a/b,1.22,.1,'stress ratio');
const voice=['p','t','k'].map(c=>breath('ˈ'+c+'a.ta','pl'));[25,25,53].forEach((x,i)=>near(voice[i],x,8,'breath'));
const {tune,nodes,air}=make(list.matematyka,'pl'),top=tune.indexOf(Math.max(...tune)),v=nodes.filter(n=>n.role==='vowel');
assert(top>v[2].on&&top<v[3].on+80,'peak '+top);assert(tune[air.can.lastIndexOf(true)]<-2.5);
console.log('PASS Polish: '+Object.keys(list).length+' spellings, vowels, four consonants in a row, stress ratio '+(a/b).toFixed(2)+', breath '+voice.join('/')+' ms, pitch');

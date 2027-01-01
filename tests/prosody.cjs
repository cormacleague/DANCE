'use strict';
// Checks phrases, focus and the rhythm demonstration. Sources are in docs/prosody.md.
// The lengths were set from studies, so this verifies the setting. It says nothing about speakers or listeners.
const assert=require('node:assert/strict');
const F=require('../text/phrase.js'),L=require('../gl04/link.js'),P=require('../text/pronounce.js'),W=require('../text/plan.js'),R=require('../gl10/rhythm.js'),A=require('../audio/engine.js');
const near=(a,b,by,m)=>assert(Math.abs(a-b)<=by,(m??'')+' '+a+' vs '+b);
const lens=p=>p.starts.slice(1).map((t,k)=>t-p.starts[k]);
const of=(lang,i,more={})=>F.plan({lang,...structuredClone(F.EXAMPLES[lang][i]),...more});
const heard=new Map(); // The same plan is solved once.
const hear=p=>{const key=JSON.stringify(p.graph);if(!heard.has(key))heard.set(key,solve(p));return heard.get(key)};
const solve=p=>{const run=L.run(p.graph,{longest:F.LONGEST}),air=L.breathe(run),tune=L.melody(run);
  return {run,air,tune,top:k=>{let m=-99;for(let t=Math.round(p.starts[k]);t<p.starts[k+1];t++)if(air.can[t])m=Math.max(m,tune[t]);return m}}};
// 1. Every example runs, with and without focus, as a statement and a question.
for(const lang of ['fr','ko','en','es'])F.EXAMPLES[lang].forEach((x,i)=>{
  for(const more of [{},{focus:0},{focus:x.words.length-1,question:true}]){
    const p=of(lang,i,more),h=hear(p),name=lang+i+JSON.stringify(more);
    assert(p.starts.every((t,k)=>!k||t>p.starts[k-1]),name);
    assert(!h.air.can.slice(0,140).some(Boolean)&&!h.air.can.slice(-60).some(Boolean),name+' voiced at rest');
    p.ipa.forEach((s,k)=>assert(h.top(k)>-99,name+' '+s+' has no voice'));
    assert.equal(p.tones.at(-1).name,more.question?'H%':'L%',name);
  }
});
// The sound engine makes every example, and accepts the longest phrase the planner allows.
{let longest=0;
  for(const lang of ['fr','ko','en','es'])F.EXAMPLES[lang].forEach((x,i)=>{for(const more of [{},{focus:0}]){const {run,air,tune}=hear(of(lang,i,more));longest=Math.max(longest,run.frames.length);
    const y=A.render(run.frames.map(f=>f.areas),tune.map(s=>135*2**(s/12)),air.flow);let top=0;for(const v of y){assert(Number.isFinite(v));top=Math.max(top,Math.abs(v))}assert(top>.05,lang+i+' is silent')}});
  assert(longest>3001,'an example should pass 3 s');
  const tube=Array(44).fill(300),held=n=>A.render(Array(n).fill(tube),135);assert.equal(held(F.LONGEST+1).length,Math.round(F.LONGEST*A.rate/1000));assert.throws(()=>held(F.LONGEST+2),RangeError)}
// 2. French lengths. Syllables of one vowel and one consonant, so the ratios show directly.
{const d=lens(of('fr',0)),plain=d[0];near(d[1]/plain,1.35,.03,'AP end');near(d[9]/plain,2.08,.03,'IP end');near(d[2]/plain,1,.01);
  const f=lens(of('fr',0,{focus:1}));for(const k of [2,3])near(f[k]/d[k],1.34,.01,'focus');near(f[1]/d[1],1.2,.01,'before focus');for(const k of [5,6,8,9])near(f[k]/d[k],1,.01,'after focus')}
// 3. Korean lengths.
{const d=lens(of('ko',0)),f=lens(of('ko',0,{focus:0}));
  near(f[0]/d[0],1.27,.01,'first');for(const k of [1,2])near(f[k]/d[k],1.143,.01,'inner');near(f[3]/d[3],1.25,.01,'last');for(let k=5;k<11;k++)near(f[k]/d[k],.94,.01,'after focus');
  near(lens(of('ko',0,{breaks:[2,1]}))[3]/d[3],1.5,.02,'IP end')}
// 4. Focus and pitch.
{const p=of('ko',0),q=of('ko',0,{focus:0}),a=hear(p),b=hear(q),peak=(x,h,w)=>F.peak(x,w,h.tune,h.air.can);
  near(peak(q,b,0)-peak(p,a,0),3.9,.4,'Korean focus');near(peak(p,a,0)-peak(p,a,1),2.4,.4,'Korean later peak');
  // Every word of every example rises in focus.
  for(const lang of ['fr','ko'])F.EXAMPLES[lang].forEach((x,i)=>{const o=of(lang,i),h=hear(o);x.words.forEach((w,j)=>{const z=of(lang,i,{focus:j}),up=peak(z,hear(z),j)-peak(o,h,j);if(process.argv[2])console.log(w,up.toFixed(1));assert(up>1.5&&up<8.5,w+' '+up)})});
  for(let k=6;k<10;k++)assert(b.top(k)<-2.5,'flat after focus');
  assert.deepEqual(q.breaks,[0,0]);assert.deepEqual(of('ko',0,{focus:0,after:'keep'}).breaks,[1,1]);
  const s=hear(of('fr',0,{focus:1}));for(let k=6;k<10;k++)assert(s.top(k)<-4,'French, flat after focus');
  assert(s.top(1)<hear(of('fr',0)).top(1)-2,'French, lower before focus');
  const ask=of('fr',0,{focus:1,question:true}),t=hear(ask);for(let k=5;k<9;k++)assert(t.top(k)>0,'French question, high after focus')}
// 5. Boundaries that focus adds, and small words that stay with it.
assert.equal(of('fr',0,{focus:3}).breaks[2],0);assert.equal(of('fr',0,{focus:3}).breaks[1],1);assert.equal(of('fr',0,{focus:4}).breaks[3],1);
assert.equal(of('ko',0,{breaks:[0,0],focus:1}).breaks[0],1);
// Voicing inside a Korean phrase, and none across a boundary.
assert.equal(of('ko',0).ipa[4],'pa');assert.equal(of('ko',0,{breaks:[0,1]}).ipa[4],'ba');
// A high start after an aspirated or tense consonant, s or h.
assert.equal(of('ko',2).tones[0].name,'H');assert.equal(of('ko',0).tones[0].name,'L');
// French consonants that move on to a vowel.
{const x={lang:'fr',words:['avec','Anne'],sounds:['a.vɛk','an'],breaks:[0]};assert.deepEqual(F.plan(x).ipa,['a','vɛ','kan']);assert.deepEqual(F.plan({...x,breaks:[2]}).ipa,['a','vɛk','an'])}
// 6. Typing.
assert.deepEqual(F.split(' 민수가 가요? '),{question:true,words:['민수가','가요']});assert.equal(F.split('Bonjour.').question,false);
assert.deepEqual(F.guess(['Les','loups','suivaient'],'fr'),[0,1]);
for(const bad of [{lang:'de',words:['a']},{lang:'ko',words:[]},{lang:'ko',words:['abc']},{lang:'ko',words:['가','나'],breaks:[3]},{lang:'ko',words:['가'],focus:1},{lang:'ko',words:['가나다라마바사아','가나다라마바사아']}])assert.throws(()=>F.plan(bad),RangeError,JSON.stringify(bad));
// 7. The two clocks settle on the published lines, for every language and size, and from the middle of the slider.
for(const [name,l] of [...Object.entries(R.MEASURED),['middle',R.line(.5)]])for(let n=1;n<5;n++)near(R.simulate(l,n),R.period(l,n),.5,name+n);
{const [a,b]=R.line(0),[c,d]=R.line(1);assert.equal(a,0);assert.equal(d,0);near(R.period([a,b],4)/R.period([a,b],1),4,1e-9);near(R.period([c,d],4),R.period([c,d],1),1e-9);
  near(R.leadOf(R.line(.3)),.3,1e-9);near(R.period(R.line(.3),2.5),456,1e-9)}
{const {beats,end}=R.beats([100,50],[1,3]);assert.equal(beats.length,4);near(end,400,1e-9);assert.deepEqual(beats.map(b=>b.stress),[true,true,false,false]);near(beats[2].t-beats[1].t,250/3,1e-9)}
// 8. Japanese words of four moras are about equally long. Built in.
{const long=['ながさき','にっぽん','とうきょう'].map(k=>{const g=W.graph(P.read(P.japanese(k)[0],'ja'),k,'ja');return g.starts.at(-1)-g.starts[0]});assert(Math.max(...long)/Math.min(...long)<1.08,long)}
// 9. Japanese words without a fall at the end of a phrase, of one, two and three beats. The last tone comes after the high, and is heard.
for(const [word,beats] of [['na',1],['ha.na',2],['a.ka.i',3],['ha.noɴ',3]])for(const before of [[],[1],[2]])for(const question of [false,true])for(const focus of [null,before.length]){
  const p=F.plan({lang:'ja',words:[...before.map(()=>'赤い'),word],sounds:[...before.map(()=>'a.ka.i'),word],breaks:before,focus,question}),name=word+JSON.stringify({before,question,focus}),h=hear(p),m=p.ipa.length;
  assert.equal(p.ipa.slice(p.owner.indexOf(before.length)).reduce((t,y)=>t+F.beatsOf(P.read(y,'ja')[0]),0),beats,name);
  const last=p.tones.at(-1),on=p.nodes.filter(x=>x.role==='tone').map(x=>x.on);
  assert.equal(last.name,question?'H%':beats>1?'L%':'H',name); // A statement of one beat has no room for a fall.
  on.forEach((t,i)=>assert(!i||t-on[i-1]>40,name+' tones too close'));
  let end=Math.floor(p.starts[m])-1;while(!h.air.can[end])end--;
  const top=Math.max(h.top(m-1),beats>1?h.top(m-2):-99);
  if(question)near(h.tune[end],top,.3,name+' ends high');else if(beats>1)assert(h.tune[end]<top-1,name+' ends low '+h.tune[end]+' '+top);
}
// The same before a big boundary inside a sentence.
for(const focus of [null,0]){const p=F.plan({lang:'ja',words:['花','赤い'],sounds:['ha.na','a.ka.i'],breaks:[2],focus});assert.deepEqual(p.tones.filter(t=>t.syllable===1).map(t=>t.name),['H','H%']);hear(p)}
console.log('Prosody checks passed.');

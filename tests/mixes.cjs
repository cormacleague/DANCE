'use strict';
// Checks English, Spanish, and Greek prosody, and words of one language with the prosody of another. Sources are in docs/prosody.md.
// The lengths were set from studies, so this verifies the setting. It says nothing about speakers or listeners.
const assert=require('node:assert/strict');
const F=require('../text/phrase.js'),L=require('../gl04/link.js');
const near=(a,b,by,m)=>assert(Math.abs(a-b)<=by,(m??'')+' '+a+' vs '+b);
const lens=p=>p.starts.slice(1).map((t,k)=>t-p.starts[k]);
const of=(lang,i,more={})=>F.plan({lang,...structuredClone(F.EXAMPLES[lang][i]),...more});
const heard=new Map(); // The same plan is solved once.
const hear=p=>{const key=JSON.stringify(p.graph);if(!heard.has(key))heard.set(key,solve(p));return heard.get(key)};
const solve=p=>{const run=L.run(p.graph,{longest:F.LONGEST}),air=L.breathe(run),tune=L.melody(run);
  return {run,air,tune,top:k=>{let m=-99;for(let t=Math.round(p.starts[k]);t<p.starts[k+1];t++)if(air.can[t])m=Math.max(m,tune[t]);return m}}};
// English, Spanish, and Greek. Stressed syllables are longer by the measured ratio, on average in a sentence, for any words. With one or two
// stressed syllables besides the main one, their own sounds still move the average a little.
const average=(p,test)=>{const l=lens(p).filter((_,k)=>k<p.heavy.length-1&&test(k));return l.reduce((a,b)=>a+b,0)/l.length};
for(const lang of ['en','es','el','fr'])for(const prosody of ['en','es','el'])F.EXAMPLES[lang].forEach((x,i)=>{
  const p=of(lang,i,{prosody,breaks:undefined}),T=F.LENGTH[prosody],main=p.heavy.lastIndexOf(true),light=average(p,k=>!p.heavy[k]),name=lang+i+' with '+prosody;
  near(average(p,k=>p.heavy[k]&&k!==main)/light,T.stress,.15,name);near(lens(p).at(-1)/light,T.intonational*(p.heavy.at(-1)?T.stress:1),.02,name+' end');
  if(main<p.heavy.length-1&&prosody!=='el')assert(lens(p)[main]/light>T.stress,name+' main stress');
});
assert.deepEqual(F.plan({lang:'en',words:F.EXAMPLES.en[1].words,sounds:F.EXAMPLES.en[1].sounds}).starts,of('en',1).starts,'its own prosody is the default');
{const d=lens(of('en',2)),f=lens(of('en',2,{focus:0})),sum=(l,a,z)=>l.slice(a,z).reduce((x,y)=>x+y);near(sum(f,0,3)/sum(d,0,3),1.06,.01,'Melanie in focus');near(sum(f,3,7)/sum(d,3,7),.96,.005,'after focus');
  const s=lens(of('es',1)),t=lens(of('es',1,{focus:0}));near(t[1]/s[1],1.06,.01,'Spanish focus')}
// A small word is stressed only in focus, and English then uses its full form.
{const a=of('en',0),b=of('en',0,{focus:5});assert(!a.heavy[8]&&b.heavy[8]);assert.equal(a.ipa[8],'fɹəm');assert.equal(b.ipa[8],'fɹʌm');assert.equal(of('fr',0,{prosody:'es'}).heavy.filter(Boolean).length,4)}
// Pitch: up to 1.5 semitones from focus in English. Spanish peaks move from the next syllable into the stressed one.
{const peak=(x,w)=>F.peak(x,w,hear(x).tune,hear(x).air.can);for(const i of [1,2])near(peak(of('en',i,{focus:0}),0)-peak(of('en',i),0),1.5,.2,'English focus');
  const a=hear(of('es',1)),b=hear(of('es',1,{focus:0}));assert(a.top(2)>a.top(1)+3,'late peak');assert(b.top(1)>3,'early peak in focus');for(let k=3;k<8;k++)assert(b.top(k)<-2,'flat after focus');
  assert(hear(of('en',1)).top(0)>2,'English peak in the stressed syllable')}
// German. The same sounds with stress and without it differ by the measured ratio, and the sounds' own length stays.
{const at=(p,name)=>p.tones.find(t=>t.name===name).syllable,la=(s,o)=>lens(F.plan({lang:'de',words:['a','b','c'],sounds:['la.ˈla.la','ˈla.la','la.la'],breaks:[0,0],...o}));
  const l=la();near(l[1]/l[2],1.2,.03,'stress');near(l[3]/l[2],1.32,.04,'main stress');near(la(0,{focus:1})[3]/l[3],1.06,.01,'focus');near(l[6]/l[2],1.63,.03,'end');near(la(0,{breaks:[1,0]})[2]/l[2],1.4,.03,'small end');
  const s=of('de',0),f=of('de',0,{focus:3}),g=of('de',0,{focus:0}),a=hear(s),b=hear(f),c=hear(g);
  const top=s.tones.filter(t=>/^H\*?$/.test(t.name)).map(t=>t.target);near(top[0]-top.at(-1),1.9,.05,'last peak lower');assert(a.top(2)>a.top(1)+1,'late peak');
  assert(b.top(6)>a.top(6)+.4&&b.top(2)<a.top(2)-1.5,'focus is higher, and what comes before it lower');for(let k=4;k<8;k++)assert(c.top(k)<-2,'flat after focus');
  const q=hear(of('de',0,{question:true}));assert(q.top(7)>5,'question rises');const w=hear(of('de',0,{question:true,focus:0}));assert(w.top(4)>2.5,'and stays up');
  const D=require('../text/german.js');
  // A long sentence with many consonants.
  {const words='Meine Schwester trinkt morgens gern schwarzen Kaffee'.split(' '),p=F.plan({lang:'de',words,sounds:F.sounds(words,'de',D)});assert.equal(p.ipa.length,12);hear(p)}
assert.deepEqual(F.sounds(['Die','Kinder','haben','in'],'de',D),['diː','ˈkʰɪn.dɐ','ˈhaː.bən','ɪn']);assert.throws(()=>F.sounds(['Xyzzq'],'de',D),/not in the German/)}
// Greek: late peaks before the last accent, focus that raises the peak and adds no length, and questions that are low, then peak late and fall.
{const at=(p,name)=>p.tones.find(t=>t.name===name).syllable,sum=l=>l.reduce((a,b)=>a+b,0);
  const s=of('el',1),f=of('el',1,{focus:0}),a=hear(s),b=hear(f);assert(a.top(2)>a.top(1)+3,'late peak');assert(b.top(1)>a.top(2)+1,'higher in focus');for(let k=3;k<7;k++)assert(b.top(k)<-2.5,'flat after focus');
  near(sum(lens(f).slice(0,3))/sum(lens(s).slice(0,3)),1,.01,'no length from focus');
  F.EXAMPLES.el.forEach((x,i)=>x.words.forEach((_,focus)=>{const p=of('el',i,{question:true,focus});if(!p.tones.some(t=>t.name==='L*'&&p.owner[t.syllable]===focus))assert.fail('low on the word asked about');
    const h=hear(p),k=at(p,'H-'),end=Math.round(p.starts.at(-1));assert(h.top(k)>1.5,'late peak '+i+focus+' '+h.top(k));let t=end-1;while(!h.air.can[t])t--;assert(h.tune[t]<-2,'falls at the end '+i+focus)}));
  assert.equal(at(of('el',1,{question:true,focus:0}),'H-'),5);assert.equal(at(of('el',1,{question:true,focus:2}),'H-'),6);
  // Small words count by their sound, in Greek and Latin letters. Those with a written accent do not.
  assert.deepEqual(F.plan({lang:'el',words:['i','María','pou','ksérei']}).leans,[true,false,true,false]);assert.deepEqual(F.plan({lang:'el',words:['πού','πάμε','ή','από','poú']}).leans,[false,false,true,true,false])}
// Strict timing is strict, with any focus and boundary.
for(const lang of ['en','es','el','de','fr','ko'])for(const more of [{},{focus:1},{breaks:undefined}]){
  const d=lens(of(lang,0,{prosody:'even',...more}));for(const x of d)near(x,d[0],1,lang+' even');
  if(lang==='ko')continue;const p=of(lang,0,{prosody:'beats',...more}),starts=p.heavy.flatMap((x,k)=>x?[k]:[]),at=[...starts.map(k=>p.starts[k]),p.starts.at(-1)],gaps=at.slice(1).map((t,i)=>t-at[i]);for(const g of gaps)near(g,gaps[0],1,lang+' beats')}
// Every allowed pair runs. Korean words refuse prosody that needs stress, and Japanese and Chinese words keep their own pitch.
{let pairs=0;for(const lang of Object.keys(F.EXAMPLES))for(const prosody of Object.keys(F.PROSODY)){const make=()=>of(lang,1,{prosody,breaks:undefined});
  if(!F.allowed(lang,prosody)){assert.throws(make,/needs (stressed|words with)|Pitch is part of/);continue}pairs++;const p=make(),h=hear(p);p.ipa.forEach((s,k)=>assert(h.top(k)>-99,lang+prosody+s))}assert.equal(pairs,47)}
// Typed words.
{const C=require('../text/cmudict.js');assert.deepEqual(F.sounds(['The','cat'],'en',C)[0],'ðə');assert.throws(()=>F.sounds(['xqzt'],'en',C),/not in/);assert.throws(()=>F.sounds(['cat'],'en'),RangeError);assert.deepEqual(F.sounds(['mañana'],'es'),['maˈɲa.na']);
  assert.deepEqual(F.split('¿Vienes mañana?').words,['Vienes','mañana']);assert.deepEqual(of('es',0).ipa.slice(3,4),['ð̞e'])}
console.log('Prosody mix checks passed.');

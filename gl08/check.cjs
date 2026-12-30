'use strict';
// Checks the implementation. Matching the reference formants is built in by the search,
// so nothing here shows that the postures or sounds are right.
const assert=require('node:assert/strict');
const G=require('../gl04/geometry.js'),A=require('../audio/engine.js'),V=require('./model.js');
const close=(a,b,tol,what)=>assert(Math.abs(a-b)<=tol,what+': '+a+' vs '+b);
assert.equal(V.list.length,28);
assert.equal(new Set(V.list.map(v=>v.symbol)).size,28);
const waves=new Set(), got={};
for(const v of V.list){
  const r=V.measure(G,v), p=v.posture; // measure() rejects settings outside the sliders.
  got[v.symbol]=r;
  // Known misses are listed here, so a change in either direction is noticed.
  const limit={'ɑ':[5,4],'ɒ':[11,11],'ɨ':[21,6]}[v.symbol]??[4,4];
  r.error.forEach((e,i)=>close(e,0,limit[i],'/'+v.symbol+'/ F'+(i+1)+' error %'));
  assert(r.tract.rows.every(q=>q.raw>=1),'open airway in /'+v.symbol+'/');
  // Posture agrees with the vowel's label.
  assert(v.rounded?p.extension>=2:p.extension===0&&r.lips.gap>=8,'lips in /'+v.symbol+'/');
  assert(v.back.includes('front')?p.place>=104:v.back==='central'?p.place>=95&&p.place<=110:p.place<=100,'tongue position in /'+v.symbol+'/');
  assert(p.tip===0&&(v.back.includes('back')||p.front===0),'tongue front in /'+v.symbol+'/');
  // The synthesizer has losses, so its peaks sit near the listed resonances.
  const peaks=A.resonances(r.tract.areas);
  // Narrow lips lower the first peak of /ʉ/ by 10%, the largest shift of any vowel.
  // In /ɒ/ the losses merge the two close resonances into one peak between them.
  assert.equal(V.merged(peaks,r.formants),v.symbol==='ɒ','merged peak in /'+v.symbol+'/: '+peaks);
  if(v.symbol!=='ɒ')for(const f of r.formants)assert(peaks.some(q=>Math.abs(q/f-1)<(v.symbol==='ʉ'?.11:.08)),'/'+v.symbol+'/ sound at '+f+' Hz: '+peaks);
  const sound=A.render(Array(901).fill(r.tract.areas));
  const rms=Math.sqrt(sound.reduce((s,x)=>s+x*x,0)/sound.length);
  assert(rms>.01&&rms<.5&&sound.every(x=>Math.abs(x)<.81),'/'+v.symbol+'/ level '+rms);
  waves.add(Buffer.from(A.wav(sound)).toString('base64'));
}
assert.equal(waves.size,28);
// F1 rises from close to open. F2 is higher in front than in back.
for(const s of ['ieɛa','yøœɶ','ɯɤʌɑ','uoɔɒ'])
  for(let i=1;i<4;i++)assert(got[s[i]].formants[0]>got[s[i-1]].formants[0]+50,s);
for(const s of ['ɨəɜɐ','iɪɛæ'])for(let i=1;i<4;i++)assert(got[s[i]].formants[0]>got[s[i-1]].formants[0]+45,s);
for(const s of ['iɨɯ','yʉu','ɪʏʊ'])for(let i=1;i<3;i++)assert(got[s[i]].formants[1]<got[s[i-1]].formants[1]-200,s);
// The first 16 vowels keep their sources. Every other vowel names one.
assert(V.list.every((v,i)=>(v.source==='Catford 2001')===(i<16)));
// Three targets are estimates: halfway, in log frequency, between the front and back vowels beside them.
for(const [a,s,b] of ['eɘɤ','øɵo','œɞɔ'])V.find(s).reference.forEach((f,i)=>assert.equal(f,Math.round(Math.sqrt(V.find(a).reference[i]*V.find(b).reference[i])),s));
for(const [f,b] of ['iɯ','yu','eɤ','øo','ɛʌ','œɔ','aɑ','ɶɒ'])assert(got[f].formants[1]>got[b].formants[1]+400,f+b);
// Wider slider ranges leave the published presets where docs/geometry.md lists them.
const listed={Neutral:[586,1776],'High front':[320,2275],'High back':[361,936],'Low back':[687,1313],'Tip constriction':[387,1737],'Rounded lips':[296,1501]};
for(const [k,f] of Object.entries(listed))assert.deepEqual(G.resonances(G.shape(G.presets[k]).areas,2).map(Math.round),f,k);
// The lowest tongue settings still give a usable tube.
for(const jaw of [-3,9])for(const root of [-10,8])for(const body of [-5,16])for(const lip of [0,10])
  assert(G.shape({...G.neutral,jaw,root,body,place:60,front:12,lip}).areas.every(a=>a>0&&a<2000));
assert.throws(()=>G.shape({...G.neutral,place:59}));for(const front of [-1,13])assert.throws(()=>G.shape({...G.neutral,front}));
// Lowering the tongue front widens the mouth and leaves the throat and lips alone.
{
  const gap=(front,s)=>G.shape({...G.neutral,front}).rows.find(r=>r.wall>=s).gap;
  close(gap(12,120)-gap(0,120),12,.6,'mouth');close(gap(12,50),gap(0,50),.1,'throat');close(gap(12,170),gap(0,170),.1,'lips');
}
// Movements between vowels. Every vowel starts one movement and ends another.
{
  const pairs=[...V.list.map((v,i)=>[v,V.list[(i+5)%V.list.length],200]),[V.find('a'),V.find('u'),100],[V.find('u'),V.find('i'),400]];
  for(const [a,b,reach] of pairs){
    const m=V.move(G,a,b,reach),what=a.symbol+' to '+b.symbol,p=m.postures;
    assert.equal(m.frames.length,m.last+1);
    assert(m.frames.every(f=>f.areas.length===m.sections&&f.rows.every(r=>r.raw>1)),what+' stays open');
    // The hold keeps the first posture. The response then covers 90% at `reach` and never overshoots.
    assert.deepEqual(p[V.HOLD],a.posture);
    const k=Object.keys(a.posture).find(k=>a.posture[k]!==b.posture[k]),part=t=>(p[t][k]-a.posture[k])/(b.posture[k]-a.posture[k]);
    close(part(V.HOLD+reach),.9,1e-5,what+' at 90%');
    assert(p.every((_,t)=>!t||part(t)>=part(t-1)-1e-12)&&part(m.last)>.999&&part(m.last)<=1,what+' settles');
    // One tube length for both ends shifts the formants. The page and docs/vowels.md give this limit.
    for(const [v,f] of [[a,m.frames[0]],[b,m.frames[m.last]]])
      G.resonances(f.areas,2).forEach((x,i)=>close(x/got[v.symbol].formants[i],1,.082,what+' formants at /'+v.symbol+'/'));
  }
  const m=V.move(G,V.find('a'),V.find('i')),sound=A.render(m.frames.map(f=>f.areas));
  assert(sound.every(Number.isFinite)&&sound.some(x=>Math.abs(x)>.05));
  assert.deepEqual(Buffer.from(A.wav(sound)),Buffer.from(A.wav(A.render(m.frames.map(f=>f.areas)))));
  assert.throws(()=>V.move(G,V.find('a'),V.find('i'),10));
}
// Tones start at their first level and reach the last. The levels are even steps, and pitch never leaves their range.
{
  for(const levels of [[5],[1],[1,5],[5,1],[4,5],[2,1,4],[3,5,4]])for(const ms of [320,900]){
    const p=V.tone(levels,ms),at=l=>(l-3)*V.TONE;assert.equal(p.length,ms+1);
    close(p[0],at(levels[0]),1e-9,'tone start');assert(p.every(x=>x>=at(Math.min(...levels))-1e-9&&x<=at(Math.max(...levels))+1e-9),'tone range '+levels);
    if(ms===900)assert(Math.abs(p.at(-1)-at(levels.at(-1)))<.6*V.TONE,'tone end '+levels+' '+p.at(-1));
  }
  for(const bad of [[],[0],[6]])assert.throws(()=>V.tone(bad,300));
}
// With the nose open every vowel changes, and the four nasal vowels sound.
for(const v of [V.find('a'),V.find('i'),...V.nasals]){
  const f=Array(201).fill(G.shape(v.posture).areas),fill=x=>f.map(()=>x),flow={voice:fill(1),breath:fill(0),hiss:fill(0),at:fill(20),port:fill(100)};
  const open=A.render(f,135,flow),shut=A.render(f,135);
  assert(open.every(Number.isFinite)&&open.some(x=>Math.abs(x)>.05)&&open.some((x,i)=>Math.abs(x-shut[i])>.02),v.symbol+' nose');
}
console.log('PASS 28 vowel postures, formants, sound, movements, slider limits and unchanged presets');

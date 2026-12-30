// Scores driving the GL-04 tract. Expected values come from docs/airflow.md and by hand.
const assert=require('node:assert/strict'), fs=require('node:fs');
const G=require('../gl04/geometry.js'), L=require('../gl04/link.js'), W=require('../gl04/words.js');
const A=require('../audio/engine.js');
const read=w=>JSON.parse(fs.readFileSync(__dirname+'/../engine/examples/'+w+'.json','utf8'));
const within=(a,b,e,m)=>assert(Math.abs(a-b)<=e,m+': '+a+' vs '+b);
// Sections shift slightly with posture, so interpolate to one place on the wall.
const near=(p,s,n=41)=>{
  const r=G.measure(p,n).rows, i=r.findIndex(b=>b.wall>=s), a=r[i-1], b=r[i], u=(s-a.wall)/(b.wall-a.wall);
  return Object.fromEntries(['raw','y','ly'].map(k=>[k,a[k]+u*(b[k]-a[k])]));
};
// 1. The page runs the published examples, unchanged.
for(const w of ['pie','spy'])assert.deepEqual(W[w],read(w));
// 2. Each articulator moves the tract by hand-calculable amounts.
const rest=L.posture({});
within(near(rest,170).raw,10,1e-9,'lip gap at rest');
within(near(L.posture({TB:2}),114).raw,near(rest,114).raw-2,.1,'tongue up narrows the palate');
within(near(L.posture({TB:2}),45).raw,near(rest,45).raw,.05,'tongue up leaves the pharynx');
within(near(L.posture({TBX:3}),45).raw,near(rest,45).raw+3,.1,'tongue forward widens the pharynx');
within(near(L.posture({TBX:3}),114).raw,near(rest,114).raw,.1,'tongue forward leaves the palate');
// Halfway round the bend both directions count, by cos and sin of its angle.
within(near(L.posture({TBX:3}),81).raw,near(rest,81).raw+3*Math.cos(33/42),.1,'tongue forward at the bend');
within(near(L.posture({TB:4}),142).raw,near(rest,142).raw,.05,'tongue body leaves the tip');
within(near(L.posture({TT:4}),145).raw,near(rest,145).raw-4,.2,'tongue tip');
{
  const a=near(rest,170), u=near(L.posture({UL:3}),170), l=near(L.posture({LL:3}),170), j=near(L.posture({JAW:3}),170);
  within(u.y-a.y,3,1e-9,'upper lip comes down');within(u.ly,a.ly,1e-9,'lower lip stays');
  within(l.y,a.y,1e-9,'upper lip stays');within(l.ly-a.ly,-3,1e-9,'lower lip rises');
  within(j.ly-a.ly,-3,.2,'jaw lifts the lower lip');
  assert.deepEqual(L.posture({GLO:8}),rest);
}
// Jaw leverage in docs/tract-link.md. The engine assumes 1 everywhere.
for(const [s,share] of [[165,.97],[145,.81],[120,.61],[105,.45]])
  within(near(rest,s,800).raw-near(L.posture({JAW:1}),s,800).raw,share,.006,'jaw share at '+s);
// 3. The tract closes when the engine's lips meet, at the times in docs/airflow.md.
for(const [w,meet,part] of [['pie',111,166],['spy',219,277]]){
  const r=L.run(read(w)), lips=r.score.tasks.findIndex(t=>t.id==='LC'), gap=f=>f.minima[3].raw;
  const shut=r.frames.findIndex(f=>gap(f)<=0);
  let open=shut;while(gap(r.frames[open])<=0)open++;
  within(shut,meet,1,w+' lips meet');within(open,part,1,w+' lips part');
  r.frames.forEach((f,i)=>within(f.rows.at(-1).raw,10-r.rows[i].tasks[lips].z,.1,w+' lip gap'));
  assert(r.frames.every(f=>f.rows.length===r.sections)&&r.stretch<3);
  // 4. The vowel moves from the /a/ side toward the /i/ side. F1 changes little, as documented.
  const hz=t=>G.resonances(r.frames[t].areas,2), a=hz(open+45), i=hz(w==='pie'?400:460);
  assert(i[0]<a[0]&&i[1]>a[1]+150,w+' '+a+' '+i);
  // 5. The moving tube can be heard and falls quiet while the lips are closed.
  const pcm=A.render(r.frames.map(f=>f.areas));
  const rms=(x,y)=>Math.sqrt(pcm.slice(x*44.1,y*44.1).reduce((s,v)=>s+v*v,0)/((y-x)*44.1));
  assert(rms(shut+15,open-5)<.2*rms(open+60,open+160),w+' closure level');
}
// The quick preview used while dragging shows the same tract, only less often.
{
  const a=L.run(read('pie')), b=L.run(read('pie'),{every:5});
  assert.equal(b.frames.length,141);
  b.frames.forEach((f,i)=>assert.deepEqual(f,a.frames[5*i]));
}
// 6. Saved lab runs work. Anything the tract cannot show is refused.
// These labs start 6 mm apart and aim for 6 mm, so a long gesture closes the lips.
{
  const r=L.run({model:'GL-03/1',parameters:{lag:0,cost:3,duration:250}}), lips=r.score.tasks.findIndex(t=>t.id==='LC');
  r.frames.forEach((f,i)=>within(f.rows.at(-1).raw,6-r.rows[i].tasks[lips].z,.1,'GL-03 lip gap'));
  within(Math.min(...r.frames.map(f=>f.minima[3].raw)),0,.1,'GL-03 lips close');
  within(near(r.rest,170).raw,6,1e-9,'GL-03 lip gap at rest');
}
L.run({model:'GL-03/1',parameters:{lag:50,cost:3,duration:100}});
L.run({model:'GL-02/0.2',parameters:{alpha:.5,center:140,width:80,omega:40,cost:1,duration:80,ramp:0}});
const change=f=>{const s=L.toScore(read('pie'));f(s);return ()=>L.run(s)};
assert.throws(change(s=>{s.articulators.push({id:'HYOID',cost:1,omega:20})}),/HYOID/);
assert.throws(change(s=>{s.duration_ms=4000}),/3 s/);
assert.throws(change(s=>{s.gestures[2].target=-300}),/beyond/);
// 7. A vowel posture written as gestures settles on the held posture, and reads back exactly.
{
  const V=require('../gl08/model.js'), empty=L.extend({...L.toScore(read('pie')),gestures:[]});
  for(const v of V.list){
    const s={...empty,duration_ms:900,gestures:L.pose(1,v.posture,50,890)};
    assert.deepEqual(L.readPose(s.gestures),{...G.neutral,...v.posture});
    const p=L.run(s,{every:50}).postures[16];
    for(const k in L.parts)within(p[k],v.posture[k],1e-4,v.symbol+' '+k);
  }
  // The added parts leave the published word almost unchanged.
  const a=L.run(read('pie'),{every:50}), b=L.run(L.extend(L.toScore(read('pie'))),{every:50});
  a.rows.forEach((r,t)=>r.q.forEach((x,i)=>within(x,b.rows[t].q[i],.005,'pie with added parts')));
  // Closures reach the wall between unlike vowels.
  const C=[['LC',3,13],['TTE',2],['TBH',1]];
  for(const vowel of ['a','i','u','ɑ','ə','y'])for(const [task,region,fixed] of C){
    const g={id:'close',task,target:fixed??0,omega:50,zeta:1,weight:1,on:300,off:411,ramp:10};
    const s={...empty,duration_ms:600,gestures:[...L.pose(1,V.find(vowel).posture,20,590),g]};
    if(!fixed)L.reach(s,g,region,395);
    const gaps=L.run(s,{every:5}).frames.map(f=>f.minima[region].raw);
    assert(gaps[79]<=0&&gaps[79]>-5&&gaps[55]>0&&gaps.at(-1)>0,task+' in '+vowel+' '+gaps[79]);
  }
}
// 8. Airflow in a score. Spreading the glottis stops voicing, and the nose keeps it going.
{
  const pie=read('pie'), on=x=>x.can.every(Boolean), run=f=>{const s=L.extend(L.toScore(pie));f?.(s);return L.breathe(L.run(s))};
  const p=run(), b=run(s=>{s.gestures=s.gestures.filter(g=>g.task!=='GLW')});
  const m=run(s=>{s.gestures=s.gestures.filter(g=>g.task!=='GLW');s.gestures.push({id:'nose',task:'NAS',target:10,omega:50,on:30,off:240,ramp:10})});
  const [from,to]=p.spans[0], back=p.can.findIndex((x,t)=>t>=to&&x);
  assert(back-to>60&&Math.max(...p.mouth)>6.5,'p '+(back-to));
  assert(on(b)&&on(m),'b and m stay voiced');
  assert(Math.max(...m.mouth.slice(from,to))<1&&Math.max(...m.flow.port)>80);
  assert(Math.max(...p.flow.hiss.slice(to,to+20))>3*Math.max(...m.flow.hiss.slice(to,to+20)),'burst');
}
// 9. Fricatives hold their slit, whatever the vowel does, and voicing follows the glottis.
{
  const V=require('../gl08/model.js'), C=require('../gl09/model.js'), empty=L.extend({...L.toScore(read('pie')),gestures:[]});
  const spread=(on,off)=>({id:'spread',task:'GLW',target:8,omega:50,zeta:1,weight:1,on,off,ramp:10});
  const make=(symbol,from,to=from)=>{
    const s=L.extendFor({...empty,duration_ms:700},symbol),f=L.fricatives.find(f=>f.symbol===symbol);
    s.gestures=[...(from===to?L.pose(1,V.find(from).posture,20,690):[...L.pose(1,V.find(from).posture,20,370),...L.pose(2,V.find(to).posture,350,690)]),
      ...L.fricative('fri1_0',symbol,250,450),...(f.voiced?[]:[spread(250,450)])];
    return s;
  };
  assert.equal(L.fricatives.length,24);
  for(const f of L.fricatives.filter(f=>!f.side))for(const vowels of ['aa','ii','uu','ai','iu']){
    const s=make(f.symbol,...vowels), r=L.run(s,{every:5}), what=vowels[0]+f.symbol+vowels[1], want=f.voiced?5:10;
    for(let t=400;t<=440;t+=5){
      const p=r.postures[t/5], c=p.slits[0], area=G.line(p,c.where).area;
      // Exact unless the vowel itself is narrower there, and never closed.
      assert(area>.9*want&&area<1.5*want||c.by===0,what+' slit '+area+' at '+t);
      assert(r.frames[t/5].tightest.raw>0,what+' stays open');
    }
    assert(!r.postures.at(-1).slits&&!r.postures[40].slits,what+' ends');
  }
  // A lateral keeps the tip in contact and the sides open.
  for(const f of L.fricatives.filter(f=>f.side))for(const v of ['a','i','u']){
    const r=L.run(make(f.symbol,v),{every:5}),what=v+f.symbol+v;
    for(let t=400;t<=440;t+=5){
      assert(G.measure(r.postures[t/5],r.sections).tightest.raw<=0,what+' tip in contact');
      within(r.frames[t/5].tightest.area,f.voiced?5:10,.5,what+' sides');
    }
  }
  // With sound: voicing, the place of the noise, and hiss close to the consonant chart's.
  const level=(x,a,b)=>{let e=0;for(let i=a*44.1|0;i<b*44.1;i++)e+=x[i]**2;return 10*Math.log10(e/((b-a)*44.1))};
  for(const symbol of ['s','z','ʃ','f','x'])for(const v of ['a','i']){
    const r=L.run(make(symbol,v)), b=L.breathe(r), x=A.render(r.frames.map(f=>f.areas),135,b.flow), q=C.run(C.find(symbol),V.find(v));
    const y=A.render(q.frames.map(f=>f.areas),135,q.flow), f=L.fricatives.find(f=>f.symbol===symbol), what=v+symbol+v;
    assert.equal(b.can.slice(370,440).every(Boolean),f.voiced,what+' voicing');
    assert.equal(b.flow.teeth?.[400]>0,/[szʃ]/.test(symbol),what+' teeth');
    if(b.flow.teeth)assert(b.flow.teeth[100]===0&&b.flow.teeth.at(-1)===0,what+' teeth only in the hiss');
    within(level(x,370,440)-level(x,130,230),level(y,320,390)-level(y,80,180),5,what+' level against the chart');
  }
  // For ʃ the noise forms exactly 169 mm along the wall. Rounded up to a section, ʃ next to u had much of its hiss above 16 kHz.
  const share=(x,a,b)=>{ // energy above 16 kHz and the strongest frequency from 500 Hz
    const n=1024,p=new Float64Array(n/2);
    for(let s=a*44.1|0;s+n<b*44.1;s+=n/2)for(let k=5;k<n/2;k++){
      let c=0,d=0;for(let i=0;i<n;i++){const w=2*Math.PI*k*i/n,y=x[s+i]*(1-Math.cos(2*Math.PI*i/n));c+=y*Math.cos(w);d+=y*Math.sin(w)}
      p[k]+=c*c+d*d;
    }
    const z=p.map((_,k)=>k<12?0:p.slice(k-3,k+4).reduce((a,b)=>a+b,0)),hz=44100/n;
    return [10*Math.log10(p.slice(Math.ceil(16000/hz)).reduce((a,b)=>a+b,0)/p.reduce((a,b)=>a+b,0)),z.indexOf(Math.max(...z))*hz];
  };
  for(const v of ['a','i','u']){
    const top={};
    for(const symbol of ['s','ʃ','ʂ']){
      const r=L.run(make(symbol,v)),b=L.breathe(r),z=b.flow.teeth[400],i=Math.floor(z),rows=r.frames[400].rows;
      if(symbol==='ʃ')within(rows[i].wall+(z-i)*(rows[i+1].wall-rows[i].wall),169,1e-6,v+symbol+v+' noise place');
      else assert(z===i&&rows[i].wall>=169&&rows[i-1].wall<169,v+symbol+v+' noise place');
      const [high,peak]=share(A.render(r.frames.map(f=>f.areas),135,b.flow),360,445);top[symbol]=peak;
      if(symbol==='ʃ')assert(high<-15,v+symbol+v+' above 16 kHz: '+high);
    }
    assert(top.s>top['ʃ']+500&&top['ʃ']>=top['ʂ'],v+' order of s, ʃ, ʂ: '+Object.values(top));
  }
  // An affricate closes once, about as long as in the consonant chart, then hisses like it. Nothing here was heard by anyone.
  assert.equal(L.affricates.length,15);
  const quick=structuredClone(empty);quick.articulators.find(a=>a.id==='GLO').omega=50; // As in a blank score on the page.
  for(const c of L.affricates)for(const v of ['a','i']){
    const s=L.extendFor({...quick,duration_ms:700},c.symbol),what=v+c.symbol+v;
    s.gestures=[...L.pose(1,V.find(v).posture,20,690),...L.affricate('fri1_0',c.symbol,250),...(c.glottis?[spread(250+c.glottis[0],250+c.glottis[0]+c.glottis[1])]:[])];
    const r=L.run(s),b=L.breathe(r),q=C.run(C.find(c.symbol),V.find(v)),[from,to]=b.spans[0],open=q.shut[1];
    assert.equal(b.spans.length,1,what+' closes once');
    within(to-from,open-q.shut[0],20,what+' closure');
    const area=r.frames[to+45].tightest.area;assert(area>(c.voiced?4:8)&&area<(c.voiced?8:16),what+' slit '+area);
    const wait=(can,t)=>can.findIndex((x,i)=>i>=t&&can.slice(i,i+20).every(Boolean))-t,late=wait(b.can,to);
    if(c.voiced)assert(late<=40,what+' voicing returns '+late);else within(late,wait(q.can,open),30,what+' voicing');
    if(c.symbol.endsWith('ʰ'))continue; // The same up to the end of the hiss.
    const x=A.render(r.frames.map(f=>f.areas),135,b.flow),y=A.render(q.frames.map(f=>f.areas),135,q.flow);
    within(level(x,to+30,to+80)-level(x,130,230),level(y,open+30,open+80)-level(y,80,180),4,what+' hiss against the chart');
    assert(level(x,to-12,to-2)<level(x,130,230)-(c.voiced?8:18),what+' quiet while closed');
  }
  assert.throws(()=>L.run({...empty,articulators:[...empty.articulators,{id:'S0_nowhere',cost:1,omega:50}]}),/No place/);
}
console.log('PASS score to tract: posture gestures, closures, fricatives, affricates, airflow, articulator directions, lip contact times, vowel movement, sound and refusals');

'use strict';
// Checks that the consonants do what docs/consonants.md says. Nothing here shows that they sound right.
// Every consonant runs in every vowel, so the vowels are shared among worker threads.
const assert=require('node:assert/strict');
const {Worker,isMainThread,parentPort,workerData}=require('node:worker_threads');
const G=require('../gl04/geometry.js'),A=require('../audio/engine.js'),V=require('../gl08/model.js'),C=require('./model.js'),F=require('../engine/airflow.js');
const f2=(r,t)=>G.resonances(r.frames[t].areas,2)[1];
const onset=(r,from)=>r.can.findIndex((on,t)=>t>=from&&on)-from;
const rms=(x,a,b)=>{let s=0;for(let i=Math.round(a*44.1);i<b*44.1;i++)s+=x[i]**2;return Math.sqrt(s/((b-a)*44.1))};
// Power in 100 Hz steps over 50 ms, smoothed across five steps.
function spectrum(x,from){
  const a=Math.round(from*44.1),n=2205,p=[];
  for(let f=200;f<12000;f+=100){
    let re=0,im=0;for(let i=0;i<n;i++){const y=x[a+i]*(1-Math.cos(2*Math.PI*i/n)),w=2*Math.PI*f*i/44100;re+=y*Math.cos(w);im+=y*Math.sin(w)}
    p.push(re*re+im*im);
  }
  return p.map((_,i)=>p.slice(Math.max(0,i-2),i+3).reduce((q,z)=>q+z,0));
}
// The mouth is a closed side branch in a nasal. Its lowest resonance is the first antiresonance.
function branch(r){
  const f=r.frames[Math.round((r.shut[0]+r.shut[1])/2)],i=f.areas.findIndex((_,i)=>i>=A.VELUM-2&&f.rows[i].area<=0);
  return i>A.VELUM?G.resonances(f.areas.slice(A.VELUM,i).reverse(),1)[0]??Infinity:Infinity;
}
const bySound='aiu';
function vowel(v){
  const out={v:v.symbol},runs={};
  for(const c of C.list){
    const r=C.run(c,v),what=v.symbol+c.symbol+v.symbol,m=c.manner;runs[c.symbol]=r;
    const low=Math.min(...r.frames.map(f=>f.tightest.raw)),closed=r.spans.reduce((n,[a,b])=>n+b-a,0);
    // The vowel is intact before the consonant and again at the end.
    for(const k in v.posture){
      assert.equal(r.postures[0][k],v.posture[k]);
      const far=Math.max(...r.postures.map(p=>Math.abs(p[k]-v.posture[k])));
      assert(Math.abs(r.postures[r.last][k]-v.posture[k])<=.003*far+1e-9,what+' returns '+k);
    }
    assert(r.can[0]&&r.can[r.last],what+' voiced vowel');
    if((m==='plosive'&&c.symbol!=='ʔ')||m==='nasal'){
      // One closure, 3 mm past contact, that opens again.
      assert(r.spans.length===1&&low<-2.7&&low>-3.3,what+' closure '+low);
      if(m==='nasal')assert(r.can.every(Boolean)&&Math.max(...r.mouth)<1.3&&r.port[r.shut[0]]>50&&r.port[r.shut[1]]>50,what+' nose open');
      else{
        assert(Math.max(...r.mouth)>6.5,what+' pressure');
        const wait=onset(r,r.shut[1]);
        assert(c.voiced?wait>=0&&wait<=40:wait>=55&&wait<=100,what+' voice onset '+wait);
        // AIR/1 gives the same onset.
        const t=r.mouth.map((_,t)=>t),vot=F.onset({t,open:r.shut[1],release:r.shut[1]-1,P:r.mouth,area:r.glottis},F.BASE);
        assert(Math.abs(vot-1-wait)<=1,what+' agrees with AIR/1: '+vot);
      }
    }else if(m==='trill'){
      assert(r.spans.length>=2&&r.spans.length<=4,what+' contacts '+r.spans);
      const mid=r.spans.map(([a,b])=>(a+b)/2);assert(mid.slice(-2).every((x,i,a)=>!i||Math.abs(x-a[i-1]-C.TRILL.period)<6),what+' period');
    }else if(m==='tap or flap')assert(r.spans.length===1&&closed>=8&&closed<=60,what+' contact '+closed);
    else if(c.affricate){
      // One closure, then a slit, with voicing off throughout the hiss unless the consonant is voiced.
      assert(r.spans.length===1&&closed>=38&&closed<=110,what+' closure '+r.spans);
      const a=Math.min(...r.frames[r.peak].areas);assert(a>1.5&&a<13,what+' slit '+a);
      assert(r.can[r.peak]===c.voiced,what+' voicing in the hiss');
      if(c.lateral)assert(r.frames[r.peak].tightest.raw<0,what+' keeps the tip in contact');
    }else assert(!r.shut&&closed===0,what+' stays open');
    if(c.lateral)assert(low<-2.7,what+' tongue contact '+low);
    // A made slit has its set opening. Vowels can be narrower elsewhere.
    if(c.make&&!c.lateral&&m==='fricative'){
      const a=Math.min(...r.frames[r.peak].areas);assert(a<(c.voiced?5.5:10.5)&&a>3,what+' slit '+a);
    }
    if(m.endsWith('fricative'))assert(r.can.every(Boolean)===c.voiced,what+' voicing');
    if(m.endsWith('approximant')){
      assert(r.can.every(Boolean),what+' voiced throughout');
      // Between vowels the shared tube length loosens the match to Klatt.
      if(c.reference)G.resonances(r.frames[r.peak].areas,3).forEach((f,i)=>assert(Math.abs(f/c.reference[i]-1)<(c.symbol==='w'?.17:c.symbol==='l'?.13:.1),what+' F'+(i+1)+' '+f));
    }
  }
  // Only the glottis separates each pair of stops.
  for(const [a,b] of ['pb','td','ʈɖ','cɟ','kɡ','qɢ']){
    assert.deepEqual(runs[a].postures,runs[b].postures);
    assert(onset(runs[a],runs[a].shut[1])>onset(runs[b],runs[b].shut[1])+25,a+b+' '+v.symbol);
  }
  // The antiresonance rises as the closure moves back, as predicted before measuring.
  out.branch=[...'mnɲŋ'].map(s=>branch(runs[s]));
  out.branch.forEach((f,i,a)=>assert(!i||f>a[i-1]||f===Infinity,'nasal order in '+v.symbol+': '+a));
  out.f2=Object.fromEntries([...'bdɡ'].map(s=>[s,[f2(runs[s],0),f2(runs[s],runs[s].shut[1]+10)]]));
  if(!bySound.includes(v.symbol))return out;
  // Sound: finite and bounded, stops nearly silent while closed.
  const top={},high={},level={};
  for(const c of C.list){
    const r=runs[c.symbol],what=v.symbol+c.symbol+v.symbol,x=A.render(r.frames.map(f=>f.areas),135,r.flow),loud=rms(x,60,160);
    assert(x.every(q=>Number.isFinite(q)&&Math.abs(q)<.81),what);
    level[c.symbol]=20*Math.log10(rms(x,r.peak-20,r.peak+20)/loud);
    if(c.manner==='plosive'&&r.shut)assert(rms(x,r.shut[1]-12,r.shut[1]-2)<.1*loud,what+' closed');
    if(c.manner==='nasal')assert(level[c.symbol]>-20&&level[c.symbol]<0,what+' hum '+level[c.symbol]);
    if(c.affricate)assert(rms(x,r.shut[1]-12,r.shut[1]-2)<.12*loud&&level[c.symbol]>-30&&level[c.symbol]<2,what+' quiet, then hiss '+level[c.symbol]);
    if(c.manner.endsWith('fricative')){
      assert(level[c.symbol]>-30&&level[c.symbol]<2,what+' level '+level[c.symbol]);
      const p=spectrum(x,r.peak-25);top[c.symbol]=200+100*p.indexOf(Math.max(...p));
    }
    if('zlɾs'.includes(c.symbol)){const p=spectrum(x,r.peak-25);high[c.symbol]=10*Math.log10(p.slice(28).reduce((a,b)=>a+b,0)/p.reduce((a,b)=>a+b,0))}
  }
  assert(top.s>top['ʃ']+500,v.symbol+' s and ʃ: '+top.s+' '+top['ʃ']);
  return {...out,top,high,level};
}
if(!isMainThread){
  parentPort.on('message',i=>{if(i===null)return parentPort.close();parentPort.postMessage(vowel(V.list[i]))});
  return;
}
assert.equal(C.list.length,68);assert.equal(new Set(C.list.map(c=>c.symbol)).size,68);
// 1. The noise source and the nose leave every earlier sound unchanged, and repeat exactly.
{
  const f=Array(301).fill(G.shape(G.neutral).areas),n=f.length,fill=x=>Array(n).fill(x);
  const plain=A.render(f),quiet={voice:fill(1),breath:fill(0),hiss:fill(0),at:fill(20)};
  assert.deepEqual(A.render(f,135,quiet),plain);
  assert.deepEqual(A.render(f,135,{...quiet,port:fill(0)}),plain);
  const loud={...quiet,voice:fill(0),breath:fill(.1),hiss:fill(.1)};
  assert.deepEqual(A.render(f,135,loud),A.render(f,135,loud));
  assert.notDeepEqual(A.render(f,135,loud),plain);assert.notDeepEqual(A.render(f,135,{...quiet,port:fill(100)}),plain);
  assert(A.render(f,135,{...quiet,voice:fill(0)}).every(x=>x===0),'silent without voice or noise');
  for(const bad of [{...quiet,hiss:fill(-1)},{...quiet,voice:[1]},{voice:fill(1)},{...quiet,port:fill(-1)},{...quiet,port:[1]}])assert.throws(()=>A.render(f,135,bad));
}
// 2. The nose against an independent calculation: lossless resonances of three joined tubes.
{
  const areas=C.run(C.find('n'),V.find('a')).frames[297].areas.map(a=>Math.max(a,.2)),port=100;
  const walk=(tube,p,u,k)=>{for(const a of tube){const c=Math.cos(k),s=Math.sin(k);[p,u]=[p*c-u*s/a,p*s*a+u*c]}return [p,u]};
  const f=hz=>{
    const k=2*Math.PI*hz/88200,[p,u]=walk(areas.slice(0,A.VELUM),1,0,k);
    const [pm,um]=walk(areas.slice(A.VELUM).reverse(),0,1,k),[pn,un]=walk([port,...A.nose.slice(1)].reverse(),0,1,k);
    return p*(um*pn+un*pm)+u*pm*pn;
  };
  const roots=[];for(let h=50,a=f(h);h<3500;h+=5){const b=f(h+5);if(a*b<0)roots.push(h+2.5);a=b}
  // Losses lower the first peak by about 6%. A resonance beside the antiresonance leaves no peak.
  const peaks=A.resonances(areas,port).filter(x=>x<3000);
  assert(peaks.length>=3&&peaks.every(x=>roots.some(r=>Math.abs(r/x-1)<.07)),'nasal peaks '+peaks.map(Math.round)+' against '+roots);
}
// 3. The approximants match Klatt (1980), Table III, within 10% at the target posture.
for(const c of C.list.filter(c=>c.reference&&!c.lateral))
  G.resonances(G.shape(c.to).areas,3).forEach((f,i)=>assert(Math.abs(f/c.reference[i]-1)<.1,c.symbol+' F'+(i+1)+' '+f));
// 4. Every consonant in every vowel.
(async()=>{
  const size=Math.max(1,Math.min(6,require('node:os').availableParallelism())),got=[];let next=0;
  await Promise.all(Array.from({length:size},()=>new Promise((done,fail)=>{
    const w=new Worker(__filename);
    const send=()=>w.postMessage(next<V.list.length?next++:null);
    w.on('message',m=>{got.push(m);send()});w.on('error',fail);w.on('exit',done);send();
  })));
  assert.equal(got.length,V.list.length);
  const at=s=>got.find(g=>g.v===s);
  // F2 rises from /d/ into /i/ and falls into /ɑ/.
  {const d=s=>at(s).f2.d[1]-at(s).f2.d[0];assert(d('i')<-100&&d('ɑ')>300)}
  // F2 after release against F2 in the vowel. Speakers order the slopes b > ɡ > d. The model does not:
  // /b/ comes out too low. These are the documented values, so a change is noticed.
  const slope=s=>{const p=got.map(g=>g.f2[s]),[mx,my]=[0,1].map(i=>p.reduce((a,q)=>a+q[i],0)/p.length);return p.reduce((a,q)=>a+(q[0]-mx)*(q[1]-my),0)/p.reduce((a,q)=>a+(q[0]-mx)**2,0)};
  const slopes={b:slope('b'),d:slope('d'),ɡ:slope('ɡ')};
  if(process.argv.includes('--values'))console.log(JSON.stringify({slopes,got:got.map(({v,branch,top,high,level})=>({v,branch,top,high,level}))}));
  for(const [s,want] of [['b',.50],['d',.52],['ɡ',1.09]])assert(Math.abs(slopes[s]-want)<.03,s+' slope '+slopes[s]);
  console.log('PASS 68 consonants with 28 vowels: closure, pressure, voice onset, nose, slits, trills and unchanged earlier sound');
})().catch(e=>{console.error(e);process.exit(1)});

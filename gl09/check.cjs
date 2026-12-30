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
  const order=[...C.list].sort((a,b)=>(a.place+a.manner+a.voiced).localeCompare(b.place+b.manner+b.voiced));
  for(const c of order){
    const r=C.run(c,v),what=v.symbol+c.symbol+v.symbol,m=c.manner;runs[c.symbol]=r;
    const low=Math.min(...r.frames.map(f=>f.tightest.raw)),closed=r.spans.reduce((n,[a,b])=>n+b-a,0);
    // The vowel is intact before the consonant and again at the end.
    for(const k in v.posture){
      assert.equal(r.postures[0][k],v.posture[k]);
      const far=Math.max(...r.postures.map(p=>Math.abs(p[k]-v.posture[k])));
      assert(Math.abs(r.postures[r.last][k]-v.posture[k])<=.003*far+1e-9,what+' returns '+k);
    }
    assert(r.can[0]&&r.can[r.last],what+' voiced vowel');
    if(m==='click'){
      // Two closures at once. The front one opens first, while the back one is still shut.
      assert(r.spans.length===1&&r.opened>r.shut[0]&&r.opened<r.shut[1]-15,what+' closures '+r.spans+' '+r.opened);
      const rows=r.frames[C.LEAD+140].rows,front=c.make==='lip'?159:c.at-9;
      assert(rows.some(q=>q.wall<112&&q.wall>70&&q.area<=0)&&rows.some(q=>q.wall>=front&&q.area<=0)&&rows.some(q=>q.wall>=100&&q.wall<front&&q.area>0),what+' pocket');
      // The pocket's air is thinned by the set amount. The sunk posture holds as much more room as Boyle's law asks.
      assert(Math.abs(Math.min(...r.thin)-r.drop)<1&&r.thin.slice(r.opened).every(p=>!p),what+' pocket pressure');
      const wait=onset(r,r.opened);assert(wait>20&&wait<130,what+' voice onset '+wait);
    }else if((m==='plosive'&&c.symbol!=='ʔ')||m==='nasal'){
      // One closure, 3 mm past contact, that opens again.
      assert(r.spans.length===1&&low<-2.7&&low>-3.3,what+' closure '+low);
      if(c.double)assert(r.frames[Math.round((r.shut[0]+r.shut[1])/2)].minima[3].raw<-2,what+' lips');
      if(m==='nasal')assert(r.can.every(Boolean)===c.voiced&&Math.max(...r.mouth)<1.3&&r.port[r.shut[0]]>50&&r.port[r.shut[1]]>50,what+' nose open');
      else{
        const shut=r.mouth.slice(...r.shut),end=r.mouth[r.shut[1]-1],top=Math.max(...shut);
        // The larynx sets the pressure at release. An ejective reaches the 20 to 30 cm H2O of Solé (2023), and an
        // implosive falls below zero but no lower than the -6 of McLaughlin (2005). Both were fitted.
        if(c.larynx==='ejective')assert(top>20&&top<30&&r.glottis[r.shut[1]]<1e-6,what+' pressure '+top);
        else if(c.larynx==='implosive')assert(end<0&&end>-6&&r.can.every(Boolean),what+' pressure '+end);
        else if(c.prenasal)assert(r.can.filter(on=>!on).length<=45&&r.port[r.shut[0]]>50&&r.port[r.shut[1]]<10,what+' nose opens, then shuts');
        else if(c.larynx!=='voiced'&&c.larynx!=='breathy')assert(top>6.5&&top<=8.01,what+' pressure '+top);
        const wait=onset(r,r.shut[1]);
        {const [lo,hi]={plain:[0,40],voiced:[0,40],implosive:[0,0],ejective:[25,55],aspirated:[55,100],breathy:[0,65]}[c.larynx];assert(wait>=lo&&wait<=hi,what+' voice onset '+wait)}
        (out.wait??={})[c.symbol]=wait;(out.press??={})[c.symbol]=+(c.larynx==='ejective'?top:end).toFixed(1);
        // AIR/1 gives the same onset.
        if(c.larynx==='ejective')continue; // AIR/1 has no rule for a glottis held shut.
        const t=r.mouth.map((_,t)=>t),vot=F.onset({t,open:r.shut[1],release:r.shut[1]-1,P:r.mouth,area:r.glottis},F.BASE);
        // It counts voicing that lasts to the release as no delay, even if a dip follows.
        assert(Math.abs(Math.max(0,vot-1)-wait)<=1||(vot===0&&r.can[r.shut[1]-1]),what+' agrees with AIR/1: '+vot);
      }
    }else if(m==='trill'){
      assert(r.spans.length>=2&&r.spans.length<=4,what+' contacts '+r.spans);
      const mid=r.spans.map(([a,b])=>(a+b)/2);assert(mid.slice(-2).every((x,i,a)=>!i||Math.abs(x-a[i-1]-C.TRILL.period)<6),what+' period');
    }else if(m==='lateral flap')assert(!r.shut&&r.can.every(Boolean)&&low<-1.2,what+' brief contact, open sides '+low);
    else if(m==='tap or flap')assert(r.spans.length===1&&closed>=8&&closed<=60,what+' contact '+closed);
    else if(c.affricate){
      // One closure, then a slit, with voicing off throughout the hiss unless the consonant is voiced.
      assert(r.spans.length===1&&closed>=38&&closed<=122,what+' closure '+r.spans);
      const a=Math.min(...r.frames[r.peak].areas);assert(a>1.5&&a<13||c.larynx==='ejective',what+' slit '+a);
      assert(c.larynx==='ejective'||r.can[r.peak]===c.voiced,what+' voicing in the hiss');
      if(c.lateral)assert(r.frames[r.peak].tightest.raw<0,what+' keeps the tip in contact');
    }else assert(!r.shut&&closed===0,what+' stays open');
    if(c.lateral&&m!=='lateral flap')assert(low<-2.7,what+' tongue contact '+low);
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
  for(const row of ['p b pʰ pʼ ɓ','t d tʰ tʼ ɗ','ʈ ɖ ʈʰ','c ɟ cʰ cʼ ʄ','k ɡ kʰ kʼ ɠ','q ɢ qʰ qʼ ʛ']){
    const [plain,voiced,aspirated,ejective,implosive]=row.split(' '),end=s=>runs[s].mouth[runs[s].shut[1]-1];
    for(const s of row.split(' '))assert.deepEqual(runs[s].postures,runs[plain].postures);
    if(voiced!=='ɢ')assert.deepEqual(runs[voiced+'ʱ'].postures,runs[plain].postures);
    assert(out.wait[aspirated]>out.wait[plain]+20,row+' aspiration '+v.symbol);
    assert(end(voiced)<end(plain)-.4,row+' voicing '+v.symbol+' '+end(voiced));
    if(ejective)assert(out.wait[ejective]<out.wait[aspirated]&&end(ejective)>end(plain)+3&&end(implosive)<end(voiced)-2,row+' larynx '+v.symbol);
  }
  // With less air trapped, a velar ejective reaches a higher pressure than an alveolar one. This was not set. The delays were.
  out.velar=['pʼ','tʼ'].map(s=>Math.max(...runs['kʼ'].mouth)>Math.max(...runs[s].mouth));
  assert(out.velar[1]&&out.wait['kʼ']>out.wait['tʼ']&&out.wait['tʼ']>out.wait['pʼ'],'ejective place '+v.symbol);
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
    if(c.manner==='plosive'&&r.shut)assert(rms(x,r.shut[1]-12,r.shut[1]-2)<(c.voiced?.35:.1)*loud,what+' closed');
    if(c.larynx==='implosive')assert(rms(x,r.shut[1]-30,r.shut[1]-5)>.03*loud,what+' voicing heard while closed');
    if(c.manner==='nasal'&&!c.voiced)assert(rms(x,r.shut[1]-30,r.shut[1]-10)<.35*loud&&rms(x,r.shut[1]-30,r.shut[1]-10)>.0005*loud,what+' quiet breath through the nose '+rms(x,r.shut[1]-30,r.shut[1]-10)/loud);
    if(c.manner==='nasal'&&c.voiced){
      // Until the port opens, the vowel is the same as with no nose. Then nothing collapses, jumps or hits the limiter.
      const {port,...shut}=r.flow,z=A.render(r.frames.map(f=>f.areas),135,shut);
      for(let i=0;i<145*44.1;i++)assert(Math.abs(x[i]-z[i])<1e-6,what+' changed before the nose opens');
      const db=t=>20*Math.log10(rms(x,t,t+7.4)/loud);
      for(let t=150;t<500;t+=4)assert(db(t)>-5&&db(t)<5&&Math.abs(db(t+7.4)-db(t))<4,what+' level at '+t+': '+db(t)+' then '+db(t+7.4));
      assert(x.every(q=>Math.abs(q)<.7),what+' limiter');
    }
    if(c.affricate)assert(rms(x,r.shut[1]-12,r.shut[1]-2)<(c.voiced?.35:.12)*loud&&level[c.symbol]>-30&&level[c.symbol]<2,what+' quiet, then hiss '+level[c.symbol]);
    if(c.manner.endsWith('fricative')){
      assert(level[c.symbol]>-30&&level[c.symbol]<2,what+' level '+level[c.symbol]);
      const p=spectrum(x,r.peak-25);top[c.symbol]=200+100*p.indexOf(Math.max(...p));
    }
    if('zlɾs'.includes(c.symbol)){const p=spectrum(x,r.peak-25);high[c.symbol]=10*Math.log10(p.slice(28).reduce((a,b)=>a+b,0)/p.reduce((a,b)=>a+b,0))}
  }
  // Bursts of the clicks. Next to a and i, ǀ has the highest average pitch and ǃ the lowest of ǀ ǂ ǃ, as in Miller & Shah (2009).
  // The noise of ǀ and ǁ lasts longer. The order was a goal when we set the size and length of each pop.
  if(v.symbol!=='u'){
    const mean=s=>{const r=runs[s],x=A.render(r.frames.map(f=>f.areas),135,r.flow),n=1103,a=Math.round((r.opened-3)*44.1);let all=0,sum=0;
      for(let f=300;f<11000;f+=50){let re=0,im=0;for(let i=0;i<n;i++){const y=x[a+i]*(1-Math.cos(2*Math.PI*i/n)),w=2*Math.PI*f*i/44100;re+=y*Math.cos(w);im+=y*Math.sin(w)}all+=re*re+im*im;sum+=f*(re*re+im*im)}return sum/all};
    const m=C.clicks.map(mean);assert(m[1]>1.5*m[3]&&m[3]>m[2]&&m[2]>800&&m[2]<1700,v.symbol+' clicks '+m);out.click=m.map(Math.round);
  }
  // Pitch of the sibilants. Reilly (2020) gives 6376 Hz for s and 2772 Hz for ʃ in men. The teeth and tongue were placed for these.
  assert(top.s>top['ʃ']+500&&top['ʃ']>=top['ʂ'],v.symbol+' s, ʃ, ʂ: '+[top.s,top['ʃ'],top['ʂ']]);
  // The jet of ʃ strikes exactly 169 mm along the wall. Rounded up to a section, much of the hiss was above 16 kHz next to u.
  for(const c of C.list.filter(c=>c.jet)){
    const r=runs[c.symbol],z=r.flow.teeth[r.peak],i=Math.floor(z),rows=r.frames[r.peak].rows,exact=/postalveolar|palatal/.test(c.place);
    if(exact)assert(Math.abs(rows[i].wall+(z-i)*(rows[i+1].wall-rows[i].wall)-169)<1e-6,c.symbol+' noise place');
    else assert(z===i&&rows[i].wall>=169&&rows[i-1].wall<169,c.symbol+' noise place');
  }
  {
    const r=runs['ʃ'],x=A.render(r.frames.map(f=>f.areas),135,r.flow),n=1024,a=(r.peak-12)*44.1|0;let high=0,all=0;
    for(let k=5;k<n/2;k++){
      let c=0,d=0;for(let i=0;i<n;i++){const w=2*Math.PI*k*i/n,y=x[a+i]*(1-Math.cos(2*Math.PI*i/n));c+=y*Math.cos(w);d+=y*Math.sin(w)}
      all+=c*c+d*d;if(k*44100/n>=16000)high+=c*c+d*d;
    }
    assert(10*Math.log10(high/all)<-15,'ʃ above 16 kHz in '+v.symbol+': '+10*Math.log10(high/all));
  }
  if(v.symbol!=='u')assert(Math.abs(top.s/6376-1)<.1,'s '+top.s);
  if(v.symbol==='a')assert(Math.abs(top['ʃ']/2772-1)<.1,'ʃ '+top['ʃ']);
  // ɕ lies between ʃ and s. One Japanese speaker peaked at 3.5 kHz in ɕi (Yoshinaga et al. 2021). The place was chosen for this.
  assert(top['ɕ']>top['ʃ']&&top['ɕ']<top.s,v.symbol+' ɕ '+top['ɕ']);if(v.symbol==='i')assert(Math.abs(top['ɕ']/3500-1)<.1,'ɕ '+top['ɕ']);
  return {...out,top,high,level};
}
if(!isMainThread){
  parentPort.on('message',i=>{if(i===null)return parentPort.close();parentPort.postMessage(vowel(V.list[i]))});
  return;
}
assert.equal(C.list.length,131);assert.equal(new Set(C.list.map(c=>c.symbol)).size,131);
// 1. The noise source and the nose leave every earlier sound unchanged, and repeat exactly.
{
  const f=Array(301).fill(G.shape(G.neutral).areas),n=f.length,fill=x=>Array(n).fill(x);
  const plain=A.render(f),quiet={voice:fill(1),breath:fill(0),hiss:fill(0),at:fill(20)};
  assert.deepEqual(A.render(f,135,quiet),plain);
  assert.deepEqual(A.render(f,135,{...quiet,port:fill(0)}),plain);
  assert.deepEqual(A.render(f,135,{...quiet,teeth:fill(40),walls:fill(0)}),plain);
  const loud={...quiet,voice:fill(0),breath:fill(.1),hiss:fill(.1)};
  assert.deepEqual(A.render(f,135,loud),A.render(f,135,loud));
  assert.notDeepEqual(A.render(f,135,loud),plain);assert.notDeepEqual(A.render(f,135,{...quiet,port:fill(100)}),plain);
  assert(A.render(f,135,{...quiet,voice:fill(0)}).every(x=>x===0),'silent without voice or noise');
  for(const bad of [{...quiet,hiss:fill(-1)},{...quiet,voice:[1]},{voice:fill(1)},{...quiet,port:fill(-1)},{...quiet,port:[1]},{...quiet,teeth:[1]},{...quiet,walls:fill(-1)}])assert.throws(()=>A.render(f,135,bad));
}
// 2. The nose and sinuses against a separate solution in the frequency domain, with every loss included.
{
  const mul=([a,b],[c,d])=>[a*c-b*d,a*d+b*c],add=(...z)=>z.reduce(([a,b],[c,d])=>[a+c,b+d]),scale=(k,[a,b])=>[k*a,k*b];
  const div=([a,b],[c,d])=>{const n=c*c+d*d;return [(a*c+b*d)/n,(b*c-a*d)/n]},one=[1,0],minus=z=>scale(-1,z);
  const spectrum=(areas,port,turn,sinuses)=>{
    const go=[.999*Math.cos(turn),-.999*Math.sin(turn)],there=mul(go,go),z=[Math.cos(turn),-Math.sin(turn)];
    // Work back from each opening: the admittance of everything ahead, and the wave each section passes on.
    const line=(tube,load,side=()=>[0,0])=>{
      let ahead=load,gain=one,Y;
      for(let i=tube.length-1;i>=0;i--){
        const end=i===tube.length-1?ahead:div(add([tube[i],0],minus(Y)),add([tube[i],0],Y)),start=mul(there,end);
        const passed=scale(tube[i],div(go,add(one,start)));           // wave at the far end for unit pressure at the near end
        gain=i===tube.length-1?passed:mul(gain,scale(1/tube[i],mul(passed,add(one,end))));
        Y=scale(tube[i],div(add(one,minus(start)),add(one,start)));
        if(i>0)Y=add(Y,side(i));
      }
      return {Y,gain};
    };
    const s=scale(2*88200,div(add(one,minus(z)),add(one,z)));
    const side=i=>sinuses.filter(q=>q.at===i).reduce((y,q)=>add(y,div(one,add(scale(q.mass,s),[q.drag,0],div([q.stiff,0],s)))),[0,0]);
    const mouth=line(areas.slice(A.VELUM),[-.85,0]),nose=line([port,...A.nose.slice(1)],[-.85,0],side);
    // The throat ends in both. Its source end returns .75 of what arrives.
    let Y=add(mouth.Y,nose.Y),gain=add(mouth.gain,nose.gain),start;
    for(let i=A.VELUM-1;i>=0;i--){
      const a=[areas[i],0],end=div(add(a,minus(Y)),add(a,Y));start=mul(there,end);
      gain=mul(gain,scale(1/areas[i],mul(scale(areas[i],div(go,add(one,start))),add(one,end))));
      Y=scale(areas[i],div(add(one,minus(start)),add(one,start)));
    }
    // Pressure at the source end, for a unit impulse.
    const source=scale(1/areas[0],div(add(one,start),add(one,scale(-.75,start))));
    return mul(gain,source);
  };
  for(const plain of [true,false])for(const [sound,port] of [['n',100],['m',100],['ŋ',40]]){
    const areas=C.run(C.find(sound),V.find('a')).frames[297].areas,h=A.response(areas,port,plain,300);
    for(let f=100;f<5000;f+=77){
      // The engine averages two half samples, so its spectrum folds once.
      const t=2*Math.PI*f/88200,part=t=>{const ahead=[Math.cos(t),Math.sin(t)];return scale(.25,mul(mul(ahead,add(one,ahead)),spectrum(areas,port,t,plain?[]:A.sinuses)))};
      const want=Math.hypot(...add(part(t),part(t+Math.PI)));
      let x=0,y=0;h.forEach((v,i)=>{x+=v*Math.cos(2*t*i);y+=v*Math.sin(2*t*i)});
      assert(Math.abs(Math.hypot(x,y)/want-1)<.01,sound+' nose at '+f+' Hz: '+Math.hypot(x,y)+' against '+want);
    }
  }
}
// The nose has the measured length and volumes (Dang et al., Table I) within 10%.
{
  const step=35000/88200,part=(a,b)=>A.nose.reduce((s,x,i)=>s+((i+.5)*step>=a&&(i+.5)*step<b?x*step/100:0),0);
  assert(Math.abs(A.nose.length*step-11.6)<.2);
  for(const [a,b,want] of [[0,3.9,7.8],[3.9,8.3,10.7],[8.3,12,4.6]])assert(Math.abs(part(a,b)/want-1)<.1,'nose volume '+part(a,b));
  // The sinuses lower the first resonance of /n/, as Dang & Honda computed (422 to 301 Hz). Ours is 20% and 14% lower, and was not adjusted to match.
  const n=C.run(C.find('n'),V.find('a')).frames[297].areas,first=plain=>A.resonances(n,100,plain)[0];
  assert(Math.abs(first(true)/422-1)<.25&&Math.abs(first(false)/301-1)<.25&&first(false)<first(true)-60,'first nasal resonance '+first(true)+' '+first(false));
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
  assert.equal(got.filter(g=>g.velar[0]).length,26,'vowels where kʼ has more pressure than pʼ');
  const slopes={b:slope('b'),d:slope('d'),ɡ:slope('ɡ')};
  if(process.argv.includes('--values'))console.log(JSON.stringify({slopes,got:got.map(({v,branch,top,high,level,wait,press})=>({v,branch,top,high,level,wait,press}))}));
  for(const [s,want] of [['b',.50],['d',.52],['ɡ',1.09]])assert(Math.abs(slopes[s]-want)<.03,s+' slope '+slopes[s]);
  console.log('PASS 131 consonants with 28 vowels: closure, pressure, voice onset, nose, slits, trills, clicks and unchanged earlier sound');
})().catch(e=>{console.error(e);process.exit(1)});

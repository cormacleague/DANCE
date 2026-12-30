'use strict';
// Consonants between two like vowels on the GL-04/2 tract. Sources and choices: docs/consonants.md
const Consonants=(()=>{
  const node=typeof module!=='undefined';
  const G=node?require('../gl04/geometry.js'):Geometry;
  const V=node?require('../gl08/model.js'):Vowels;
  const F=node?require('../engine/airflow.js'):DanceAirflow;
  const MODEL='GL-09/4';
  // Timing follows engine/examples/pie.json: 50 rad/s, and 120 degrees of a 3 Hz cycle for a stop.
  // The glottis starts opening 60 degrees after a stop begins, and together with a fricative.
  const CYCLE=1000/3, FAST=50, SLOW=25, STOP=CYCLE/3, LEAD=200, TAIL=330;
  const BEYOND=-3; // mm past contact, as in pie.json
  const TRILL={period:36,hold:130,speed:80,shut:-1.5,open:2}, TAP={hold:55,speed:80,beyond:-2};
  // Openings in square mm: fricative slit, approximant, channels beside the tongue, and nasal port.
  // A voiced fricative is narrower, since less air reaches it through vibrating vocal folds.
  const SLIT=10, VOICED=5, WIDE=40, BESIDE=30, PORT=100;
  // A place of articulation. `make` is the control that forms the constriction, at `at` along the wall.
  // `to` lists targets for the others and `pull` how far each overrides the vowel, from 0 to 1.
  const body={jaw:.5,body:.8,place:.8,front:.8,root:.8}, lift={jaw:.5}, back={jaw:.5,place:.6,root:.5};
  const crown={jaw:0,body:8,place:118,front:0,root:0};
  // An affricate closes lightly, for about as long as a stop, then opens quickly into the matching fricative.
  const HISS=120, SHORT=60, RELEASE=100, LIGHT=-1.5;
  const places={
    bilabial:{make:'lip',to:{jaw:0},pull:lift},
    labiodental:{make:'edge',at:163,to:{jaw:0},pull:lift},
    dental:{make:'edge',at:158,to:crown,pull:body},
    alveolar:{make:'tip',at:145,to:crown,pull:body},
    postalveolar:{make:'tip',at:139,to:{...crown,body:12,extension:2},pull:{...body,extension:1}},
    retroflex:{make:'tip',at:131,to:{jaw:0,body:4,place:95,front:0,root:0},pull:body},
    palatal:{make:'body',to:{jaw:0,place:122,front:0,root:0},pull:{...back,place:1,front:1}},
    velar:{make:'body',to:{jaw:0,place:98,root:0},pull:back},
    uvular:{make:'body',to:{jaw:0,place:83,root:0},pull:{...back,place:.9}},
    pharyngeal:{make:'root',at:44,to:{jaw:0,body:0},pull:{jaw:.5,body:.5}},
    glottal:{make:null,to:{},pull:{}},
    'labial-velar':{make:null}
  };
  const retracted={...places.retroflex,at:129,to:{...places.retroflex.to,extension:3},pull:{...body,extension:1}};
  // Whole postures, matched to Klatt (1980), Table III.
  const whole={
    'ɹ':[{jaw:0,root:-10,body:10,place:72,front:0,tip:14,blade:136,lip:4,extension:3},[310,1060,1380]],
    'j':[{jaw:0,root:1,body:15,place:126,front:0,tip:0,blade:137,lip:0,extension:0},[260,2070,3020]],
    // The tongue tip and the lips are left free: the tip makes contact and the lips stay with the vowel.
    'l':[{jaw:0,root:7,body:16,place:97,front:5,extension:0},[310,1050,2880]],
    'w':[{jaw:0,root:-10,body:16,place:92,front:0,tip:0,blade:136,lip:7,extension:2},[290,610,2150]]
  };
  // Symbols by manner and place. In each pair the voiceless one comes first. A dash marks an empty side.
  const order=['bilabial','labiodental','dental','alveolar','postalveolar','retroflex','palatal','velar','uvular','pharyngeal','glottal'];
  const manners={
    plosive:'pb|||td||ʈɖ|cɟ|kɡ|qɢ||ʔ-',nasal:'-m|-ɱ||-n||-ɳ|-ɲ|-ŋ|-ɴ||',trill:'-ʙ|||-r|||||-ʀ||','tap or flap':'|-ⱱ||-ɾ||-ɽ|||||',
    fricative:'ɸβ|fv|θð|sz|ʃʒ|ʂʐ|çʝ|xɣ|χʁ|ħʕ|hɦ','lateral fricative':'|||ɬɮ|||||||',
    approximant:'|-ʋ||-ɹ||-ɻ|-j|-ɰ|||','lateral approximant':'|||-l||-ɭ|-ʎ|-ʟ|||'
  };
  const chart=Object.entries(manners).map(([manner,line])=>({manner,cells:line.split('|')}));
  // How the larynx acts: plain, voiced, aspirated, ejective or implosive.
  const make=(symbol,place,manner,voiced,larynx=voiced?'voiced':'plain')=>{
    // Sibilants: the jet of air strikes the teeth. For /s/ the tongue tip rises just behind them.
    // A retroflex pushes the lips forward, in place of the missing space under the tongue.
    const jet=/[szʃʒʂʐ]/.test(symbol),hissing=/[sz]/.test(symbol);
    const p=hissing?{...places.alveolar,make:'edge',at:155}:/[ʂʐ]/.test(symbol)?retracted:places[place],w=whole[symbol],lateral=manner.startsWith('lateral'),affricate=manner.endsWith('affricate');
    return {symbol,place,manner,voiced,larynx,lateral,affricate,jet,make:w&&!lateral?null:p.make,to:w?w[0]:{...p.to},
      pull:w?Object.fromEntries(Object.keys(w[0]).map(k=>[k,1])):p.pull,reference:w?.[1],
      at:p.at,name:larynx==='ejective'?place+' ejective '+(affricate?manner:'stop'):(voiced?'voiced ':'voiceless ')+(larynx==='aspirated'?'aspirated ':'')+place+' '+(larynx==='implosive'?'implosive':manner)};
  };
  const list=chart.flatMap(({manner,cells})=>cells.flatMap((cell,i)=>[...cell].map((s,v)=>s==='-'?null:make(s,order[i],manner,!!v)).filter(Boolean)));
  list.push(make('w','labial-velar','approximant',true));
  // Affricates have no cell in the main table. The last pair opens at the sides of the tongue.
  const affricates=[['t͡s','d͡z','alveolar'],['t͡ʃ','d͡ʒ','postalveolar'],['ʈ͡ʂ','ɖ͡ʐ','retroflex'],['t͡ɬ','d͡ɮ','alveolar','lateral ']];
  for(const [a,b,p,side=''] of affricates)list.push(make(a,p,side+'affricate',false),make(b,p,side+'affricate',true));
  // Series that differ from the main table only in what the larynx does.
  const series={
    aspirated:'pʰ tʰ ʈʰ cʰ kʰ qʰ t͡sʰ t͡ʃʰ ʈ͡ʂʰ t͡ɬʰ',ejective:'pʼ tʼ cʼ kʼ qʼ t͡sʼ t͡ʃʼ t͡ɬʼ',implosive:'ɓ ɗ ʄ ɠ ʛ'
  };
  const voicedPair={'ɓ':'b','ɗ':'d','ʄ':'ɟ','ɠ':'ɡ','ʛ':'ɢ'};
  for(const larynx in series)for(const symbol of series[larynx].split(' ')){
    const like=list.find(c=>c.symbol===(voicedPair[symbol]??symbol.slice(0,-1)));
    list.push({...make(like.symbol,like.place,like.manner,like.voiced,larynx),symbol,like:like.symbol});
  }
  const find=symbol=>list.find(c=>c.symbol===symbol);
  const contact=c=>c.lateral||c.affricate||['plosive','nasal','trill','tap or flap'].includes(c.manner);
  function solve(f){ // f falls as the control rises
    let lo=-40,hi=60;
    for(let i=0;i<40;i++){const m=(lo+hi)/2;f(m)>0?lo=m:hi=m}
    return (lo+hi)/2;
  }
  // The narrowest section near the place of articulation.
  function narrowest(c,p,sections){
    const [from,to]=c.make==='lip'?[159,1e3]:c.make==='root'?[28,60]:c.make==='body'?[p.place-14,p.place+14]:[c.at-9,c.at+9];
    return G.measure(p,sections).rows.filter(r=>r.wall>=from&&r.wall<=to).reduce((a,b)=>a.raw<=b.raw?a:b);
  }
  // The posture at the height of the consonant, given the vowel around it.
  function peak(c,v){
    const base={...v.posture,edge:0,edgeAt:c.make==='edge'?c.at:155},p={...base};
    for(const k in c.pull)p[k]+=c.pull[k]*(c.to[k]-p[k]);
    if(c.make==='tip')p.blade=c.at;
    // The sound engine keeps one tube length, so solve at the mean of the vowel and the consonant.
    const sections=Math.round((G.measure(base).length+G.measure(p).length)/2/G.dx);
    // A raised jaw would also close the lips. Unless the lips make the consonant, they keep the vowel's opening.
    if(c.make&&c.make!=='lip'){
      const gap=G.measure(base,sections).minima[3].raw;
      p.lip=solve(x=>G.measure({...p,lip:x},sections).minima[3].raw-gap);
    }
    const reach=(want,area)=>{
      const sign=c.make==='root'?-1:1; // A falling root value narrows the throat.
      // The narrowest point can fall between two sections, so an opening is sized on a finer grid.
      const x=solve(x=>{const r=narrowest(c,{...p,[c.make]:sign*x},area?5*sections:sections);return (area?r.area:r.raw)-want});
      return {...p,[c.make]:sign*x};
    };
    if(!c.make)return {base,top:p,sections};
    if(c.manner==='trill')return {base,top:reach(TRILL.shut),loose:reach(TRILL.open),sections};
    if(c.affricate&&!c.lateral)return {base,top:reach(LIGHT),slit:reach(c.voiced?VOICED:SLIT,true),sections};
    if(contact(c))return {base,top:reach(c.manner==='tap or flap'?TAP.beyond:BEYOND),sections};
    return {base,top:reach(c.manner==='approximant'?WIDE:c.voiced?VOICED:SLIT,true),sections};
  }
  // Critically damped rise from `on` and return from `off`, scaled to peak at 1.
  function pulse(on,off,w){
    const s=t=>t<=0?0:1-(1+w*t/1000)*Math.exp(-w*t/1000),raw=t=>s(t-on)-s(t-off);
    let at=on;for(let t=on;t<off+200;t++)if(raw(t)>raw(at))at=t;
    return Object.assign(t=>raw(t)/raw(at),{at});
  }
  // Sounds that differ only at the larynx, such as p, b and pʰ, share their movements. Keep the last set.
  let kept={};
  function run(c,v){
    const key=JSON.stringify([c.make,c.at,c.to,c.pull,c.manner,c.larynx==='ejective'&&c.affricate,c.manner==='plosive'||c.voiced,v.symbol,v.posture]);
    if(kept.key!==key)kept={key,...move(c,v)};
    const {off,last,k,tight,nose,stop,base,...rest}=kept;
    // Aspiration keeps the glottis open past the release. A plain stop closes it in time to voice at once.
    const open=c.larynx==='aspirated'||!stop?pulse(LEAD+(stop?CYCLE/6:0),c.affricate?off+LATE:stop?LEAD+CYCLE/2:off,FAST):
      pulse(LEAD+(c.affricate?CYCLE/6:0),c.affricate?off:LEAD+EARLY,FAST);
    return {c,v,last,...rest,shut:rest.spans[0]??null,port:nose,...air(c,tight,rest.frames.map((_,t)=>open(t)),nose,rest.spans[0],rest.frames)};
  }
  function move(c,v){
    const {base,top,loose,slit,sections}=peak(c,v),m=c.manner,stop=m==='plosive'||m==='nasal'||c.affricate,glide=m.endsWith('approximant');
    const hold=c.affricate?STOP+(c.larynx==='ejective'?SHORT:HISS):stop?STOP:m==='tap or flap'?TAP.hold:m==='trill'?TRILL.hold:200;
    const off=LEAD+hold,last=Math.round(off+TAIL),k=pulse(LEAD,off,glide?SLOW:m==='tap or flap'?TAP.speed:m==='trill'?TRILL.speed:FAST);
    // Progress of an affricate from closure to slit.
    const release=t=>{const x=RELEASE/1000*Math.max(0,t-LEAD-STOP-20);return 1-(1+x)*Math.exp(-x)};
    // The nasal port opens before the mouth closes and shuts after it opens.
    const port=m==='nasal'?pulse(LEAD-50,off+50,FAST):null;
    // A trill swings between contact and a small opening. The swing is imposed, not caused by air pressure.
    const target=t=>{
      if(slit)return {...top,[c.make]:top[c.make]+release(t)*(slit[c.make]-top[c.make])};
      if(!loose)return top;
      const u=.5+.5*Math.cos(2*Math.PI*(t-k.at)/TRILL.period);
      return {...top,[c.make]:loose[c.make]+u*(top[c.make]-loose[c.make])};
    };
    const postures=Array.from({length:last+1},(_,t)=>{const g=target(t);return Object.fromEntries(Object.keys(top).map(n=>[n,base[n]+k(t)*(g[n]-base[n])]))});
    // Nothing moves before the consonant, so those frames are one shape.
    const still=G.measure(postures[0],sections),frames=postures.map((p,t)=>t<=LEAD?still:G.measure(p,sections));
    // Channels beside the tongue keep the airway open around a lateral's contact. They form with the consonant.
    const beside=c.lateral?(glide?BESIDE:c.voiced?VOICED:SLIT):0;
    for(const [t,f] of frames.entries())if(beside)for(const r of f.rows){
      const near=c.make==='body'?postures[t].place:c.at,side=beside*Math.max(0,k(t))*(c.affricate?release(t):1);
      if(Math.abs(r.wall-near)<=14&&r.area<side){r.area=side;f.areas[r.i]=side}
    }
    // A slit can fall between two sections. Give the section that holds it the slit's own opening.
    if(c.make&&(slit||!contact(c)))for(const [t,f] of frames.entries()){
      if(k(t)<.3)continue;
      const q=narrowest(c,postures[t],5*sections),r=f.rows[Math.floor(q.i/5)];
      if(q.area>0&&q.area<r.area){Object.assign(r,{wall:q.wall,raw:q.raw,gap:q.gap,area:q.area});f.areas[r.i]=q.area}
    }
    const tight=frames.map(f=>f.rows.filter(r=>r.region!=='Larynx').reduce((a,b)=>a.area<=b.area?a:b));
    const spans=[];tight.forEach((r,t)=>{if(r.area>0)return;const s=spans.at(-1);s&&s[1]===t?s[1]++:spans.push([t,t+1])});
    const nose=frames.map((_,t)=>port?PORT*Math.max(0,port(t)):0);
    return {off,last,k,tight,nose,stop,base,sections,postures,frames,top,spans,peak:Math.round(c.affricate?off-20:k.at)};
  }
  // Mouth pressure from AIR/1, then what it allows at the glottis and the constriction.
  // Turbulence follows Stevens (1971): level rises with pressure drop^1.5. The square root of area is our choice.
  const LOUD=.008, SETTLE=5; // Overall noise level and the voicing time constant (ms): choices.
  const TEETH=169; // Where the jet strikes the teeth, in mm along the wall. Chosen for the measured pitch of s and ʃ.
  const BREATHY=.25, PRESSED=.5; // Glottal opening of ɦ, and the share of the usual opening below which the folds are held shut.
  // Larynx and throat. A voiced stop and an implosive enlarge the space behind the closure by the same volume,
  // but an implosive does so later (Oh et al., Hausa) and with the folds pressed. An ejective shrinks it with the glottis shut.
  const LATE=60, EARLY=70, SMALL=.4; // Timing (ms) and size of the glottal opening: choices.
  const VOLUME=9, TENSE=.6, REOPEN=10, BAR=.25; // ml, share of the usual opening, ms, and level through the walls: choices.
  const ease=(t,a,b)=>{const u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u)};
  function air(c,tight,open,nose,shut,frames){
    const B=F.BASE,glottis=open.map(x=>c.symbol==='ʔ'?B.modal*Math.max(0,1-x):B.modal+(B.peak-B.modal)*x*(c.symbol==='ɦ'?BREATHY:c.voiced?0:1));
    const moves=shut&&(c.affricate||c.manner==='plosive')&&c.larynx,[from,to]=shut??[];
    if(moves==='plain'&&!c.affricate)glottis.forEach((_,t)=>glottis[t]=B.modal+(B.peak-B.modal)*SMALL*Math.max(0,open[t]));
    if(moves==='implosive')glottis.forEach((_,t)=>glottis[t]=B.modal*(1-(1-TENSE)*(ease(t,from-30,from)-ease(t,to,to+30))));
    if(moves==='ejective')glottis.forEach((_,t)=>glottis[t]=B.modal*(1-ease(t,from-15,from+10)+ease(t,to+REOPEN,to+REOPEN+50)));
    // Volume change per second, spread smoothly over its span.
    const span=moves==='voiced'?[from-40,to]:moves==='implosive'?[from,to]:moves==='ejective'?[from+10,to]:null;
    const squeeze=span&&tight.map((_,t)=>(moves==='ejective'?1:-1)*VOLUME*1000*(ease(t+.5,...span)-ease(t-.5,...span)));
    // Air leaves the mouth through the constriction and, in nasals, through the nose.
    const area=tight.map(r=>r.area/100),out=area.map((a,t)=>a+nose[t]/100);
    const start=B.lung*B.modal**2/(B.modal**2+out[0]**2);
    const mouth=F.pressure(tight.map((_,t)=>t),glottis,out,B,{step:.1,start,...(squeeze?{squeeze}:{})});
    const turbulence=(drop,a)=>LOUD*Math.max(0,drop)**1.5*Math.sqrt(Math.max(0,a));
    const can=mouth.map((p,t)=>B.lung-p>B.threshold&&glottis[t]<B.limit&&glottis[t]>PRESSED*B.modal);
    // Voicing weakens with the pressure left across the vocal folds, by the same power as the noise: our choice.
    let level=1;const full=B.lung-mouth[0];
    const voice=can.map((on,t)=>level+=((on?Math.min(1,(B.lung-mouth[t])/full)**1.5:0)-level)*(1-Math.exp(-1/SETTLE)));
    const flow={voice,breath:mouth.map((p,t)=>turbulence(B.lung-p,glottis[t]-B.modal)),
      hiss:mouth.map((p,t)=>turbulence(p,area[t])),at:tight.map(r=>r.i)};
    if(c.jet)flow.teeth=frames.map(f=>f.rows.findIndex(r=>r.wall>=TEETH));
    // With the mouth shut, voicing is heard faintly through the cheeks and neck.
    if(moves&&c.voiced)flow.walls=tight.map((_,t)=>BAR*(ease(t,from-10,from)-ease(t,to-5,to)));
    if(nose.some(a=>a>0))flow.port=nose;
    return {mouth,glottis,can,flow};
  }
  return {MODEL,LEAD,SLIT,PORT,TRILL,order,chart,affricates,series,list,find,peak,run};
})();
if(typeof module!=='undefined')module.exports=Consonants;

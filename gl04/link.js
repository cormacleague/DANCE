'use strict';
// Model LINK/5. Turns engine articulators into GL-04 postures, one per ms.
// Mapping, choices and limits: docs/tract-link.md
const TractLink=(()=>{
  const node=typeof module!=='undefined';
  const G=node?require('./geometry.js'):Geometry;
  const E=node?require('../engine/dynamics.js'):DanceEngine;
  const P=node?require('../engine/planner.js'):DancePlanner;
  const S=node?require('../audio/flow.js'):DanceFlow;
  // LINK/2 added postures, the nose and airflow. LINK/3 added fricatives. LINK/4 adds affricates and
  // lateral fricatives. LINK/5 adds /l ɹ j w ɾ r ɲ/, stops made with the slit, and breath. Older files still open.
  const MODEL='LINK/5', OLD=['LINK/1','LINK/2','LINK/3','LINK/4'], GAP=10, LAB_GAP=6, LIMIT=40, MAX_MS=3000;
  const known=['UL','LL','JAW','TB','TBX','TT','GLO','VEL','RND','VT','BODY','PLACE','FRONT','ROOT','BLADE','EXT','LUNG','F0','LAR','CRK'];
  // Pitch is one more thing a gesture can move: `F0`, in semitones from the voice chosen on the page. With no gesture it returns to 0.
  // Its speed comes from the fastest falls that speakers make. See docs/pitch.md.
  // Height of the larynx in mm. In an ejective it rises behind two closures, one in the mouth and one at the glottis, and squeezes
  // the air between them. 10 mm moves the 5 ml of the consonant chart, and the walls tense as it rises. All ours. See docs/airflow.md.
  const LARYNX={articulator:{id:'LAR',cost:1,omega:50},task:{id:'LARYNX',map:{LAR:1}},raise:10,ml:.5,tense:.2,omega:80};
  // Creaky voice, from 0 to 1, and breathy voice, down to -1. It is not the opening of the glottis: folds can be tight and creak, or open and creak. See docs/creak.md.
  const CREAK={articulator:{id:'CRK',cost:1,omega:50},task:{id:'CREAK',map:{CRK:1}},omega:80};
  const PITCH={articulator:{id:'F0',cost:1,omega:10},task:{id:'PITCH',map:{F0:1}},omega:19};
  // An implosive is a voiced stop whose larynx moves down instead, with the folds pressed to 60% of the usual opening. Together with
  // the growth of every voiced stop here, 14 mm keeps the mouth below or near zero at the release, as in the consonant chart.
  const DROP=-14, PRESSED=-.5, implosives={'ɓ':'b','ɗ':'d','ʄ':'ɟ','ɠ':'ɡ'};
  // Clicks, as in the consonant chart: where the front closes, how fast it opens (rad/s), how long the burst lasts (ms), and the size
  // and length (ms) of the pop. The back closes first, and the front stays shut for `shut` ms: 105 for a dental click and 80 for
  // the others in Zulu, with the back shut for about 175 (Thomas-Vilakati 2010, as summarized by a search engine; not read).
  // Meanwhile the front of the tongue sinks by SINK mm. That thins the air in the pocket to -120 cm H2O, as in the chart. The link
  // between the two is set and not computed, because the change in volume is smaller than this tract can resolve.
  const SINK=3, CLICK=175, BEFORE=30, clicks={
    'ǀ':{part:'S2_edge',at:158,width:4,speed:80,burst:28,pop:.6,wide:.3,shut:105},
    'ǃ':{part:'S2_tip',at:141,width:6,speed:160,burst:6,pop:.3,wide:1.4,shut:80},
    'ǁ':{part:'S2_side',at:145,width:4,speed:80,burst:28,pop:.4,wide:.5,shut:80,sides:true}};
  const TONGUE={jaw:0,root:0,body:16,place:100,front:0,tip:0}, FORM=35; // The front takes about this long to close (ms).
  // A posture is one gesture for each control of the held tract. Each has its own task.
  // The jaw is shared with the other tasks. The lips and tip have separate parts, so a consonant can add to them.
  const parts={jaw:'JAW',lip:'RND',tip:'VT',body:'BODY',place:'PLACE',front:'FRONT',root:'ROOT',blade:'BLADE',extension:'EXT'};
  const taskOf=k=>'P_'+k, poseOf=id=>/^(pose\d+)_(\w+)$/.exec(id);
  // Places, openings and pulls of the consonant chart (docs/consonants.md). `at` and `width` say where the slit forms.
  // A pull from 0 to 1 says how far a control leaves the vowel. The jaw stays with the vowel, because it carries the lips.
  const crown={body:[8,.8],place:[118,.8],front:[0,.8],root:[0,.8]}, SLIT=10, VOICED=5;
  const places={
    bilabial:{at:170,width:8,pull:{}},
    labiodental:{at:163,width:4,pull:{}},
    dental:{at:158,width:4,pull:crown},
    alveolar:{at:155,width:4,pull:crown,teeth:true},
    postalveolar:{at:139,width:6,pull:{...crown,body:[12,.8],extension:[2,1]},teeth:true,exact:true},
    retroflex:{at:129,width:6,pull:{...crown,body:[4,.8],place:[95,.8],extension:[3,1]},teeth:true},
    palatal:{at:122,width:16,pull:{place:[122,1],front:[0,1],root:[0,.5]}},
    velar:{at:98,width:16,pull:{place:[98,.6],root:[0,.5]}},
    uvular:{at:83,width:16,pull:{place:[83,.9],root:[0,.5]}},
    pharyngeal:{at:44,width:14,pull:{body:[0,.5]}},
    lateral:{at:145,width:4,pull:crown},
    // As in the consonant chart. The lips stay with the vowel, and the tongue body rises toward the palate.
    alveolopalatal:{at:146,width:6,pull:{body:[14,.9],place:[124,.9],front:[0,.9],root:[0,.8]},teeth:true,exact:true}
  };
  const fricatives=Object.entries({bilabial:'ɸβ',labiodental:'fv',dental:'θð',alveolar:'sz',postalveolar:'ʃʒ',retroflex:'ʂʐ',palatal:'çʝ',velar:'xɣ',uvular:'χʁ',pharyngeal:'ħʕ'})
    .flatMap(([place,pair])=>[...pair].map((symbol,i)=>({symbol,place,voiced:!!i,part:'S'+i+'_'+place})));
  // In a lateral fricative the tongue tip stays in contact, and a second part opens the sides of the tongue.
  for(const [i,symbol] of [...'ɬɮ'].entries())fricatives.push({symbol,place:'lateral',voiced:!!i,part:'S'+i+'_lateral',side:'S'+i+'_side'});
  for(const [i,symbol] of [...'ɕʑ'].entries())fricatives.push({symbol,place:'alveolopalatal',voiced:!!i,part:'S'+i+'_alveolopalatal'});
  const own=f=>[f.part,...(f.side?[f.side]:[])], BESIDE='S1_beside', BEHIND='S1_behind', noisy=new Set([...fricatives.flatMap(own),...Object.values(clicks).map(c=>c.part),BESIDE,BEHIND,'S2_dental','S2_velar']);
  // An affricate closes at the place of its fricative, then opens into it. Times are those of the consonant chart.
  const SHUT=111, HISS=120, LIGHT=-1.5, SIDES=14;
  // /p͡f/ closes at its slit, between the lower lip and the teeth. Speakers often close both lips first.
  const affricates=Object.entries({'t͡s':'s','d͡z':'z','t͡ʃ':'ʃ','d͡ʒ':'ʒ','ʈ͡ʂ':'ʂ','ɖ͡ʐ':'ʐ','t͡ɬ':'ɬ','d͡ɮ':'ɮ','t͡sʰ':'s','t͡ʃʰ':'ʃ','ʈ͡ʂʰ':'ʂ','t͡ɬʰ':'ɬ','t͡ɕ':'ɕ','d͡ʑ':'ʑ','t͡ɕʰ':'ɕ','p͡f':'f'})
    .map(([symbol,like])=>{const f=fricatives.find(f=>f.symbol===like);return {symbol,like,voiced:f.voiced,length:SHUT+HISS,
      glottis:f.voiced?null:[55,symbol.endsWith('ʰ')?236:176]}}); // Start and length of the glottal opening, in ms.
  // Smallest gap that leaves an area open at s. The area rises with the gap.
  // Thirty halvings of 0 to 30 mm end on a grid of FINE. The answer is the grid point where the area first suffices, so a good
  // guess needs only its two neighbours checked. Any doubt goes back to the halvings, and both give the same bits.
  const FINE=30/2**30,guesses=new Map(),solved=new Map();
  function gapFor(s,area,protrusion){
    // Protrusion widens only the lips, past 153 mm. Elsewhere one answer holds for every frame.
    // Half millimetres and the areas 0, 5 and 10 give every pair its own key.
    const key=1000*s+area,fixed=s<=153;
    if(fixed){const x=solved.get(key);if(x!==undefined)return x}
    const old=fixed?undefined:guesses.get(key),f=x=>G.areaAt(s,x,protrusion)-area;
    let hi;
    if(old!==undefined){
      let a=old,fa=f(a),b=a+1e-4,fb=f(b);
      for(let i=0;i<4&&fb!==fa&&Math.abs(b-a)>FINE/8;i++){const c=b-fb*(b-a)/(fb-fa);if(!(c>0&&c<30))break;a=b;fa=fb;b=c;fb=f(b)}
      const k=Math.floor(b/FINE);
      for(const n of [k,k-1,k+1])if(n>0&&n<2**30-1&&f(n*FINE)<0&&f((n+1)*FINE)>=0){hi=(n+1)*FINE;break}
    }
    if(hi===undefined){
      let lo=0;hi=30;
      for(let i=0;i<30;i++){const m=(lo+hi)/2;if(G.areaAt(s,m,protrusion)<area)lo=m;else hi=m}
    }
    (fixed?solved:guesses).set(key,hi);
    return hi;
  }
  // The points looked at around a place, every half millimetre, with the shape of its slit there.
  const around=new Map();
  function points(at,width){
    const key=1000*at+width;let list=around.get(key);
    if(!list){list=[];for(let s=at-width;s<=at+width+1e-9;s+=.5)list.push({...G.station(s),slit:G.gauss(s,at,width)});around.set(key,list)}
    return list;
  }
  // How much a slit must narrow the tract, whatever shape the tongue has at that moment.
  // `on` runs from 0 to 1 at the slit's opening, and on to 2 at light contact.
  function slit(p,{at,width},area,on){
    let open=Infinity,where=at,light=Infinity;
    for(const o of points(at,width)){
      if(o.s<20)continue;
      const raw=G.rawAt(p,o),need=(raw-gapFor(o.s,area,p.extension*G.dx))/o.slit;
      if(need<open){open=need;where=o.s}
      light=Math.min(light,(raw-LIGHT)/o.slit);
    }
    open=Math.max(0,open);
    const more=on>1?(on-1)*Math.max(0,Math.max(0,light)-open):0;
    return {at,width,by:Math.min(1,on)*open+more,where,on:Math.min(1,on)};
  }
  // How far the tongue must move at a place to bring its narrowest point to a given gap.
  function reachTo(p,{at,width},gap){
    let by=Infinity;
    for(const o of points(at,width))by=Math.min(by,(G.rawAt(p,o)-gap)/o.slit);
    return Math.max(0,by);
  }
  // Jaw raising is measured at the lower lip, so its lever is the distance to there.
  const lip=G.measure(G.neutral).rows.find(r=>r.wall>=165), lever=lip.lx-G.hinge.x;
  const angle=raise=>-Math.asin(raise/lever)*180/Math.PI;
  // GL-04 rests with a 9 mm lip gap. Scores assume 10 mm. GL-02 and GL-03
  // start 6 mm apart and aim for 6 mm of closure.
  const labs={'GL-02/0.1':'GL-02','GL-02/0.2':'GL-02','GL-03/1':'GL-03','GL-03/2':'GL-03'};
  function posture(q,gap=GAP){
    const n=G.neutral,p={...n,jaw:angle(q.JAW??0),lip:9-gap+(q.UL??0)+(q.LL??0)+(q.RND??0),
      upper:q.UL??0,tip:(q.TT??0)+(q.VT??0),up:q.TB??0,forward:q.TBX??0,root:q.ROOT??0,body:q.BODY??0,
      place:n.place+(q.PLACE??0),front:q.FRONT??0,blade:n.blade+(q.BLADE??0),extension:q.EXT??0};
    for(const f of fricatives){
      const on=Math.min(2,q[f.part]??0),side=Math.min(1,q[f.side]??0)*(f.voiced?VOICED:SLIT);
      if(side>.05)p.side=Math.max(p.side??0,side);
      if(on>.001)p.slits=[...(p.slits??[]),{...slit(p,places[f.place],f.voiced?VOICED:SLIT,on),teeth:!!places[f.place].teeth,exact:!!places[f.place].exact}];
    }
    // Soft stops aim just past contact. Here the strength is the share of the way there, so a short one leaves a gap.
    for(const [id,place] of Object.entries(SOFT_PARTS)){
      const on=q[id]??0,{at,width}=places[place];
      if(on>.001)p.slits=[...(p.slits??[]),{...slit(p,{at,width},0,0),by:on*reachTo(p,places[place],-SOFT),on:0}];
    }
    for(const c of Object.values(clicks)){
      const on=q[c.part]??0;
      if(on>.001)p.slits=[...(p.slits??[]),{...slit(p,c,0,0),by:on*reachTo(p,c,LIGHT),on:0}];
    }
    // Channels beside the tongue in /l/, as wide as in the consonant chart.
    // They shut below a small strength, so that a stop can follow, as in *caldo*.
    if(q[BESIDE]>.15)p.side=Math.max(p.side??0,CHANNEL*Math.min(1,(q[BESIDE]-.15)/.85));
    // The same channels farther back, for [ɭ].
    if(q[BEHIND]>.15){p.side=Math.max(p.side??0,CHANNEL*Math.min(1,(q[BEHIND]-.15)/.85));p.sideAt=places.retroflex.at}
    return p;
  }
  // Target of each posture part, in the units of its articulator, and back again.
  const toPart=(k,x)=>k==='jaw'?-lever*Math.sin(x*Math.PI/180):k==='lip'?x+GAP-9:x-G.neutral[k];
  const fromPart=(k,x)=>k==='jaw'?angle(x):k==='lip'?x-GAP+9:x+G.neutral[k];
  // Add what postures and the nose need. The added lip and tip parts are stiff, so other gestures barely use them.
  function extend(score){
    const s=structuredClone(score),has=(list,id)=>list.some(x=>x.id===id);
    for(const [id,cost,omega] of [...Object.values(parts).filter(a=>a!=='JAW').map(a=>[a,a==='RND'||a==='VT'?1000:1,25]),['VEL',1,50],['TBX',1,18],['GLO',1,30],['TT',1,24],['TB',1,18]])
      if(!has(s.articulators,id))s.articulators.push({id,cost,omega});
    for(const [id,map] of [['TTE',{TT:1,JAW:1}],['TBH',{TB:1,JAW:1}],['TBF',{TBX:1}],['NAS',{VEL:1}],['GLW',{GLO:1}],...Object.entries(parts).map(([k,a])=>[taskOf(k),{[a]:1}])])
      if(!has(s.tasks,id))s.tasks.push({id,map});
    for(const [task,part] of [['LC','RND'],['TTE','VT']]){const t=s.tasks.find(t=>t.id===task);if(t)t.map[part]??=1}
    return E.normalize(s);
  }
  // A vowel without stress stops short of its posture, part of the way to the central vowel. See docs/text.md.
  const REDUCE=.23;
  const reduce=(p,center,by=REDUCE)=>Object.fromEntries(Object.keys(p).map(k=>[k,k in center?Math.round(p[k]+by*(center[k]-p[k])):p[k]]));
  // How far the lips must narrow with the jaw at `jaw`, to leave the opening that posture `p` has with its own. As in the consonant chart,
  // a raised jaw would otherwise close the lips of a rounded vowel.
  const keepLips=(p,jaw=0)=>{const gap=(lip,j)=>G.measure({...p,jaw:j,lip}).minima[3].raw,want=gap(p.lip,p.jaw);let a=-20,b=20;
    for(let i=0;i<30;i++){const x=(a+b)/2;if(gap(x,jaw)>want)a=x;else b=x}return (a+b)/2};
  // Gestures that hold a posture from `on` to `off`. Speed and edges follow the vowels of *pie*.
  const pose=(n,p,on,off,omega=25)=>Object.keys(parts).map(k=>({id:'pose'+n+'_'+k,task:taskOf(k),target:toPart(k,p[k]),
    omega,zeta:1,weight:1,on,off,ramp:Math.min(20,(off-on)/2)}));
  // Gestures of a fricative. A pull becomes a blending weight against the vowel: 0.8 is 4 to 1.
  const part=(id,name,task,target,on,off,weight=1,omega=50)=>({id:id+'_'+name,task,target,omega,zeta:1,weight,on,off,ramp:10});
  const pulls=(id,f,on,off)=>Object.entries(places[f.place].pull).map(([k,[to,pull]])=>part(id,k,taskOf(k),toPart(k,to),on,off,pull<1?pull/(1-pull):1000));
  const fricative=(id,symbol,on,off)=>{
    const f=fricatives.find(f=>f.symbol===symbol);
    return [part(id,'slit',f.part,f.side?2:1,on,off),...(f.side?[part(id,'side',f.side,1,on,off)]:[]),...pulls(id,f,on,off)];
  };
  // An affricate starting at `on`: contact, then a quick opening to the slit, or to the sides of the tongue.
  function affricate(id,symbol,on){
    const c=affricates.find(c=>c.symbol===symbol),f=fricatives.find(f=>f.symbol===c.like),mid=on+SHUT,off=on+c.length;
    return [...(f.side?[part(id,'close',f.part,2,on,off),part(id,'side',f.side,1,mid,off,1,100)]:
      [part(id,'close',f.part,2,on,mid),part(id,'slit',f.part,1,mid,off,1,100)]),...pulls(id,f,on,off)];
  }
  // Consonants for whole words. Stops close with the slit part of their place, so contact does not depend on the vowels
  // around them. Gliding sounds take the whole postures of the consonant chart (docs/consonants.md).
  const ROUND='ʷ', ROUND_PAST=40;
  const CHANNEL=30, HOLD=1000, SWIFT=80, BEAT=36;
  // Spanish /b d ɡ/ aim 0.5 mm past contact (Parrell 2011). Held long, they close. Between vowels they are too short to.
  const SHARE=.25, BACK={root:-6,body:10,place:74,front:10};
  // Russian. A soft consonant is its plain partner with the body of the tongue raised toward the palate, as for [j]. That movement starts
  // about 20 ms after the closure does, however long the closure is (Oh et al. 2024, four speakers, Figure 8 by eye), and runs on past the release (ours).
  // A hard one is its plain partner with the back of the tongue raised (ours, after the descriptions). See docs/text.md.
  const SOFT_SIGN='ʲ', RISE={root:1,body:15,place:126,front:0}, LATE=20, ON_PAST=25, HARD={root:0,body:13,place:88,front:3};
  const HISSES={tʲ:['t͡s',45],dʲ:['d͡z',25]}; // The release of soft t and d hisses (Yanushevskaya & Bunčić 2015). The lengths are ours, in ms.
  const CURL=.95, NEAR=.6, SOFT=.5, SOFT_PARTS={S2_dental:'dental',S2_velar:'velar'}, soft={'β̞':'b','ð̞':'d','ɣ̞':'ɡ'}, FIRM=Object.fromEntries(['alveolar','velar'].map(k=>{
    const open=gapFor(places[k].at,VOICED,0);return [k,1+(open+SOFT)/(open-LIGHT)]})); // The same target for the parts of a full stop.
  const stops={t:'alveolar',d:'alveolar',n:'alveolar',k:'velar','ɡ':'velar','ŋ':'velar','ɲ':'palatal',c:'palatal','ɟ':'palatal','ɴ':'uvular',q:'uvular','ɢ':'uvular',
    't̪':'dental','d̪':'dental','ʈ':'retroflex','ɖ':'retroflex','ɳ':'retroflex','n̪':'dental'}; // Hindi, and the dental nasal of Mapudungun. Places as in the consonant chart.
  const twofold={'k͡p':'k','ɡ͡b':'ɡ','ŋ͡m':'ŋ'}, AHEAD=20, FORWARD='\u031f', AHEAD_OF={place:110,front:0}; // The 20 ms is ours.
  const glides={
    'ɹ':{jaw:0,root:-10,body:10,place:72,front:0,tip:14,blade:136,lip:4,extension:3},
    'j':{jaw:0,root:1,body:15,place:126,front:0,tip:0,blade:137,lip:0,extension:0},
    // As with other tongue tip sounds, the jaw of /l ʎ/ stays with the vowel, because it carries the lips.
    'l':{root:7,body:16,place:97,front:5,extension:0},
    'w':{jaw:0,root:-10,body:16,place:92,front:0,tip:0,blade:136,lip:7,extension:2},
    // The tongue of /j/ with the lips of a close rounded vowel, and the tongue of /j/ in contact behind the teeth ridge.
    'ɥ':{jaw:0,root:1,body:15,place:126,front:0,tip:0,blade:137,lip:5,extension:3},
    'ʎ':{root:1,body:14,place:122,front:0,extension:0},
    // Russian hard and soft l. Both close at the teeth ridge (ours).
    'l̪':{root:7,body:16,place:97,front:5,extension:0}, // Mapudungun: [l] with the tip at the teeth.
    'ɫ':{root:-4,body:13,place:80,front:8,extension:0},
    'lʲ':{root:1,body:14,place:122,front:0,extension:0}
  };
  const extras=['p','b','m','t','d','n','k','ɡ','ŋ','ɲ','l','ɹ','j','w','ɾ','r',...Object.keys(soft),'c','ɟ','ʎ','ɥ','ɴ'];
  // The gestures that make one sound's constriction, from `on` for `long` ms. The nose and glottis are separate.
  // `gentle` gives b d ɡ the soft target. `joined` is for one that goes on from a closure, as after a nasal.
  function segment(id,symbol,on,long,{gentle=symbol in soft,joined=false,beat=BEAT,wait=0,hard=false}={}){
    symbol=soft[symbol]??symbol;
    if(symbol.endsWith(SOFT_SIGN)&&!(symbol in glides)){
      const plain=symbol.slice(0,-1);
      // Soft k ɡ x are made further forward, at the palate.
      if('kɡx'.includes(plain))return segment(id,{k:'c','ɡ':'ɟ',x:'ç'}[plain],on,long,{joined,wait});
      const moved=Object.keys(RISE).map(taskOf),[like,hiss]=HISSES[symbol]??[];
      let list;
      if(like){const c=affricates.find(c=>c.symbol===like),at=t=>on+(t<=SHUT?t/SHUT*(long-hiss):long-hiss+(t-SHUT)/(c.length-SHUT)*hiss);list=affricate(id,like,0).map(g=>({...g,on:at(g.on),off:at(g.off)}))}
      else list=segment(id,plain==='r'?'ɾ':plain,on,long,{joined,beat,wait});
      const from=on+Math.min(LATE,long/2);
      return [...list.filter(g=>!moved.includes(g.task)),...Object.entries(RISE).map(([k,x])=>part(id,k,taskOf(k),toPart(k,x),from,on+long+ON_PAST,HOLD,40))];
    }
    if(hard){
      const moved=Object.keys(HARD).map(taskOf);
      return [...segment(id,symbol,on,long,{joined,beat,wait}).filter(g=>!moved.includes(g.task)),...Object.entries(HARD).map(([k,x])=>part(id,k,taskOf(k),toPart(k,x),on,on+long,SHARE,40))];
    }
    // A rounded consonant is its plain partner with the jaw and lips of [w], held past the release (ours).
    // In [ʔʷ] only the lips move.
    if(symbol.endsWith(ROUND))return [...(symbol==='ʔʷ'?[]:segment(id,symbol.slice(0,-1),on,long,{joined,beat,wait})).filter(g=>g.task!==taskOf('jaw')),...['jaw','lip','extension'].map(k=>part(id,k,taskOf(k),toPart(k,glides.w[k]),on,on+long+ROUND_PAST,HOLD,40))];
    // An emphatic consonant is its plain partner with the root of the tongue drawn back, as in the Arabic vowels beside it.
    if(symbol.endsWith('ˤ')){
      const moved=Object.keys(BACK).map(taskOf);
      return [...segment(id,symbol[0],on,long,{joined,beat,wait}).filter(g=>!moved.includes(g.task)),...Object.entries(BACK).map(([k,x])=>part(id,k,taskOf(k),toPart(k,x),on,on+long,SHARE,40))];
    }
    // An ejective is its plain partner in the mouth. An affricate keeps its hiss short. The larynx is separate, as in `eject`.
    if(symbol.endsWith(EJECT)){
      const plain=symbol.slice(0,-1),c=affricates.find(c=>c.symbol===plain);
      if(!c)return segment(id,plain,on,long,{wait});
      const mid=long-Math.min(55,.35*(long-wait)),at=t=>on+(t<=0?0:t<=SHUT?t/SHUT*mid:mid+(t-SHUT)/(c.length-SHUT)*(long-mid));
      return affricate(id,plain,0).map(g=>({...g,on:at(g.on),off:at(g.off)}));
    }
    // Vietnamese k and ŋ after i e ɛ: still velar, but further forward than elsewhere (Kirby 2011). How far is ours, halfway to [c].
    if(symbol.endsWith(FORWARD)){
      const moved=Object.keys(AHEAD_OF).map(taskOf);
      return [...segment(id,symbol[0],on,long,{joined,beat,wait}).filter(g=>!moved.includes(g.task)),...Object.entries(AHEAD_OF).map(([k,x])=>part(id,k,taskOf(k),toPart(k,x),on,on+long,HOLD,40))];
    }
    if(symbol in implosives)return segment(id,implosives[symbol],on,long,{wait});
    // A click closes the back of the tongue, then the front. The tongue between them sinks, the front opens, and then the back.
    if(symbol in clicks){
      const c=clicks[symbol],end=on+long-BEFORE,shut=Math.max(on+FORM,end-c.shut),hold=(k,x,a,b,name=k)=>part(id,name,taskOf(k),toPart(k,x),a,b,HOLD,50);
      return [part(id,'back','S0_velar',2,on,on+long),part(id,'close',c.part,1.2,shut-FORM,c.sides?on+long:end,1,100),
        ...(c.sides?[part(id,'side',BESIDE,1,end,on+long,1,c.speed)]:[part(id,'open',c.part,0,end,on+long+20,1,c.speed)]),
        ...Object.entries({...TONGUE,blade:c.at}).filter(([k])=>k!=='front').map(([k,x])=>hold(k,x,on,on+long)),
        hold('front',TONGUE.front,on,shut+15),hold('front',SINK,shut+15,on+long,'sink')];
    }
    const off=on+long,f=fricatives.find(f=>f.symbol===symbol),c=affricates.find(c=>c.symbol===symbol);
    if('pbm'.includes(symbol))return [part(id,'close','LC',gentle?GAP+SOFT:13,on,off)];
    // Two closures at once, of the tongue at the soft palate and of the lips. The tongue closes and opens a little before the lips.
    if(symbol in twofold)return [...segment(id,twofold[symbol],on,long-AHEAD),part(id,'lips','LC',13,on+AHEAD,off)];
    if(symbol in stops){
      const place=stops[symbol],voiced=!/^(t̪?|k|c|q|ʈ)$/.test(symbol);
      // After l, the tip stays where it is and the sides close.
      if(gentle&&joined==='l')return [part(id,'close','S1_lateral',FIRM.alveolar,on,off),part(id,'side',BESIDE,0,on,off,1,100),...pulls(id,{place},on,off)];
      if(gentle&&joined)return [part(id,'close','S1_'+place,FIRM[place],on,off),...pulls(id,{place},on,off)];
      if(gentle){const at=symbol==='d'?'dental':'velar';return [part(id,'close','S2_'+at,1,on,off),...pulls(id,{place:at},on,off)]}
      return [part(id,'close','S'+(+voiced)+'_'+place,2,on,off),...pulls(id,{place},on,off)];
    }
    if(symbol in glides)return [...Object.entries(glides[symbol]).map(([k,x])=>part(id,k,taskOf(k),toPart(k,x),on,off,HOLD,40)),
      ...(/^[lɫʎ]/.test(symbol)?[part(id,'close',symbol==='ʎ'?'S1_postalveolar':symbol==='l̪'?'S1_dental':'S1_lateral',2,on,off),part(id,'side',BESIDE,1,on,off,1,100)]:[])];
    // A flap is a tap made where [ʈ] is, with the tip curled back.
    if(symbol==='ɽ')return [part(id,'close','S1_retroflex',2.4,on,off,1,SWIFT),...pulls(id,{place:'retroflex'},on,off)];
    // [ɭ] closes where [ʈ] does, with the sides open, and its jaw stays with the vowel. In [ɻ] the tip only nears that place (how near is ours).
    if(symbol==='ɭ')return [part(id,'close','S1_retroflex',2,on,off),part(id,'side',BEHIND,1,on,off,1,100),...pulls(id,{place:'retroflex'},on,off).filter(g=>g.task!==taskOf('jaw'))];
    if(symbol==='ɻ')return [part(id,'close','S1_retroflex',CURL,on,off,1,40),...pulls(id,{place:'retroflex'},on,off).filter(g=>g.task!==taskOf('jaw'))];
    if(symbol==='ɾ')return [part(id,'close','S1_lateral',2.4,on,off,1,SWIFT)];
    // A trill is a run of light contacts. As in the chart, the beat is imposed and not caused by air.
    if(symbol==='r'){
      const n=Math.max(2,Math.round(long/beat));
      return [...Array.from({length:2*n},(_,i)=>({...part(id,(i%2?'open':'close')+(1+(i>>1)),'S1_lateral',i%2?-.6:3,on+i*long/(2*n),on+(i+1)*long/(2*n),1,150),ramp:2})),...pulls(id,{place:'alveolar'},on,off)];
    }
    if(f)return fricative(id,symbol,on,off);
    // The lip nears the teeth as for /v/, but stops short of the narrow gap that makes noise (ours).
    if(symbol==='ʋ')return fricative(id,'v',on,off).map(g=>g.task==='S1_labiodental'?{...g,target:NEAR}:g);
    if(!c)throw RangeError('No gestures yet for /'+symbol+'/');
    // An affricate, squeezed to fit. Both halves shorten alike.
    // `wait` holds the closure longer first, as in a long consonant.
    const at=t=>on+(t>0?wait:0)+t*(long-wait)/c.length;
    return affricate(id,symbol,0).map(g=>({...g,on:at(g.on),off:at(g.off)}));
  }
  // The larynx of an ejective: shut from the closure until `after` ms past its end, and raised meanwhile.
  const EJECT='\u02bc', AFTER=70, eject=(id,on,long,after=AFTER)=>[part(id,'','GLW',-2,on,on+long+after),part(id,'larynx','LARYNX',LARYNX.raise,on+40,on+long+after,1,LARYNX.omega)]
    .map((g,i)=>i?{...g,id:id+'_larynx'}:{...g,id});
  // The larynx of an implosive: pressed folds, and a drop that starts late, as in the consonant chart.
  const implode=(id,on,long)=>[{...part(id,'','GLW',PRESSED,on,on+long),id},{...part(id,'larynx','LARYNX',DROP,on+20,on+long+20,1,25)}];
  // Every sound a score can hold. Saved files name a sound by its place in this list, so new ones go at the end.
  const sounds=[...fricatives.slice(0,20).map(f=>f.symbol),'h','ɦ',...fricatives.slice(20,22).map(f=>f.symbol),...affricates.slice(0,12).map(c=>c.symbol),...extras,...fricatives.slice(22).map(f=>f.symbol),...affricates.slice(12).map(c=>c.symbol),'ʔ','ʋ','q','tˤ','dˤ','sˤ','ðˤ','lˤ','pʼ','tʼ','kʼ','qʼ','cʼ','t͡sʼ','t͡ʃʼ','t͡ɬʼ','k͡p','ɡ͡b','ɓ','ɗ','ʄ','ɠ','ǀ','ǃ','ǁ','ɫ',...[...'pbmfvtdnszrlkɡx'].map(s=>s+SOFT_SIGN),'t̪','d̪','ʈ','ɖ','ɳ','ɽ','zˤ','ʒˤ','ɾˤ','rˤ','kʷ','ɡʷ','qʷ','χʷ','ʁʷ','ŋ͡m','k̟','ŋ̟','ɭ','ɻ','ŋʷ','xʷ','ɣʷ','ʔʷ','n̪','l̪','ɢ','ɾʲ'];
  // Add pitch to a score that has none.
  function withPitch(score){
    const s=structuredClone(score);
    if(!s.articulators.some(a=>a.id==='F0'))s.articulators.push({...PITCH.articulator});
    if(!s.tasks.some(t=>t.id==='PITCH'))s.tasks.push(structuredClone(PITCH.task));
    return E.normalize(s);
  }
  function withLarynx(score){
    const s=structuredClone(score);
    if(!s.articulators.some(a=>a.id==='LAR'))s.articulators.push({...LARYNX.articulator});
    if(!s.tasks.some(t=>t.id==='LARYNX'))s.tasks.push(structuredClone(LARYNX.task));
    return E.normalize(s);
  }
  function withCreak(score){
    const s=structuredClone(score);
    if(!s.articulators.some(a=>a.id==='CRK'))s.articulators.push({...CREAK.articulator});
    if(!s.tasks.some(t=>t.id==='CREAK'))s.tasks.push(structuredClone(CREAK.task));
    return E.normalize(s);
  }
  // Pitch of each frame in semitones, or null when nothing moves it.
  function melody(run){
    const i=run.score.articulators.findIndex(a=>a.id==='F0');
    return i<0||!run.score.gestures.some(g=>g.task==='PITCH')?null:run.rows.map(r=>Math.max(-18,Math.min(18,r.q[i])));
  }
  // Articulators and tasks that a list of gestures needs beyond those already there.
  const needs=(gestures,tasks)=>[...new Set(gestures.map(g=>g.task))].filter(t=>/^S\d_/.test(t)&&!tasks.some(x=>x.id===t));
  // Only the parts in use are added to a score.
  function extendFor(score,symbol){
    const s=extend(score),like=affricates.find(c=>c.symbol===symbol)?.like??symbol;
    for(const id of own(fricatives.find(f=>f.symbol===like)))
      if(!s.articulators.some(a=>a.id===id)){s.articulators.push({id,cost:1,omega:50});s.tasks.push({id,map:{[id]:1}})}
    return E.normalize(s);
  }
  function extendWith(score,gestures){
    const s=extend(score);
    for(const id of needs(gestures,s.tasks)){s.articulators.push({id,cost:1,omega:50});s.tasks.push({id,map:{[id]:1}})}
    return E.normalize(s);
  }
  // Read a posture back from the gestures that hold it, in whole steps of the sliders.
  function readPose(gestures){
    return {...G.neutral,...Object.fromEntries(gestures.map(g=>{const k=poseOf(g.id)[2];return [k,Math.round(fromPart(k,g.target))]}))};
  }
  // Glottis and nose in the tract's units. An 8 mm spread gives the peak area of docs/airflow.md. 10 mm at the velum gives 100 mm2.
  const glottisArea=mm=>Math.max(0,S.BASE.modal+(S.BASE.peak-S.BASE.modal)*mm/8), noseArea=mm=>Math.max(0,10*mm);
  const VOLUME=9, BAR=.25; // As in the consonant chart.
  // Air pressure, voicing and noise for a run with one frame per ms.
  function breathe(run){
    const at=id=>{const i=run.score.articulators.findIndex(a=>a.id===id);return run.rows.map(r=>i<0?0:r.q[i])};
    const spread=at('GLO'),nose=at('VEL').map(noseArea),glottis=spread.map(glottisArea);
    const tight=S.narrow(run.frames),spans=S.closures(tight);
    // While the airway is shut and the glottis stays together, the space behind grows, as in /b/.
    const voiced=spans.filter(([a,b])=>Math.max(...spread.slice(a,b).map(Math.abs))<.8&&Math.max(...nose.slice(a,b))<5);
    const squeeze=run.rows.map((_,t)=>voiced.reduce((x,[a,b])=>x-VOLUME*1000*(S.ease(t+.5,a-40,b)-S.ease(t-.5,a-40,b)),0));
    // A larynx that moves changes the space above it, and tenses the walls as it rises.
    const raised=run.score.articulators.some(a=>a.id==='LAR')?at('LAR'):null,up=raised?.map(x=>Math.max(0,Math.min(1,x/LARYNX.raise)));
    raised?.forEach((x,t)=>{squeeze[t]+=500*LARYNX.ml*((raised[t+1]??x)-(raised[t-1]??x))});
    const walls=raised?{wall:up.map(u=>S.BASE.wall+(LARYNX.tense-S.BASE.wall)*u)}:undefined;
    const breath=run.score.articulators.some(a=>a.id==='LUNG')?at('LUNG').map(x=>Math.max(0,Math.min(1,x))):undefined;
    // Less than 2% is none, so that the voice is its own again soon after a gesture.
    const creak=run.score.gestures.some(g=>g.task==='CREAK')?at('CRK').map(x=>Math.abs(x)<.02?0:Math.max(-1,Math.min(1,x))):undefined;
    const out=S.run(tight,glottis,nose,voiced.length||raised?squeeze:undefined,walls,breath);
    if(voiced.length)out.flow.walls=run.rows.map((_,t)=>BAR*voiced.reduce((x,[a,b])=>x+S.ease(t,a-10,a)-S.ease(t,b-5,b),0));
    // The jet of a sibilant strikes the teeth.
    const jets=run.postures.map((p,t)=>{const c=p.slits?.filter(c=>c.teeth&&c.on>.5).sort((a,b)=>b.on-a.on)[0];return c?S.teeth(run.frames[t].rows,c.exact):0});
    if(jets.some(i=>i>0))out.flow.teeth=jets.map(i=>Math.max(0,i));
    if(creak)out.flow.creak=creak;
    const popped=rushes(run,out.flow);
    // What the other voice needs to do the same with its own air (gl04/voice.js).
    const drive={glottis,...(voiced.length||raised?{squeeze}:{}),...(walls?{wall:walls.wall}:{}),...(breath?{effort:breath}:{}),...(creak?{creak}:{})};
    return {...out,spans,drive,...(popped.length&&{clicks:popped})};
  }
  // Clicks. The air between the two closures thins as the tongue sinks. When the front opens, air rushes in.
  // The loudness of the burst is that of the consonant chart.
  const THIN=-120, RUSH=.012, POP=.012;
  function rushes(run,flow){
    const names=run.score.articulators.map(a=>a.id),out=[];
    for(const [symbol,c] of Object.entries(clicks)){
      const k=names.indexOf(c.part),tongue=names.indexOf('FRONT');if(k<0)continue;
      let high=Infinity,drop=0,at=0,shut=false;
      run.frames.forEach((f,t)=>{
        const rows=f.rows,front=rows.findIndex(r=>Math.abs(r.wall-c.at)<=9&&r.area<=0),back=rows.findLastIndex(r=>r.wall>=72&&r.wall<=c.at-14&&r.area<=0),q=run.rows[t].q;
        if(q[k]>.5&&front>back+1&&back>=0){
          if(!shut){shut=true;high=Infinity}
          high=Math.min(high,q[tongue]);drop=THIN*Math.min(1,(q[tongue]-high)/SINK);at=front;
        }else if(shut&&front<0){
          shut=false;out.push({symbol,ms:t,at,drop});
          (flow.pops??=[]).push({ms:t,at,level:c.pop*POP*Math.sqrt(-drop),width:c.wide});
          for(let i=t;i<Math.min(flow.hiss.length,t+4*c.burst);i++){
            const level=RUSH*Math.sqrt(-drop)*Math.exp(-(i-t)/(c.burst/3))*Math.min(1,(i-t+1)/3);
            if(level>flow.hiss[i]){flow.hiss[i]=level;flow.at[i]=at}
          }
        }
      });
    }
    return out;
  }
  // Accepts a coupling graph, a score, or a saved GL-02 or GL-03 run.
  // Lip contact is added to a planned graph, as in docs/airflow.md.
  function toScore(data){
    const lab=labs[data?.model];
    if(lab)return E.normalize(E.convert[lab](data.parameters));
    if(data?.schema!==P.SCHEMA)return E.normalize(data);
    const {score}=P.plan(data);
    if(score.tasks.some(t=>t.id==='LC')){
      score.model=E.CONTACT;score.contacts=[{id:'lips',task:'LC',at:GAP,omega:150}];
    }
    return E.normalize(score);
  }
  // `every` thins the tract to one frame per so many ms, for a quick look while editing.
  // `longest` raises the limit for phrases, which the score editor does not open.
  function run(data,{every=1,longest=MAX_MS}={}){
    const score=toScore(data), gap=labs[data.model]?LAB_GAP:GAP, names=score.articulators.map(a=>a.id);
    const odd=names.filter(n=>!known.includes(n)&&!noisy.has(n));
    if(odd.length)throw RangeError('No place in the tract for '+odd.join(', '));
    if(score.duration_ms>longest)throw RangeError('Scores can last up to '+longest/1000+' s');
    const out=E.run(score);
    const postures=out.rows.filter((r,i)=>i%every===0).map(r=>{
      if(r.q.some((x,i)=>Math.abs(x)>(names[i]==='PLACE'?60:LIMIT)))throw RangeError('Movement beyond '+LIMIT+' mm');
      return posture(Object.fromEntries(names.map((n,i)=>[n,r.q[i]])),gap);
    });
    // The waveguide keeps one section count, so use the average midline length.
    const middles=postures.map(p=>G.midline(p)),lengths=middles.map(m=>m.length);
    const sections=Math.round(lengths.reduce((a,b)=>a+b)/lengths.length/G.dx);
    const frames=postures.map((p,i)=>{
      const f=G.measure(p,sections,middles[i]);
      // A slit can fall between two sections. Give the nearest one the slit's own opening.
      for(const c of p.slits??[])if(c.on>.3){
        const q=G.line(p,c.where),r=f.rows.reduce((a,b)=>Math.abs(a.wall-c.where)<=Math.abs(b.wall-c.where)?a:b);
        if(q.raw>0&&q.area<r.area){Object.assign(r,q);f.areas[r.i]=q.area}
      }
      // Air passes beside the tongue, even where its tip touches.
      if(p.side)for(const r of f.rows)if(Math.abs(r.wall-(p.sideAt??places.lateral.at))<=SIDES&&r.area<p.side){r.area=p.side;f.areas[r.i]=p.side}
      return f;
    });
    return {...out,every,postures,frames,sections,gap,rest:posture({},gap),
      stretch:Math.max(...lengths.map(l=>Math.abs(l-sections*G.dx)))};
  }
  // Find the target that takes a region 3 mm past contact at time t, whatever the vowel around it.
  function reach(score,g,region,t){
    // Only the moments up to t matter, and only one shape.
    const names=score.articulators.map(a=>a.id),raw=x=>{
      g.target=x;
      const {q}=E.run({...score,duration_ms:Math.max(1,t)}).rows.at(-1);
      return G.measure(posture(Object.fromEntries(names.map((n,i)=>[n,q[i]])))).minima[region].raw;
    };
    let lo=-15,hi=40;
    for(let i=0;i<8;i++){const m=(lo+hi)/2;if(raw(m)>-3)lo=m;else hi=m}
    g.target=Math.round(10*lo)/10;
  }
  const isLab=data=>!!labs[data?.model];
  return {MODEL,OLD,GAP,PITCH,withPitch,LARYNX,withLarynx,CREAK,withCreak,eject,implode,implosives,clicks,CLICK,melody,isLab,lever,angle,posture,toScore,run,parts,toPart,taskOf,poseOf,extend,extendFor,pose,keepLips,fricative,fricatives,affricate,affricates,extras,soft,twofold,stops,glides,sounds,segment,extendWith,reduce,REDUCE,readPose,breathe,reach};
})();
if(typeof module!=='undefined')module.exports=TractLink;

'use strict';
// Model LINK/4. Turns engine articulators into GL-04 postures, one per ms.
// Mapping, choices and limits: docs/tract-link.md
const TractLink=(()=>{
  const node=typeof module!=='undefined';
  const G=node?require('./geometry.js'):Geometry;
  const E=node?require('../engine/dynamics.js'):DanceEngine;
  const P=node?require('../engine/planner.js'):DancePlanner;
  const S=node?require('../audio/flow.js'):DanceFlow;
  // LINK/2 added postures, the nose and airflow. LINK/3 added fricatives. LINK/4 adds affricates and
  // lateral fricatives. Older files still open.
  const MODEL='LINK/4', OLD=['LINK/1','LINK/2','LINK/3'], GAP=10, LAB_GAP=6, LIMIT=40, MAX_MS=3000;
  const known=['UL','LL','JAW','TB','TBX','TT','GLO','VEL','RND','VT','BODY','PLACE','FRONT','ROOT','BLADE','EXT'];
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
    lateral:{at:145,width:4,pull:crown}
  };
  const fricatives=Object.entries({bilabial:'ɸβ',labiodental:'fv',dental:'θð',alveolar:'sz',postalveolar:'ʃʒ',retroflex:'ʂʐ',palatal:'çʝ',velar:'xɣ',uvular:'χʁ',pharyngeal:'ħʕ'})
    .flatMap(([place,pair])=>[...pair].map((symbol,i)=>({symbol,place,voiced:!!i,part:'S'+i+'_'+place})));
  // In a lateral fricative the tongue tip stays in contact, and a second part opens the sides of the tongue.
  for(const [i,symbol] of [...'ɬɮ'].entries())fricatives.push({symbol,place:'lateral',voiced:!!i,part:'S'+i+'_lateral',side:'S'+i+'_side'});
  const own=f=>[f.part,...(f.side?[f.side]:[])], noisy=new Set(fricatives.flatMap(own));
  // An affricate closes at the place of its fricative, then opens into it. Times are those of the consonant chart.
  const SHUT=111, HISS=120, LIGHT=-1.5, SIDES=14;
  const affricates=Object.entries({'t͡s':'s','d͡z':'z','t͡ʃ':'ʃ','d͡ʒ':'ʒ','ʈ͡ʂ':'ʂ','ɖ͡ʐ':'ʐ','t͡ɬ':'ɬ','d͡ɮ':'ɮ','t͡sʰ':'s','t͡ʃʰ':'ʃ','ʈ͡ʂʰ':'ʂ','t͡ɬʰ':'ɬ'})
    .map(([symbol,like])=>{const f=fricatives.find(f=>f.symbol===like);return {symbol,like,voiced:f.voiced,length:SHUT+HISS,
      glottis:f.voiced?null:[55,symbol.endsWith('ʰ')?236:176]}}); // Start and length of the glottal opening, in ms.
  // Smallest gap that leaves an area open at s. The area rises with the gap.
  function gapFor(s,area,protrusion){
    let lo=0,hi=30;
    for(let i=0;i<30;i++){const m=(lo+hi)/2;if(G.areaAt(s,m,protrusion)<area)lo=m;else hi=m}
    return hi;
  }
  // How much a slit must narrow the tract, whatever shape the tongue has at that moment.
  // `on` runs from 0 to 1 at the slit's opening, and on to 2 at light contact.
  function slit(p,{at,width},area,on){
    const depth=gap=>{
      let by=Infinity,where=at;
      for(let s=at-width;s<=at+width+1e-9;s+=.5){
        if(s<20)continue;
        const need=(G.line(p,s).raw-gap(s))/G.gauss(s,at,width);
        if(need<by){by=need;where=s}
      }
      return [Math.max(0,by),where];
    };
    const [open,where]=depth(s=>gapFor(s,area,p.extension*G.dx)),more=on>1?(on-1)*Math.max(0,depth(()=>LIGHT)[0]-open):0;
    return {at,width,by:Math.min(1,on)*open+more,where,on:Math.min(1,on)};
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
  // Only the parts in use are added to a score.
  function extendFor(score,symbol){
    const s=extend(score),like=affricates.find(c=>c.symbol===symbol)?.like??symbol;
    for(const id of own(fricatives.find(f=>f.symbol===like)))
      if(!s.articulators.some(a=>a.id===id)){s.articulators.push({id,cost:1,omega:50});s.tasks.push({id,map:{[id]:1}})}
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
    const out=S.run(tight,glottis,nose,voiced.length?squeeze:undefined);
    if(voiced.length)out.flow.walls=run.rows.map((_,t)=>BAR*voiced.reduce((x,[a,b])=>x+S.ease(t,a-10,a)-S.ease(t,b-5,b),0));
    // The jet of a sibilant strikes the teeth.
    const jets=run.postures.map((p,t)=>{const c=p.slits?.filter(c=>c.teeth&&c.on>.5).sort((a,b)=>b.on-a.on)[0];return c?S.teeth(run.frames[t].rows,c.exact):0});
    if(jets.some(i=>i>0))out.flow.teeth=jets.map(i=>Math.max(0,i));
    return {...out,spans};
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
  function run(data,{every=1}={}){
    const score=toScore(data), gap=labs[data.model]?LAB_GAP:GAP, names=score.articulators.map(a=>a.id);
    const odd=names.filter(n=>!known.includes(n)&&!noisy.has(n));
    if(odd.length)throw RangeError('No place in the tract for '+odd.join(', '));
    if(score.duration_ms>MAX_MS)throw RangeError('Scores can last up to '+MAX_MS/1000+' s');
    const out=E.run(score);
    const postures=out.rows.filter((r,i)=>i%every===0).map(r=>{
      if(r.q.some((x,i)=>Math.abs(x)>(names[i]==='PLACE'?60:LIMIT)))throw RangeError('Movement beyond '+LIMIT+' mm');
      return posture(Object.fromEntries(names.map((n,i)=>[n,r.q[i]])),gap);
    });
    // The waveguide keeps one section count, so use the average midline length.
    const lengths=postures.map(p=>G.measure(p).length);
    const sections=Math.round(lengths.reduce((a,b)=>a+b)/lengths.length/G.dx);
    const frames=postures.map(p=>{
      const f=G.measure(p,sections);
      // A slit can fall between two sections. Give the nearest one the slit's own opening.
      for(const c of p.slits??[])if(c.on>.3){
        const q=G.line(p,c.where),r=f.rows.reduce((a,b)=>Math.abs(a.wall-c.where)<=Math.abs(b.wall-c.where)?a:b);
        if(q.raw>0&&q.area<r.area){Object.assign(r,q);f.areas[r.i]=q.area}
      }
      // Air passes beside the tongue, even where its tip touches.
      if(p.side)for(const r of f.rows)if(Math.abs(r.wall-places.lateral.at)<=SIDES&&r.area<p.side){r.area=p.side;f.areas[r.i]=p.side}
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
  return {MODEL,OLD,GAP,isLab,lever,angle,posture,toScore,run,parts,toPart,taskOf,poseOf,extend,extendFor,pose,fricative,fricatives,affricate,affricates,readPose,breathe,reach};
})();
if(typeof module!=='undefined')module.exports=TractLink;

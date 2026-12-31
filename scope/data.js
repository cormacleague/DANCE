'use strict';
// Sagittal coordinates use anterior-positive X and superior-positive Y in mm.
// Frames are uniform in time. Scalar channels are deliberately separate from XY.
const MotionData=(()=>{
  const sensors={UL:'Upper lip',LL:'Lower lip',JAW:'Jaw',TT:'Tongue tip',TB:'Tongue body',TD:'Tongue dorsum',TR:'Tongue root'};
  const colors={UL:'var(--s-ul,#ee7855)',LL:'var(--s-ll,#dd5187)',JAW:'var(--s-jaw,#de9b24)',TT:'var(--s-tt,#00b8a7)',TB:'var(--s-tb,#268fc0)',TD:'var(--s-td,#8078ea)',TR:'var(--s-tr,#b965cb)'};
  function lips(z,jaw,tip){
    const upper=(z-jaw)/2;
    const points={UL:[102,90-upper],LL:[102,84+upper+jaw],JAW:[86,68+jaw]};
    if(tip!=null)points.TT=[74,84+tip];
    return points;
  }
  function surface(rows){
    const end=rows.at(-1);
    const points={UL:[end.x,-end.y],LL:[end.lx,-end.ly]};
    // Interpolate at a fixed wall location as midline sampling shifts.
    for(const [key,s] of [['TT',145],['TB',117],['TD',89],['TR',49]]){
      const i=rows.findIndex(r=>r.wall>=s);
      const a=rows[i-1],b=rows[i],u=(s-a.wall)/(b.wall-a.wall);
      points[key]=[a.lx+u*(b.lx-a.lx),-a.ly-u*(b.ly-a.ly)];
    }
    return points;
  }
  // Wall positions and protrusion let the 3D view find the width of each section.
  function contours(rows,protrusion=0){
    return {upper:rows.map(r=>[r.x,-r.y]),lower:rows.map(r=>[r.lx,-r.ly]),wall:rows.map(r=>r.wall??r.s),protrusion};
  }
  function timing(trial,ref,end){
    const series=m=>Array.from({length:end+1},(_,t)=>{
      const r=m.at(t);
      return {points:lips(r.z,r.jaw),tasks:{closure:r.z,jaw:r.jaw,aperture:6-r.z},command:{closure:6*r.a}};
    });
    return {frames:series(trial),reference:series(ref),compare:'Reference',name:'Phrase boundaries',
      note:'The lips start 6 mm apart. Motion is vertical. Horizontal positions and jaw origin are schematic.'};
  }
  function sharing(rows){
    function frame(r,free){
      const z=free?r.freeLip:r.lip,tip=free?r.freeTip:r.tip,jaw=free?r.freeJaw:r.jaw;
      return {points:lips(z,jaw,tip),tasks:{closure:z,jaw,tip,aperture:6-z},command:{closure:6*r.lipOn,tip:4*r.tipOn}};
    }
    return {frames:rows.map(r=>frame(r,false)),reference:rows.map(r=>frame(r,true)),compare:'Released',name:'Sharing the jaw',
      note:'Always-controlled trial. The released controller is the comparison. Vertical motions use a schematic 6 mm lip gap and fixed horizontal positions.'};
  }
  function tractFrame(g,shape,q){
      const points=surface(shape.rows),j=g.rotate(86,-68,q.jaw);
      points.JAW=[j.x,-j.y];
      return {points,outline:contours(shape.rows,(q.extension??0)*g.dx),tasks:{aperture:shape.rows.at(-1).gap,minimum:shape.tightest.gap}};
  }
  function movingWord(g,run){
    const baseline=tractFrame(g,run.rest,{jaw:0});
    return {frames:run.frames.map((shape,i)=>tractFrame(g,shape,run.postures[i])),
      reference:Array(run.frames.length).fill(baseline),compare:'Neutral',name:run.name,
      note:'Surface points follow the engine-driven tract at fixed wall stations. The jaw dot is a rotated guide. The reference starts with a '+run.gap+' mm lip gap.'};
  }
  function posture(g,tract,p){
    const a=tractFrame(g,tract,p),b=tractFrame(g,g.shape(g.neutral),g.neutral);
    return {frames:Array(901).fill(a),reference:Array(901).fill(b),compare:'Neutral',name:'Vocal tract shape',held:true,
      note:'Held for 900 ms. Dots sample surface stations and a rotated jaw guide. They are reconstructed landmarks, not tracked tissue.'};
  }
  function score(rows,baseline,g,shape,name){
    const base=g.fixedFrame(g.neutral).rows;
    const stations=[145,117,89,49].map(s=>base.reduce((a,b)=>Math.abs(a.s-s)<Math.abs(b.s-s)?a:b).i);
    function frame(r){
      const gap=shape(r).gap;
      const coords=i=>{
        const b=base[i];return [b.x+b.nx*gap[i],-b.y-b.ny*gap[i]];
      };
      const points={UL:[base.at(-1).x,-base.at(-1).y],LL:coords(base.length-1),TT:coords(stations[0]),TB:coords(stations[1]),TD:coords(stations[2]),TR:coords(stations[3])};
      return {points,gap,tasks:{lip:r.lip,tip:r.tip,body:r.body,aperture:gap.at(-1)},
        command:{lip:r.lipTarget,tip:r.tipTarget,body:r.bodyTarget}};
    }
    const {upper,wall,protrusion}=contours(base);
    return {frames:rows.map(frame),reference:baseline?.map(frame),compare:'Opened score',name,
      outline:f=>({upper,wall,protrusion,lower:base.map((b,i)=>[b.x+b.nx*f.gap[i],-b.y-b.ny*f.gap[i]])}),
      note:'Surface samples at fixed tract stations. The upper wall stays fixed. Lip narrowing moves the lower surface only. Score targets appear in Tasks.'};
  }
  function setting(run,people){
    const {p,rows}=run,series=m=>rows.map(r=>({values:{TT:r[m+'_tip_mm'],LL:r[m+'_lip_mm']}}));
    const other=p.account==='setting'?'hold':'setting',frames=series(p.account),means=people[p.speaker];
    // The rulers hold both measured means and every simulated position.
    const range=['TT','LL'].map((k,i)=>{const all=rows.flatMap(r=>['setting','hold','glide'].map(m=>r[m+(i?'_lip_mm':'_tip_mm')]));return [Math.min(means[i][0],means[i][2],...all),Math.max(means[i][0],means[i][2],...all)]});
    return {frames,reference:series(other),compare:other==='setting'?'Return to rest':'Hold the last sound',start:rows[0].time_ms,
      name:'Speaker '+p.speaker+' · '+(p.language==='en'?'English':'French'),scalar:true,means,range,
      note:'Rings mark the measured means of Wilson & Gick (2014). The movement between sounds is simulated. The two distances have different origins.'};
  }
  // Time stamps are often rounded on export. Take the step from the whole
  // recording, since a rounded first step would drift. Allow for the rounding.
  function timeAxis(cells){
    const times=cells.map(Number),n=times.length;
    const bad=times.findIndex((t,i)=>!cells[i]||!Number.isFinite(t)||Math.abs(t)>1e9);
    if(bad>=0)throw Error('Missing or invalid sample on line '+(bad+2));
    const dt=(times[n-1]-times[0])/(n-1);
    const steps=times.slice(1).map((t,i)=>t-times[i]);
    const typical=[...steps].sort((a,b)=>a-b)[steps.length>>1];
    const places=Math.max(...cells.map(c=>{
      const [,digits='',power='0']=/^[^.e]*(?:\.(\d*))?(?:e(.+))?$/i.exec(c)??[];
      return digits.length-power;
    }));
    // Cap the allowance, so whole-ms stamps cannot hide an uneven recording.
    const slack=1.01*Math.max(.001,typical*.001,Math.min(10**-places,.1,typical/4));
    let wrong=steps.findIndex(s=>Math.abs(s-typical)>2*slack)+1;
    if(!wrong)wrong=Math.max(0,times.findIndex((t,i)=>Math.abs(t-times[0]-i*dt)>slack));
    if(wrong)throw Error('Expected uniformly spaced time in ms with no gaps. Check line '+(wrong+2));
    if(dt<.1||dt>1000)throw Error('Expected 0.1 to 1000 ms between samples. Check that time is in ms.');
    return {start:times[0],dt};
  }
  function readCSV(text){
    if(text.length>5000000)throw Error('Use a recording under 5 MB.');
    const lines=text.replace(/^\uFEFF/,'').trim().split(/\r?\n/);
    if(lines.length<4||lines.length>30001)throw Error('Supply 3 to 30,000 samples.');
    const sep=lines[0].includes('\t')?'\t':',';
    const fields=lines.shift().split(sep).map(s=>s.trim());
    const keys=Object.keys(sensors).filter(k=>fields.includes(k+'_x')&&fields.includes(k+'_y'));
    if(!fields.includes('time_ms')||!keys.length||fields.length!==1+2*keys.length||new Set(fields).size!==fields.length)
      throw Error('Use time_ms and complete sensor pairs such as TT_x,TT_y. Remove unrelated columns.');
    const {start,dt}=timeAxis(lines.map(line=>(line.split(sep)[fields.indexOf('time_ms')]??'').trim()));
    const frames=lines.map((line,i)=>{
      const cells=line.split(sep);
      if(cells.length!==fields.length||cells.some(v=>!/^[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?$/i.test(v.trim())||!Number.isFinite(+v)))
        throw Error('Missing or invalid sample on line '+(i+2));
      const val=k=>+cells[fields.indexOf(k)];
      const points={};
      for(const k of keys){
        points[k]=[val(k+'_x'),val(k+'_y')];
        if(points[k].some(v=>Math.abs(v)>10000))throw Error('Check coordinate units (mm).');
      }
      const tasks={};
      if(points.UL&&points.LL)tasks.lipDistance=Math.hypot(points.UL[0]-points.LL[0],points.UL[1]-points.LL[1]);
      return {points,tasks};
    });
    return {name:'Imported recording',frames,start,dt,imported:true,note:'User-supplied coordinates in mm. No correction, smoothing, registration or sensor calibration is applied.'};
  }
  function trace(data,key,mode,frames=data.frames){
    const dt=(data.dt||1)/1000;
    if(mode==='task')return frames.map(f=>f.tasks[key]);
    const xy=frames.map(f=>data.scalar?[0,f.values[key]]:f.points[key]);
    if(mode==='x'||mode==='y')return xy.map(a=>a[mode==='x'?0:1]);
    return xy.map((_,i)=>{
      const a=xy[Math.max(i-1,0)],c=xy[Math.min(i+1,xy.length-1)];
      if(mode==='acc'){
        const j=Math.max(1,Math.min(i,xy.length-2));
        return Math.hypot(...[0,1].map(d=>(xy[j-1][d]-2*xy[j][d]+xy[j+1][d])/(dt*dt)));
      }
      return Math.hypot(c[0]-a[0],c[1]-a[1])/((i&&i<xy.length-1?2:1)*dt);
    });
  }
  // 1024-point Hann-windowed FFT, zero padded beyond the recording.
  function spectrum(pcm,center){
    const n=1024,re=new Float64Array(n),im=new Float64Array(n);
    for(let i=0,j=0;i<n;i++){
      re[j]=(pcm[center+i-n/2]||0)*(.5-.5*Math.cos(2*Math.PI*i/n));
      let bit=n>>1;while(j&bit){j^=bit;bit>>=1}j^=bit;
    }
    for(let size=2;size<=n;size*=2){
      for(let k=0;k<size/2;k++){
        const x=Math.cos(2*Math.PI*k/size),y=-Math.sin(2*Math.PI*k/size);
        for(let i=k;i<n;i+=size){
          const j=i+size/2,a=re[j]*x-im[j]*y,b=re[j]*y+im[j]*x;
          re[j]=re[i]-a;im[j]=im[i]-b;re[i]+=a;im[i]+=b;
        }
      }
    }
    return re.slice(0,512).map((v,i)=>20*Math.log10(Math.max(1e-10,Math.hypot(v,im[i])/256)));
  }
  return {sensors,colors,timing,sharing,posture,movingWord,score,setting,readCSV,trace,spectrum};
})();
if(typeof module!=='undefined')module.exports=MotionData;

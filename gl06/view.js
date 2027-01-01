'use strict';
const $=id=>document.getElementById(id);
const message=s=>$('status').textContent=s;
const stats=items=>items.map(([title,v])=>'<div><small>'+title+'</small><b>'+v+'</b></div>').join('');
function download(name,body,type='text/csv'){
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([body],{type}));
  a.download='dance-'+name; a.click(); setTimeout(()=>URL.revokeObjectURL(a.href),3000);
}
const plot=(points,color,dash='')=>'<polyline stroke="'+color+'" fill="none" stroke-width="'+(dash?1.4:2.6)+'" stroke-dasharray="'+dash+'" points="'+points.join(' ')+'"/>';
const rule=(y,label)=>'<path d="M0 '+y+'H700" stroke="var(--grid,#cedbd7)"/><text x="2" y="'+(y-4)+'" fill="var(--mute,#4f6562)" font-size="15">'+label+'</text>';
const View=(()=>{
  let score,rows,end,span,shape,url,animation,plays=0;
  const audio=new Audio();
  try{shape=Score.tract(MotionBridge)}catch{message('Geometry unavailable. You can still edit and export movements.')}
  function stop(){
    plays++;cancelAnimationFrame(animation); audio.pause();
    $('play').textContent='▶ Play'; $('slow').textContent='½× visual';
  }
  function seek(ms){
    const t=Math.max(0,Math.min(end,Math.round(ms))), r=rows[t];
    $('seek').value=t; Motion.follow(t);
    $('clock').textContent=t+' ms';
    $('needle').style.left=100*t/span+'%';
    $('cursor').setAttribute('transform','translate('+700*t/span+' 0)');
    $('legend').innerHTML=Object.entries(Score.tracks).map(([k,[name,,color]])=>
      '<span style="color:'+color+'">'+name+' '+r[k].toFixed(2)+'</span>').join('');
    if(!shape) return;
    const {gap}=shape(r);
    $('gap').textContent='Lip opening '+gap.at(-1).toFixed(2);
    $('tube').innerHTML=gap.map((d,i)=>'<rect x="'+(700*i/gap.length)+'" y="'+(55-2.6*d)+
      '" width="'+(700/gap.length-1)+'" height="'+Math.max(1,5.2*d)+'" fill="'+(d<.5?'var(--rose,#a64464)':'var(--accent,#27877f)')+'"/>').join('');
  }
  function draw(data,selected=-1,bind=null,fixedSpan=0,reference=null){
    stop(); forget();
    score=data; rows=Score.sample(score); end=rows.length-1;
    const baseline=reference?Score.sample(reference):null;
    span=fixedSpan||Math.max(600,Math.ceil(Math.max(end,(baseline?.length||1)-1)/100)*100);
    if($('difference')){
      const delta=baseline?Object.keys(Score.tracks).map(k=>{
        const n=Math.min(rows.length,baseline.length);
        let sum=0;
        for(let i=0;i<n;i++) sum+=(rows[i][k]-baseline[i][k])**2;
        return k+' '+Math.sqrt(sum/n).toFixed(2);
      }):[];
      $('difference').textContent=baseline?'Pale lines show the opened score. RMS change (mm) over the shared interval 0–'+
        (Math.min(rows.length,baseline.length)-1)+' ms · '+delta.join(' · '):'';
    }
    $('seek').max=end;
    $('timeline').replaceChildren();
    let traces=[rule(170,'0'),rule(90,'8'),rule(10,'16')];
    for(const [key,[name,,color]] of Object.entries(Score.tracks)){
      const lane=document.createElement('div'), levels=[];
      lane.className='lane'; lane.innerHTML='<span>'+name+'</span>';
      score.events.map((e,i)=>({...e,i})).filter(e=>e.track===key).sort((a,b)=>a.start-b.start).forEach(e=>{
        let level=levels.findIndex(t=>t<=e.start);
        if(level<0) level=levels.length;
        levels[level]=e.start+e.duration;
        const b=document.createElement(bind?'button':'div');
        b.className='block'+(selected===e.i?' selected':'');
        b.style.cssText='background:'+color+';top:'+(23+level*36)+'px;left:'+100*e.start/span+'%;width:'+100*e.duration/span+'%';
        b.title=name+' · '+e.start+' ms · '+e.duration+' ms · '+e.target+' mm';
        b.setAttribute('aria-label',b.title);
        b.innerHTML=(e.duration/span>.08?e.duration+' ms':'')+(bind?'<i></i>':'');
        if(bind) bind(b,e.i,span); else b.style.cursor='default';
        lane.append(b);
      });
      lane.style.height=26+Math.max(1,levels.length)*36+'px';
      $('timeline').append(lane);
      if(baseline) traces.push('<g opacity=".23">'+plot(baseline.map(r=>700*r.t/span+','+(170-r[key]*10).toFixed(3)),color)+'</g>');
      for(const k of [key+'Target',key]) traces.push(plot(rows.map(r=>700*r.t/span+','+(170-r[k]*10).toFixed(3)),color,k===key?'':'5 5'));
    }
    $('trace').innerHTML=traces.join('')+'<path id="cursor" d="M0 0V170" stroke="var(--ink,#173b3b)" stroke-width="2"/>';
    $('timeline').insertAdjacentHTML('beforeend','<div id="needle"></div>');
    $('ticks').innerHTML=Array.from({length:5},(_,i)=>'<span>'+span*i/4+' ms</span>').join('');
    $('stats').innerHTML=stats([['Across tracks',rows.filter(r=>r.active>1).length+' ms'],
      ['Same track',rows.filter(r=>r.conflicts).length+' ms'],['Run length',end+' ms']]);
    $('play').disabled=$('wav').disabled=!shape||typeof DanceAudio==='undefined';
    if(shape)Motion.set({...MotionData.score(rows,baseline,MotionBridge,shape,bind?'Score editor':'Generated score'),
      time:+$('seek').value,seek,stop,audio:samples});
    seek(+$('seek').value);
  }
  const voice=VoiceSwitch.wire($('play').parentElement,()=>{stop();forget();message('');if(shape)Motion.revoice()});
  function forget(){if(url){URL.revokeObjectURL(url);url=null}}
  // The samples, or a promise of them in a voice that takes its time.
  function samples(){
    return voice.now()!=='pt'?VoiceSwitch.sing(voice.now(),TractVoice.gaps(rows.map(r=>shape(r).gap),MotionBridge.walls,MotionBridge.areaAt,135))
      :DanceAudio.render(rows.map(r=>shape(r).areas),135);
  }
  function keep(pcm){forget();url=URL.createObjectURL(new Blob([DanceAudio.wav(pcm)],{type:'audio/wav'}));audio.src=url}
  function play(slow){
    const button=$(slow?'slow':'play');
    const pause=button.textContent!==(slow?'½× visual':'▶ Play');
    stop(); if(pause)return;
    const start=+$('seek').value>=end?0:+$('seek').value;
    const then=performance.now();
    button.textContent='Pause';
    if(!slow){
      try{
        if(!url){
          const made=samples();
          if(made instanceof Promise){
            const mine=plays,end=next=>x=>{if(plays===mine){stop();next(x)}};
            button.textContent='Making sound…';
            made.then(end(pcm=>{keep(pcm);play(false)}),end(()=>message('This sound could not be made.')));
            return;
          }
          keep(made);
        }
        audio.currentTime=start/1000;
        audio.play().catch(e=>{if(e.name!=='AbortError'){stop();message(e.message)}});
      }catch(e){stop();message(e.message);return}
    }
    function frame(){
      const t=slow?start+(performance.now()-then)/2:audio.currentTime*1000;
      seek(t);
      if(t>=end||(!slow&&audio.ended)){seek(end);stop()}
      else animation=requestAnimationFrame(frame);
    }
    frame();
  }
  $('trace').onclick=e=>{stop();seek(span*(e.clientX-$('trace').getBoundingClientRect().left)/$('trace').clientWidth)};
  $('seek').oninput=e=>{stop();seek(+e.target.value)};
  $('play').onclick=()=>play(false); $('slow').onclick=()=>play(true);
  $('save').onclick=()=>download('score.json',JSON.stringify(score,null,2),'application/json');
  $('load').onclick=()=>$('file').click();
  $('file').onchange=async e=>{
    try{
      const f=e.target.files[0]; if(!f)return;
      if(f.size>100000)throw Error('File exceeds 100 KB');
      const data=Score.check(JSON.parse(await f.text()));
      message(''); View.load(data);
    }catch(err){message(err.message)}
    finally{e.target.value=''}
  };
  $('wav').onclick=async()=>{
    const name={vtl:'score-VTL.wav',pavane:'score-PAVANE.wav'}[voice.now()]??'score.wav';
    try{download(name,DanceAudio.wav(await samples()),'audio/wav')}catch{message('This sound could not be made.')}
  };
  $('csv').onclick=()=>{
    const keys=Object.keys(rows[0]);
    download('movement.csv',[keys.map(k=>k==='t'?'time_ms':/Velocity/.test(k)?k+'_mm_s':/active|conflicts/.test(k)?k:k+'_mm').join(','),
      ...rows.map(r=>keys.map(k=>r[k]).join(','))].join('\n'));
  };
  return {draw,seek,stop};
})();

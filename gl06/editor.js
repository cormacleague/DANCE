'use strict';
// Score editor view. app.js owns the score and its history; this file draws, plays and exports it.
const $=id=>document.getElementById(id);
const message=s=>$('status').textContent=s;
function download(name,body,type='text/csv'){
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([body],{type}));
  a.download='dance-'+name; a.click(); setTimeout(()=>URL.revokeObjectURL(a.href),3000);
}
const View=(()=>{
  const keys=Object.keys(Score.tracks),short={lip:'Lip',tip:'Tip',body:'Body'};
  const color=k=>Score.tracks[k][2];
  let score,rows,baseline,end,span,shape,surface,pcm,plays=0,timer=null,ctx,player,picked=-1;
  try{
    shape=Score.tract(MotionBridge);
    surface=MotionBridge.fixedFrame(MotionBridge.neutral).rows;
  }catch{message('Geometry unavailable. You can still edit and export movements.')}
  const canSound=shape&&typeof DanceAudio!=='undefined';
  $('wav').disabled=$('sound').disabled=!canSound;
  $('expand').disabled=$('asGap').disabled=!shape;
  if(!canSound)$('sound').checked=false;

  const time=()=>+$('seek').value;
  const voice=VoiceSwitch.add($('restore'),()=>{stop();pcm=null;message('');if(shape)Motion.revoice()},document.querySelector('main'));
  document.querySelector('.voices').disabled=!canSound;
  // The samples, or a promise of them in a voice that takes its time.
  function samples(){
    if(voice.now()!=='pt')return VoiceSwitch.sing(voice.now(),TractVoice.gaps(rows.map(r=>shape(r).gap),MotionBridge.walls,MotionBridge.areaAt,135));
    return pcm??=DanceAudio.render(rows.map(r=>shape(r).areas),135);
  }
  function buttons(){
    $('soundText').textContent=!canSound?'No sound':$('sound').checked?'Sound on':'Sound off';
    $('play').innerHTML=timer===0?'Making sound…':timer!=null?'Pause':'▶ Play<span class="from"> from '+(time()>=end?0:time())+' ms</span>';
    $('now').textContent=time()+' ms';
    $('back').disabled=$('first').disabled=time()<=0;
    $('next').disabled=time()>=end;
  }
  function stop(){
    plays++;cancelAnimationFrame(timer); timer=null;
    if(player){player.stop();player.disconnect();player=null}
    if(rows)buttons();
  }
  // `made` is the sound, if it had to be waited for.
  function play(made){
    if(timer!=null){stop();return}
    if(time()>=end)seek(0);
    const from=time(),speed=+$('speed').value,then=performance.now();
    let heard;
    message('');
    if($('sound').checked)try{
      ctx??=new AudioContext();
      const data=made??samples();
      if(data instanceof Promise){
        ctx.resume().catch(()=>{});timer=0;buttons();
        const mine=plays,end=next=>x=>{if(plays===mine){stop();next(x)}};
        data.then(end(play),end(()=>message('This sound could not be made.')));
        return;
      }
      const buffer=ctx.createBuffer(1,data.length,44100);
      buffer.copyToChannel(data,0);
      const source=ctx.createBufferSource();
      source.buffer=buffer; source.playbackRate.value=speed; source.connect(ctx.destination);
      player=source;
      ctx.resume().catch(()=>{if(player===source){stop();message('Sound is unavailable. Turn Sound off to play the movement.')}});
      heard=ctx.currentTime; source.start(heard,from/1000);
    }catch{stop();message('Sound is unavailable. Turn Sound off to play the movement.');return}
    function frame(){
      const elapsed=player?(ctx.currentTime-heard)*1000:performance.now()-then;
      seek(from+speed*elapsed);
      if(time()>=end)stop(); else timer=requestAnimationFrame(frame);
    }
    timer=requestAnimationFrame(frame); buttons();
  }
  function seek(ms){
    const t=Math.max(0,Math.min(end,Math.round(ms)));
    $('seek').value=t; Motion.follow(t);
    $('clock').textContent=t+' ms';
    $('needle').style.left=100*t/span+'%';
    $('legend').innerHTML=keys.map(k=>'<span>'+short[k]+' <b style="color:'+color(k)+'">'+rows[t][k].toFixed(2)+'</b></span>').join('')+'<span>mm</span>';
    tract(t); buttons();
  }
  function tract(t){
    if(!shape)return;
    const {gap}=shape(rows[t]),ref=baseline&&shape(baseline[Math.min(t,baseline.length-1)]).gap;
    $('gap').textContent='Lip opening '+gap.at(-1).toFixed(2)+' mm';
    if($('gapView').hidden){
      const path=a=>a.map(p=>p.map(v=>v.toFixed(2)).join(' ')).join(' L');
      const floor=g=>surface.map((r,i)=>[r.x+r.nx*g[i],r.y+r.ny*g[i]]);
      const roof=surface.map(r=>[r.x,r.y]),low=floor(gap),front=surface.findIndex(r=>r.x>84);
      const line=(d,stroke,width,dash='')=>'<path fill="none" d="M'+d+'" stroke="'+stroke+'" stroke-width="'+width+'" stroke-dasharray="'+dash+'"/>';
      $('shape').innerHTML='<path fill="var(--tissue)" d="M'+path(low.slice(0,front+1))+' Q82 -54 66 -38 Q34 -32 26 0Z"/>'+
        '<path fill="var(--air)" d="M'+path(roof)+' L'+path([...low].reverse())+'Z"/>'+
        line(path(roof),'var(--ink)',2.4)+line(path(low),'var(--rose,#a64464)',2.4)+
        (ref&&ref.some((v,i)=>Math.abs(v-gap[i])>.005)?line(path(floor(ref)),'var(--mute)',1.6,'5 4'):'');
    }else $('tube').innerHTML=gap.map((d,i)=>'<rect x="'+(700*i/gap.length)+'" y="'+(130-6*d)+
      '" width="'+(700/gap.length-1)+'" height="'+Math.max(2,12*d)+'" fill="'+(d<.5?'var(--rose,#a64464)':'var(--accent,#27877f)')+'"/>').join('');
  }
  // Drawn in screen pixels, on the same width as the lanes above it.
  function chart(){
    const w=$('trace').clientWidth,h=$('trace').clientHeight;
    if(!rows||!w||!h)return;
    const X=t=>w*t/span,Y=v=>h-9-(h-17)*v/16;
    const text=(x,y,s,a='start',o='')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+a+'" '+o+'>'+s+'</text>';
    let s='';
    for(let v=0;v<=16;v+=4)s+='<path d="M0 '+Y(v)+'H'+w+'" stroke="var(--grid)"/>'+text(-7,Y(v)+4,v,'end');
    for(let t=0;t<=span;t+=tick(w))s+='<path d="M'+X(t)+' 0V'+Y(0)+'" stroke="var(--grid)"/>';
    s+='<rect id="nodata" x="'+X(end)+'" y="'+Y(16)+'" width="'+(w-X(end))+'" height="'+(Y(0)-Y(16))+'" fill="var(--grid)" opacity=".75"><title>No data after '+end+' ms</title></rect>'+
      text(X(end)-5,Y(16)+13,'ends '+end,'end');
    const path=(data,k)=>'M'+data.map(r=>X(r.t).toFixed(2)+' '+Y(r[k]).toFixed(2)).join('L');
    const names=[];
    for(const k of keys){
      const c=color(k);
      s+='<path d="M0 '+Y(0)+'L'+path(rows,k+'Target').slice(1)+'V'+Y(0)+'Z" fill="'+c+'" fill-opacity=".09" stroke="'+c+'" stroke-opacity=".4" stroke-width="1.2"/>';
      if(baseline&&(rows.length!==baseline.length||rows.some((r,i)=>r[k]!==baseline[i][k])))
        s+='<path class="opened" d="'+path(baseline,k)+'" fill="none" stroke="'+c+'" stroke-width="1.8" stroke-dasharray="6 4"/>';
      s+='<path class="made" d="'+path(rows,k)+'" fill="none" stroke="'+c+'" stroke-width="'+(score.events[picked]?.track===k?3:2)+'"/>';
      const top=rows.reduce((a,r)=>r[k]>a[k]?r:a);
      if(top[k]>.05)names.push({k,x:Math.min(w-34,X(top.t)+6),y:Math.max(12,Y(top[k])-6)});
    }
    names.sort((a,b)=>b.y-a.y).forEach((n,i)=>{
      for(const m of names.slice(0,i))if(Math.abs(m.x-n.x)<36&&Math.abs(m.y-n.y)<14)n.y=m.y-14;
      s+=text(n.x,n.y,short[n.k],'start','fill="'+color(n.k)+'" font-weight="650" stroke="var(--surface)" stroke-width="4" paint-order="stroke"');
    });
    $('trace').innerHTML=s;
    $('ticks').innerHTML=Array.from({length:Math.floor(span/tick(w))+1},(_,i)=>i*tick(w))
      .map(t=>'<span style="left:'+100*t/span+'%">'+t+'</span>').join('');
  }
  const tick=w=>[50,100,200,500].find(s=>w*s/span>=46)||1000;
  function lanes(bind){
    const small=matchMedia('(max-width:820px)').matches,top=small?18:9,row=small?38:36;
    const wide=$('timeline').clientWidth;
    $('timeline').replaceChildren(...keys.map(k=>{
      const lane=document.createElement('div'),levels=[],name=Score.tracks[k][0];
      lane.className='lane'; lane.innerHTML='<span>'+name+'</span>';
      score.events.map((e,i)=>({...e,i})).filter(e=>e.track===k).sort((a,b)=>a.start-b.start).forEach(e=>{
        let level=levels.findIndex(t=>t<=e.start);
        if(level<0)level=levels.length;
        levels[level]=e.start+e.duration;
        const box='top:'+(top+level*row)+'px;',was=opened?.[e.i];
        if(e.i===picked&&was&&was.track===k&&(was.start!==e.start||was.duration!==e.duration))
          lane.insertAdjacentHTML('beforeend','<div class="was" title="As opened" style="'+box+'left:'+100*was.start/span+'%;width:'+100*was.duration/span+'%"></div>');
        const b=document.createElement('button');
        b.className='block'+(picked===e.i?' selected':'');
        b.style.cssText='--c:'+color(k)+';'+box+'left:'+100*e.start/span+'%;width:'+100*e.duration/span+'%';
        b.title=name+' · '+e.start+' ms · '+e.duration+' ms · '+e.target+' mm';
        b.setAttribute('aria-label',b.title); b.setAttribute('aria-current',String(picked===e.i));
        b.innerHTML=(wide*e.duration/span>62?e.duration+' ms':wide*e.duration/span>38?e.duration:'')+'<i></i>';
        bind(b,e.i,span); lane.append(b);
      });
      lane.style.height=top*2+Math.max(1,levels.length)*row-(small?26:10)+'px';
      return lane;
    }));
  }
  let opened,rebind;
  function draw(data,selected,bind,fixedSpan=0,reference=null){
    stop(); pcm=null;
    score=data; picked=selected; rebind=bind; opened=reference?.events;
    rows=Score.sample(score); end=rows.length-1;
    baseline=reference?Score.sample(reference):null;
    span=fixedSpan||Math.max(600,Math.ceil(Math.max(end,(baseline?.length||1)-1)/100)*100);
    const e=score.events[selected];
    $('band').style.cssText='left:'+100*e.start/span+'%;width:'+100*e.duration/span+'%';
    $('seek').max=end; $('seek').style.width='calc('+100*end/span+'% + 14px)';
    const stat=(name,v)=>'<div><small>'+name+'</small><b>'+v+' ms</b></div>';
    $('stats').innerHTML=stat('Two or more tracks active',rows.filter(r=>r.active>1).length)+
      stat('Overlap within a track',rows.filter(r=>r.conflicts).length)+stat('Run length',end);
    if(baseline){
      const n=Math.min(rows.length,baseline.length);
      $('difference').textContent=keys.map(k=>{
        let sum=0;
        for(let i=0;i<n;i++)sum+=(rows[i][k]-baseline[i][k])**2;
        return short[k]+' '+Math.sqrt(sum/n).toFixed(2);
      }).join(' · ')+' mm RMS, 0–'+(n-1)+' ms';
    }else $('difference').textContent='Turn on Opened score to compare';
    lanes(bind); chart();
    if(shape)Motion.set({...MotionData.score(rows,baseline,MotionBridge,shape,'Score editor'),time:time(),seek,stop,audio:samples});
    seek(time());
  }
  // Block labels and lane heights depend on the width too. Leave them alone during a drag or an edit.
  let width=0;
  new ResizeObserver(()=>{
    // The first call can arrive before app.js has opened a score.
    if(!rows)return;
    chart();
    const w=$('timeline').clientWidth;
    if(w&&w!==width){width=w;if(!$('timeline').contains(document.activeElement))lanes(rebind)}
  }).observe($('trace'));

  $('play').onclick=()=>play();
  $('first').onclick=()=>{stop();seek(0)};
  $('back').onclick=()=>{stop();seek(time()-1)};
  $('next').onclick=()=>{stop();seek(time()+1)};
  $('speed').onchange=$('sound').onchange=stop;
  $('seek').oninput=()=>{const t=time();stop();seek(t)};
  const scrub=e=>{const b=$('trace').getBoundingClientRect();stop();seek(span*(e.clientX-b.left)/b.width)};
  $('trace').onpointerdown=e=>{if(e.button===0){$('trace').setPointerCapture(e.pointerId);scrub(e)}};
  $('trace').onpointermove=e=>{if($('trace').hasPointerCapture(e.pointerId))scrub(e)};
  for(const id of ['asShape','asGap'])$(id).onclick=()=>{
    const gaps=id==='asGap';
    $('gapView').hidden=!gaps; $('shapeBox').hidden=gaps;
    $('asGap').setAttribute('aria-pressed',gaps); $('asShape').setAttribute('aria-pressed',!gaps);
    tract(time());
  };
  $('expand').onclick=()=>{Motion.open();$('motion').scrollIntoView({block:'start'})};
  for(const b of $('views').children)b.onclick=()=>{
    document.body.dataset.view=b.dataset.show;
    for(const c of $('views').children)c.setAttribute('aria-pressed',c===b);
  };
  // File and Export menus close after a choice, an outside click or Escape.
  const menus=[['fileMenu','files'],['exportMenu','exports']];
  const toggle=(b,m,open)=>{$(m).classList.toggle('open',open);$(b).setAttribute('aria-expanded',open)};
  for(const [b,m] of menus)$(b).onclick=()=>toggle(b,m,!$(m).classList.contains('open'));
  document.addEventListener('click',e=>{for(const [b,m] of menus)if(!$(b).contains(e.target)&&(!$(m).contains(e.target)||e.target.closest('#load,#save,#csv,#wav')))toggle(b,m,false)});
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape')for(const [b,m] of menus)if($(m).classList.contains('open')){toggle(b,m,false);$(b).focus()}
  });
  window.addEventListener('pagehide',stop);

  $('save').onclick=()=>download('score.json',JSON.stringify(score,null,2),'application/json');
  $('load').onclick=()=>$('file').click();
  $('file').onchange=async e=>{
    try{
      const f=e.target.files[0]; if(!f)return;
      if(f.size>100000)throw Error('File exceeds 100 KB');
      const data=Score.check(JSON.parse(await f.text()));
      message(''); View.load(data,f.name);
    }catch(err){message(err.message)}
    finally{e.target.value=''}
  };
  $('wav').onclick=async()=>{
    const name={vtl:'score-VTL.wav',pavane:'score-PAVANE.wav'}[voice.now()]??'score.wav';
    try{download(name,DanceAudio.wav(await samples()),'audio/wav')}catch{message('This sound could not be made.')}
  };
  $('csv').onclick=()=>{
    const names=Object.keys(rows[0]);
    download('movement.csv',[names.map(k=>k==='t'?'time_ms':/Velocity/.test(k)?k+'_mm_s':/active|conflicts/.test(k)?k:k+'_mm').join(','),
      ...rows.map(r=>names.map(k=>r[k]).join(','))].join('\n'));
  };
  return {draw,seek,stop,span:()=>span};
})();

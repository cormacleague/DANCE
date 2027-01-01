'use strict';
// The Tongue Twister Bench on the page: each of its sounds in any engine, with the movement viewer under the one that plays.
(()=>{
  const $=id=>document.getElementById(id),all=$('all'),viewer=$('viewer');
  const engine=()=>document.querySelector('[name=engine]:checked').value,hz=()=>+$('pitch').value,RATE=DanceAudio.rate/1000;
  document.querySelector(`[name=engine][value=${VoiceSwitch.usual()}]`).checked=true;
  let now=null,turn=0;
  // The parts of a row, one after the other. The mouth holds still in the pauses between them.
  function make(li){
    const row={id:li.dataset.id,lang:li.dataset.lang,ipa_words:li.querySelector('.ipa').textContent.slice(1,-1)};
    const parts=BenchPlan.prepare(row).parts.map(({run,air,tune})=>({run,tune,
      open:TractRun.open(TractRun.pack({...run,air,source:{},rest:Geometry.measure(run.rest,run.sections),last:run.rows.length-1,ticks:[],peak:0}),{})}));
    const frames=[],postures=[],starts=[];
    parts.forEach(({open},i)=>{
      if(i)for(let k=0;k<BenchPlan.PAUSE;k++){frames.push(frames.at(-1));postures.push(postures.at(-1))}
      starts.push(frames.length);
      for(const f of open.frames())frames.push(f);
      for(const p of open.postures())postures.push(p);
    });
    async function sound(){
      const voice=engine(),base=hz(),out=new Float32Array(Math.ceil(frames.length*RATE));
      for(const [i,{open,tune}] of parts.entries()){
        const pitch=DanceFlow.pitch(base,tune,open.air.flow.creak);
        const pcm=await (voice==='pt'?DanceAudio.render(open.areas(),pitch,open.air.flow):VoiceSwitch.sing(voice,TractVoice.moving(open,pitch),base));
        const at=Math.round(starts[i]*RATE);for(let k=0;k<pcm.length&&at+k<out.length;k++)out[at+k]+=pcm[k];
      }
      const gain=voiceLevel(out);return out.map(v=>v*gain);
    }
    const name=(li.querySelector('[lang]')?.textContent??'')+' ['+row.ipa_words+']';
    const data=MotionData.movingWord(Geometry,{name:name.trim(),gap:parts[0].run.gap,rest:parts[0].open.rest,frames,postures});
    if(parts.length>1)data.note+=' These words are made one by one, so the mouth jumps between them.';
    return {...data,audio:sound};
  }
  const mark=(li,on)=>{const b=li.querySelector('button');b.textContent=on?'■':'▶';b.setAttribute('aria-label',(on?'Stop ':'Play ')+li.value)};
  async function press(li){
    const mine=++turn;
    if(now===li&&!viewer.hidden){if(li.querySelector('button').textContent==='■')Motion.stop();else Motion.play();return}
    if(!viewer.hidden)Motion.stop();
    dispatchEvent(new Event('bench-play')); // The players above stop.
    now?.removeAttribute('aria-current');now=null;
    const button=li.querySelector('button'),before=button.getBoundingClientRect().top;
    $('benchStatus').textContent='Making the movement…';button.disabled=true;
    await new Promise(r=>requestAnimationFrame(()=>setTimeout(r))); // So that the message shows first.
    if(mine===turn)try{
      const data=make(li);
      li.closest('.cue').after(viewer);viewer.hidden=false;
      li.setAttribute('aria-current','true');now=li;
      Motion.set({...data,playing:on=>mark(li,on)});Motion.open();
      button.disabled=false;button.focus({preventScroll:true});
      scrollBy(0,button.getBoundingClientRect().top-before); // The row stays where it was pressed.
      Motion.play();$('benchStatus').textContent='';
    }catch{$('benchStatus').textContent='This sound could not be made.'}
    button.disabled=false;
  }
  for(const li of all.querySelectorAll('.cue li'))li.querySelector('button').onclick=()=>press(li);
  for(const r of document.querySelectorAll('[name=engine]'))r.onchange=()=>{if(now)Motion.revoice()};
  all.ontoggle=()=>{if(!all.open&&now)Motion.stop()};
  for(const b of document.querySelectorAll('[data-play]'))b.addEventListener('click',()=>{if(now)Motion.stop()},true);
})();

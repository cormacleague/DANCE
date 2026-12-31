'use strict';
// The labs use the same offline samples for playback and export.
// `melody` gives the pitch of each frame in semitones from the chosen frequency, or nothing for a flat voice.
// `render(other, hz)` can give the samples instead, at once or later. `ready(other)` can ask playback to wait for an edit.
function soundPanel({lab,comparison,frames,flow,melody,seek,prepare,note,render,ready}){
  const panel=document.getElementById('sound');
  panel.innerHTML=`<div class="soundrow"><b>Listen</b>
    <button type="button" id="hear">▶ Play trial</button>
    <button type="button" id="compare"></button>
    <label for="pitch">F0</label><select id="pitch" aria-label="Source frequency">
    <option value="100">100 Hz</option><option selected value="135">135 Hz</option><option value="200">200 Hz</option></select>
    <button type="button" id="wav">↓ Trial WAV</button></div>
    <small>${note} <a href="https://github.com/cormacleague/DANCE/blob/main/docs/synthesis.md">Pink Trombone adaptation</a> · © 2017 Neil Thapen</small>
    <span id="soundStatus" role="status"></span>`;
  const get=id=>panel.querySelector('#'+id),other=()=>typeof comparison==='function'?comparison():comparison;
  const play=get('hear'),compare=get('compare'),pitch=get('pitch'),status=get('soundStatus');
  let context,source,raf,token=0,asked=0;
  // `edited` says that the score changed under a request to play, which then plays the change.
  function stop(edited){
    token++;if(edited!==true)asked++;
    if(source){source.onended=null;source.stop();source.disconnect();source=null}
    cancelAnimationFrame(raf);
    play.textContent='▶ Play trial';
    compare.textContent='▶ '+other();
    status.textContent='';
  }
  const wake=()=>{try{context??=new (window.AudioContext||window.webkitAudioContext)();return context.resume()}catch{}};
  function samples(other){if(render)return render(other,+pitch.value);const tune=melody?.(other),hz=+pitch.value;return DanceAudio.render(frames(other),tune?tune.map(st=>hz*2**(st/12)):hz,flow?.(other))}
  async function listen(other){
    const button=other?compare:play;
    const stopping=button.textContent==='■ Stop';
    stop();
    if(stopping)return;
    const wait=ready?.(other);
    if(wait){
      const mine=asked;
      wake()?.catch(()=>{});button.textContent='■ Stop';
      await wait;
      if(mine!==asked)return;
    }
    prepare?.();
    const id=token;
    let pcm;
    button.textContent='■ Stop';
    try{
      context??=new (window.AudioContext||window.webkitAudioContext)();
      await context.resume();
      if(token!==id)return;
      const made=samples(other);
      pcm=made instanceof Promise?await made:made;
      if(token!==id)return;
      const buffer=context.createBuffer(1,pcm.length,DanceAudio.rate);
      buffer.copyToChannel(pcm,0);
      source=context.createBufferSource();
      source.buffer=buffer;
      source.connect(context.destination);
      const start=context.currentTime+.01;
      const follow=seek&&!other;
      function tick(){
        if(id!==token)return;
        seek(Math.round(Math.max(0,Math.min(buffer.duration,context.currentTime-start))*1000));
        raf=requestAnimationFrame(tick);
      }
      source.onended=()=>{
        if(id!==token)return;
        if(follow)seek(Math.round(buffer.duration*1000));
        stop();
      };
      source.start(start);
      if(follow)tick();
    }catch(err){
      if(token!==id)return;
      stop();
      status.textContent=context?.state==='running'&&!pcm?'This sound could not be made.':'Playback unavailable. Try downloading the trial WAV.';
    }
  }
  compare.textContent='▶ '+other();
  play.onclick=()=>listen(false);
  compare.onclick=()=>listen(true);
  pitch.onchange=()=>stop();
  get('wav').onclick=async()=>{
    try{
      const wait=ready?.(false);if(wait)await wait;
      let pcm=samples(false);if(pcm instanceof Promise)pcm=await pcm;
      const bytes=DanceAudio.wav(pcm);
      const a=document.createElement('a');
      a.download='DANCE-'+lab+'-'+pitch.value+'Hz.wav';
      a.href=URL.createObjectURL(new Blob([bytes],{type:'audio/wav'}));
      a.click();
      setTimeout(()=>URL.revokeObjectURL(a.href),5000);
    }catch{status.textContent='Unable to render WAV.'}
  };
  window.addEventListener('pagehide',()=>stop());
  return {stop,wake,settings:()=>({engine:'PT-oral/1',hz:+pitch.value}),
    restore(a){
      pitch.value=String(a?.engine==='PT-oral/1'&&[100,135,200].includes(a.hz)?a.hz:135);
      stop();
    }};
}

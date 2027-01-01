'use strict';
// The labs use the same offline samples for playback and export.
// `melody` gives the pitch of each frame in semitones from the chosen frequency, or nothing for a flat voice.
// `render(other, hz)` can give the samples instead, at once or later. `ready(other)` can ask playback to wait for an edit.
// `voices(other, hz)` gives what the other voices need (gl04/voice.js), and its presence offers the choice.
// With `voices: true`, `render` gets the voice as its third argument and makes them all. `comparison` gets the voice too.
function soundPanel({lab,comparison,frames,flow,melody,seek,prepare,note,render,ready,voices}){
  const panel=document.getElementById('sound');
  // PAVANE has a low and a high version, each with its own pitch, in place of the three pitches.
  const heights={100:'100 Hz',135:'135 Hz',200:'200 Hz'},two={135:'Low · 135 Hz',216:'High · 216 Hz'},offered=v=>v==='pavane'?two:heights;
  const pitches=(v,hz=135)=>Object.entries(offered(v)).map(([k,name])=>`<option value="${k}"${+k===hz?' selected':''}>${name}</option>`).join('');
  panel.innerHTML=`<div class="soundrow"><b>Listen</b>
    <button type="button" id="hear">▶ Play trial</button>${voices?VoiceSwitch.html:''}
    <button type="button" id="compare"></button>
    <label for="pitch">F0</label><select id="pitch" aria-label="Source frequency">
    ${pitches('pt')}</select>
    <button type="button" id="wav">↓ Trial WAV</button></div>
    <small>${note} <a href="https://github.com/cormacleague/DANCE/blob/main/docs/synthesis.md">Pink Trombone adaptation</a> · © 2017 Neil Thapen${voices?' · <a href="https://github.com/cormacleague/DANCE/blob/main/docs/vocaltractlab.md">VocalTractLab core</a> · © 2020 Peter Birkholz · <a href="https://github.com/cormacleague/DANCE/blob/main/docs/pavane.md">PAVANE</a>, DANCE’s own voice, a beta':''}</small>
    <span id="soundStatus" role="status"></span>`;
  const get=id=>panel.querySelector('#'+id),other=()=>typeof comparison==='function'?comparison(choice.now()):comparison;
  const play=get('hear'),compare=get('compare'),pitch=get('pitch'),status=get('soundStatus');
  // The name of the first voice in saved files is older than the choice.
  const names={pt:'PT-oral/1',...(voices&&{vtl:VtlAudio.MODEL,pavane:PavaneVoice.MODEL})};
  const choice=voices?VoiceSwitch.wire(panel,()=>{fit();stop();if(typeof Motion!=='undefined')Motion.revoice()}):{now:()=>'pt',set(){}};
  // A change of voice keeps the nearest pitch.
  let shown='pt';
  function fit(hz=+pitch.value){
    const v=choice.now();if((v==='pavane')===(shown==='pavane'))return;
    shown=v;const near=Object.keys(offered(v)).map(Number).reduce((a,b)=>Math.abs(b-hz)<Math.abs(a-hz)?b:a);
    pitch.innerHTML=pitches(v,near);
  }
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
  function samples(other){
    if(choice.now()!=='pt'&&voices!==true)return VoiceSwitch.sing(choice.now(),voices(other,+pitch.value));
    if(render)return render(other,+pitch.value,choice.now());
    const tune=melody?.(other),hz=+pitch.value;return DanceAudio.render(frames(other),tune?tune.map(st=>hz*2**(st/12)):hz,flow?.(other));
  }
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
      if(made instanceof Promise){
        const slow=setTimeout(()=>{if(token===id)status.textContent='Making the sound…'},250);
        try{pcm=await made}finally{clearTimeout(slow)}
      }else pcm=made;
      if(token!==id)return;
      status.textContent='';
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
      const by=choice.now(),hz=pitch.value;
      let pcm=samples(false);if(pcm instanceof Promise)pcm=await pcm;
      const bytes=DanceAudio.wav(pcm);
      const a=document.createElement('a');
      a.download='DANCE-'+lab+({vtl:'-VTL-',pavane:'-PAVANE-'}[by]??'-')+hz+'Hz.wav';
      a.href=URL.createObjectURL(new Blob([bytes],{type:'audio/wav'}));
      a.click();
      setTimeout(()=>URL.revokeObjectURL(a.href),5000);
    }catch{status.textContent='Unable to render WAV.'}
  };
  window.addEventListener('pagehide',()=>stop());
  return {stop,wake,samples,settings:()=>({engine:names[choice.now()],hz:+pitch.value}),
    restore(a){
      const known=Object.keys(names).find(k=>names[k]===a?.engine);
      choice.set(known??'pt');fit();
      pitch.value=String(known&&a.hz in offered(choice.now())?a.hz:135);
      stop();
    }};
}

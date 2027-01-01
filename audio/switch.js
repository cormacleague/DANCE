'use strict';
// The choice between the three voices, wherever there is a player. PAVANE, DANCE's own, is first in the list. Pink Trombone is the default, because it is the fastest.
// A voice that someone picks is remembered in the browser, and the other pages start with it.
// `host` holds the switch and the Play button. Its data-voice sets the colors of both (audio/switch.css).
const VoiceSwitch=(()=>{
  const DEFAULT='pt',KEY='dance-voice';
  const html=`<fieldset class="voices"><legend>Voice</legend>
    <label><input type="radio" name="voice" value="pavane"><span>PAVANE <small>in development</small></span></label>
    <label><input type="radio" name="voice" value="pt" checked><span>Pink Trombone</span></label>
    <label><input type="radio" name="voice" value="vtl"><span>VocalTractLab</span></label></fieldset>`;
  // The voice to start with. Storage can be blocked, and then every page starts with the default.
  function usual(){
    try{const v=localStorage.getItem(KEY);if(['pavane','pt','vtl'].includes(v))return v}catch{}
    return DEFAULT;
  }
  function wire(host,change){
    const choice=host.querySelector('.voices'),now=()=>host.dataset.voice;
    const set=v=>{host.dataset.voice=v;choice.querySelector('[value='+v+']').checked=true};
    choice.onchange=e=>{set(e.target.value);try{localStorage.setItem(KEY,e.target.value)}catch{}change?.()};
    set(usual());
    return {now,set};
  }
  // The sound of `input` (gl04/voice.js) in a voice other than Pink Trombone, which the pages make themselves.
  // `base` is the pitch chosen on the page, before any tune. PAVANE picks its voice by it.
  const sing=(voice,input,base)=>(voice==='pavane'?PavaneVoice:VtlAudio).sing(input,base);
  // For a player without the sound panel: put the switch after `place`.
  function add(place,change,host=place.parentElement){
    place.insertAdjacentHTML('afterend',html);
    return wire(host,change);
  }
  return {html,wire,add,sing,usual};
})();

'use strict';
// The choice between the two voices, wherever there is a player. Pink Trombone is the first choice, because it is lighter.
// `host` holds the switch and the Play button. Its data-voice sets the colors of both (audio/switch.css).
const VoiceSwitch=(()=>{
  const html=`<fieldset class="voices"><legend>Voice</legend>
    <label><input type="radio" name="voice" value="pt" checked><span>Pink Trombone</span></label>
    <label><input type="radio" name="voice" value="vtl"><span>VocalTractLab</span></label></fieldset>`;
  function wire(host,change){
    const choice=host.querySelector('.voices'),now=()=>host.dataset.voice;
    const set=v=>{host.dataset.voice=v;choice.querySelector('[value='+v+']').checked=true};
    choice.onchange=e=>{set(e.target.value);change?.()};
    set('pt');
    return {now,set};
  }
  // For a player without the sound panel: put the switch after `place`.
  function add(place,change,host=place.parentElement){
    place.insertAdjacentHTML('afterend',html);
    return wire(host,change);
  }
  return {html,wire,add};
})();

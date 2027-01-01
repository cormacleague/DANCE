'use strict';
// The movement viewer of the vocal tract page. It uses the voice and the pitch that the page has chosen.
const postureView=(()=>{
  const voice=()=>document.getElementById('sound').dataset.voice,other=()=>voice()!=='pt',hz=()=>+document.getElementById('pitch').value;
  function held(tract,p,stop){
    Motion.set({...MotionData.posture(Geometry,tract,p),stop,
      audio:()=>other()?VoiceSwitch.sing(voice(),TractVoice.held(tract,901,hz())):DanceAudio.render(Array(901).fill(tract.areas),hz())});
  }
  function moving(word,seek,stop){
    Motion.defer(word.name,()=>({...MotionData.movingWord(Geometry,{...word,frames:word.frames(),postures:word.postures()}),seek,stop,
      audio:()=>other()?VoiceSwitch.sing(voice(),TractVoice.moving(word,hz())):DanceAudio.render(word.areas(),hz(),word.air?.flow)}));
  }
  return {held,moving};
})();

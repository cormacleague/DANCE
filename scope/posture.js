'use strict';
const postureView=(()=>{
  function render(frames,flow){
    return DanceAudio.render(frames,+document.getElementById('pitch').value,flow);
  }
  function held(tract,p,stop){
    Motion.set({...MotionData.posture(Geometry,tract,p),stop,
      audio:()=>render(Array(901).fill(tract.areas))});
  }
  function moving(word,seek,stop){
    Motion.defer(word.name,()=>({...MotionData.movingWord(Geometry,{...word,frames:word.frames(),postures:word.postures()}),seek,stop,
      audio:()=>render(word.areas(),word.air?.flow)}));
  }
  return {held,moving};
})();

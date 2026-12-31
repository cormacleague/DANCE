'use strict';
// Runs scores and renders sound away from the page, with the same scripts. The page sends their addresses first.
onmessage=({data:{id,scripts,source,every,sound}})=>{
  try{
    if(scripts){importScripts(...scripts);return}
    if(sound){const pcm=DanceAudio.render(...sound);postMessage({id,pcm},[pcm.buffer]);return}
    const run=TractRun.pack(TractRun.build(source,every));
    postMessage({id,run},TractRun.buffers(run));
  }catch(e){postMessage({id,error:e.message})}
};

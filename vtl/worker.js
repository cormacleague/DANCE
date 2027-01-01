'use strict';
// Renders the VocalTractLab voice away from the page (audio/vtl.js). It has its own worker, so that scores do not wait for it.
importScripts('../engine/airflow.js?v=auto','../audio/vtl.js?v=auto');
onmessage=async({data:{id,input}})=>{
  try{const pcm=await VtlAudio.render(input);postMessage({id,pcm},[pcm.buffer])}
  catch(e){postMessage({id,error:e.message})}
};

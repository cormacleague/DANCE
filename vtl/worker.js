'use strict';
// Renders the VocalTractLab voice away from the page (gl04/jobs.js). It has its own worker, so that scores do not wait for it.
importScripts('../engine/airflow.js?v=wall-1','../audio/vtl.js?v=1');
onmessage=async({data:{id,input}})=>{
  try{const pcm=await VtlAudio.render(input);postMessage({id,pcm},[pcm.buffer])}
  catch(e){postMessage({id,error:e.message})}
};

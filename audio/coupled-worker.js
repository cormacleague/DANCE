'use strict';
importScripts('engine.js?v=creak-1','../engine/airflow.js?v=wall-1','coupled.js?v=3');
onmessage=({data:{id,input,speaker}})=>{
  try{const pcm=CoupledAudio.render(input,{speaker});postMessage({id,pcm},[pcm.buffer])}
  catch(e){postMessage({id,error:String(e.message)})}
};

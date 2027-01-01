'use strict';
importScripts('engine.js?v=long-2','../engine/airflow.js?v=wall-1','coupled.js?v=1');
onmessage=({data:{id,input,speaker}})=>{
  try{const pcm=CoupledAudio.render(input,{speaker});postMessage({id,pcm},[pcm.buffer])}
  catch(e){postMessage({id,error:String(e.message)})}
};

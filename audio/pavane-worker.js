'use strict';
importScripts('engine.js?v=creak-1','../engine/airflow.js?v=wall-1','pavane.js?v=quick-1');
onmessage=({data:{id,input,speaker}})=>{
  try{const pcm=PavaneModel.render(input,{speaker});postMessage({id,pcm},[pcm.buffer])}
  catch(e){postMessage({id,error:String(e.message)})}
};

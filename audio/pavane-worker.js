'use strict';
importScripts('engine.js?v=auto','../engine/airflow.js?v=auto','pavane.js?v=auto');
onmessage=({data:{id,input,speaker}})=>{
  try{const pcm=PavaneModel.render(input,{speaker});postMessage({id,pcm},[pcm.buffer])}
  catch(e){postMessage({id,error:String(e.message)})}
};

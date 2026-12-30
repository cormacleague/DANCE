'use strict';
// Exact propagation in seconds. Position and velocity are continuous at switches.
function criticalStep(x,v,T,w,h){
  const d=x-T,b=v+w*d,k=Math.exp(-w*h);
  return [T+(d+b*h)*k,(v-w*b*h)*k];
}
if(typeof module!=='undefined')module.exports=criticalStep;

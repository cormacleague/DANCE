'use strict';
// Vowel postures for the GL-04/2 tract. Sources and fitting: docs/vowels.md
const Vowels=(()=>{
  const MODEL='GL-08/1';
  // Symbol, height, backness, rounded, reference F1 and F2 (Hz), then the fitted
  // jaw, root, body, place, front, lip and extension settings.
  const rows=[
    ['i','close','front',0,240,2400, 0,8,16,118,0,0,0],
    ['y','close','front',1,235,2100, 0,6,15,126,0,0,2],
    ['ɯ','close','back',0,300,1390, 0,8,16,91,0,0,0],
    ['u','close','back',1,250,595, 2,8,16,85,4,9,3],
    ['e','close-mid','front',0,390,2300, 2,8,16,118,0,0,0],
    ['ø','close-mid','front',1,370,1900, 2,1,16,125,0,0,3],
    ['ɤ','close-mid','back',0,460,1310, 0,2,14,86,0,1,0],
    ['o','close-mid','back',1,360,640, 4,1,16,83,9,10,3],
    ['ɛ','open-mid','front',0,610,1900, 3,1,8,126,0,3,0],
    ['œ','open-mid','front',1,585,1710, 3,4,4,122,0,1,2],
    ['ʌ','open-mid','back',0,600,1170, 4,2,12,74,0,9,0],
    ['ɔ','open-mid','back',1,500,700, 6,-8,16,83,12,10,3],
    ['a','open','front',0,850,1610, 7,-6,2,106,0,5,0],
    ['ɶ','open','front',1,820,1530, 9,-5,1,104,0,5,2],
    ['ɑ','open','back',0,750,940, 6,-9,11,74,12,10,0],
    ['ɒ','open','back',1,700,760, 9,-8,13,77,12,9,3]
  ];
  const list=rows.map(([symbol,height,back,rounded,f1,f2,jaw,root,body,place,front,lip,extension])=>({
    symbol,height,back,rounded:!!rounded,reference:[f1,f2],
    name:height+' '+back+' '+(rounded?'rounded':'unrounded')+' vowel',
    posture:{jaw,root,body,place,front,tip:0,blade:145,lip,extension}}));
  const find=symbol=>list.find(v=>v.symbol===symbol);
  function measure(geometry,v){
    const tract=geometry.shape(v.posture), formants=geometry.resonances(tract.areas,2);
    // The lips are listed separately, so describe the narrowest point behind them.
    const narrow=tract.minima.slice(0,3).reduce((a,b)=>a.raw<=b.raw?a:b);
    return {tract,formants,narrow,lips:tract.minima[3],
      error:formants.map((f,i)=>100*(f/v.reference[i]-1))};
  }
  // True if the sound has a single peak where the lossless tube has two resonances.
  const merged=(peaks,[f1,f2])=>peaks.filter(f=>f>.92*f1&&f<1.08*f2).length===1&&f2<1.5*f1;
  // Move from one posture to another. After a hold, every setting follows one critically damped
  // response, the same kind of movement as in docs/engine.md. `reach` is the time to cover 90%.
  const HOLD=150, K90=3.88972; // (1+K90)e^-K90 = .1
  function move(geometry,from,to,reach=200){
    if(!(reach>=50&&reach<=600))throw RangeError('Invalid movement time');
    const w=K90/reach,last=Math.round(HOLD+10/w+HOLD),keys=Object.keys(from.posture);
    const postures=Array.from({length:last+1},(_,t)=>{
      const x=w*Math.max(0,t-HOLD),u=1-(1+x)*Math.exp(-x);
      return Object.fromEntries(keys.map(k=>[k,from.posture[k]+u*(to.posture[k]-from.posture[k])]));
    });
    // The sound engine keeps one tube length, so use the mean of the two ends.
    const lengths=[from,to].map(v=>geometry.measure(v.posture).length);
    const sections=Math.round((lengths[0]+lengths[1])/2/geometry.dx);
    return {from,to,reach,last,sections,postures,frames:postures.map(p=>geometry.measure(p,sections))};
  }
  return {MODEL,HOLD,list,find,measure,merged,move};
})();
if(typeof module!=='undefined')module.exports=Vowels;

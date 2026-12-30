'use strict';
// Vowel postures for the GL-04/2 tract. Sources and fitting: docs/vowels.md
const Vowels=(()=>{
  const MODEL='GL-08/1';
  // Symbol, height, backness, rounded, reference F1 and F2 (Hz), then the fitted
  // jaw, root, body, place, tip, lip and extension settings.
  const rows=[
    ['i','close','front',0,240,2400, 0,8,16,118,0,0,0],
    ['y','close','front',1,235,2100, 0,6,15,126,0,0,2],
    ['ɯ','close','back',0,300,1390, 0,8,16,91,0,0,0],
    ['u','close','back',1,250,595, 1,2,15,77,-6,9,2],
    ['e','close-mid','front',0,390,2300, 2,8,16,118,0,0,0],
    ['ø','close-mid','front',1,370,1900, 2,1,16,125,0,0,3],
    ['ɤ','close-mid','back',0,460,1310, 0,2,14,86,0,1,0],
    ['o','close-mid','back',1,360,640, 3,-3,15,79,-8,9,3],
    ['ɛ','open-mid','front',0,610,1900, 3,1,8,126,0,3,0],
    ['œ','open-mid','front',1,585,1710, 3,4,4,122,0,1,2],
    ['ʌ','open-mid','back',0,600,1170, 4,2,12,74,0,9,0],
    ['ɔ','open-mid','back',1,500,700, 5,-10,15,81,-8,10,3],
    ['a','open','front',0,850,1610, 7,-6,2,106,0,5,0],
    ['ɶ','open','front',1,820,1530, 9,-5,1,104,0,5,2],
    ['ɑ','open','back',0,750,940, 6,-8,10,70,-8,10,0],
    ['ɒ','open','back',1,700,760, 8,-8,13,77,-8,10,3]
  ];
  const list=rows.map(([symbol,height,back,rounded,f1,f2,jaw,root,body,place,tip,lip,extension])=>({
    symbol,height,back,rounded:!!rounded,reference:[f1,f2],
    name:height+' '+back+' '+(rounded?'rounded':'unrounded')+' vowel',
    posture:{jaw,root,body,place,tip,blade:145,lip,extension}}));
  const find=symbol=>list.find(v=>v.symbol===symbol);
  function measure(geometry,v){
    const tract=geometry.shape(v.posture), formants=geometry.resonances(tract.areas,2);
    // The lips are listed separately, so describe the narrowest point behind them.
    const narrow=tract.minima.slice(0,3).reduce((a,b)=>a.raw<=b.raw?a:b);
    return {tract,formants,narrow,lips:tract.minima[3],
      error:formants.map((f,i)=>100*(f/v.reference[i]-1))};
  }
  return {MODEL,list,find,measure};
})();
if(typeof module!=='undefined')module.exports=Vowels;

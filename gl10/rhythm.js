'use strict';
// Model RHYTHM/1. Two coupled clocks, one for syllables and one for stresses, after O'Dell & Nieminen (1999).
// Equations, sources and limits: docs/prosody.md
const Rhythm=(()=>{
  const MODEL='RHYTHM/1';
  // Time from stress to stress is a + b·n ms for n syllables. Eriksson's (1991) lines through Dauer's (1983) means of
  // groups of 1 to 4 syllables, as given in O'Dell & Nieminen (1999, Table 1).
  const MEASURED={English:[201,102],Thai:[220,97],Spanish:[76,119],Greek:[107,104],Italian:[110,105]};
  const MIDDLE=2.5, TEMPO=201+102*MIDDLE; // Groups of 2.5 syllables keep the English length as the lead changes (ours).
  // `lead` runs from 0, only syllables count, to 1, only stresses count. r = lead / (1 − lead) is the paper's relative strength.
  const line=lead=>{const k=TEMPO/(lead+(1-lead)*MIDDLE);return [k*lead,k*(1-lead)]};
  const leadOf=([a,b])=>a/(a+b), period=([a,b],n)=>a+b*n;
  // Run the two clocks until they lock: θ1' = ω1 + H(φ), θ2' = ω2 − r·H(φ), φ = θ2 − n·θ1, with H = strength · sin φ.
  // Phases in cycles of 2π and times in ms. Returns the time from one stress to the next.
  function simulate([a,b],n,{strength=.02,step=.5,limit=20000}={}){
    if(!(b>0))throw RangeError('With no syllable clock there is nothing to lock');
    const r=a/b,w1=2*Math.PI/(b*(r+MIDDLE)),w2=MIDDLE*w1; // At 2.5 syllables both clocks agree.
    const slope=([x,y])=>{const h=strength*Math.sin(y-n*x);return [w1+h,w2-r*h]};
    let q=[0,0],last=0,out=0;
    for(let t=0;t<limit;t+=step){
      const k1=slope(q),k2=slope(q.map((x,i)=>x+step/2*k1[i])),k3=slope(q.map((x,i)=>x+step/2*k2[i])),k4=slope(q.map((x,i)=>x+step*k3[i]));
      const next=q.map((x,i)=>x+step/6*(k1[i]+2*k2[i]+2*k3[i]+k4[i])),turn=Math.floor(next[0]/(2*Math.PI));
      if(turn>Math.floor(q[0]/(2*Math.PI))){const at=t+step*(turn*2*Math.PI-q[0])/(next[0]-q[0]);out=at-last;last=at}
      q=next;
    }
    return out;
  }
  // Clicks for groups of these sizes. Syllables share their group equally, which is ours: the line says nothing about them.
  function beats(line,groups){
    let t=0;const out=[];
    for(const n of groups){const all=period(line,n);for(let i=0;i<n;i++)out.push({t:t+all*i/n,stress:i===0});t+=all}
    return {beats:out,end:t};
  }
  return {MODEL,MEASURED,MIDDLE,TEMPO,line,leadOf,period,simulate,beats};
})();
if(typeof module!=='undefined')module.exports=Rhythm;

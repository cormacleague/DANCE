'use strict';
const presets=[Planner.defaults,
  {...Planner.defaults,mode:'pair',initial:70},
  {...Planner.defaults,mode:'pair',initial:110,target:180},
  {...Planner.defaults,mode:'pair',initial:30,strength:1,detune:.65}];
const labels={hz:['Base rate',' Hz'],detune:['C1 frequency offset',' Hz'],strength:['C–V coupling',' /s'],
  competition:['C–C competition',' /s'],target:['Target lag','°'],initial:['Initial C1 lag','°'],settle:['Planning time',' ms']};
let run,anim,p;
for(const [key,[min,max,step]] of Object.entries(Planner.ranges)){
  $('params').insertAdjacentHTML('beforeend','<label id="field'+key+'" for="'+key+'"><output id="o'+key+'"></output>'+
    labels[key][0]+'<input type="range" id="'+key+'" min="'+min+'" max="'+max+'" step="'+step+'"></label>');
  $(key).oninput=()=>{p[key]=+$(key).value;update()};
}
const color=i=>Score.tracks[i===0?'body':i===1&&p.mode==='cluster'?'tip':'lip'][2];
function clocks(t){
  const row=run.rows[t];
  $('time').textContent=t+' / '+p.settle+' ms';
  $('marker').setAttribute('transform','translate('+700*t/(p.settle||1)+' 0)');
  $('dials').innerHTML=row.x.map((a,i)=>{
    const x=60+43*Math.sin(a),y=60-43*Math.cos(a);
    const name=i===0?'V · body':i===1&&p.mode==='cluster'?'C1 · tip':(i===1?'C1':'C2')+' · lips';
    return '<div style="color:'+color(i)+'"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="48" fill="var(--soft,#f5f8f5)" stroke="currentColor" stroke-width="2"/>'+
      '<path d="M60 7V17M60 103V113M7 60H17M103 60H113M60 60L'+x+' '+y+'" stroke="currentColor" stroke-width="3"/>'+
      '<circle cx="'+x+'" cy="'+y+'" r="6" fill="currentColor"/></svg><b>'+name+'</b><br><small>'+
      (row.v[i]/(2*Math.PI)).toFixed(2)+' Hz</small></div>';
  }).join('');
}
function update(){
  cancelAnimationFrame(anim); message('');
  const cluster=p.mode==='cluster';
  $('fieldcompetition').style.display=cluster?'':'none';$('fieldtarget').style.display=cluster?'none':'';
  for(const key in labels){
    $(key).value=p[key];$('o'+key).textContent=p[key]+labels[key][1];
  }
  run=Planner.plan(p);
  const curves=run.ms.map((_,i)=>run.rows.map(r=>(r.x[0]-r.x[i+1])*180/Math.PI));
  const limit=Math.max(90,Math.ceil(Math.max(...curves.flat().map(Math.abs))/45)*45);
  $('phase').innerHTML=rule(19,limit+'°')+rule(77,'0')+rule(135,'−'+limit+'°')+
    curves.map((ys,i)=>plot(ys.map((y,t)=>700*t/(p.settle||1)+','+(77-58*y/limit)),color(i+1))).join('')+
    '<path id="marker" d="M0 8V140" stroke="var(--ink,#193e3e)" stroke-width="2"/>';
  clocks(p.settle);
  const lag=run.ms[0], spread=run.rows.at(-1).spread;
  $('metrics').innerHTML=stats([['C1 − V',lag.toFixed(1)+' ms'],
    cluster?['C2 − V',run.ms[1].toFixed(1)+' ms']:['Readout lag',(run.lags[0]*360).toFixed(1)+'°'],
    cluster?['Midpoint − V',((lag+run.ms[1])/2).toFixed(1)+' ms']:['Clock spread',spread.toFixed(3)+' rad/s']]);
  $('hint').textContent=cluster?'Both consonants seek synchrony with V and oppose each other by 180°. C2 starts with the opposite lag to C1. Reverse the sign to exchange their order.':
    'Positive lag places C1 after V. For equal rates, try 0° and 180°. With detuning, weak coupling can allow phase drift.';
  $('explain').textContent='Final speed spread '+spread.toFixed(3)+' rad/s. '+
    (spread>.01?'Clocks are moving relative to each other. ':'Similar final speeds alone cannot establish stable locking. ')+
    'The score freezes final phase offsets at the mean rate, choosing the cycle nearest the target.'+
    (cluster?' Midpoint uses onset times only. Symmetric initial phases can force a centered result.':'');
  $('edit').href='../gl06/index.html#'+encodeURIComponent(JSON.stringify(run.p));
  View.draw(Score.fromPlan(run));View.seek(run.events[0].start);
}
function reset(){p={...presets[$('preset').selectedIndex]}; update()}
$('preset').onchange=$('reset').onclick=reset;
$('animate').onclick=()=>{
  cancelAnimationFrame(anim); const start=performance.now();
  function step(){
    const t=Math.min(p.settle,Math.round((performance.now()-start)/3));clocks(t);
    if(t<p.settle)anim=requestAnimationFrame(step);
  }
  step();
};
$('phases').onclick=()=>{
  const names=run.ms.length===2?['V','C1','C2']:['V','C1'];
  download('phase.csv',['time_ms,'+names.map(n=>n+'_rad').join(',')+','+names.map(n=>n+'_rad_s').join(','),
    ...run.rows.map(r=>[r.t,...r.x,...r.v].join(','))].join('\n'));
};
View.load=data=>{
  if(!data.origin||JSON.stringify(Planner.plan(data.origin).events)!==JSON.stringify(data.events))
    throw Error('Use the score editor to open edited or manual scores.');
  p=data.origin;$('preset').selectedIndex=p.mode==='cluster'?0:p.target===180?2:p.detune?3:1;
  update();
};
reset();

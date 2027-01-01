'use strict';
const el=id=>document.getElementById(id);
const fields=['lag','duration','cost'];
const chart=el('chart');
let p,result;
function inspect(){
  const r=result.rows[+el('time').value]; Motion.follow(r.t);
  el('read').textContent=r.t+' ms   ·   Lip closure '+r.lip.toFixed(2)+'   ·   Tongue tip '+r.tip.toFixed(2)+
    '   ·   Jaw '+r.jaw.toFixed(2)+'   ·   Fixed '+r.fixed.toFixed(2)+'   ·   Refit '+r.fit.toFixed(2);
  const a=MotionBridge.moving(r.lip,r.tip),b=MotionBridge.moving(r.freeLip,r.freeTip);
  const width=el('tube').clientWidth;
  el('tube').innerHTML=[a,b].map((m,i)=>{
    const points=m.rows.map(v=>((v.i+.5)*width/m.rows.length)+','+(81-v.area*.14)).join(' ');
    return '<polyline fill="none" stroke-width="2.4" stroke="'+(i?'var(--violet,#5544b0)':'var(--accent,#006c68)')+'" stroke-dasharray="'+(i?'7 4':'none')+'" points="'+points+'"/>';
  }).join('');
  el('aperture').textContent='Lip gap · controlled '+a.rows.at(-1).gap.toFixed(2)+' mm · released '+b.rows.at(-1).gap.toFixed(2)+' mm';
  el('read').textContent+='   ·   Released jaw '+r.freeJaw.toFixed(2);
  el('marker').setAttribute('transform','translate('+x(r.t)+' 0)');
}
const x=t=>44+t*(chart.clientWidth-58)/600;
function draw(){
  const width=chart.clientWidth;
  const teal='var(--accent,#006c68)',rose='var(--rose,#953b61)',gold='var(--gold,#875100)';
  const label=(x,y,s)=>'<text x="'+x+'" y="'+y+'" fill="var(--mute,#435e5e)" font-size="12">'+s+'</text>';
  let svg='';
  for(let t=0;t<=600;t+=width<450?150:100){
    svg+='<path d="M'+x(t)+' 5V350" stroke="var(--grid,#dde6e2)"/>'+label(x(t)-9,367,t);
  }
  svg+=label(1,367,'ms');
  for(const [name,start,y,color] of [['Lips',120,8,teal],['Tip',120+p.lag,33,rose]]){
    svg+=label(0,y+13,name)+'<rect x="'+x(start)+'" y="'+y+'" width="'+(x(p.duration)-44)+'" height="16" rx="3" fill="'+color+'"/>';
  }
  function plot(base,max,title,series){
    svg+=label(0,base-110,title);
    for(const v of [0,max/2,max]){
      const y=base-98*v/max;
      svg+=label(3,y+4,v)+'<path d="M44 '+y+'H'+x(600)+'" stroke="var(--grid,#dce5e1)"/>';
    }
    for(const [key,color,dash] of series){
      const points=result.rows.map(r=>x(r.t).toFixed(2)+','+(base-98*r[key]/max).toFixed(2)).join(' ');
      svg+='<polyline fill="none" stroke="'+color+'" stroke-width="2.5" stroke-dasharray="'+dash+'" points="'+points+'"/>';
    }
  }
  plot(190,6,'Lip closure and tip elevation (mm)',[['lip',teal,'none'],['tip',rose,'none']]);
  plot(350,Math.ceil(Math.max(...result.rows.flatMap(r=>[r.jaw,r.fit,r.fixed,r.freeJaw]))*2)/2,
    'Jaw displacement (mm)',[['jaw',teal,'none'],['freeJaw','var(--violet,#5544b0)','11 4'],['fixed',rose,'7 5'],['fit',gold,'2 4']]);
  chart.setAttribute('height',378);
  chart.innerHTML=svg+'<path id="marker" d="M0 0V350" stroke="var(--ink,#183b3c)"/>';
  inspect();
}
function update(){
  sound.stop();
  p=Object.fromEntries(fields.map(k=>[k,+el(k).value]));
  p.neutralOmega=+el('neutral').value;
  result=sharedJaw(p);
  Motion.set({...MotionData.sharing(result.rows),time:+el('time').value,stop:()=>sound.stop(),
    seek:t=>{el('time').value=t;inspect()},
    audio:()=>sound.samples(false)});
  el('difference').textContent='Released vs always controlled · '+result.controllerRMSE.toFixed(3)+' mm jaw RMSE';
  for(const k of fields) el('o'+k).textContent=(k==='lag'&&p.lag>0?'+':'')+p[k]+(k==='cost'?'':' ms');
  for(const button of document.querySelectorAll('[data-lag]')) button.setAttribute('aria-pressed',+button.dataset.lag===p.lag);
  el('overlap').textContent=result.overlap+' ms';
  el('fixed').textContent=result.fixedRMSE.toFixed(3)+' mm';
  el('fit').textContent=result.fitRMSE.toFixed(3)+' mm';
  el('insight').textContent=p.lag===0?'Both movements have the same shape. A single refitted share reproduces the jaw exactly. Now stagger the onsets.':'With staggered onsets, the tip and lips reach their targets at different times. A single lip share misses part of the jaw movement.';
  el('shares').textContent='Fixed jaw share of closure: '+(1/(1+2*p.cost)).toFixed(4)+'. Refitted share: '+result.share.toFixed(4)+'.';
  el('status').textContent='';
  draw();
}
el('neutral').onchange=update;
for(const k of fields) el(k).oninput=update;
for(const button of document.querySelectorAll('[data-lag]')) button.onclick=()=>{el('lag').value=button.dataset.lag;update()};
el('time').oninput=()=>{sound.stop();inspect()};
chart.onpointerdown=e=>{
  sound.stop();
  el('time').value=Math.max(0,Math.min(600,Math.round(600*(e.clientX-chart.getBoundingClientRect().left-44)/(chart.clientWidth-58))));
  inspect();
};
window.onresize=draw;
el('reset').onclick=()=>{sound.restore();el("neutral").value=40;for(const k of [...fields,'time']) el(k).value=el(k).defaultValue;update()};
function download(ext,data){
  const a=document.createElement('a');
  a.download='DANCE-GL03.'+ext;
  a.href=URL.createObjectURL(new Blob([data],{type:ext==='csv'?'text/csv':'application/json'}));
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),2000);
}
el('csv').onclick=()=>download('csv',jawCSV(p));
el('save').onclick=()=>download('json',JSON.stringify({version:DANCE_VERSION,model:'GL-03/2',audio:sound.settings(),parameters:p,cursor_ms:+el('time').value},null,2));
el('open').onclick=()=>el('file').click();
el('file').onchange=async()=>{
  const file=el('file').files[0];
  if(!file)return;
  try{
    if(file.size>20000)throw Error();
    const {model,audio,parameters:q,cursor_ms:t}=JSON.parse(await file.text());
    if(!['GL-03/1','GL-03/2'].includes(model)||!Number.isInteger(t)||t<0||t>600||!fields.every(k=>Number.isInteger(q[k])))throw Error();
    sharedJaw(q);
    el('neutral').value=q.neutralOmega??40;
    sound.restore(audio);
    for(const k of fields)el(k).value=q[k];
    el('time').value=t;
    update();
  }catch{el('status').textContent='Invalid jaw-sharing run. Settings unchanged.'}
  el('file').value='';
};
const sound=soundPanel({
  lab:'GL03', comparison:'Released',
  note:'Trial = always controlled. Both previews use the same vocal tract geometry. The upper plot shows controlled tasks.',
  frames:other=>result.rows.map(r=>other?DanceAudio.proxy(r.freeLip,r.freeTip):DanceAudio.proxy(r.lip,r.tip)),
  voices:(other,hz)=>TractVoice.gaps(result.rows.map(r=>(other?MotionBridge.moving(r.freeLip,r.freeTip):MotionBridge.moving(r.lip,r.tip)).rows.map(r=>r.gap)),MotionBridge.walls,MotionBridge.areaAt,hz),
  seek:t=>{el('time').value=t;inspect()}
});
update();

{ // Pushing the jaw
  const at=id=>document.getElementById(id),cell='padding:9px 12px 9px 0;text-align:left;vertical-align:top;border-bottom:1px solid var(--grid,#d6ded9)';
  const show=()=>{
    const d=+at('pushBy').value,mm=x=>x?'+'+x.toFixed(2)+' mm':'0';at('opushBy').textContent=d+' mm';
    at('pushTable').innerHTML='<thead><tr>'+['Sound made with','Controller','Lips close further','Tongue tip rises further'].map(x=>'<th style="'+cell+'">'+x+'</th>').join('')+'</tr></thead><tbody>'+
      [['tip','Tongue tip, as in /d/'],['lip','Lips, as in /b/']].flatMap(([g,name])=>[['always','Always controlled'],['released','Released']].map(([c,label])=>{const r=pushJaw(c,g,d);
        return '<tr>'+[name,label,mm(r.upper+r.lower),mm(r.tongue)].map(x=>'<td style="'+cell+'">'+x+'</td>').join('')+'</tr>'})).join('')+'</tbody>';
  };
  at('pushBy').oninput=show;show();
  at('pushText').innerHTML='<a href="https://doi.org/10.1121/1.398223">Shaiman (1989)</a> pushed the jaws of six speakers. During /ædæ/, a tongue tip sound, five showed no reaction in the lips. During /æbæ/, the lips or jaw made up for the push. That pattern fits the released controller. The comparison is ours, from the paper’s abstract. It looks only at where the parts settle, not at how fast they react.';
}

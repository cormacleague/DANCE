'use strict';
const el=id=>document.getElementById(id);
const fields=['lag','duration','cost'];
const chart=el('chart');
let p,result;
function inspect(){
  const r=result.rows[+el('time').value];
  el('read').textContent=r.t+' ms   ·   Lip closure '+r.lip.toFixed(2)+'   ·   Tongue tip '+r.tip.toFixed(2)+
    '   ·   Jaw raising '+r.jaw.toFixed(2)+'   ·   Fixed share '+r.fixed.toFixed(2)+'   ·   Refitted share '+r.fit.toFixed(2)+' mm';
  el('marker').setAttribute('transform','translate('+x(r.t)+' 0)');
}
const x=t=>44+t*(chart.clientWidth-58)/600;
function draw(){
  const width=chart.clientWidth;
  const teal='#006c68',rose='#953b61',gold='#875100';
  const label=(x,y,s)=>'<text x="'+x+'" y="'+y+'" fill="#435e5e" font-size="12">'+s+'</text>';
  let svg='';
  for(let t=0;t<=600;t+=width<450?150:100){
    svg+='<path d="M'+x(t)+' 5V350" stroke="#dde6e2"/>'+label(x(t)-9,367,t);
  }
  svg+=label(1,367,'ms');
  for(const [name,start,y,color] of [['Lips',120,8,teal],['Tongue',120+p.lag,33,rose]]){
    svg+=label(0,y+13,name)+'<rect x="'+x(start)+'" y="'+y+'" width="'+(x(p.duration)-44)+'" height="16" rx="3" fill="'+color+'"/>';
  }
  function plot(base,max,title,series){
    svg+=label(0,base-110,title);
    for(const v of [0,max/2,max]){
      const y=base-98*v/max;
      svg+=label(3,y+4,v)+'<path d="M44 '+y+'H'+x(600)+'" stroke="#dce5e1"/>';
    }
    for(const [key,color,dash] of series){
      const points=result.rows.map(r=>x(r.t).toFixed(2)+','+(base-98*r[key]/max).toFixed(2)).join(' ');
      svg+='<polyline fill="none" stroke="'+color+'" stroke-width="2.5" stroke-dasharray="'+dash+'" points="'+points+'"/>';
    }
  }
  plot(190,6,'Lip closure and tongue tip raising (mm)',[['lip',teal,'none'],['tip',rose,'none']]);
  plot(350,Math.ceil(Math.max(...result.rows.flatMap(r=>[r.jaw,r.fit,r.fixed]))*2)/2,
    'Jaw raising (mm)',[['jaw',teal,'none'],['fixed',rose,'7 5'],['fit',gold,'2 4']]);
  chart.setAttribute('height',378);
  chart.innerHTML=svg+'<path id="marker" d="M0 0V350" stroke="#183b3c"/>';
  inspect();
}
function update(){
  sound.stop();
  p=Object.fromEntries(fields.map(k=>[k,+el(k).value]));
  result=sharedJaw(p);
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
for(const k of fields) el(k).oninput=update;
for(const button of document.querySelectorAll('[data-lag]')) button.onclick=()=>{el('lag').value=button.dataset.lag;update()};
el('time').oninput=()=>{sound.stop();inspect()};
chart.onpointerdown=e=>{
  sound.stop();
  el('time').value=Math.round(600*(e.clientX-chart.getBoundingClientRect().left-44)/(chart.clientWidth-58));
  inspect();
};
window.onresize=draw;
el('reset').onclick=()=>{sound.restore();for(const k of [...fields,'time']) el(k).value=el(k).defaultValue;update()};
function download(ext,data){
  const a=document.createElement('a');
  a.download='DANCE-GL03.'+ext;
  a.href=URL.createObjectURL(new Blob([data],{type:ext==='csv'?'text/csv':'application/json'}));
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),2000);
}
el('csv').onclick=()=>download('csv',jawCSV(p));
el('save').onclick=()=>download('json',JSON.stringify({model:'GL-03/1',audio:sound.settings(),parameters:p,cursor_ms:+el('time').value},null,2));
el('open').onclick=()=>el('file').click();
el('file').onchange=async()=>{
  const file=el('file').files[0];
  if(!file)return;
  try{
    if(file.size>20000)throw Error();
    const {model,audio,parameters:q,cursor_ms:t}=JSON.parse(await file.text());
    if(model!=='GL-03/1'||!Number.isInteger(t)||t<0||t>600||!fields.every(k=>Number.isInteger(q[k])))throw Error();
    sharedJaw(q);
    sound.restore(audio);
    for(const k of fields)el(k).value=q[k];
    el('time').value=t;
    update();
  }catch{el('status').textContent='Invalid GL-03 run. Settings unchanged.'}
  el('file').value='';
};
const sound=soundPanel({
  lab:'GL03', comparison:'Synchronous',
  note:'Voiced preview from lip and tip motion. Jaw cost alone leaves both unchanged.',
  frames:other=>(other?sharedJaw({...p,lag:0}):result).rows.map(r=>DanceAudio.proxy(r.lip,r.tip)),
  seek:t=>{el('time').value=t;inspect()}
});
update();

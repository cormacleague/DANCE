'use strict';
const $=id=>document.getElementById(id);
const {people,native,defaults,bounds,run,check,csv,version,doi}=Setting;
let p={...defaults}, trial, animation, resume=false;
const labels={common:'Shared half-time',tip:'Tip half-time',lip:'Lip half-time',delay:'Lip onset delay',pause:'Pause duration'};
const models={step:'Instantaneous',shared:'Shared',distributed:'Independent'};
const fixed=n=>n.toFixed(2), signed=n=>(n>0?'+':'')+fixed(n);
const line=(x,y,u,v,stroke='var(--grid,#cedbd5)',dash='')=>'<line x1="'+x+'" y1="'+y+'" x2="'+u+'" y2="'+v+'" stroke="'+stroke+'" stroke-dasharray="'+dash+'"/>';
const text=(x,y,s,anchor='middle')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'">'+s+'</text>';
const X=t=>50+570*(t+250)/1850;
const Y=q=>171-145*q;
function curve(points,color,dash=''){
  return '<polyline points="'+points.join(' ')+'" fill="none" stroke="'+color+'" stroke-width="3" stroke-dasharray="'+dash+'"/>';
}
for(const [id,data] of Object.entries(people)){
  $('speaker').add(new Option('#'+id,id));
  $('all').insertAdjacentHTML('beforeend','<tr><td><button data-id="'+id+'">#'+id+'</button></td>'+
    data.map(a=>'<td>'+signed(a[0]-a[2])+(a[4]?' *':'')+'</td>').join('')+'<td>'+native[id]+'</td></tr>');
}
for(const b of document.querySelectorAll('[data-id]'))b.onclick=()=>{p.speaker=+b.dataset.id;render()};
for(const [k,[min,max]] of Object.entries(bounds)){
  $('fields').insertAdjacentHTML('beforeend','<label id="field'+k+'" for="'+k+'"><output id="o'+k+'"></output>'+labels[k]+
    '<input type="range" min="'+min+'" max="'+max+'" step="1" id="'+k+'"></label>');
  $(k).oninput=()=>{p[k]=+$(k).value;render(k==='pause'?p.pause:+$('seek').value)};
}
function stop(){
  cancelAnimationFrame(animation);animation=null;resume=false;$('play').textContent='Play';
}
function render(t=p.pause){
  stop();trial=run(p);$('status').textContent='';
  $('speaker').value=p.speaker;$('direction').selectedIndex=+p.reverse;$('model').value=p.model;
  for(const b of document.querySelectorAll('[data-id]'))b.setAttribute('aria-pressed',+b.dataset.id===p.speaker);
  $('measures').innerHTML=people[p.speaker].map(([en,se,fr,sf,sig],i)=>
    '<div class="measure"><b class="'+(i?'lip':'tip')+'">'+(i?'Lower-lip protrusion':'Tongue-tip height')+'</b>'+
    '<div><small>Québécois French</small>'+fixed(fr)+' ± '+fixed(sf)+'</div><div><small>Canadian English</small>'+fixed(en)+' ± '+fixed(se)+
    '</div><div><b>'+signed(en-fr)+' mm</b><small>'+(sig?'Reported p < .05':'Not significant')+'</small></div></div>').join('');
  $('native').textContent='Listeners took speaker '+p.speaker+' for a native speaker of '+
    {Both:'both languages',Neither:'neither language','French only':'French only','English only':'English only'}[native[p.speaker]]+'.';
  const weak=people[p.speaker].map((a,i)=>a[4]?'':(i?'lower lip':'tongue tip')+' ('+fixed(Math.abs(a[0]-a[2]))+' mm)').filter(Boolean);
  $('weak').textContent=weak.length?'Not significant for this speaker: '+weak.join(' and ')+
    '. The plots stretch this change to 0–100%, so it looks larger than the evidence supports.':'';
  for(const k in bounds){
    $(k).value=p[k];$('o'+k).textContent=p[k]+' ms';
    $('field'+k).style.display=k==='pause'||(k==='common'?p.model==='shared':p.model==='distributed')?'':'none';
  }
  $('assume').textContent={step:'Both coordinates change at the cue. This is an idealized limit.',shared:'Both coordinates reach halfway together.',distributed:'The tip starts at the cue. A negative delay starts the lip earlier.'}[p.model]+' The pause sets the observation window.';
  const end=trial.rows[p.pause+250];
  $('predictions').innerHTML=Object.entries(models).map(([m,label])=>'<tr class="'+(m===p.model?'selected':'')+'"><td>'+label+'</td><td>'+
    fixed(end[m+'_tip_mm'])+'</td><td>'+fixed(end[m+'_lip_mm'])+'</td></tr>').join('');
  let chart='<rect x="'+X(0)+'" y="26" width="'+(X(p.pause)-X(0))+'" height="145" fill="var(--highlight,#f6e8d6)"/>';
  for(const q of [0,.5,1])chart+=line(50,Y(q),620,Y(q))+text(44,Y(q)+5,q*100+'%','end');
  for(const x of [-250,0,400,800,1200,1600])chart+=text(X(x),194,x);
  chart+=line(X(0),20,X(0),177,'var(--gold,#76552d)','4 4')+text(X(0),14,'Cue')+text(620,214,'ms','end');
  const key=k=>p.model+'_'+k+'_fraction';
  for(const k of ['tip','lip']){
    const points=trial.rows.filter(r=>r.time_ms%5===0||r.time_ms===-1).map(r=>X(r.time_ms)+','+Y(r[key(k)]));
    chart+=curve(points,k==='lip'?'var(--rose,#aa3c63)':'var(--accent,#00796d)',k==='lip'?'6 6':'');
  }
  $('chart').innerHTML=chart+'<path id="cursor" stroke="var(--ink,#163d40)" stroke-width="2" d="M0 22V175"/>';
  const [a,b]=people[p.speaker];
  const xy=(tip,lip)=>[65+220*(lip-Math.min(b[0],b[2]))/Math.abs(b[0]-b[2]),199-158*(tip-Math.min(a[0],a[2]))/Math.abs(a[0]-a[2])];
  const en=xy(a[0],b[0]),fr=xy(a[2],b[2]);
  let path=text(6,16,'Tip height (mm)','start')+text(178,249,'Lip protrusion (mm)')+line(55,29,55,211)+line(55,211,302,211);
  for(const [x,y] of [fr,en]){
    path+=text(x,230,fixed(x===65?Math.min(b[0],b[2]):Math.max(b[0],b[2])))+
      text(49,y+4,fixed(y<100?Math.max(a[0],a[2]):Math.min(a[0],a[2])),'end');
  }
  if(p.model!=='step')path+=curve(trial.rows.filter(r=>r.time_ms%5===0).map(r=>xy(r[p.model+'_tip_mm'],r[p.model+'_lip_mm']).join(',')),'var(--accent,#287f75)');
  path+=line(...fr,...en,'var(--violet,#5a526c)','5 4');
  for(const [name,[x,y]] of [['FR',fr],['EN',en]]){
    path+='<circle cx="'+x+'" cy="'+y+'" r="4" fill="var(--ink,#183936)"/>'+text(x+(x<100?18:-18),y+(y<100?-10:-13),name);
  }
  if(p.speaker===21)path+='<path d="M65 34l7 7 -7 7 -7 -7Z" fill="var(--rose,#a64464)"/>'+text(78,46,'Mixed reference','start');
  $('path').innerHTML=path+'<circle id="dot" r="8" fill="#e2a13a" fill-opacity=".7" stroke="var(--gold,#593914)" stroke-width="2"/>';
  trial.xy=xy;
  Motion.set({...MotionData.setting(trial,people),time:t,seek,stop});
  seek(t);
}
function seek(t){
  Motion.follow(t);
  $('seek').value=t;const r=trial.rows[t+250];
  $('time').textContent=t+' ms';
  $('cursor').setAttribute('transform','translate('+X(t)+' 0)');
  const v=k=>r[p.model+'_'+k];
  const [x,y]=trial.xy(v('tip_mm'),v('lip_mm'));
  $('dot').setAttribute('cx',x);$('dot').setAttribute('cy',y);
  $('values').innerHTML=['tip','lip'].map((k,i)=>'<div><b class="'+k+'">'+(i?'Lower lip':'Tongue tip')+'</b><strong>'+
    fixed(v(k+'_mm'))+' mm</strong><small>'+ (100*v(k+'_fraction')).toFixed(1)+'% complete</small></div>').join('');
  const d=100*(v('tip_fraction')-v('lip_fraction'));
  $('result').textContent=Math.abs(d)<.05?'Both coordinates have completed the same fraction to within 0.05 percentage points.':
    (d>0?'The tongue tip':'The lower lip')+' leads by '+Math.abs(d).toFixed(1)+' percentage points of progress.';
}
$('speaker').onchange=()=>{p.speaker=+$('speaker').value;render()};
$('direction').onchange=()=>{p.reverse=!!$('direction').selectedIndex;render()};
$('model').onchange=()=>{p.model=$('model').value;render(+$('seek').value)};
$('play').onclick=()=>{
  if(animation!==null){stop();resume=true;return}
  const start=performance.now();$('play').textContent='Pause';
  const initial=resume?+$('seek').value:-250;resume=false;
  function frame(){
    const t=Math.min(1600,initial+Math.floor((performance.now()-start)/3));
    seek(t); if(t===1600)stop();else animation=requestAnimationFrame(frame);
  }
  frame();
};
$('seek').oninput=e=>{stop();resume=true;seek(+e.target.value)};
$('chart').onclick=e=>{
  const box=$('chart').getBoundingClientRect();
  stop();seek(Math.max(-250,Math.min(1600,Math.round(((e.clientX-box.left)*640/box.width-50)*1850/570-250))));
};
$('jump').onclick=()=>{stop();seek(p.pause)};
$('reset').onclick=()=>{p={...defaults};render()};
$('example').onclick=()=>{p={...defaults};render();$('chart').scrollIntoView({block:'center'})};
function download(ext,data){
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob([data],{type:ext==='csv'?'text/csv':'application/json'}));
  link.download='dance-setting-'+p.speaker+'.'+ext;link.click();setTimeout(()=>URL.revokeObjectURL(link.href),3000);
}
$('csv').onclick=()=>download('csv',csv(trial));
$('save').onclick=()=>download('json',JSON.stringify({schema:version,doi,p,time:+$('seek').value},null,2));
$('open').onclick=()=>$('file').click();
$('file').onchange=async e=>{
  try{
    const f=e.target.files[0];if(!f)return;
    if(f.size>10000)throw Error('Run exceeds 10 KB');
    const d=JSON.parse(await f.text());
    if(d.schema!==version||d.doi!==doi||!Number.isInteger(d.time)||d.time< -250||d.time>1600)throw Error('Invalid run');
    p=check(d.p);render(d.time);
  }catch(error){$('status').textContent=error.message}
  finally{e.target.value=''}
};
render();

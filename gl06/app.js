'use strict';
let score,original,source='',index=0,undo=[],redo=[];
const snapshot=()=>({score:structuredClone(score),index});
function record(before){
  undo.push(before); if(undo.length>100)undo.shift();
  redo=[]; message('');
}
function render(span=0){
  const e=score.events[index];
  $('which').textContent=(index+1)+' of '+score.events.length;
  const was=original.events[index];
  for(const k of ['track','start','duration','target']){
    $(k).value=e[k];
    $(k).parentElement.classList.toggle('edited',$('compare').checked&&!!was&&was.track===e.track&&was[k]!==e[k]);
  }
  $('target').max=Score.tracks[e.track][1];
  $('duration').max=1800-e.start;
  $('start').max=1800-e.duration;
  $('undo').disabled=!undo.length; $('redo').disabled=!redo.length;
  $('remove').disabled=score.events.length===1;
  $('copy').disabled=$('add').disabled=score.events.length===48;
  const edited=JSON.stringify(score.events)!==JSON.stringify(original.events);
  $('origin').textContent=$('origin').title=(source?source+' · ':'')+(score.origin?'Coordination '+score.origin.mode+', '+score.origin.hz+' Hz':'Manual score');
  $('state').textContent=edited?'Edited':'As opened';
  $('restore').hidden=!edited;
  View.draw(score,index,bind,span,$('compare').checked?original:null);
}
$('compare').onchange=()=>render();
function edit(change){
  const before=snapshot();
  try{
    change(score.events[index]); score=Score.check(score); record(before);
  }catch{({score,index}=before);message('Check the integer values. All gestures must fit within 0–1800 ms and the track range.')}
  render();
}
function bind(b,i,span){
  b.dataset.event=i;
  b.onclick=e=>{if(e.detail===0){index=i;render();focusBlock()}};
  b.onkeydown=e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
    e.preventDefault(); index=i;
    edit(g=>g[e.shiftKey?'duration':'start']+=(e.key==='ArrowLeft'?-1:1)*+$('snap').value);
    focusBlock();
  };
  b.onpointerdown=e=>{
    if(e.button!==0||!e.isPrimary)return;
    e.preventDefault();
    const before=snapshot(), g=score.events[i], width=b.parentElement.clientWidth;
    const resize=e.target.tagName==='I', key=resize?'duration':'start', start=g[key];
    const snap=+$('snap').value;
    index=i;
    const timeline=$('timeline');
    timeline.setPointerCapture(e.pointerId);
    render(span);
    timeline.onpointermove=ev=>{
      const delta=Math.round((ev.clientX-e.clientX)*span/width/snap)*snap;
      g[key]=Math.min(resize?1800-g.start:1800-g.duration,Math.max(resize?10:0,start+delta));
      render(span);
    };
    timeline.onpointerup=timeline.onpointercancel=ev=>{
      timeline.onpointermove=timeline.onpointerup=timeline.onpointercancel=null;
      if(ev.type==='pointercancel')({score,index}=before);
      else if(g[key]!==start)record(before);
      render();focusBlock();
    };
  };
}
function focusBlock(){document.querySelector('[data-event="'+index+'"]').focus({preventScroll:true})}
for(const key of ['track','duration','start','target'])$(key).onchange=()=>edit(e=>{
  e[key]=key==='track'?$(key).value:$(key).valueAsNumber;
  if(key==='track')e.target=Math.min(e.target,Score.tracks[e.track][1]);
});
for(const b of document.querySelectorAll('[data-step]'))b.onclick=()=>{
  const k=b.dataset.step,v=score.events[index][k]+b.value*(k==='target'?1:+$('snap').value);
  const next=Math.max(+$(k).min,Math.min(+$(k).max,v));
  if(next!==score.events[index][k])edit(g=>g[k]=next);
};
for(const name of ['undo','redo'])$(name).onclick=()=>{
  const back=name==='undo'; (back?redo:undo).push(snapshot());
  ({score,index}=(back?undo:redo).pop()); render();
};
$('restore').onclick=()=>edit(()=>{score=structuredClone(original); index=0});
$('remove').onclick=()=>edit(()=>{score.events.splice(index,1);index=Math.min(index,score.events.length-1)});
$('copy').onclick=()=>edit(g=>{
  score.events.push({...g,start:Math.min(1800-g.duration,g.start+g.duration+20)});index=score.events.length-1;
});
$('add').onclick=()=>edit(g=>{
  score.events.push({track:g.track,start:Math.min(1700,+$('seek').value),duration:100,target:6});
  index=score.events.length-1;
});
View.load=(data,name='')=>{
  source=name; score=data; original=structuredClone(data); index=0; undo=[]; redo=[]; render();View.seek(score.events[0].start);
};
function openPlan(){
  try{
    const p=location.hash?JSON.parse(decodeURIComponent(location.hash.slice(1))):Planner.defaults;
    View.load(Score.fromPlan(Planner.plan(p)));
  }catch{View.load(Score.fromPlan(Planner.plan(Planner.defaults)));message('Invalid planning link. Showing default score.')}
}
openPlan(); window.onhashchange=openPlan;

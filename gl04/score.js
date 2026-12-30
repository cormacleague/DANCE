'use strict';
// Editable gestural score for the vocal tract page. The lanes, dragging and history follow
// the score editor (gl06), but the gestures belong to the score engine. See docs/tract-link.md.
const ScoreEditor=(()=>{
  const STEP=5, SHORTEST=20, LONGEST=3000;
  const names={LC:'Lips',TBH:'Tongue height',TBF:'Tongue front',TTE:'Tongue tip',GLW:'Glottis'};
  const colors={LC:'var(--accent)',TBH:'var(--gold)',TBF:'var(--violet,#7a4a9a)',TTE:'var(--rose,#953b61)',GLW:'var(--mute)'};
  // Displacement limits in mm. Negative values open the lips or move the tongue down or back.
  const limits={LC:[-6,14],TBH:[-12,12],TBF:[-12,12],TTE:[-5,14],GLW:[0,12]};
  const range=(task,target=0)=>{const [a,b]=limits[task]??[-20,20];return [Math.min(a,target),Math.max(b,target)]};
  const blank=score=>({...structuredClone(score),title:'Blank score',gestures:[]});
  const $=id=>document.getElementById(id);
  const copy=x=>structuredClone(x);
  // apply(score, preview) runs a score and shows it, or throws and leaves the page unchanged.
  function attach({apply,message}){
    let score,original,locked,pick=0,undo=[],redo=[],pending=0;
    const shape=s=>JSON.stringify([s.gestures,s.duration_ms]);
    const edited=()=>shape(score)!==shape(original);
    const snapshot=()=>({score:copy(score),pick});
    const last=()=>score.duration_ms;
    function open(next,first,why=''){
      score=copy(next);original=copy(first);locked=why;undo=[];redo=[];
      pick=Math.max(0,Math.min(pick,score.gestures.length-1));draw();
    }
    function commit(before,change){
      try{
        change?.();
        apply(copy(score),false);
        if(JSON.stringify(score)!==JSON.stringify(before.score)){undo.push(before);if(undo.length>100)undo.shift();redo=[]}
        message('');
      }catch(e){
        ({score,pick}=before);apply(copy(score),false);
        message('That change is not possible. '+e.message+'.');
      }
      draw();
    }
    const edit=change=>commit(snapshot(),()=>change(score.gestures[pick]));
    // One preview per drawn frame, however fast the pointer moves.
    function preview(){
      if(pending)return;
      pending=requestAnimationFrame(()=>{pending=0;try{apply(copy(score),true);message('')}catch(e){message(e.message+'.')}});
    }
    function place(g,on,duration){
      duration=Math.max(SHORTEST,Math.min(last(),Math.round(duration)));
      g.on=Math.max(0,Math.min(last()-duration,Math.round(on)));
      g.off=g.on+duration;g.ramp=Math.min(g.ramp,duration/2);
    }
    const nudge=(g,by,resize)=>resize?place(g,g.on,Math.min(last()-g.on,g.off-g.on+by)):place(g,g.on+by,g.off-g.on);
    const label=g=>{
      const was=original.gestures.find(o=>o.id===g.id);
      return was&&was.target===g.target&&was.task===g.task?g.id.replace(/^[a-z]+_/i,'').replace(/_/g,' '):g.target+' mm';
    };
    function lanes(){
      const box=$('lanes'),end=last(),wide=box.clientWidth-94;
      const shown=score.tasks.filter(t=>!locked||score.gestures.some(g=>g.task===t.id));
      box.replaceChildren(...shown.map(task=>{
        const lane=document.createElement('div'),levels=[],name=names[task.id]??task.id;
        lane.className='lane';lane.innerHTML='<span></span><div></div>';lane.firstChild.textContent=name;
        const row=lane.lastChild,pos=(on,off)=>'left:'+100*on/end+'%;width:'+100*(Math.min(end,off)-on)/end+'%;';
        score.gestures.map((g,i)=>[g,i]).filter(([g])=>g.task===task.id).sort(([a],[b])=>a.on-b.on).forEach(([g,i])=>{
          let level=levels.findIndex(t=>t<=g.on+1e-6);
          if(level<0)level=levels.length;
          levels[level]=g.off;
          const top='top:'+(3+level*26)+'px;',was=original.gestures.find(o=>o.id===g.id);
          if(i===pick&&was&&was.task===g.task&&(Math.abs(was.on-g.on)>.5||Math.abs(was.off-g.off)>.5))
            row.insertAdjacentHTML('beforeend','<div class="was" title="Original timing" style="'+top+pos(was.on,was.off)+'"></div>');
          const b=document.createElement('button'),length=Math.round(g.off-g.on);
          b.className='gesture'+(i===pick?' picked':'');b.dataset.gesture=i;
          b.style.cssText='--c:'+(colors[task.id]??'var(--accent)')+';'+top+pos(g.on,g.off);
          b.title=name+' · '+label(g)+' · '+Math.round(g.on)+' ms · '+length+' ms long · '+g.target+' mm';
          b.setAttribute('aria-label',b.title);b.setAttribute('aria-pressed',i===pick);
          const text=label(g);b.textContent=wide*length/end>text.length*7+16?text:'';
          if(!locked)b.append(document.createElement('i'));
          bind(b,i,wide);row.append(b);
        });
        row.style.height=6+26*Math.max(1,levels.length)+'px';
        return lane;
      }));
    }
    const focus=()=>$('lanes').querySelector('[data-gesture="'+pick+'"]')?.focus({preventScroll:true});
    function bind(b,i,wide){
      b.onclick=e=>{if(e.detail===0||locked){pick=i;draw();focus()}};
      if(locked)return;
      b.onkeydown=e=>{
        if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();pick=i;remove();focus();return}
        if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
        e.preventDefault();pick=i;edit(g=>nudge(g,e.key==='ArrowLeft'?-STEP:STEP,e.shiftKey));focus();
      };
      b.onpointerdown=e=>{
        if(e.button!==0||!e.isPrimary)return;
        e.preventDefault();pick=i;
        const before=snapshot(),g=score.gestures[i],from={...g},resize=e.target.tagName==='I',box=$('lanes');
        let moved=false;
        box.setPointerCapture(e.pointerId);draw();
        box.onpointermove=ev=>{
          const by=(ev.clientX-e.clientX)*last()/wide;
          if(!moved&&Math.abs(ev.clientX-e.clientX)<3)return;
          moved=true;Object.assign(g,from);
          const snap=v=>Math.round(v/STEP)*STEP;
          if(resize)place(g,from.on,Math.min(last()-from.on,snap(from.off+by)-from.on));else place(g,snap(from.on+by),from.off-from.on);
          draw();preview();
        };
        box.onpointerup=box.onpointercancel=ev=>{
          box.onpointermove=box.onpointerup=box.onpointercancel=null;
          cancelAnimationFrame(pending);pending=0;
          if(ev.type==='pointercancel')({score,pick}=before);
          if(moved)commit(before);else draw();
          focus();
        };
      };
    }
    function draw(){
      const g=score.gestures[pick],off=!g||!!locked;
      lanes();
      $('gestureName').textContent=g?(names[g.task]??g.task)+' · '+label(g)+(g.task==='GLW'?'. No effect on the picture or sound yet.':''):'No gesture selected';
      for(const id of ['gTask','gOn','gLong','gTarget','gOmega','gCopy','gRemove'])$(id).disabled=off;
      $('gAdd').disabled=$('gLength').disabled=!!locked;
      $('gTask').replaceChildren(...score.tasks.map(t=>new Option(names[t.id]??t.id,t.id)));
      if(g){
        const [lo,hi]=range(g.task,g.target);
        $('gTask').value=g.task;$('gOn').value=Math.round(g.on);$('gLong').value=Math.round(g.off-g.on);
        $('gTarget').min=lo;$('gTarget').max=hi;$('gTarget').value=g.target;$('gOmega').value=g.omega;
      }else for(const id of ['gOn','gLong','gTarget','gOmega'])$(id).value='';
      $('gLength').value=last();
      $('undo').disabled=!undo.length;$('redo').disabled=!redo.length;
      $('state').hidden=$('restore').hidden=!edited();
      $('locked').textContent=locked;
    }
    const fresh=()=>{let n=1;while(score.gestures.some(g=>g.id==='added'+n))n++;return 'added'+n};
    function remove(){commit(snapshot(),()=>{score.gestures.splice(pick,1);pick=Math.max(0,Math.min(pick,score.gestures.length-1))})}
    const number=(id,set)=>{$(id).onchange=()=>{
      const v=$(id).valueAsNumber;
      if(!Number.isFinite(v)){draw();return}
      edit(g=>set(g,Math.max(+$(id).min,Math.min(+$(id).max,v))));
    }};
    number('gOn',(g,v)=>place(g,v,g.off-g.on));
    number('gLong',(g,v)=>place(g,g.on,Math.min(last()-g.on,v)));
    number('gTarget',(g,v)=>{g.target=v});
    number('gOmega',(g,v)=>{g.omega=v});
    $('gTask').onchange=()=>edit(g=>{g.task=$('gTask').value;const [a,b]=range(g.task);g.target=Math.max(a,Math.min(b,g.target))});
    $('gLength').onchange=()=>{
      const v=$('gLength').valueAsNumber,least=Math.max(200,...score.gestures.map(g=>Math.ceil(g.off)));
      if(!Number.isFinite(v)){draw();return}
      commit(snapshot(),()=>{score.duration_ms=Math.max(least,Math.min(LONGEST,Math.round(v)))});
    };
    $('gAdd').onclick=()=>commit(snapshot(),()=>{
      const task=score.gestures[pick]?.task??score.tasks[0].id,g={id:fresh(),task,target:task==='LC'?13:8,omega:50,zeta:1,weight:1,on:0,off:100,ramp:10};
      place(g,+$('time').value,100);score.gestures.push(g);pick=score.gestures.length-1;
    });
    $('gCopy').onclick=()=>commit(snapshot(),()=>{
      const from=score.gestures[pick],g={...from,id:fresh()};
      place(g,from.off+20,from.off-from.on);score.gestures.push(g);pick=score.gestures.length-1;
    });
    $('gRemove').onclick=remove;
    const back=(from,to)=>()=>{to().push(snapshot());({score,pick}=from().pop());apply(copy(score),false);message('');draw()};
    $('undo').onclick=back(()=>undo,()=>redo);$('redo').onclick=back(()=>redo,()=>undo);
    $('restore').onclick=()=>commit(snapshot(),()=>{score=copy(original);pick=0});
    return {open,edited:()=>!!score&&edited(),redraw:()=>{if(score)lanes()}};
  }
  return {attach,blank,names};
})();

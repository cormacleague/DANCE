'use strict';
// Editable gestural score for the vocal tract page. The lanes, dragging and history follow
// the score editor (gl06), but the gestures belong to the score engine. See docs/tract-link.md.
const ScoreEditor=(()=>{
  const STEP=5, SHORTEST=20, LONGEST=3000;
  const L=typeof TractLink!=='undefined'?TractLink:require('./link.js');
  const names={POSE:'Posture',FRIC:'Consonant',LC:'Lips',TTE:'Tongue tip',TBH:'Tongue height',TBF:'Tongue front',NAS:'Nose',GLW:'Glottis',BREATH:'Breath',LARYNX:'Larynx',CREAK:'Creak',PITCH:'Pitch'};
  const unit=g=>g.task==='PITCH'?' semitones':g.task==='CREAK'?'':' mm', signed=x=>(x>0?'+':x<0?'−':'')+Math.abs(x);
  // Consonants as gestures: the closing task, its region in the tract, and what the nose or glottis adds.
  const consonants={p:['LC',3,'GLW'],b:['LC',3],m:['LC',3,'NAS'],t:['TTE',2,'GLW'],d:['TTE',2],n:['TTE',2,'NAS'],k:['TBH',1,'GLW'],'ɡ':['TBH',1],'ŋ':['TBH',1,'NAS']};
  const colors={FRIC:'var(--rose,#953b61)',POSE:'var(--blue,#4c5f9e)',NAS:'var(--accent)',LC:'var(--accent)',TBH:'var(--gold)',TBF:'var(--violet,#7a4a9a)',TTE:'var(--rose,#953b61)',GLW:'var(--mute)',LARYNX:'var(--mute)',CREAK:'var(--gold)',PITCH:'var(--violet,#7a4a9a)'};
  // Displacement limits in mm. Negative values open the lips or move the tongue down or back.
  const limits={LC:[-6,14],TBH:[-15,26],TBF:[-12,12],TTE:[-15,26],GLW:[-2,12],NAS:[0,20],BREATH:[0,1],LARYNX:[-15,15],CREAK:[-1,1],PITCH:[-12,12]};
  const range=(task,target=0)=>{const [a,b]=limits[task]??[-20,20];return [Math.min(a,target),Math.max(b,target)]};
  // An empty score. Its lips and tongue let go faster than in *pie*, and the upper lip moves less: our choices.
  function blank(score){
    const s=L.extend({...structuredClone(score),title:'Blank score',gestures:[]}),pitched=L.withPitch(s);
    s.articulators=pitched.articulators;s.tasks=pitched.tasks;
    for(const a of s.articulators){if(/^(UL|LL|TT|TB|TBX|GLO)$/.test(a.id))a.omega=50;if(a.id==='UL')a.cost=4}
    return s;
  }
  // Postures and fricatives are groups. An id such as pose1_jaw or fri2_4_jaw gives the group first.
  const groupOf=g=>/^(pose\d+|fri\d+_\d+)_\w+$/.exec(g.id)?.[1], isFric=g=>/^fri\d+_\d+_/.test(g.id);
  const isPose=g=>!!L.poseOf(g.id), laneOf=g=>isPose(g)?'POSE':isFric(g)?'FRIC':g.task;
  const glottal={h:8,'ɦ':2,'ʔ':-2}, blends=(L?.affricates??[]).map(c=>c.symbol), sounds=L?.sounds??[];
  const others={l:110,'ɹ':120,j:120,w:120,'ɾ':50,r:130,'ɲ':111,'β̞':90,'ð̞':90,'ɣ̞':80,c:111,'ɟ':111,'ʎ':110,'ɥ':120,'ɴ':111,'ʔ':90,'ʋ':90,q:111,'tˤ':111,'dˤ':111,'sˤ':150,'ðˤ':150,'lˤ':110,'pʼ':140,'tʼ':140,'kʼ':140,'qʼ':140,'cʼ':140,'t͡sʼ':165,'t͡ʃʼ':165,'t͡ɬʼ':165,'k͡p':140,'ɡ͡b':140,'ɓ':130,'ɗ':130,'ʄ':130,'ɠ':130,'ǀ':175,'ǃ':175,'ǁ':175,'ɫ':110,'t̪':111,'d̪':111,'ʈ':111,'ɖ':111,'ɳ':111,'ɽ':50,'zˤ':150,'ʒˤ':150,'ɾˤ':50,'rˤ':130,'ŋ͡m':140,'ɭ':110,'ɻ':120,'k̟':111,'ŋ̟':111,'kʷ':111,'ɡʷ':111,'qʷ':111,'χʷ':150,'ʁʷ':150,...Object.fromEntries(sounds.filter(s=>s.endsWith('ʲ')).map(s=>[s,/^[fvszx]/.test(s)?150:/^r/.test(s)?70:/^ɾ/.test(s)?50:120])),'ŋʷ':111,'xʷ':150,'ɣʷ':150,'ʔʷ':90,'n̪':111,'l̪':110,'ɢ':111}, hissing=sounds.filter(c=>!blends.includes(c)&&!L.extras.includes(c)&&!(c in others));
  const kinds={l:'Approximant','ɹ':'Approximant',j:'Approximant',w:'Approximant','ɾ':'Tap',r:'Trill','ɲ':'Nasal','β̞':'Approximant','ð̞':'Approximant','ɣ̞':'Approximant','ʎ':'Approximant','ɥ':'Approximant','ɴ':'Nasal','ʔ':'Stop','ʋ':'Approximant',q:'Stop','tˤ':'Stop','dˤ':'Stop','sˤ':'Fricative','ðˤ':'Fricative','lˤ':'Approximant','k͡p':'Stop','ɡ͡b':'Stop','ɫ':'Approximant','t̪':'Stop','d̪':'Stop','ʈ':'Stop','ɖ':'Stop','ɳ':'Nasal','ɽ':'Tap','zˤ':'Fricative','ʒˤ':'Fricative','ɾˤ':'Tap','rˤ':'Trill','ŋ͡m':'Nasal','ɭ':'Approximant','ɻ':'Approximant','k̟':'Stop','ŋ̟':'Nasal','kʷ':'Stop','ɡʷ':'Stop','qʷ':'Stop','χʷ':'Fricative','ʁʷ':'Fricative','ŋʷ':'Nasal','xʷ':'Fricative','ɣʷ':'Fricative','ʔʷ':'Stop','n̪':'Nasal','l̪':'Approximant','ɢ':'Stop'};
  for(const s of sounds)if(s.endsWith('ʲ'))kinds[s]={m:'Nasal',n:'Nasal',l:'Approximant',r:'Tap','ɾ':'Tap'}[s[0]]??(/^[fvszx]/.test(s)?'Fricative':'Stop');else if(s.endsWith('ʼ'))kinds[s]='Ejective';else if(s in L.implosives)kinds[s]='Implosive';else if(s in L.clicks)kinds[s]='Click';
  const kindOf=s=>blends.includes(s)?'Affricate':kinds[s]??(L.extras.includes(s)?'ŋnm'.includes(s)?'Nasal':'Stop':hissing.includes(s)?'Fricative':'Consonant');
  // The vowel whose posture this is, if any.
  const vowels=typeof Vowels==='undefined'?[]:[...Vowels.list,...Vowels.nasals];
  const vowelOf=p=>vowels.find(v=>L&&Object.keys(L.parts).every(k=>v.posture[k]===p[k]));
  const vowelNear=p=>vowelOf(p)??vowels.find(v=>[L.REDUCE,.12].some(by=>{const r=L.reduce(v.posture,Vowels.find('ə').posture,by);return Object.keys(L.parts).every(k=>r[k]===p[k])}))??
    [Vowels.frenchSchwa,...Vowels.japanese,...Vowels.german,...Vowels.mandarin,...Vowels.korean,...Vowels.brazilian,...Vowels.turkish,...Vowels.finnish,...Vowels.arabic,...Vowels.italian,...Vowels.navajo,...Vowels.maori,...Vowels.yoruba,...Vowels.polish,...Vowels.russian,...Vowels.quechua,...Vowels.georgian,...Vowels.estonian,...Vowels.thai,...Vowels.vietnamese,...Vowels.greenlandic,...Vowels.danish,...Vowels.kazakh,...Vowels.pitjantjatjara,...Vowels.hadza,...Vowels.tagalog,...Vowels.nungon,...Vowels.kabardian,...Vowels.armenian,...Vowels.triqui,...Vowels.mapudungun,...Vowels.dinka,...Vowels.hindi,...Vowels.hawaiian,...Vowels.berber,...Vowels.kiche,...Vowels.mohawk,...Vowels.indonesian].find(v=>Object.keys(L.parts).every(k=>v.posture[k]===p[k]));
  const $=id=>document.getElementById(id);
  const copy=x=>structuredClone(x);
  // apply(score, preview) runs a score and shows it, or throws and leaves the page unchanged.
  // ready(score, preview), if given, returns a promise while the run is being made elsewhere, or null once apply can be quick.
  function attach({apply,message,ready}){
    let waiting=null,drag=0;
    let score,original,locked,pick=0,undo=[],redo=[],pending=0;
    const shape=s=>JSON.stringify([s.gestures,s.duration_ms]);
    const edited=()=>shape(score)!==shape(original);
    // An edit shows in the lanes at once, and in the tract when its run arrives. The next edit finishes this one first.
    const settle=()=>{const w=waiting;waiting=null;w?.finish()};
    const snapshot=()=>{settle();return {score:copy(score),pick}};
    const last=()=>score.duration_ms;
    function open(next,first,why=''){
      waiting?.drop();waiting=null;drag++;
      score=copy(next);original=copy(first);locked=why;undo=[];redo=[];
      pick=Math.max(0,Math.min(pick,score.gestures.length-1));draw();
    }
    function commit(before,change){
      let wrong=null;
      drag++;
      try{change?.()}catch(e){wrong=e}
      const wait=wrong?null:ready?.(score,false);
      if(!wait){finish(before,wrong);return}
      draw();
      const late=setTimeout(()=>message('Working…'),400),mine=waiting={drop:()=>clearTimeout(late),finish(){clearTimeout(late);finish(before)}};
      mine.done=wait.then(()=>{clearTimeout(late);if(waiting===mine)settle()});
    }
    function finish(before,wrong){
      try{
        if(wrong)throw wrong;
        apply(copy(score),false);
        if(JSON.stringify(score)!==JSON.stringify(before.score)){undo.push(before);if(undo.length>100)undo.shift();redo=[]}
        message('');
      }catch(e){
        ({score,pick}=before);apply(copy(score),false);
        message('That change is not possible. '+e.message+'.');
      }
      draw();
    }
    // A posture is several gestures that move together. Any other gesture stands alone.
    const mates=g=>{const n=groupOf(g);return n?score.gestures.filter(o=>groupOf(o)===n):[g]};
    const edit=change=>commit(snapshot(),()=>mates(score.gestures[pick]).forEach(change));
    // The parts of an affricate follow each other, so a group moves and stretches as a whole.
    const span=all=>({on:Math.min(...all.map(g=>g.on)),off:Math.max(...all.map(g=>g.off))});
    const times=all=>all.map(({on,off,ramp})=>({on,off,ramp}));
    function arrange(all,was,on,duration){
      const {on:start,off:end}=span(was),whole={ramp:0};
      place(whole,on,duration);
      const at=t=>whole.on+Math.round((t-start)/(end-start)*(whole.off-whole.on));
      all.forEach((g,i)=>{g.on=at(was[i].on);g.off=at(was[i].off);g.ramp=Math.min(was[i].ramp,(g.off-g.on)/2)});
    }
    const retime=change=>commit(snapshot(),()=>{const all=mates(score.gestures[pick]),{on,off}=span(all);arrange(all,times(all),...change(on,off-on))});
    const activeAt=(g,t)=>g&&g.on<=t&&t<g.off;
    // One preview per drawn frame, however fast the pointer moves.
    function preview(){
      if(pending)return;
      pending=requestAnimationFrame(()=>{
        pending=0;
        const now=copy(score),mine=drag,go=()=>{try{apply(now,true);message('')}catch(e){message(e.message+'.')}},wait=ready?.(now,true);
        if(wait)wait.then(current=>{if(current&&mine===drag)go()});else go();
      });
    }
    function place(g,on,duration){
      duration=Math.max(SHORTEST,Math.min(last(),Math.round(duration)));
      g.on=Math.max(0,Math.min(last()-duration,Math.round(on)));
      g.off=g.on+duration;g.ramp=Math.min(g.ramp,duration/2);
    }
    const label=g=>{
      if(isPose(g)){const v=vowelNear(L.readPose(mates(g)));return v?'/'+v.symbol+'/':'posture'}
      if(g.task==='BREATH')return 'breath';
      if(g.task==='PITCH')return signed(g.target);
      if(g.task==='CREAK')return g.target<0?'breathy':'creaky';
      if(/^voiceless\d/.test(g.id))return 'voiceless';
      if(/^nose\d/.test(g.id))return 'open';
      const f=/^(?:fri|air)\d+_(\d+)/.exec(g.id);if(f)return sounds[f[1]]??'fricative';
      const c=/^con\d+_(\d+)/.exec(g.id);if(c)return [...Object.keys(consonants),'β̞','pʼ'][c[1]]??g.target+' mm';
      const was=original.gestures.find(o=>o.id===g.id);
      return was&&was.target===g.target&&was.task===g.task?g.id.replace(/^[a-z]+_/i,'').replace(/_/g,' '):g.target+' mm';
    };
    function lanes(){
      const box=$('lanes'),end=last(),wide=box.clientWidth-94,held=box.contains(document.activeElement);
      const have=new Set(score.tasks.map(t=>t.id.startsWith('P_')?'POSE':/^S\d_/.test(t.id)?'FRIC':t.id));
      if(score.gestures.some(isFric))have.add('FRIC'); // A glide has no slit of its own.
      const shown=[...Object.keys(names).filter(id=>have.has(id)),...[...have].filter(id=>!names[id])]
        .filter(id=>!locked||score.gestures.some(g=>laneOf(g)===id)).map(id=>({id}));
      box.replaceChildren(...shown.map(task=>{
        const lane=document.createElement('div'),levels=[],name=names[task.id]??task.id;
        lane.className='lane';lane.innerHTML='<span></span><div></div>';lane.firstChild.textContent=name;
        const kind=g=>task.id==='FRIC'?kindOf(label(g)):name;
        const row=lane.lastChild,pos=(on,off)=>'left:'+100*on/end+'%;width:'+100*(Math.min(end,off)-on)/end+'%;';
        score.gestures.map((g,i)=>[g,i]).filter(([g])=>laneOf(g)===task.id&&mates(g)[0]===g).sort(([a],[b])=>a.on-b.on).forEach(([g,i])=>{
          const {on,off}=span(mates(g));
          let level=levels.findIndex(t=>t<=on+1e-6);
          if(level<0)level=levels.length;
          levels[level]=off;
          const top='top:'+(3+level*26)+'px;',old=original.gestures.find(o=>o.id===g.id),was=old&&old.task===g.task&&span(groupOf(g)?original.gestures.filter(o=>groupOf(o)===groupOf(g)):[old]);
          if(i===pick&&was&&(Math.abs(was.on-on)>.5||Math.abs(was.off-off)>.5))
            row.insertAdjacentHTML('beforeend','<div class="was" title="Original timing" style="'+top+pos(was.on,was.off)+'"></div>');
          const b=document.createElement('button'),length=Math.round(off-on);
          b.className='gesture'+(i===pick?' picked':'');b.dataset.gesture=i;
          b.style.cssText='--c:'+(colors[task.id]??'var(--accent)')+';'+top+pos(on,off);
          b.title=kind(g)+' · '+label(g)+' · '+Math.round(on)+' ms · '+length+' ms long'+(groupOf(g)||g.task==='BREATH'?'':' · '+(g.task==='PITCH'?signed(g.target):g.target)+unit(g));
          b.setAttribute('aria-label',b.title);b.setAttribute('aria-pressed',i===pick);
          const text=label(g);b.textContent=wide*length/end>text.replace(/\p{M}/gu,'').length*7+13?text:'';
          if(!locked)b.append(document.createElement('i'));
          bind(b,i,wide);row.append(b);
        });
        row.style.height=6+26*Math.max(1,levels.length)+'px';
        return lane;
      }));
      if(held)focus();
    }
    const focus=()=>$('lanes').querySelector('[data-gesture="'+pick+'"]')?.focus({preventScroll:true});
    function bind(b,i,wide){
      b.onclick=e=>{if(e.detail===0||locked){pick=i;draw();focus()}};
      if(locked)return;
      b.onkeydown=e=>{
        if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();pick=i;remove();focus();return}
        if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
        e.preventDefault();pick=i;{const by=e.key==='ArrowLeft'?-STEP:STEP;retime((on,long)=>e.shiftKey?[on,Math.min(last()-on,long+by)]:[on+by,long])};focus();
      };
      b.onpointerdown=e=>{
        if(e.button!==0||!e.isPrimary)return;
        e.preventDefault();pick=i;
        const before=snapshot(),all=mates(score.gestures[i]),was=times(all),from=span(all),resize=e.target.tagName==='I',box=$('lanes');
        let moved=false;
        box.setPointerCapture(e.pointerId);draw();
        box.onpointermove=ev=>{
          const by=(ev.clientX-e.clientX)*last()/wide;
          if(!moved&&Math.abs(ev.clientX-e.clientX)<3)return;
          moved=true;
          const snap=v=>Math.round(v/STEP)*STEP;
          if(resize)arrange(all,was,from.on,Math.min(last()-from.on,snap(from.off+by)-from.on));else arrange(all,was,snap(from.on+by),from.off-from.on);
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
      $('gestureName').textContent=g?(isFric(g)?kindOf(label(g)):names[laneOf(g)]??g.task)+' · '+label(g):'No gesture selected';
      const posed=!!g&&isPose(g),whole=!!g&&!!groupOf(g);
      $('gTask').parentNode.hidden=$('gTarget').parentNode.hidden=whole;$('gVowel').parentNode.hidden=!posed;
      for(const id of ['gTask','gVowel','gOn','gLong','gTarget','gOmega','gCopy','gRemove'])$(id).disabled=off;
      $('gAdd').disabled=$('gWhat').disabled=$('gLength').disabled=!!locked;
      $('gTask').replaceChildren(...score.tasks.filter(t=>!/^(P|S\d)_/.test(t.id)).map(t=>new Option(names[t.id]??t.id,t.id)));
      $('gUnit').textContent=g?.task==='PITCH'?'semitones':g?.task==='CREAK'?'−1 breathy to 1 creaky':'mm';
      if(g){
        const [lo,hi]=range(g.task,g.target);
        if(posed)$('gVowel').value=vowelOf(L.readPose(mates(g)))?.symbol??'';else if(!whole)$('gTask').value=g.task;
        const {on,off}=span(mates(g));$('gOn').value=Math.round(on);$('gLong').value=Math.round(off-on);
        $('gTarget').min=lo;$('gTarget').max=hi;$('gTarget').value=g.target;$('gOmega').value=g.omega;
      }else for(const id of ['gOn','gLong','gTarget','gOmega'])$(id).value='';
      $('gLength').value=last();
      $('undo').disabled=!undo.length;$('redo').disabled=!redo.length;
      $('state').hidden=$('restore').hidden=!edited();
      $('locked').textContent=locked;
    }
    const fresh=()=>{let n=1;while(score.gestures.some(g=>g.id==='added'+n))n++;return 'added'+n};
    function remove(){commit(snapshot(),()=>{const all=mates(score.gestures[pick]);score.gestures=score.gestures.filter(g=>!all.includes(g));pick=Math.max(0,Math.min(pick,score.gestures.length-1))})}
    const number=(id,set)=>{$(id).onchange=()=>{
      const v=$(id).valueAsNumber;
      if(!Number.isFinite(v)){draw();return}
      set(Math.max(+$(id).min,Math.min(+$(id).max,v)));
    }};
    number('gOn',v=>retime((on,long)=>[v,long]));
    number('gLong',v=>retime(on=>[on,Math.min(last()-on,v)]));
    number('gTarget',v=>edit(g=>{g.target=v}));
    number('gOmega',v=>edit(g=>{g.omega=v}));
    $('gTask').onchange=()=>edit(g=>{g.task=$('gTask').value;const [a,b]=range(g.task);g.target=Math.max(a,Math.min(b,g.target))});
    $('gLength').onchange=()=>{
      const v=$('gLength').valueAsNumber,least=Math.max(200,...score.gestures.map(g=>Math.ceil(g.off)));
      if(!Number.isFinite(v)){draw();return}
      commit(snapshot(),()=>{score.duration_ms=Math.max(least,Math.min(LONGEST,Math.round(v)))});
    };
    // One menu adds everything: a vowel, a consonant, or a single gesture, all at the time cursor.
    const group=(name,items)=>{const o=document.createElement('optgroup');o.label=name;o.append(...items.map(([v,t])=>new Option(t,v)));return o};
    $('gWhat').replaceChildren(
      group('Vowel',vowels.map(v=>['v:'+v.symbol,v.symbol+' '+v.name])),
      group('Consonant',Object.keys(consonants).map(c=>['c:'+c,c])),
      group('Fricative',hissing.map(c=>['f:'+c,c])),
      group('Affricate',blends.map(c=>['a:'+c,c])),
      group('Other consonant',Object.keys(others).map(c=>['o:'+c,c])),
      group('Single gesture',Object.keys(names).filter(k=>k!=='POSE'&&k!=='FRIC'&&k!=='BREATH').map(k=>['g:'+k,names[k]])));
    $('gVowel').replaceChildren(new Option('Custom',''),...vowels.map(v=>new Option(v.symbol+' '+v.name,v.symbol)));
    const push=(task,target,on,long,id=fresh())=>{const g={id,task,target,omega:50,zeta:1,weight:1,on:0,off:100,ramp:10};place(g,on,long);score.gestures.push(g);return g};
    const freshPose=()=>{let n=1;while(score.gestures.some(g=>L.poseOf(g.id)?.[1]==='pose'+n))n++;return n};
    $('gAdd').onclick=()=>{
      const kind=$('gWhat').value.slice(0,2),what=$('gWhat').value.slice(2),t=+$('time').value,long={'v:':300,'c:':111,'f:':200,'a:':231,'o:':others[what]}[kind]??100;
      commit(snapshot(),()=>{
        if(kind!=='g:'||!score.tasks.some(x=>x.id===what))score=L.extend(score);
        if(what==='PITCH')score=L.withPitch(score);
        if(what==='CREAK')score=L.withCreak(score);
        if(what==='LARYNX'||what.endsWith('ʼ')||what in L.implosives)score=L.withLarynx(score);
        // Make room at the end, so a late addition keeps its place.
        score.duration_ms=Math.min(LONGEST,Math.max(last(),t+long+150));
        let g;
        if(kind==='v:'){
          // A new vowel takes over from the posture before it.
          for(const m of score.gestures)if(isPose(m)&&activeAt(m,t)&&m.on<t-SHORTEST)place(m,m.on,t+20-m.on);
          const n=freshPose(),all=L.pose(n,Vowels.find(what).posture,0,300);
          for(const m of all)place(m,t,300);
          score.gestures.push(...all);g=all[0];
          if(Vowels.find(what).nasal){let k=1;while(score.gestures.some(g=>g.id==='nose'+k+'v'))k++;push('NAS',10,t,300,'nose'+k+'v')}
        }else if(kind==='c:'){
          const [task,region,extra]=consonants[what];
          let n=1;while(score.gestures.some(g=>g.id.startsWith('con'+n+'_')))n++;
          const id='con'+n+'_'+Object.keys(consonants).indexOf(what);
          g=push(task,13,t,111,id);
          if(extra==='GLW')push('GLW',8,g.on+55,111,id+'_glottis');
          if(extra==='NAS')push('NAS',10,g.on-50,211,id+'_nose');
          if(task!=='LC')L.reach(score,g,region,Math.min(last()-5,g.on+95));
        }else if(kind==='f:'||kind==='a:'||what in glottal){
          const n=1+Math.max(0,...score.gestures.map(g=>+(/^(?:fri|air)(\d+)_/.exec(g.id)?.[1]??0))),i=sounds.indexOf(what);
          if(what in glottal)g=push('GLW',glottal[what],t,200,'air'+n+'_'+i);
          else{
            score=L.extendFor(score,what);
            const blend=L.affricates.find(c=>c.symbol===what),id='fri'+n+'_'+i;
            const all=blend?L.affricate(id,what,0):L.fricative(id,what,0,long);
            arrange(all,times(all),t,long);
            score.gestures.push(...all);g=all[0];
            const open=blend?blend.glottis:L.fricatives.find(f=>f.symbol===what).voiced?null:[0,200];
            if(open)push('GLW',8,g.on+open[0],open[1],'air'+n+'_'+i);
          }
        }else if(kind==='o:'){
          const n=1+Math.max(0,...score.gestures.map(g=>+(/^(?:fri|air|con)(\d+)_/.exec(g.id)?.[1]??0)));
          const all=what==='β̞'||what==='pʼ'?[{...L.segment('x',what,0,long)[0],id:'con'+n+'_'+(what==='pʼ'?10:9)}]:L.segment('fri'+n+'_'+sounds.indexOf(what),what,0,long);
          score=L.extendWith(score,all);arrange(all,times(all),t,long);
          score.gestures.push(...all);g=all[0];
          // The glottis opens a little for an unaspirated stop, and wide for [sˤ χʷ].
          if(/^(q|t̪|ʈ|tˤ|sˤ|kʷ|qʷ|[χx]ʷ|k͡p|k̟|ǀ|ǃ|ǁ|[ptkfsx]ʲ)$/.test(what)){const s=/^[fsx]/.test(what)||what==='sˤ'||what==='χʷ';push('GLW',s?8:3.7,g.on,s?long:80,'air'+n+'_'+sounds.indexOf(what))}
          if(what==='ʔʷ')push('GLW',glottal['ʔ'],g.on,long,'air'+n+'_'+sounds.indexOf(what));
          // An ejective also shuts the glottis and raises the larynx.
          if(what.endsWith('ʼ'))for(const e of L.eject('air'+n+'_'+sounds.indexOf(what),0,long))Object.assign(push(e.task,e.target,g.on+e.on,e.off-e.on,e.id),{omega:e.omega});
          // The larynx of an implosive moves down.
          if(what in L.implosives)for(const e of L.implode('air'+n+'_'+sounds.indexOf(what),0,long))Object.assign(push(e.task,e.target,g.on+e.on,e.off-e.on,e.id),{omega:e.omega});
          if(/^(ɲ|ɳ|ɴ|[mn]ʲ)$/.test(what))push('NAS',10,g.on-50,long+100);
        }else if(what==='PITCH'){g=push(what,4,t,300);g.omega=L.PITCH.omega}
        else if(what==='CREAK'){g=push(what,1,t,200);g.omega=L.CREAK.omega}
        else g=push(what,{LC:13,GLW:8,NAS:10}[what]??8,t,100);
        pick=score.gestures.indexOf(g);
      });
    };
    $('gVowel').onchange=()=>{
      const v=Vowels.find($('gVowel').value);if(!v){draw();return}
      commit(snapshot(),()=>setPose(score.gestures[pick],v.posture));
    };
    function setPose(g,p){for(const m of mates(g)){const k=L.poseOf(m.id)[2];m.target=L.toPart(k,p[k])}}
    $('gCopy').onclick=()=>commit(snapshot(),()=>{
      const all=mates(score.gestures[pick]),n=freshPose(),f=1+Math.max(0,...score.gestures.map(g=>+(/^fri(\d+)_/.exec(g.id)?.[1]??0))),was=times(all),{on,off}=span(all),made=[];
      for(const from of all){
        const k=L.poseOf(from.id)?.[2],g={...from,id:k?'pose'+n+'_'+k:isFric(from)?from.id.replace(/^fri\d+/,'fri'+f):fresh()};
        score.gestures.push(g);made.push(g);
      }
      arrange(made,was,off+20,off-on);
      pick=score.gestures.indexOf(made[0]);
    });
    // Dragging the tract at time t. Says whether a posture or a single gesture would change.
    // The selected gesture comes first, then one already moving this part, then the posture held at the time.
    function holder(tasks,t){
      if(!score||locked)return null;
      const sel=score.gestures[pick],pose=score.gestures.find(g=>isPose(g)&&activeAt(g,t));
      if(activeAt(sel,t)){if(isPose(sel))return 'pose';if(tasks.includes(sel.task))return 'track'}
      return score.gestures.some(g=>tasks.includes(g.task)&&activeAt(g,t))?'track':pose?'pose':tasks.length?'track':null;
    }
    const drop=(before,cancel)=>{
      cancelAnimationFrame(pending);pending=0;
      if(cancel){drag++;({score,pick}=before);apply(copy(score),false);draw()}else commit(before);
    };
    function grabPose(t){
      const before=snapshot(),sel=score.gestures[pick];
      const g=mates(activeAt(sel,t)&&isPose(sel)?sel:score.gestures.find(g=>isPose(g)&&activeAt(g,t)))[0];
      pick=score.gestures.indexOf(g);draw();
      return {posture:L.readPose(mates(g)),move(p){setPose(g,p);draw();preview()},end:cancel=>drop(before,cancel)};
    }
    // zAt(score, task, t) gives the position the model reaches. One trial run shows how far a target carries.
    function grabTrack(task,t,zAt){
      const before=snapshot(),sel=score.gestures[pick];
      if(!score.tasks.some(x=>x.id===task))score=L.extend(score);
      let g=activeAt(sel,t)&&sel.task===task?sel:score.gestures.find(g=>g.task===task&&activeAt(g,t));
      if(!g)g=push(task,Math.round(10*zAt(score,task,t))/10,t-70,120);
      pick=score.gestures.indexOf(g);draw();
      const start=g.target,z=zAt(score,task,t);let share=1;
      g.target=start+1;try{share=zAt(score,task,t)-z}catch{}g.target=start;
      if(!(share>.15))share=1;
      const [lo,hi]=range(task,start);
      return {move(by){g.target=Math.max(lo,Math.min(hi,Math.round(10*(start+by/share))/10));draw();preview()},end:cancel=>drop(before,cancel)};
    }
    $('gRemove').onclick=remove;
    const back=(from,to)=>()=>{settle();to().push(snapshot());({score,pick}=from().pop());apply(copy(score),false);message('');draw()};
    $('undo').onclick=back(()=>undo,()=>redo);$('redo').onclick=back(()=>redo,()=>undo);
    $('restore').onclick=()=>commit(snapshot(),()=>{score=copy(original);pick=0});
    // Saving and exporting use the finished edit. Playback waits for it instead, through `idle`.
    document.addEventListener('click',e=>{if(waiting&&e.target.closest?.('button,summary,a')&&!e.target.closest('#lanes,#sound'))settle()},true);
    return {idle:()=>waiting?.done??null,open,holder,grabPose,grabTrack,edited:()=>!!score&&edited(),redraw:()=>{if(score)lanes()}};
  }
  return {attach,blank,names,consonants};
})();
if(typeof module!=='undefined')module.exports=ScoreEditor;

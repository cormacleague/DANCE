'use strict';
// Shadow DOM keeps lab-specific styles, IDs and controls isolated.
const Motion=(()=>{
  const host=document.getElementById('motion'),root=host.attachShadow({mode:'open'});
  root.innerHTML=`<style>
  :host{display:block;margin:18px 0;min-width:0;font:14px/1.45 system-ui,sans-serif;letter-spacing:normal;font-variant-numeric:tabular-nums}
  *{box-sizing:border-box} [hidden]{display:none!important}
  details{--bg:var(--surface);background:var(--bg);color:var(--ink);border:1px solid var(--grid);border-radius:16px;padding:14px 18px}
  summary{cursor:pointer;font-size:17px;font-weight:700}summary span{font-size:12px;font-weight:500;color:var(--mute);margin-left:10px}
  .row{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:10px 0}
  .dual{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.35fr);gap:12px}
  .box{min-width:0;border-radius:11px;background:var(--soft);padding:10px}
  button,select,.pick{font:600 13px system-ui;border:1px solid var(--grid);padding:8px 10px;border-radius:8px;background:var(--bg);color:inherit;cursor:pointer;max-width:100%}
  button:hover,select:hover{border-color:var(--accent)}
  button[aria-pressed=true],#go{background:var(--ink);color:var(--bg)}
  input{accent-color:var(--accent)}input[type=range]{flex:1;min-width:65px}
  label,small{font-size:12px;color:var(--mute)}
  label{display:inline-flex;align-items:center;gap:3px}
  svg{display:block;width:100%;fill:currentColor;font:14px system-ui;overflow:visible}
  #scene{max-height:310px}#screen{position:relative;cursor:crosshair;touch-action:pan-y}
  #screen svg,#heat{width:100%;height:auto}
  #needle{position:absolute;top:0;bottom:0;border-left:2px solid var(--ink);pointer-events:none}
  #solid{display:block;width:100%;max-width:440px;margin:auto;cursor:grab;touch-action:pan-y;border-radius:8px}#solid:active{cursor:grabbing}
  #solid:focus-visible{outline:3px solid var(--accent);outline-offset:2px}#slice{max-width:440px;margin:auto}#cutRead{font-weight:650}
  #motionRead{color:var(--accent);font-weight:700;font-size:19px}
  #scopeLegend button{font-size:12px;padding:5px 8px}i{display:inline-block;width:9px;height:9px;margin-right:5px;border-radius:50%}
  #scopeLegend{margin:4px 0;gap:5px}.end{margin-left:auto}
  #scopeStatus{color:var(--mute)}#note{display:block;margin-top:8px}
  #stamp{min-width:72px;text-align:right;font-weight:650}
  @media(max-width:810px){.dual{grid-template-columns:1fr}details{padding:12px}#scene{max-height:236px}summary span{display:block;margin:4px 0}.row{gap:6px}.box{padding:8px}button,select{padding:7px}}
  </style>
  <details open><summary>Movement viewer <span id="source"></span></summary>
  <div class="row"><select aria-label="Spatial view" id="mode"></select>
  <label><input type="checkbox" id="trail" checked>Trails</label>
  <label><input type="checkbox" id="vector">From start</label>
  <label id="refbox"><input type="checkbox" id="ref" checked><span id="against"></span></label>
  </div>
  <div class="dual">
  <div class="box"><svg id="scene" viewBox="0 0 400 282" role="img" aria-label="Articulator positions"></svg>
  <div id="space" hidden><div class="row" id="angles" role="group" aria-label="View from"></div>
  <canvas id="solid" width="800" height="564" tabindex="0" role="application" aria-label="Airway in 3D. Drag it, or use the arrow keys, to turn it."></canvas>
  <div class="row"><label for="cut">Slice</label><input type="range" id="cut" step="1" aria-label="Slice position along the wall in millimeters"></div>
  <svg id="slice" viewBox="0 0 400 128" role="img"></svg><small id="cutRead"></small></div>
  <small id="scale"></small></div>
  <div class="box"><div class="row"><select id="sensor" aria-label="Channel"></select><select id="metric" aria-label="Quantity"></select></div>
  <div id="motionRead"></div><div id="screen"><svg id="motionTrace" viewBox="0 0 540 166" role="img" aria-label="Kinematic trace"></svg><canvas id="heat" width="540" height="166" hidden></canvas><div id="needle"></div></div>
  <div class="row"><small id="begin"></small><small class="end" id="finish"></small></div>
  <small id="key"></small></div></div>
  <div class="row" id="scopeLegend"></div>
  <div class="row" id="transport"><button id="go">▶ Play</button><select id="rate" aria-label="Playback rate"><option value=".25">¼×</option><option value=".5">½×</option><option value="1" selected>1×</option></select>
    <label id="audioToggle"><input type="checkbox" id="withSound" checked> Sound</label>
  <button id="back" aria-label="Previous sample">‹</button><input type="range" min="0" id="scrub" aria-label="Movement sample"><button id="next" aria-label="Next sample">›</button>
  <span id="stamp"></span></div>
  <small id="note"></small><small id="scopeStatus" role="status"></small></details>`;
  const $=id=>root.getElementById(id),panel=root.querySelector('details');
  // Page styles stop at the shadow root, so the high-contrast rules are loaded again here.
  const strong=()=>panel.classList.toggle('contrast',!!document.documentElement.dataset.theme?.startsWith('contrast'));
  root.prepend(Object.assign(document.createElement('link'),{rel:'stylesheet',href:'../contrast.css?v=auto'}));strong();
  window.addEventListener('dance-theme',()=>{strong();if(d&&panel.open){if(!$('heat').hidden)heatmap();if(solid())spatial()}});
  // An embedded viewer starts closed and follows the page's own playback controls.
  if(host.hasAttribute('data-closed'))panel.open=false;
  if(host.hasAttribute('data-embedded')){panel.open=false;$('transport').hidden=true}
  const {sensors,colors,trace,spectrum}=MotionData;
  let d,idx=0,limits,values,unit,raf,player,ctx,pcm,active=[],sync=false;
  const options=(id,pairs)=>{
    const old=$(id).value;
    $(id).replaceChildren(...pairs.map(([key,name])=>new Option(name,key)));
    if(pairs.some(([key])=>key===old))$(id).value=old;
  };
  const line=(a,b,color='var(--grid)',width=1,dash='')=>'<line x1="'+a[0]+'" y1="'+a[1]+'" x2="'+b[0]+'" y2="'+b[1]+'" stroke="'+color+'" stroke-width="'+width+'" stroke-dasharray="'+dash+'"/>';
  const label=(x,y,text,size=14,anchor='start')=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" text-anchor="'+anchor+'">'+text+'</text>';
  const dot=(a,color,r=5,stroke='var(--bg)')=>'<circle cx="'+a[0]+'" cy="'+a[1]+'" r="'+r+'" fill="'+color+'" stroke="'+stroke+'" stroke-width="1.8"/>';
  const poly=(pts,color,width=2,dash='')=>'<polyline fill="none" stroke="'+color+'" stroke-width="'+width+'" stroke-dasharray="'+dash+'" points="'+pts.join(' ')+'"/>';
  const compare=()=>d.reference&&$('ref').checked;
  // The 3D view needs a tract outline with wall positions, and the script that draws it.
  const outlineOf=f=>f.outline||d.outline?.(f);
  const solid=()=>$('mode').value==='solid';
  let yaw=35,pitch=25,cut=117;
  function space(){
    const f=d.frames[idx],ref=compare()&&d.reference[idx],o=outlineOf(f),style=getComputedStyle(panel),marks=[];
    // Canvas does not read CSS variables.
    const ink=c=>{const [,name,other]=/^var\((--[\w-]+)(?:,(.+))?\)$/.exec(c)??[];return name?style.getPropertyValue(name).trim()||other||'#888':c};
    for(const [text,i] of [['Glottis',0],['Lips',o.wall.length-1]])
      marks.push({text,at:[...o.lower[i],0],color:'var(--mute)',dx:10,dy:i?30:18});
    // The chosen channel comes last, on top, but its label has first claim on the space.
    const chosen=$('sensor').value,order=[...active.filter(k=>k!==chosen),...active.filter(k=>k===chosen)];
    for(const k of order){
      const at=f.points[k],color=colors[k],from=d.frames[0].points[k];
      if(ref)marks.push({at:ref.points[k],color,r:8});
      if($('vector').checked)marks.push({line:[from,at],color,width:2,dash:[3,3]},{at:from,color,r:3});
      if($('trail').checked)marks.push({line:d.frames.slice(Math.max(0,idx-Math.ceil(100/d.dt)),idx+1).map(r=>r.points[k]),color,width:3});
      marks.push({at,color:'var(--bg)',fill:color,r:k===chosen?7:5});
    }
    for(const k of order.reverse())marks.push({text:k,at:f.points[k],color:'var(--ink)',dx:9,dy:-8});
    const s=MotionSolid.draw($('solid'),o,{yaw,pitch,slice:cut,ink,marks,strong:panel.classList.contains('contrast')});
    for(const b of $('angles').children)b.setAttribute('aria-pressed',yaw===+b.dataset.yaw&&pitch===+b.dataset.pitch);
    // The slice at true proportions, 3.2 units to the millimeter, with the upper wall at the top.
    const size=3.2,edge=MotionSolid.ring(s.wall,s.gap,o.protrusion,96).map(([t,z])=>[200+size*z,58+size*(t-s.gap/2)]);
    $('slice').innerHTML='<path d="M'+edge.join(' L')+'Z" fill="var(--air)" stroke="var(--target,#c98523)" stroke-width="3"/>'+
      line([12,116],[12+10*size,116],'var(--mute)',3)+label(50,120,'10 mm',13);
    const words=s.region+' · '+(s.gap<.005?'closed':'gap '+s.gap.toFixed(1)+' mm · width '+s.width.toFixed(1)+' mm · area '+s.area.toFixed(0)+' mm²');
    $('cutRead').textContent=words;$('slice').setAttribute('aria-label','Cross section. '+words);
  }
  function turn(a,b){
    yaw=((a+180)%360+360)%360-180;pitch=Math.max(-90,Math.min(90,b));
    if(d&&solid())space();
  }
  function spatial(){
    $('scene').toggleAttribute('hidden',solid());$('space').hidden=!solid();
    if(solid()){space();return}
    const f=d.frames[idx],ref=compare()&&d.reference[idx],scene=$('scene');
    let s='';
    if(d.scalar){
      for(const [i,k] of ['TT','LL'].entries()){
        const [en,,fr]=d.means[i],[lo,hi]=d.range[i],range=hi-lo;
        const x=v=>42+315*(v-lo)/range,y=76+128*i;
        s+=label(20,y-43,i?'Lower-lip protrusion':'Tongue-tip height',16)+label(380,y-43,f.values[k].toFixed(2)+' mm',16,'end');
        s+=line([42,y],[357,y],'var(--grid)',5);
        for(const [name,v] of [['FR',fr],['EN',en]])s+=dot([x(v),y],'var(--bg)',6,'var(--ink)')+label(Math.max(x(v)-4,82)*(v===Math.min(fr,en))+(x(v)+4)*(v!==Math.min(fr,en)),y+29,name+' '+v.toFixed(2),13,v===Math.min(fr,en)?'end':'start');
        if(ref)s+=dot([x(ref.values[k]),y-13],'none',5,'var(--ink)');
        if($('trail').checked)s+=line([x(d.frames[Math.max(0,idx-100)].values[k]),y],[x(f.values[k]),y],colors[k],4);
        s+=dot([x(f.values[k]),y],colors[k],8);
      }
      scene.innerHTML=s;return;
    }
    const {left,top,zoom,spacing}=limits;
    const xy=([x,y])=>[200+zoom*(x-left),141-zoom*(y-top)];
    const grid=$('mode').value==='grid';
    for(let i=-12;i<=12;i++){
      const a=(Math.round(left/spacing)+i)*spacing,b=(Math.round(top/spacing)+i)*spacing;
      const [x,y]=xy([a,b]);
      if(x>=20&&x<=385)s+=line([x,10],[x,260])+(grid?label(x,277,+a.toFixed(3),11,'middle'):'');
      if(y>=14&&y<=260)s+=line([25,y],[387,y])+(grid?label(1,y+4,+b.toFixed(3),11):'');
    }
    if(!grid){
      const outline=outlineOf(f);
      const roof=outline?.upper||[[0,0],[0,48],[3,64],[12,78],[25,87],[42,90],[102,90]];
      const floor=outline?.lower||[[8,0],[15,48],[23,65],[35,73],[52,74],f.points.TT||[74,79],[82,79],f.points.LL];
      const u=roof.map(xy),l=floor.map(xy);
      s+='<path fill="var(--air)" d="M'+u.join(' L')+' L'+[...l].reverse().join(' L')+'Z"/>';
      s+='<path fill="var(--tissue)" d="M'+l.slice(0,-3).join(' L')+' Q'+xy([88,40])+' '+xy([22,32])+' L'+xy([16,0])+'Z"/>';
      s+=poly(u,'var(--mute)',3)+poly(l,'var(--lips,#bb5c70)',3);
      if(!outline)s+=line(xy([91,90]),xy(f.points.UL),'var(--lips,#bb5c70)',4);
      if(f.points.JAW)s+=poly([xy([12,80]),xy([25,40]),xy([71,37]),xy(f.points.JAW)],'var(--jaw,#be9149)',2,'6 4');
      s+=label(182,32,'Palate',13)+label(148,157,'Tongue',13)+label(36,263,'Glottis',12);
    }
    for(const k of active){
      const pos=xy(f.points[k]),c=colors[k];
      if(ref)s+=dot(xy(ref.points[k]),'none',8,c);
      if($('vector').checked)s+=line(xy(d.frames[0].points[k]),pos,c,2,'3 3')+dot(xy(d.frames[0].points[k]),'none',3,c);
      if($('trail').checked){
        const prev=d.frames.slice(Math.max(0,idx-Math.ceil(100/d.dt)),idx+1);
        s+=poly(prev.map(r=>xy(r.points[k])),c,3);
      }
      const dx=pos[0]>338?-11:10,dy=k==='UL'?-11:k==='LL'?18:-8;
      s+=dot(pos,c,k===$('sensor').value?7:5)+label(pos[0]+dx,pos[1]+dy,k,13,dx<0?'end':'start');
    }
    scene.innerHTML=s;
  }
  // The samples, or a promise of them where the page's other voice takes its time.
  let making=null;
  function sound(){
    if(pcm||making)return pcm??making;
    const made=d.audio();
    if(!(made instanceof Promise))return pcm=made;
    const mine=making=made.then(x=>{if(making===mine){pcm=x;making=null}return x},e=>{if(making===mine)making=null;throw e});
    return mine;
  }
  // The page changed its voice.
  function revoice(){stop();pcm=making=null;if(d&&panel.open){$('scopeStatus').textContent='';graph()}}
  function heatmap(){
    const a=sound(),c=$('heat').getContext('2d');
    if(a instanceof Promise){
      c.clearRect(0,0,540,166);$('scopeStatus').textContent='Making the sound…';
      const of=d,end=(text,next)=>()=>{if(d!==of||making)return;$('scopeStatus').textContent=text;if(next&&$('metric').value==='audio')heatmap()};
      a.then(end('',true),end('This sound could not be made.'));
      return;
    }
    // The high-contrast themes use gray alone: black on white, or white on black.
    const theme=document.documentElement.dataset.theme,plain=theme?.startsWith('contrast'),dark=theme==='contrast-dark';
    const paper=plain?(dark?'#000':'#fff'):'#102529',ink=plain?(dark?'#fff':'#000'):'white';
    c.fillStyle=paper;c.fillRect(0,0,540,166);
    for(let x=0;x<540;x+=2){
      const i=Math.round(x*a.length/540),bins=spectrum(a,i);
      for(let k=0;k<=116;k++){
        const v=Math.max(0,Math.min(1,(bins[k]+75)/75));
const gray=Math.round(255*(dark?v:1-v));
        c.fillStyle=plain?'rgb('+gray+','+gray+','+gray+')':'rgb('+Math.floor(12+242*v*v)+','+Math.floor(29+215*v)+','+Math.floor(41+152*Math.sin(v*2.6))+')';
        c.fillRect(x,165-k,2,1);
      }
      let hi=0,lo=0;
      for(let j=i;j<Math.min(a.length,Math.round((x+2)*a.length/540));j++){hi=Math.max(hi,a[j]);lo=Math.min(lo,a[j])}
      c.fillStyle=plain?ink:'#7ce4cf';c.fillRect(x,23-23*hi,2,Math.max(1,(hi-lo)*23));
    }
    c.font=plain?'700 15px system-ui':'13px system-ui';
    if(plain){c.fillStyle=paper;c.fillRect(1,48,52,20);c.fillRect(1,148,18,18)}
    c.fillStyle=ink;c.fillText('5 kHz',5,63);c.fillText('0',5,162);
  }
  function graph(){
    const mode=$('metric').value,key=$('sensor').value;
    const acoustic=mode==='audio';
    $('heat').hidden=!acoustic;$('motionTrace').toggleAttribute('hidden',acoustic); // SVG elements have no hidden property.
    $('needle').style.borderColor=acoustic?'var(--target,#ffac60)':'';
    if(acoustic){
      values=null;heatmap();
      $('key').textContent='Trial waveform and spectrum · 0–5 kHz · −75 to 0 dBFS · 23 ms Hann window';
      return;
    }
    values=trace(d,key,mode);
    const ref=compare()?trace(d,key,mode,d.reference):null;
    const target=mode==='task'&&d.frames[0].command?.[key]!=null?d.frames.map(f=>f.command[key]):null;
    unit=mode==='speed'?'mm/s':mode==='acc'?'mm/s²':'mm';
    let lo=Infinity,hi=-Infinity;
    for(const arr of [values,ref,target])if(arr)for(const v of arr){lo=Math.min(lo,v);hi=Math.max(hi,v)}
    if(hi-lo<.001){lo-=.5;hi+=.5}
    const y=v=>148-(v-lo)*123/(hi-lo);
    let lines='';
    for(const v of [lo,(lo+hi)/2,hi])lines+=line([0,y(v)],[540,y(v)])+label(2,y(v)-5,+v.toFixed(3),13);
    function series(arr,c,dash){
      // Preserve extrema when long recordings exceed display resolution.
      const points=[],stride=Math.ceil(arr.length/1080);
      for(let i=0;i<Math.min(arr.length,d.frames.length);i+=stride){
        let l=i,h=i;
        for(let j=i+1;j<Math.min(i+stride,arr.length,d.frames.length);j++){
          if(arr[j]<arr[l])l=j;if(arr[j]>arr[h])h=j;
        }
        for(const j of l===h?[l]:[Math.min(l,h),Math.max(l,h)])points.push([540*j/(d.frames.length-1),y(arr[j])]);
      }
      return poly(points,c,2.6,dash);
    }
    if(ref)lines+=series(ref,'var(--mute)','7 5');
    if(target)lines+=series(target,'var(--target,#c98523)','3 4');
    $('motionTrace').innerHTML=lines+series(values,colors[key]||'var(--accent)','');
    $('key').textContent='Solid · trial'+(ref?'    Dashed · '+d.compare:'')+(target?'    Gold · target':'')+
      (mode==='acc'||mode==='speed'?'    Finite differences, unsmoothed':'');
  }
  function paint(){
    if(!d||!panel.open)return;
    $('scrub').value=idx;
    $('stamp').textContent=+(d.start+idx*d.dt).toFixed(3)+' ms';
    $('needle').style.left=100*idx/(d.frames.length-1)+'%';
    $('motionRead').textContent=values?values[idx].toFixed(2)+' '+unit:'Synthesized sound';
    spatial();
  }
  function refresh(){
    if(!d)return;
    const task=$('mode').value==='tasks';
    const fields=task?Object.keys(d.frames[0].tasks):active;
    options('sensor',fields.map(k=>[k,sensors[k]||({lipDistance:'Lip distance',aperture:'Lip aperture',minimum:'Oral minimum'}[k]||k)]));
    $('sensor').disabled=$('mode').value==='audio';
    options('metric',task?[['task','Task coordinate']]:$('mode').value==='audio'?[['audio','Waveform + spectrum']]:
      [['y',d.scalar?'Distance':'Vertical Y'],...d.scalar?[]:[['x','Horizontal X']],...d.step?[]:[['speed','Speed'],['acc','Acceleration magnitude']]]);
    $('scale').textContent=solid()?'Drag to turn. Widths follow from the area formulas and assume equal sides and a flat tongue. Air passing beside the tongue, as in l, is not drawn.':d.scalar?'Independent scales · rings mark observed means':
      'Grid '+limits.spacing+' mm · anterior → · superior ↑'+(compare()?' · rings show comparison':'');
    graph();paint();
  }
  function stop(){
    plays++;cancelAnimationFrame(raf);raf=null;
    if(player){player.stop();player.disconnect();player=null}
    $('go').textContent='▶ Play';d?.playing?.(false);
  }
  function seek(i,send=true){
    idx=Math.min(d.frames.length-1,Math.max(0,Math.round(i)));
    if(send&&d.seek){sync=true;try{d.seek(d.start+idx*d.dt)}finally{sync=false}}
    paint();
    d.onSample?.(idx);
  }
  function follow(t){
    if(later){later.time=t;return}
    if(!d||sync)return;
    stop();seek((t-d.start)/d.dt,false);
  }
  function manual(i){stop();d.stop?.();seek(i)}
  let plays=0;
  function play(){
    if(raf!=null){stop();return}
    if(d.audio&&$('withSound').checked)try{
      ctx??=new AudioContext();
      const a=sound();
      if(a instanceof Promise){
        d.stop?.();stop();raf=0;const mine=plays;ctx.resume().catch(()=>{});
        $('go').textContent='Pause';$('scopeStatus').textContent='Making the sound…';d.playing?.(true);
        const end=next=>()=>{if(plays===mine){stop();$('scopeStatus').textContent='';next()}};
        a.then(end(play),end(()=>{$('scopeStatus').textContent='This sound could not be made.'}));
        return;
      }
    }catch{} // Reported below.
    d.stop?.();if(idx===d.frames.length-1)seek(0);
    const speed=+$('rate').value,base=idx,t0=performance.now();
    let audioStart;
    $('scopeStatus').textContent='';
    if(d.audio&&$('withSound').checked){
      try{
        ctx??=new AudioContext();
        const a=sound(),buffer=ctx.createBuffer(1,a.length,44100);
        buffer.copyToChannel(a,0);
        const source=ctx.createBufferSource();
        source.buffer=buffer;
        source.playbackRate.value=speed;
        source.connect(ctx.destination);
        player=source;
        ctx.resume().catch(()=>{
          if(player===source){stop();$('scopeStatus').textContent='Audio unavailable. Uncheck Sound for visual playback.'}
        });
        audioStart=ctx.currentTime;player.start(audioStart,idx*d.dt/1000);
      }catch{stop();$('scopeStatus').textContent='Audio unavailable. Uncheck Sound for visual playback.';return}
    }
    $('go').textContent='Pause';d.playing?.(true);
    function tick(){
      const elapsed=player?(ctx.currentTime-audioStart)*1000:performance.now()-t0;
      seek(base+speed*elapsed/d.dt);
      if(idx===d.frames.length-1)stop();else raf=requestAnimationFrame(tick);
    }
    raf=requestAnimationFrame(tick);
  }
  // A closed viewer needs only its title. `make` gives the data once it opens.
  let later=null;
  function defer(name,make){
    if(panel.open){set(make());return}
    stop();later={make,time:0};d=null;pcm=making=null;
    $('source').textContent=name+' · Simulated · reconstructed landmarks';
  }
  function arrive(){if(later){const {make,time}=later;later=null;set({...make(),time})}}
  let fresh=true;
  function set(data){
    later=null;
    if(fresh)$('rate').value=data.audio?'1':'.5';
    fresh=false;
    $('audioToggle').hidden=!data.audio;
    stop();pcm=making=null;d={start:0,dt:1,...data};
    idx=Math.max(0,Math.min(d.frames.length-1,Math.round(((d.time??d.start)-d.start)/d.dt)));
    const keys=Object.keys(d.frames[0].points||d.frames[0].values);
    const initial=!active.length;
    active=keys.slice();
    if(!d.scalar){
      limits={left:53,top:54,zoom:2.28,spacing:10};
      if(d.imported){
        let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
        for(const f of d.frames)for(const [x,y] of Object.values(f.points)){
          x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);
        }
        const zoom=Math.min(300/Math.max(.1,x1-x0),205/Math.max(.1,y1-y0));
        limits={left:(x1+x0)/2,top:(y1+y0)/2,zoom,spacing:10**Math.ceil(Math.log10(28/zoom))};
      }
    }
    const modes=d.scalar?[['rails','Posture distances']]:d.imported?[['grid','EMA coordinates']]:[['anatomy','Anatomical guide'],['grid','EMA-style points']];
    if(typeof MotionSolid!=='undefined'&&outlineOf(d.frames[0])?.wall)modes.push(['solid','Airway in 3D']);
    if(Object.keys(d.frames[0].tasks||{}).length)modes.push(['tasks','Tasks']);
    if(d.audio)modes.push(['audio','Acoustics']);
    options('mode',modes);
    $('source').textContent=d.name+' · '+(d.scalar?'Measured means + simulated transitions':d.example?'Simulated XY':d.imported?'Imported XY':'Simulated · reconstructed landmarks');
    $('note').textContent=d.note+(d.audio?' Slower playback lowers the pitch.':' Visual playback only.');
    $('scopeStatus').textContent='';
    $('vector').parentNode.hidden=d.scalar;
    $('refbox').hidden=!d.reference;$('against').textContent=d.compare||'';
    $('scrub').max=d.frames.length-1;
    $('begin').textContent=d.start+' ms';$('finish').textContent=+(d.start+d.dt*(d.frames.length-1)).toFixed(3)+' ms';
    $('scopeLegend').replaceChildren(...keys.map(k=>{
      const b=document.createElement('button');
      b.innerHTML='<i style="background:'+colors[k]+'"></i>'+k+' · '+sensors[k];
      b.setAttribute('aria-pressed','true');
      b.onclick=()=>{
        if(d.scalar){$('sensor').value=k;refresh();return}
        if(active.includes(k)&&active.length===1)return;
        active=active.includes(k)?active.filter(a=>a!==k):[...active,k];
        b.setAttribute('aria-pressed',active.includes(k));refresh();
      };
      return b;
    }));
    refresh();
    if(initial&&keys.includes('TT')&&!d.scalar){
      $('sensor').value='TT';refresh();
    }
  }
  window.addEventListener('pagehide',stop);
  $('go').onclick=play;
  $('rate').onchange=$('withSound').onchange=stop;
  $('back').onclick=()=>manual(idx-1);$('next').onclick=()=>manual(idx+1);
  $('scrub').oninput=()=>manual(+$('scrub').value);
  for(const id of ['mode','sensor','metric','ref','vector','trail'])$(id).onchange=refresh;
  if(typeof MotionSolid!=='undefined'){
    [$('cut').min,$('cut').max]=MotionSolid.REACH;$('cut').value=cut;
    $('cut').oninput=()=>{cut=+$('cut').value;space()};
    $('angles').append(...Object.values(MotionSolid.views).map(([name,a,b])=>{
      const button=Object.assign(document.createElement('button'),{textContent:name,onclick:()=>turn(a,b)});
      button.dataset.yaw=a;button.dataset.pitch=b;return button;
    }));
    let from;
    $('solid').onpointerdown=e=>{$('solid').setPointerCapture(e.pointerId);from=[e.clientX,e.clientY,yaw,pitch]};
    $('solid').onpointermove=e=>{
      if($('solid').hasPointerCapture(e.pointerId))turn(from[2]-.5*(e.clientX-from[0]),from[3]+.5*(e.clientY-from[1]));
    };
    $('solid').onkeydown=e=>{
      const step={ArrowLeft:[10,0],ArrowRight:[-10,0],ArrowUp:[0,-10],ArrowDown:[0,10]}[e.key];
      if(step){e.preventDefault();turn(yaw+step[0],pitch+step[1])}
    };
  }
  panel.ontoggle=()=>{if(panel.open){arrive();paint()}else stop()};
  const scrub=e=>{
    const b=$('screen').getBoundingClientRect();manual((e.clientX-b.left)/b.width*(d.frames.length-1));
  };
  $('screen').onpointerdown=e=>{$('screen').setPointerCapture(e.pointerId);scrub(e)};
  $('screen').onpointermove=e=>{if($('screen').hasPointerCapture(e.pointerId))scrub(e)};
  document.addEventListener('change',e=>{if(e.target.id==='pitch'&&d){stop();pcm=null;refresh()}});
  document.addEventListener('click',e=>{if(['hear','compare','play','slow'].includes(e.target.id))stop()},true);
  function jump(i,channel){
    if(channel==='aperture'){
      $('mode').value='tasks';refresh();$('sensor').value='lipDistance';refresh();
    }else if(channel&&!channel.includes('_minus_')){
      const [key,axis]=channel.split('_');
      $('mode').value='grid';
      if(!active.includes(key)){
        const k=Object.keys(d.frames[0].points).indexOf(key);
        $('scopeLegend').children[k].onclick();
      }
      refresh();$('sensor').value=key;$('metric').value=axis;refresh();
    }
    manual(i);
  }
  // `playing` of the data is told when playback starts and stops.
  return {revoice,set,play,defer,follow,stop,open:()=>{panel.open=true},panel,sample:()=>idx,jump};
})();

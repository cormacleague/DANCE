'use strict';
// The globe, the tree and the card share one choice: a language or a family. The address keeps it, as in #hi or #Uralic.
(()=>{
  const $=id=>document.getElementById(id),{languages,world,land}=LanguageMap,el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e};
  const find=id=>languages.find(l=>l.id===id),members=f=>languages.filter(l=>l.family===f),families=[...new Set(languages.map(l=>l.family))].sort((a,b)=>members(b).length-members(a).length||(a<b?-1:1));
  const AREAS={Papunesia:'Papunesia and the Pacific'},areaName=a=>AREAS[a]??a;
  let chosen=null; // {language} or {family}
  const isChosen=l=>chosen?.language===l,isKin=l=>chosen&&!isChosen(l)&&l.family===(chosen.family??chosen.language.family);
  $('many').textContent=languages.length;

  // --- Tree ---
  const list=(items,make)=>{const ul=el('ul');for(const x of items){const li=el('li');li.append(...[make(x)].flat());ul.append(li)}return ul};
  const tongue=l=>{const b=el('button','tongue',l.name);b.type='button';b.dataset.id=l.id;b.onclick=()=>{choose({language:l});show()};return b};
  $('tree').append(list(families,f=>{
    const own=members(f),b=el('button','family',f);b.type='button';b.dataset.family=f;b.onclick=()=>{choose({family:f});show()};
    const branches=[...new Set(own.map(l=>l.branch))].sort((x,y)=>own.filter(l=>l.branch===y).length-own.filter(l=>l.branch===x).length||(x<y?-1:1));
    return [b,branches[0]===null?list(own,tongue):list(branches,n=>[el('span','branch',n),list(own.filter(l=>l.branch===n),tongue)])];
  }));

  // --- Card ---
  // On a narrow screen the card is above the tree, so a choice in the tree scrolls up to it.
  const show=()=>{const box=$('card');if(chosen&&$('tree').getBoundingClientRect().left<box.getBoundingClientRect().right)$('globe').scrollIntoView({block:'start',behavior:still.matches?'auto':'smooth'})};
  function card(){
    const box=$('card');box.replaceChildren();
    if(!chosen){box.append(el('p','','Choose a language, or a family to see all its languages here.'));return}
    if(chosen.family){
      const own=members(chosen.family);
      box.append(el('h2','',chosen.family),el('p','',own.length===1?'One language here: '+own[0].name+'.':own.length+' languages here: '+own.map(l=>l.name).join(', ')+'.'));
      return;
    }
    const l=chosen.language,p=el('p','links'),open=el('a','open','Hear it in Vocal Tract →'),chart=el('a','chart','IPA chart →'),more=el('a','','Glottolog ↗');
    open.href='../gl04/index.html?lang='+l.id;chart.href='../charts/index.html#'+l.id;more.href='https://glottolog.org/resource/languoid/id/'+l.code;p.append(open,chart,more);
    const kin=members(l.family).filter(x=>x!==l);
    box.append(el('h2','',l.name),el('p','path',l.line.join(' › ')),el('p','','Model: '+LanguageSources[l.id].voice+' '+(kin.length?'Related here: '+kin.map(x=>x.name).join(', ')+'.':l.line[0].endsWith('(isolate)')?'It has no known relatives anywhere.':'It has no relatives here.')),p);
  }

  // --- How the sample leans ---
  const share=(n,all)=>Math.round(100*n/all)+'%';
  function bars(table,rows){
    const top=Math.max(...rows.flatMap(r=>[r[1]/languages.length,r[2]/world.languages])),body=el('tbody');
    for(const [name,here,all] of rows){
      const tr=el('tr'),td=el('td'),th=el('th','',name);th.scope='row';
      for(const [cls,n,of,who] of [['',here,languages.length,'These languages: '],['world',all,world.languages,'All languages: ']]){
        const b=el('div','bar '+cls),i=el('i');i.style.width=78*n/of/top+'%';b.title=who+n.toLocaleString('en')+' of '+of.toLocaleString('en');
        b.append(el('span','hidden',who),...(n?[i]:[]),el('span','',n?n/of<.005?'<1%':share(n,of):'0'));td.append(b);
      }
      tr.append(th,td);body.append(tr);
    }
    table.append(body);
  }
  const inArea=a=>languages.filter(l=>l.area===a).length,big=Object.entries(world.largest),rest=languages.length-big.reduce((t,[f])=>t+members(f).length,0);
  bars($('areas'),Object.entries(world.areas).map(([a,n])=>[areaName(a),inArea(a),n]));
  bars($('families'),[...big.map(([f,n])=>[f,members(f).length,n]),['All '+(world.families-big.length)+' others',rest,world.languages-big.reduce((t,[,n])=>t+n,0)]]);
  const indo=members('Indo-European').length,none=Object.keys(world.areas).filter(a=>!inArea(a)).map(areaName);
  $('lean').textContent='Toward Eurasia, and toward one family. '+indo+' of the '+languages.length+' languages are Indo-European, or '+share(indo,languages.length)+'. In the world that family has '+share(world.largest['Indo-European'],world.languages)+' of the languages. '+
    'Languages with many published measurements are the easiest to model, and that is where the sample comes from. '+(none.length?'It has no language from '+none.join(' or ')+' yet.':'');
  $('counted').textContent='Out of '+world.languages.toLocaleString('en')+' languages in '+world.families+' families, where a language without relatives counts as a family. The bars show shares of each total, and the largest six families of the world come first.';

  // --- Globe ---
  const canvas=$('globe'),ctx=canvas.getContext('2d'),coast=land.map(p=>p.map(Globe.unpack)),shores=land.flat().flatMap(Globe.shore),still=matchMedia('(prefers-reduced-motion:reduce)');
  const grid=[];for(let lon=-180;lon<180;lon+=30)grid.push(Array.from({length:33},(_,i)=>Globe.ball(lon,-80+5*i)));for(let lat=-60;lat<=60;lat+=30)grid.push(Array.from({length:73},(_,i)=>Globe.ball(-180+5*i,lat)));
  const points=languages.map(l=>({l,at:Globe.ball(...l.at)}));
  const MOST=6;let view={lon:35,lat:25,zoom:1},hover=null,wait=0,trip=0,shown=[];
  const css=n=>getComputedStyle(canvas).getPropertyValue(n).trim();
  function draw(){
    wait=0;
    const size=canvas.clientWidth,tall=canvas.clientHeight,dpr=devicePixelRatio||1;if(!size)return;
    if(canvas.width!==Math.round(size*dpr)||canvas.height!==Math.round(tall*dpr)){canvas.width=Math.round(size*dpr);canvas.height=Math.round(tall*dpr)}
    const R=(Math.min(size,tall)/2-4)*view.zoom,cx=size/2,cy=tall/2,turn=Globe.turner(view.lon,view.lat),ink=css('--ink')||'#222',surface=css('--surface')||'#fff',mute=css('--mute'),accent=css('--accent'),rose=css('--rose')||'#b5502f';
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,size,tall);ctx.save();
    ctx.beginPath();ctx.arc(cx,cy,R,0,7);ctx.fillStyle=css('--air');ctx.fill();ctx.clip();
    ctx.beginPath();for(const line of grid)for(const run of Globe.pieces(line.map(turn)))run.forEach(([x,y],i)=>ctx[i?'lineTo':'moveTo'](cx+R*x,cy+R*y));
    ctx.strokeStyle=mute;ctx.globalAlpha=.25;ctx.lineWidth=1;ctx.stroke();ctx.globalAlpha=1;
    ctx.beginPath();
    for(const rings of coast)for(const shape of Globe.visible(rings.map(r=>r.map(turn)))){
      shape.forEach((p,i)=>{if(p.from!=null)ctx.arc(cx,cy,R,p.from,p.to);else ctx[i?'lineTo':'moveTo'](cx+R*p[0],cy+R*p[1])});ctx.closePath();
    }
    ctx.fillStyle=surface;ctx.fill('evenodd');
    ctx.beginPath();for(const line of shores)for(const run of Globe.pieces(line.map(turn)))run.forEach(([x,y],i)=>ctx[i?'lineTo':'moveTo'](cx+R*x,cy+R*y));
    ctx.strokeStyle=mute;ctx.lineWidth=.8;ctx.stroke();ctx.restore();
    ctx.beginPath();ctx.arc(cx,cy,R,0,7);ctx.strokeStyle=mute;ctx.lineWidth=1.2;ctx.stroke();
    shown=points.map(({l,at})=>{const [x,y,z]=turn(at);return {l,x:cx+R*x,y:cy+R*y,z}}).filter(p=>p.z>.03&&p.x>0&&p.x<size&&p.y>0&&p.y<tall);
    const rank=p=>isChosen(p.l)?3:p.l===hover?2:isKin(p.l)?1:0;shown.sort((a,b)=>rank(a)-rank(b));
    for(const p of shown){
      const r=isChosen(p.l)?6:5;
      ctx.beginPath();ctx.arc(p.x,p.y,r+2,0,7);ctx.fillStyle=surface;ctx.fill();
      ctx.beginPath();ctx.arc(p.x,p.y,r,0,7);ctx.fillStyle=isChosen(p.l)||isKin(p.l)?rose:accent;ctx.fill();
      if(isKin(p.l)){ctx.beginPath();ctx.arc(p.x,p.y,2.2,0,7);ctx.fillStyle=surface;ctx.fill()} // An open dot, so that the color is not alone.
      if(isChosen(p.l)||p.l===hover){ctx.beginPath();ctx.arc(p.x,p.y,r+4,0,7);ctx.strokeStyle=isChosen(p.l)?rose:accent;ctx.lineWidth=2;ctx.stroke()}
    }
    // Names, the important ones first. One that finds no free place beside its dot is left out until you zoom in or choose it.
    const taken=shown.map(p=>[p.x-6,p.y-6,p.x+6,p.y+6]);ctx.textBaseline='middle';ctx.lineJoin='round';
    for(const p of [...shown].reverse()){
      const k=rank(p);ctx.font=(k>1?'600 14px':'500 12.5px')+' system-ui,sans-serif';
      const w=ctx.measureText(p.l.name).width,h=k>1?17:15,gap=isChosen(p.l)?13:10;
      const spots=[[p.x+gap,p.y],[p.x-gap-w,p.y],[p.x-w/2,p.y-gap-h/2],[p.x-w/2,p.y+gap+h/2]].map(([x,y])=>[x,y,[x-2,y-h/2,x+w+2,y+h/2]]),inside=b=>b[0]>=0&&b[2]<=size&&b[1]>=0&&b[3]<=tall;
      const free=spots.find(([,,b])=>inside(b)&&!taken.some(t=>t[0]<b[2]&&t[2]>b[0]&&t[1]<b[3]&&t[3]>b[1]))??(k>1?spots.find(s=>inside(s[2])):null);if(!free)continue;
      taken.push(free[2]);ctx.strokeStyle=surface;ctx.lineWidth=4;ctx.strokeText(p.l.name,free[0],free[1]);ctx.fillStyle=ink;ctx.fillText(p.l.name,free[0],free[1]);
    }
  }
  const redraw=()=>{wait||=requestAnimationFrame(draw)};
  const zoomTo=z=>{view.zoom=Math.max(1,Math.min(MOST,z));$('closer').disabled=view.zoom>=MOST;$('further').disabled=view.zoom<=1;redraw()};
  // Turn to a place, the short way round.
  function go(lon,lat){
    cancelAnimationFrame(trip);const from={...view},by=((lon-from.lon+540)%360+360)%360-180,to=Math.max(-80,Math.min(80,lat)),begin=performance.now();
    if(still.matches){view.lon+=by;view.lat=to;redraw();return}
    const step=now=>{const t=Math.min(1,(now-begin)/600),e=t*t*(3-2*t);view.lon=from.lon+by*e;view.lat=from.lat+(to-from.lat)*e;draw();if(t<1)trip=requestAnimationFrame(step)};trip=requestAnimationFrame(step);
  }
  function choose(what,{turn=true,note=true}={}){
    // A second click takes the choice back.
    chosen=what&&chosen&&note&&chosen.language===what.language&&chosen.family===what.family?null:what;
    for(const b of $('tree').querySelectorAll('button')){const l=find(b.dataset.id);b.setAttribute('aria-pressed',l?isChosen(l):chosen?.family===b.dataset.family);b.classList.toggle('kin',!!l&&!!isKin(l))}
    card();
    if(chosen&&turn){const own=chosen.language?[chosen.language]:members(chosen.family),m=own.map(l=>Globe.ball(...l.at)).reduce((a,b)=>a.map((x,i)=>x+b[i]),[0,0,0]);go(Math.atan2(m[0],m[2])*180/Math.PI,Math.atan2(-m[1],Math.hypot(m[0],m[2]))*180/Math.PI)}
    if(note)history.replaceState(null,'',chosen?'#'+encodeURIComponent(chosen.language?.id??chosen.family):location.pathname+location.search);
    redraw();
  }
  // Dragging turns the globe, two fingers or the wheel zoom, and a click chooses the nearest dot.
  const near=e=>{const b=canvas.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;let best=null,least=e.pointerType==='touch'?24:15;for(const p of shown){const d=Math.hypot(p.x-x,p.y-y);if(d<least){least=d;best=p.l}}return best};
  const fingers=new Map();let moved=0,spread=0;const apart=()=>{const [a,b]=[...fingers.values()];return Math.hypot(a.x-b.x,a.y-b.y)};
  canvas.onpointerdown=e=>{if(e.button)return;cancelAnimationFrame(trip);canvas.setPointerCapture(e.pointerId);fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(fingers.size===1)moved=0;else{moved=99;spread=apart()}};
  canvas.onpointermove=e=>{
    const f=fingers.get(e.pointerId);
    if(!f){const l=near(e);if(l!==hover){hover=l;canvas.classList.toggle('over',!!l);redraw()}return}
    const dx=e.clientX-f.x,dy=e.clientY-f.y;f.x=e.clientX;f.y=e.clientY;moved+=Math.abs(dx)+Math.abs(dy);
    if(fingers.size===2){const now=apart();if(spread)zoomTo(view.zoom*now/spread);spread=now;return}
    if(moved<4)return;
    canvas.classList.add('held');const R=(Math.min(canvas.clientWidth,canvas.clientHeight)/2-4)*view.zoom,k=180/Math.PI/R;
    view.lon-=dx*k;view.lat=Math.max(-90,Math.min(90,view.lat+dy*k));redraw();
  };
  const lift=e=>{const was=fingers.delete(e.pointerId);canvas.classList.remove('held');if(was&&e.type==='pointerup'&&moved<4&&!fingers.size){const l=near(e);if(l)choose({language:l},{turn:false})}};
  canvas.onpointerup=canvas.onpointercancel=lift;canvas.onpointerleave=()=>{if(hover){hover=null;redraw()}};
  canvas.addEventListener('wheel',e=>{e.preventDefault();zoomTo(view.zoom*Math.exp(-e.deltaY*(e.deltaMode?.05:.0015)))},{passive:false});
  canvas.onkeydown=e=>{const s=15/view.zoom,k={ArrowLeft:[-s,0],ArrowRight:[s,0],ArrowUp:[0,s],ArrowDown:[0,-s]}[e.key];
    if(k){view.lon+=k[0];view.lat=Math.max(-90,Math.min(90,view.lat+k[1]));redraw()}else if(e.key==='+'||e.key==='=')zoomTo(view.zoom*1.4);else if(e.key==='-')zoomTo(view.zoom/1.4);else return;e.preventDefault();cancelAnimationFrame(trip)};
  $('closer').onclick=()=>zoomTo(view.zoom*1.5);$('further').onclick=()=>zoomTo(view.zoom/1.5);
  new ResizeObserver(redraw).observe(canvas);new MutationObserver(redraw).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  function fromAddress(){let h='';try{h=decodeURIComponent(location.hash.slice(1))}catch{}const l=find(h);choose(l?{language:l}:families.includes(h)?{family:h}:null,{note:false})}
  addEventListener('hashchange',fromAddress);zoomTo(1);fromAddress();
})();

'use strict';
// The globe on a canvas, with a dot for each language. The languages page and the page for blogs both use it.
// `isChosen` and `isKin` say how to draw a language, `pick` hears which dot was clicked, and `closer` and `further` are the zoom buttons.
// In a frame in a blog post (`framed`), the wheel scrolls the post, and zooms only with Ctrl or a pinch.
function globeView(canvas,{languages,land,isChosen,isKin=()=>false,pick,closer,further,framed=false}){
  const ctx=canvas.getContext('2d'),coast=land.map(p=>p.map(Globe.unpack)),shores=land.flat().flatMap(Globe.shore),still=matchMedia('(prefers-reduced-motion:reduce)');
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
  const zoomTo=z=>{view.zoom=Math.max(1,Math.min(MOST,z));closer.disabled=view.zoom>=MOST;further.disabled=view.zoom<=1;redraw()};
  // Turn to a place, the short way round.
  function go(lon,lat){
    cancelAnimationFrame(trip);const from={...view},by=((lon-from.lon+540)%360+360)%360-180,to=Math.max(-80,Math.min(80,lat)),begin=performance.now();
    if(still.matches||!canvas.clientWidth){view.lon+=by;view.lat=to;redraw();return}
    const step=now=>{const t=Math.min(1,(now-begin)/600),e=t*t*(3-2*t);view.lon=from.lon+by*e;view.lat=from.lat+(to-from.lat)*e;draw();if(t<1)trip=requestAnimationFrame(step)};trip=requestAnimationFrame(step);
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
  const lift=e=>{const was=fingers.delete(e.pointerId);canvas.classList.remove('held');if(was&&e.type==='pointerup'&&moved<4&&!fingers.size){const l=near(e);if(l)pick(l)}};
  canvas.onpointerup=canvas.onpointercancel=lift;canvas.onpointerleave=()=>{if(hover){hover=null;redraw()}};
  canvas.addEventListener('wheel',e=>{if(framed&&!e.ctrlKey)return;e.preventDefault();zoomTo(view.zoom*Math.exp(-e.deltaY*(e.ctrlKey?.01:e.deltaMode?.05:.0015)))},{passive:false});
  canvas.onkeydown=e=>{const s=15/view.zoom,k={ArrowLeft:[-s,0],ArrowRight:[s,0],ArrowUp:[0,s],ArrowDown:[0,-s]}[e.key];
    if(k){view.lon+=k[0];view.lat=Math.max(-90,Math.min(90,view.lat+k[1]));redraw()}else if(e.key==='+'||e.key==='=')zoomTo(view.zoom*1.4);else if(e.key==='-')zoomTo(view.zoom/1.4);else return;e.preventDefault();cancelAnimationFrame(trip)};
  closer.onclick=()=>zoomTo(view.zoom*1.5);further.onclick=()=>zoomTo(view.zoom/1.5);
  new ResizeObserver(redraw).observe(canvas);new MutationObserver(redraw).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  zoomTo(1);
  return {go,redraw};
}

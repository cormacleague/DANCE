'use strict';
const get=id=>document.getElementById(id);
const {MODEL,controls,presets,neutral,shape,resonances}=Geometry;
const initialPosture=new URLSearchParams(location.search).get('start')==='neutral' ? neutral : presets['High front'];
let p={...initialPosture}, tract=shape(p), index=tract.tightest.i;
const sound=soundPanel({
  lab:'GL04', comparison:'Neutral',
  note:'Sustained vowel-like preview · 0.9 s · areas estimated from gaps.',
  frames:other=>Array(901).fill((other?shape(neutral):tract).areas)
});
for(const [key,title,lo,hi,step] of controls){
  get('controls').insertAdjacentHTML('beforeend','<div><label for="'+key+'">'+title+
    '<output id="o'+key+'"></output></label><input type="range" id="'+key+
    '" min="'+lo+'" max="'+hi+'" step="'+step+'"></div>');
  get(key).oninput=()=>{p[key]=+get(key).value;update()};
}
for(const [name,params] of Object.entries(presets)){
  const b=document.createElement('button');
  b.textContent=name;
  b.onclick=()=>{p={...params};update()};
  get('presets').append(b);
}
function update(track=true){
  sound.stop();
  tract=shape(p);
  if(track)index=tract.tightest.i;
  get('status').textContent='';
  for(const [k,,,,,unit] of controls){
    get(k).value=p[k];
    get('o'+k).textContent=k==='extension'?(p[k]*Geometry.dx).toFixed(1)+' mm':p[k]+unit;
  }
  for(const b of get('presets').children)
    b.setAttribute('aria-pressed',controls.every(([k])=>p[k]===presets[b.textContent][k]));
  get('length').textContent=tract.rows.length+' sections · midline '+tract.length.toFixed(1)+' mm';
  const hz=a=>resonances(a).map(f=>Math.round(f/10)*10).join(' · ');
  get('formants').textContent='Resonances '+hz(tract.areas)+' Hz   (Neutral '+hz(shape(neutral).areas)+')';
  get('warning').textContent=tract.rows.some(r=>r.raw<.5)?
    'Narrowing below 0.5 mm. The acoustic tube never closes completely. See model notes.':'';
  get('station').max=tract.rows.length;
  draw();
}
const xy=(x,y)=>[118+2.86*x,303+2.86*y];
const outer=r=>xy(r.x,r.y), inner=r=>xy(r.lx,r.ly);
const label=(x,y,s)=>'<text x="'+x+'" y="'+y+'">'+s+'</text>';
function profile(){
  const rows=tract.rows,r=rows[index],lo=rows.map(inner),hi=rows.map(outer);
  const at=s=>rows.findIndex(r=>r.wall>=s), front=at(151), lip=at(157);
  const mid=lo[front],last=lo[lo.length-1],top=hi[hi.length-1];
  const hinge=xy(Geometry.hinge.x,Geometry.hinge.y);
  // The ramus lies beside the airway, so it is drawn faintly behind it.
  const turn=(x,y)=>{const q=Geometry.rotate(x,y,p.jaw);return xy(q.x,q.y)};
  const angle=turn(-8,-42),chin=turn(88,-52);
  const line=(a,b,color,width)=>'<path d="M'+a+' L'+b+'" fill="none" stroke="'+color+'" stroke-width="'+width+'"/>';
  const path=(a,attrs)=>'<path d="M'+a.join(' L')+'" '+attrs+'/>';
  const start=inner(r),end=outer(r);
  const ref=shape({...neutral,extension:p.extension}).rows.map(inner);
  get('tract').innerHTML=
    '<path d="M118 66 Q190 12 283 22 L'+top[0]+' 22 L'+top+' L'+hi.slice(0,-1).reverse().join(' L')+' L76 300 L76 134 Q77 99 118 66" fill="#e2e7df"/>'+
    '<path d="M'+hinge+' L'+angle+' L'+chin+'" fill="none" stroke="#9a8665" stroke-width="6" stroke-linejoin="round" opacity=".3"/>'+
    '<path d="M'+lo.slice(0,front+1).join(' L')+' Q'+(mid[0]-10)+' '+(mid[1]+45)+' 274 '+(178+4*p.jaw)+' Q184 208 '+(lo[0][0]+36)+' 301 Z" fill="#edd0cb" opacity=".85"/>'+
    path([...hi,...lo.slice().reverse()],'fill="#b3ddd8"')+
    path(hi,'stroke="#365f60" fill="none" stroke-width="3"')+
    path(lo,'stroke="#973f56" fill="none" stroke-width="3"')+
    path(ref,'stroke="#755d5d" stroke-width="1.5" stroke-dasharray="4 4" fill="none"')+
    rows.filter(v=>v.i%2===0).map(v=>line(outer(v),inner(v),'#559f9c',.8)).join('')+
    line(hi[lip],top,'#a54253',6)+path(lo.slice(lip),'fill="none" stroke="#a54253" stroke-width="6" stroke-linejoin="round"')+
    line([angle[0]+.45*(chin[0]-angle[0]),angle[1]+.45*(chin[1]-angle[1])],chin,'#9a8665',6)+'<circle cx="'+hinge[0]+'" cy="'+hinge[1]+'" r="7" fill="#fff" stroke="#9a8665" stroke-width="3"/>'+
    line(start,end,'#ba6702',4)+[start,end].map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="4" fill="#ba6702"/>').join('')+
    label(250,36,'Palate')+label(205,140,'Tongue')+label(chin[0]-18,chin[1]+20,'Jaw')+label(4,38,'Jaw')+label(4,53,'joint')+
    label(100,322,'Glottis')+label(top[0]+9,top[1]+4,'Upper lip')+label(last[0]+9,Math.max(last[1]+4,top[1]+20),'Lower lip')+label(14,219,'Pharynx')+
    line([336,286],[362,286],'#b3ddd8',9)+label(369,291,'Airway')+
    line([336,309],[362,309],'#ba6702',3)+label(369,314,'Section '+(index+1));
}
// Exported files keep the short region names.
const named=r=>({Body:'Tongue body',Tip:'Tongue tip'}[r]??r);
function areaPlot(){
  const svg=get('area'),w=svg.clientWidth,h=svg.clientHeight;
  const rows=tract.rows,dx=(w-45)/rows.length;
  const max=Math.max(400,Math.ceil(Math.max(...rows.map(r=>r.area))/100)*100);
  const y=v=>h-22-(h-36)*v/max;
  let html='';
  for(const v of [0,max/2,max])html+=label(0,y(v)+4,v)+'<path d="M32 '+y(v)+'H'+(w-10)+'" stroke="#d7e2de"/>';
  for(const r of rows){
    html+='<rect x="'+(32+dx*r.i)+'" y="'+y(r.area)+'" width="'+(dx-.7)+'" height="'+(y(0)-y(r.area))+'" fill="'+(r.i===index?'#ba6702':'#398c87')+'"/>';
  }
  html+='<path d="M'+(32+(index+.5)*dx)+' 5V'+y(0)+'" stroke="#ba6702" stroke-width="2"/>';
  for(const s of [0,50,100,150])html+=label(26+(w-45)*s/tract.length,h-5,s);
  svg.innerHTML=html+label(w-24,h-5,'mm');
}
function draw(){
  const r=tract.rows[index];
  get('station').value=index+1;
  get('inspect').textContent=named(r.region)+' · '+r.s.toFixed(1)+' mm from glottis · Gap '+r.gap.toFixed(2)+' mm · Area '+r.area.toFixed(2)+' mm²'+(r.raw<=0?' · Contact':'');
  get('sites').innerHTML=tract.minima.map(a=>'<button class="'+(a.i===index?'active':'')+
    '" data-index="'+a.i+'">'+named(a.region)+'<b>'+a.gap.toFixed(2)+' mm</b><span>at '+a.s.toFixed(1)+' mm</span></button>').join('');
  profile();areaPlot();
}
get('sites').onclick=e=>{const b=e.target.closest('button');if(b){index=+b.dataset.index;draw()}};
get('station').oninput=e=>{index=+e.target.value-1;draw()};
get('area').onpointerdown=e=>{
  const box=get('area').getBoundingClientRect();
  index=Math.max(0,Math.min(tract.rows.length-1,Math.floor((e.clientX-box.left-32)*tract.rows.length/(box.width-45))));
  draw();
};
get('tract').onpointerdown=e=>{
  const pt=new DOMPoint(e.clientX,e.clientY).matrixTransform(get('tract').getScreenCTM().inverse());
  let best=Infinity;
  for(const r of tract.rows){
    const [x,y]=outer(r),[u,v]=inner(r);
    const d=Math.hypot(pt.x-(x+u)/2,pt.y-(y+v)/2);
    if(d<best){best=d;index=r.i}
  }
  draw();
};
window.onresize=areaPlot;
get('reset').onclick=()=>{p={...initialPosture};sound.restore();update()};
function save(ext,data){
  const a=document.createElement('a');
  a.download='DANCE-GL04.'+ext;
  a.href=URL.createObjectURL(new Blob([data],{type:ext==='csv'?'text/csv':'application/json'}));
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),5000);
}
get('csv').onclick=()=>save('csv',['section,region,distance_mm,wall_mm,outer_x_mm,outer_y_mm,inner_x_mm,inner_y_mm,signed_gap_mm,gap_mm,area_mm2,audio_area_mm2',
  ...tract.rows.map(r=>[r.i+1,r.region,r.s,r.wall,r.x,r.y,r.lx,r.ly,r.raw,r.gap,r.area,tract.areas[r.i]].join(','))].join('\n'));
get('save').onclick=()=>save('json',JSON.stringify({model:MODEL,parameters:p,section:index+1,audio:sound.settings()},null,2));
get('open').onclick=()=>get('file').click();
get('file').onchange=async()=>{
  const file=get('file').files[0];
  if(!file)return;
  try{
    if(file.size>20000)throw Error();
    const {model,parameters:q,section,audio}=JSON.parse(await file.text());
    const old=model==='GL-04/1';
    if(old)q.root=0;
    if(!old&&model!==MODEL||!Number.isInteger(section)||section<1)throw Error();
    const size=shape(q).rows.length;
    if(section>(old?44+q.extension:size))throw Error();
    p=Object.fromEntries(controls.map(([k])=>[k,q[k]]));
    index=Math.min(section,size)-1;sound.restore(audio);update(old);
    if(old)get('status').textContent='Opened a GL-04/1 posture in the corrected geometry. Its gaps, areas and sound now differ.';
  }catch{get('status').textContent='Invalid GL-04 file. Posture unchanged.'}
  get('file').value='';
};
update();

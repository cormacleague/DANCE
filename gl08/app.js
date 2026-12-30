'use strict';
const get=id=>document.getElementById(id);
const results=new Map(Vowels.list.map(v=>[v,Vowels.measure(Geometry,v)]));
let chosen=Vowels.find('i'), glide=null, time=0; // A movement to another vowel, or null while one is held.
const heldNote='Sustained voiced preview · 0.9 s · areas estimated from gaps.';
const sound=soundPanel({
  lab:'GL08',comparison:'Neutral',
  note:'<span id="soundNote">'+heldNote+'</span>',
  seek:t=>{if(glide)show(t)},
  prepare:()=>{if(glide)show(0)},
  frames:other=>glide&&!other?glide.frames.map(f=>f.areas):Array(901).fill((other?Geometry.shape(Geometry.neutral):results.get(chosen).tract).areas)
});
// Chart positions in percent. The left edge slopes and the right edge is upright.
const heights={'close':9,'near-close':22.5,'close-mid':36,'mid':49.5,'open-mid':63,'near-open':76.5,'open':90};
const places={front:0,'near-front':.22,central:.5,'near-back':.8,back:1};
const leftEdge=y=>27+25*(y-9)/81, RIGHT=88;
const across=(y,u)=>leftEdge(y)+u*(RIGHT-leftEdge(y));
function chart(){
  const xs=y=>[across(y,0),across(y,.5),RIGHT];
  let html='<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><g fill="none" stroke="var(--grid)" stroke-width="1.5">';
  for(const h of ['close','close-mid','open-mid','open']){const y=heights[h];html+='<path vector-effect="non-scaling-stroke" d="M'+leftEdge(y)+' '+y+'H'+RIGHT+'"/>'}
  for(const i of [0,1,2])html+='<path vector-effect="non-scaling-stroke" d="M'+xs(9)[i]+' 9L'+xs(90)[i]+' 90"/>';
  html+='</g></svg>';
  for(const [h,t] of [['close','Close'],['close-mid','Close-mid'],['open-mid','Open-mid'],['open','Open']])html+='<i style="left:0;top:'+heights[h]+'%">'+t+'</i>';
  const faint=[['ɘ','close-mid','-'],['ɵ','close-mid','+'],['ɞ','open-mid','+']];
  const at=(y,u,side)=>'calc('+across(y,u)+'% '+(side||'+')+' '+(side?'var(--pair)':'0px')+')';
  for(const [s,h,side] of faint)html+='<span aria-hidden="true" style="left:'+at(heights[h],.5,side)+';top:'+heights[h]+'%">'+s+'</span>';
  get('chart').innerHTML=html;
  for(const v of Vowels.list){
    const b=document.createElement('button'), y=heights[v.height];
    b.textContent=v.symbol;b.title=v.name;b.setAttribute('aria-label',v.symbol+', '+v.name);
    b.style.left=at(y,places[v.back],v.symbol==='ʊ'||v.symbol==='æ'||!v.paired?'':v.rounded?'+':'-');b.style.top=y+'%';
    b.onclick=()=>{choose(v);get('hear').click()};
    get('chart').append(b);
  }
}
const signed=x=>(Math.round(x)>0?'+':Math.round(x)<0?'−':'')+Math.abs(Math.round(x))+'%';
const hz=x=>Math.round(x)+' Hz';
const place=s=>s<66?'pharynx':s<72?'top of the pharynx':s<85?'soft palate':s<92?'back of the hard palate':'hard palate';
function tractView(tract,posture){
  const xy=(x,y)=>[(118+2.86*x).toFixed(1),(303+2.86*y).toFixed(1)];
  const rows=tract.rows, hi=rows.map(r=>xy(r.x,r.y)), lo=rows.map(r=>xy(r.lx,r.ly));
  const rest=Geometry.shape({...Geometry.neutral,extension:Math.round(posture.extension)}).rows.map(r=>xy(r.lx,r.ly));
  const front=rows.findIndex(r=>r.wall>=151), lip=rows.findIndex(r=>r.wall>=157), top=hi.at(-1), mid=lo[front];
  const path=(a,attrs)=>'<path d="M'+a.join(' L')+'" '+attrs+'/>', label=(x,y,s)=>'<text x="'+x+'" y="'+y+'">'+s+'</text>';
  // Keep the label inside the tongue in every posture.
  const deep=rows.find(r=>r.wall>=66), len=Math.hypot(deep.lx-deep.x,deep.ly-deep.y);
  const within=xy(deep.lx+20*(deep.lx-deep.x)/len,deep.ly+20*(deep.ly-deep.y)/len);
  get('tract').innerHTML=
    '<path d="M118 66 Q190 12 283 22 L'+top[0]+' 22 L'+top+' L'+hi.slice(0,-1).reverse().join(' L')+' L76 300 L76 134 Q77 99 118 66" fill="var(--bone)"/>'+
    '<path d="M'+lo.slice(0,front+1).join(' L')+' Q'+(mid[0]-10)+' '+(+mid[1]+45)+' 274 '+(178+4*posture.jaw)+' Q184 208 '+(+lo[0][0]+36)+' 301 Z" fill="var(--tissue)" opacity=".85"/>'+
    path([...hi,...lo.slice().reverse()],'fill="var(--air)"')+path(hi,'fill="none" stroke="var(--ink)" stroke-width="3"')+
    path(lo,'fill="none" stroke="var(--rose,#973f56)" stroke-width="3"')+path(rest,'fill="none" stroke="var(--mute)" stroke-width="1.5" stroke-dasharray="4 4"')+
    path([hi[lip],top],'stroke="var(--rose,#a54253)" stroke-width="6"')+path(lo.slice(lip),'fill="none" stroke="var(--rose,#a54253)" stroke-width="6" stroke-linejoin="round"')+
    label(250,36,'Palate')+'<text text-anchor="middle" x="'+within[0]+'" y="'+within[1]+'">Tongue</text>'+label(100,320,'Glottis')+label(290,300,'Dashed: neutral posture');
}
const PATH=5; // ms between formant points along a movement
let spot;
function plot(){
  const w=get('plot').clientWidth, h=Math.min(380,Math.max(280,w*.5)), L=46,B=34;
  get('plot').setAttribute('viewBox','0 0 '+w+' '+h);get('plot').style.height=h+'px';
  // Logarithmic, with F2 falling to the right and F1 rising downward, as on a vowel chart.
  const X=f=>L+(w-L-18)*Math.log(2700/f)/Math.log(2700/500), Y=f=>12+(h-B-20)*Math.log(f/210)/Math.log(950/210);
  const text=(x,y,s,a='middle')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+a+'">'+s+'</text>';
  let html='';
  for(const f of [600,1000,1500,2400])html+='<path d="M'+X(f)+' 8V'+(h-B)+'" stroke="var(--grid)"/>'+text(X(f),h-B+15,f);
  for(const f of [250,400,600,900])html+='<path d="M'+L+' '+Y(f)+'H'+(w-8)+'" stroke="var(--grid)"/>'+text(L-6,Y(f)+4,f,'end');
  html+=text((L+w)/2,h-3,'F2 (Hz)')+text(2,11,'F1 (Hz)','start');
  if(glide)html+='<path id="path" d="M'+glide.path.map(([a,b])=>X(b).toFixed(1)+' '+Y(a).toFixed(1)).join('L')+'" fill="none" stroke="var(--gold,#a35c00)" stroke-width="3" stroke-linejoin="round" opacity=".8"/>';
  for(const v of Vowels.list){
    const {formants:[a,b]}=results.get(v),[c,d]=v.reference,on=v===chosen||v===glide?.to, color=on?'var(--gold,#a35c00)':'var(--accent)';
    html+='<path d="M'+X(b)+' '+Y(a)+'L'+X(d)+' '+Y(c)+'" stroke="'+color+'" stroke-width="1.5"/>'+
      '<circle cx="'+X(d)+'" cy="'+Y(c)+'" r="8" fill="none" stroke="'+(on?color:'var(--mute)')+'" stroke-width="1.5"/>'+
      '<circle cx="'+X(b)+'" cy="'+Y(a)+'" r="'+(on?6:4.5)+'" fill="'+color+'"/>'+
      '<text x="'+(X(d)+(v.rounded?11:-11))+'" y="'+(Y(c)-6)+'" text-anchor="'+(v.rounded?'start':'end')+'" font-size="17" fill="var(--ink)">'+v.symbol+'</text>';
  }
  get('plot').innerHTML=html+(glide?'<circle id="dot" r="7" fill="var(--ink)" stroke="var(--surface)" stroke-width="2"/>':'');
  spot=([a,b])=>{get('dot')?.setAttribute('transform','translate('+X(b)+' '+Y(a)+')')};
  if(glide)spot(glide.path[Math.min(glide.path.length-1,Math.round(time/PATH))]);
}
const row=(name,cells)=>'<tr><td>'+name+'</td>'+cells.map(c=>'<td>'+c+'</td>').join('')+'</tr>';
const heads=names=>{get('facts').tHead.innerHTML='<tr><th></th>'+names.map(n=>'<th>'+n+'</th>').join('')+'</tr>'};
const sentence=s=>s[0].toUpperCase()+s.slice(1);
function choose(v){
  const to=Vowels.find(get('to').value);
  if(to&&to!==v)return start(v,to);
  get('to').value='';
  sound.stop();chosen=v;glide=null;
  get('timer').hidden=get('pathKey').hidden=true;get('open').hidden=false;
  get('soundNote').textContent=heldNote;
  heads(['Model','Reference','Difference']);
  const r=results.get(v);
  for(const b of get('chart').querySelectorAll('button'))b.setAttribute('aria-pressed',b.textContent===v.symbol);
  get('symbol').textContent=v.symbol;get('name').textContent=sentence(v.name);
  get('facts').tBodies[0].innerHTML=['F1','F2'].map((n,i)=>row(n,[hz(r.formants[i]),hz(v.reference[i]),signed(r.error[i])])).join('');
  get('shape').textContent='The tongue comes closest at the '+place(r.narrow.wall)+', with a gap of '+r.narrow.gap.toFixed(1)+' mm. The lips are '+r.lips.gap.toFixed(1)+' mm apart'+(v.rounded?' and protruded.':'.');
  get('fit').textContent=r.error.some(e=>Math.abs(e)>5)?'The model does not reach this vowel closely. Expect the sound to be off.'+(Vowels.merged(DanceAudio.resonances(r.tract.areas),r.formants)?' In the sound, F1 and F2 blur into one broad peak.':''):'';
  get('open').href='../gl04/index.html?vowel='+encodeURIComponent(v.symbol);
  tractView(r.tract,v.posture);plot();
}
function start(from,to){
  sound.stop();chosen=from;
  glide=Vowels.move(Geometry,from,to,+get('reach').value);
  glide.path=glide.frames.filter((f,t)=>t%PATH===0).map(f=>Geometry.resonances(f.areas,2));
  get('timer').hidden=get('pathKey').hidden=false;get('open').hidden=true;
  get('time').max=glide.last;
  for(const b of get('chart').querySelectorAll('button'))b.setAttribute('aria-pressed',b.textContent===from.symbol||b.textContent===to.symbol);
  get('symbol').textContent=from.symbol+' → '+to.symbol;
  get('name').textContent=sentence(from.name).replace(/ vowel$/,'')+' to '+to.name;
  get('soundNote').textContent='Voiced preview of the movement · '+(glide.last/1000).toFixed(1)+' s · areas estimated from gaps.';
  get('fit').textContent='';
  heads(['Start','Now','End']);
  show(0);plot();
}
function show(t){
  time=Math.max(0,Math.min(glide.last,t));
  const f=glide.frames[time],{path}=glide,k=Math.min(path.length-1,Math.round(time/PATH));
  get('time').value=time;get('now').textContent=time+' ms';
  get('facts').tBodies[0].innerHTML=['F1','F2'].map((n,i)=>row(n,[path[0],path[k],path.at(-1)].map(p=>hz(p[i])))).join('');
  const narrow=f.minima.slice(0,3).reduce((a,b)=>a.raw<=b.raw?a:b);
  get('shape').textContent='The tongue comes closest at the '+place(narrow.wall)+', with a gap of '+narrow.gap.toFixed(1)+' mm. The lips are '+f.minima[3].gap.toFixed(1)+' mm apart.';
  tractView(f,glide.postures[time]);spot?.(path[k]);
}
for(const v of Vowels.list)get('to').add(new Option(v.symbol+'  '+v.name,v.symbol));
get('to').onchange=()=>{const moving=!!Vowels.find(get('to').value)&&get('to').value!==chosen.symbol;choose(chosen);if(moving)get('hear').click()};
get('reach').onchange=()=>choose(chosen);
get('time').oninput=()=>{const t=+get('time').value;sound.stop();show(t)};
get('all').tBodies[0].innerHTML=Vowels.list.map(v=>{const r=results.get(v);
  return '<tr><td>'+v.symbol+'</td><td>'+r.formants.map(Math.round).join(', ')+'</td><td>'+v.reference.join(', ')+'</td><td>'+r.error.map(signed).join(', ')+'</td><td>'+v.source+'</td></tr>'}).join('');
get('csv').onclick=()=>{
  const keys=Geometry.controls.map(([k])=>k);
  const rows=[['vowel','name','model_f1_hz','model_f2_hz','reference_f1_hz','reference_f2_hz','reference_source',...keys,'narrowest_wall_mm','narrowest_gap_mm','lip_gap_mm'],
    ...Vowels.list.map(v=>{const r=results.get(v);return [v.symbol,v.name,...r.formants,...v.reference,v.source,...keys.map(k=>v.posture[k]),r.narrow.wall,r.narrow.gap,r.lips.gap]})];
  const a=document.createElement('a');
  a.download='DANCE-GL08.csv';
  a.href=URL.createObjectURL(new Blob(['\ufeff'+rows.map(r=>r.join(',')).join('\n')],{type:'text/csv'}));
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
};
window.addEventListener('resize',plot);
chart();choose(chosen);

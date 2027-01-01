'use strict';
const get=id=>document.getElementById(id);
const results=new Map([...Vowels.list,...Vowels.nasals].map(v=>[v,Vowels.measure(Geometry,v)]));
let chosen=Vowels.find('i'), glide=null, time=0; // A movement to another vowel, or null while one is held.
const lengths={hold:['Hold',900,''],'extra-short':['Extra-short',80,'\u0306'],short:['Short',160,''],half:['Half-long',240,'ˑ'],long:['Long',320,'ː']};
const tones=[['','Flat'],['5','˥ Extra high'],['4','˦ High'],['3','˧ Mid'],['2','˨ Low'],['1','˩ Extra low'],['15','˩˥ Rising'],['51','˥˩ Falling'],['45','˦˥ High rising'],['12','˩˨ Low rising'],['354','˧˥˦ Rising-falling'],['214','˨˩˦ Falling-rising']];
const marks=['','˩','˨','˧','˦','˥'];
const still=()=>lengths[get('length').value][1],open=()=>chosen.nasal||get('nose').checked,mute=()=>get('voiceless').checked,levels=()=>[...get('tone').value].map(Number);
const span=other=>glide&&!other?glide.last:other&&glide?900:still();
const heldNote=()=>(mute()?'Preview without voice · ':'Sustained voiced preview · ')+still()/1000+' s · areas estimated from gaps.';
// What the nose and the vocal folds add. Without either, the sound is the plain voiced tube.
function air(){
  if(!open()&&!mute())return;
  const list=glide?glide.frames:Array(still()+1).fill(results.get(chosen).tract),fill=x=>list.map(()=>x),port=open()?{port:fill(100)}:{};
  if(!mute())return {voice:fill(1),breath:fill(0),hiss:fill(0),at:fill(20),...port};
  const {flow}=DanceFlow.run(DanceFlow.narrow(list),fill(DanceFlow.BASE.peak),fill(open()?100:0));
  return {...flow,voice:fill(0)};
}
const sound=soundPanel({
  lab:'GL08',comparison:'Neutral',
  note:'<span id="soundNote"></span>',
  voices(other,hz){
    if(other)return TractVoice.held(Geometry.shape(Geometry.neutral),span(true)+1,hz);
    const list=glide?glide.frames:Array(still()+1).fill(results.get(chosen).tract),fill=x=>list.map(()=>x);
    const tune=levels().length&&!mute()?Vowels.tone(levels(),span()).map(st=>hz*2**(st/12)):hz;
    return TractVoice.shapes(list,tune,{...(open()&&{port:fill(100)}),...(mute()&&{glottis:fill(DanceFlow.BASE.peak)})});
  },
  seek:t=>{if(glide)show(t)},
  prepare:()=>{if(glide)show(0)},
  flow:other=>other?undefined:air(),
  melody:other=>other||!levels().length||mute()?null:Vowels.tone(levels(),span()),
  frames:other=>glide&&!other?glide.frames.map(f=>f.areas):Array(span(other)+1).fill((other?Geometry.shape(Geometry.neutral):results.get(chosen).tract).areas)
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
  const at=(y,u,side)=>'calc('+across(y,u)+'% '+(side||'+')+' '+(side?'var(--pair)':'0px')+')';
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
  for(const v of chosen.nasal?[...Vowels.list,chosen]:Vowels.list){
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
  get('soundNote').textContent=heldNote();
  heads(['Model','Reference','Difference']);
  const r=results.get(v);
  for(const b of document.querySelectorAll('#chart button,#nasals button'))b.setAttribute('aria-pressed',b.textContent===v.symbol);
  get('symbol').textContent=written();get('length').disabled=false;get('nose').disabled=!!v.nasal;get('name').textContent=sentence(v.name);
  get('facts').tBodies[0].innerHTML=['F1','F2'].map((n,i)=>row(n,[hz(r.formants[i]),hz(v.reference[i]),signed(r.error[i])])).join('');
  get('shape').textContent='The tongue comes closest at the '+place(r.narrow.wall)+', with a gap of '+r.narrow.gap.toFixed(1)+' mm. The lips are '+r.lips.gap.toFixed(1)+' mm apart'+(v.rounded?' and protruded.':'.');
  get('fit').textContent=r.error.some(e=>Math.abs(e)>5)?'The model does not reach this vowel closely. Expect the sound to be off.'+(Vowels.merged(DanceAudio.resonances(r.tract.areas),r.formants)?' In the sound, F1 and F2 blur into one broad peak.':''):'';
  get('open').hidden=!!v.nasal;get('open').href='../gl04/index.html?vowel='+encodeURIComponent(v.symbol);
  tractView(get('tract'),r.tract,v.posture);plot();
}
function start(from,to){
  sound.stop();chosen=from;get('length').disabled=true;get('nose').disabled=!!from.nasal;
  glide=Vowels.move(Geometry,from,to,+get('reach').value);
  glide.path=glide.frames.filter((f,t)=>t%PATH===0).map(f=>Geometry.resonances(f.areas,2));
  get('timer').hidden=get('pathKey').hidden=false;get('open').hidden=true;
  get('time').max=glide.last;
  for(const b of document.querySelectorAll('#chart button,#nasals button'))b.setAttribute('aria-pressed',b.textContent===from.symbol||b.textContent===to.symbol);
  get('symbol').textContent=from.symbol+' → '+to.symbol;
  get('name').textContent=sentence(from.name).replace(/ vowel$/,'')+' to '+to.name;
  get('soundNote').textContent=(mute()?'Preview of the movement without voice · ':'Voiced preview of the movement · ')+(glide.last/1000).toFixed(1)+' s · areas estimated from gaps.';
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
  tractView(get('tract'),f,glide.postures[time]);spot?.(path[k]);
}
// The chosen vowel with its marks: length, no voice, open nose, and tone.
function written(){
  const s=chosen.symbol.normalize('NFD'),l=lengths[get('length').value][2];
  return s+(mute()?'\u0325':'')+(open()&&!chosen.nasal?'\u0303':'')+l+levels().map(n=>marks[n]).join('');
}
for(const v of Vowels.nasals){
  const b=document.createElement('button');b.textContent=v.symbol;b.title='Nasal '+Vowels.find(v.oral).name;b.setAttribute('aria-label',v.symbol+', nasal '+Vowels.find(v.oral).name);
  b.onclick=()=>{choose(v);get('hear').click()};get('nasals').append(b);
}
for(const k in lengths)get('length').add(new Option(lengths[k][0],k));
for(const [k,name] of tones)get('tone').add(new Option(name,k));
for(const id of ['length','tone','nose','voiceless'])get(id).onchange=()=>{choose(chosen);get('hear').click()};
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

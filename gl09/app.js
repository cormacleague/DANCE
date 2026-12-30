'use strict';
const get=id=>document.getElementById(id);
const STEP=5; // ms between formant points
let c=Consonants.find('b'),v=Vowels.find('a'),run,track,time=0,level;
const sound=soundPanel({
  lab:'GL09',comparison:'Voiced, no noise',
  note:'Vowel, consonant, vowel · noise and voicing follow estimated air pressure.',
  seek:t=>show(t),prepare:()=>show(0),
  frames:()=>run.frames.map(f=>f.areas),flow:other=>other?undefined:run.flow
});
// IPA layout. Each cell lists voiceless then voiced, with - for an empty side.
const places=['Bilabial','Labiodental','Dental','Alveolar','Postalveolar','Retroflex','Palatal','Velar','Uvular','Pharyngeal','Glottal'];
const manners={
  'Plosive':'pb|||td||ʈɖ|cɟ|kɡ|qɢ||ʔ-','Nasal':'-m|-ɱ||-n||-ɳ|-ɲ|-ŋ|-ɴ||','Trill':'-ʙ|||-r|||||-ʀ||','Tap or flap':'|-ⱱ||-ɾ||-ɽ|||||',
  'Fricative':'ɸβ|fv|θð|sz|ʃʒ|ʂʐ|çʝ|xɣ|χʁ|ħʕ|hɦ','Lateral fricative':'|||ɬɮ|||||||','Approximant':'|-ʋ||-ɹ||-ɻ|-j|-ɰ|||','Lateral approximant':'|||-l||-ɭ|-ʎ|-ʟ|||'
};
function button(symbol){
  const x=Consonants.find(symbol),b=document.createElement('button');
  b.textContent=symbol;b.title=sentence(x.name);b.setAttribute('aria-label',symbol+', '+x.name);
  b.onclick=()=>{c=x;update();get('hear').click()};
  return b;
}
const sentence=s=>s[0].toUpperCase()+s.slice(1);
function chart(){
  const t=get('table');
  t.innerHTML='<thead><tr><th></th>'+places.map(p=>'<th scope="col">'+p+'</th>').join('')+'</tr></thead><tbody></tbody>';
  for(const [name,line] of Object.entries(manners)){
    const row=t.tBodies[0].insertRow();
    row.innerHTML='<th scope="row">'+name+'</th>';
    for(const pair of line.split('|')){
      const cell=row.insertCell();
      for(const s of pair){
        if(Consonants.find(s)){cell.append(button(s));continue}
        const faint=document.createElement('span');
        faint.setAttribute('aria-hidden','true');faint.textContent=s==='-'?'':s;cell.append(faint);
      }
    }
  }
  get('other').append('Labial-velar approximant ',button('w'));
}
const hz=f=>f===null?'–':Math.round(f)+' Hz';
const signed=x=>(Math.round(x)>0?'+':Math.round(x)<0?'−':'')+Math.abs(Math.round(x))+'%';
function update(){
  sound.stop();
  run=Consonants.run(c,v);
  // Below half a millimeter the tube no longer has useful formants.
  track=run.frames.filter((f,t)=>t%STEP===0).map(f=>f.tightest.raw<.5?null:Geometry.resonances(f.areas,3));
  level=run.flow.breath.map((x,t)=>x+run.flow.hiss[t]);
  for(const b of document.querySelectorAll('#table button,#other button'))b.setAttribute('aria-pressed',b.textContent===c.symbol);
  get('symbol').textContent=v.symbol+c.symbol+v.symbol;get('name').textContent=sentence(c.name);
  get('time').max=run.last;get('refHead').hidden=!c.reference;
  get('fit').textContent=summary();
  show(run.shut?Math.round((run.shut[0]+run.shut[1])/2):run.peak);plot();
}
function summary(){
  if(c.reference){
    const e=Geometry.resonances(run.frames[run.peak].areas,3).map((f,i)=>signed(100*(f/c.reference[i]-1)));
    return 'At its height, F1, F2, and F3 differ from Klatt’s (1980) values by '+e.slice(0,2).join(', ')+', and '+e[2]+'.';
  }
  const off=run.can.findIndex((on,t)=>t>Consonants.LEAD&&!on);
  if(!run.shut)return off<0?'The vocal folds can vibrate throughout.':'Voicing stops for '+(run.can.findIndex((on,t)=>t>off&&on)-off)+' ms.';
  const [from,to]=run.shut,back=run.can.findIndex((on,t)=>t>=to&&on)-to;
  return 'The airway is closed for '+(to-from)+' ms. Voicing can start again '+back+' ms after it opens.';
}
let cursor;
function plot(){
  const w=get('plot').clientWidth,h=290,L=62,R=w-8,X=t=>L+(R-L)*t/run.last,Y=f=>172-160*f/3500;
  get('plot').setAttribute('viewBox','0 0 '+w+' '+h);get('plot').style.height=h+'px';
  const text=(x,y,s,a='end')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+a+'">'+s+'</text>';
  let html=run.shut?'<rect x="'+X(run.shut[0])+'" y="8" width="'+(X(run.shut[1])-X(run.shut[0]))+'" height="250" fill="var(--soft)"/>':'';
  for(const f of [0,1000,2000,3000])html+='<path d="M'+L+' '+Y(f)+'H'+R+'" stroke="var(--grid)"/>'+text(L-6,Y(f)+4,f);
  html+=text(2,Y(3500)+5,'Hz','start');
  for(const i of [0,1,2]){
    let d='',on=false;
    track.forEach((p,k)=>{if(!p||p[i]>3500){on=false;return}d+=(on?'L':'M')+X(k*STEP).toFixed(1)+' '+Y(p[i]).toFixed(1);on=true});
    html+='<path class="track" d="'+d+'" fill="none" stroke="var(--accent)" stroke-width="2.5"/>'+text(R-2,Y(track[0][i])-6,'F'+(i+1));
  }
  // Spans where voicing is possible.
  html+=text(L-6,199,'Voicing');
  for(let t=0;t<=run.last;t++)if(run.can[t]&&!run.can[t-1]){
    let e=t;while(run.can[e+1])e++;
    html+='<rect class="voiced" x="'+X(t)+'" y="190" width="'+(X(e)-X(t))+'" height="10" rx="3" fill="var(--rose,#a54253)"/>';t=e;
  }
  const top=Math.max(.06,...level),N=x=>256-42*x/top;
  html+=text(L-6,246,'Noise')+'<path d="M'+X(0)+' 256'+level.map((x,t)=>t%3?'':'L'+X(t).toFixed(1)+' '+N(x).toFixed(1)).join('')+'L'+R+' 256Z" fill="var(--gold,#a35c00)" opacity=".75"/>';
  for(let t=0;t<=run.last;t+=200)html+=text(X(t),276,t,'middle');
  html+=text(R,289,'ms');
  get('plot').innerHTML=html+(run.shut?text(X(run.shut[1])+5,20,'Closed','start'):'')+'<path id="cursor" d="M0 8V260" stroke="var(--ink)" stroke-width="1.5"/>';
  cursor=t=>get('cursor').setAttribute('transform','translate('+X(t)+')');cursor(time);
}
function show(t){
  time=Math.max(0,Math.min(run.last,t));
  const f=run.frames[time],p=track[Math.min(track.length-1,Math.round(time/STEP))];
  get('time').value=time;get('now').textContent=time+' ms';
  get('facts').tBodies[0].innerHTML=[0,1,2].map(i=>'<tr><td>F'+(i+1)+'</td><td>'+hz(track[0][i])+'</td><td>'+hz(p?.[i]??null)+'</td>'+(c.reference?'<td>'+c.reference[i]+' Hz</td>':'')+'</tr>').join('')+
    '<tr><td>Mouth pressure</td><td>'+run.mouth[0].toFixed(1)+'</td><td>'+run.mouth[time].toFixed(1)+' cm H₂O</td>'+(c.reference?'<td></td>':'')+'</tr>';
  const [tongue,lips]=[f.minima.slice(0,3).reduce((a,b)=>a.raw<=b.raw?a:b),f.minima[3]];
  get('shape').textContent=(tongue.raw<=0?'The tongue touches the '+where(tongue.wall):'The tongue comes closest at the '+where(tongue.wall)+', with a gap of '+tongue.gap.toFixed(1)+' mm')+
    (lips.raw<=0?'. The lips are closed.':'. The lips are '+lips.gap.toFixed(1)+' mm apart.');
  tractView(get('tract'),f,run.postures[time],run.frames[0],'Dashed: the vowel');cursor?.(time);
}
const where=s=>s>=140?'ridge behind the teeth':place(s);
for(const x of Vowels.list)get('vowel').add(new Option(x.symbol+'  '+x.name,x.symbol,false,x===v));
get('vowel').onchange=()=>{v=Vowels.find(get('vowel').value);update();get('hear').click()};
get('time').oninput=()=>{const t=+get('time').value;sound.stop();show(t)};
get('csv').onclick=()=>{
  const rows=[['consonant','vowel','time_ms','f1_hz','f2_hz','f3_hz','narrowest_gap_mm','narrowest_wall_mm','lip_gap_mm','mouth_pressure_cmh2o','glottal_area_cm2','voicing_possible','breath','hiss'],
    ...run.frames.map((f,t)=>[c.symbol,v.symbol,t,...(f.tightest.raw<.5?['','','']:Geometry.resonances(f.areas,3)),f.tightest.raw,f.tightest.wall,f.minima[3].raw,run.mouth[t],run.glottis[t],+run.can[t],run.flow.breath[t],run.flow.hiss[t]])];
  const a=document.createElement('a');
  a.download='DANCE-GL09.csv';
  a.href=URL.createObjectURL(new Blob(['\ufeff'+rows.map(r=>r.join(',')).join('\n')],{type:'text/csv'}));
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
};
window.addEventListener('resize',plot);
chart();update();

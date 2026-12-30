'use strict';
const $=id=>document.getElementById(id);
const {people,native,groups,accounts,defaults,bounds,run,check,csv,version,doi,BEFORE,AFTER,left,settle,scatter,tell,predict,pulls,speakers,measures,lips,rounded}=Setting;
let p={...defaults},trial;
const fixed=n=>(Math.abs(n)<.005?0:n).toFixed(2).replace('-','−'),signed=n=>(n>=.005?'+':'')+fixed(n);
const line=(x,y,u,v,stroke='var(--grid,#cedbd5)',dash='',width=1)=>'<line x1="'+x+'" y1="'+y+'" x2="'+u+'" y2="'+v+'" stroke="'+stroke+'" stroke-dasharray="'+dash+'" stroke-width="'+width+'"/>';
const text=(x,y,s,anchor='middle',more='')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" '+more+'>'+s+'</text>';
const curve=(points,color,dash='')=>'<polyline points="'+points.join(' ')+'" fill="none" stroke="'+color+'" stroke-width="3" stroke-dasharray="'+dash+'"/>';
const colors=['var(--accent,#00796d)','var(--rose,#aa3c63)'];

// Measured groups
const greater={1:'English',0:'No difference','-1':'French'};
$('groups').tBodies[0].innerHTML=Object.values(groups).map(g=>'<tr><td>'+g.name+'</td><td>'+greater[g.xray]+'</td><td>'+greater[g.ultrasound]+
  ' <small>'+g.mm.map(x=>x.toFixed(1)).join(' and ')+' mm, p = '+g.p.toFixed(3).slice(1)+'</small></td><td>'+(g.xray===g.ultrasound?'Yes':g.xray*g.ultrasound<0?'<b>Opposite</b>':'Only the first found one')+'</td></tr>').join('');

// Eight bilinguals, in groups by how they sound to listeners
const rank=['Both','English only','French only','Neither'],order=Object.keys(people).sort((a,b)=>rank.indexOf(native[a])-rank.indexOf(native[b])||a-b);
for(const id of order){
  $('speaker').add(new Option('#'+id,id));
  $('all').insertAdjacentHTML('beforeend','<tr><td>#'+id+'</td>'+people[id].map(a=>'<td>'+signed(a[0]-a[2])+(a[4]?' *':'')+'</td>').join('')+'<td>'+native[id]+'</td></tr>');
}
// All twelve measures
const sign={'+':['EN','en'],'-':['FR','fr'],0:['·',''],'?':['n/a','']};
$('twelve').innerHTML='<thead><tr><th>Greater in</th>'+speakers.map(id=>'<th>#'+id+'</th>').join('')+'</tr></thead><tbody>'+
  measures.map(([name,row])=>'<tr'+(/forward/.test(name)?' class="selected"':'')+'><td>'+name+'</td>'+[...row].map(c=>'<td class="'+sign[c][1]+'">'+sign[c][0]+'</td>').join('')+'</tr>').join('')+'</tbody>';
function dots(i){
  const X=d=>240+26*d,Y=n=>58+n*28;
  let s=text(8,16,i?'Lower lip protrusion':'Tongue tip height','start','class="title"')+line(X(0),36,X(0),288,'var(--ink,#163d40)');
  for(const d of [-6,-3,3,6])s+=line(X(d),36,X(d),288);
  for(const d of [-6,-3,0,3,6])s+=text(X(d),306,signed(d).replace('.00',''));
  s+=text(X(-6),326,i?'← French forward':'← French higher','start')+text(X(6.6),326,i?'English forward →':'English higher →','end');
  order.forEach((id,n)=>{
    const a=people[id][i],d=a[0]-a[2],on=+id===p.speaker,y=Y(n);
    s+='<g data-id="'+id+'" class="pick">'+(on?'<rect x="2" y="'+(y-14)+'" width="416" height="28" rx="6" fill="var(--hover,#e2f3ed)"/>':'<rect x="2" y="'+(y-14)+'" width="416" height="28" fill="transparent"/>')+
      text(8,y+5,'#'+id+(n===0||native[order[n-1]]!==native[id]?' · '+{Both:'native in both','English only':'English','French only':'French',Neither:'neither'}[native[id]]:''),'start','class="small"')+
      line(X(0),y,X(d),y,colors[i],'',2)+'<circle cx="'+X(d)+'" cy="'+y+'" r="6" stroke="'+colors[i]+'" stroke-width="2.5" fill="'+(a[4]?colors[i]:'var(--surface,#fff)')+'"/></g>';
  });
  return s;
}
function speaker(){
  $('speaker').value=p.speaker;$('dotsTip').innerHTML=dots(0);$('dotsLip').innerHTML=dots(1);
  for(const g of document.querySelectorAll('.pick'))g.onclick=()=>{p.speaker=+g.dataset.id;render()};
  $('native').textContent='Listeners took speaker '+p.speaker+' for a native speaker of '+{Both:'both languages',Neither:'neither language','French only':'French only','English only':'English only'}[native[p.speaker]]+'.'+
    (p.speaker===21?' When both languages were in play, this speaker’s tongue tip followed English and the lower lip followed French.':'');
  $('measures').innerHTML=people[p.speaker].map((a,i)=>{const [en,se,fr,sf,sig]=a;return '<div class="measure"><b class="'+(i?'lip':'tip')+'">'+(i?'Lower lip protrusion':'Tongue tip height')+'</b>'+
    '<div><small>French</small>'+fixed(fr)+' ± '+fixed(sf)+'</div><div><small>English</small>'+fixed(en)+' ± '+fixed(se)+'</div><div><small>English − French</small><b>'+signed(en-fr)+' mm</b> '+(sig?'(p &lt; .05)':'(not significant)')+
    '</div><div><small>From one pause</small>language guessed right '+Math.round(100*tell(a))+'% of the time</div></div>'}).join('');
}

// Pause
const pairs={'Open vowel → tongue tip sound':[-8,-4,6,3],'Tongue tip sound → open vowel':[6,3,-8,-4],'Rounded vowel → spread vowel':[-3,6,2,-3],'Spread vowel → rounded vowel':[2,-3,-3,6]};
for(const name in pairs)$('sounds').add(new Option(name));
$('sounds').add(new Option('Custom'));
for(const [k,name] of Object.entries(accounts))$('account').add(new Option(name,k));
const about={setting:'The tongue and lips leave the last sound at once and settle. Shortly before speech they move on.',hold:'Nothing moves until it is time to prepare the next sound. No resting posture ever appears.',glide:'The mouth drifts evenly from one sound to the next. It can pass the resting posture without aiming for it.'};
const labels={pause:['Pause',' ms'],lead:['Movement starts before the voice',' ms'],rate:['Movement rate ω',' per second'],lean:['Lean toward the next sound','%'],tip0:['Last sound, tongue tip',' mm'],lip0:['Last sound, lower lip',' mm'],tip1:['Next sound, tongue tip',' mm'],lip1:['Next sound, lower lip',' mm']};
let host=$('fields');
for(const k in labels){
  if(k==='tip0'){host.insertAdjacentHTML('beforeend','<details><summary>Positions of the two sounds</summary></details>');host=host.lastElementChild}
  const [a,b]=bounds[k];
  host.insertAdjacentHTML('beforeend','<label for="'+k+'"><output id="o'+k+'"></output>'+labels[k][0]+'<input type="range" min="'+a+'" max="'+b+'" step="'+(k==='pause'||k==='lead'?10:k==='lean'?5:1)+'" id="'+k+'"></label>');
  $(k).oninput=()=>{p[k]=+$(k).value;render()};
}
let X;
const Y=mm=>110-7*mm;
function render(t){
  trial=run(p);speaker();$('status').textContent='';
  for(const k of ['account','language'])$(k).value=p[k];
  for(const k in labels){$(k).value=p[k];$('o'+k).textContent=p[k]+labels[k][1]}
  const now=[p.tip0,p.lip0,p.tip1,p.lip1].join();
  $('sounds').value=Object.keys(pairs).find(n=>pairs[n].join()===now)??'Custom';
  $('assume').textContent=about[p.account];
  const last=p.pause+AFTER;$('seek').min=-BEFORE;$('seek').max=last;
  X=ms=>46+574*(ms+BEFORE)/(last+BEFORE);
  let s='<rect x="'+X(0)+'" y="22" width="'+(X(p.pause)-X(0))+'" height="180" fill="var(--highlight,#f6e8d6)"/>';
  for(const v of [-12,-6,0,6,12])s+=line(46,Y(v),620,Y(v),v?undefined:'var(--ink,#163d40)')+text(40,Y(v)+5,(v>0?'+':'')+String(v).replace('-','−'),'end');
  s+=text(618,Y(0)-6,'resting posture','end');
  const gap=last>900?300:last>500?200:100;
  for(let x=0;x<=last;x+=gap)s+=text(X(x),222,x);
  s+=text(X(0),16,'Voice stops','start')+(X(p.pause)-X(0)>150?text(X(p.pause),16,'Voice starts'):'')+text(620,238,'ms','end');
  for(const [i,k] of ['tip','lip'].entries())s+=curve(trial.rows.filter(r=>r.time_ms%5===0).map(r=>X(r.time_ms).toFixed(1)+','+Y(r[p.account+'_'+k+'_mm']-trial.rest[i]).toFixed(1)),colors[i],i?'6 6':'');
  $('chart').innerHTML=s+'<path id="cursor" stroke="var(--ink,#163d40)" stroke-width="2" d="M0 22V204"/>';
  const share=Math.round(100*trial.left);
  $('result').textContent=p.account==='setting'?(trial.go?'After '+trial.go+' ms, when the next sound begins to pull, '+(share<1?'less than 1%':share+'%')+' of the last sound’s position is left. '+(trial.left<.1?(p.lean?'A camera would see the resting posture plus a lean of '+signed(p.lean/100*p.tip1)+' mm in the tongue tip and '+signed(p.lean/100*p.lip1)+' mm in the lower lip. If the next sounds differ between two languages, so will the lean. That is why studies balance them.':'A camera would see the resting posture.'):'A camera would see a mixture of the last sound and the resting posture.')
    :'The next sound pulls from the very start, so the resting posture never gets a chance.'):p.account==='hold'?'A still frame here shows the last sound, not a resting posture. A study that looks for stillness could mistake one for the other.':
    'There is never a still moment. Studies that look for one would leave this pause out.';
  // Fading of the last sound
  const FX=ms=>46+574*ms/600,FY=q=>150-125*q;let f='';
  for(const q of [0,.5,1])f+=line(46,FY(q),620,FY(q))+text(40,FY(q)+5,100*q+'%','end');
  for(const ms of [0,200,400,600])f+=text(FX(ms),170,ms,ms===600?'end':'middle');
  f+=text(620,187,'ms after the voice stops','end');
  for(const [ms,name] of [[100,'100 ms, X-ray study'],[333,'333 ms, ultrasound study']])f+=line(FX(ms),14,FX(ms),150,'var(--gold,#76552d)','4 4',2)+text(FX(ms)+6,24,name,'start')+'<circle cx="'+FX(ms)+'" cy="'+FY(left(ms,p.rate))+'" r="5" fill="var(--gold,#76552d)"/>'+text(FX(ms)+10,FY(left(ms,p.rate))-8,percent(left(ms,p.rate)),'start');
  f+=curve(Array.from({length:121},(_,i)=>FX(5*i)+','+FY(left(5*i,p.rate)).toFixed(1)),colors[0]);
  $('fade').innerHTML=f;
  const SOUNDS=5,own=trial.spread[1];
  $('fadeText').textContent='The curve is what a return to rest leaves of the last sound. It falls below 10% after '+Math.round(settle(.1,p.rate))+' ms. The two studies asked for at least 100 and 333 ms without movement. If a frame were taken that soon after the last sound, '+percent(left(100,p.rate))+' and '+percent(left(333,p.rate))+
    ' of its position would remain. If last sounds differ by about '+SOUNDS+' mm, the lower lip would scatter by '+scatter(100,p.rate,own,SOUNDS).toFixed(1)+' and '+scatter(333,p.rate,own,SOUNDS).toFixed(1)+' mm. This fits Wilson’s suggestion that short pauses blur the resting posture. It does not prove it, because stillness usually begins some time after the voice stops. For comparison, one speaker filmed with ultrasound took 132 to 333 ms to settle (Shamei and others, 2023).';
  const start=Math.max(-BEFORE,Math.min(last,t??(p.account==='setting'?trial.go:Math.round(p.pause/2))));
  Motion.set({...MotionData.setting(trial,people),time:start,seek,stop(){}});
  seek(start);
}
const percent=x=>x<.01?'under 1%':Math.round(100*x)+'%';
function seek(t){
  Motion.follow(t);$('seek').value=t;$('time').textContent=t+' ms';
  $('cursor').setAttribute('transform','translate('+X(t)+' 0)');
}

// Average of the sounds
const measured={tip:['Tongue tip height','tip'],body:['Tongue body height','body'],root:['Tongue root pulled back','root'],protrusion:['Lips forward','lips'],jaw:['Jaw opening','jaw']},mean=predict(Inventory);
$('predicted').tBodies[0].innerHTML=Object.entries(measured).map(([k,[name,g]])=>{
  const d=mean[k].en-mean[k].fr,[lo,hi]=Inventory.range[k].shift,unit=k==='jaw'?'°':' mm',found=g==='lips'?[groups.upper.xray,groups.upper.ultrasound,groups.lower.xray,groups.lower.ultrasound]:[groups[g].xray,groups[g].ultrasound];
  const agree=found.filter(x=>x===Math.sign(d)).length,against=found.filter(x=>x===-Math.sign(d)).length;
  const said=g==='lips'?'English in 3 of 4 comparisons':found.every(x=>x===found[0])?(found[0]?greater[found[0]]+' in both studies':'No difference in either study'):greater[found.find(x=>x)]+' in one study of two';
  return '<tr><td>'+name+'</td><td>'+signed(d)+unit+' <small>greater in '+(d>0?'English':'French')+'</small></td><td>'+signed(lo)+' to '+signed(hi)+unit+'</td><td>'+said+'</td><td>'+(k==='protrusion'?'<b>Undecided</b>, see below':against>agree?'Not yet':agree===found.length?'Yes':agree?'Partly':'No difference to match')+'</td></tr>';
}).join('');
for(const [k,[name]] of Object.entries(measured))$('measure').add(new Option(name,k));
$('measure').value='protrusion';
function bars(){
  const k=$('measure').value,top=pulls(Inventory,k).slice(0,10),most=Math.max(...top.map(x=>Math.abs(x.pull))),W=170,mid=320;
  $('pulls').innerHTML=line(mid,6,mid,232,'var(--ink,#163d40)')+top.map((x,i)=>{
    const y=8+i*23,w=W*Math.abs(x.pull)/most,on=x.pull>0;
    return '<rect x="'+(on?mid:mid-w)+'" y="'+y+'" width="'+w+'" height="15" fill="'+colors[+(x.lang==='fr')]+'"/>'+text(on?mid+w+8:mid-w-8,y+13,signed(x.pull),on?'start':'end')+
      text(on?mid-8:mid+8,y+13,x.lang.toUpperCase()+' /'+x.symbol+'/','' +(on?'end':'start'));
  }).join('')+text(540,248,k==='jaw'?'degrees':'mm','end');
}
$('measure').onchange=bars;bars();

// What the lip prediction depends on
const share=rounded(Inventory);
$('rounded').tBodies[0].innerHTML=['Vowels like /u o y/, French schwa, and /w/','Also /ʃ ʒ/ and the affricates /tʃ dʒ/','Also English /r/ and r-colored vowels'].map((name,i)=>'<tr><td>'+name+'</td>'+['en','fr'].map(l=>'<td>'+share[l][i].toFixed(1)+'%</td>').join('')+'</tr>').join('');
function assume(){
  const french=+$('french').value/100,r=+$('rlips').value/100,carry=$('carry').value==='all',now=lips(Inventory,{french,r,carry});
  $('ofrench').textContent=$('french').value+'%';$('orlips').textContent=$('rlips').value+'%';
  const X=v=>320+260/3*Math.max(-3,Math.min(3,v)),d=now.shift,tie=Math.abs(d)<.1;
  $('balance').innerHTML='<rect x="'+X(0)+'" y="26" width="260" height="30" fill="var(--highlight,#f6e8d6)"/>'+line(60,56,580,56,'var(--ink,#163d40)')+line(X(0),20,X(0),62,'var(--ink,#163d40)')+
    '<rect x="'+Math.min(X(0),X(d))+'" y="32" width="'+Math.abs(X(d)-X(0))+'" height="18" fill="'+colors[+(d<0)]+'"/><circle cx="'+X(d)+'" cy="41" r="7" fill="'+colors[+(d<0)]+'"/>'+
    [-3,-2,-1,0,1,2,3].map(v=>text(X(v),76,signed(v).replace('.00',''))).join('')+text(580,16,'English further forward (3 of 4 measurements)','end')+text(60,16,'French further forward','start')+text(320,96,'mm, English − French');
  $('verdict').textContent=(tie?'With these assumptions the two languages come out about even.':'With these assumptions the sounds predict lips '+Math.abs(d).toFixed(2)+' mm further forward in '+(d>0?'English, as in most of the measurements.':'French.'))+
    ' The two languages are even when French lips move '+Math.round(100*now.even)+'% as far as English ones.';
}
for(const id of ['french','rlips'])$(id).oninput=assume;
$('carry').onchange=assume;assume();
// On a phone each table row is a block, so every cell carries its heading.
for(const table of document.querySelectorAll('table.wide:not(.studies)'))for(const row of table.tBodies[0].rows)[...row.cells].forEach((c,i)=>{if(i)c.dataset.h=table.tHead.rows[0].cells[i].firstChild.textContent});

$('speaker').onchange=()=>{p.speaker=+$('speaker').value;render()};
for(const k of ['account','language'])$(k).onchange=()=>{p[k]=$(k).value;render()};
$('sounds').onchange=()=>{const v=pairs[$('sounds').value];if(v)[p.tip0,p.lip0,p.tip1,p.lip1]=v;render()};
$('seek').oninput=e=>{Motion.stop?.();seek(+e.target.value)};
$('chart').onclick=e=>{
  const box=$('chart').getBoundingClientRect(),last=p.pause+AFTER;
  seek(Math.max(-BEFORE,Math.min(last,Math.round(((e.clientX-box.left)*640/box.width-46)*(last+BEFORE)/574-BEFORE))));
};
$('reset').onclick=()=>{p={...defaults};render()};
function download(ext,data){
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob([data],{type:ext==='csv'?'text/csv':'application/json'}));
  link.download='dance-setting-'+p.speaker+'.'+ext;link.click();setTimeout(()=>URL.revokeObjectURL(link.href),3000);
}
$('csv').onclick=()=>download('csv',csv(trial));
$('save').onclick=()=>download('json',JSON.stringify({schema:version,doi,p,time:+$('seek').value},null,2));
$('open').onclick=()=>$('file').click();
$('file').onchange=async e=>{
  try{
    const f=e.target.files[0];if(!f)return;
    if(f.size>10000)throw Error('Run exceeds 10 KB');
    const d=JSON.parse(await f.text());
    if(d.schema==='dance.setting/1')throw Error('This run is from the earlier version, which simulated a switch between languages. It cannot be opened here.');
    if(d.schema!==version||d.doi!==doi||!Number.isInteger(d.time))throw Error('Invalid run');
    p=check(d.p);render(d.time);
  }catch(error){$('status').textContent=error.message}
  finally{e.target.value=''}
};
render();

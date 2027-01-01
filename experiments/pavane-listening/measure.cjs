'use strict';
// What the README asks to save beside the sound. `o` is a part from prepare.cjs, `x` its samples and `t` the model's own traces.
// Pressures, the nose and the folds come from the model. Levels and spectra come from the sound.
const {top}=require('./prepare.cjs'),G=require(top+'/gl04/geometry.js'),C=require(top+'/audio/pavane.js');
const RATE=44.1,round=(v,d=1)=>v===null||!Number.isFinite(v)?null:+v.toFixed(d),clip=(v,a,b)=>Math.max(a,Math.min(b,v));
const level=(x,a,b)=>{let s=0,n=0;for(let i=Math.max(0,Math.round(a*RATE));i<Math.min(x.length,b*RATE);i++,n++)s+=x[i]**2;return 10*Math.log10(s/Math.max(1,n)+1e-12)};
// The loudest 40 ms, as in tests/pavane.cjs.
const loudest=x=>Math.max(...Array.from({length:Math.floor(x.length/(40*RATE))},(_,i)=>level(x,i*40,i*40+40)));
// Peak and center of gravity of one Hann window, in Hz. Power weights, with the mean taken out.
function spectrum(x,from,to){
  const a=clip(Math.round(from*RATE),0,x.length-64),n=Math.min(x.length-a,Math.round((to-from)*RATE)),mean=x.subarray(a,a+n).reduce((s,v)=>s+v,0)/n,p=[],step=25;
  for(let f=step;f<=12000;f+=step){const w=2*Math.PI*f/44100;let re=0,im=0;for(let i=0;i<n;i++){const v=(x[a+i]-mean)*(.5-.5*Math.cos(2*Math.PI*i/(n-1)));re+=v*Math.cos(w*i);im+=v*Math.sin(w*i)}p.push([f,re*re+im*im])}
  const best=l=>l.reduce((m,q)=>q[1]>m[1]?q:m)[0],high=p.filter(q=>q[0]>=1000),sum=high.reduce((s,q)=>s+q[1],0);
  return {peak_full:best(p),peak_1_12k:best(high),centroid_1_12k:Math.round(high.reduce((s,q)=>s+q[0]*q[1],0)/sum),above_1k_db:round(10*Math.log10(sum/p.filter(q=>q[0]<1000).reduce((s,q)=>s+q[1],1e-20)))};
}
const spoken=x=>{const most=loudest(x)-35,n=Math.floor(x.length/RATE/5);let a=0,b=n-1;while(a<n&&level(x,a*5,a*5+5)<most)a++;while(b>a&&level(x,b*5,b*5+5)<most)b--;return [a*5,b*5+5]};
// Pitch of the sound every 10 ms, by autocorrelation near the pitch that was asked for. 0 where the folds rest.
function pitch(o,x,t,hz){
  const out=[];for(let m=20;m<o.run.frames.length-25;m+=10){
    if(!(t.swing[m]>.5)||!o.air.can[m]){out.push(0);continue}
    const want=hz*2**(o.tune[m]/12),a=Math.round((m-15)*RATE),n=Math.round(30*RATE);if(a<0||a+2*n>x.length){out.push(0);continue}
    let best=-1,lag=0;const r=l=>{let s=0,p=1e-12,q=1e-12;for(let i=0;i<n;i+=2){s+=x[a+i]*x[a+i+l];p+=x[a+i]**2;q+=x[a+i+l]**2}return s/Math.sqrt(p*q)};
    for(let l=Math.round(44100/want/1.3);l<=44100/want*1.3;l++){const v=r(l);if(v>best){best=v;lag=l}}
    out.push(best>.6?44100/lag:0);
  }
  return out;
}
// The first two resonances of the mouth at one moment, as PAVANE sounds it, from one click of flow at closed folds.
function resonances(o,ms,speaker){
  const areas=o.run.frames[Math.round(ms)].rows.map(r=>r.area<=0?0:r.area);if(Math.min(...areas)<=0)return null;
  const list=o.run.frames[Math.round(ms)].areas,h=C.render({areas:Array(301).fill(list),walls:o.run.frames[0].rows.map(r=>r.wall),hz:100},{impulse:true,speaker,fit:true}),l=[],out=[];
  for(let f=100;f<4200;f+=10){const c=2*Math.cos(2*Math.PI*f/44100);let u=0,v=0;for(const a of h){const z=a+c*u-v;v=u;u=z}l.push(Math.log((u*u+v*v-c*u*v)/f/f))}
  const c=l.map((v,i)=>i<3||i>l.length-4?0:l[i-3]+l[i+3]-2*v);
  for(let i=4;i<l.length-4&&out.length<2;i++)if(c[i]<-.01&&c[i]<=c[i-1]&&c[i]<c[i+1])out.push(100+10*i);
  return out;
}
// The sharpest ms against the voice within 45 ms before or after it, whichever is sharper, so that silence on one side does not count
// as a pop. Releases may burst, so the 15 ms after one are left out,
// and so is anything 30 dB below the vowel.
function pop(o,x){
  const spans=o.air.spans,n=Math.floor(x.length/RATE)-40,p=new Float64Array(n);for(let t=0;t<n;t++)for(let i=Math.max(2,Math.round(t*RATE));i<(t+1)*RATE;i++)p[t]=Math.max(p[t],Math.abs(x[i]-2*x[i-1]+x[i-2]));
  const loud=Math.max(...p),base=loudest(x);let worst=0,at=0;
  for(let t=0;t<n;t++){if(p[t]<loud/10||level(x,t,t+1)<base-30||spans.some(([,b])=>t>=b-1&&t<b+15)||(o.air.clicks??[]).some(c=>t>=c.ms-1&&t<c.ms+15))continue;const side=d=>{const w=[];for(let k=1;k<5;k++){const c=t+11*k*d;if(c>=0&&c<n)w.push(Math.max(...p.slice(Math.max(0,c-5),c+6)))}w.sort((a,b)=>a-b);return w[w.length>>1]??0},r=p[t]/Math.max(side(-1),side(1));if(r>worst){worst=r;at=t}}
  return {ratio:round(worst),ms:at,level_re_vowel_db:round(level(x,at,at+1)-loudest(x))};
}
const voiced=(t,a,b)=>{let n=0;for(let i=Math.round(a);i<b;i++)n+=t.swing[i]>.5?1:0;return n};
const onset=(t,from)=>{for(let i=Math.round(from);i<t.swing.length;i++)if(t.swing[i]>.5)return i;return null};
const gaps=(t,a,b)=>{let run=0,most=0;for(let i=Math.round(a);i<b;i++){run=t.swing[i]>.5?0:run+1;most=Math.max(most,run)}return most};
function measure(row,o,x,t,hz,speaker,again){
  const {group,id}=row,base=loudest(x),[a,b]=spoken(x),spans=o.air.spans,out={onset_ms:a,offset_ms:b,loudest_db:round(base),sharpest:pop(o,x),closures_ms:spans.map(([p,q])=>[p,q])};
  const last=spans.at(-1),vowels=o.plan.nodes.filter(n=>n.role==='vowel');
  if(o.air.clicks)out.clicks=o.air.clicks.map(c=>({symbol:c.symbol,front_release_ms:c.ms,rear_release_ms:spans.find(([p,q])=>c.ms>=p&&c.ms<q)?.[1]??null,voice_ms:onset(t,c.ms+1),narrowest_way_out_mm2:round(Math.min(...o.run.frames[c.ms+2].rows.slice(c.at+2).map(r=>r.area)),1),...spectrum(x,c.ms-2,c.ms+18),level_re_vowel_db:round(level(x,c.ms-2,c.ms+18)-base)}));
  if(group==='vowel'){const f=pitch(o,x,t,hz).filter(Boolean),mean=f.reduce((s,v)=>s+v,0)/f.length,mid=(a+b)/2;Object.assign(out,{f1_f2_hz:resonances(o,mid,speaker),longest_voice_gap_ms:gaps(t,a+40,b-60),f0_hz:round(mean,0),f0_range_hz:[round(Math.min(...f),0),round(Math.max(...f),0)]})}
  if(group==='nasal'&&last){const [p,q]=last,sides=[level(x,p-70,p-30),level(x,q+40,q+80)];Object.assign(out,{nose_most_cm2:round(Math.max(...Array.from(o.air.flow.port??[0]).slice(p,q))/100,2),closure_re_vowels_db:round(level(x,p+10,q-8)-(sides[0]+sides[1])/2)})}
  if(group==='implosive'&&last){const [p,q]=last;Object.assign(out,{closure_ms:q-p,voiced_share:round(voiced(t,p,q)/(q-p),2),pressure_before_release_cmH2O:round(t.pressure[q-3]),lowest_pressure_cmH2O:round(Math.min(...t.pressure.slice(p,q)))})}
  if(group==='stop'&&last){const [p,q]=last,burst=y=>Math.max(...[0,2,4,6,8,10].map(k=>level(y,q-1+k,q+4+k)))-loudest(y),all=[x,...again].map(burst);Object.assign(out,{closure_ms:q-p,vot_ms:onset(t,q)-q,burst_re_vowel_db:round(all.reduce((s,v)=>s+v,0)/all.length),pressure_before_release_cmH2O:round(t.pressure[q-3])})}
  if(group==='frication'){
    // The center of the time when the slit is tightest.
    const k=o.run.rows.length,s=Array.from({length:k},(_,i)=>o.air.flow.hiss[i]),most=Math.max(...s);let p=s.findIndex(v=>v>most*.7),q=s.findLastIndex(v=>v>most*.7);const c=(p+q)/2,all=[x,...again].map(y=>({...spectrum(y,c-15,c+15),level:level(y,c-15,c+15)-loudest(y)})),mean=f=>all.reduce((s,v)=>s+f(v),0)/all.length;
    Object.assign(out,{center_ms:round(c,0),peak_1_12k:Math.round(mean(v=>v.peak_1_12k)),centroid_1_12k:Math.round(mean(v=>v.centroid_1_12k)),level_re_vowel_db:round(mean(v=>v.level)),closure_before_ms:spans.length?last[1]-last[0]:0});
  }
  if(row.lang==='es'&&group==='Spanish')out.interruptions=spans.filter(([p])=>p>300).length;
  if(group==='Japanese')out.closure_ms=last[1]-last[0];
  if(group==='isiXhosa'&&o.ipa.includes('ʼ')&&last)out.ejective={nose_open_cm2:round((o.air.flow.port?.[last[1]-3]??0)/100,2),vot_ms:onset(t,last[1])-last[1],pressure_before_release_cmH2O:round(t.pressure[last[1]-3])};
  if(group==='Danish'){const f=pitch(o,x,t,hz);Object.assign(out,{longest_voice_gap_ms:gaps(t,a+40,b-60),f0_lowest_hz:round(Math.min(...f.filter(Boolean)),0),creak_most:round(Math.max(0,...(o.air.flow.creak??[0])),2)})}
  if(o.plan.owner&&group!=='name'){const f=pitch(o,x,t,hz),{starts,owner}=o.plan,words=[...new Set(owner)];
    out.syllables_per_s=round(o.syllables/((b-a)/1000),2);
    out.words=words.map(w=>{const p=starts[owner.indexOf(w)],q=starts[owner.lastIndexOf(w)+1],own=f.filter((v,i)=>v&&20+10*i>=p&&20+10*i<q);return {ms:Math.round(q-p),f0_top_hz:own.length?Math.round(Math.max(...own)):null,f0_end_hz:own.length?Math.round(own.at(-1)):null}});
  }
  if(/li[ː]?ɡ/.test(o.ipa)){ // The voiced /i/ of League, from the end of [l] to the last closure, and the vowel before it.
    const i=vowels.at(-1),l=o.plan.nodes.filter(n=>n.syllable===i.syllable&&n.role==='onset').at(-1),from=l.on+l.long;out.league_i={from_ms:round(from,0),to_ms:last[0],voiced_ms:voiced(t,from,last[0])};
  }
  if(/m[əæ]k$/.test(o.ipa)){const v=vowels.at(-1),n=spans.at(-1)[0],m=spans.at(-2)[1];out.mac_vowel={ms:n-m,f1_f2_hz:resonances(o,(m+n)/2,speaker)}}
  return out;
}
module.exports={measure,level,loudest,spoken,spectrum,round};

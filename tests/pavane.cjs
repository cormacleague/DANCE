'use strict';
// Scores the prototype voice against the targets in docs/pavane.md, which were committed before it was run.
// A missed target is printed, not hidden. The check fails only when the outcome differs from the one written down in `MISSED`.
const {assert,G,make}=require('./spoken.cjs'),R=require('../gl04/run.js'),T=require('../gl04/voice.js');
const C=require('../audio/pavane.js'),V=require('../audio/vtl.js'),D=require('../audio/engine.js');
const MISSED=new Set(process.env.MISSED?.split(',')??['3a','7']);
const got={};const target=(id,ok,what)=>{(got[id]??=[]).push([ok,what])};
const db=(x,a,b)=>{let s=0,n=0;for(let i=Math.max(0,Math.round(a*44.1));i<Math.min(x.length,b*44.1);i++,n++)s+=x[i]**2;return 10*Math.log10(s/n+1e-12)};
const vowel=x=>Math.max(...Array.from({length:Math.floor(x.length/1764)},(_,i)=>db(x,i*40,i*40+40)));
function spectrum(x,a,b){const p=new Float64Array(110);for(let o=Math.round(a*44.1);o<b*44.1&&o+512<x.length;o+=128)for(let k=0;k<110;k++){const w=2*Math.PI*(k+.5)*200/44100;let re=0,im=0;for(let i=0;i<512;i++){const h=(.5-.5*Math.cos(2*Math.PI*i/512))*x[o+i];re+=h*Math.cos(w*i);im+=h*Math.sin(w*i)}p[k]+=re*re+im*im}return p}
const bright=(x,a,b)=>{const p=spectrum(x,a,b);let s=0,m=0;for(let k=5;k<60;k++){s+=p[k];m+=p[k]*(k+.5)*200}return m/s};
const high=(x,a,b)=>10*Math.log10(spectrum(x,a,b).slice(10,100).reduce((s,v)=>s+v)+1e-15);
// Resonances and half-power bandwidths from the flow at the lips after one click of flow at the closed glottis.
function modes(areas,speaker,radiate=true,ideal=false,most=3){
  const h=C.render({areas:Array(301).fill(areas),walls:areas.map((_,i)=>2+4*i),hz:100},{impulse:true,speaker,radiate,ideal});
  if(ideal)h.forEach((v,i)=>h[i]=v*Math.cos(Math.PI*i/h.length/2)**2); // It still rings at the end. Fade it, or the cut makes false peaks.
  const P=f=>{const w=2*Math.PI*f/44100,c=2*Math.cos(w);let x=0,y=0;for(const a of h){const z=a+c*x-y;y=x;x=z}return (x*x+y*y-c*x*y)/f/f};
  const out=[];let a=P(150),b=P(152);
  for(let f=152;f<5000&&out.length<most;f+=2){const c=P(f+2);if(b>a&&b>=c){let lo=f,hi=f;while(P(lo)>b/2&&lo>f-300)lo--;while(P(hi)>b/2&&hi<f+300)hi++;out.push([f,hi-lo])}a=b;b=c}
  return out;
}
// The resonances of a shape as she sounds it, after tuning. Two that lie close together make one hump, so this looks for where the
// curve of the spectrum bends most, not for its tops.
function bends(areas,speaker){
  const h=C.render({areas:Array(301).fill(areas),walls:areas.map((_,i)=>2+4*i),hz:100},{impulse:true,speaker,fit:true}),l=[],out=[];
  for(let f=100;f<3800;f+=10){const w=2*Math.PI*f/44100,c=2*Math.cos(w);let x=0,y=0;for(const a of h){const z=a+c*x-y;y=x;x=z}l.push(Math.log((x*x+y*y-c*x*y)/f/f))}
  const c=l.map((v,i)=>i<3||i>l.length-4?0:l[i-3]+l[i+3]-2*v);
  for(let i=4;i<l.length-4&&out.length<3;i++)if(c[i]<-.01&&c[i]<=c[i-1]&&c[i]<c[i+1])out.push(100+10*i);
  return out;
}
// The sharpest ms of a word, against the usual sharpness of the voice within 45 ms of it. Ms that are faint
// in any case do not count, nor the 15 ms after a release, which should burst.
function pop(x,spans){
  const n=Math.floor(x.length/44.1)-40,p=new Float64Array(n);for(let t=0;t<n;t++)for(let i=Math.max(2,Math.round(t*44.1));i<(t+1)*44.1;i++)p[t]=Math.max(p[t],Math.abs(x[i]-2*x[i-1]+x[i-2]));
  const loud=Math.max(...p);let worst=0,at=0;
  for(let t=0;t<n;t++){if(p[t]<loud/10||spans.some(([,b])=>t>=b-1&&t<b+15))continue;const w=[];for(let k=-4;k<=4;k++){const c=t+11*k;if(k&&c>=0&&c<n)w.push(Math.max(...p.slice(Math.max(0,c-5),c+6)))}w.sort((a,b)=>a-b);const r=p[t]/w[w.length>>1];if(r>worst){worst=r;at=t}}
  return [worst,at];
}
function open(ipa,lang){const {run,air,tune}=make(ipa,lang),full={...run,air,last:run.rows.length-1};return {air,tune,run:R.open(R.pack({...full,source:{},rest:null,ticks:[],peak:0}),{})}}
const pitch=(o,hz)=>o.tune?Array.from(o.tune,s=>hz*2**(s/12)):hz;
let spent=0,length=0;
function say(o,speaker,options){const t=performance.now(),pcm=C.render(C.moving(o.run,pitch(o,C.SPEAKERS[speaker].hz),T),{speaker,...options});spent+=performance.now()-t;length+=o.run.last;return {pcm,...C.render.trace}}
(async()=>{
  const flat=Array(44).fill(300),long=44*350/88.2/10,mean=(x,f)=>x.reduce((s,v)=>s+f(v),0)/x.length;
  {const r=Math.sqrt(3/Math.PI),e=8*r/(3*Math.PI),m=modes(flat,'low');
    modes(flat,'low',true,true).forEach(([f],i)=>{const want=(2*i+1)*35000/(4*(long+e));target('1a',Math.abs(f/want-1)<.015,`R${i+1} ${f}, theory ${want.toFixed(0)}`)});
    const b=mean(m,x=>x[1]);target('2',b>40&&b<130,`mean bandwidth ${b.toFixed(0)} Hz`)}
  const rise=[];
  for(const [name,p] of Object.entries(G.presets)){
    const {areas}=G.shape(p),want=G.resonances(areas,2),m=bends(areas,'low'),w=bends(areas,'high');
    target('1b',Math.abs(m[0]/want[0]-1)<.1&&m[1]/want[1]>.84&&m[1]/want[1]<1.03,`${name} F1 ${m[0]} (${want[0]|0}), F2 ${m[1]} (${want[1]|0})`);
    m.forEach((x,i)=>rise.push(w[i]/x-1));
  }
  for(const s of ['low','high'])for(const [i,l] of [['a.pʰa','xh'],['a.tʰa','xh'],['a.ka','fr']]){
    const o=open(i,l),x=say(o,s),[a,b]=o.air.spans[0],mid=(a+b)>>1;let v=b,w=b;while(x.swing[v]<.5)v++;while(!o.air.can[w])w++;
    if(s==='low')target('3a',Math.abs(x.pressure[mid]-o.air.mouth[mid])<.8&&x.pressure[mid]>7,`${i} ${x.pressure[mid].toFixed(1)}, AIR/1 ${o.air.mouth[mid].toFixed(1)} cm H2O`);
    const quiet=db(x.pcm,a+15,b-3)-vowel(x.pcm);target('3b',quiet<-30,`${s} ${i} closure ${quiet.toFixed(0)} dB`);
    target('3c',Math.abs(v-w)<25,`${s} ${i} voice after ${v-b} ms, AIR/1 ${w-b}`);
  }
  for(const s of ['low','high']){
    const h={};for(const [i,l,k] of [['a.sa','en','s'],['a.ʃa','en','ʃ'],['a.fa','en','f'],['a.ʂa','zh','ʂ'],['a.ɕa','zh','ɕ']]){
      const o=open(i,l),{pcm}=say(o,s),n=o.air.flow.hiss,top=Math.max(...n),a=n.findIndex(v=>v>.7*top),b=n.findLastIndex(v=>v>.7*top);h[k]=[db(pcm,a,b)-vowel(pcm),bright(pcm,a,b)]}
    target('4a',h.s[0]<-4&&h.s[0]>-16,`${s} s ${h.s[0].toFixed(1)} dB`);
    target('4b',['ʃ','ʂ','ɕ'].every(k=>h.s[1]>h[k][1]+300),s+' '+Object.entries(h).map(([k,v])=>`${k} ${v[1]|0} Hz`).join(', '));
    target('4c',h.s[0]>h.f[0]+8,`${s} s over f ${(h.s[0]-h.f[0]).toFixed(0)} dB`);
    const o=open('a.tʼa','xh'),t=o.air.spans[0][1],x=say(o,s),burst=p=>db(p,t-2,t+18)-vowel(p);
    if(s==='low')target('5a',Math.abs(x.pressure[t-2]-o.air.mouth[t-2])<3,`tʼ ${x.pressure[t-2].toFixed(1)}, AIR/1 ${o.air.mouth[t-2].toFixed(1)} cm H2O`);
    const other=burst(await V.render(T.moving(o.run,pitch(o,135))));target('5b',burst(x.pcm)>=other,`${s} tʼ burst ${burst(x.pcm).toFixed(1)} dB, VocalTractLab ${other.toFixed(1)}`);
    const tone={};
    for(const c of ['ǀ','ǃ','ǁ']){
      const o=open('a.k͡'+c+'a','xh'),{ms:t,drop}=o.air.clicks[0],x=say(o,s),y=say(o,s,{noise:false}),low=Math.min(...x.pocket);tone[c]=bright(x.pcm,t-2,t+18);
      target('6a',Math.abs(low/drop-1)<.2,`${s} ${c} ${low.toFixed(0)}, asked ${drop.toFixed(0)} cm H2O`);
      target('6b',db(x.pcm,t-2,t+18)>db(x.pcm,t-40,t-10)+25,`${s} ${c} burst ${(db(x.pcm,t-2,t+18)-vowel(x.pcm)).toFixed(1)} dB re vowel`);
      let sum=0;for(let k=0;k<12;k++)sum+=10**(high(say(o,s,{seed:100+7*k}).pcm,t,t+20)/10)/12; // One draw of noise can add to the pop or cancel it.
      const more=10*Math.log10(sum)-high(y.pcm,t,t+20);target('6c',more>1,`${s} ${c} hiss adds ${more.toFixed(1)} dB`);
    }
    // Added on 2 January 2027, with the sizes of the pockets in hand: the average frequency of each click from 2 ms before the release to
    // 26 after, by power, 100 Hz to 12 kHz. Speakers of Mangetti Dune !Xung (Miller & Shah 2009): about 3000 Hz in men and 4000 in women for [ǀ], 2000 for [ǁ] and 1000 for [ǃ].
    for(const [c,hz] of [['ǀ',s==='low'?3000:4000],['ǁ',2000],['ǃ',1000]]){
      const o=open('a.k͡'+c+'a','xh'),from=Math.round((o.air.clicks[0].ms-2)*44.1);let top=0,all=0;
      for(let k=0;k<3;k++){const {pcm}=say(o,s,{seed:100+7*k});for(let j=2;j<240;j++){const w=2*Math.PI*j*50/44100;let re=0,im=0;for(let i=0;i<1235;i++){const h=(.5-.5*Math.cos(2*Math.PI*i/1235))*pcm[from+i];re+=h*Math.cos(w*i);im+=h*Math.sin(w*i)}const p=re*re+im*im;top+=p*j*50;all+=p}}
      target('6e',Math.abs(top/all/hz-1)<.3,`${s} ${c} ${top/all|0} Hz on average, speakers about ${hz}`);
    }
    target('6d',tone['ǀ']>tone['ǃ'],`${s} ǀ ${tone['ǀ']|0} Hz, ǃ ${tone['ǃ']|0} Hz`);
  }
  const men=modes(flat,'low',false),women=modes(flat,'high',false);
  target('7',women.every((x,i)=>Math.abs(x[1]-[70,75,75][i])<=25),`men ${men.map(x=>x[1])} Hz (measured 45,60,65), women ${women.map(x=>x[1])} (measured 70,75,75, SD 25,25,25)`);
  const up=100*mean(rise,x=>x);target('8a',up>8&&up<20,`resonances of the high voice, ${up.toFixed(1)}% higher`);
  // The middle voice is the midpoint between the other two, so it has no targets of its own. It must lie between the other two.
  {const [a,b,c]=['low','middle','high'].map(s=>modes(G.shape(G.neutral).areas,s));b.forEach(([f],i)=>assert(f>a[i][0]&&f<c[i][0],`middle voice, resonance ${i+1}: ${a[i][0]}, ${f}, ${c[i][0]}`));
    console.log('info   neutral, low, middle and high: '+[a,b,c].map(m=>m.map(x=>x[0]).join(' ')).join(' | ')+' Hz')}
  const ac=s=>{C.render(T.held(G.shape(G.neutral),401,C.SPEAKERS[s].hz),{speaker:s});const f=C.render.trace.flow.slice(8000,16000);return Math.max(...f)-Math.min(...f)};
  {const [a,b]=[ac('low'),ac('high')];target('8b',b<a,`alternating flow ${a|0} and ${b|0} ml/s`)}
  // With nothing to feed it, sound must die away, whatever the opening to the nose. It once grew without limit (review of #47).
  for(const s of ['low','middle','high'])for(const port of [0,1,10,100,300])for(const lo of [300,30]){
    const areas=Array.from({length:401},(_,t)=>Array(44).fill(t%2?lo:300)),y=C.render({areas,port:areas.map(()=>port),walls:areas[0].map((_,i)=>2+4*i),hz:135},{impulse:true,noise:false,speaker:s});
    assert(db(y,370,390)<db(y,0,10)-100,`${s}, opening ${port}: the sound does not die away`);
  }
  // A closure that slides along the palate while it is held must not leak. It ticked in *dry* and *street* (2 January 2027).
  for(const i of ['dɹaɪ','stɹit','tʰɹaɪ']){const o=open(i,'en'),[a,b]=o.air.spans[0],{pcm}=say(o,'middle');let top=-200;for(let t=Math.round(a)+40;t<b-9;t+=2)top=Math.max(top,db(pcm,t,t+5));
    console.log(`info   ${i}: loudest 5 ms while shut ${(top-vowel(pcm)).toFixed(0)} dB re vowel`);assert(top-vowel(pcm)<-22,`${i} leaks while shut: ${(top-vowel(pcm)).toFixed(1)} dB`)}
  // After a last [s], no puff nearly as loud follows as the mouth opens. It made *strength* end like *strengths* (2 January 2027).
  for(const i of ['stɹɛŋkθs','kʰæts','mɑs']){
    const o=open(i,'en'),{pcm}=say(o,'middle'),h=o.air.flow.hiss,high=(a,b)=>10*Math.log10(spectrum(pcm,a,b).slice(15).reduce((x,y)=>x+y,0));
    let t=h.length-1;const most=Math.max(...h.slice(-400));while(h[t]<.5*most)t--;
    const gap=high(t-30,t-5)-high(t+15,t+50);console.log(`info   ${i}: the breath after [s] is ${gap.toFixed(0)} dB below it`);assert(gap>9,`${i} ends in a puff: ${gap.toFixed(1)} dB below [s]`);
  }
  // Not targets either: what was mended after speakers, papers and VocalTractLab were consulted, kept from coming back.
  for(const [i,l] of [['spaɪ','en'],['ta.pa','es'],['siŋ','en'],['ma.ma','es'],['na.na','es']]){const o=open(i,l),[r,t]=pop(say(o,'middle').pcm,o.air.spans);console.log(`info   ${i}: sharpest ms ${r.toFixed(1)} times the voice around it, at ${t} ms`);assert(r<3.3,`${i} pops at ${t} ms: ${r.toFixed(1)}`)}
  for(const s of ['low','high']){
    // The level in the middle of a consonant, and the strongest frequency there, over 1 kHz and smoothed over 1 kHz.
    const at=(i,l,kind='hiss')=>{const o=open(i,l),{pcm}=say(o,s),n=o.air.flow[kind];let t=400,a,b;for(let k=400;k<800&&k<n.length;k++)if(n[k]>n[t])t=k;a=b=t;while(n[a]>.8*n[t])a--;while(n[b]>.8*n[t])b++;
      const c=(a+b)/2,p=spectrum(pcm,c-25,c+25),q=p.map((_,k)=>k<5||k>107?0:p[k-2]+p[k-1]+p[k]+p[k+1]+p[k+2]);return [db(pcm,c-25,c+25)-vowel(pcm),200*(q.indexOf(Math.max(...q))+.5)]};
    const S=at('a.sa','en'),H=at('a.ʃa','en'),I=at('i.si','en'),h=at('a.ha','en','breath')[0]-S[0],f=at('a.fa','en')[0]-S[0],e=H[0]-S[0];
    console.log(`info   ${s} [s] ${S[1]} Hz after a and ${I[1]} after i, [ʃ] ${H[1]} Hz. Against [s]: [ʃ] ${e.toFixed(1)}, [h] ${h.toFixed(1)}, [f] ${f.toFixed(1)} dB`);
    assert(S[1]>4800&&S[1]<8000&&I[1]>4500&&H[1]>2000&&H[1]<3500,`${s} sibilants: ${S[1]}, ${I[1]}, ${H[1]} Hz`);assert(Math.abs(e)<3&&h<1&&h>-6&&f<-6,`${s} levels against [s]: ${[e,h,f]}`);
    const o=open('a.na','es'),{pcm}=say(o,s),[a,b]=o.air.spans[0],m=db(pcm,a+12,b-12)-db(pcm,b+50,b+120);console.log(`info   ${s} murmur of [n] ${m.toFixed(1)} dB re vowel`);assert(m<-3,`${s} [n] is too loud`);
  }
  const x=T.held(G.shape(G.neutral),201,135);assert.deepEqual(C.render(x),C.render(x),'the same input gives the same sound');
  target('9',spent/length<.5,`takes ${(spent/length).toFixed(2)} of the length of the sound`);
  for(const bad of [{...x,hz:20},{...x,areas:[x.areas[0]]},{...x,port:[1]}])assert.throws(()=>C.render(bad),RangeError);
  // Not a target, since it was added after the results: where the sound of each click is strongest, in the 10 ms from 1 ms before
  // the release, over 12 seeds. Hadza speakers: 2 kHz for [ǃ], 6 kHz for [ǀ], 4 to 5 kHz for [ǁ]. See the notes.
  for(const c of ['ǀ','ǃ','ǁ'])for(const s of ['low','high']){
    const o=open('a.k͡'+c+'a','xh'),at=Math.round((o.air.clicks[0].ms-1)*44.1),p=new Float64Array(240);
    for(let k=0;k<12;k++){const {pcm}=say(o,s,{seed:100+7*k});for(let j=4;j<240;j++){const w=2*Math.PI*j*50/44100;let re=0,im=0;for(let i=0;i<441;i++){const h=(.54-.46*Math.cos(2*Math.PI*i/440))*pcm[at+i];re+=h*Math.cos(w*i);im+=h*Math.sin(w*i)}p[j]+=re*re+im*im}}
    const top=(a,b)=>{let m=a;for(let j=a;j<b;j++)if(p[j]>p[m])m=j;return m},all=top(4,240),up=top(30,240);
    console.log(`info   ${s} ${c} strongest at ${all*50} Hz, and above 1.5 kHz at ${up*50} Hz (${(10*Math.log10(p[up]/p[all])).toFixed(0)} dB)`);
  }
  let odd=0;for(const [id,list] of Object.entries(got)){const ok=list.every(x=>x[0]);if(id!=='9'&&ok===MISSED.has(id))odd++;console.log((ok?'met    ':'MISSED ')+id+'\n         '+list.map(([k,w])=>(k?'':'✗ ')+w).join('\n         '))}
  assert.equal(odd,0,'an outcome differs from the notes');
  console.log('PASS PAVANE: outcomes as written in docs/pavane.md');
})().catch(e=>{console.error(e.message);process.exit(1)});

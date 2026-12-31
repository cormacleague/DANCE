'use strict';
// Checks the VocalTractLab voice: DANCE's tract through another acoustic engine. See docs/vocaltractlab.md.
// It compares numbers with DANCE's own voice and air model. It says nothing about how the sounds are heard.
const {assert,L,near,make}=require('./spoken.cjs'),G=require('../gl04/geometry.js'),R=require('../gl04/run.js'),T=require('../gl04/voice.js');
const V=require('../audio/vtl.js'),D=require('../audio/engine.js'),fs=require('node:fs'),path=require('node:path');
const db=(x,a,b)=>{let s=0,n=0;for(let i=Math.round(a*44.1);i<Math.min(x.length,b*44.1);i++,n++)s+=x[i]**2;return 10*Math.log10(s/n+1e-12)};
// First peaks of a smooth spectrum (linear prediction at 11 kHz), in Hz.
function peaks(x,p=12){
  const y=[];for(let i=8000;i+4<30000;i+=4)y.push((x[i]+x[i+1]+x[i+2]+x[i+3])/4);
  const z=y.map((v,i)=>(i?v-.9*y[i-1]:0)*(.5-.5*Math.cos(2*Math.PI*i/y.length))),r=[];
  for(let k=0;k<=p;k++){let s=0;for(let i=k;i<z.length;i++)s+=z[i]*z[i-k];r.push(s)}
  let a=[1],e=r[0];for(let i=1;i<=p;i++){let k=0;for(let j=0;j<i;j++)k-=a[j]*r[i-j];k/=e;const b=[...a,0];a=b.map((v,j)=>v+k*(b[i-j]??0));e*=1-k*k}
  const out=[];let one=0,two=0;for(let f=150;f<4500;f+=10){let c=0,s=0;a.forEach((v,j)=>{const w=2*Math.PI*f*j/11025;c+=v*Math.cos(w);s-=v*Math.sin(w)});const m=1/(c*c+s*s);if(one>two&&one>m)out.push(f-10);two=one;one=m}
  return out;
}
// Mean frequency of the sound from 1 to 12 kHz.
function brightness(x,a,b){
  let s=0,m=0;for(let o=Math.round(a*44.1);o+512<b*44.1;o+=256)for(let k=5;k<60;k++){
    const w=2*Math.PI*(k+.5)*200/44100;let re=0,im=0;for(let i=0;i<512;i++){const h=.5-.5*Math.cos(2*Math.PI*i/512);re+=h*x[o+i]*Math.cos(w*i);im+=h*x[o+i]*Math.sin(w*i)}
    s+=re*re+im*im;m+=(re*re+im*im)*(k+.5)*200}
  return m/s;
}
async function say(ipa,lang){
  const {run,air,tune}=make(ipa,lang),full={...run,air,last:run.rows.length-1},open=R.open(R.pack({...full,source:{},rest:null,ticks:[],peak:0}),{});
  const input=T.moving(open,tune?tune.map(s=>135*2**(s/12)):135),pcm=await V.render(input);
  return {run,air,input,pcm,pressure:V.render.pressure};
}
(async()=>{
  // Held shapes. The first resonance agrees with the tube's. Higher ones are lower here, because the lips radiate.
  const loud=[];
  for(const [name,p] of Object.entries(G.presets)){
    const t=G.shape(p),pcm=await V.render(T.held(t,901,100)),[f1,f2]=peaks(pcm),want=G.resonances(t.areas,2);
    assert.equal(pcm.length,39690);assert(pcm.every(v=>Number.isFinite(v)&&Math.abs(v)<.8));
    assert(Math.abs(f1/want[0]-1)<.1,name+' F1 '+f1+' '+want[0]);assert(f2/want[1]>.84&&f2/want[1]<1.03,name+' F2 '+f2+' '+want[1]);
    loud.push(db(await V.render(T.held(t,901,135)),200,700)-db(D.render(Array(901).fill(t.areas),135),200,700));
  }
  assert(Math.abs(loud.reduce((a,b)=>a+b)/loud.length)<4,'as loud as the other voice '+loud.map(x=>x.toFixed(1)));
  const once=T.held(G.shape(G.neutral),201,135),[a,b]=[await V.render(once),await V.render(once)];assert.deepEqual(a,b,'the same input gives the same sound');
  // The section map keeps the length, 16 sections of throat and every narrowing.
  for(const [name,p] of Object.entries(G.presets)){
    const t=G.shape(p),x=V.pack(T.held(t,2,135)),cells=[...x.data.subarray(0,40)];
    near(x.length.reduce((s,v)=>s+v,0)*10,t.tube,1e-6,name+' length');near(Math.min(...cells)*100,Math.min(...t.areas),Math.min(...t.areas)*.15,name+' narrowest');
  }
  for(const bad of [{...once,areas:[once.areas[0]]},{...once,hz:20},{...once,port:[1]},{...once,areas:once.areas.map(r=>r.map(()=>NaN))}])assert.throws(()=>V.pack(bad),RangeError);
  // Air pressure. Two models that share no code should agree on how it rises behind a closure.
  for(const [ipa,lang] of [['a.tʰa','xh'],['a.pʰa','xh'],['a.ka','fr']]){
    const {air,pressure}=await say(ipa,lang),[from,to]=air.spans[0],mid=(from+to)>>1;near(pressure[mid],air.mouth[mid],.8,ipa);assert(pressure[mid]>7,ipa);
  }
  // Sibilants are 4 to 16 dB weaker than the vowel, far above the breath around them, and s is the brightest.
  const hiss={};
  for(const [ipa,lang,k] of [['a.sa','en','s'],['a.ʃa','en','ʃ'],['a.fa','en','f'],['a.ʂa','zh','ʂ'],['a.ɕa','zh','ɕ']]){
    const {air,pcm}=await say(ipa,lang),h=air.flow.hiss,top=Math.max(...h),first=h.findIndex(v=>v>.7*top),last=h.findLastIndex(v=>v>.7*top);
    hiss[k]={level:db(pcm,first,last)-Math.max(...Array.from({length:20},(_,i)=>db(pcm,i*40,i*40+40))),bright:brightness(pcm,first,last)};
  }
  for(const k of 'sʃʂɕ'){assert(hiss[k].level<-4&&hiss[k].level>-16,k+' '+hiss[k].level);assert(hiss[k].level>hiss.f.level+8,k+' over f')}
  for(const k of 'ʃʂɕ')assert(hiss.s.bright>hiss[k].bright+300,'s is brighter than '+k+' '+hiss.s.bright+' '+hiss[k].bright);
  // An ejective presses its air, and a click makes one burst in an otherwise silent closure.
  {const {air,pressure}=await say('a.tʼa','xh'),to=air.spans[0][1];near(pressure[to-2],air.mouth[to-2],1.5,'ejective');}
  for(const c of ['ǀ','ǃ','ǁ']){
    const {air,input,pcm}=await say('a.k͡'+c+'a','xh'),at=air.clicks[0].ms;assert.equal(input.holds.length,1,c);
    assert(db(pcm,at-2,at+18)>db(pcm,at-40,at-10)+25,c+' bursts '+db(pcm,at-2,at+18)+' '+db(pcm,at-40,at-10));
  }
  // Voice stops for a breathy h and stays through m, and words are silent at both ends.
  {const {pcm}=await say('a.ma','en');assert(db(pcm,0,150)<-60&&db(pcm,pcm.length/44.1-40,pcm.length/44.1)<-60)}
  // Notices travel with the code, and the page fetches the core only when it is wanted.
  const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
  assert(read('vtl/core.js').slice(0,400).includes('Peter Birkholz'));assert(read('THIRD_PARTY_NOTICES.md').includes('VocalTractLab'));
  assert(!read('gl04/index.html').includes('vtl/core.js'));assert(!fs.readdirSync(path.join(__dirname,'../vtl'),{recursive:true}).some(f=>/\.speaker$/.test(f)));
  console.log('PASS VocalTractLab voice: resonances, level, pressure, hiss '+Object.entries(hiss).map(([k,v])=>k+' '+v.level.toFixed(0)+' dB '+Math.round(v.bright)+' Hz').join(', ')+', ejectives and clicks');
})().catch(e=>{console.error(e);process.exit(1)});

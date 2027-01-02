'use strict';
// Loads the Open the Tract pipeline from any checkout, so that two versions can be measured or compared in one process.
// For versions before gl04/run.js, `build` is cut out of gl04/app.js as it stands, not copied.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
function load(root=path.join(__dirname,'..')){
  const from=f=>require(path.resolve(root,f));
  const G=from('gl04/geometry.js'),L=from('gl04/link.js'),A=from('audio/engine.js'),W=from('gl04/words.js');
  const file=path.resolve(root,'gl04/run.js'),R=fs.existsSync(file)?require(file):null;
  let build=(source,every)=>R.build(source,every);
  if(!R)build=old();
  function old(){ // Before gl04/run.js, build() was part of the page.
  const app=fs.readFileSync(path.resolve(root,'gl04/app.js'),'utf8');
  const a=app.indexOf('function build('),b=app.indexOf('\nconst frameAt');
  if(a<0||b<a)throw Error('build() is no longer where perf/pipeline.cjs looks for it in gl04/app.js. Update the loader');
  // Properties are read at call time, so a benchmark can wrap G.resonances and be heard here.
  return new Function('Geometry','TractLink','const resonances=(...a)=>Geometry.resonances(...a);\n'+app.slice(a,b)+'\nreturn build')(G,L);
  }
  return {root,G,L,A,W,R,build,E:from('engine/dynamics.js'),P:from('engine/planner.js'),S:from('audio/flow.js'),
    get text(){return from('text/pronounce.js')},get plan(){return from('text/plan.js')},dict:f=>from('text/'+f+'.js')};
}
// Every language on the page is represented by its demo word, so a regression in any one is seen.
const words={
  computer:['en','english','cmudict'],barriga:['es','spanish'],aventure:['fr','french','lexique'],
  Apfelstrudel:['de','german','german'],'ψυχολογία':['el','greek'],'tōkyō':['ja','japaneseWord','japanese'],
  'いらっしゃい':['ja','japaneseWord','japanese'],'xīhóngshì':['zh','chineseWord'],'tradição':['pt','portuguese','portuguese'],
  cappuccino:['it','italian','italian'],'طبيعة':['ar','arabic','arabic'],'kırmızı':['tr','turkish'],kaappikello:['fi','finnish'],saada:['et','estonian'],'สวัสดี':['th','thai','thai'],
  'yáʼátʼééh':['nv','navajo'],'щӏакхъуэ':['kbd','kabardian'],'խնձոր':['hy','armenian'],'chunh':['trq','triqui'],'mapudungun':['arn','mapudungun'],'cól':['din','dinka'],'морь':['mn','mongolian'],'tupa':['gn','guarani'],'zu':['eu','basque'],'kamohtli':['ngu','nahuatl'],'குடை':['ta','tamil'],'kreyòl':['ht','haitian'],'kaikai':['tpi','tokPisin'],'Gaeilge':['ga','irish'],'эвэн':['eve','even'],yaarop:['yuw','nungon'],whanaungatanga:['mi','maori'],'ìgbàgbọ́':['yo','yoruba'],'떡볶이':['ko','korean'],
  'घोड़ा':['hi','hindi','hindi'],'ngitî':['tl','tagalog','tagalog'],'ʻāina':['haw','hawaiian'],tbdgt:['shi','tashlhiyt'],"kotz'ï'j":['quc','kiche'],"kanien'kéha'":['moh','mohawk'],nghiêng:['vi','vietnamese'],illoqarpoq:['kl','greenlandic'],'smørrebrød':['da','danish','danish'],'домбыра':['kk','kazakh'],"háq'ákó":['hts','hadza'],'aṉangu':['pjt','pitjantjatjara'],perempuan:['id','indonesian','indonesian'],'chrząszcz':['pl','polish'],'здравствуйте':['ru','russian','russian'],'მწვრთნელი':['ka','georgian'],kidogo:['sw','swahili'],isiXhosa:['xh','xhosa'],"q'uñi":['qu','quechua']
};
const lookup=(m,w)=>{const [,f,d]=words[w],x=m.text[f](w,d&&m.dict(d))[0];return typeof x==='string'?x:x.ipa};
const graph=(m,w,ipa=lookup(m,w))=>{const lang=words[w][0];return m.plan.graph(m.text.read(ipa,lang),w,lang).graph};
// A sparse and a dense score at the 3 s cap. The dense one repeats a word, renumbering the groups that the editor keeps together.
const sparse=m=>({...m.L.toScore(m.W.pie),duration_ms:3000});
function dense(m){
  const s=m.L.toScore(graph(m,'Apfelstrudel')),out=[],long=Math.max(...s.gestures.map(g=>g.off));
  for(let k=0;k*long<3000;k++)for(const g of s.gestures){
    const on=g.on+k*long,off=Math.min(3000,g.off+k*long);if(off-on<40)continue;
    const id=/\d/.test(g.id)?g.id.replace(/\d+/,n=>+n+100*k):g.id+'_r'+k;
    out.push({...g,id,on,off,ramp:Math.min(g.ramp,(off-on)/2)});
  }
  return {...s,title:'dense',duration_ms:3000,gestures:out};
}
const source=(m,name)=>name in m.W?m.W[name]:name==='sparse-3s'?sparse(m):name==='dense-3s'?dense(m):graph(m,name);
// The page's own call for playback and export: pitch in semitones around the chosen frequency.
function render(m,run,hz=135){
  const tune=m.L.melody(run);
  return m.A.render(run.frames.map(f=>f.areas),tune?tune.map(st=>hz*2**(st/12)):hz,run.air?.flow);
}
// Every number that a run can show, sound or export, as named flat arrays.
function numbers(run){
  const row=k=>Float64Array.from(run.frames.flatMap(f=>f.rows.map(r=>r[k]))),flat=x=>Float64Array.from(x.flat());
  const keys=[...new Set(run.postures.flatMap(p=>Object.keys(p)))].filter(k=>k!=='slits').sort();
  const out={t:flat(run.rows.map(r=>r.t)),q:flat(run.rows.map(r=>r.q)),v:flat(run.rows.map(r=>r.v)),
    task:flat(run.rows.map(r=>r.tasks.flatMap(t=>[t.gain,t.z,t.v,t.residual??NaN]))),push:flat(run.rows.map(r=>r.push??[])),
    posture:flat(run.postures.map(p=>keys.map(k=>p[k]??NaN))),slits:flat(run.postures.map(p=>(p.slits??[]).flatMap(c=>[c.at,c.width,c.by,c.where??NaN,c.on]))),
    areas:flat(run.frames.map(f=>f.areas)),length:flat(run.frames.map(f=>[f.length,f.tube])),
    minima:flat(run.frames.map(f=>[...f.minima,f.tightest].flatMap(r=>[r.i,r.raw]))),
    ticks:flat(run.ticks.map(k=>[k.t,...k.gaps,...(k.f??[NaN,NaN])])),scalars:Float64Array.of(run.sections,run.stretch,run.peak,run.last,run.minPivot)};
  for(const k of ['wall','s','x','y','lx','ly','raw','gap','area'])out['row.'+k]=row(k);
  if(run.air){
    const {mouth,glottis,can,flow}=run.air;
    Object.assign(out,{mouth:flat(mouth),glottis:flat(glottis),can:flat(can.map(Number))});
    for(const k of Object.keys(flow))out['flow.'+k]=flat(Array.from(flow[k]));
  }
  return out;
}
const hash=a=>crypto.createHash('sha256').update(new Uint8Array(a.buffer,a.byteOffset,a.byteLength)).digest('hex').slice(0,24);
// At af09db5 and b0a60bf, build() spreads every section of every frame into one Math.max call. Above roughly 125,000 values that overflows
// the usual stack, so words of 42 or more sections cannot reach 3 s. Rerun with a larger stack, so that such runs can be recorded anyway.
const ROOM='--stack-size=3900';
function roomy(){
  if(process.execArgv.includes(ROOM))return;
  const {status}=require('node:child_process').spawnSync(process.execPath,[ROOM,...process.execArgv,...process.argv.slice(1)],{stdio:'inherit'});
  process.exit(status??1);
}
module.exports={roomy,ROOM,load,words,lookup,graph,source,render,numbers,hash,all:['pie','spy',...Object.keys(words),'sparse-3s','dense-3s']};

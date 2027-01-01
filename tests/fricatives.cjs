'use strict';
// Checks that short fricatives between vowels narrow as much as long ones, without getting longer. See docs/text.md, section 2.
// It says nothing about how they sound to a listener.
const {assert,L,near,make}=require('./spoken.cjs');
function narrow(ipa,lang,symbol){
  const {nodes,run,air}=make(ipa,lang),f=L.fricatives.find(f=>f.symbol===symbol[0]),i=run.score.articulators.findIndex(a=>a.id===f.part),g=run.score.gestures.find(g=>g.task===f.part),c=nodes.find(n=>n.sound===symbol);
  let area=Infinity,share=0;
  for(let t=Math.round(g.on);t<g.off+20;t++){share=Math.max(share,run.rows[t].q[i]);for(const r of run.frames[t].rows)if(r.region!=='Larynx')area=Math.min(area,run.frames[t].areas[r.i])}
  return {area,share,long:c.long,held:g.off-g.on,omega:g.omega,voice:air.can.slice(Math.round(g.on)+5,Math.round(g.off)).every(Boolean)}; // A weak first vowel can pass before the voice starts.
}
// Fricatives of each language. The slit aims at 10 mm2, or 5 with voice.
const langs={en:'sʃzʒfvθð',es:'sfθx',fr:'sʃzʒfʁ',de:'sʃzfvxçʁ',el:'szfvθðxɣ',pt:'sʃzʒfvx',it:'sʃzfv',ja:'sɕzɸç',zh:'sʂɕfx',ko:'sɕ',th:'sf',ar:'sʃzfxħ',tr:'sʃzʒfv',fi:'s',et:'sʃ',ru:'sʂzʐɕfvx',pl:'sʂɕzʐʑfvx',ka:'sʃzʒfvxɣ',hi:'sʃzf',sw:'sʃzfvx',xh:'sʃzfvx',qu:'sʃχ',nv:'sʃzʒx',yo:'sʃf'};
let count=0,widest=0;
const check=(ipa,lang,s)=>{
  const x=narrow(ipa,lang,s),voiced='zʒʐʑvðɣʁ'.includes(s[0]),what=lang+' '+ipa;
  assert(x.share>.98,what+' goes '+x.share.toFixed(3)+' of the way');assert(x.area>0&&x.area<(voiced?11:16),what+' stays '+x.area.toFixed(1)+' mm2 open');
  near(x.held,x.long,.01,what+' length');count++;if(voiced)assert(x.voice,what+' keeps its voice');else widest=Math.max(widest,x.area);return x;
};
const tone={zh:['a˥.','a˥'],th:['a˧.','aː˧']};
for(const [lang,list] of Object.entries(langs))for(const s of list){const [a,b]=tone[lang]??['a.','a'];check(a+s+b,lang,s)}
// Next to i, without stress, and with a second movement of the tongue.
for(const [ipa,lang,s] of [['i.si','sw','s'],['i.ʃi','it','ʃ'],['ˈa.sa','en','s'],['ˈa.sa','es','s'],['ˈa.sa','el','s'],['ˈa.ʒa','pt','ʒ'],['ˈa.sʲa','ru','sʲ'],['a.sˤa','ar','sˤ']])check(ipa,lang,s);
// Only the speed changes. These are the lengths as planned before, and a fricative of 150 ms moves as before.
for(const [ipa,lang,s,long] of [['a.sa','sw','s',80],['a.sa','pl','s',80],['a.ʂa','pl','ʂ',85],['a.ʃa','it','ʃ',80],['a.sa','it','s',120],['a.sa','hi','s',92],['a.sa','ru','s',90],['a.sa','ka','s',115],['a.fa','sw','f',80],['a.xa','pl','x',80],['a.ʁa','fr','ʁ',100],['a.sa','en','s',150]]){
  const x=narrow(ipa,lang,s);near(x.long,long,.01,lang+' '+s);assert(long<150?x.omega>50&&x.omega<=100:x.omega===50,lang+' '+s+' '+x.omega);
}
console.log('PASS fricatives: '+count+' between vowels narrow fully, the widest voiceless one to '+widest.toFixed(1)+' mm2, lengths unchanged');

'use strict';
// From a row of stimuli.tsv to gestures, air and pitch. No sound is made here, and nothing in DANCE is changed.
const fs=require('node:fs'),path=require('node:path'),top=path.join(__dirname,'../..');
const P=require(top+'/text/pronounce.js'),W=require(top+'/text/plan.js'),F=require(top+'/text/phrase.js'),L=require(top+'/gl04/link.js'),N=require(top+'/engine/planner.js');
const HOLD=80; // How much longer a marked /iː/ is held, in ms (README.md, "Two pronunciations, two controls").
const PAUSE=70; // Silence added between words that are said one by one, in ms (render-brief.md, 4).
const rows=()=>{const [head,...list]=fs.readFileSync(path.join(__dirname,'stimuli.tsv'),'utf8').trimEnd().split(/\r?\n/).map(l=>l.split('\t'));return list.map(r=>Object.fromEntries(head.map((h,i)=>[h,r[i]])))};
// Connected phrases. Breaks are 0 none, 1 small and 2 big. `null` takes those that the Prosody Studio would guess.
const PHRASES={
  O1:{words:['Tongue','Twister','Bench','by','Cormac','League'],breaks:[0,0,1,0,0]},
  P1:{words:['Mi','mamá','me','mima'],breaks:null},
  P4:{words:['赤い','花'],breaks:[0]}, // One small phrase. With a boundary between them the planner fails ("Invalid ramp"), because 花 has no pitch fall here.
  F1:{words:F.EXAMPLES.fr[0].words,breaks:F.EXAMPLES.fr[0].breaks},
  ...Object.fromEntries(['A1','A2','A3','I1','I2','I3','I4'].map(id=>[id,{words:['Maya','saw','Nina'],breaks:[0,0]}])),
  L1:{words:F.EXAMPLES.en[0].words,breaks:F.EXAMPLES.en[0].breaks},
  L2:{words:F.EXAMPLES.es[0].words,breaks:F.EXAMPLES.es[0].breaks},
  T1:{words:['Tres','tristes','tigres'],breaks:null}};
const RATE={A1:.8,A3:1.25},ASK={I2:true},FOCUS={I3:0,I4:2};
// A phase of the plan at a time in ms, from the planner's own clock. `lead` is the silence before it.
function phase(graph,ms){
  const one=1000/(360*graph.oscillators[0].hz);let a=-3600,b=36000;
  for(let i=0;i<60;i++){const x=(a+b)/2;if(graph.lead_ms+N.warp(graph.tempo,x)*one<ms)a=x;else b=x}
  return (a+b)/2;
}
// Slow the clock between two times so that `extra` ms pass there. What lies before and after keeps its speed.
function hold(graph,from,to,extra){
  const a=phase(graph,from),b=phase(graph,to),slow=(to-from)/(to-from+extra),out=[];let at=a;
  const put=(x,y,rate)=>{if(y-x>1e-6)out.push({from_deg:x,to_deg:y,rate})};
  for(const s of [...(graph.tempo??[])].sort((x,y)=>x.from_deg-y.from_deg)){
    put(s.from_deg,Math.min(s.to_deg,a),s.rate);
    const x=Math.max(s.from_deg,a),y=Math.min(s.to_deg,b);
    if(y>x){put(at,x,slow);put(x,y,s.rate*slow);at=y}
    if(s.from_deg>=b&&at<b){put(at,b,slow);at=b}
    put(Math.max(s.from_deg,b),s.to_deg,s.rate);
  }
  put(at,b,slow);
  return {...graph,duration_ms:Math.ceil(graph.duration_ms+extra),tempo:out.sort((x,y)=>x.from_deg-y.from_deg)};
}
// Run the whole phrase faster or slower. Pitch targets stay, and their times move with the sounds.
function paced(plan,rate){
  const {graph}=plan,first=Math.min(...plan.starts),real=t=>first+(t-first)/rate,end=plan.starts.at(-1);
  return {...plan,graph:{...graph,duration_ms:Math.ceil(graph.duration_ms+real(end)-end),tempo:graph.tempo.map(s=>({...s,rate:s.rate*rate}))},
    starts:plan.starts.map(real),nodes:plan.nodes.map(n=>({...n,on:real(n.on),long:n.long/rate}))};
}
const plain=w=>w.replace(/iː/g,'i');
// Hold the middle half of the /i/ of a word: after the consonant before it is over, and before the next one starts to form.
function lengthen(plan,syllable){
  const own=plan.nodes.filter(n=>n.syllable===syllable),c=own.filter(n=>n.role==='onset').at(-1),next=own.find(n=>n.role==='coda');
  const a=c.on+c.long,b=next.on,from=a+(b-a)/4,to=b-(b-a)/4;
  const late=t=>t>=to?t+HOLD:t;
  return {...plan,graph:hold(plan.graph,from,to,HOLD),starts:plan.starts.map(late),nodes:plan.nodes.map(n=>({...n,on:late(n.on),long:late(n.on+n.long)-late(n.on)})),held:{from,to,extra:HOLD}};
}
// Words without stress have no melody, so their pitch stays flat.
const solve=(plan,ipa)=>{const run=L.run(plan.graph,{longest:F.LONGEST}),air=L.breathe(run);return {ipa,plan,run,air,tune:L.melody(run)??Array(run.frames.length).fill(0)}};
function word(ipa,lang){
  // English has no length mark here. The mark is taken out for the reader, and the clock does the rest.
  const long=lang==='en'&&/iː/.test(ipa),own=long?plain(ipa):ipa,list=P.read(own,lang);let plan=W.graph(list,own,lang);
  if(long)plan=lengthen(plan,own.split('.').findIndex((_,k)=>/iː/.test(ipa.split('.')[k])));
  return {...solve(plan,own),syllables:list.length};
}
// All that one row needs: `parts` are said one after the other with PAUSE between them.
function prepare(row){
  const {id,lang,ipa_words}=row,sounds=ipa_words.split(' '),as=PHRASES[id];
  if(!as)return {row,kind:sounds.length>1?'word sequence':'rendered',parts:sounds.map(s=>word(s,lang)),input:sounds.map(s=>lang==='en'?plain(s):s).join(' ')};
  const options={lang,words:as.words,sounds:sounds.map(s=>lang==='en'?plain(s):s),breaks:as.breaks??F.guess(as.words,lang),focus:FOCUS[id]??null,question:!!ASK[id]};
  const before=F.plan(options);let plan=before;
  sounds.forEach((s,i)=>{if(lang==='en'&&/iː/.test(s))plan=lengthen(plan,plan.owner.lastIndexOf(i))});
  if(RATE[id])plan=paced(plan,RATE[id]);
  return {row,kind:'rendered',connected:true,rate:RATE[id]??1,parts:[{...solve(plan,plan.ipa.join('.')),syllables:plan.ipa.length,owner:plan.owner}],options,
    input:options.sounds.join(' ')+', breaks '+before.breaks.join(' ')+(options.question?', question':'')+(options.focus!==null?', focus on '+as.words[options.focus]:'')+(RATE[id]?', rate '+RATE[id]:'')};
}
module.exports={HOLD,PAUSE,RATE,rows,prepare,word,top,versions:{words:W.MODEL,phrases:F.MODEL,link:L.MODEL}};

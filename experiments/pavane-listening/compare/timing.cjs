'use strict';
// The timing sheet of Tongue Twister Bench: when each sound comes, when the mouth is shut, when there is hiss, when the voice is on and the nose is open, and the pitch.
// It has no mouth shapes, so that another engine can follow it with its own tract.
// node experiments/pavane-listening/compare/timing.cjs   writes timing.json. See method.md.
const fs=require('node:fs'),path=require('node:path'),X=require('../prepare.cjs');
const STEP=20; // ms between two values of pitch
// The stretches of time in which `yes` holds, in ms.
function stretches(n,yes){const out=[];for(let t=0;t<n;t++)if(yes(t)){if(out.length&&out.at(-1)[1]===t)out.at(-1)[1]=t+1;else out.push([t,t+1])}return out}
// When the mouth is narrowest for a consonant.
function tightest(run,k){let best=Infinity,at=0;for(let t=Math.round(k.on);t<Math.min(run.frames.length,k.on+k.long+60);t++){const a=Math.min(...run.frames[t].areas.slice(8));if(a<best){best=a;at=t}}return at}
function sheet(row){
  let at=0;
  const parts=X.prepare(row).parts.map(({plan,run,air,tune,ipa})=>{
    const n=run.frames.length,start_ms=at;at+=n+X.PAUSE;
    return {ipa,start_ms,length_ms:n,
      sounds:plan.nodes.filter(k=>!['tone','nose'].includes(k.role)).sort((a,b)=>a.on-b.on).map(k=>({sound:k.sound,role:k.role,syllable:k.syllable+1,from:Math.round(k.on),ms:Math.round(k.long),...(!['vowel','glide'].includes(k.role)&&{tightest:tightest(run,k)})})),
      shut:air.spans.map(s=>s.map(Math.round)),hiss:stretches(n,t=>air.flow.hiss[t]>.01),voice:stretches(n,t=>air.can[t]),nose:stretches(n,t=>air.flow.port?.[t]>1),...(air.clicks&&{clicks:air.clicks.map(c=>c.ms)}),
      pitch:Array.from({length:Math.floor((n-1)/STEP)+1},(_,i)=>Math.round(100*tune[i*STEP])/100)};
  });
  return {cue:+row.reel,id:row.id,lang:row.lang,prompt:row.prompt,ipa:row.ipa_words,parts};
}
const make=()=>({title:'Tongue Twister Bench, by Cormac League: timing sheet',
  units:'Times in ms from the start of a part. `start_ms` counts from the start of the row. `shut`, `hiss`, `voice` and `nose` are lists of [from, to]. `clicks` is when the front of a click opens. `tightest` is when the mouth is narrowest for a consonant. `pitch` is in semitones from the middle of the speaker, every '+STEP+' ms.',
  models:X.versions,pause_ms:X.PAUSE,pitch_step_ms:STEP,rows:X.rows().filter(r=>r.reel!=='-').sort((a,b)=>a.reel-b.reel).map(sheet)});
module.exports={sheet,make,STEP};
if(require.main===module){
  const all=make(),{rows,...head}=all,text=JSON.stringify(head,null,1).slice(0,-2)+',\n "rows": [\n'+rows.map(r=>'  '+JSON.stringify(r)).join(',\n')+'\n ]\n}\n';
  fs.writeFileSync(path.join(__dirname,'timing.json'),text);console.log(rows.length+' rows, '+Math.round(text.length/1024)+' kB');
}

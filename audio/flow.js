'use strict';
// Voicing, breath and hiss from estimated air pressure (AIR/1), for any moving tract.
// Shared by the consonant chart and the vocal tract page. See docs/consonants.md.
const DanceFlow=(()=>{
  const F=typeof module!=='undefined'?require('../engine/airflow.js'):DanceAirflow, B=F.BASE;
  const LOUD=.008, SETTLE=5; // Overall noise level and the voicing time constant (ms): choices.
  const PRESSED=.5; // Share of the usual glottal opening below which the folds are held shut: our choice.
  const ease=(t,a,b)=>{const u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u)};
  // The narrowest place above the larynx in each frame.
  const narrow=frames=>frames.map(f=>f.rows.filter(r=>r.region!=='Larynx').reduce((a,b)=>a.area<=b.area?a:b));
  // Stretches of time when the airway is closed, as [first, after last].
  function closures(tight){
    const spans=[];
    tight.forEach((r,t)=>{if(r.area>0)return;const s=spans.at(-1);s&&s[1]===t?s[1]++:spans.push([t,t+1])});
    return spans;
  }
  // Turbulence follows Stevens (1971): level rises with pressure drop^1.5. The square root of area is our choice.
  const turbulence=(drop,a)=>LOUD*Math.max(0,drop)**1.5*Math.sqrt(Math.max(0,a));
  // One value per ms. Glottis in cm^2, nose in mm^2, squeeze in ml/s.
  // `walls` replaces constants of AIR/1, such as the give of the walls when a speaker tenses them.
  // `effort` scales the lung pressure from 0 to 1, for breath that starts and ends with a word.
  function run(tight,glottis,nose,squeeze,walls,effort){
    // Air leaves the mouth through the constriction and through the nose.
    const area=tight.map(r=>r.area/100),out=area.map((a,t)=>a+nose[t]/100);
    const rest=B.lung*B.modal**2/(B.modal**2+out[0]**2),start=effort?rest*effort[0]:rest,lung=t=>effort?B.lung*effort[t]:B.lung;
    const mouth=F.pressure(tight.map((_,t)=>t),glottis,out,walls?{...B,...walls}:B,{step:.1,start,...(squeeze?{squeeze}:{}),...(effort?{effort}:{})});
    const can=mouth.map((p,t)=>lung(t)-p>B.threshold&&glottis[t]<B.limit&&glottis[t]>PRESSED*B.modal);
    // Voicing weakens with the pressure left across the vocal folds, by the same power as the noise: our choice.
    let level=effort?0:1;const full=B.lung-rest;
    const voice=can.map((on,t)=>level+=((on?Math.min(1,(lung(t)-mouth[t])/full)**1.5:0)-level)*(1-Math.exp(-1/SETTLE)));
    const flow={voice,breath:mouth.map((p,t)=>turbulence(lung(t)-p,glottis[t]-B.modal)),
      hiss:mouth.map((p,t)=>turbulence(p,area[t])),at:tight.map(r=>r.i)};
    if(nose.some(a=>a>0))flow.port=nose;
    return {mouth,glottis,can,flow};
  }
  // Creaky voice. The folds turn slow and uneven: each cycle gets a rate of its own, between 40 and 70 Hz at full creak. Half the
  // creak takes it half of the way there, in ratio. The order of long and short cycles is ours and never changes. See docs/creak.md.
  const SLOW=40,FAST=70;
  function creaky(hz,creak){
    let seed=7,phase=1,rate=0;
    return Float64Array.from(creak,(c,t)=>{
      const f=typeof hz==='number'?hz:hz[t];
      if(!(c>0)){phase=1;return f}
      if(phase>=1){phase%=1;seed=(seed*16807)%2147483647;rate=SLOW*(FAST/SLOW)**(seed/2147483647)}
      const slow=Math.min(f,Math.max(SLOW,f**(1-c)*rate**c));phase+=slow/1000;return slow;
    });
  }
  // The pitch of a run for either voice, from the voice's own: one number, or one for each ms. `tune` is in semitones.
  function pitch(hz,tune,creak){
    const sung=tune?Array.from(tune,st=>hz*2**(st/12)):hz;
    return creak?creaky(sung,creak):sung;
  }
  // Where the jet of a sibilant strikes the teeth: 169 mm along the wall, chosen for the measured pitch of s and ʃ.
  // It is rounded up to a whole section, except for ʃ and ʒ, where rounding put much of the hiss above 16 kHz next to u.
  // The exact place made ʂ brighter than ʃ. See docs/consonants.md.
  const TEETH=169;
  function teeth(rows,exact){
    const i=rows.findIndex(r=>r.wall>=TEETH),a=rows[i-1].wall;
    return exact?i-1+(TEETH-a)/(rows[i].wall-a):i;
  }
  return {teeth,BASE:B,ease,narrow,closures,run,pitch};
})();
if(typeof module!=='undefined')module.exports=DanceFlow;

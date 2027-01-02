'use strict';
// What the VocalTractLab voice (audio/vtl.js) needs to know about each kind of page.
// The areas are DANCE's own. See docs/vocaltractlab.md.
const TractVoice=(()=>{
  const JET=164,EDGE=163; // Where a sibilant's jet strikes the teeth, and where the lower lip meets them, in mm.
  // In a sibilant the jaw is up, so the jet crosses a small space and leaves between the teeth. The postures have no teeth and open wide
  // there. So for these voices the tract goes no wider than this, in mm2. See docs/pavane.md.
  const SPACE=260,UNDER=400,GAP=110,WIDE=160; // `UNDER` and `WIDE` are for the retroflexes, which leave a space under the curled tongue.
  const VOLUME=9; // Growth of the space behind a voiced closure, in ml, as in gl04/link.js.
  const ease=(t,a,b)=>{const u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u)};
  const heard=t=>t.rows.map((r,i)=>r.area<=0?0:t.areas[i]);
  const mean=frames=>Array.from({length:frames[0].rows.length},(_,i)=>frames.reduce((x,f)=>x+f.rows[i].wall,0)/frames.length);
  const held=(t,ms,hz)=>({areas:Array(ms).fill(heard(t)),walls:t.rows.map(r=>r.wall),hz});
  // Frames alone, with the vocal folds together, or as `more` says.
  const shapes=(frames,hz,more)=>({areas:frames.map(heard),walls:mean(frames),hz,...more});
  // A teaching page, which has gaps and no larynx. Its closures are voiced, so the space behind them grows, as in /b/.
  // `gaps` has one list per ms, and `walls` the place of each section.
  function gaps(list,walls,area,hz){
    const areas=list.map(g=>g.map((x,i)=>x>0?area(walls[i],x):0)),squeeze=new Float64Array(list.length),spans=[];
    areas.forEach((a,t)=>{if(!a.includes(0))return;const s=spans.at(-1);s&&s[1]===t?s[1]++:spans.push([t,t+1])});
    for(const [a,b] of spans)for(let t=Math.max(0,a-40);t<b;t++)squeeze[t]-=VOLUME*1000*(ease(t+.5,a-40,b)-ease(t-.5,a-40,b));
    return {areas,walls,hz,squeeze};
  }
  // A click keeps thin air between its two closures until the front one opens.
  function pocket(frames,{ms,drop,symbol}){
    const t=ms-1,now=frames[t].rows.map((r,i)=>r.area<=0&&r.wall>=72?i:-1).filter(i=>i>=0);
    // The widest gap between two closed places is the pocket.
    let first=0,last=-1;for(let i=1;i<now.length;i++)if(now[i]-now[i-1]-2>last-first){first=now[i-1]+1;last=now[i]-1}
    if(last<first)return [];
    let from=t;while(from>0&&frames[from-1].rows[last+1].area<=0&&frames[from-1].rows[first-1].area<=0)from--;
    return [{from,to:ms,first,last,pressure:drop,click:symbol}];
  }
  // Behind an ejective the pressure is that of our own air model. Its walls are stiffer than theirs, so the same squeeze gives more.
  function ejected(frames,{drive,mouth,spans},squeeze){
    const shut=t=>drive.glottis[t]<.01;
    return !drive.wall?[]:spans.flatMap(([a,b])=>{
      if(!shut(b-1)||mouth[b-1]<3)return [];
      let from=b-1;while(from>a&&shut(from-1))from--;
      squeeze.fill(0,from,b);
      return [{from,to:b,first:0,last:frames[b-1].rows.findIndex(r=>r.area<=0)-1,pressure:mouth[b-1]}];
    });
  }
  function driven(frames,air,hz,more){
    const {drive}=air,squeeze=drive.squeeze?.slice(),pressed=ejected(frames,air,squeeze);
    return shapes(frames,hz,{...drive,...(squeeze&&{squeeze}),port:air.flow.port,...(drive.squeeze&&{raw:drive.squeeze}),...more,holds:[...(air.clicks??[]).flatMap(c=>pocket(frames,c)),...pressed]});
  }
  // `on` runs from 0 to 1, `place` is that of the slit, and `at` that of the sound.
  function teeth(frame,areas,on,place,at){
    const u=ease(on,.3,1);if(!u)return areas;
    const near=at=>frame.rows.reduce((a,r,i)=>Math.abs(r.wall-at)<Math.abs(frame.rows[a].wall-at)?i:a,0),from=near(place)+1,to=Math.max(from+1,near(JET));
    return areas.map((a,i)=>{const most=i===to?(at<132?WIDE:GAP):i>=from&&i<to?at<132?UNDER:SPACE:a;return a>most?a+u*(most-a):a});
  }
  // A score that has run, as in gl04/run.js. `run.frames` and `run.postures` may also be plain lists (gl04/link.js).
  function moving(run,hz){
    const list=x=>typeof x==='function'?x():x,frames=list(run.frames),postures=list(run.postures);
    // Hiss at the teeth has its own spectrum there, and voiced air beside the tongue has none.
    const slits=postures.map(p=>(p.slits??[]).filter(c=>c.on>0).sort((a,b)=>b.on-a.on)[0]);
    const sides=postures.map((p,t)=>{const c=slits[t];return c?(c.teeth||p.side?c.on:0):p.side?-1:0});
    return driven(frames,run.air,hz,{areas:frames.map((f,t)=>slits[t]?.teeth?teeth(f,heard(f),slits[t].on,slits[t].where,slits[t].at):heard(f)),sides,teeth:slits.map(c=>c?.teeth?JET:EDGE)});
  }
  // A consonant between two vowels (gl09/model.js).
  function consonant(run,hz){
    const {c}=run,on=run.frames.map((_,t)=>Math.max(0,Math.min(1,run.k(t)))),noisy=c.jet||c.lateral&&!/approximant|flap/.test(c.manner);
    const sides=c.jet||c.lateral?on.map(k=>noisy?k:k>.1?-1:0):undefined;
    return driven(run.frames,{...run,...(c.click&&{clicks:[{ms:run.opened,drop:run.drop,symbol:c.symbol}]})},hz,{...(c.jet&&{areas:run.frames.map((f,t)=>teeth(f,heard(f),on[t],c.at,c.place==='retroflex'?0:c.at))}),sides,teeth:on.map(()=>c.jet?JET:EDGE)});
  }
  return {held,shapes,gaps,moving,consonant};
})();
if(typeof module!=='undefined')module.exports=TractVoice;

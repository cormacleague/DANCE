'use strict';
// What the VocalTractLab voice (audio/vtl.js) needs to know about a run or a held shape.
const TractVoice=(()=>{
  const JET=169,EDGE=163; // Where a sibilant's jet strikes, as in audio/flow.js, and where the lower lip meets the teeth, in mm.
  const heard=t=>t.rows.map((r,i)=>r.area<=0?0:t.areas[i]);
  const held=(t,ms,hz)=>({areas:Array(ms).fill(heard(t)),walls:t.rows.map(r=>r.wall),hz});
  function moving(run,hz){
    const count=run.last+1,frames=run.frames(),postures=run.postures(),n=run.sections,{drive,flow,clicks}=run.air;
    const walls=Array.from({length:n},(_,i)=>frames.reduce((x,f)=>x+f.rows[i].wall,0)/count);
    // Hiss at the teeth has its own spectrum there, and voiced air beside the tongue has none.
    const slits=postures.map(p=>(p.slits??[]).filter(c=>c.on>0).sort((a,b)=>b.on-a.on)[0]);
    const sides=postures.map((p,t)=>{const c=slits[t];return c?(c.teeth||p.side?c.on:0):p.side?-1:0});
    const teeth=slits.map(c=>c?.teeth?JET:EDGE);
    const pockets=(clicks??[]).flatMap(({ms,drop})=>{
      let t=ms-1;const shut=k=>frames[k].rows.map((r,i)=>r.area<=0&&r.wall>=72?i:-1).filter(i=>i>=0);
      const now=shut(t);if(!now.length)return [];
      // The widest gap between two closed places is the pocket.
      let first=0,last=-1;for(let i=1;i<now.length;i++)if(now[i]-now[i-1]-2>last-first){first=now[i-1]+1;last=now[i]-1}
      if(last<first)return [];
      let from=t;while(from>0&&frames[from-1].rows[last+1].area<=0&&frames[from-1].rows[first-1].area<=0)from--;
      return [{from,to:ms,first,last,pressure:drop}];
    });
    // Behind an ejective the pressure is that of our own air model. Its walls are stiffer than theirs, so the same squeeze gives more.
    const squeeze=drive.squeeze?.slice(),{mouth}=run.air,shut=t=>drive.glottis[t]<.01;
    const pressed=!drive.wall?[]:run.air.spans.flatMap(([a,b])=>{
      if(!shut(b-1)||mouth[b-1]<3)return [];
      let from=b-1;while(from>a&&shut(from-1))from--;
      squeeze.fill(0,from,b);
      return [{from,to:b,first:0,last:frames[b-1].rows.findIndex(r=>r.area<=0)-1,pressure:mouth[b-1]}];
    });
    return {areas:frames.map(heard),walls,hz,...drive,...(squeeze&&{squeeze}),port:flow.port,sides,teeth,holds:[...pockets,...pressed]};
  }
  return {held,moving};
})();
if(typeof module!=='undefined')module.exports=TractVoice;

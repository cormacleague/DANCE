'use strict';
const Score = (()=>{
  const P=typeof module==='undefined'?Planner:require('../gl05/planner');
  const tracks={lip:['Lip narrowing',10,'var(--accent,#08776d)'],tip:['Tip raising',14,'var(--rose,#a64464)'],body:['Body raising',16,'var(--violet,#594baa)']};
  const version='dance.score/1', build='05-06.preview.1';
  function check(data){
    if(data?.schema==='DANCE-score/1')throw Error('This score is for the score engine, which uses a different format. Open it in Vocal tract shape.');
    if(data?.schema!==version || data.build!==build || !Array.isArray(data.events) ||
       !data.events.length || data.events.length>48) throw Error('Expected a DANCE score v1 from '+build);
    const events=data.events.map(({track,start,duration,target})=>{
      if(typeof track!=='string'|| !Object.hasOwn(tracks,track) ||
        ![start,duration,target].every(Number.isInteger) || start<0 || duration<10 ||
        start+duration>1800 || target<0 || target>tracks[track][1]) throw Error('Invalid event or target');
      return {track,start,duration,target};
    });
    const origin=data.origin==null?null:P.validate(data.origin);
    return {schema:version,build,origin,events};
  }
  const fromPlan=run=>check({schema:version,build,origin:run.p,events:run.events});
  function sample(score){
    const {events}=check(score);
    const end=Math.max(...events.map(e=>e.start+e.duration))+200;
    const states=Object.fromEntries(Object.keys(tracks).map(k=>[k,[0,0]]));
    const omega=40, dt=.001, decay=Math.exp(-omega*dt), rows=[];
    for(let t=0;t<=end;t++){
      const row={t,active:0,conflicts:0};
      for(const k of Object.keys(tracks)){
        const active=events.filter(e=>e.track===k && t>=e.start && t<e.start+e.duration);
        const u=active.reduce((a,e)=>a+e.target,0)/(active.length||1);
        row.active+=+(active.length>0); row.conflicts+=+(active.length>1);
        const [x,v]=states[k], a=x-u, b=v+omega*a;
        row[k]=x; row[k+'Target']=u; row[k+'Velocity']=v;
        states[k]=[u+(a+b*dt)*decay,(v-omega*b*dt)*decay];
      }
      rows.push(row);
    }
    return rows;
  }
  // Adapter for GL-04/2. Interpolate the unclipped gap before computing areas.
  function tract(g){
    if(!g.areaAt || !g.shape) throw Error('Requires GL-04/2');
    const base=g.fixedFrame(g.neutral).rows;
    const unit=['lip','tip','body'].map(k=>g.fixedFrame({...g.neutral,[k]:1}).rows);
    return row=>{
      const gap=base.map((b,i)=>Math.max(0,b.raw+
        row.lip*(unit[0][i].raw-b.raw)+row.tip*(unit[1][i].raw-b.raw)+row.body*(unit[2][i].raw-b.raw)));
      return {gap,areas:gap.map((d,i)=>Math.max(Math.PI/16,g.areaAt(base[i].s,d,0)))};
    };
  }
  return {check,fromPlan,sample,tracks,tract,version,build};
})();
if(typeof module!=='undefined') module.exports=Score;

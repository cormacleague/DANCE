'use strict';
// Isolated adapter for the teaching demos. Engine code and static shape() stay independent.
const MotionBridge=(()=>{
  const g=typeof module==='undefined'?Geometry:require('../gl04/geometry');
  const base=g.shape(g.neutral).rows.map(r=>({...r,nx:(r.lx-r.x)/r.gap,ny:(r.ly-r.y)/r.gap}));
  const bell=(s,c,w)=>Math.exp(-.5*((s-c)/w)**2);
  function fixedFrame(p){
    const rows=base.map(r=>{
      const s=r.wall, mouth=Math.max(0,Math.min(1,(s-153)/12));
      const raw=r.raw-mouth*p.lip-(1-mouth)*(p.tip*bell(s,p.blade,6)+p.body*bell(s,p.place,16));
      const gap=Math.max(0,raw),area=g.areaAt(s,gap);
      return {i:r.i,s,x:r.x,y:r.y,nx:r.nx,ny:r.ny,lx:r.x+r.nx*gap,ly:r.y+r.ny*gap,raw,gap,area};
    });
    return {rows,areas:rows.map(r=>Math.max(Math.PI/16,r.area))};
  }
  function moving(lip,tip=0){return fixedFrame({...g.neutral,lip:3+lip,tip:9+tip})}
  return {fixedFrame,moving,walls:base.map(r=>r.wall),neutral:g.neutral,areaAt:g.areaAt,shape:g.shape};
})();
if(typeof module!=='undefined')module.exports=MotionBridge;

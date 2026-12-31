'use strict';
// The airway in three dimensions. The model gives a gap and an area at each
// place along the wall. A width at every depth follows from the area formula.
// Assumptions and limits: docs/movement.md
const MotionSolid=(()=>{
  // Looked up on use, since some pages load the geometry after this file.
  const geometry=()=>typeof module==='undefined'?Geometry:require('../gl04/geometry');
  const STEPS=12,REACH=[8,166],RAD=Math.PI/180;
  const views={side:['Side',0,0],front:['Front',90,0],top:['Top',0,90],angled:['Angled',35,25]};
  const regionOf=s=>s<67.7?'Pharynx':s<87.6?'Soft palate':s<142?'Hard palate':s<157?'Behind the teeth':'Lips';
  // Half outline of one cross section as [depth below the upper wall, half width], in mm.
  // Depths crowd toward both ends, where the outline turns fastest.
  function half(s,gap,protrusion=0,steps=STEPS){
    const g=geometry();
    return Array.from({length:steps+1},(_,i)=>{
      const t=gap*(1-Math.cos(Math.PI*i/steps))/2;
      return [t,g.widthAt(s,gap,t,protrusion)/2];
    });
  }
  // The whole outline, down one side and back up the other.
  function ring(s,gap,protrusion,steps){
    const right=half(s,gap,protrusion,steps);
    return [...right,...right.map(([t,z])=>[t,-z]).reverse()];
  }
  // A section at a fixed wall position, between the two nearest ones.
  function sectionAt(o,s){
    const i=Math.max(1,Math.min(o.wall.length-1,o.wall.findIndex(w=>w>=s)));
    const u=Math.max(0,Math.min(1,(s-o.wall[i-1])/(o.wall[i]-o.wall[i-1])));
    const mix=k=>[0,1].map(j=>o[k][i-1][j]+u*(o[k][i][j]-o[k][i-1][j]));
    const a=mix('upper'),b=mix('lower'),wall=o.wall[i-1]+u*(o.wall[i]-o.wall[i-1]),gap=Math.hypot(b[0]-a[0],b[1]-a[1]);
    return {wall,upper:a,lower:b,gap,region:regionOf(wall),area:geometry().areaAt(wall,gap,o.protrusion),
      width:2*Math.max(...half(wall,gap,o.protrusion,96).map(p=>p[1]))};
  }
  // Points in space. X is anterior and Y superior, as elsewhere in the viewer.
  // Z points to the speaker's right, toward the reader in the side view.
  function place(upper,lower,s,protrusion,steps){
    const gap=Math.hypot(lower[0]-upper[0],lower[1]-upper[1]);
    const nx=gap?(lower[0]-upper[0])/gap:0,ny=gap?(lower[1]-upper[1])/gap:0;
    return ring(s,gap,protrusion,steps).map(([t,z])=>[upper[0]+nx*t,upper[1]+ny*t,z]);
  }
  // Orthographic, so equal lengths stay equal within a view. The last value is nearness.
  function camera(yaw,pitch){
    const ca=Math.cos(yaw*RAD),sa=Math.sin(yaw*RAD),cb=Math.cos(pitch*RAD),sb=Math.sin(pitch*RAD);
    return (x,y,z=0)=>{
      const near=x*sa+z*ca;
      return [x*ca-z*sa,y*cb-near*sb,near*cb+y*sb];
    };
  }
  // Four-sided faces between neighboring rings. `floor` runs from 0 on the
  // upper wall and sides to 1 on the side of the tongue and lower lip.
  function faces(o){
    const list=[],rings=o.wall.map((s,i)=>place(o.upper[i],o.lower[i],s,o.protrusion));
    const n=rings[0].length;
    for(let i=1;i<rings.length;i++){
      const flat=ring(o.wall[i],Math.hypot(o.lower[i][0]-o.upper[i][0],o.lower[i][1]-o.upper[i][1]),o.protrusion);
      for(let k=0;k<n;k++){
        const m=(k+1)%n,dt=flat[m][0]-flat[k][0],dz=flat[m][1]-flat[k][1];
        list.push({points:[rings[i-1][k],rings[i-1][m],rings[i][m],rings[i][k]],floor:Math.max(0,Math.min(1,-1.6*dz/(Math.hypot(dt,dz)||1)-.3))});
      }
    }
    return list;
  }
  function rgb(ctx,color){
    ctx.fillStyle='#888';ctx.fillStyle=color; // The canvas turns any opaque color into #rrggbb.
    return [1,3,5].map(i=>parseInt(ctx.fillStyle.slice(i,i+2),16));
  }
  // `marks` holds dots, lines, and labels on the midline. They show through the surface.
  function draw(canvas,o,{yaw,pitch,slice,ink,marks,strong}){
    const ctx=canvas.getContext('2d'),look=camera(yaw,pitch),middle=look(55,52),zoom=2;
    const at=p=>{const [x,y,near]=look(...p);return [200+zoom*(x-middle[0]),141-zoom*(y-middle[1]),near]};
    const wall=rgb(ctx,ink('var(--air)')),floor=rgb(ctx,ink('var(--lips,#bb5c70)'));
    ctx.setTransform(canvas.width/400,0,0,canvas.height/282,0,0);ctx.clearRect(0,0,400,282);
    ctx.lineJoin=ctx.lineCap='round';
    const list=[];
    for(const f of faces(o)){
      const q=f.points.map(at);
      // Diagonals give the slope of the face, even when one side has no length.
      const a=[0,1,2].map(j=>(q[2][j]-q[0][j])/(j<2?zoom:1)),b=[0,1,2].map(j=>(q[3][j]-q[1][j])/(j<2?zoom:1));
      const c=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],size=Math.hypot(...c);
      if(size<1e-6)continue;
      list.push({q,floor:f.floor,near:(q[0][2]+q[1][2]+q[2][2]+q[3][2])/4,light:Math.abs(.35*c[0]-.55*c[1]+.76*c[2])/size});
    }
    list.sort((a,b)=>a.near-b.near);
    for(const {q,floor:low,light} of list){
      const shade=.58+.42*light,color=wall.map((v,i)=>Math.round((v+low*(floor[i]-v))*shade)).join();
      ctx.beginPath();q.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();
      ctx.fillStyle='rgba('+color+','+(.5+.3*low)+')';ctx.fill();
      if(strong){ctx.strokeStyle=ink('var(--ink)');ctx.lineWidth=.5;ctx.stroke()}
    }
    const path=(points,color,width,dash=[])=>{
      ctx.beginPath();points.map(at).forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
      ctx.strokeStyle=ink(color);ctx.lineWidth=width*(strong?1.5:1);ctx.setLineDash(dash);ctx.stroke();ctx.setLineDash([]);
    };
    const cut=sectionAt(o,slice),edge=place(cut.upper,cut.lower,cut.wall,o.protrusion,48);
    path([...edge,edge[0]],'var(--target,#c98523)',3);
    // From the front the dots line up, so a label that would cover an earlier one is left out.
    const taken=[];
    const text=(p,s,color,dx,dy)=>{
      const [x,y]=at(p);ctx.font=(strong?'700 ':'')+'13px system-ui';
      const box=[x+dx,y+dy,ctx.measureText(s).width];
      if(taken.some(b=>box[0]<b[0]+b[2]&&b[0]<box[0]+box[2]&&Math.abs(box[1]-b[1])<12))return;
      taken.push(box);
      ctx.lineWidth=3;ctx.strokeStyle=ink('var(--soft)');ctx.strokeText(s,x+dx,y+dy);
      ctx.fillStyle=ink(color);ctx.fillText(s,x+dx,y+dy);
    };
    for(const m of marks){
      if(m.line)path(m.line,m.color,m.width,m.dash);
      else if(m.text)text(m.at,m.text,m.color,m.dx,m.dy);
      else{
        const [x,y]=at(m.at);ctx.beginPath();ctx.arc(x,y,m.r*(strong?1.35:1),0,2*Math.PI);
        if(m.fill){ctx.fillStyle=ink(m.fill);ctx.fill()}
        ctx.strokeStyle=ink(m.color);ctx.lineWidth=1.8;ctx.stroke();
      }
    }
    return cut;
  }
  return {views,REACH,ring,sectionAt,faces,camera,draw};
})();
if(typeof module!=='undefined')module.exports=MotionSolid;

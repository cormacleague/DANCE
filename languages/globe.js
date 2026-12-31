'use strict';
// A globe seen from far away (an orthographic projection). Numbers are degrees outside, and points on a ball of radius 1 inside:
// x to the right, y down the screen, z toward the viewer.
const Globe=(()=>{
  const RAD=Math.PI/180;
  // Rings of steps in tenths of a degree, from languages/data.js, to rings of points on the ball before it is turned.
  const unpack=ring=>{const out=[];let x=0,y=0;for(let i=0;i<ring.length;i+=2)out.push(ball((x+=ring[i])/10,(y+=ring[i+1])/10));return out};
  const ball=(lon,lat)=>{const a=lon*RAD,b=lat*RAD,c=Math.cos(b);return [c*Math.sin(a),-Math.sin(b),c*Math.cos(a)]};
  // The coastline of a ring as open lines, without the straight seams where the flat map was cut: along longitude 180 and at the south pole.
  function shore(ring){
    const out=[];let now=[],x=0,y=0,last=null;
    for(let i=0;i<ring.length;i+=2){
      const p=[x+=ring[i],y+=ring[i+1]],cut=last&&(Math.abs(p[0])===1800&&Math.abs(last[0])===1800||p[1]<=-900&&last[1]<=-900);
      if(cut){out.push(now);now=[]}now.push(ball(x/10,y/10));last=p;
    }
    return [...out,now].filter(l=>l.length>1);
  }
  // Turn the ball so that `lon` and `lat` face the viewer.
  function turner(lon,lat){
    const ca=Math.cos(lon*RAD),sa=Math.sin(lon*RAD),cb=Math.cos(lat*RAD),sb=Math.sin(lat*RAD);
    return ([x,y,z])=>{const u=x*ca-z*sa,w=x*sa+z*ca;return [u,y*cb+w*sb,w*cb-y*sb]};
  }
  // Where the line between a visible and a hidden point meets the edge of the disc.
  const edge=(p,q)=>{const t=p[2]/(p[2]-q[2]),x=p[0]+t*(q[0]-p[0]),y=p[1]+t*(q[1]-p[1]),n=Math.hypot(x,y)||1;return [x/n,y/n]};
  // The visible part of an open line, in pieces.
  function pieces(line){
    const out=[];let now=null;
    line.forEach((p,i)=>{const q=line[i-1];
      if(p[2]>0){if(!now){now=[];out.push(now);if(q)now.push(edge(q,p))}now.push(p)}else if(now){now.push(edge(q,p));now=null}});
    return out;
  }
  // The visible part of a polygon. Its rings have land on their right. Where one goes behind the ball, follow the edge clockwise to
  // where a ring next comes back. Returns closed shapes: points, and arcs as {from,to} angles.
  function visible(rings){
    const shapes=[],runs=[];
    for(const ring of rings){
      const n=ring.length-1; // The last point repeats the first.
      const start=ring.findIndex((p,i)=>i<n&&p[2]<=0);
      if(start<0){shapes.push(ring.slice(0,n));continue}
      const all=[];for(let i=0;i<=n;i++)all.push(ring[(start+i)%n]);
      runs.push(...pieces(all));
    }
    const angle=p=>Math.atan2(p[1],p[0]),left=new Set(runs);
    while(left.size){
      const [first]=left,shape=[];let run=first;
      do{
        left.delete(run);shape.push(...run);
        const from=angle(run.at(-1));let next=first,least=Infinity;
        for(const r of left.has(first)?left:[first,...left]){const by=((angle(r[0])-from)%(2*Math.PI)+2*Math.PI)%(2*Math.PI);if(by<least){least=by;next=r}}
        shape.push({from,to:from+least});run=next;
      }while(run!==first);
      shapes.push(shape);
    }
    return shapes;
  }
  return {ball,unpack,shore,turner,pieces,visible};
})();
if(typeof module!=='undefined')module.exports=Globe;

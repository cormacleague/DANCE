'use strict';
// Model GL-04/2. Millimetres, y increases downwards, anterior is right.
// Equations, sources and choices: docs/geometry.md
const Geometry=(()=>{
  const MODEL='GL-04/2', C=350000, dx=C/88200, STEP=.5;
  const hinge={x:-27,y:-100};
  const controls=[
    ['jaw','Jaw opening',-3,9,1,'°'],
    ['root','Tongue root advancing',-10,8,1,' mm'],
    ['body','Tongue body raising',-5,16,1,' mm'],
    ['place','Tongue body center',60,126,1,' mm'],
    ['front','Tongue front lowering',0,12,1,' mm'],
    ['tip','Tongue tip raising',0,14,1,' mm'],
    ['blade','Tongue tip center',135,151,1,' mm'],
    ['lip','Lip narrowing',0,10,1,' mm'],
    ['extension','Protrusion',0,3,1,' sections']
  ];
  const neutral={jaw:0,root:0,body:0,place:110,front:0,tip:0,blade:145,lip:0,extension:0};
  const presets={
    'Neutral':neutral,
    'High front':{...neutral,root:4,body:15,place:116,tip:3},
    'High back':{...neutral,root:4,body:14,place:88,lip:4,extension:2},
    'Low back':{...neutral,jaw:2,root:-10,body:13,place:85,lip:3},
    'Tip constriction':{...neutral,tip:12,blade:145},
    'Rounded lips':{...neutral,lip:4,extension:3}
  };
  // Reference wall: straight pharynx, quarter turn, straight palate. See `station`.
  const gauss=(s,c,w)=>Math.exp(-.5*((s-c)/w)**2);
  const blend=u=>Math.max(0,Math.min(1,u));
  function rotate(x,y,angle){
    const a=angle*Math.PI/180;
    return {x:hinge.x+Math.cos(a)*(x-hinge.x)-Math.sin(a)*(y-hinge.y),
      y:hinge.y+Math.sin(a)*(x-hinge.x)+Math.cos(a)*(y-hinge.y)};
  }
  // Area in square mm from gap in mm. The published formulas use cm.
  // The formulas join over 8 mm, so each one matters only past the join before it.
  const fade=8;
  function areaAt(s,gap,protrusion=0){
    const d=gap/10;
    let a=Math.PI/4*d*(1.5+1.5*blend(s/67.7)),u=blend((s-67.7)/fade+.5);
    if(u===0)return 100*a;
    const power=d**1.5;
    a+=u*(2*power-a);u=blend((s-87.6)/fade+.5);
    if(u===0)return 100*a;
    a+=u*(1.6*power-a);u=blend((s-142)/fade+.5);
    if(u===0)return 100*a;
    a+=u*((d<.5?1.5*d:d<2?.75+3*(d-.5):5.25+5*(d-2))-a);u=blend((s-157)/fade+.5);
    if(u===0)return 100*a;
    a+=u*(Math.PI/4*d*Math.max(.5,2+1.5*(d-protrusion/10))-a);
    return 100*a;
  }
  // Width in mm at depth t below the wall, for a tract that is `gap` deep. Its integral
  // from 0 to gap is areaAt. Ellipses have a width already. The other formulas fit a flat
  // tongue under a fixed roof, so the width is how fast area grows with gap.
  // Only the 3D view uses this. See docs/movement.md.
  function widthAt(s,gap,t,protrusion=0){
    const d=t/10,u=gap?t/gap:0,oval=2*Math.sqrt(Math.max(0,u*(1-u))),root=Math.sqrt(d);
    const join=at=>blend((s-at)/fade+.5);
    let w=oval*(1.5+1.5*blend(s/67.7));
    w+=join(67.7)*(3*root-w);w+=join(87.6)*(2.4*root-w);
    w+=join(142)*((d<.5?1.5:d<2?3:5)-w);
    w+=join(157)*(oval*Math.max(.5,2+1.5*(gap-protrusion)/10)-w);
    return 10*w;
  }
  // What the wall contributes at s, whatever the posture.
  function station(s,o={}){
    const bend=Math.max(0,Math.min(Math.PI/2,(s-48)/42)),nx=Math.cos(bend),ny=Math.sin(bend);
    const x=42*(1-nx)+Math.max(0,s-48-21*Math.PI),y=-Math.min(s,48)-42*ny,mouth=blend((s-153)/12);
    const rest=(1-mouth)*(7+8*blend(s/48)+3*gauss(s,105,23)-2*gauss(s,146,10))+mouth*9;
    o.s=s;o.x=x;o.y=y;o.nx=nx;o.ny=ny;o.mouth=mouth;o.rest=rest;o.rx=x+nx*rest;o.ry=y+ny*rest;
    o.jaw=blend((s-10)/96);o.root=gauss(s,42,14);o.front=gauss(s,120,16);o.whole=blend((s-10)/30)*blend((140-s)/25);
    return o;
  }
  // One grid line at distance s along the wall. A score also moves the tongue
  // body as a whole, forward and up, and the upper lip down. See docs/tract-link.md.
  // `edge` raises the lower lip or the tongue tip at the upper teeth. See docs/consonants.md.
  // `slits` narrow the tract at chosen places. See docs/tract-link.md.
  // This gives the signed gap there. `line` adds the coordinates and the area.
  let turned,cos=1,sin=0; // The last jaw angle, since a posture asks for many lines.
  function rawAt(p,o){
    const {s,nx,ny,mouth,rx,ry}=o;
    if(p.jaw!==turned){const a=p.jaw*Math.PI/180;cos=Math.cos(a);sin=Math.sin(a);turned=p.jaw}
    const qx=hinge.x+cos*(rx-hinge.x)-sin*(ry-hinge.y),qy=hinge.y+sin*(rx-hinge.x)+cos*(ry-hinge.y);
    const jaw=o.jaw*((qx-rx)*nx+(qy-ry)*ny);
    const tongue=p.body*gauss(s,p.place,16)+p.tip*gauss(s,p.blade,6)-p.root*o.root-(p.front??0)*o.front
      -o.whole*((p.forward??0)*nx-(p.up??0)*ny);
    let slits=0;
    if(p.slits)for(const c of p.slits)slits+=c.by*gauss(s,c.at,c.width);
    return o.rest+jaw-(1-mouth)*tongue-mouth*p.lip-(p.edge?p.edge*gauss(s,p.edgeAt,4):0)-slits;
  }
  const here=station(0); // Reused, so that a line leaves no garbage.
  function line(p,s){
    const {x,y,nx,ny,mouth}=station(s,here),raw=rawAt(p,here),gap=Math.max(0,raw);
    const top=y+mouth*(p.upper??0); // A lowered upper lip carries its side of the gap.
    return {wall:s,x,y:top,lx:x+nx*gap,ly:top+ny*gap,mx:x+nx*gap/2,my:top+ny*gap/2,raw,gap,
      area:areaAt(s,gap,p.extension*dx)};
  }
  const regionOf=s=>s<20?'Larynx':s<71?'Pharynx':s<131?'Body':s<155?'Tip':'Lips';
  const regions=['Pharynx','Body','Tip','Lips'];
  function shape(p){
    for(const [k,,lo,hi] of controls)
      if(!Number.isInteger(p[k])||p[k]<lo||p[k]>hi)throw RangeError('Invalid '+k);
    return measure(p);
  }
  // Length runs along the midline of the airway, so it depends on posture.
  function midline(p){
    const count=Math.round((44+p.extension)*dx/STEP), h=(44+p.extension)*dx/count;
    const along=new Float64Array(count+1),raw=new Float64Array(count+1),upper=p.upper??0;let mx=0,my=0;
    for(let i=0;i<=count;i++){
      station(i*h,here);
      const r=raw[i]=rawAt(p,here),gap=Math.max(0,r),x=here.x+here.nx*gap/2,y=here.y+here.mouth*upper+here.ny*gap/2;
      if(i)along[i]=along[i-1]+Math.hypot(x-mx,y-my);
      mx=x;my=y;
    }
    return {count,h,along,raw,length:along[count]};
  }
  // Any real-valued posture. A moving tract needs one section count throughout.
  // `middle` is its midline, for a caller that has it already.
  function measure(p,sections,middle=midline(p)){
    const {count,h,along,raw:fine,length}=middle,n=sections??Math.round(length/dx);
    // The tube has whole sections. Its ends match the midline within half a section.
    let j=0;
    const rows=[];
    const row=(i,s,r)=>({i,s,wall:r.wall,x:r.x,y:r.y,lx:r.lx,ly:r.ly,mx:r.mx,my:r.my,raw:r.raw,gap:r.gap,area:r.area,region:regionOf(r.wall)});
    for(let i=0;i<n;i++){
      const s=(i+.5)*length/n;
      while(along[j+1]<s)j++;
      rows.push(row(i,s,line(p,h*(j+(s-along[j])/(along[j+1]-along[j])))));
    }
    // A narrow contact can fall between two section centers. If no section
    // center lies in a contact, close the section holding its tightest point.
    for(let k=0;k<=count;k++){
      if(fine[k]>0)continue;
      const from=h*Math.max(0,k-1);let best=k;
      while(k<count&&fine[k+1]<=0)if(fine[++k]<fine[best])best=k;
      const to=h*Math.min(count,k+1);
      if(rows.some(q=>q.raw<=0&&q.wall>=from&&q.wall<=to))continue;
      const i=Math.min(n-1,Math.floor(along[best]*n/length));
      rows[i]=row(i,rows[i].s,line(p,h*best));
    }
    // If multiple sections touch, select the most negative unconstrained gap.
    const minima=[undefined,undefined,undefined,undefined],areas=new Array(n);let tightest;
    for(let i=0;i<n;i++){
      const r=rows[i],k=regions.indexOf(r.region);
      areas[i]=Math.max(Math.PI*.5**2/4,r.area);
      if(k<0)continue;
      if(!minima[k]||r.raw<minima[k].raw)minima[k]=r;
      if(!tightest||r.raw<tightest.raw)tightest=r;
    }
    return {rows,minima,tightest,length,tube:n*dx,areas};
  }
  // Lossless resonances of the acoustic tube, closed at the glottis and open at the lips.
  function resonances(areas,count=3){
    const f=hz=>{
      const c=Math.cos(2*Math.PI*hz*dx/C), s=Math.sin(2*Math.PI*hz*dx/C);
      let p=1,u=0; // pressure and scaled flow
      for(let i=0;i<areas.length;i++){const a=areas[i],next=p*c-u*s/a;u=p*s*a+u*c;p=next}
      return p;
    };
    const found=[];
    for(let lo=20,a=f(lo);found.length<count&&lo<6000;lo+=20){
      const b=f(lo+20);
      if(a*b<=0){
        let x=lo,y=lo+20;
        for(let i=0;i<30;i++){const m=(x+y)/2;if(a*f(m)<=0)y=m;else x=m}
        found.push((x+y)/2);
      }
      a=b;
    }
    return found;
  }
  return {MODEL,controls,neutral,presets,gauss,line,station,rawAt,midline,shape,measure,resonances,areaAt,widthAt,dx,hinge,rotate};
})();
if(typeof module!=='undefined')module.exports=Geometry;

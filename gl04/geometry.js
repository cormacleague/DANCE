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
  // Reference wall: straight pharynx, quarter turn, straight palate.
  function wall(s){
    const bend=Math.max(0,Math.min(Math.PI/2,(s-48)/42));
    return {x:42*(1-Math.cos(bend))+Math.max(0,s-48-21*Math.PI),
      y:-Math.min(s,48)-42*Math.sin(bend),nx:Math.cos(bend),ny:Math.sin(bend)};
  }
  const gauss=(s,c,w)=>Math.exp(-.5*((s-c)/w)**2);
  const blend=u=>Math.max(0,Math.min(1,u));
  function rotate(x,y,angle){
    const a=angle*Math.PI/180;
    return {x:hinge.x+Math.cos(a)*(x-hinge.x)-Math.sin(a)*(y-hinge.y),
      y:hinge.y+Math.sin(a)*(x-hinge.x)+Math.cos(a)*(y-hinge.y)};
  }
  // Area in square mm from gap in mm. The published formulas use cm.
  const ends=[67.7,87.6,142,157], fade=8;
  function areaAt(s,gap,protrusion=0){
    const d=gap/10;
    const alveolar=d<.5?1.5*d:d<2?.75+3*(d-.5):5.25+5*(d-2);
    const width=Math.max(.5,2+1.5*(d-protrusion/10));
    const areas=[Math.PI/4*d*(1.5+1.5*blend(s/ends[0])),2*d**1.5,1.6*d**1.5,alveolar,Math.PI/4*d*width];
    let a=areas[0];
    ends.forEach((e,i)=>{const u=blend((s-e)/fade+.5);a+=u*(areas[i+1]-a)});
    return 100*a;
  }
  // One grid line at distance s along the wall. A score also moves the tongue
  // body as a whole, forward and up, and the upper lip down. See docs/tract-link.md.
  // `edge` raises the lower lip or the tongue tip at the upper teeth. See docs/consonants.md.
  // `slits` narrow the tract at chosen places. See docs/tract-link.md.
  function line(p,s){
    const {x,y,nx,ny}=wall(s), mouth=blend((s-153)/12);
    const rest=(1-mouth)*(7+8*blend(s/48)+3*gauss(s,105,23)-2*gauss(s,146,10))+mouth*9;
    const rx=x+nx*rest, ry=y+ny*rest, q=rotate(rx,ry,p.jaw);
    const jaw=blend((s-10)/96)*((q.x-rx)*nx+(q.y-ry)*ny);
    const tongue=p.body*gauss(s,p.place,16)+p.tip*gauss(s,p.blade,6)-p.root*gauss(s,42,14)-(p.front??0)*gauss(s,120,16)
      -blend((s-10)/30)*blend((140-s)/25)*((p.forward??0)*nx-(p.up??0)*ny);
    const raw=rest+jaw-(1-mouth)*tongue-mouth*p.lip-(p.edge?p.edge*gauss(s,p.edgeAt,4):0)
      -(p.slits??[]).reduce((x,c)=>x+c.by*gauss(s,c.at,c.width),0), gap=Math.max(0,raw);
    const top=y+mouth*(p.upper??0); // A lowered upper lip carries its side of the gap.
    return {wall:s,x,y:top,lx:x+nx*gap,ly:top+ny*gap,mx:x+nx*gap/2,my:top+ny*gap/2,raw,gap,
      area:areaAt(s,gap,p.extension*dx)};
  }
  const regionOf=s=>s<20?'Larynx':s<71?'Pharynx':s<131?'Body':s<155?'Tip':'Lips';
  function shape(p){
    for(const [k,,lo,hi] of controls)
      if(!Number.isInteger(p[k])||p[k]<lo||p[k]>hi)throw RangeError('Invalid '+k);
    return measure(p);
  }
  // Any real-valued posture. A moving tract needs one section count throughout.
  function measure(p,sections){
    // Length runs along the midline of the airway, so it depends on posture.
    const count=Math.round((44+p.extension)*dx/STEP), h=(44+p.extension)*dx/count;
    const along=[0];let last=line(p,0);const fine=[last];
    for(let i=1;i<=count;i++){
      const next=line(p,i*h);
      along.push(along[i-1]+Math.hypot(next.mx-last.mx,next.my-last.my));last=next;fine.push(next);
    }
    const length=along[count], n=sections??Math.round(length/dx);
    // The tube has whole sections. Its ends match the midline within half a section.
    let j=0;
    const rows=Array.from({length:n},(_,i)=>{
      const s=(i+.5)*length/n;
      while(along[j+1]<s)j++;
      const r=line(p,h*(j+(s-along[j])/(along[j+1]-along[j])));
      return {i,s,...r,region:regionOf(r.wall)};
    });
    // A narrow contact can fall between two section centers. If no section
    // center lies in a contact, close the section holding its tightest point.
    for(let k=0;k<=count;k++){
      if(fine[k].raw>0)continue;
      const from=fine[Math.max(0,k-1)].wall;let best=k;
      while(k<count&&fine[k+1].raw<=0)if(fine[++k].raw<fine[best].raw)best=k;
      const to=fine[Math.min(count,k+1)].wall,r=fine[best];
      if(rows.some(q=>q.raw<=0&&q.wall>=from&&q.wall<=to))continue;
      const i=Math.min(n-1,Math.floor(along[best]*n/length));
      rows[i]={i,s:rows[i].s,...r,region:regionOf(r.wall)};
    }
    // If multiple sections touch, select the most negative unconstrained gap.
    const min=list=>list.reduce((a,b)=>a.raw<=b.raw?a:b);
    const minima=['Pharynx','Body','Tip','Lips'].map(name=>min(rows.filter(r=>r.region===name)));
    return {rows,minima,tightest:min(rows.filter(r=>r.region!=='Larynx')),length,tube:n*dx,
      areas:rows.map(r=>Math.max(Math.PI*.5**2/4,r.area))};
  }
  // Lossless resonances of the acoustic tube, closed at the glottis and open at the lips.
  function resonances(areas,count=3){
    const f=hz=>{
      const c=Math.cos(2*Math.PI*hz*dx/C), s=Math.sin(2*Math.PI*hz*dx/C);
      let p=1,u=0; // pressure and scaled flow
      for(const a of areas)[p,u]=[p*c-u*s/a,p*s*a+u*c];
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
  return {MODEL,controls,neutral,presets,gauss,line,shape,measure,resonances,areaAt,dx,hinge,rotate};
})();
if(typeof module!=='undefined')module.exports=Geometry;

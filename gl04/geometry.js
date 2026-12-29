'use strict';
// Model GL-04/1. Millimetres, y increases downwards, anterior is right.
const Geometry=(()=>{
  const dx=350000/88200;
  const hinge={x:19,y:-53};
  const controls=[
    ['jaw','Jaw opening',-3,9,1,'°'],
    ['body','Tongue body raising',-5,16,1,' mm'],
    ['place','Tongue body center',85,126,1,' mm'],
    ['tip','Tongue tip raising',0,14,1,' mm'],
    ['blade','Tongue tip center',135,151,1,' mm'],
    ['lip','Lip narrowing',0,10,1,' mm'],
    ['extension','Protrusion',0,3,1,' sections']
  ];
  const neutral={jaw:0,body:0,place:110,tip:0,blade:145,lip:0,extension:0};
  const presets={
    'Neutral':neutral,
    'High front':{...neutral,body:14,place:121,tip:3},
    'High back':{...neutral,body:12,place:91,lip:4,extension:2},
    'Tip constriction':{...neutral,tip:12,blade:145},
    'Rounded lips':{...neutral,lip:7,extension:3}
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
  function shape(p){
    for(const [k,,lo,hi] of controls)
      if(!Number.isInteger(p[k])||p[k]<lo||p[k]>hi)throw RangeError('Invalid '+k);
    const rows=Array.from({length:44+p.extension},(_,i)=>{
      const s=(i+.5)*dx, {x,y,nx,ny}=wall(s);
      const mouth=blend((s-153)/12);
      const rest=(1-mouth)*(7+8*blend(s/48)+3*gauss(s,105,23)-2*gauss(s,146,10))+mouth*9;
      const rx=x+nx*rest, ry=y+ny*rest;
      const q=rotate(rx,ry,p.jaw);
      const jaw=blend((s-62)/44)*((q.x-rx)*nx+(q.y-ry)*ny);
      const tongue=p.body*gauss(s,p.place,16)+p.tip*gauss(s,p.blade,6);
      const raw=rest+jaw-(1-mouth)*tongue-mouth*p.lip;
      const gap=Math.max(0,raw);
      const area=Math.PI*gap*gap/4;
      const region=i<18?'Pharynx':i<33?'Body':i<39?'Tip':'Lips';
      return {i,s,x,y,lx:x+nx*gap,ly:y+ny*gap,raw,gap,area,region};
    });
    // If multiple sections touch, select the most negative unconstrained gap.
    const min=list=>list.reduce((a,b)=>a.raw<=b.raw?a:b);
    const minima=['Body','Tip','Lips'].map(name=>min(rows.filter(r=>r.region===name)));
    return {rows,minima,tightest:min(rows.slice(18)),length:rows.length*dx,
      areas:rows.map(r=>Math.max(Math.PI*.5**2/4,r.area))};
  }
  return {controls,neutral,presets,shape,dx,hinge,rotate};
})();
if(typeof module!=='undefined')module.exports=Geometry;

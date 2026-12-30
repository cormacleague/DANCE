'use strict';
// GL-02. Units are ms for clocks, seconds for dynamics and mm for displacement.
function simulate(p,dt=.05){
 const step=typeof module==='undefined'?criticalStep:require('../core/step.js');
 const {alpha,center,width,omega,cost,duration}=p, r=Math.sqrt(1-alpha);
 // Integral of dt/dtau = 1/(1-alpha*cos^2(pi*(tau-center)/(2*width))).
 function physical(s){
  const u=s-center;
  if(alpha===0||u<=-width)return s;
  if(u>=width)return s+2*width*(1/r-1);
  const a=Math.PI*u/(2*width);
  return center-width+width/r*(1+2/Math.PI*Math.atan2(Math.sin(a),r*Math.cos(a)));
 }
 function score(t){
  if(alpha===0||t<=center-width)return t;
  if(t>=physical(center+width))return t-2*width*(1/r-1);
  const b=Math.PI/2*((t-center+width)*r/width-1);
  return center+2*width/Math.PI*Math.atan2(r*Math.sin(b),Math.cos(b));
 }
 const e=[120-duration,120,160,160+duration].map(physical);
 // Rectangular activation retains the original closed form. For ramps,
 // freeze the blended acceleration coefficients at each step midpoint.
 const ramp=p.ramp??0;
 if(![ramp,dt,alpha,center,width,omega,cost,duration].every(Number.isFinite)||
   !(dt>=.001&&dt<=1&&ramp>=0&&ramp<=duration/2&&duration>0&&duration<=120&&
   width>0&&width<=center&&center<=300&&alpha>=0&&alpha<=.9&&omega>0&&omega<=100&&cost>0))
   throw RangeError('Invalid timing parameters');
 function activation(s){
   const dist=Math.min(s-(120-duration),120-s);
   const dist2=Math.min(s-160,160+duration-s);
   const u=Math.max(0,Math.min(1,Math.max(dist,dist2)/ramp));
   return .5-.5*Math.cos(Math.PI*u);
 }
 const grid=[[0,0]];
 function advance([x,v],t,h){
   const a=activation(score(t+h/2));
   const acc=(z,u)=>a*(omega*omega*(6-z)-2*omega*u)+(1-a)*(-576*z-48*u);
   const k=h*.001, a0=acc(x,v), mid=v+k*a0/2;
   return [x+k*mid,v+k*acc(x+k*v/2,mid)];
 }
 if(ramp)for(let n=0;(n+1)*dt<e[3];n++)grid.push(advance(grid[n],n*dt,dt));
 const last=grid.length-1;
 const release=ramp&&advance(grid[last],last*dt,e[3]-last*dt);
 const starts=[[0,0]];
 for(let i=0;i<4;i++) starts.push(step(...starts[i],i%2?6:0,i%2?omega:24,(e[i]-(e[i-1]||0))*.001));
 function at(t){
  if(!Number.isFinite(t)||t<0)throw RangeError('Time must be finite and nonnegative');
  let i=0;while(i<4&&t>=e[i])i++;
  const s=score(t),a=ramp?activation(s):i%2,n=Math.min(last,Math.floor(t/dt));
  const [z,v]=ramp?(t>=e[3]?step(...release,0,24,(t-e[3])/1000):advance(grid[n],n*dt,t-n*dt)):step(...starts[i],a?6:0,a?omega:24,(t-(e[i-1]||0))*.001);
  const pi=Math.abs(s-center)<width?Math.cos(Math.PI*(s-center)/(2*width))**2:0;
  const jaw=z/(2*cost+1),lip=cost*jaw;
  return {t,s,pi,rate:1-alpha*pi,a,z,v,jaw,lip};
 }
 return {at,e,physical,score};
}
function movement(m,i){
 const start=m.e[2*i], end=i?m.e[3]+160:m.e[2];
 const samples=[];
 let peak=0;
 for(let n=0;n<=Math.ceil((end-start)*10);n++){
   const d=m.at(Math.min(end,start+n/10));
   if(n&&d.v>samples[peak].v)peak=n;
   samples.push(d);
 }
 let l=peak,r=peak;
 while(l>0&&samples[l-1].z<=samples[l].z)l--;
 while(r+1<samples.length&&samples[r+1].z>=samples[r].z)r++;
 const delta=samples[r].z-samples[l].z, speed=samples[peak].v;
 return delta>1e-6&&speed>0?[speed,delta,speed/delta,samples[r].t-samples[l].t]:[null,null,null,null];
}
// Lengthening (%) of a 40 ms stretch of score time, by distance from the boundary at 140 ms.
function reach(m,size=40){
 return Array.from({length:9},(_,i)=>{const off=(i-4)*size,a=140+off-size/2;return {off,percent:100*((m.physical(a+size)-m.physical(a))/size-1)}});
}
if(typeof module!=='undefined')module.exports={simulate,movement,reach};

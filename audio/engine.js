/*
Adapted from Pink Trombone 1.1 by Neil Thapen, Glottis and Tract
https://github.com/IMAGINARY/pink-trombone/blob/dd2e9447e1e101139aa37a949dd1e6f2ba0842b6/index.html
DANCE changes: deterministic excitation, optional nose, area control,
fixed-rate offline synthesis, output filtering, WAV encoding, and noise levels
set by air pressure instead of touch.

Copyright 2017 Neil Thapen

Permission is hereby granted, free of charge, to any person obtaining a
copy of this software and associated documentation files (the "Software"),
to deal in the Software without restriction, including without limitation
the rights to use, copy, modify, merge, publish, distribute, sublicense,
and/or sell copies of the Software, and to permit persons to whom the
Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS
IN THE SOFTWARE.
*/
'use strict';
const DanceAudio=(()=>{
  const rate=44100;
  // Pink Trombone's normalized LF source with fixed tenseness 0.6.
  function source(){
    const rd=1.2, ra=-.01+.048*rd, rk=.224+.118*rd;
    const rg=(rk/4)*(.5+1.2*rk)/(.11*rd-ra*(.5+1.2*rk));
    const tp=1/(2*rg), te=tp*(1+rk), epsilon=1/ra;
    const shift=Math.exp(-epsilon*(1-te)), delta=1-shift;
    const integral=(te-tp)/2-((shift-1)/epsilon+(1-te)*shift)/delta;
    const omega=Math.PI/tp, s=Math.sin(omega*te);
    const alpha=Math.log(-Math.PI*s*integral/(2*tp))/(tp/2-te);
    const e0=-1/(s*Math.exp(alpha*te));
    return t=>t>te ? (shift-Math.exp(-epsilon*(t-te)))/delta :
      e0*Math.exp(alpha*t)*Math.sin(omega*t);
  }
  function proxy(lip,tip=0){
    const geometry=typeof module==='undefined'?MotionBridge:require('../scope/bridge');
    return geometry.moving(lip,tip).areas;
  }
  // Pink Trombone's nose: 28 sections, widest in the middle. Its diameters are read as centimeters.
  // `VELUM` is the section of the mouth tube where the nose joins.
  const VELUM=17;
  const nose=Array.from({length:28},(_,i)=>{
    const x=i/14,d=Math.min(1.9,x<1?.4+1.6*x:.5+1.5*(2-x));
    return 25*Math.PI*d*d;
  });
  // White noise from a fixed seed, through a band-pass filter centered on `center` Hz (Q 0.5,
  // as in Pink Trombone). The same call always gives the same samples.
  function noise(center,seed){
    let s=seed>>>0,x1=0,x2=0,y1=0,y2=0;
    const w=2*Math.PI*center/rate,alpha=Math.sin(w),a0=1+alpha,c=-2*Math.cos(w)/a0,d=(1-alpha)/a0,b=alpha/a0;
    return ()=>{
      s=s+0x6D2B79F5|0;
      let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;
      const x=((t^t>>>14)>>>0)/2147483648-1,y=b*(x-x2)-c*y1-d*y2;
      x2=x1;x1=x;y2=y1;y1=y;return y;
    };
  }
  // Control frames every millisecond. Interpolate areas at each half sample.
  function synth(frames,hz,impulse,flow){
    if(!Number.isFinite(hz)||hz<70||hz>350||frames.length<2||frames.length>3001)
      throw RangeError('Invalid source or duration');
    const n=frames[0].length;
    if(n<36||n>52)throw RangeError("Invalid tract length");
    for(const a of frames)if(a.length!==n||!Array.from(a).every(v=>Number.isFinite(v)&&v>0&&v<=2000))
      throw RangeError('Expected consistent finite positive areas in square mm');
    // Optional levels per frame: voicing, breath at the glottis, and hiss just past section `at`.
    if(flow)for(const k of ['voice','breath','hiss','at'])
      if(flow[k]?.length!==frames.length||!Array.from(flow[k]).every(v=>Number.isFinite(v)&&v>=0))throw RangeError('Invalid '+k);
    // Optional area of the opening into the nose, in square mm. A run that never opens it is unchanged.
    const port=flow?.port;
    if(port&&(port.length!==frames.length||!Array.from(port).every(v=>Number.isFinite(v)&&v>=0&&v<=400)))throw RangeError('Invalid port');
    const nasal=!!port&&Array.from(port).some(v=>v>0),m=nose.length;
    const noseR=new Float64Array(m),noseL=new Float64Array(m),nextNR=new Float64Array(m),nextNL=new Float64Array(m);
    const breath=flow&&noise(500,1),hiss=flow&&noise(1000,2);
    const pulse=source();
    const right=new Float64Array(n),left=new Float64Array(n);
    const nextR=new Float64Array(n),nextL=new Float64Array(n);
    const pcm=new Float32Array(Math.round((frames.length-1)*rate/1000));
    const mix=(k,j,u)=>flow[k][j]+u*(flow[k][j+1]-flow[k][j]);
    let prev=0,dc=0;
    for(let k=0;k<pcm.length;k++){
      let out=0;const puff=flow?breath():0,rush=flow?hiss():0;
      for(let sub=0;sub<2;sub++){
        const t=(k+.5*sub)/rate, ms=t*1000;
        const j=Math.min(frames.length-2,Math.floor(ms)), u=Math.min(1,ms-j);
        const a=frames[j], b=frames[j+1];
        let area=a[0]+u*(b[0]-a[0]);
        nextR[0]=.75*left[0]+(impulse ? +(k===0&&sub===0) : .14*pulse((t*hz)%1)*(flow?mix('voice',j,u):1)+(flow?puff*mix('breath',j,u):0));
        nextL[n-1]=-.85*right[n-1];
        for(let i=1;i<n;i++){
          const next=a[i]+u*(b[i]-a[i]);
          const scatter=(area-next)/(area+next)*(right[i-1]+left[i]);
          nextR[i]=right[i-1]-scatter;
          nextL[i-1]=left[i]+scatter;
          area=next;
        }
        if(flow){
          const i=Math.min(n-1,flow.at[j]+1),x=rush*mix('hiss',j,u)/2;
          nextR[i]+=x;nextL[i]+=x;
        }
        if(nasal){
          // Three tubes meet at the velum: throat, mouth and nose. The nose starts at the port's area.
          const o=port[j]+u*(port[j+1]-port[j]),i=VELUM;
          const A=a[i-1]+u*(b[i-1]-a[i-1]),B=a[i]+u*(b[i]-a[i]),sum=A+B+o;
          const p=2*(A*right[i-1]+B*left[i]+o*noseL[0])/sum;
          nextL[i-1]=p-right[i-1];nextR[i]=p-left[i];nextNR[0]=p-noseL[0];
          let from=o;
          for(let q=1;q<m;q++){
            const to=nose[q],scatter=(from-to)/(from+to)*(noseR[q-1]+noseL[q]);
            nextNR[q]=noseR[q-1]-scatter;nextNL[q-1]=noseL[q]+scatter;from=to;
          }
          nextNL[m-1]=-.85*noseR[m-1];
          for(let q=0;q<m;q++){noseR[q]=nextNR[q]*.999;noseL[q]=nextNL[q]*.999}
        }
        for(let i=0;i<n;i++){
          right[i]=nextR[i]*.999;
          left[i]=nextL[i]*.999;
        }
        out+=.5*(nasal?right[n-1]+noseR[m-1]:right[n-1]);
      }
      if(impulse){pcm[k]=out;continue}
      // DC blocker, fixed gain and short click-free edges. No per-run normalization.
      dc=.995*dc+out-prev;
      prev=out;
      const edge=Math.min(1,k/441,(pcm.length-1-k)/441);
      pcm[k]=.8*Math.tanh(3*dc)*Math.sin(edge*Math.PI/2)**2;
      if(!Number.isFinite(pcm[k]))throw Error('Nonfinite acoustic output');
    }
    return pcm;
  }
  function render(frames,hz=135,flow){return synth(frames,hz,false,flow)}
  // Excite the same waveguide with a single impulse, bypassing source and limiter.
  function resonances(areas,port=0){
    const none=Array(41).fill(0);
    const h=synth(Array(41).fill(areas),135,true,port?{voice:none,breath:none,hiss:none,at:none,port:none.map(()=>port)}:undefined);
    function power(f){
      const w=2*Math.PI*f/rate, c=2*Math.cos(w);
      let x=0,y=0;
      for(const a of h){const z=a+c*x-y;y=x;x=z}
      return x*x+y*y-c*x*y;
    }
    const peaks=[];
    let prev=power(0),p=power(10);
    for(let f=10;f<5000&&peaks.length<4;f+=10){
      const next=power(f+10);
      if(p>prev&&p>=next)peaks.push(f+5*(prev-next)/(prev-2*p+next));
      prev=p;p=next;
    }
    return peaks;
  }
  function wav(pcm){
    const bytes=new ArrayBuffer(44+2*pcm.length), view=new DataView(bytes);
    const str=(offset,s)=>[...s].forEach((c,i)=>view.setUint8(offset+i,c.charCodeAt(0)));
    const u32=(i,v)=>view.setUint32(i,v,true),u16=(i,v)=>view.setUint16(i,v,true);
    str(0,'RIFF');u32(4,bytes.byteLength-8);str(8,'WAVEfmt ');u32(16,16);
    u16(20,1);u16(22,1);u32(24,rate);u32(28,2*rate);u16(32,2);u16(34,16);
    str(36,'data');u32(40,bytes.byteLength-44);
    pcm.forEach((v,i)=>view.setInt16(44+2*i,Math.round(v*32767),true));
    return bytes;
  }
  return {render,proxy,wav,rate,resonances,nose,VELUM};
})();
if(typeof module!=='undefined')module.exports=DanceAudio;

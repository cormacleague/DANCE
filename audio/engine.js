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
  // Pink Trombone's normalized LF source with tenseness 0.6. A smaller `rd` is a shorter pulse and a longer closed phase.
  function source(rd=1.2){
    const ra=-.01+.048*rd, rk=.224+.118*rd;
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
  // The nose, from MRI of four people (Dang, Honda & Suzuki, ATR report TR-H-0030): 11.6 cm long, with
  // the average volume of each third from Table I and the outline read by eye from Figure 6. Left and
  // right passages are added together. `VELUM` is the section of the mouth tube where the nose joins.
  const WALLS=250; // Hz. The walls pass low frequencies only: our choice.
  const VELUM=17,SOUND=35000,STEP=SOUND/(2*rate),LONG=11.6;
  const outline=[[0,1.05],[2,1.5],[3.3,3.9],[4.2,2.7],[7,2.6],[8.6,1.25],[9.2,1],[10.3,1.55],[11.6,1.4]];
  const nose=Array.from({length:Math.round(LONG/STEP)},(_,i)=>{
    const x=(i+.5)*STEP,k=Math.max(1,outline.findIndex(p=>p[0]>=x)),[a,b]=[outline[k-1],outline.at(k)];
    return 100*(a[1]+(b[1]-a[1])*Math.min(1,(x-a[0])/(b[0]-a[0])));
  });
  // Four sinuses as Helmholtz resonators (Dang & Honda, ATR report TR-H-0179, Table VII): distance from
  // the nostrils (cm), volume (cm3), neck length (cm), neck area (cm2) and bandwidth (Hz).
  const sinuses=[[6.5,11.3,.3,.185,188],[6.5,6.8,.3,.185,216],[5,33,.45,.145,108],[4,6.2,1,.11,124]].map(([x,volume,neck,area,width])=>{
    // Trapezoidal rule at each half sample. Flow is scaled by the impedance of air.
    const mass=neck/(100*area*SOUND),h=1/(4*rate),stiff=SOUND/(100*volume),drag=2*Math.PI*width*mass;
    return {at:Math.round((LONG-x)/STEP),mass,h,stiff,drag,d:1+h*drag/mass+h*h*stiff/mass};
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
  // Flat white noise from a fixed seed, for a jet of air that strikes the teeth.
  function flat(seed){
    let s=seed>>>0;
    return ()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296-.5};
  }
  // Creaky voice: the folds stay shut for more of each cycle. 0.4 opens them for 42% of it, against 74%. See docs/creak.md.
  // Breathy voice, below zero, is the other way: a longer and rounder pulse, with a stronger first harmonic.
  const MODAL=1.2,CREAKY=.4,BREATHY=1.8,SHAPES=16;
  // Cycles of the voice completed by each ms, when its frequency changes. Between two frames it changes in a straight line.
  const cycles=hz=>{const out=new Float64Array(hz.length);for(let i=1;i<hz.length;i++)out[i]=out[i-1]+(hz[i-1]+hz[i])/2000;return out};
  // Control frames every millisecond, for up to 6 s, the longest phrase in text/phrase.js. Interpolate areas at each half sample.
  // `hz` is one frequency, or one for each frame.
  function synth(frames,hz,impulse,flow){
    const moving=typeof hz!=='number',list=moving?Array.from(hz??[]):[hz],[low0,high0]=moving?[40,600]:[70,350];
    if(!list.length||list.some(f=>!Number.isFinite(f)||f<low0||f>high0)||moving&&list.length!==frames.length||frames.length<2||frames.length>6001)
      throw RangeError('Invalid source or duration');
    const turns=moving&&cycles(list);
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
    const flowIn=sinuses.map(()=>0),held=sinuses.map(()=>0),push=sinuses.map(()=>0),ready=sinuses.map(()=>0),on=!flow?.plain;
    const noseR=new Float64Array(m),noseL=new Float64Array(m),nextNR=new Float64Array(m),nextNL=new Float64Array(m);
    // Optional section of the teeth, or 0 in frames without a sibilant. A place between two sections is shared between them. The noise then forms there, as a pressure source, not just past the constriction.
    // Optional level of voicing heard through the walls of a closed mouth.
    // Optional creak from 0 to 1, or breathy voice down to -1. It shapes the pulses here. Their slow, uneven rate is in `hz` already (DanceFlow.pitch).
    if(flow?.creak&&!Array.from(flow.creak).every(v=>v>=-1&&v<=1))throw RangeError('Invalid creak');
    if(flow?.creak&&flow.creak.length!==frames.length)throw RangeError('Invalid creak');
    for(const k of ['teeth','walls'])if(flow?.[k]&&(flow[k].length!==frames.length||!Array.from(flow[k]).every(v=>Number.isFinite(v)&&v>=0)))throw RangeError('Invalid '+k);
    // Optional pops: a click's pocket of thin air filling when its front closure opens. Each is a short inward flow. Like the
    // voice source, it enters as the rate of change of flow.
    // {ms, at, level, width}, with its center time, section, size and length in ms. It is computed at each half sample.
    const pops=flow?.pops??[];
    for(const q of pops)if(![q.ms,q.at,q.level,q.width].every(Number.isFinite)||q.width<.05||q.width>10||!Number.isInteger(q.at)||q.at<1||q.at>=n||Math.abs(q.level)>5)throw RangeError('Invalid pop');
    const breath=flow&&noise(500,1),hiss=flow&&noise(1000,2),jets=flow?.teeth&&flat(2);let low=0,lower=0;const soft=1-Math.exp(-2*Math.PI*WALLS/(2*rate));
    const modal=source(),shapes=[modal],creak=flow?.creak&&Array.from(flow.creak).some(v=>v)&&flow.creak;let pulse=modal,turn=-1;
    const right=new Float64Array(n),left=new Float64Array(n);
    const nextR=new Float64Array(n),nextL=new Float64Array(n);
    const pcm=new Float32Array(Math.round((frames.length-1)*rate/1000));
    const mix=(k,j,u)=>flow[k][j]+u*(flow[k][j+1]-flow[k][j]);
    let prev=0,dc=0;
    for(let k=0;k<pcm.length;k++){
      let out=0;const puff=flow?breath():0,rush=flow?hiss():0,strike=jets?jets():0;
      for(let sub=0;sub<2;sub++){
        const t=(k+.5*sub)/rate, ms=t*1000;
        const j=Math.min(frames.length-2,Math.floor(ms)), u=Math.min(1,ms-j);
        const phase=moving?turns[j]+(list[j]*u+(list[j+1]-list[j])*u*u/2)/1000:t*hz;
        // Each cycle keeps the shape it starts with.
        if(creak&&Math.floor(phase)!==turn){turn=Math.floor(phase);const s=Math.round(SHAPES*(creak[j]+u*(creak[j+1]-creak[j])));pulse=shapes[s]??=source(MODAL*((s<0?BREATHY:CREAKY)/MODAL)**(Math.abs(s)/SHAPES))}
        const a=frames[j], b=frames[j+1];
        let area=a[0]+u*(b[0]-a[0]);
        nextR[0]=.75*left[0]+(impulse ? +(k===0&&sub===0) : .14*pulse(phase%1)*(flow?mix('voice',j,u):1)+(flow?puff*mix('breath',j,u):0));
        nextL[n-1]=-.85*right[n-1];
        for(let i=1;i<n;i++){
          const next=a[i]+u*(b[i]-a[i]);
          const scatter=(area-next)/(area+next)*(right[i-1]+left[i]);
          nextR[i]=right[i-1]-scatter;
          nextL[i-1]=left[i]+scatter;
          area=next;
        }
        if(flow){
          const jet=flow.teeth?.[j]>0,x=(jet?strike:rush)*mix('hiss',j,u)/2;
          if(jet){const z=Math.min(n-1,Math.max(flow.at[j]+1,flow.teeth[j])),i=Math.floor(z),f=z-i;nextR[i]+=x*(1-f);nextL[i-1]-=x*(1-f);if(f){nextR[i+1]+=x*f;nextL[i]-=x*f}}
          else{const i=Math.min(n-1,flow.at[j]+1);nextR[i]+=x;nextL[i]+=x}
        }
        for(const q of pops){const d=(ms-q.ms)/q.width;if(Math.abs(d)<.5){const x=q.level*Math.sin(2*Math.PI*d)/2;nextR[q.at]+=x;nextL[q.at-1]+=x}}
        if(nasal){
          // Three tubes meet at the velum: throat, mouth and nose. The nose starts at the port's area.
          // The waves are of flow, so each tube takes its area times the shared pressure.
          const o=port[j]+u*(port[j+1]-port[j]),i=VELUM;
          const A=a[i-1]+u*(b[i-1]-a[i-1]),B=a[i]+u*(b[i]-a[i]),sum=A+B+o;
          const p=2*(right[i-1]+left[i]+noseL[0])/sum;
          nextL[i-1]=A*p-right[i-1];nextR[i]=B*p-left[i];nextNR[0]=o*p-noseL[0];
          let from=o;
          for(let q=1;q<m;q++){
            // Pressure at the joint, less the flow drawn by any sinus that opens there.
            const to=nose[q];let top=2*(noseR[q-1]+noseL[q]),bottom=from+to;
            for(let s=0;s<sinuses.length;s++)if(on&&sinuses[s].at===q){
              const z=sinuses[s];
              ready[s]=(flowIn[s]+z.h*push[s]-z.h/z.mass*z.stiff*(held[s]+z.h*flowIn[s]))/z.d;
              top-=ready[s];bottom+=z.h/z.mass/z.d;
            }
            const y=top/bottom;
            for(let s=0;s<sinuses.length;s++)if(on&&sinuses[s].at===q){
              const z=sinuses[s],f=ready[s]+z.h/z.mass/z.d*y;
              held[s]+=z.h*(flowIn[s]+f);flowIn[s]=f;push[s]=(y-z.drag*f-z.stiff*held[s])/z.mass;
            }
            nextNR[q]=to*y-noseL[q];nextNL[q-1]=from*y-noseR[q-1];from=to;
          }
          nextNL[m-1]=-.85*noseR[m-1];
          for(let q=0;q<m;q++){noseR[q]=nextNR[q]*.999;noseL[q]=nextNL[q]*.999}
        }
        for(let i=0;i<n;i++){
          right[i]=nextR[i]*.999;
          left[i]=nextL[i]*.999;
        }
        out+=.5*(nasal?right[n-1]+noseR[m-1]:right[n-1]);
        if(flow?.walls){
          low+=soft*(.14*pulse(phase%1)*mix('voice',j,u)-low);lower+=soft*(low-lower);
          out+=.5*lower*mix('walls',j,u);
        }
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
  function response(areas,port=0,plain=false,ms=40){
    const none=Array(ms+1).fill(0);
    return synth(none.map(()=>areas),135,true,port?{voice:none,breath:none,hiss:none,at:none,port:none.map(()=>port),plain}:undefined);
  }
  function resonances(areas,port=0,plain=false){
    const h=response(areas,port,plain);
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
  return {render,proxy,wav,rate,resonances,response,nose,sinuses,VELUM};
})();
if(typeof module!=='undefined')module.exports=DanceAudio;

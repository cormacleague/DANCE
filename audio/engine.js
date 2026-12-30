/*
Adapted from Pink Trombone 1.1 by Neil Thapen, Glottis and Tract
https://github.com/IMAGINARY/pink-trombone/blob/dd2e9447e1e101139aa37a949dd1e6f2ba0842b6/index.html
DANCE changes: deterministic excitation, oral-only propagation, area control,
fixed-rate offline synthesis, output filtering and WAV encoding.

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
  const rate=44100, sections=44;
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
  // GL-02 and GL-03 only. Effective diameters in mm, not measured anatomy.
  function proxy(lip,tip=0){
    return Array.from({length:sections},(_,i)=>{
      const rest=i<7?6:i<12?11:15;
      const front=Math.exp(-.5*((i-33)/2.3)**2);
      const mouth=Math.max(0,Math.min(1,(i-38)/3));
      const diameter=rest*(1-mouth)+(6-lip)*mouth-3.65*tip*front;
      return Math.PI/4*Math.max(.5,diameter)**2;
    });
  }
  // Control frames every millisecond. Interpolate areas at each half sample.
  function render(frames,hz=135){
    if(!Number.isFinite(hz)||hz<70||hz>350||frames.length<2||frames.length>3001)
      throw RangeError('Invalid source or duration');
    const n=frames[0].length;
    if(n<36||n>52)throw RangeError("Invalid tract length");
    for(const a of frames)if(a.length!==n||!Array.from(a).every(v=>Number.isFinite(v)&&v>0&&v<=2000))
      throw RangeError('Expected consistent finite positive areas in square mm');
    const pulse=source();
    const right=new Float64Array(n),left=new Float64Array(n);
    const nextR=new Float64Array(n),nextL=new Float64Array(n);
    const pcm=new Float32Array(Math.round((frames.length-1)*rate/1000));
    let prev=0,dc=0;
    for(let k=0;k<pcm.length;k++){
      let out=0;
      for(let sub=0;sub<2;sub++){
        const t=(k+.5*sub)/rate, ms=t*1000;
        const j=Math.min(frames.length-2,Math.floor(ms)), u=Math.min(1,ms-j);
        const a=frames[j], b=frames[j+1];
        let area=a[0]+u*(b[0]-a[0]);
        nextR[0]=.75*left[0]+.14*pulse((t*hz)%1);
        nextL[n-1]=-.85*right[n-1];
        for(let i=1;i<n;i++){
          const next=a[i]+u*(b[i]-a[i]);
          const scatter=(area-next)/(area+next)*(right[i-1]+left[i]);
          nextR[i]=right[i-1]-scatter;
          nextL[i-1]=left[i]+scatter;
          area=next;
        }
        for(let i=0;i<n;i++){
          right[i]=nextR[i]*.999;
          left[i]=nextL[i]*.999;
        }
        out+=.5*right[n-1];
      }
      // DC blocker, fixed gain and short click-free edges. No per-run normalization.
      dc=.995*dc+out-prev;
      prev=out;
      const edge=Math.min(1,k/441,(pcm.length-1-k)/441);
      pcm[k]=.8*Math.tanh(3*dc)*Math.sin(edge*Math.PI/2)**2;
      if(!Number.isFinite(pcm[k]))throw Error('Nonfinite acoustic output');
    }
    return pcm;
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
  return {render,proxy,wav,rate};
})();
if(typeof module!=='undefined')module.exports=DanceAudio;

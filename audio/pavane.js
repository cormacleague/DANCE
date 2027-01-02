'use strict';
// PAVANE: Pressure, Airflow, Voice And Noise Engine. PROTOTYPE. A voice in which air pressure, voicing, noise and resonance come from one calculation, from the lungs to the lips.
// Written for DANCE from published equations. No code from Pink Trombone or VocalTractLab. Sources and limits: docs/pavane.md.
// Units inside: cm, g, s, dyn/cm2. Input is that of audio/vtl.js: areas in square mm, one list per ms.
const PavaneModel=(()=>{
  const node=typeof module!=='undefined';
  const F=node?require('../engine/airflow.js'):DanceAirflow,D=node?require('./engine.js'):DanceAudio,B=F.BASE;
  const MODEL='PAVANE/0',RATE=44100,OVER=4,FS=RATE*OVER,DT=1/FS,PI=Math.PI;
  const CGS=980.665,RHO=B.density,C=35000,MU=1.86e-4,NU=MU/RHO,DX=35/88.2;
  // Two prototypes, not two people: measurements of men for the low voice and of women for the high one. `throat` and `mouth` stretch the tube, `windpipe` is a length in cm. Folds: length and
  // thickness in cm, widest swing in cm2, and how late the upper edge follows, in cycles.
  const SPEAKERS={
    low:{hz:135,throat:1,mouth:1,windpipe:19.5,long:1.6,thick:.3,swing:.115,lag:.13},
    high:{hz:216,throat:.84,mouth:.95,windpipe:16,long:1,thick:.225,swing:.06,lag:.0975}
  };
  // The midpoint between the two: every size is the geometric mean of the two. Its `hz` is that of the menu.
  SPEAKERS.middle={...Object.fromEntries(Object.keys(SPEAKERS.low).map(k=>[k,Math.sqrt(SPEAKERS.low[k]*SPEAKERS.high[k])])),hz:135};
  const SHUT=2e-4;   // Below this area (cm2) nothing flows. This is a real seal.
  const FLOOR=.005;  // A closed section keeps the volume of a gap of this area (cm2), so that its pressure stays finite.
  const SKIN={mass:1.5,drag:800,around:6}; // Walls, per cm2 (Titze et al. 2014), and cm around the tube: ours.
  const LOSS=4;    // Friction and heat, times those of a smooth dry pipe. Fitted to men in Hanna et al. (2016).
  const HEAT=1.48;   // Loss to heat, added to friction: 1 + (gamma-1)/sqrt(Pr).
  const POLES=[90,1100,12000],K=POLES.length; // Hz. See `branch`.
  const CREAK=.04;   // How far creak moves the folds together, in cm2: ours.
  const GROW=.008,STOP=.005,RE=1800,PIPE=2.5,END=.35; // Folds (s), Reynolds number where noise begins, area of the windpipe (cm2) and what the lungs absorb: ours.
  // Noise. The shares of teeth, wall and lip are those of Birkholz (2014). The levels are fitted by us.
  // The jet of a sibilant weakens on its way to the teeth, by e every `reach` cm, after Birkholz (2005), who has 1.23. Ours is fitted to the
  // level of ʃ against s. Above `dull` Hz noise falls faster, the highest corner that Birkholz (2005) found.
  // How fast a section may close and open, as the change of the fourth root of its area (cm2) per ms, and how long the jet takes to move on.
  // The limit follows an idea in VocalTractLab. The numbers are ours.
  const CLOSING=.044,OPENING=.088,LEAST=.1,HAND=.001;
  const TUNE=10,TIGHT=[.04,.08],MOST=.8,SPARE=[.05,.3]; // Tuning: every so many ms, fading out near closure (cm2), its largest change of log area, and the areas that it spares.
  // The nose is a pair of narrow slits, so air meets far more wall in it than in a round pipe of the same area. How many times more, from
  // the port to the nostrils: areas and perimeters of Dang and Honda, in Table 2.3 of Birkholz (2005).
  const FOLDED=[1.63,2.07,2.72,3.59,4.24,3.26,3.04,3.04,2.72,2.5,2.39,2.39,1.85,.76,1.41,1.74,1.3,1.74,.76].map((a,i)=>[6.67,7.33,8,8,8,9.33,14.67,22.67,24.67,25.33,24.67,26.67,18.67,6.67,12,12,9.33,8,6.67][i]/(2*Math.sqrt(Math.PI*a)));
  const folded=x=>{const q=x*(FOLDED.length-1),i=Math.min(FOLDED.length-2,Math.floor(q));return FOLDED[i]+(q-i)*(FOLDED[i+1]-FOLDED[i])};
  const NOISE={teeth:10,wall:5,lip:3,rush:10,level:2e-9,breath:3.5e-10,jet:2.5,reach:3.5,dull:6000};
  // Clicks. In speakers the pocket is smallest for [ǀ], then [ǂ], [ǁ] and [ǃ] (Miller et al. 2009), but DANCE draws nearly the reverse. So here
  // each pocket is narrowed to `size` (cm3). [ǀ] and [ǁ] open slowly and hiss (Miller & Shah 2009): for `hiss` ms the way in is a slit of
  // `slit` square mm, and the tongue sinks on by `grow` cm3, which draws the air through it. The order is measured, the numbers are ours.
  const CLICKS={'ǀ':{size:2,grow:2.5,slit:3.2,hiss:15},'ǂ':{size:2.2,grow:0,hiss:6},'ǁ':{size:3.5,grow:2.1,slit:3,hiss:18},'ǃ':{size:4.4,grow:.5,hiss:6}};
  const REACH=15,REST=25,EARLY=1; // How long the pocket takes to narrow and to widen again, and how long before the release it starts to grow (ms): ours.
  const SCALE=4.6e-7,LEAD=80,WALLS=.05,WALLHZ=250;
  const ease=(t,a,b)=>{const u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u)};
  // Friction in a tube grows with the square root of frequency. In time, that is a sum of simple branches, each of which can
  // only take energy. Least squares from 80 Hz to 10 kHz, with positive weights.
  const branch=(()=>{
    const w=POLES.map(f=>2*PI*f),r=w.map(Math.sqrt),fs=Array.from({length:40},(_,i)=>2*PI*80*125**(i/39));
    for(let pass=0;pass<4000;pass++){
      const up=w.map(()=>0),down=w.map(()=>0);
      for(const x of fs){const want=Math.sqrt(x/2),g=w.map(k=>x*x/(x*x+k*k)),got=g.reduce((s,v,i)=>s+v*r[i],0);g.forEach((v,i)=>{up[i]+=v/want;down[i]+=v*got/want/want})}
      r.forEach((_,i)=>r[i]*=up[i]/down[i]);
    }
    return {w,r};
  })();
  const keep=branch.w.map(w=>w*DT/(1+w*DT)),part=branch.r.map((r,k)=>r*(1-keep[k])),whole=part.reduce((a,b)=>a+b);
  const [k0,k1,k2]=keep,[r0,r1,r2]=part;
  const friction=(a,dx)=>LOSS*HEAT*dx*2*Math.sqrt(PI*a)*Math.sqrt(MU*RHO)/(a*a);
  // Low-pass before every fourth sample is kept.
  const TAPS=64,fir=(()=>{const h=Float64Array.from({length:TAPS},(_,i)=>{const x=i-(TAPS-1)/2,c=2*18500/FS;return Math.sin(PI*c*x)/(PI*x)*(.42-.5*Math.cos(2*PI*(i+.5)/TAPS)+.08*Math.cos(4*PI*(i+.5)/TAPS))}),s=h.reduce((a,b)=>a+b);return h.map(v=>v/s)})();
  // White noise from a fixed seed. Its density below 22 kHz is that of unit noise at 44.1 kHz.
  const random=seed=>{let s=seed>>>0;return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return (((t^t>>>14)>>>0)/4294967296-.5)*6.9282}};
  function place(walls,s){let i=walls.findIndex(w=>w>=s);if(i<0)i=walls.length-1;if(!i)return .5;return i-.5+Math.min(1,(s-walls[i-1])/(walls[i]-walls[i-1]))}
  function check({areas,walls,hz,...x}){
    const count=areas.length,n=areas[0]?.length;
    if(count<2||count>6001||!(n>=36&&n<=52)||walls.length!==n)throw RangeError('Invalid tract');
    for(const a of areas)if(a.length!==n||Array.from(a).some(v=>!(v>=0&&v<=2000)))throw RangeError('Invalid area');
    for(const k of ['glottis','port','squeeze','effort','wall','sides','teeth','creak'])if(x[k]&&(x[k].length!==count||!Array.from(x[k]).every(Number.isFinite)))throw RangeError('Invalid '+k);
    for(let t=0;t<count;t++){const f=typeof hz==='number'?hz:hz[t];if(!(f>=40&&f<=600))throw RangeError('Invalid source')}
  }
  // A constriction that slides along the tract jumps from one section to the next in a ms, and contact can come as fast. Taken at its word,
  // that slams the air and pops. So the area of each section changes at a limited speed, which is slower near closure.
  function soften(list){
    const was=Float64Array.from(list[0],v=>Math.max(LEAST,(v/100)**.25));
    return list.map((a,t)=>{
      if(!t)return a;
      const held=[];was.forEach((q,i)=>{if(q<=LEAST)held.push(i)});
      const to=Array.from(a,v=>Math.max(LEAST,(v/100)**.25)),now=to.map((q,i)=>Math.max(was[i]-CLOSING,Math.min(was[i]+OPENING,q)));
      // A closure that slides to the next section stays shut where it was until the new one is, or air would slip out between them.
      if(held.length&&to.some(q=>q<=LEAST)&&!now.some(q=>q<=LEAST))for(const i of held)now[i]=LEAST;
      was.set(now);return Float64Array.from(a,(v,i)=>now[i]===to[i]?v:100*now[i]**4);
    });
  }
  // The pocket of each click at its own size, and the slit that air rushes in through. See CLICKS.
  function pockets(list,holds,dx){
    const out=list.slice();
    for(const q of holds){
      const c=CLICKS[q.click];if(!c)continue;
      const end=q.to+c.hiss;
      for(let t=Math.max(0,q.from-REACH);t<Math.min(list.length,end+REST);t++){
        const a=out[t]=Float64Array.from(out[t]),how=ease(t,q.from-REACH,q.from)*(1-ease(t,end,end+REST));
        let all=0;for(let i=q.first;i<=q.last;i++)all+=a[i]/100*dx[i];
        const scale=Math.min(1,(c.size+c.grow*ease(t,q.to-EARLY,end))/all)**how;
        for(let i=q.first;i<=q.last;i++)a[i]*=scale;
        if(!c.slit||t<q.to)continue;
        const slit=c.slit*Math.min(1,(t-q.to+1)/3),open=ease(t,end,end+REST/2);
        for(let i=q.last;i<=q.last+2&&i<a.length;i++)if(a[i]>slit)a[i]=slit*(a[i]/slit)**open;
      }
    }
    return out;
  }
  // DANCE's shapes were fitted to a tube with stiff walls and a plain open end. Soft walls raise F1, and the air before the lips lowers
  // the rest. So each shape is nudged until its resonances are where they were meant to be, each section by as much as
  // the resonances depend on it (Story 2006). It fades out as the tract narrows.
  function tune(list,dx,glottis){
    const n=dx.length,count=list.length,w=new Float64Array(n),p=new Float64Array(n+1),q=new Float64Array(n+1);
    const thin=new Float64Array(n);
    // Pressure and flow along the tube at one frequency, closed at the glottis. The result is zero at a resonance.
    function along(a,f,real){
      const o=2*PI*f,m=o*SKIN.mass,soft=SKIN.around*m/(SKIN.drag**2+m*m),root=Math.sqrt(o/2);let x=1,y=0;p[0]=1;q[0]=0;
      for(let i=0;i<n;i++){const k=o*dx[i]/C,c=Math.cos(k),s=Math.sin(k),z=RHO*C/a[i];if(real)y-=x*soft*dx[i];const t=x*c-z*y*s;y=y*c+x*s/z;x=t;if(real)x-=thin[i]*root*y;p[i+1]=x;q[i+1]=y}
      return real?x-o*RHO*8/(3*PI*Math.sqrt(PI*a[n-1]))*y:x;
    }
    function modes(a,real){
      const out=[];
      for(let f=120,u=along(a,f,real);f<4200&&out.length<3;f+=60){
        const v=along(a,f+60,real);
        if(u*v<=0){let lo=f,hi=f+60,l=u,h=v;for(let k=0;k<6;k++){const m=Math.max(lo+.02*(hi-lo),Math.min(hi-.02*(hi-lo),lo+(hi-lo)*l/(l-h))),g=along(a,m,real);if(l*g<=0){hi=m;h=g}else{lo=m;l=g}}out.push(Math.abs(l)<Math.abs(h)?lo:hi)}
        u=v;
      }
      return out;
    }
    function nudge(shape,t){
      const a=Float64Array.from(shape,v=>v/100),sum=new Float64Array(n);let least=Infinity;for(let i=3;i<n;i++)if(a[i]<least)least=a[i];
      const how=ease(least,...TIGHT)*(glottis?1-ease(glottis[t],1.5*B.modal,3*B.modal):1);if(!how)return sum;
      const want=modes(a,false);if(want.length<3)return sum;
      const spare=a.map(v=>ease(v,...SPARE));
      for(let pass=0;pass<4;pass++){
        for(let i=0;i<n;i++)thin[i]=friction(a[i],dx[i]);
        const now=modes(a,true);if(now.length<3)break;
        const S=now.map(f=>{along(a,f,true);let all=0;const s=new Float64Array(n);
          for(let i=0;i<n;i++){const x=(p[i]+p[i+1])/2,y=(q[i]+q[i+1])/2,e=a[i]*dx[i]/(RHO*C*C)*x*x,k=RHO*dx[i]/a[i]*y*y;s[i]=k-e;all+=k+e}
          return s.map((v,i)=>v/all*spare[i])});
        // Three equations: how much of each pattern moves each resonance by what is missing.
        const m=S.map((s,j)=>[...S.map(t=>s.reduce((z,v,i)=>z+(spare[i]>1e-6?v*t[i]/spare[i]:0),0)),Math.log(want[j]/now[j])]);
        for(let j=0;j<3;j++){m[j][j]+=1e-5;for(let k=0;k<3;k++)if(k!==j){const r=m[k][j]/m[j][j];for(let c=j;c<4;c++)m[k][c]-=r*m[j][c]}}
        for(let i=0;i<n;i++){const d=S.reduce((z,s,j)=>z+s[i]*m[j][3]/m[j][j],0),to=Math.max(-MOST,Math.min(MOST,sum[i]+d));a[i]*=Math.exp(to-sum[i]);sum[i]=to}
      }
      return sum.map(v=>v*how);
    }
    const keys=[];let was,got;
    const last=Math.ceil((count-1)/TUNE);
    for(let k=0;k<=last;k++){const t=Math.min(count-1,k*TUNE),a=list[t];if(!was||glottis||a.some((v,i)=>v!==was[i]))got=nudge(a,t);was=a;keys.push(got)}
    return list.map((a,t)=>{const k=Math.min(last-1,Math.floor(t/TUNE)),u=(t-k*TUNE)/TUNE;return Float64Array.from(a,(v,i)=>v*Math.exp(keys[k][i]+u*(keys[k+1][i]-keys[k][i])))});
  }
  // Each step: flows between sections from the pressures, then pressures in the sections from the flows (a staggered grid).
  // Losses are solved for the new flow, so they can only slow it. `impulse` closes the glottis and clicks it once, for resonances.
  // `radiate` can leave out the air outside the lips, and `ideal` the friction and the give of the walls.
  function render(input,{speaker='low',noise=true,impulse=false,radiate=true,ideal=false,fit=!impulse,seed=11}={}){
    check(input);const who=SPEAKERS[speaker];if(!who)throw RangeError('Unknown speaker');
    const {walls,hz,glottis,port,squeeze,effort,wall,sides,teeth,creak,holds=[]}=input;
    const count=input.areas.length,n=walls.length,V=D.VELUM-1,m=D.nose.length,total=Math.round((count-1)*RATE/1000);
    const pcm=new Float32Array(total),trace={pressure:new Float32Array(count),pocket:new Float32Array(count),swing:new Float32Array(count),flow:new Float32Array(total),jet:new Int16Array(count),strength:new Float32Array(count)};
    const dx=Float64Array.from({length:n},(_,i)=>DX*(i<=V?who.throat:who.mouth)),store=dx.map(x=>x/(RHO*C*C));
    const areas=impulse?(fit?tune(input.areas,dx):input.areas):tune(soften(pockets(input.areas,holds,dx)),dx,glottis);
    const A=new Float64Array(n+1),P=new Float64Array(n),U=new Float64Array(n+1),fill=new Float64Array(n),flowIn=new Float64Array(n);
    const inert=new Float64Array(n+1),rub=new Float64Array(n+1),out=new Float64Array(n+1),into=new Float64Array(n+1),push=new Float64Array(n+2),lag=new Float64Array((n+1)*K);
    const skinU=new Float64Array(n),skinY=new Float64Array(n),spring=new Float64Array(n),locked=new Float64Array(n),heavy=dx.map(x=>SKIN.mass/(SKIN.around*x)*FS),damp=dx.map(x=>SKIN.drag/(SKIN.around*x));
    // Nose and sinuses, with the measurements of audio/engine.js, scaled back from units of rho*c per square mm.
    const N=D.nose.map(a=>a/100),nx=DX*who.mouth,nP=new Float64Array(m),nU=new Float64Array(m+1),nLag=new Float64Array((m+1)*K),between=i=>i===m?N[m-1]:2/(1/N[i-1]+1/N[i]);
    const nL=Float64Array.from({length:m+1},(_,i)=>i?RHO*nx/(i===m?2:1)/between(i)*FS:0),nR=Float64Array.from({length:m+1},(_,i)=>i?friction(between(i),nx)*folded(i/m):0);
    const cave=D.sinuses.map(s=>({at:s.at,L:s.mass*RHO*C*100*FS,S:s.stiff*RHO*C*100,R:s.drag*RHO*C*100})),cU=cave.map(()=>0),cY=cave.map(()=>0),cB=cave.map(()=>0),mouths=[...new Set(cave.map(q=>q.at))];for(const q of cave)q.D=q.L+q.R+q.S*DT;
    // Sound leaves through a piston in a wall: a resistance beside a mass (Flanagan 1972).
    const piston=a=>{const R=128*RHO*C/(9*PI*PI*a);return {R,q:DT*R*3*PI*Math.sqrt(PI*a)/(8*RHO)}};
    let mouth={R:0,q:0},mouthI=0,noseI=0;const nostril=piston(N[m-1]);
    const w=Math.round(who.windpipe/DX),wP=new Float64Array(w),wU=new Float64Array(w+1),wL=RHO*DX/PIPE*FS,wR=3*friction(PIPE,DX)*Math.sqrt(PI*1000),wC=DT*RHO*C*C/(DX*PIPE),wEnd=END*RHO*C/PIPE,wTurn=2*PI*200*DT,wSlow=new Float64Array(w+1);
    const fall=1-Math.exp(-2*PI*NOISE.dull*DT);
    const one=random(seed),two=random(seed+1);let hiss=0,soft=0,puff=0,strength=0,jet=-1,color=.1,where=1,wind=0,wind0=0;
    // The give of the walls is that of the whole space behind the first closure, as in AIR/1, shared by its sections.
    let rushing=false,behind=n,shutAt=0,phase=0,amp=0,above=0,below=0,before=0,skinLow=0;
    const gate=new Float64Array(n),back=new Float64Array(n),hand=1-Math.exp(-1/(RATE*HAND));let fresh=true;
    const line=new Float64Array(TAPS*2);let head=0;
    const start=impulse?0:-LEAD*RATE/1000|0,pitch=typeof hz==='number'?null:hz;
    let j=0,u=0;const at=(x,d)=>x?x[j]+u*(x[j+1]-x[j]):d;
    const smoothing=1-Math.exp(-2*PI*500/RATE),mean=1-Math.exp(-1/(RATE*.004));
    // One output sample is one call. As the body of a loop, this was so long that Chrome could get stuck in slow code, ten times slower.
    const step=s=>{
      // Shapes and settings change once per output sample, the air four times.
      const ms=s>0?1000*s/RATE:0;j=Math.min(count-2,Math.floor(ms));u=Math.min(1,ms-j);
      const a=areas[j],b=areas[j+1],f=pitch?at(pitch):hz;
      const lung=impulse?0:B.lung*CGS*at(effort,1)*(s<0?Math.min(1,2*(s-start)/-start):1),open=at(glottis,B.modal),stiff=(behind+=((shutAt||n)-behind)*mean)*CGS/at(wall,B.wall)*DT;
      for(let i=0;i<n;i++){const x=A[i]=(a[i]+u*(b[i]-a[i]))/100;fill[i]=DT/(store[i]*(x>FLOOR?x:FLOOR));spring[i]=stiff;locked[i]=ideal?1e6:1;flowIn[i]=0}
      A[n]=50;flowIn[1]=at(squeeze,0);
      // The pocket of a click is enlarged by the volume that would thin sealed air to the pressure the score asks for.
      // The pressure itself, and what rushes in, are up to the model.
      for(const q of holds){
        if(q.pressure>=0||ms<=q.from||ms>=q.to+60)continue;
        const v=(ms-q.from)/(q.to-q.from);
        for(let i=q.first;i<=q.last;i++){locked[i]=1e5;if(v<1)flowIn[i]+=q.pressure*CGS*store[i]*Math.max(FLOOR,A[i])*6*v*(1-v)/((q.to-q.from)/1000)}
      }
      rushing=false;
      for(const q of holds){
        const c=CLICKS[q.click];if(!c||ms<=q.to-EARLY||ms>=q.to+c.hiss)continue;
        rushing=true;if(!c.grow)continue;
        // The tongue sinks on, so air is drawn in, shared over the pocket by volume.
        const long=c.hiss+EARLY,v=(ms-q.to+EARLY)/long;let all=0;for(let i=q.first;i<=q.last;i++)all+=A[i]*dx[i];
        for(let i=q.first;i<=q.last;i++)flowIn[i]-=c.grow*6*v*(1-v)/(long/1000)*A[i]*dx[i]/all;
      }
      shutAt=0;for(let i=1;i<n;i++)if(A[i]<SHUT){shutAt=i;break}
      let fast=0,next=-1;
      for(let i=1;i<=n;i++){
        const x=A[i-1],y=A[i],lo=x<y?x:y;
        if(lo<SHUT){if(inert[i]){inert[i]=0;U[i]=0;lag.fill(0,i*K,i*K+K);if(i===n)mouthI=0}continue}
        const h=i===n?x:(dx[i-1]+dx[i])/(dx[i-1]/x+dx[i]/y),long=i===n?dx[n-1]/2:(dx[i-1]+dx[i])/2;
        // When the passage narrows, the same moving air has more inertia, so its flow falls in proportion (momentum is kept).
        // Without this, a closure cut off air that was still moving, which popped. Widening is left alone, so that it cannot add energy.
        const m=RHO*long/h*FS;if(inert[i]&&inert[i]<m){const f=inert[i]/m;U[i]*=f;for(let k=i*K;k<i*K+K;k++)lag[k]*=f}
        inert[i]=m;rub[i]=ideal?0:friction(h,long);
        if(i>3){const v=Math.abs(U[i])/lo;if(v>fast){fast=v;next=i}}
      }
      // Where the tract widens again, whichever way the air flows, a jet forms and loses its speed. What it could regain is
      // set by the widest section in the next 2 cm (Borda and Carnot). When another section becomes the narrowest, the loss moves there
      // within a ms or so. Moved at once, it pushed the air in between, which spiked.
      for(let i=0;i<n;i++){
        const x=A[i],ahead=(!i||x<=A[i-1])&&x<A[i+1]?1:0,astern=i&&x<A[i-1]&&x<=A[i+1]?1:0;out[i]=into[i]=0;
        gate[i]+=(ahead-gate[i])*(fresh?1:hand);back[i]+=(astern-back[i])*(fresh?1:hand);if(x<SHUT)continue;
        if(gate[i]>1e-4){let y=x;for(let k=i+1;k<=n&&k<=i+5;k++)if(A[k]>y)y=A[k];out[i]=gate[i]*RHO/2*(1/x-1/y)**2}
        if(back[i]>1e-4){let y=x;for(let k=i-1;k>=0&&k>=i-5;k--)if(A[k]>y)y=A[k];into[i]=back[i]*RHO/2*(1/x-1/y)**2}
      }
      fresh=false;
      if(inert[n]&&radiate)mouth=piston(A[n-1]);
      // The folds swing while the pressure across them is high enough and they are neither held apart nor pressed shut.
      above+=(P[0]-above)*mean;below+=(wP[w-1]-below)*mean;
      const drop=(below-above)/CGS,free=ease(open,.25*B.modal,.5*B.modal);
      const can=free*(1-ease(open,.8*B.limit,1.2*B.limit))*ease(drop,.75*B.threshold,1.25*B.threshold);
      amp+=(can-amp)*(1-Math.exp(-1/(RATE*(can>amp?GROW:STOP))));
      // In creaky voice they are pressed together, so they stay shut for more of each cycle. The slow rate is in `hz` already.
      const rest=free*open-(1-free)*.06-.3*B.modal*amp-CREAK*at(creak,0)*amp,size=who.swing*amp*Math.sqrt(Math.max(0,Math.min(1.5,drop/B.lung)));
      // Noise forms behind the fastest jet: at the teeth when they stand in its way, otherwise at the wall or lip just past it.
      if(noise&&next>0){
        const lo=Math.min(A[next-1],A[next]);wind=next===jet?wind+(fast-wind)*smoothing:fast;
        const wide=2*Math.sqrt(lo/PI),re=wind*wide/NU,edge=place(walls,teeth?teeth[j]:163),ahead=(edge-next)*DX,tight=at(sides,0),outward=U[next]>0;
        const lip=outward&&tight<=0&&ahead<.4,strikes=outward&&!lip&&(tight>0||ahead<=2);
        const sibilant=tight>0&&outward;
        const quiet=tight<0&&next>D.VELUM?Math.max(0,1+tight):1;
        const want=re>RE?NOISE.level*(1-(RE/re)**2)*quiet*(strikes?NOISE.teeth*(sibilant?NOISE.jet*Math.exp(-ahead/NOISE.reach):1):lip?NOISE.lip:rushing&&!outward?NOISE.rush:NOISE.wall)*wind**3*Math.sqrt(lo):0;
        const spot=Math.max(1,Math.min(n,strikes?Math.max(next,edge):next+(outward?1:-1)*(lip?.15:.25)/DX));
        where=next===jet?where+(spot-where)*.05:spot;jet=next;
        strength+=(want-strength)*(want>strength?.2:.05);
        color=1-Math.exp(-2*PI*(lip?6000:Math.max(300,Math.min(12000,.15*wind/wide)))*DT);
      }else strength*=.95;
      const spot=Math.min(n,Math.floor(where)),share=spot<n?where-spot:0;
      let sum=0,Ug=0;
      for(let o=0;o<OVER;o++){
        // From the lungs up the windpipe.
        if(!impulse){
          // What the lungs absorb and the friction act on sound, not on steady breath, so each has a slow flow beside it.
          wU[0]=(wL*wU[0]+lung-wP[0]+wEnd*wSlow[0])/(wL+wEnd);wSlow[0]+=wTurn*(wU[0]-wSlow[0]);
          for(let i=1;i<w;i++){wU[i]=(wL*wU[i]+wP[i-1]-wP[i]+wR*wSlow[i])/(wL+wR);wSlow[i]+=wTurn*(wU[i]-wSlow[i])}
        }
        // Between the folds, the narrower of two edges decides, and the upper edge is late (Titze 1984).
        phase+=f*DT;const angle=2*PI*phase,e=Math.min(Math.sin(angle),Math.sin(angle-2*PI*who.lag));
        const raw=rest+size*e,Ag=.5*(raw+Math.sqrt(raw*raw+1.6e-5))-.0008;
        let blow=0;
        if(impulse)U[0]=s===0&&o===0?1:0;
        else if(Ag<SHUT)U[0]=0;
        else{
          const L=RHO*(who.thick/Ag+dx[0]/2/Math.max(A[0],FLOOR)+DX/2/PIPE)*FS,r=L+12*MU*who.thick*who.long**2/Ag**3,x=L*U[0]+wP[w-1]-P[0];
          U[0]=2*x/(r+Math.sqrt(r*r+2*RHO/Ag**2*Math.abs(x)));
          if(noise){const v=Math.abs(U[0])/Ag;wind0+=(v-wind0)*.0177;const re=2*wind0*Math.sqrt(Ag/PI)/NU;if(re>RE)blow=NOISE.breath*NOISE.teeth*(1-(RE/re)**2)*wind0**3*Math.sqrt(Ag)}
        }
        wU[w]=U[0];if(!impulse)for(let i=0;i<w;i++)wP[i]+=wC*(wU[i]-wU[i+1]);
        if(noise){
          puff+=.192*(one()-puff);push[4]+=blow*puff;
          if(strength>1e-3){hiss+=color*(two()-hiss);soft+=fall*(hiss-soft);const x=strength*soft;push[spot]+=x*(1-share);push[spot+1]+=x*share}
        }
        for(let i=1;i<=n;i++){
          const L=inert[i];if(L===0)continue;
          const g=i*K,q=rub[i];let r=L+q*whole,x=L*U[i]+P[i-1]+push[i]+q*(r0*lag[g]+r1*lag[g+1]+r2*lag[g+2]);
          if(i<n)x-=P[i];else{const z=mouth.R/(1+mouth.q);r+=z;x+=z*mouthI}
          const k=x>0?out[i-1]:into[i],y=k?2*x/(r+Math.sqrt(r*r+4*k*Math.abs(x))):x/r;
          U[i]=y;lag[g]+=k0*(y-lag[g]);lag[g+1]+=k1*(y-lag[g+1]);lag[g+2]+=k2*(y-lag[g+2]);
        }
        mouthI=(mouthI+mouth.q*U[n])/(1+mouth.q);
        push[4]=0;push[spot]=0;push[spot+1]=0;
        if(port){
          const po=at(port,0)/100;
          if(po<SHUT||A[V]<SHUT)nU[0]=0;
          else{const L=RHO*(.3/po+dx[V]/2/A[V]+nx/2/N[0])*FS,x=L*nU[0]+P[V]-nP[0];nU[0]=2*x/(L+Math.sqrt(L*L+2*RHO*Math.max(0,1/po-1/N[0])**2*Math.abs(x)))}
          for(let i=1;i<=m;i++){
            const L=nL[i],g=i*K,q=nR[i];let r=L+q*whole,x=L*nU[i]+nP[i-1]+q*(r0*nLag[g]+r1*nLag[g+1]+r2*nLag[g+2]);
            if(i<m)x-=nP[i];else{const z=nostril.R/(1+nostril.q);r+=z;x+=z*noseI}
            const y=nU[i]=x/r;nLag[g]+=k0*(y-nLag[g]);nLag[g+1]+=k1*(y-nLag[g+1]);nLag[g+2]+=k2*(y-nLag[g+2]);
          }
          noseI=(noseI+nostril.q*nU[m])/(1+nostril.q);
          for(let i=0;i<m;i++)nP[i]+=DT*RHO*C*C/(nx*N[i])*(nU[i]-nU[i+1]);
          // Sinuses take flow from the pressure that they themselves lower, so both are solved together. Two can share a section.
          for(const at of mouths){
            const k=DT*RHO*C*C/(nx*N[at]);let sum=0,give=0;
            for(let c=0;c<cave.length;c++){const q=cave[c];if(q.at!==at)continue;cB[c]=q.L*cU[c]-q.S*cY[c];sum+=cB[c]/q.D;give+=1/q.D}
            const p=nP[at]=(nP[at]-k*sum)/(1+k*give);
            for(let c=0;c<cave.length;c++){const q=cave[c];if(q.at!==at)continue;cU[c]=(cB[c]+p)/q.D;cY[c]+=DT*cU[c]}
          }
        }
        let skin=0;
        for(let i=0;i<n;i++){
          const g=1/(heavy[i]+damp[i]*locked[i]+spring[i]),old=heavy[i]*skinU[i]-spring[i]*FS*skinY[i];
          let net=U[i]-U[i+1]+flowIn[i]-g*old;if(i===V)net-=nU[0];
          const p=P[i]=(P[i]+fill[i]*net)/(1+fill[i]*g),y=skinU[i]=g*(old+p);skinY[i]+=DT*y;skin+=y;
        }
        // Far away, sound is the rate of change of the flow that leaves the head. A little passes through the walls.
        skinLow+=2*PI*WALLHZ*DT*(skin-skinLow);
        const all=U[n]+nU[m]+WALLS*skinLow;line[head]=line[head+TAPS]=(all-before)*FS;before=all;head=(head+1)%TAPS;Ug+=U[0]/OVER;
      }
      if(s<0)return;
      for(let k=0;k<TAPS;k++)sum+=fir[k]*line[head+k];
      if(!(Math.abs(sum)<1e12))throw Error('Nonfinite acoustic output');
      pcm[s]=sum;trace.flow[s]=Ug;
      trace.pressure[j]=above/CGS;trace.swing[j]=amp;trace.jet[j]=jet;trace.strength[j]=strength;
      for(const q of holds)if(ms>=q.from&&ms<=q.to)trace.pocket[j]=P[(q.first+q.last)>>1]/CGS;
    };
    for(let s=start;s<total;s++)step(s);
    render.trace=trace;
    if(impulse)return pcm;
    const last=total-1;
    for(let k=0;k<=last;k++)pcm[k]=.8*Math.tanh(SCALE*pcm[k])*Math.sin(Math.min(1,k/441,(last-k)/441)*PI/2)**2;
    return pcm;
  }
  // What the engine needs from a run (gl04/voice.js). Ejectives keep their change of volume, and only clicks have a pocket.
  function moving(run,hz,T){const x=T.moving(run,hz),{squeeze}=run.air.drive;return {...x,...(squeeze&&{squeeze}),holds:x.holds.filter(q=>q.pressure<0)}}
  return {MODEL,SPEAKERS,LOSS,NOISE,render,moving};
})();
if(typeof module!=='undefined')module.exports=PavaneModel;

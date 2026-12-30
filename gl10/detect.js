'use strict';
// ERR/1. Finds added and missing gestures in repeated words. Works on simulated or
// recorded movement. Definitions, sources and choices are in docs/errors.md.
const SpeechErrors=(()=>{
  const MODEL='ERR/1', LIMIT={control:.75,split:.5};
  const fail=msg=>{throw new RangeError(msg)};
  const mean=x=>x.reduce((a,b)=>a+b,0)/x.length;
  const sd=x=>{const m=mean(x);return Math.sqrt(x.reduce((s,v)=>s+(v-m)**2,0)/(x.length-1))};
  // trial: {start, dt, channels:{TT:[mm], TD:[mm]}, tokens:[{target:'TT'|'TD', from, to, begin}]}, times in ms.
  // Peaks are taken between from and to. A rise may start earlier, back to begin, which is optional.
  function check(trial){
    const {start,dt,channels,tokens}=trial??{};
    if(!Number.isFinite(start)||!(dt>0))fail('Invalid time axis');
    const names=Object.keys(channels??{});
    if(names.length!==2)fail('A trial needs two channels, one per consonant');
    const n=channels[names[0]].length;
    for(const k of names)if(channels[k].length!==n||!channels[k].every(Number.isFinite))fail('Channel '+k+' has missing samples or a different length');
    if(!Array.isArray(tokens)||!tokens.length)fail('No tokens');
    for(const w of tokens){
      if(!names.includes(w.target))fail('Unknown target '+w.target);
      const a=Math.ceil((w.from-start)/dt-1e-9),b=Math.floor((w.to-start)/dt+1e-9);
      if(!(a>=0&&b<n&&b-a>=4))fail('A token window is too short or outside the recording');
    }
    return names;
  }
  const other=(names,k)=>names.find(x=>x!==k);
  // Highest interior peak, or null. A maximum on the window edge is not a peak.
  function peak(x,a,b){
    let best=null;
    for(let i=a+1;i<b;i++){
      if(!(x[i]>x[i-1]&&x[i]>=x[i+1]))continue;
      let j=i;while(j<b&&x[j+1]===x[i])j++;        // Flat tops count once they fall.
      if(j<b&&x[j+1]<x[i]&&(best===null||x[i]>x[best]))best=i;
    }
    return best;
  }
  // One row per token: height of the wanted and the other articulator, and the smoothed pair for the split rule.
  function heights(trial,smooth=45){
    const names=check(trial),{start,dt,channels}=trial,half=Math.floor(smooth/dt/2+1e-9);
    return trial.tokens.map((w,index)=>{
      const o=other(names,w.target),x=channels[w.target],y=channels[o];
      const a=Math.ceil((w.from-start)/dt-1e-9),b=Math.floor((w.to-start)/dt+1e-9);
      let i=peak(x,a,b),j=peak(y,a,b);
      const found={target:i!==null,other:j!==null};
      // Without a peak, read the value at the other articulator's peak. With neither, use the middle.
      if(i===null)i=j??(a+b)>>1;
      if(j===null)j=i;
      const around=(z,c)=>mean(z.slice(Math.max(0,c-half),c+half+1));
      return {index,target:w.target,other:o,found,targetTime:start+i*dt,otherTime:start+j*dt,
        targetHeight:x[i],otherHeight:y[j],targetMean:around(x,i),otherMean:around(y,i)};
    });
  }
  // Means and SDs from control trials (top top, cop cop) spoken at the same rate.
  function norms(trials){
    const rows=trials.flatMap(t=>heights(t)),result={};
    for(const target of new Set(rows.map(r=>r.target))){
      const r=rows.filter(r=>r.target===target);
      if(r.length<3)fail('Too few control tokens for '+target);
      result[target]={n:r.length,target:{mean:mean(r.map(r=>r.targetHeight)),sd:sd(r.map(r=>r.targetHeight))},
        other:{mean:mean(r.map(r=>r.otherHeight)),sd:sd(r.map(r=>r.otherHeight))}};
    }
    return result;
  }
  const name=(i,r)=>i&&r?'substitution':i?'intrusion':r?'reduction':'none';
  function summary(rows,limit){
    const count=k=>rows.filter(r=>r.error===k).length,n=rows.length;
    const result={tokens:n,intrusion:count('intrusion'),reduction:count('reduction'),substitution:count('substitution')};
    result.rate=(n-count('none'))/n;result.excluded=result.rate>=limit;
    return result;
  }
  // Goldstein et al. (2007): more than k SD from the control mean. One-sided here, toward the other consonant.
  // Full when within k SD of what the other consonant's controls show, otherwise partial.
  function byControl(trial,norm,k=2){
    const rows=heights(trial).map(r=>{
      const own=norm[r.target],alt=norm[r.other];
      if(!own||!alt)fail('Controls are needed for both consonants');
      const added=r.otherHeight>own.other.mean+k*own.other.sd, less=r.targetHeight<own.target.mean-k*own.target.sd;
      return {...r,error:name(added,less),
        intrusion:!added?null:r.otherHeight>=alt.target.mean-k*alt.target.sd?'full':'partial',
        reduction:!less?null:r.targetHeight<=alt.other.mean+k*alt.other.sd?'full':'partial'};
    });
    return {rule:'control',rows,summary:summary(rows,LIMIT.control)};
  }
  // Values between the quartiles, inclusive, by linear interpolation of the sorted sample.
  function middle(x){
    const s=[...x].sort((a,b)=>a-b),q=p=>{const h=p*(s.length-1),i=Math.floor(h);return s[i]+(h-i)*((s[i+1]??s[i])-s[i])};
    const lo=q(.25),hi=q(.75);
    return mean(s.filter(v=>v>=lo-1e-12&&v<=hi+1e-12));
  }
  // Mooshammer et al. (2018): within a trial, halfway between an articulator's wanted and unwanted heights.
  function bySplit(trial){
    const measured=heights(trial),threshold={};
    for(const k of Object.keys(trial.channels)){
      const wanted=measured.filter(r=>r.target===k).map(r=>r.targetMean),not=measured.filter(r=>r.other===k).map(r=>r.otherMean);
      if(!wanted.length||!not.length)fail('The split rule needs both consonants in the trial');
      threshold[k]=(middle(wanted)+middle(not))/2;
    }
    const rows=measured.map(r=>({...r,error:name(r.otherMean>threshold[r.other],r.targetMean<threshold[r.target])}));
    return {rule:'split',threshold,rows,summary:summary(rows,LIMIT.split)};
  }
  // Start, hold and release of a rise, after Pouplier & Goldstein (2010). The start and the hold use 20% of local speed.
  function landmarks(trial,key,from,to,fraction=.2,begin=from){
    const {start,dt}=trial,x=trial.channels[key],a=Math.ceil((from-start)/dt-1e-9),b=Math.floor((to-start)/dt+1e-9);
    const top=peak(x,a,b);
    if(top===null)return null;
    const v=i=>(x[i+1]-x[i-1])/(2*dt),lo=Math.max(Math.min(a,Math.ceil((begin-start)/dt-1e-9)),1),hi=Math.min(b,x.length-2);
    let left=top;while(left>lo&&x[left-1]<=x[left])left--;
    let right=top;while(right<hi&&x[right+1]<=x[right])right++;
    let up=left,down=right;
    for(let i=left;i<=top;i++)if(v(i)>v(up))up=i;
    for(let i=top;i<=right;i++)if(v(i)<v(down))down=i;
    if(!(v(up)>0&&v(down)<0))return null;
    const base=Math.max(0,v(left)),cross=(from,step,level,sign)=>{      // Interpolated crossing of a speed level.
      let i=from;
      while(i+step>=left&&i+step<=right&&sign*v(i+step)>level)i+=step;
      if(i+step<left||i+step>right)return null;
      const p=sign*v(i),q=sign*v(i+step);
      return start+dt*(i+step*(p-level)/(p-q));
    };
    const onset=cross(up,-1,base+fraction*(v(up)-base),1), hold=cross(up,1,fraction*v(up),1), release=cross(down,-1,-fraction*v(down),-1);
    if(onset===null||hold===null||release===null||release<hold)return null;
    return {onset,hold,peak:start+top*dt,release,plateau:release-hold,height:x[top],up:v(up),down:-v(down)};
  }
  // Other minus wanted, so a positive lag means the added gesture came later.
  // As in that paper, ignore a second gesture whose rise or fall is slower than 20% or 15% of the fastest
  // movement of the same sensor nearby. Here nearby means this word and its neighbours.
  function timing(trial,row,[rise,fall]=[.2,.15]){
    const {from,to,begin}=trial.tokens[row.index],a=landmarks(trial,row.target,from,to,.2,begin),b=landmarks(trial,row.other,from,to,.2,begin);
    if(!a||!b)return null;
    const {start,dt,tokens}=trial,x=trial.channels[row.other],near=tokens.slice(Math.max(0,row.index-1),row.index+2);
    const i=Math.max(1,Math.ceil((near[0].from-start)/dt)),j=Math.min(x.length-2,Math.floor((near.at(-1).to-start)/dt));
    let fastest=0;for(let k=i;k<=j;k++)fastest=Math.max(fastest,Math.abs(x[k+1]-x[k-1])/(2*dt));
    if(b.up<rise*fastest||b.down<fall*fastest)return null;
    return {onsetLag:b.onset-a.onset,peakLag:b.peak-a.peak,releaseLag:b.release-a.release,
      wantedPlateau:a.plateau,otherPlateau:b.plateau,wantedHeight:a.height,otherHeight:b.height};
  }
  return {MODEL,LIMIT,heights,norms,byControl,bySplit,middle,landmarks,timing};
})();
if(typeof module!=='undefined')module.exports=SpeechErrors;

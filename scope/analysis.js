'use strict';
// Work in sample indices. Interpolate only the two threshold crossings.
// A derivative within a window never borrows a sample from outside it.
const EMAAnalysis=(()=>{
  const schema='DANCE-EMA/1';
  function channels(d){
    const keys=Object.keys(d.frames[0].points),result={};
    if(keys.includes('UL')&&keys.includes('LL'))result.aperture='Lip marker distance';
    for(const k of keys){
      result[k+'_y']=k+' · vertical';
      result[k+'_x']=k+' · horizontal';
      if(k!=='JAW'&&keys.includes('JAW'))result[k+'_minus_JAW_y']=k+' − jaw · vertical';
    }
    return result;
  }
  function coordinate(f,key){
    if(key==='aperture')return f.tasks.lipDistance;
    const [sensor,axis]=key.split('_');
    const v=f.points[sensor][axis==='x'?0:1];
    return axis==='minus'?v-f.points.JAW[1]:v;
  }
  function measure(d,w,percent){
    const {start,end,key,direction}=w;
    if(![start,end].every(Number.isInteger)||start<0||end>=d.frames.length||end-start<2)
      throw RangeError('Each window needs at least three samples inside the recording.');
    if(!Object.hasOwn(channels(d),key)||!['rise','fall'].includes(direction))throw RangeError('Choose a channel and direction.');
    if(!Number.isInteger(percent)||percent<5||percent>80)throw RangeError('Choose a threshold from 5 to 80 percent.');
    const time=i=>d.start+(start+i)*d.dt;
    const pos=d.frames.slice(start,end+1).map(f=>coordinate(f,key));
    const n=pos.length;
    const vel=pos.map((_,i)=>{
      const a=Math.max(i-1,0),b=Math.min(i+1,n-1);
      return (pos[b]-pos[a])*1000/((b-a)*d.dt);
    });
    const sign=direction==='rise'?1:-1;
    const speeds=vel.map(v=>sign*v);
    const maximum=Math.max(...speeds);
    let peak=maximum>0?speeds.indexOf(maximum):null;
    let threshold=peak==null?null:maximum*percent/100;
    const warnings=[];
    let onset=null,offset=null;
    if(peak==null)warnings.push('no_directional_motion');
    else{
      let l=peak,h=peak;
      while(l>0&&speeds[l-1]>=threshold)l--;
      while(h<n-1&&speeds[h+1]>=threshold)h++;
      const cross=i=>time(i+(threshold-speeds[i])/(speeds[i+1]-speeds[i]));
      if(l>0)onset=cross(l-1);else warnings.push('left_clipped');
      if(h<n-1)offset=cross(h);else warnings.push('right_clipped');
      if(speeds.some((v,i)=>(i<l||i>h)&&v>=threshold))warnings.push('multiple_bouts');
      if(speeds.lastIndexOf(maximum)!==peak)warnings.push('tied_peak');
      // Speed may still be rising where the window stops, so the true peak is
      // unknown. Every landmark depends on it. Report none.
      if(speeds[0]===maximum||speeds[n-1]===maximum){
        warnings.push('peak_at_edge');
        peak=threshold=onset=offset=null;
      }
    }
    const mean=pos.reduce((a,b)=>a+b)/n;
    const sd=Math.sqrt(pos.reduce((ss,v)=>ss+(v-mean)**2,0)/(n-1));
    const summary={channel:key,direction,start_ms:time(0),end_ms:time(n-1),samples:n,
      mean_mm:mean,sd_mm:sd,net_mm:pos[n-1]-pos[0],range_mm:Math.max(...pos)-Math.min(...pos),
      peak_speed_mm_s:peak==null?null:maximum,peak_ms:peak==null?null:time(peak),
      threshold_percent:percent,threshold_mm_s:threshold,onset_ms:onset,offset_ms:offset,
      duration_ms:onset==null||offset==null?null:offset-onset,flags:warnings.join('|')||'ok'};
    return {summary,pos,vel,start,end};
  }
  function compare(d,windows,percent){
    const [a,b]=windows.map(w=>measure(d,w,percent));
    const A=a.summary,B=b.summary;
    const diff=k=>A[k]==null||B[k]==null?null:B[k]-A[k];
    return {a,b,mean:A.channel===B.channel?diff('mean_mm'):null,lag:diff('peak_ms'),onsetLag:diff('onset_ms'),
      source:d.example?'synthetic':'imported',origin:d.start,dt:d.dt,last:d.start+(d.frames.length-1)*d.dt};
  }
  function summaryCSV(r){
    const keys=Object.keys(r.a.summary);
    return [['schema','source','recording_start_ms','sample_step_ms','window',...keys,'B_minus_A_mean_mm','B_minus_A_peak_ms','B_minus_A_onset_ms'],
      ...[r.a,r.b].map(({summary:s},i)=>[schema,r.source,r.origin,r.dt,'AB'[i],...keys.map(k=>s[k]),r.mean,r.lag,r.onsetLag])
    ].map(row=>row.join(',')).join('\n')+'\n';
  }
  function traceCSV(r){
    const rows=['schema,source,window,channel,sample_index,time_ms,position_mm,velocity_mm_s'];
    for(const [i,w] of [r.a,r.b].entries()){
      w.pos.forEach((v,j)=>rows.push([schema,r.source,'AB'[i],w.summary.channel,w.start+j,r.origin+(w.start+j)*r.dt,v,w.vel[j]].join(',')));
    }
    return rows.join('\n')+'\n';
  }
  // Praat long format. Preserve the original time axis, including negative times.
  function textGrid(r){
    const domain=['xmin = '+r.origin/1000,'xmax = '+r.last/1000];
    const out=['File type = "ooTextFile"','Object class = "TextGrid"','',...domain,'tiers? <exists>','size = 4','item []:'];
    for(const [i,w] of [r.a,r.b].entries()){
      const s=w.summary,tag='AB'[i]+'_'+s.channel+'_'+s.direction;
      const tier=(offset,type,label)=>out.push('    item ['+(i*2+offset)+']:','        class = "'+type+'"',
        '        name = "'+label+'"',...domain.map(x=>'        '+x));
      tier(1,'IntervalTier',tag+'_window');
      const spans=[[r.origin,s.start_ms,''],[s.start_ms,s.end_ms,r.source],[s.end_ms,r.last,'']].filter(([a,b])=>b>a);
      out.push('        intervals: size = '+spans.length);
      spans.forEach(([a,b,label],j)=>out.push('        intervals ['+(j+1)+']:','            xmin = '+a/1000,
        '            xmax = '+b/1000,'            text = "'+label+'"'));
      tier(2,'TextTier',tag+'_'+s.threshold_percent+'pct');
      const marks=[['onset',s.onset_ms],['peak',s.peak_ms],['offset',s.offset_ms]].filter(([,t])=>t!=null);
      out.push('        points: size = '+marks.length);
      marks.forEach(([label,t],j)=>out.push('        points ['+(j+1)+']:','            number = '+t/1000,'            mark = "'+label+'"'));
    }
    return out.join('\n')+'\n';
  }
  function sensitivity(d,windows,current){
    return [...new Set([10,20,30,40,current])].sort((a,b)=>a-b).map(percent=>{
      const result=compare(d,windows,percent);
      const a=result.a.summary,b=result.b.summary;
      return {percent,a:a.onset_ms,b:b.onset_ms,lag:result.onsetLag,
        flag:a.flags!=='ok'||b.flags!=='ok',aFlags:a.flags,bFlags:b.flags};
    });
  }
  function sensitivityCSV(result,rows){
    const a=result.a.summary,b=result.b.summary;
    const base=[schema,result.source,result.dt,a.channel,a.direction,a.start_ms,a.end_ms,b.channel,b.direction,b.start_ms,b.end_ms];
    return ['schema,source,sample_step_ms,A_channel,A_direction,A_start_ms,A_end_ms,B_channel,B_direction,B_start_ms,B_end_ms,threshold_percent,A_onset_ms,B_onset_ms,B_minus_A_onset_ms,A_flags,B_flags',
      ...rows.map(r=>[...base,r.percent,r.a,r.b,r.lag,r.aFlags,r.bFlags].join(','))].join('\n')+'\n';
  }
  return {schema,channels,coordinate,measure,compare,summaryCSV,traceCSV,textGrid,sensitivity,sensitivityCSV};
})();
if(typeof module!=='undefined')module.exports=EMAAnalysis;

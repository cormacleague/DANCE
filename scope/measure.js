'use strict';
const MeasurePanel=(()=>{
  const $=id=>document.getElementById(id), M=EMAAnalysis;
  let sweep=[];
  let data,windows,result;
  const warnings={
    peak_at_edge:'The highest speed is at the edge of the window, so the true peak may lie outside. No landmarks are reported.',
    no_directional_motion:'No motion in this direction.',
    left_clipped:'Onset missing. Extend the window earlier.',
    right_clipped:'Offset missing. Extend the window later.',
    multiple_bouts:'Multiple bouts. Showing the one containing the largest peak.',
    tied_peak:'Equal peaks. Showing the first.'
  };
  const fmt=(v,u='',sign=false)=>v==null?'—':(sign&&v>0?'+':'')+v.toFixed(2)+(u?' '+u:'');
  const read=(title,value)=>'<div><small>'+title+'</small><b>'+value+'</b></div>';
  const time=i=>+(data.start+i*data.dt).toFixed(6);
  const id=(i,k)=>'measure'+i+k;
  const item=(i,k)=>$(id(i,k));
  const text=(x,y,s,anchor='start')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" fill="var(--mute,#415b59)" font-size="12">'+s+'</text>';
  function chart(i,w){
    const s=w.summary,sign=s.direction==='rise'?1:-1;
    const X=t=>12+416*(t-s.start_ms)/(s.end_ms-s.start_ms);
    const vel=w.vel.map(v=>v*sign);
    const lo=Math.min(0,...vel),hi=Math.max(0,...vel);
    const Y=v=>144-108*(v-lo)/(hi-lo||1);
    let svg='';
    if(s.onset_ms!=null&&s.offset_ms!=null)
      svg+='<rect x="'+X(s.onset_ms)+'" y="28" width="'+(X(s.offset_ms)-X(s.onset_ms))+'" height="116" rx="3" fill="var(--tone)" opacity=".09"/>';
    svg+='<path d="M12 '+Y(0)+'H428" stroke="#839a93"/>';
    if(s.threshold_mm_s!=null)
      svg+='<path d="M12 '+Y(s.threshold_mm_s)+'H428" stroke="var(--gold,#ad691f)" stroke-width="1.5" stroke-dasharray="5 4"/>';
    const points=[],step=Math.ceil(vel.length/900);
    for(let j=0;j<vel.length;j+=step){
      let a=j,b=j;
      for(let k=j+1;k<Math.min(j+step,vel.length);k++){
        if(vel[k]<vel[a])a=k;if(vel[k]>vel[b])b=k;
      }
      for(const k of a===b?[a]:[Math.min(a,b),Math.max(a,b)])points.push([12+416*k/(vel.length-1),Y(vel[k])]);
    }
    svg+='<polyline points="'+points.join(' ')+'" stroke="var(--tone)" stroke-width="2.3" fill="none"/>';
    for(const [label,t,v] of [['onset',s.onset_ms,s.threshold_mm_s],['peak',s.peak_ms,s.peak_speed_mm_s],['offset',s.offset_ms,s.threshold_mm_s]]){
      if(t==null)continue;
      svg+='<circle cx="'+X(t)+'" cy="'+Y(v)+'" r="4" fill="'+(label==='peak'?'var(--tone)':'var(--gold,#ad691f)')+'"><title>'+label+' '+fmt(t,'ms')+'</title>
<link rel="stylesheet" href="../theme.css"><script src="../theme.js"></script>
</circle>';
    }
    svg+=text(12,16,'Directional velocity (mm/s)')+text(428,16,'Peak '+fmt(s.peak_speed_mm_s),'end')+
      text(12,162,fmt(s.start_ms,'ms'))+text(428,162,fmt(s.end_ms,'ms'),'end');
    item(i,'chart').innerHTML=svg+'<path stroke="var(--ink,#233f43)" stroke-width="1.5" id="'+id(i,'cursor')+'"/>';
  }
  function cursor(index){
    if(!windows)return;
    windows.forEach(({start,end},i)=>{
      const x=12+416*(index-start)/(end-start);
      item(i,'cursor').setAttribute('d',index<start||index>end?'':'M'+x+' 23V145');
    });
  }
  function render(){
    result=M.compare(data,windows,+$('threshold').value);
    $('thresholdLabel').textContent=$('threshold').value+'% of peak';
    $('analysisStatus').textContent='';
    for(const [i,w] of [result.a,result.b].entries()){
      const s=w.summary;
      for(const k of ['start','end'])item(i,k).value=time(w[k]);
      for(const k of ['key','direction'])item(i,k).value=windows[i][k];
      item(i,'count').textContent=s.samples+' samples';
      chart(i,w);
      item(i,'stats').innerHTML=[
        ['Mean position',s.mean_mm,'mm'],['Sample SD',s.sd_mm,'mm'],['Net change',s.net_mm,'mm'],['Range',s.range_mm,'mm'],
        ['Onset',s.onset_ms,'ms'],['Peak time',s.peak_ms,'ms'],['Offset',s.offset_ms,'ms'],['Duration',s.duration_ms,'ms']
      ].map(([title,v,u])=>read(title,fmt(v,u))).join('');
      item(i,'flag').textContent=s.flags==='ok'?'':s.flags.split('|').map(k=>warnings[k]).join(' ');
      item(i,'peak').disabled=s.peak_ms==null;
    }
    $('delta').innerHTML=read('Mean B − A',result.mean==null?'Different channels':fmt(result.mean,'mm',true))+
      read('Onset B − A',fmt(result.onsetLag,'ms',true))+read('Peak B − A',fmt(result.lag,'ms',true));
    sweep=M.sensitivity(data,windows,+$('threshold').value);
    $('sweep').innerHTML=sweep.map(({percent,a,b,lag,flag})=>'<tr class="'+(percent===+$('threshold').value?'chosen':'')+'"><th scope="row">'+percent+'%</th><td>'+fmt(a)+'</td><td>'+fmt(b)+'</td><td>'+fmt(lag,'',true)+(flag?' *':'')+'</td></tr>').join('');
    cursor(Motion.sample());
  }
  function bound(i,k,index){
    const w=windows[i];
    if(!Number.isInteger(index)||index<0||index>=data.frames.length||(k==='start'?w.end-index:index-w.start)<2){
      item(i,k).value=time(w[k]);
      $('analysisStatus').textContent='Keep at least three samples in each window. Previous bounds retained.';
      return;
    }
    w[k]=index;render();
  }
  function init(d){
    data=d;
    const channels=M.channels(data),keys=Object.keys(channels),last=data.frames.length-1;
    const first=channels.aperture?'aperture':keys[0];
    windows=[{key:first,direction:first==='aperture'?'fall':'rise',start:0,end:Math.max(2,Math.floor(last/2))},
      {key:d.example?'TT_y':first,direction:d.example?'rise':first==='aperture'?'fall':'rise',start:d.example?Math.round(last*.3):Math.min(last-2,Math.ceil(last/2)),end:last}];
    $('threshold').value=20;
    $('windows').replaceChildren();
    for(const i of [0,1]){
      const node=document.createElement('article');
      const tag=k=>'id="'+id(i,k)+'"';
      node.innerHTML='<div class="row"><h3>Window '+'AB'[i]+'</h3><small '+tag('count')+'></small></div>'+
        '<div class="controls"><label>Measurement<select '+tag('key')+'></select></label><label>Direction<select '+tag('direction')+'><option value="rise">Increasing</option><option value="fall">Decreasing</option></select></label></div>'+
        '<div class="bounds">'+['start','end'].map(k=>'<div><label>'+(k==='start'?'Start':'End')+' (ms)<input type="number" step="any" '+tag(k)+'></label><button '+tag(k+'Here')+'>Use playhead</button></div>').join('')+'</div>'+
        '<svg class="plot" role="img" aria-label="Directional velocity and threshold for window '+'AB'[i]+'" '+tag('chart')+' viewBox="0 0 440 170"></svg>'+
        '<div class="readings" '+tag('stats')+'></div><p class="alert" '+tag('flag')+'></p><button '+tag('peak')+'>Jump to peak</button>';
      $('windows').append(node);
      for(const [key,name] of Object.entries(channels))item(i,'key').add(new Option(name,key));
      for(const k of ['start','end']){
        item(i,k).onchange=e=>bound(i,k,Math.round((e.target.valueAsNumber-data.start)/data.dt));
        item(i,k+'Here').onclick=()=>bound(i,k,Motion.sample());
      }
      for(const k of ['key','direction'])item(i,k).onchange=e=>{windows[i][k]=e.target.value;render()};
      item(i,'peak').onclick=()=>{
        const s=(i?result.b:result.a).summary;
        if(s.peak_ms!=null)Motion.jump((s.peak_ms-data.start)/data.dt,s.channel);
      };
      item(i,'chart').onclick=e=>{
        const box=item(i,'chart').getBoundingClientRect();
        const u=Math.min(1,Math.max(0,((e.clientX-box.left)*440/box.width-12)/416));
        const {start,end}=windows[i];
        Motion.jump(start+u*(end-start));
      };
    }
    render();
  }
  $('threshold').oninput=render;
  $('same').onclick=()=>{
    windows[1].key=windows[0].key;windows[1].direction=windows[0].direction;render();
  };
  $('both').onclick=()=>{for(const w of windows){w.start=0;w.end=data.frames.length-1}render()};
  $('restoreWindows').onclick=()=>init(data);
  for(const [id,fn,suffix] of [['summaryCSV',M.summaryCSV,'measures.csv'],['sweepCSV',()=>M.sensitivityCSV(result,sweep),'thresholds.csv'],['sampleCSV',M.traceCSV,'samples.csv'],['annotation',M.textGrid,'windows.TextGrid']]){
    $(id).onclick=()=>{
      const link=document.createElement('a');
      link.href=URL.createObjectURL(new Blob([fn(result)],{type:suffix.endsWith('csv')?'text/csv':'text/plain'}));
      link.download='dance-'+result.source+'-'+suffix;link.click();setTimeout(()=>URL.revokeObjectURL(link.href),3000);
    };
  }
  return {init,cursor};
})();

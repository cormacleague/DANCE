'use strict';
(()=>{
  const get=id=>document.getElementById(id);
  const example=['time_ms,UL_x,UL_y,LL_x,LL_y,JAW_x,JAW_y,TT_x,TT_y,TB_x,TB_y,TD_x,TD_y,TR_x,TR_y'];
  for(let t=0;t<=1200;t+=5){
    const bell=c=>Math.exp(-.5*((t-c)/95)**2);
    const a=bell(320),b=bell(720),j=1.8*a+1.3*b;
    example.push([t,92+a,88-2*a,92+2*a,78+4*a+j,80+.6*j,60+j,70-3*b,75+10*b+j,48-b,69+6*b,30-2*b,66+2*b,16,43-2*b].join(','));
  }
  function load(data){
    Motion.set({...data,onSample:MeasurePanel.cursor});
    MeasurePanel.init(data);
  }
  function demo(){
    load({...MotionData.readCSV(example.join('\n')),name:'Synthetic example',time:265,
      note:'Synthetic points sampled every 5 ms. No speaker data are included.',example:true});
    get('status').textContent='Example · 241 samples · 200 Hz';
  }
  get('file').onchange=async e=>{
    const f=e.target.files[0];if(!f)return;
    try{
      if(f.size>5000000)throw Error('Maximum file size is 5 MB.');
      const d=MotionData.readCSV(await f.text());
      load(d);
      get('status').textContent=f.name+' · '+d.frames.length+' samples · '+(1000/d.dt).toFixed(2)+' Hz';
    }catch(err){get('status').textContent=err.message+' Previous recording retained.'}
    finally{e.target.value=''}
  };
  get('sample').onclick=demo;
  get('download').onclick=()=>{
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([example.join('\n')],{type:'text/csv'}));
    a.download='dance-synthetic-ema.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
  };
  demo();
})();

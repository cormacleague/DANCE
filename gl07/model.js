'use strict';
// Paired descriptors from Wilson & Gick (2014), author manuscript, Tables 2–3.
// For each measure [English mean, SD, French mean, SD, reported p < .05].
const Setting=(()=>{
  const doi='10.1044/2013_JSLHR-S-12-0345', version='dance.setting/1';
  const people={
    16:[[72.40,.92,72.98,2.01,false],[35.48,2.26,34.55,2.44,false]],
    18:[[63.19,1.72,64.65,1.23,false],[27.12,2.17,32.53,4.37,true]],
    19:[[61,1.77,60.60,2.52,false],[29.51,.98,27.98,1.44,true]],
    20:[[63,1.85,66.43,1.71,true],[26.57,5.67,23.31,6.26,false]],
    21:[[68.92,1.73,67.55,2.24,true],[28.53,1.31,27.31,1.83,true]],
    22:[[55.50,2.42,55.86,1.75,false],[28.38,.77,24.45,2.14,true]],
    23:[[64.16,1.04,62.63,.99,true],[39.44,1.52,34.86,1.68,true]],
    24:[[65.86,1.44,65.23,1.44,false],[26.95,1.70,28.01,6.23,false]]
  };
  // Languages in which listeners took each speaker for a native, from the
  // authors' 2006 poster, which uses the same speaker numbers.
  const native={16:'Neither',18:'French only',19:'Both',20:'French only',21:'Both',22:'Both',23:'French only',24:'English only'};
  const defaults={speaker:21,reverse:false,model:'distributed',common:200,tip:100,lip:300,delay:60,pause:250};
  const bounds={common:[20,500],tip:[20,500],lip:[20,500],delay:[-200,200],pause:[0,800]};
  function check(p){
    if(!Number.isInteger(p?.speaker)||!Object.hasOwn(people,p.speaker)||typeof p.reverse!=='boolean'||
      !['step','shared','distributed'].includes(p.model))throw Error('Invalid speaker, direction or model');
    for(const [key,[a,b]] of Object.entries(bounds))
      if(!Number.isInteger(p[key])||p[key]<a||p[key]>b)throw Error('Invalid '+key);
    return Object.fromEntries(Object.keys(defaults).map(k=>[k,p[k]]));
  }
  // Movement progress following a step in an equilibrium, parameterized by half-time.
  function progress(t,h){
    if(t<0)return 0;
    if(h===0)return 1;
    const z=1.6783469900166605*t/h;
    return 1-(1+z)*Math.exp(-z);
  }
  function run(input){
    const p=check(input), measures=people[p.speaker];
    const start=measures.map(a=>a[p.reverse?0:2]), end=measures.map(a=>a[p.reverse?2:0]);
    const rows=[];
    for(let t=-250;t<=1600;t++){
      const row={time_ms:t};
      for(const model of ['step','shared','distributed']){
        for(const [i,k] of ['tip','lip'].entries()){
          const h=model==='step'?0:model==='shared'?p.common:p[k];
          const u=progress(t-(model==='distributed'&&i?p.delay:0),h);
          row[model+'_'+k+'_fraction']=u;
          row[model+'_'+k+'_mm']=start[i]+(end[i]-start[i])*u;
        }
      }
      rows.push(row);
    }
    return {schema:version,doi,p,start,end,rows};
  }
  function csv(r){
    const keys=Object.keys(r.rows[0]);
    const meta=[version,doi,r.p.speaker,r.p.reverse?'en-fr':'fr-en',r.p.model,r.p.common,r.p.tip,r.p.lip,r.p.delay,r.p.pause,...r.start,...r.end];
    return ['schema,doi,speaker,direction,selected,common_half_ms,tip_half_ms,lip_half_ms,lip_delay_ms,pause_ms,tip_start_mm,lip_start_mm,tip_end_mm,lip_end_mm,'+keys.join(','),
      ...r.rows.map(row=>[...meta,...keys.map(k=>row[k])].join(','))].join('\n');
  }
  return {doi,version,people,native,defaults,bounds,check,run,progress,csv};
})();
if(typeof module!=='undefined')module.exports=Setting;

// node engine/pie.cjs [figure.svg]
// Compare pie with three variants that share every movement parameter.
const fs=require('node:fs'), E=require('./dynamics.js'), P=require('./planner.js');
const CONTACT=10; // Assumed lip gap at rest, mm. Closure beyond this is virtual.
const read=name=>JSON.parse(fs.readFileSync(__dirname+'/examples/'+name+'.json','utf8'));
function variants(){
  const sequential=read('pie');
  sequential.couplings[0].lag_deg=-180;
  for(const o of sequential.oscillators)if('AI'.includes(o.id))o.start_lag_deg+=170;
  const still=read('pie');
  for(const o of still.oscillators)if('AI'.includes(o.id))o.gestures=[];
  return {pie:read('pie'),sequential,'no vowel':still,spy:read('spy')};
}
function measure(graph){
  const plan=P.plan(graph),out=E.run(plan.score),{rows}=out;
  const col=id=>out.score.tasks.findIndex(t=>t.id===id), LC=col('LC'),T=col('TBH'),G=col('GLW');
  const z=(i,k)=>rows[i].tasks[k].z;
  const shut=rows.findIndex((r,i)=>z(i,LC)>=CONTACT);
  let open=shut;while(z(open,LC)>=CONTACT)open++;
  const wide=rows.reduce((b,r,i)=>z(i,G)>z(b,G)?i:b,0);
  const m={contact:shut,release:open,jaw:rows[shut].q[2],spread:wide-open,width:z(open,G)};
  const low=rows.reduce((b,r,i)=>z(i,T)<z(b,T)?i:b,0);
  // Tongue lowering from rest to its extreme. Onset at 10% of peak speed.
  if(z(low,T)<-1){
    const speed=rows.slice(0,low+1).map(r=>-r.tasks[T].v), peak=Math.max(...speed);
    const part=i=>Math.min(1,z(Math.min(i,low),T)/z(low,T));
    Object.assign(m,{onset:speed.findIndex(v=>v>=.1*peak)-shut,before:part(shut),
      during:part(open)-part(shut),after:1-part(open)});
  }
  return {plan,out,m};
}
// Static figure. One color for movement, gray for the lip contact interval.
function figure({plan,out:{score,rows},m}){
  const W=760,L=165,R=20,end=500,X=t=>+(L+(W-L-R)*t/end).toFixed(1),ink='#191919',soft='#666666',out=[];
  const text=(x,y,s,extra='')=>out.push(`<text x="${x}" y="${y}" ${extra}>${s}</text>`);
  const lanes=[['Lips',['p_close','p_open'],['close','open']],['Glottis',['spread'],['open']],
    ['Tongue body height',['a_low','i_high'],['low /a/','high /ɪ/']],['Tongue body fronting',['a_back','i_front'],['back','front']]];
  const panels=[['Lip closure','LC',-1,14],['Tongue body height','TBH',-9,6],['Jaw height','JAW',-4,3],['Glottal width','GLW',-1,9]];
  const top=66,lane=26,first=top+lanes.length*lane+34,h=84,H=first+panels.length*h+34,bottom=first+panels.length*h-12;
  out.push(`<rect x="${X(m.contact)}" y="${top-6}" width="${(X(m.release)-X(m.contact)).toFixed(1)}" height="${bottom-top+6}" fill="#ececec"/>`);
  text(16,24,'Simulated “pie”: gestures planned by coupled oscillators','font-size="16" font-weight="600"');
  text(16,44,'Synthetic parameters. Gray marks lip contact, from '+m.contact+' to '+m.release+' ms.',`fill="${soft}"`);
  lanes.forEach(([name,ids,labels],i)=>{
    const y=top+i*lane;
    text(L-12,y+14,name,'text-anchor="end"');
    ids.forEach((id,j)=>{
      const g=score.gestures.find(g=>g.id===id),a=X(g.on)+1,b=X(g.off)-1;
      // Overlapping gestures of one task get half-height bars.
      const split=ids[0]!=='p_close'&&ids.length>1,hh=split?10:20,yy=y+(split?j*10:0);
      out.push(`<rect x="${a}" y="${yy}" width="${(b-a).toFixed(1)}" height="${hh-1}" rx="3" fill="#cfe2f9"/>`);
      text(a+6,yy+(split?8:14),labels[j],`font-size="${split?9:11}"`);
    });
  });
  panels.forEach(([name,id,lo,hi],i)=>{
    const y=first+i*h,Y=v=>+(y+(hi-v)/(hi-lo)*(h-18)).toFixed(1);
    const task=score.tasks.findIndex(t=>t.id===id),art=score.articulators.findIndex(a=>a.id===id);
    text(L-12,y+30,name,'text-anchor="end"');text(L-12,y+45,'mm',`text-anchor="end" fill="${soft}"`);
    const top_=id==='LC'?CONTACT:Math.ceil(hi*.6);
    for(const v of [...(lo<-3?[-Math.ceil(-lo*.6)]:[]),0,top_]){
      out.push(`<line x1="${L}" x2="${W-R}" y1="${Y(v)}" y2="${Y(v)}" stroke="#d9d9d9"/>`);
      text(L+3,Y(v)-3,v+(id==='LC'&&v?' contact':''),`font-size="10" fill="${soft}"`);
    }
    out.push(`<path d="M${rows.filter(r=>r.t<=end&&r.t%2===0).map(r=>X(r.t)+' '+Y(task<0?r.q[art]:r.tasks[task].z)).join('L')}" fill="none" stroke="#257de0" stroke-width="2"/>`);
  });
  for(let t=0;t<=end;t+=100)text(X(t),H-22,t,`text-anchor="middle" fill="${soft}"`);
  text(X(end/2),H-6,'Time (ms)',`text-anchor="middle" fill="${soft}"`);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" font-family="system-ui, sans-serif" font-size="12" fill="${ink}" role="img" aria-label="Gestures and simulated movement for pie">\n<rect width="${W}" height="${H}" fill="#ffffff"/>\n${out.join('\n')}\n</svg>\n`;
}
module.exports={variants,measure,CONTACT};
if(require.main===module){
  const f=(x,d=0)=>x===undefined?'':x.toFixed(d), pc=x=>x===undefined?'':Math.round(100*x)+'%';
  console.log('variant,contact_ms,release_ms,tongue_onset_minus_contact_ms,lowering_before,during_closure,after_release,jaw_at_contact_mm,glottal_peak_minus_release_ms,glottal_width_at_release_mm');
  for(const [name,g] of Object.entries(variants())){
    const {m}=measure(g);
    if(name==='pie'&&process.argv[2])fs.writeFileSync(process.argv[2],figure(measure(g)));
    console.log([name,m.contact,m.release,f(m.onset),pc(m.before),pc(m.during),pc(m.after),f(m.jaw,2),f(m.spread),f(m.width,1)].join(','));
  }
}

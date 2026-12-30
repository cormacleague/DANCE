// node engine/vot.cjs [figure.svg]
// Planned comparison in docs/airflow.md, sections 3 and 4. Ranges come from there.
const fs=require('node:fs'), E=require('./dynamics.js'), P=require('./planner.js'), A=require('./airflow.js');
const GAP=10, CONTACT={base:150,range:[100,150,300]};
const RANGES={lung:[5,8,12],wall:[.2,.68],peak:[.2,.3,.4],threshold:[3,4.8],
  limit:[A.orifice(8,40),A.BASE.limit,A.orifice(8,8)],width:[15,30,45]};
const read=name=>JSON.parse(fs.readFileSync(__dirname+'/examples/'+name+'.json','utf8'));
function movement(graph,omega){
  const score=P.plan(graph).score;
  score.model=E.CONTACT;score.contacts=[{id:'lips',task:'LC',at:GAP,omega}];
  const out=E.run(score,{sample:.25}),col=id=>out.score.tasks.findIndex(t=>t.id===id);
  const z=id=>out.rows.map(r=>r.tasks[col(id)].z);
  const m={t:out.rows.map(r=>r.t),closure:z('LC'),glottis:z('GLW'),gap:GAP};
  const shut=m.closure.findIndex(z=>z>=GAP),open=m.closure.findIndex((z,i)=>i>shut&&z<GAP);
  const top=m.glottis.reduce((b,w,i)=>w>m.glottis[b]?i:b,0);
  return {...m,shut,open,spread:m.t[top]-m.t[open],widest:m.glottis[top],push:out.rows.map(r=>r.push[0])};
}
// Move the glottal gesture until its peak falls at release. Movement only.
function retime(omega){
  const shift=lag=>{
    const g=read('pie'),link=g.couplings.find(c=>c.to==='H');
    link.lag_deg=lag;g.oscillators.find(o=>o.id==='H').start_lag_deg=lag;
    return g;
  };
  let lo=0,hi=60;
  for(let i=0;i<14;i++){const c=(lo+hi)/2;if(movement(shift(c),omega).spread>0)hi=c;else lo=c}
  return {graph:shift((lo+hi)/2),lag:(lo+hi)/2};
}
function cut(m){
  const a=Math.max(0,m.shut-200),b=Math.min(m.t.length,m.open+1200);
  return {t:m.t.slice(a,b),closure:m.closure.slice(a,b),glottis:m.glottis.slice(a,b),gap:GAP};
}
function runs(omega){
  const late=retime(omega);
  return {lag:late.lag,moves:{'pie as planned':movement(read('pie'),omega),'pie retimed':movement(late.graph,omega),spy:movement(read('spy'),omega)}};
}
const product=o=>Object.entries(o).reduce((all,[k,vs])=>all.flatMap(x=>vs.map(v=>({...x,[k]:v}))),[{}]);
function study(){
  const base=runs(CONTACT.base),names=Object.keys(base.moves),scale=(m,peak)=>(peak-A.BASE.modal)/m['pie as planned'].widest;
  const result={lag:base.lag,base:{},grid:[]};
  for(const n of names)result.base[n]={...A.voice(cut(base.moves[n]),scale(base.moves,A.BASE.peak)),move:base.moves[n]};
  for(const omega of CONTACT.range){
    const {moves}=omega===CONTACT.base?base:runs(omega);
    // Pressure does not depend on the two voicing constants, so reuse it.
    const {threshold,limit,...air}=RANGES,views=Object.fromEntries(names.map(n=>[n,cut(moves[n])]));
    for(const k of product(air)){
      const all=names.map(n=>[n,A.voice(views[n],scale(moves,k.peak),k)]);
      for(const v of product({threshold,limit}))
        result.grid.push({omega,...k,...v,vot:Object.fromEntries(all.map(([n,x])=>[n,A.onset({...x,t:views[n].t},{...k,...v})]))});
    }
  }
  return result;
}
// Two columns, one per word, aligned at release.
function figure(r){
  const W=760,H=446,top=94,h=104,L=[128,452],w=280,span=[-100,200],ink='#191919',soft='#666666',blue='#257de0',o=[];
  const text=(x,y,s,extra='')=>o.push('<text x="'+x+'" y="'+y+'" '+extra+'>'+s+'</text>');
  text(16,24,'Simulated voice onset in \u201cpie\u201d and \u201cspy\u201d','font-size="16" font-weight="600"');
  text(16,44,'Base constants, synthetic movement. Gray marks the interval from lip release to possible voicing.','fill="'+soft+'"');
  const panels=[['Lip opening','mm',10],['Glottal area','cm\u00b2',.32],['Mouth pressure','cm H\u2082O',9]];
  panels.forEach(([name,unit],i)=>{text(L[0]-12,top+i*h+38,name,'text-anchor="end"');text(L[0]-12,top+i*h+53,unit,'text-anchor="end" fill="'+soft+'"')});
  [['pie retimed','pie, glottis widest at release'],['spy','spy']].forEach(([key,title],c)=>{
    const b=r.base[key],m=cut(b.move),X=t=>+(L[c]+(t-span[0])/(span[1]-span[0])*w).toFixed(1);
    const keep=m.t.map((t,i)=>[t-b.release,i]).filter(([t,i])=>t>=span[0]&&t<=span[1]&&i%4===0);
    o.push('<rect x="'+X(0)+'" y="'+top+'" width="'+(X(b.vot)-X(0)).toFixed(1)+'" height="'+(3*h-18)+'" fill="#e4e4e4"/>');
    text(L[c],top-22,title+'. VOT '+Math.round(b.vot)+' ms','font-weight="600"');
    const data=[m.closure.map(z=>Math.max(0,GAP-z)),b.area,b.P];
    const lines=[[0,10],[0,.3],[0,8]];
    panels.forEach(([,,max],i)=>{
      const Y=v=>+(top+i*h+(h-18)*(1-v/max)).toFixed(1);
      for(const v of lines[i]){o.push('<line x1="'+L[c]+'" x2="'+(L[c]+w)+'" y1="'+Y(v)+'" y2="'+Y(v)+'" stroke="#d9d9d9"/>');text(L[c]+3,Y(v)-3,v,'font-size="10" fill="'+soft+'"')}
      if(i===1){o.push('<line x1="'+L[c]+'" x2="'+(L[c]+w)+'" y1="'+Y(A.BASE.limit)+'" y2="'+Y(A.BASE.limit)+'" stroke="'+ink+'" stroke-dasharray="4 3"/>');text(L[c]+w,Y(A.BASE.limit)-4,'voicing limit','font-size="10" text-anchor="end"')}
      o.push('<path d="M'+keep.map(([t,j])=>X(t)+' '+Y(data[i][j])).join('L')+'" fill="none" stroke="'+blue+'" stroke-width="2"/>');
    });
    for(let t=-100;t<=200;t+=100)text(X(t),top+3*h,t,'text-anchor="middle" fill="'+soft+'"');
    text(L[c]+w/2,top+3*h+18,'Time from lip release (ms)','text-anchor="middle" fill="'+soft+'"');
  });
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+W+' '+H+'" font-family="system-ui, sans-serif" font-size="12" fill="'+ink+'" role="img" aria-label="Lip opening, glottal area and mouth pressure around release in simulated pie and spy">\n<rect width="'+W+'" height="'+H+'" fill="#ffffff"/>\n'+o.join('\n')+'\n</svg>\n';
}
module.exports={study,movement,retime,runs,cut,RANGES,CONTACT};
if(require.main===module){
  const r=study();
  if(process.argv[2])fs.writeFileSync(process.argv[2],figure(r));
  const f=x=>x===null?'never':x.toFixed(1);
  console.log('Glottal lag after retiming',r.lag.toFixed(1),'degrees');
  console.log('condition,contact_ms,release_ms,glottal_peak_minus_release_ms,area_at_release_cm2,vot_ms,vot_min_ms,vot_max_ms');
  for(const [n,b] of Object.entries(r.base)){
    const all=r.grid.map(g=>g.vot[n]),m=b.move,t=cut(m).t;
    console.log([n,m.t[m.shut],b.release.toFixed(1),m.spread.toFixed(1),b.area[t.findIndex(x=>x>=b.release)].toFixed(3),
      f(b.vot),all.includes(null)?'never':f(Math.min(...all)),f(Math.max(...all.filter(x=>x!==null)))].join(','));
  }
  const order=n=>r.grid.filter(g=>!(g.vot[n]!==null&&g.vot.spy!==null&&g.vot[n]>g.vot.spy));
  for(const n of ['pie as planned','pie retimed'])console.log('Order failures,',n+':',order(n).length,'of',r.grid.length);
  const at=r.base['pie retimed'].vot,s=r.base.spy.vot;
  console.log('Size of pie within 30-83 ms:',at>=30&&at<=83,'  Size of spy within 7-34 ms:',s>=7&&s<=34);
  // One constant at a time around the base value.
  console.log('constant,value,pie retimed,spy');
  const near=(a,b)=>Math.abs(a-b)<1e-9,B={...A.BASE,omega:CONTACT.base};
  for(const [k,vs] of Object.entries({...RANGES,omega:CONTACT.range}))for(const v of vs){
    const g=r.grid.find(g=>Object.keys({...RANGES,omega:0}).every(j=>near(g[j],j===k?v:B[j])));
    console.log([k,+v.toFixed(3),f(g.vot['pie retimed']),f(g.vot.spy)].join(','));
  }
}

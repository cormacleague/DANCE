'use strict';
// Model TD-linear/1. One score format and one controller for linear tasks.
// TD-contact/1 adds one-sided contact to the same controller. See docs/airflow.md.
// Interface: mm, ms and rad/s. Dynamics: seconds. See docs/engine.md.
const DanceEngine=(()=>{
  const SCHEMA='DANCE-score/1', MODEL='TD-linear/1', CONTACT='TD-contact/1';
  const fail=msg=>{throw new RangeError(msg)};
  const finite=(v,lo,hi,name)=>Number.isFinite(v)&&v>=lo&&v<=hi?v:fail('Invalid '+name);
  function keys(o,allowed,name){
    if(!o||typeof o!=='object'||Array.isArray(o))fail('Invalid '+name);
    for(const k of Object.keys(o))if(!allowed.includes(k))fail('Unknown field '+name+'.'+k);
  }
  function list(v,name,max){
    if(!Array.isArray(v)||v.length>max)fail('Invalid '+name);
    return v;
  }
  function ids(items,name){
    const seen=new Set();
    for(const {id} of items){
      if(typeof id!=='string'||!/^[A-Za-z][A-Za-z0-9_]*$/.test(id)||seen.has(id))fail('Invalid or repeated '+name+' id');
      seen.add(id);
    }
    return [...seen];
  }
  // Return a complete copy with every default written out. Never mutate input.
  function normalize(score){
    if(score?.schema==='dance.score/1')fail('This score came from the browser score editor, which uses a different format. Open it in the score editor');
    keys(score,['schema','model','title','duration_ms','articulators','tasks','gestures','clock','initial','contacts'],'score');
    if(score.schema!==SCHEMA)fail('Unsupported schema '+score.schema);
    if(score.model!==MODEL&&score.model!==CONTACT)fail('Unsupported model '+score.model);
    const articulators=list(score.articulators,'articulators',50).map(a=>{
      keys(a,['id','cost','omega'],'articulator');
      return {id:a.id,cost:finite(a.cost,1e-3,1e3,'cost'),omega:finite(a.omega,1,500,'neutral omega')};
    });
    const names=ids(articulators,'articulator');
    if(!names.length)fail('No articulators');
    const tasks=list(score.tasks,'tasks',50).map(t=>{
      keys(t,['id','map'],'task');
      keys(t.map,names,'map');
      const map=Object.fromEntries(Object.entries(t.map).map(([k,v])=>[k,finite(v,-100,100,'map')]));
      if(!Object.values(map).some(v=>v))fail('Task '+t.id+' moves nothing');
      return {id:t.id,map};
    });
    const taskNames=ids(tasks,'task');
    const gestures=list(score.gestures,'gestures',500).map(g=>{
      keys(g,['id','task','target','omega','zeta','weight','on','off','ramp'],'gesture');
      if(!taskNames.includes(g.task))fail('Unknown task '+g.task);
      const on=finite(g.on,0,60000,'on'), off=finite(g.off,0,60000,'off');
      if(off<=on)fail('Gesture '+g.id+' has no duration');
      return {id:g.id,task:g.task,target:finite(g.target,-1000,1000,'target'),
        omega:finite(g.omega,1,500,'omega'),zeta:finite(g.zeta??1,.05,5,'zeta'),
        weight:finite(g.weight??1,1e-3,1e3,'weight'),on,off,
        ramp:finite(g.ramp??0,0,(off-on)/2,'ramp')};
    });
    ids(gestures,'gesture');
    const clock=list(score.clock??[],'clock',50).map(c=>{
      keys(c,['alpha','center','width'],'clock');
      return {alpha:finite(c.alpha,0,.95,'alpha'),width:finite(c.width,1,60000,'width'),
        center:finite(c.center,c.width,60000,'center')};
    }).sort((a,b)=>a.center-b.center);
    clock.forEach((c,i)=>{
      if(i&&clock[i-1].center+clock[i-1].width>c.center-c.width+1e-9)fail('Overlapping clock windows');
    });
    const initial=score.initial??{};
    keys(initial,['q','v'],'initial');
    const start=k=>{
      const given=initial[k]??{};
      keys(given,names,'initial.'+k);
      return Object.fromEntries(names.map(n=>[n,finite(given[n]??0,-1e4,1e4,'initial state')]));
    };
    if(score.model===MODEL&&score.contacts!==undefined)fail('contacts need model '+CONTACT);
    const contacts=score.model===MODEL?undefined:list(score.contacts,'contacts',10).map(c=>{
      keys(c,['id','task','at','omega','zeta'],'contact');
      if(!taskNames.includes(c.task))fail('Unknown task '+c.task);
      return {id:c.id,task:c.task,at:finite(c.at,-1000,1000,'at'),
        omega:finite(c.omega,1,1000,'contact omega'),zeta:finite(c.zeta??1,0,5,'contact zeta')};
    });
    if(contacts){
      ids(contacts,'contact');
      if(new Set(contacts.map(c=>c.task)).size<contacts.length)fail('One contact per task');
    }
    const out={schema:SCHEMA,model:score.model};
    if(score.title!==undefined)out.title=String(score.title);
    return {...out,duration_ms:finite(score.duration_ms,1,60000,'duration_ms'),
      articulators,tasks,gestures,clock,...(contacts&&{contacts}),initial:{q:start('q'),v:start('v')}};
  }
  // Closed forms for d(score)/d(physical) = 1 - alpha*cos^2(pi*(s-c)/(2w)).
  function makeClock(windows){
    const parts=windows.map(({alpha,center,width})=>{
      const r=Math.sqrt(1-alpha);
      return {alpha,center,width,r,delay:2*width*(1/r-1)};
    });
    function physical(s){
      let t=s;
      for(const {center:c,width:w,r,delay} of parts){
        if(s>=c+w)t+=delay;
        else if(s>c-w){
          const a=Math.PI*(s-c)/(2*w);
          t+=c-w+w/r*(1+2/Math.PI*Math.atan2(Math.sin(a),r*Math.cos(a)))-s;
        }
      }
      return t;
    }
    function score(t){
      for(const {center:c,width:w,r,delay} of parts){
        if(t<=c-w)return t;
        if(t<c+w+delay){
          const b=Math.PI/2*((t-c+w)*r/w-1);
          return c+2*w/Math.PI*Math.atan2(r*Math.sin(b),Math.cos(b));
        }
        t-=delay;
      }
      return t;
    }
    function rate(s){
      let v=1;
      for(const {alpha,center,width} of parts)
        if(Math.abs(s-center)<width)v-=alpha*Math.cos(Math.PI*(s-center)/(2*width))**2;
      return v;
    }
    return {physical,score,rate};
  }
  // Raised cosine edges inside [on, off). Callers decide membership so that
  // integration stages can use the limit from inside their own segment.
  function envelope(g,s){
    if(!g.ramp)return 1;
    const u=Math.max(0,Math.min(1,Math.min(s-g.on,g.off-s)/g.ramp));
    return .5-.5*Math.cos(Math.PI*u);
  }
  function compile(input){
    const score=normalize(input);
    const A=score.articulators,n=A.length;
    const J=score.tasks.map(t=>A.map(a=>t.map[a.id]??0));
    // Task inertia under unit forces, J W^-1 J^T, scaled to unit diagonal.
    const inner=(a,b)=>a.reduce((x,v,i)=>x+v*b[i]/A[i].cost,0);
    const size=J.map(row=>Math.sqrt(inner(row,row)));
    const corr=J.map((a,i)=>J.map((b,j)=>inner(a,b)/(size[i]*size[j])));
    const byTask=score.tasks.map(t=>score.gestures.filter(g=>g.task===t.id));
    // The articulators that each task moves. Most tasks move only one or two.
    const uses=J.map(row=>row.flatMap((x,j)=>x?[j]:[])),shares=J.map(row=>row.map((x,j)=>x/A[j].cost));
    // Gestures that are on, task by task. This is fixed between two events, so callers ask once.
    const live=isOn=>byTask.map(gs=>gs.filter(isOn));
    const idle=Object.freeze({gain:0,k:0,b:0,kx:0});
    // Blend active gestures. gain in [0,1] says how strongly a task binds.
    function tasksAt(s,on){
      return on.map(gs=>{
        let total=0,strength=0,k=0,b=0,kx=0;
        for(const g of gs){
          const a=envelope(g,s),p=a*g.weight;
          total+=a;strength+=p;
          k+=p*g.omega**2;b+=p*2*g.zeta*g.omega;kx+=p*g.omega**2*g.target;
        }
        return strength>0?{gain:Math.min(1,total),k:k/strength,b:b/strength,kx:kx/strength}:idle;
      });
    }
    // Score times where overlapping ramps saturate the gain. The cap has a kink.
    function saturations(){
      return byTask.flatMap(gs=>{
        const corners=[...new Set(gs.flatMap(g=>[g.on,g.on+g.ramp,g.off-g.ramp,g.off]))].sort((a,b)=>a-b);
        return corners.slice(1).flatMap((b,i)=>{
          const a=corners[i],live=gs.filter(g=>g.on<=(a+b)/2&&(a+b)/2<g.off);
          if(live.length<2)return [];
          const excess=s=>live.reduce((x,g)=>x+envelope(g,s),-1);
          const m=Math.ceil((b-a)/.25),found=[];
          let lo=a,flo=excess(a);
          for(let j=1;j<=m;j++){
            const hi=a+(b-a)*j/m,fhi=excess(hi);
            if(Math.abs(fhi)<1e-12)continue;
            if(flo*fhi<0&&Math.abs(flo)>1e-12){
              let x=lo,y=hi;
              for(let k=0;k<50;k++){const c=(x+y)/2;if(excess(c)*flo>0)x=c;else y=c}
              found.push((x+y)/2);
            }
            lo=hi;flo=fhi;
          }
          return found;
        });
      });
    }
    // Minimize |a-u|^2_W + sum gain/(1-gain) * |task error|^2 in task units.
    // Unit gain is an exact constraint. Zero gain removes the row.
    // The same few arrays serve every call, except the result.
    const T=J.length,on=new Int32Array(T),L=new Float64Array(T*T),y=new Float64Array(T),root=new Float64Array(T);
    const stiff=A.map(a=>-a.omega*a.omega),drag=A.map(a=>2*a.omega);
    // A factor holds while the same tasks bind with the same gains, as between two ramps.
    const gains=new Float64Array(T).fill(-1);
    let pivot=1;
    function acceleration(q,v,control,u=new Float64Array(n)){
      for(let i=0;i<n;i++)u[i]=stiff[i]*q[i]-drag[i]*v[i];
      let m=0;
      let kept=true;
      for(let i=0;i<T;i++){const g=control[i].gain;if(g>0)on[m++]=i;if(g!==gains[i]){gains[i]=g;kept=false}}
      if(!kept){gains[0]=-1;pivot=1}
      for(let i=0;i<m;i++){
        const e=on[i],c=control[e],row=J[e],use=uses[e],s=kept?root[i]:root[i]=Math.sqrt(c.gain),at=i*T;
        let z=0,zd=0,free=0;
        for(let k=0;k<use.length;k++){const j=use[k],w=row[j];z+=w*q[j];zd+=w*v[j];free+=w*u[j]}
        let r=s*(c.kx-c.k*z-c.b*zd-free)/size[e];
        if(!kept)for(let j=0;j<=i;j++){
          let x=i===j?1:s*root[j]*corr[e][on[j]];
          const to=j*T;
          for(let k=0;k<j;k++)x-=L[at+k]*L[to+k];
          if(i===j){
            pivot=Math.min(pivot,x);
            if(!(x>1e-9))fail('Dependent active tasks: '+[...on.subarray(0,m)].map(k=>score.tasks[k].id).join(', '));
            L[at+i]=Math.sqrt(x);
          }else L[at+j]=x/L[to+j];
        }
        for(let k=0;k<i;k++)r-=L[at+k]*y[k];
        y[i]=r/L[at+i];
      }
      gains[0]=control[0].gain; // Now the factor is complete.
      for(let i=m-1;i>=0;i--){
        let r=y[i];
        for(let k=i+1;k<m;k++)r-=L[k*T+i]*y[k];
        y[i]=r/L[i*T+i];
      }
      for(let i=0;i<m;i++){
        const e=on[i],f=root[i]*y[i]/size[e],use=uses[e],share=shares[e];
        for(let k=0;k<use.length;k++)u[use[k]]+=share[use[k]]*f;
      }
      return u;
    }
    // Unit task acceleration spread by cost. Contact pushes and never pulls.
    const contacts=(score.contacts??[]).map(c=>{
      const i=score.tasks.findIndex(t=>t.id===c.task),row=J[i];
      const push=(q,v)=>{
        let z=-c.at,zd=0;
        for(let j=0;j<n;j++){z+=row[j]*q[j];zd+=row[j]*v[j]}
        return z>0?Math.max(0,c.omega**2*z+2*c.zeta*c.omega*zd):0;
      };
      return {push,spread:A.map((a,j)=>row[j]/a.cost/size[i]**2)};
    });
    return {score,J,uses,live,tasksAt,saturations,acceleration,pivot:()=>pivot,contacts,clock:makeClock(score.clock)};
  }
  function run(input,{step=.25,sample=1}={}){
    finite(step,1e-3,1,'step');finite(sample,.01,1000,'sample');
    const model=compile(input),{score,J,uses,clock}=model,end=score.duration_ms;
    const n=score.articulators.length;
    // Split at activation edges, ramp corners, gain saturation and clock windows.
    const edges=score.gestures.flatMap(g=>[g.on,g.on+g.ramp,g.off-g.ramp,g.off])
      .concat(score.clock.flatMap(c=>[c.center-c.width,c.center+c.width]),model.saturations()).map(clock.physical);
    const count=Math.floor(end/sample+1e-9);
    const samples=Array.from({length:count+1},(_,i)=>i*sample);
    const marks=[...new Set([...edges.filter(t=>t>0&&t<end),...samples])].sort((a,b)=>a-b);
    let q=Float64Array.from(score.articulators,a=>score.initial.q[a.id]);
    let v=Float64Array.from(score.articulators,a=>score.initial.v[a.id]);
    let minPivot=1;
    const rows=[];
    // Half-open membership from physical event times, right-continuous rows.
    const span=new Map(score.gestures.map(g=>[g,[clock.physical(g.on),clock.physical(g.off)]]));
    const active=t=>g=>{const [a,b]=span.get(g);return t>=a&&t<b};
    function record(t){
      const s=clock.score(t),control=model.tasksAt(s,model.live(active(t))),a=model.acceleration(q,v,control);
      const push=model.contacts.map(c=>c.push(q,v));
      model.contacts.forEach((c,i)=>{for(let e=0;e<n;e++)a[e]-=c.spread[e]*push[i]});
      rows.push({t,s,rate:clock.rate(s),q:[...q],v:[...v],...(push.length&&{push}),
        tasks:control.map((c,i)=>{
          const row=J[i];let z=0,zd=0,real=0;
          for(const j of uses[i]){z+=row[j]*q[j];zd+=row[j]*v[j];real+=row[j]*a[j]}
          // Requested minus realized acceleration in mm/s^2, null when released.
          return {gain:c.gain,z,v:zd,residual:c.gain?c.kx-c.k*z-c.b*zd-real:null};
        })});
    }
    const room=()=>new Float64Array(n),A1=room(),A2=room(),A3=room(),A4=room(),V2=room(),V3=room(),V4=room(),X=room(); // The stages of a step.
    let next=1;
    record(0);
    for(let i=1;i<marks.length;i++){
      const from=marks[i-1],to=marks[i],on=model.live(active((from+to)/2));
      const steps=Math.max(1,Math.ceil((to-from)/step-1e-9)),h=(to-from)/steps,k=h/1000;
      // Two of the four stages of a step share one moment, so its task forces are kept.
      let last=NaN,control;
      const controlAt=t=>{if(t!==last){control=model.tasksAt(clock.score(t),on);last=t}return control};
      // Fixed contact mode inside a step. A push below zero belongs to the event search.
      const f=(x,y,t,touch,out)=>{
        const a=model.acceleration(x,y,controlAt(t),out);
        minPivot=Math.min(minPivot,model.pivot());
        for(let i=0;i<touch.length;i++){
          if(!touch[i])continue;
          const c=model.contacts[i],p=c.push(x,y);
          for(let e=0;e<n;e++)a[e]-=c.spread[e]*p;
        }
        return a;
      };
      const add=(x,y,c,z)=>{for(let e=0;e<n;e++)z[e]=x[e]+c*y[e];return z};
      const advance=(t,h,k,touch)=>{
        const a1=f(q,v,t,touch,A1);
        const v2=add(v,a1,k/2,V2),a2=f(add(q,v,k/2,X),v2,t+h/2,touch,A2);
        const v3=add(v,a2,k/2,V3),a3=f(add(q,v2,k/2,X),v3,t+h/2,touch,A3);
        const v4=add(v,a3,k,V4),a4=f(add(q,v3,k,X),v4,t+h,touch,A4);
        const x=new Float64Array(n),y=new Float64Array(n);
        for(let e=0;e<n;e++){
          x[e]=q[e]+k/6*(v[e]+2*v2[e]+2*v3[e]+v4[e]);y[e]=v[e]+k/6*(a1[e]+2*a2[e]+2*a3[e]+a4[e]);
          if(!Number.isFinite(x[e])||!Number.isFinite(y[e]))fail('Unstable integration. Reduce step');
        }
        return [x,y];
      };
      const mode=(x,y)=>model.contacts.map(c=>c.push(x,y)>0);
      const same=(a,b)=>a.every((x,i)=>x===b[i]);
      for(let j=0;j<steps;j++){
        const t=from+j*h;
        let touch=mode(q,v),done=0,tries=0;
        if(!touch.length){[q,v]=advance(t,h,k,touch);continue}
        // Land on each contact change, then continue in the new mode.
        while(done<h){
          const left=h-done;
          let next=advance(t+done,left,left/1000,touch);
          if(same(mode(...next),touch)){[q,v]=next;break}
          if(++tries>100)fail('Contact does not settle. Reduce step');
          let lo=0,hi=left;
          for(let i=0;i<50&&hi-lo>1e-9;i++){
            const mid=(lo+hi)/2,x=advance(t+done,mid,mid/1000,touch);
            if(same(mode(...x),touch))lo=mid;else{hi=mid;next=x}
          }
          [q,v]=next;done+=hi;touch=mode(q,v);
        }
      }
      if(to===samples[next]){record(to);next++}
    }
    const events=score.gestures.map(g=>({id:g.id,on_ms:span.get(g)[0],off_ms:span.get(g)[1]}));
    return {score,rows,events,minPivot,step};
  }
  function csv({score,rows}){
    const head=['model','time_ms','score_ms','clock_rate',
      ...score.tasks.flatMap(t=>[t.id+'_gain',t.id+'_mm',t.id+'_mm_s',t.id+'_residual_mm_s2']),
      ...score.articulators.flatMap(a=>[a.id+'_mm',a.id+'_mm_s']),...(score.contacts??[]).map(c=>c.id+'_push_mm_s2')];
    return [head,...rows.map(r=>[score.model,r.t,r.s,r.rate,
      ...r.tasks.flatMap(t=>[t.gain,t.z,t.v,t.residual??'']),
      ...r.q.flatMap((x,i)=>[x,r.v[i]]),...(r.push??[])])].map(r=>r.join(',')).join('\n');
  }
  // Existing experiments written as scores. Parameters match their JSON files.
  const lips=(cost,omega=24)=>['UL','LL','JAW'].map((id,i)=>({id,cost:i===2?cost:1,omega}));
  const closure={id:'LC',map:{UL:1,LL:1,JAW:1}};
  const convert={
    'GL-01':({cost})=>({schema:SCHEMA,model:MODEL,title:'GL-01',duration_ms:300,
      articulators:lips(cost),tasks:[closure],
      gestures:[{id:'close',task:'LC',target:6,omega:40,on:0,off:100}]}),
    'GL-02':({alpha,center,width,omega,cost,duration,ramp=0})=>{
      const delay=2*width*(1/Math.sqrt(1-alpha)-1), g={task:'LC',target:6,omega,ramp};
      return {schema:SCHEMA,model:MODEL,title:'GL-02',duration_ms:Math.ceil(320+duration+delay),
        articulators:lips(cost),tasks:[closure],clock:[{alpha,center,width}],
        gestures:[{id:'first',...g,on:120-duration,off:120},{id:'second',...g,on:160,off:160+duration}]};
    },
    // GL-03 holds both tasks at zero between pulses instead of releasing them.
    'GL-03':({lag,cost,duration},hold=true)=>{
      const pulse=(id,task,target,on)=>[
        ...(hold&&on>0?[{id:id+'_before',task,target:0,omega:40,on:0,off:on}]:[]),
        {id,task,target,omega:40,on,off:on+duration},
        ...(hold?[{id:id+'_after',task,target:0,omega:40,on:on+duration,off:601}]:[])];
      return {schema:SCHEMA,model:MODEL,title:'GL-03',duration_ms:600,
        articulators:[...lips(cost),{id:'TT',cost:1,omega:24}],
        tasks:[closure,{id:'TTE',map:{TT:1,JAW:1}}],
        gestures:[...pulse('lip','LC',6,120),...pulse('tip','TTE',4,120+lag)]};
    }
  };
  return {SCHEMA,MODEL,CONTACT,normalize,run,csv,convert};
})();
if(typeof module!=='undefined')module.exports=DanceEngine;

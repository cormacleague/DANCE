'use strict';
// GL-07/2. Published resting postures, and what happens to a posture during a pause. Sources: docs/setting.md
const Setting=(()=>{
  const doi='10.1044/2013_JSLHR-S-12-0345', version='dance.setting/2';
  // Wilson & Gick (2014), author manuscript, Tables 2-3. Tongue tip height, then lower lip protrusion (mm).
  // [English mean, SD, French mean, SD, reported p < .05].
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
  // Listener judgments from the same manuscript, Table 1.
  const native={16:'Neither',18:'French only',19:'Both',20:'French only',21:'Both',22:'Both',23:'Both',24:'English only'};
  // Groups of single-language speakers. +1 is greater in English, -1 greater in French, 0 no reported difference.
  // x-ray: Gick et al. (2004), 5 + 5 speakers, as described by Wilson (2013). ultrasound: Wilson (2013), Table 5, 7 + 8 speakers.
  const groups={
    tip:{name:'Tongue tip height',xray:1,ultrasound:1,mm:[63.88,58.35],p:.0340},
    body:{name:'Tongue body height',xray:1,ultrasound:0,mm:[66.41,63.33],p:.2542},
    root:{name:'Tongue root pulled back',xray:1,ultrasound:0,mm:[48.60,48.69],p:.9848},
    upper:{name:'Upper lip forward',xray:1,ultrasound:1,mm:[31.80,23.60],p:.0242},
    lower:{name:'Lower lip forward',xray:-1,ultrasound:1,mm:[36.00,27.01],p:.0163},
    jaw:{name:'Jaw opening',xray:0,ultrasound:0,mm:[6.36,6.53],p:.9254}
  };
  // Wilson & Gick (2006), poster 4pSC29, bilingual table. All twelve measures for the same eight people.
  // + is reported as significantly greater in English, - greater in French, 0 no significant difference, ? not available.
  const speakers=[19,21,22,23,24,18,20,16];
  const measures=[['Tongue tip height','0+0+00-0'],['Tongue body height','+00+0+00'],['Tongue dorsum height','+0000+0-'],['Tongue root pulled back','0-00-00-'],
    ['Jaw lowered','-+00+-0+'],['Upper lip lowered','00-00-0-'],['Lower lip lowered','-++00-0+'],['Upper lip forward','++++0-00'],['Lower lip forward','++++0-00'],
    ['Lip opening, height','-++0000+'],['Lip opening, width','+000-00+'],['Lips narrowed','-0?0+00-']];
  const erf=x=>{ // Abramowitz & Stegun 7.1.26, error below 1.5e-7
    const t=1/(1+.3275911*x);
    return 1-t*(.254829592+t*(-.284496736+t*(1.421413741+t*(-1.453152027+t*1.061405429))))*Math.exp(-x*x);
  };
  // Share of single pauses whose language could be told from one measure, if postures are normally distributed.
  // The cut-off is placed so that both languages are mistaken equally often.
  const tell=([en,sen,fr,sfr])=>.5+.5*erf(Math.abs(en-fr)/(sen+sfr)/Math.SQRT2);

  const accounts={setting:'Return to a resting posture',hold:'Hold the last sound',glide:'Glide to the next sound'};
  const defaults={speaker:23,language:'en',account:'setting',tip0:-8,lip0:-4,tip1:6,lip1:3,pause:600,lead:200,rate:24,lean:0};
  const bounds={tip0:[-12,12],lip0:[-12,12],tip1:[-12,12],lip1:[-12,12],pause:[50,1500],lead:[0,700],rate:[10,60],lean:[0,60]};
  const BEFORE=200, AFTER=300;
  function check(input){
    const p={lean:0,...input}; // runs saved before the lean existed had none
    if(!Number.isInteger(p?.speaker)||!Object.hasOwn(people,p.speaker)||!['en','fr'].includes(p.language)||!Object.hasOwn(accounts,p.account))
      throw Error('Invalid speaker, language or account');
    for(const [key,[a,b]] of Object.entries(bounds))
      if(!Number.isInteger(p[key])||p[key]<a||p[key]>b)throw Error('Invalid '+key);
    return Object.fromEntries(Object.keys(defaults).map(k=>[k,p[k]]));
  }
  // Share of the last sound that remains after t ms of return at `rate` rad/s, from rest.
  const left=(t,rate)=>{const z=rate*Math.max(0,t)/1000;return (1+z)*Math.exp(-z)};
  // Critically damped step from (x,v) toward `to`. Time in ms, speed per second.
  function step(x,v,to,rate,ms){
    const t=ms/1000,d=x-to,b=v+rate*d,e=Math.exp(-rate*t);
    return [to+(d+b*t)*e,(v-rate*b*t)*e];
  }
  // One pause. Offsets are mm from the resting posture. The pause runs from 0 to p.pause.
  // With a lean, the mouth settles part of the way toward the next sound.
  function path(p,account,from,to){
    const go=Math.max(0,p.pause-p.lead);
    if(account==='glide')return t=>from+(to-from)*Math.max(0,Math.min(1,t/p.pause));
    const waiting=t=>account==='hold'?[from,0]:step(from,0,p.lean/100*to,p.rate,Math.max(0,t)),[x,v]=waiting(go);
    return t=>t<go?waiting(t)[0]:step(x,v,to,p.rate,t-go)[0];
  }
  function run(input){
    const p=check(input),k=p.language==='en'?0:2,rest=people[p.speaker].map(a=>a[k]),spread=people[p.speaker].map(a=>a[k+1]);
    const go=Math.max(0,p.pause-p.lead),rows=[];
    const paths=Object.fromEntries(Object.keys(accounts).map(a=>[a,[path(p,a,p.tip0,p.tip1),path(p,a,p.lip0,p.lip1)]]));
    for(let t=-BEFORE;t<=p.pause+AFTER;t++){
      const row={time_ms:t};
      for(const a in accounts){row[a+'_tip_mm']=rest[0]+paths[a][0](t);row[a+'_lip_mm']=rest[1]+paths[a][1](t)}
      rows.push(row);
    }
    return {schema:version,doi,p,rest,spread,go,rows,left:left(go,p.rate)};
  }
  // Time (ms) until the last sound has faded to `share` of its size.
  function settle(share,rate){
    if(!(share>0))return Infinity;
    if(share>=1)return 0;
    let lo=0,hi=1e5;
    for(let i=0;i<60;i++){const m=(lo+hi)/2;left(m,rate)>share?lo=m:hi=m}
    return (lo+hi)/2;
  }
  // Scatter of the posture after t ms, if last sounds scatter by `sounds` mm and the resting posture by `own` mm.
  const scatter=(t,rate,own,sounds)=>Math.hypot(own,left(t,rate)*sounds);
  function csv(r){
    const keys=Object.keys(r.rows[0]),set=Object.keys(defaults);
    return ['schema,doi,'+set.join(',')+',tip_rest_mm,lip_rest_mm,'+keys.join(','),
      ...r.rows.map(row=>[version,doi,...set.map(k=>r.p[k]),...r.rest,...keys.map(k=>row[k])].join(','))].join('\n');
  }
  // English minus French over the sounds of running speech. See gl07/inventory.cjs
  function predict(inventory,keep=()=>true){
    return Object.fromEntries(inventory.keys.map((k,i)=>{
      const mean=list=>{let a=0,b=0;for(const s of list)if(keep(s)){a+=s[1]*s[3+i];b+=s[1]}return a/b};
      return [k,{en:mean(inventory.en),fr:mean(inventory.fr)}];
    }));
  }
  // What each sound adds to the difference, in mm, relative to the mean of the two languages.
  function pulls(inventory,key){
    const i=3+inventory.keys.indexOf(key),{en,fr}=predict(inventory)[key],middle=(en+fr)/2;
    return [['en',1],['fr',-1]].flatMap(([lang,sign])=>{
      const total=inventory[lang].reduce((s,x)=>s+x[1],0);
      return inventory[lang].map(x=>({lang,symbol:x[0],share:x[1],value:x[i],pull:sign*x[1]/total*(x[i]-middle)}));
    }).sort((a,b)=>Math.abs(b.pull)-Math.abs(a.pull));
  }
  // How the lip prediction depends on what we assume about rounding. `french` scales every French lip position.
  // `r` scales English /r/. With `carry` false, a consonant with no lip posture of its own counts as neutral lips.
  const ownLips=new Set(['ʃ','ʒ','tʃ','dʒ','r','w','j']), fromR={r:1,'ɚ':1,'ɑɚ':1,'ɛɚ':1,'ɪɚ':1,'oɚ':.5,'ʊɚ':.5};
  function lips(inventory,{french=1,r=1,carry=true}={}){
    const i=3+inventory.keys.indexOf('protrusion');
    const mean=lang=>{let a=0,b=0;for(const s of inventory[lang]){
      const x=carry||s[2]||ownLips.has(s[0])?s[i]:0;
      a+=s[1]*x*(lang==='en'?1-(1-r)*(fromR[s[0]]??0):1);b+=s[1]}return a/b};
    const en=mean('en'),fr=mean('fr');
    return {en,fr:french*fr,shift:en-french*fr,even:en/fr};
  }
  // Percent of running speech with rounded lips, under three ways of counting.
  function rounded(inventory){
    const sets={en:[{'uː':1,'oʊ':1,'ʊ':1,'oɚ':1,'ʊɚ':1,w:1,'aʊ':.5,'oɪ':.5},{'ʃ':1,'ʒ':1,'tʃ':1,'dʒ':1},{r:1,'ɚ':1,'ɑɚ':1,'ɛɚ':1,'ɪɚ':1}],
      fr:[{u:1,o:1,'ɔ̃':1,y:1,'ɔ':1,'ə':1,'ø':1,'œ':1,'œ̃':1,w:1,'ɥ':1},{'ʃ':1,'ʒ':1},{}]};
    return Object.fromEntries(['en','fr'].map(lang=>{
      const all=inventory[lang].reduce((s,x)=>s+x[1],0);let sum=0;
      return [lang,sets[lang].map(set=>sum+=100*inventory[lang].reduce((s,x)=>s+x[1]*(set[x[0]]??0),0)/all)];
    }));
  }
  return {speakers,measures,lips,rounded,doi,version,people,native,groups,accounts,defaults,bounds,BEFORE,AFTER,tell,check,run,left,settle,scatter,csv,predict,pulls};
})();
if(typeof module!=='undefined')module.exports=Setting;

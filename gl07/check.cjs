'use strict';
const assert=require('node:assert/strict'),S=require('./model'),I=require('./inventory'),A=require('./inventory.cjs');
const near=(x,y,e=1e-9)=>assert(Math.abs(x-y)<=e,x+' ≠ '+y);
// Published values, entered again by hand.
const contrasts=[[16,-.58,.93],[18,-1.46,-5.41],[19,.40,1.53],[20,-3.43,3.26],[21,1.37,1.22],[22,-.36,3.93],[23,1.53,4.58],[24,.63,-1.06]];
for(const [id,tip,lip] of contrasts){const [a,b]=S.people[id];near(a[0]-a[2],tip);near(b[0]-b[2],lip)}
assert.deepEqual(Object.keys(S.native),Object.keys(S.people));
assert.deepEqual(Object.keys(S.native).filter(k=>S.native[k]==='Both'),['19','21','22','23']);
// The page says that four of four and two of four speakers have a significant difference.
const some=Object.keys(S.people).filter(k=>S.people[k].some(a=>a[4]));
assert.deepEqual([some.filter(k=>S.native[k]==='Both').length,some.filter(k=>S.native[k]!=='Both').length],[4,2]);

// Telling the language from one pause, against direct counting on a fine grid.
near(S.tell([5,1,5,2]),.5,1e-7);
for(const a of [[0,1,2,1],[64.16,1.04,62.63,.99],[27.12,2.17,32.53,4.37]]){
  const [m,s,n,t]=a,cut=(m*t+n*s)/(s+t);let right=0,h=.001;
  for(let x=-12;x<12;x+=h){const w=Math.exp(-x*x/2)*h/Math.sqrt(2*Math.PI);right+=w/2*(((m+s*x-cut)*(m-n)>0)+((n+t*x-cut)*(n-m)>0))}
  near(S.tell(a),right,1e-3);
}

// Movement in the pause.
const p=S.defaults;
for(const speaker of [16,23])for(const language of ['en','fr'])for(const pause of [50,333,600,1500])for(const lead of [0,200,400])for(const rate of [10,24,60]){
  const r=S.run({...p,speaker,language,pause,lead,rate}),at=t=>r.rows[t+S.BEFORE],k=language==='en'?0:2;
  assert.deepEqual(r.rest,S.people[speaker].map(a=>a[k]));
  assert.equal(r.rows.length,pause+S.BEFORE+S.AFTER+1);
  for(const m in S.accounts)near(at(0)[m+'_tip_mm']-r.rest[0],p.tip0);
  assert.equal(r.go,Math.max(0,pause-lead));
  near(at(r.go).setting_tip_mm-r.rest[0],p.tip0*S.left(r.go,rate),1e-9);
  near(at(r.go).hold_lip_mm-r.rest[1],p.lip0);
  near(at(pause).glide_tip_mm-r.rest[0],p.tip1);
  // The equation of motion, by finite differences.
  for(const t of [20,r.go+60].filter(t=>t+1<pause+S.AFTER&&Math.abs(t-r.go)>2&&(t>r.go||t<r.go-2))){
    const x=d=>at(t+d).setting_tip_mm-r.rest[0],to=t<r.go?0:p.tip1,acc=(x(1)-2*x(0)+x(-1))*1e6,v=(x(1)-x(-1))*500;
    near(acc+2*rate*v+rate*rate*(x(0)-to),0,.02*rate*rate);
  }
}
near(S.left(100,24),.3084,1e-4);near(S.left(333,24),.0030,1e-4);near(S.left(100,40),.0916,1e-4);
near(S.left(S.settle(.1,24),24),.1);near(S.settle(.1,24),162.07,.05);
near(S.scatter(1e6,24,1.5,5),1.5);near(S.scatter(0,24,3,4),5);
const text=S.csv(S.run(p)).split('\n');
assert.equal(text.length,1102);assert(text.every(s=>s.split(',').length===text[0].split(',').length));
for(const bad of [{speaker:17},{language:'de'},{account:'other'},{pause:49},{pause:100.5},{lead:701},{lean:61},{rate:NaN},{tip0:13}])assert.throws(()=>S.run({...p,...bad}));

// Average of the sounds. The stored file must be what the script makes today.
const fresh=A.build(),mean=S.predict(I);
for(const lang of ['en','fr']){
  assert.deepEqual(I[lang].map(s=>s[0]),fresh[lang].map(s=>s.symbol));
  I[lang].forEach((s,i)=>I.keys.forEach((k,j)=>near(s[3+j],fresh[lang][i].values[k],6e-4)));
  const m=A.mix(fresh[lang]);for(const k of I.keys)near(mean[k][lang],m[k],1e-3);
}
const range=A.strain(fresh);
for(const k of I.keys)for(const kind of ['drop','shift'])for(const i of [0,1])near(I.range[k][kind][i],range[k][kind][i],6e-4);
// Percentages of speech add up to about 100 in both tables.
near(I.en.reduce((s,x)=>s+x[1],0),100,3);near(I.fr.reduce((s,x)=>s+x[1],0),100,3);
// What the page says: the lips come out further forward in French, the tongue higher in English.
for(const kind of ['drop','shift']){assert(I.range.protrusion[kind][1]<0);for(const k of ['tip','body'])assert(I.range[k][kind][0]>0)}
for(const k of I.keys)near(S.pulls(I,k).reduce((s,x)=>s+x.pull,0),mean[k].en-mean[k].fr);
// Twelve measures. The poster and the paper must agree wherever both report a measure.
for(const [name,k] of [['Tongue tip height',0],['Lower lip forward',1]]){
  const row=S.measures.find(m=>m[0]===name)[1];
  S.speakers.forEach((id,i)=>{const a=S.people[id][k];assert.equal(row[i],a[4]?(a[0]>a[2]?'+':'-'):'0',id+' '+name)});
}
assert.equal(S.measures.length,12);assert(S.measures.every(m=>/^[-+0?]{8}$/.test(m[1])));
assert.deepEqual([...S.speakers].sort(),Object.keys(S.people).map(Number).sort());
for(const name of ['Upper lip forward','Lower lip forward'])S.speakers.forEach((id,i)=>assert.equal(S.measures.find(m=>m[0]===name)[1][i]==='+',S.native[id]==='Both'));
// Fisher's exact test, two-sided: 4 of 4 against 0 of 4, and with speaker 23 moved, 3 of 3 against 1 of 5.
const choose=(n,k)=>k?choose(n-1,k-1)*n/k:1;
const fisher=(a,m,n,t)=>{const q=x=>x>m||t-x>n||x>t?0:choose(m,x)*choose(n,t-x)/choose(m+n,t);let s=0;for(let x=0;x<=m;x++)if(q(x)<=q(a)+1e-12)s+=q(x);return s};
near(fisher(4,4,4,4),.0286,1e-4);near(fisher(3,3,5,4),.1429,1e-4);
// The lean. None by default, and older saved runs without it still open.
const {lean,...older}=p;assert.equal(lean,0);assert.deepEqual(S.run(older),S.run(p));
{const r=S.run({...p,lean:50,pause:1500,lead:0});near(r.rows[1500+S.BEFORE].setting_tip_mm-r.rest[0],3,1e-6);near(r.rows[1500+S.BEFORE].setting_lip_mm-r.rest[1],1.5,1e-6)}
// What the lip estimate depends on.
const base=S.lips(I);near(base.shift,mean.protrusion.en-mean.protrusion.fr);near(base.even,.638,.001);
near(S.lips(I,{french:base.even}).shift,0);near(S.lips(I,{carry:false}).shift,-.379,.001);
assert(S.lips(I,{r:0}).shift<base.shift);
// Every setting of the controls fits on the page's scale, from -3 to 3 mm.
for(const french of [.5,1.3])for(const r of [0,1])for(const carry of [true,false])assert(Math.abs(S.lips(I,{french,r,carry}).shift)<3);
near(S.lips(I,{r:1,french:.5}).fr,base.fr/2);
const count=S.rounded(I);[[7.6,9.7,15.6],[16.6,18.8,18.8]].forEach((v,j)=>v.forEach((x,i)=>near(count[['en','fr'][j]][i],x,.06)));
// Wioland's totals, and what other postures for French schwa would do.
{const total=v=>I.fr.filter(s=>+(s[2]&&s[0]!=='ɥ')===v).reduce((a,s)=>a+s[1],0);near(total(1),43.45,1e-9);near(total(0),56.55,1e-9)}
{const Q=require('./inventory.cjs'),shift=d=>Q.mix(d.en).protrusion-Q.mix(d.fr).protrusion;
for(const [v,x] of [['ə',-.63],['ø',-1.41],['œ',-1.15]])near(shift(Q.withSchwa(v)),x,.005);near(shift(Q.build()),(shift(Q.withSchwa('ø'))+shift(Q.withSchwa('œ')))/2,.01);
// English schwa keeps neutral lips.
assert.equal(Q.build().en.find(s=>s.symbol==='ə').values.protrusion,0)}
// Without consonants the average tongue tip is 5 to 6 mm lower.
{const Q=require('./inventory.cjs'),d=Q.build();for(const l of ['en','fr']){const drop=Q.mix(d[l]).tip-Q.mix(d[l],s=>s.vowel).tip;assert(drop>5&&drop<6,l+' '+drop)}}
// Linker (1982): our reading of the appendix gives the published means (Table 2), and the rebuilt lips fit every distance.
{const K=require('./linker.cjs'),col=(l,v,n)=>K.mean(K.rows[l][v].map(r=>+r.split(' ')[n]/100));
for(const [l,v,upper,lower] of [['en','i',7.94,8.02],['en','u',8.20,7.88],['fr','i',7.56,10.18],['fr','u',9.44,10.37]]){near(col(l,v,0),upper,.0051);near(col(l,v,2),lower,.0051)}
for(const l of ['en','fr'])assert(K.lips[l].misfit<.2);
for(const [l,part,x] of [['en','upper',.87],['fr','upper',2.44],['en','lower',2.22],['fr','lower',1.99]])near(K.mean(K.lips[l][part]),x,.006);
near(K.permute(K.lips.en.upper,K.lips.fr.upper),.053,.001);near(K.permute(K.lips.en.lower,K.lips.fr.lower),.675,.001)}
console.log('PASS published values, one-pause guess, pause movement, CSV, limits, the average of sounds, twelve measures, and lip assumptions');

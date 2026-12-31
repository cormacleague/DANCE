'use strict';
// Draws the DANCE logo, tab icon and two pictures. Run: node brand/make.cjs
// It rewrites brand/*.svg and the marked copies in nav.js and index.html.
// The spaces in the logo are transparent. Small copies have heavier lines and a larger dot.
// With --check it changes nothing and fails if a copy is out of date.
const fs=require('node:fs'), path=require('node:path'), root=path.join(__dirname,'..');
const F=n=>+n.toFixed(2);
// Smooth curve through points (Catmull-Rom as Bezier segments).
const curve=p=>'M'+p[0].map(F)+p.slice(1).map((b,i)=>{
  const a=p[i],z=p[i-1]??a,n=p[i+2]??b;
  return 'C'+[a[0]+(b[0]-z[0])/6,a[1]+(b[1]-z[1])/6,b[0]-(n[0]-a[0])/6,b[1]-(n[1]-a[1])/6,b[0],b[1]].map(F).join(' ');
}).join('');
// Letter D whose bowl is an airway. The tongue rises to a narrowing at angle A. A drawing, not model output.
const A=-.72, cx=44, cy=50;
function tract({line=7,stem=13,dot=7.5,ring=3,gap=19,id='tract-d'}={}){
  const inner=[],n=18;
  for(let i=0;i<=n;i++){
    const a=-Math.PI/2+Math.PI*i/n, r=50-gap+(gap-6)*Math.exp(-(((a-A)/.42)**2));
    inner.push([cx+r*Math.cos(a),cy+r*Math.sin(a)]);
  }
  const wall='M8 0H44A50 50 0 0 1 44 100H8', tongue=curve([[14,gap],[28,gap],...inner,[28,100-gap],[14,100-gap]]);
  const s=(d,c,w,x='')=>`<path d="${d}" fill="none" stroke="var(--logo-${c})" stroke-width="${w}"${x}/>`;
  const at=`cx="${F(cx+47*Math.cos(A))}" cy="${F(cy+47*Math.sin(A))}"`;
  // The mask cuts a clear ring around the dot, so any background shows through.
  return `<mask id="${id}" maskUnits="userSpaceOnUse" x="-20" y="-20" width="150" height="140"><path d="M-20 -20H130V120H-20Z" fill="#fff"/><circle ${at} r="${F(dot+ring)}" fill="#000"/></mask>`+
    `<g mask="url(#${id})">`+s(tongue,'tongue',line)+s(wall,'wall',line)+s('M8 0V100','wall',stem,' stroke-linecap="round"')+'</g>'+
    `<circle ${at} r="${dot}" fill="var(--logo-dot)"/>`;
}
// The tongue moving from DANCE's Low back posture to its High front one, under the palate.
// The two ends come from the GL-04 geometry. The lines between are blends, not simulated movement.
const G=require('../gl04/geometry.js');
// With move, the tongue can travel from high to low and back, through the same blends. It rests as drawn.
function tongue({lines=6,thin:light=1.5,bold=5,wall=7,move=false}={}){
  const thin=a=>a.filter((x,i)=>i%2===0||i===a.length-1);
  const high=G.shape(G.presets['High front']).rows, low=G.shape(G.presets['Low back']).rows;
  // The postures differ in length, so match points by their share of the way along.
  const from=high.map((h,i)=>{
    const t=i*(low.length-1)/(high.length-1), j=Math.min(low.length-2,Math.floor(t)), f=t-j;
    return [low[j].lx*(1-f)+low[j+1].lx*f,low[j].ly*(1-f)+low[j+1].ly*f];
  });
  const surface=u=>curve(thin(high).map(h=>{const a=from[h.i];return [a[0]*(1-u)+h.lx*u,a[1]*(1-u)+h.ly*u]}));
  return '<g fill="none" stroke-linecap="round" stroke-linejoin="round">'+Array.from({length:lines},(_,i)=>{
    const u=i/(lines-1);
    return `<path d="${surface(u)}" stroke="color-mix(in srgb,var(--logo-tongue) ${F(100*u)}%,var(--logo-dot))" stroke-width="${i===lines-1?bold:light}"${move&&i===lines-1?`><animate attributeName="d" begin="indefinite" dur="4s" calcMode="spline" keyTimes="0;.4;.5;1" keySplines=".45 0 .55 1;0 0 1 1;.45 0 .55 1" values="${[1,0,0,1].map(surface).join(';')}"/></path>`:'/>'}`;
  }).join('')+`<path d="${curve(thin(high).map(h=>[h.x,h.y]))}" stroke="var(--logo-wall)" stroke-width="${wall}"/></g>`;
}
// Two coupled oscillators plotted against each other. Relative phase obeys dpsi/dtheta = -K sin(psi).
// In phase is this equation's only stable state. Other coupling can make anti-phase stable.
const K=.27, START=168*Math.PI/180, TURNS=4.25;
const phase=theta=>2*Math.atan(Math.tan(START/2)*Math.exp(-K*theta));
function settling(){
  const parts=24, per=8, total=2*Math.PI*TURNS;
  const at=t=>{const p=phase(t);return [50+46*Math.sin(t+p/2),50-46*Math.sin(t-p/2)]};
  const lines=Array.from({length:parts},(_,j)=>{
    const c=F(100*j/(parts-1));
    return `<path d="${curve(Array.from({length:per+1},(_,i)=>at(total*(j+i/per)/parts)))}" stroke="color-mix(in srgb,var(--logo-tongue) ${c}%,var(--logo-wall))" stroke-width="${F(2.6+3*c/100)}"/>`;
  }).join('');
  const [x,y]=at(total);
  return `<g fill="none" stroke-linecap="round">${lines}</g><circle cx="${F(x)}" cy="${F(y)}" r="6.5" fill="var(--logo-dot)" stroke="var(--logo-paper)" stroke-width="2.5"/>`;
}
const DBOX='-3 -11 106 122', SBOX='-4 -4 108 108', TBOX='-7 -95 113 100';
const colors='--logo-wall:#174f8a;--logo-tongue:#c2452d;--logo-dot:#c07729;--logo-paper:#fff';
const night='--logo-wall:#8fb4e6;--logo-tongue:#f08a6c;--logo-dot:#ffca74;--logo-paper:#17212b';
const dusk=`@media(prefers-color-scheme:dark){svg{${night}}}`;
const file=(box,body,extra=dusk)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}"><style>svg{${colors}}${extra}</style>${body}</svg>\n`;
const icon=tract({line:12,stem:18,dot:13,ring:4,gap:27});
const mark=`<svg class="logo" viewBox="${DBOX}" aria-hidden="true">${tract({line:8.5,stem:14,dot:11,ring:3.5,gap:20})}</svg>`; // About 31 px tall.
const large=`<svg class="mark" viewBox="${DBOX}" aria-hidden="true">${tract()}</svg>`;
const signature=`<svg class="signature" viewBox="${TBOX}" aria-hidden="true">${tongue({lines:4,thin:2.6,bold:8,wall:8})}</svg>`; // About 34 px tall.
const picture=`<svg viewBox="${SBOX}" aria-hidden="true">${settling()}</svg>`;
module.exports={tract,tongue,settling,TBOX,phase,K,START,DBOX,SBOX};
if(require.main===module){
  const check=process.argv.includes('--check'), stale=[];
  const put=(name,text)=>{
    const p=path.join(root,name), old=fs.existsSync(p)?fs.readFileSync(p,'utf8'):'';
    if(old!==text){if(check)stale.push(name);else fs.writeFileSync(p,text)}
  };
  const between=(name,open,close,text)=>{
    const s=fs.readFileSync(path.join(root,name),'utf8'), a=s.indexOf(open), b=s.indexOf(close,a);
    if(a<0||b<0)throw Error('No logo markers in '+name);
    put(name,s.slice(0,a+open.length)+text+s.slice(b));
  };
  put('brand/logo.svg',file(DBOX,tract()));
  put('brand/icon.svg',file('-14 -12 128 124',icon));
  put('brand/tongue.svg',file(TBOX,tongue()));
  put('brand/settling.svg',file(SBOX,settling()));
  between('nav.js','/*tract*/','/*end*/',"'"+signature+"'");
  between('nav.js','/*logo*/','/*end*/',"'"+mark+"'");
  between('index.html','<!--logo-->','<!--end-->',large);
  between('nav.js','/*settling*/','/*end*/',"'"+picture.replace('<svg','<svg class="settling"')+"'");
  between('index.html','<!--tongue-->','<!--end-->',`<svg viewBox="${TBOX}" aria-hidden="true">${tongue({move:true})}</svg>`);
  between('index.html','<!--settling-->','<!--end-->',picture);
  // The closed form must solve the coupling equation.
  for(let t=0;t<25;t+=.5){
    const h=1e-4, slope=(phase(t+h)-phase(t-h))/(2*h);
    if(Math.abs(slope+K*Math.sin(phase(t)))>1e-6)throw Error('Phase equation');
  }
  if(stale.length){console.error('Out of date: '+stale.join(', ')+'. Run node brand/make.cjs');process.exit(1)}
  console.log('PASS logo, tab icon and pictures');
}

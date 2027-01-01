'use strict';
// Draws the DANCE logo, tab icon and two pictures. Run: node brand/make.cjs
// It rewrites brand/*.svg and the marked copies in nav.js, audio/switch.js, index.html and voices/index.html.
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
// The vowel space, with the corners of the IPA chart, and glides from an open back vowel to the close ones.
// The last glide, to a close front vowel, is the bold one. A drawing on the chart's layout, not measured or simulated paths.
const LEAN=86/180; // Chart units to drawing units.
const chart=(x,y)=>[7+(x-96)*98/254,7+(y-30)*LEAN]; // An early chart ran from 96 to 350 across and 30 to 210 down.
function vowels({lines=4,thin:light=2.6,bold=8,wall=8,dot=8}={}){
  const [i,u,back,front]=[[96,30],[350,30],[350,210],[186,210]].map(c=>chart(...c));
  const from=[back[0]-13,back[1]-12], ends=[[u[0]-13,u[1]+13],[i[0]+22,i[1]+14]];
  const glide=k=>{
    const x=ends[0][0]*(1-k)+ends[1][0]*k, y=ends[0][1]*(1-k)+ends[1][1]*k;
    // Each glide leaves upward, then bends toward its vowel.
    return `M${F(from[0])} ${F(from[1])}Q${F(from[0]-12*k)} ${F(y+(from[1]-y)*.42)} ${F(x)} ${F(y)}`;
  };
  const end=ends[1];
  return '<g fill="none" stroke-linecap="round" stroke-linejoin="round">'+
    `<path d="M${[i,u,back,front].map(p=>p.map(F).join(' ')).join('L')}Z" stroke="var(--logo-wall)" stroke-width="${wall}"/>`+
    Array.from({length:lines},(_,j)=>{
      const k=j/(lines-1);
      return `<path d="${glide(k)}" stroke="color-mix(in srgb,var(--logo-tongue) ${F(100*k)}%,var(--logo-dot))" stroke-width="${j===lines-1?bold:light}"/>`;
    }).join('')+'</g>'+`<circle cx="${F(end[0])}" cy="${F(end[1])}" r="${dot}" fill="var(--logo-dot)"/>`;
}
// The spindle: one swing of the vocal folds in PAVANE's low voice, stacked in time. Closed, wide open, closed again.
// The width of a ring follows the area between the folds. Its depth is drawn to suit the eye.
const PAVANE=require('../audio/pavane.js').SPEAKERS.low, MODAL=require('../engine/airflow.js').BASE.modal;
const swing=(()=>{
  // The area between the folds at full swing, as in `step` of audio/pavane.js. u is time in cycles.
  const area=u=>{const a=2*Math.PI*u, raw=.7*MODAL+PAVANE.swing*Math.min(Math.sin(a),Math.sin(a-2*Math.PI*PAVANE.lag));return Math.max(0,.5*(raw+Math.sqrt(raw*raw+1.6e-5))-.0008)};
  const all=Array.from({length:1000},(_,i)=>area(i/1000-.25)), top=Math.max(...all), open=all.flatMap((v,i)=>v>.012?[i/1000-.25]:[]);
  const from=open[0], to=open.at(-1);
  return Array.from({length:7},(_,i)=>4+40*area(from+(to-from)*i/6)/top);
})();
const ring=(y,i,c='dot',w=2.6)=>`<ellipse cx="56" cy="${F(y)}" rx="${F(swing[i])}" ry="${F(swing[i]*.27)}" stroke="var(--logo-${c})" stroke-width="${w}"/>`;
const spindle=()=>'<g fill="none" stroke-linecap="round" stroke-linejoin="round">'+[78,64,36,22].map((y,k)=>ring(y,[1,2,4,5][k])).join('')+
  `<path d="M44 92H68M44 8H68" stroke="var(--logo-wall)" stroke-width="9"/>`+ring(50,3,'tongue',8)+'</g>';
// PAVANE: a P, with the dot of the tract D, in the middle of the spindle. The air goes all the way around it, and a small ring
// takes the place of each end line. The thin rings have her own color, which shifts with the theme (audio/switch.css).
// With move, the P folds into the two end lines, the folds close and open once, and the P comes back. It rests as drawn.
// Small copies, as on the voice button, have a heavier P that stands clear of the rings behind it.
function pavane({move=false,bowl:round=8,stem=10,thin=2.6,bold=8,dot=6,clear=0}={}){
  const X=45, Y=25.5, R=13.5, B=X+7.5, END=80, k=.5523;
  const line=p=>'M'+p[0].map(F).join(' ')+'C'+p.slice(1).flat().map(F).join(' ');
  // Half of an ellipse: the back of a ring, or its front.
  const half=(y,a,b,s)=>line([[56-a,y],[56-a,y+s*b*k],[56-a*k,y+s*b],[56,y+s*b],[56+a*k,y+s*b],[56+a,y+s*b*k],[56+a,y]]);
  const bowl=line([[X,Y],[X,Y],[B,Y],[B,Y],[B+R*k,Y],[B+R,Y+R-R*k],[B+R,Y+R],[B+R,Y+R+R*k],[B+R*k,Y+2*R],[B,Y+2*R],[B,Y+2*R],[X,Y+2*R],[X,Y+2*R]]);
  const flat=line([[44,8],[44,8],[62,8],[62,8],[65,8],[68,8],[68,8],[68,8],[65,8],[62,8],[62,8],[44,8],[44,8]]);
  // Each part has three states: the P, the open spindle and the closed one.
  const DUR='4.6s', EASE='.45 0 .55 1';
  const steps=(name,[p,open,shut])=>`<animate attributeName="${name}" begin="pavaneTurn.begin" dur="${DUR}" calcMode="spline" keyTimes="0;.22;.38;.56;.66;1" keySplines="${Array(5).fill(EASE).join(';')}" values="${[p,open,shut,open,open,p].join(';')}"/>`;
  // What only the P has comes last and leaves first.
  const late=(name,v)=>`<animate attributeName="${name}" begin="pavaneTurn.begin" dur="${DUR}" keyTimes="0;.05;.94;1" values="${v};0;0;${v}"/>`;
  const el=(tag,still,states,more='')=>`<${tag} ${still}${Object.entries(states).map(([n,v])=>` ${n}="${v[0]}"`).join('')}`+(move?`>${Object.entries(states).map(([n,v])=>steps(n,v)).join('')}${more}</${tag}>`:'/>');
  const stroke=(c,w)=>`stroke="var(--logo-${c})" stroke-width="${w}"`;
  // The rings stay where they are in the spindle, so only the P moves among them.
  const halves=s=>[0,1,2,4,5,6,3].map(i=>{
    const y=92-14*i, end=i%6===0, w=end?13:swing[i], at=(a,b)=>half(y,a,b,s), shut=at(12,1.5);
    return end?el('path','stroke="var(--logo-ring)"',{d:[at(w,w*.27),shut,shut],'stroke-width':[thin,0,0]})
      :el('path',stroke(...i===3?['tongue',bold]:['ring',thin]),{d:[at(w,w*.27),at(w,w*.27),shut]});
  }).join('');
    const a=-.72, dx=F(B+R*Math.cos(a)), dy=F(Y+R+R*Math.sin(a));
  const disc=(v,c)=>`<circle cx="${dx}" cy="${dy}" r="${v}" fill="var(--logo-${c})"${move?`>${late('r',v)}</circle>`:'/>'}`;
  return '<g fill="none" stroke-linecap="round" stroke-linejoin="round">'+halves(-1)+
    (move?`<path d="${bowl}" ${stroke('wall',8)}><animate id="pavaneTurn" attributeName="stroke-opacity" begin="indefinite" dur="${DUR}" values="1;1"/>${steps('d',[bowl,flat,flat])}${steps('stroke-width',[8,9,9])}</path>`:`${clear?`<path d="M${X} ${END}L${X} ${Y}${bowl}" ${stroke('paper',stem+2*clear)}/>`:''}<path d="${bowl}" ${stroke('wall',round)}/>`)+
    el('path','stroke="var(--logo-wall)"',{d:[`M${X} ${Y}L${X} ${END}`,'M44 92L68 92','M44 92L68 92'],'stroke-width':[stem,9,9]})+
    // The dot sits on the P, and the front of the rings goes over both.
    disc(dot+2.6,'paper')+disc(dot,'dot')+halves(1)+'</g>';
}
const SMALL={bowl:9.5,stem:13.5,thin:2.2,bold:6,dot:7.5,clear:2};
// One symbol for each area, in the manner of the small tract: a heavy blue structure, thin amber traces, one bold red part.
// They are drawings, not model output.
const symbols=(()=>{
  const p=(d,c,w)=>`<path d="${d}" stroke="var(--logo-${c})" stroke-width="${w}"/>`;
  const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="var(--logo-${c})"/>`;
  const g=body=>`<g fill="none" stroke-linecap="round" stroke-linejoin="round">${body}</g>`;
  // Pitch over two phrases. The amber lines are the same melody with a smaller range.
  const pitch=k=>curve([[7,58],[19,46],[31,18],[43,30],[55,60],[67,50],[80,24],[92,38],[106,66]].map(([x,y])=>[x,52+(y-52)*k]));
  const rise=k=>curve([[7,90],[13,63],[24,43],[39,25],[55,17],[73,21],[89,33],[106,54]].map(([x,y])=>[x,90-(90-y)*k]));
  return {
    ipa:vowels(),
    prosody:g([.15,.45,.75].map(k=>p(pitch(k),'dot',2.6)).join('')+p('M7 91H49M64 91H106','wall',8)+p(pitch(1),'tongue',8)),
    // What a listener says: a speech bubble with a pitch line in it.
    feedback:g(p('M30 46C40 24 50 24 57 40S76 54 84 32','dot',2.6)+p('M14 9H99V69H48L26 92V69H14Z','wall',8))+dot(57,40,10,'tongue'),
    // A globe with one language chosen.
    languages:g(p('M56 7C36 24 36 76 56 93M56 7C76 24 76 76 56 93M14 50H98','dot',2.6)+'<circle cx="56" cy="50" r="43" stroke="var(--logo-wall)" stroke-width="8"/>')+dot(41,38,10,'tongue'),
    // Three sensors on a rising tongue. The amber lines are its earlier positions.
    ema:g([.4,.6,.8].map(k=>p(rise(k),'dot',2.6)).join('')+p(rise(1),'wall',8))+[[24,43],[55,17],[89,33]].map(([x,y])=>dot(x,y,10,'tongue')).join(''),
    voices:spindle(),
    // A gestural score: overlapping gestures on their tiers.
    experiments:g(p('M27 21H106M27 50H106M27 79H106','dot',2.6)+p('M7 8V92','wall',8)+p('M34 21H60M80 79H98','tongue',15)+p('M52 50H86','wall',15))
  };
})();
const YBOX='0 0 113 100';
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
module.exports={tract,tongue,settling,symbols,TBOX,phase,K,START,DBOX,SBOX};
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
  between('nav.js','/*symbols*/','/*end*/','{tract:\''+signature+'\''+Object.entries(symbols).map(([k,v])=>`,\n    ${k}:'<svg class="signature" viewBox="${YBOX}" aria-hidden="true">${v}</svg>'`).join('')+'}');
  for(const k in symbols){
    put(`brand/${k}.svg`,file(YBOX,symbols[k]));
    between('index.html',`<!--${k}-->`,'<!--end-->',`<svg class="symbol" viewBox="${YBOX}" aria-hidden="true">${symbols[k]}</svg>`);
  }
  put('brand/pavane.svg',file(YBOX,pavane()).replace('--logo-dot:#c07729','--logo-ring:#006361;--logo-dot:#c07729').replace('--logo-dot:#ffca74','--logo-ring:#bfd069;--logo-dot:#ffca74'));
  // The page about the voices. The other two have the spindle in their own colors.
  for(const [k,body] of [['pavane',pavane({move:true})],['pt',spindle()],['vtl',spindle()]])
    between('voices/index.html',`<!--${k}-->`,'<!--end-->',`<svg class="symbol" viewBox="${YBOX}" aria-hidden="true">${body}</svg>`);
  // The voice button. Pink Trombone and VocalTractLab share the spindle, and audio/switch.css gives it their colors.
  between('audio/switch.js','/*marks*/','/*end*/',`{spindle:'<svg class="symbol" viewBox="${YBOX}" aria-hidden="true">${spindle()}</svg>',\n    pavane:'<svg class="symbol" viewBox="${YBOX}" aria-hidden="true">${pavane(SMALL)}</svg>'}`);
  between('nav.js','/*logo*/','/*end*/',"'"+mark+"'");
  between('embed/index.html','<!--logo-->','<!--end-->',mark);
  between('embed/index.html','<!--pavane-->','<!--end-->',`<svg class="symbol" viewBox="${YBOX}" aria-hidden="true">${pavane(SMALL)}</svg>`);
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

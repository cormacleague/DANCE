'use strict';
// Drawing shared by the vowel and consonant charts.
const place=s=>s<66?'pharynx':s<72?'top of the pharynx':s<85?'soft palate':s<92?'back of the hard palate':'hard palate';
// The dashed line shows `rest`, or the neutral posture if none is given.
function tractView(svg,tract,posture,rest=Geometry.shape({...Geometry.neutral,extension:Math.round(posture.extension)}),note='Dashed: neutral posture',{nose=0,teeth=false}={}){
  const xy=(x,y)=>[(118+2.86*x).toFixed(1),(303+2.86*y).toFixed(1)];
  const rows=tract.rows, hi=rows.map(r=>xy(r.x,r.y)), lo=rows.map(r=>xy(r.lx,r.ly)), dashed=rest.rows.map(r=>xy(r.lx,r.ly));
  const front=rows.findIndex(r=>r.wall>=151), lip=rows.findIndex(r=>r.wall>=157), top=hi.at(-1), mid=lo[front];
  const path=(a,attrs)=>'<path d="M'+a.join(' L')+'" '+attrs+'/>', label=(x,y,s)=>'<text x="'+x+'" y="'+y+'">'+s+'</text>';
  // Keep the label inside the tongue in every posture.
  const deep=rows.find(r=>r.wall>=66), len=Math.hypot(deep.lx-deep.x,deep.ly-deep.y)||1;
  const within=xy(deep.lx+20*(deep.lx-deep.x)/len,deep.ly+20*(deep.ly-deep.y)/len);
  // The nose is a sign that air can pass there, not a modeled shape. `nose` runs from 0 to 1.
  const inlet=xy(rows[17].x,rows[17].y),tooth=hi[rows.findIndex(r=>r.wall>=157)];
  const extra=(nose>.02?'<path d="M'+inlet+' Q'+(+inlet[0]+4)+' 12 '+(+inlet[0]+60)+' 12 H'+top[0]+'" fill="none" stroke="var(--air)" stroke-width="'+(10*nose).toFixed(1)+'"/>'+label(+top[0]+8,17,'Nose'):'')+
    (teeth?'<path d="M'+(tooth[0]-5)+' '+tooth[1]+'h10l-3 15h-4Z" fill="var(--surface)" stroke="var(--ink)" stroke-width="1.5"/>':'');
  svg.innerHTML=
    '<path d="M118 66 Q190 12 283 22 L'+top[0]+' 22 L'+top+' L'+hi.slice(0,-1).reverse().join(' L')+' L76 300 L76 134 Q77 99 118 66" fill="var(--bone)"/>'+
    '<path d="M'+lo.slice(0,front+1).join(' L')+' Q'+(mid[0]-10)+' '+(+mid[1]+45)+' 274 '+(178+4*posture.jaw)+' Q184 208 '+(+lo[0][0]+36)+' 301 Z" fill="var(--tissue)" opacity=".85"/>'+
    path([...hi,...lo.slice().reverse()],'fill="var(--air)"')+path(hi,'fill="none" stroke="var(--ink)" stroke-width="3"')+
    path(lo,'fill="none" stroke="var(--rose,#973f56)" stroke-width="3"')+path(dashed,'fill="none" stroke="var(--mute)" stroke-width="1.5" stroke-dasharray="4 4"')+
    path([hi[lip],top],'stroke="var(--rose,#a54253)" stroke-width="6"')+path(lo.slice(lip),'fill="none" stroke="var(--rose,#a54253)" stroke-width="6" stroke-linejoin="round"')+
    label(250,36,'Palate')+'<text text-anchor="middle" x="'+within[0]+'" y="'+within[1]+'">Tongue</text>'+label(100,320,'Glottis')+label(290,300,note)+extra;
}

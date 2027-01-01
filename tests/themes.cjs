'use strict';
// Checks the colors in theme.css: text contrast in every theme, and stricter rules for the two high-contrast themes.
const fs=require('fs'),path=require('path'),assert=require('assert/strict');
const root=path.join(__dirname,'..'),css=fs.readFileSync(path.join(root,'theme.css'),'utf8'),js=fs.readFileSync(path.join(root,'theme.js'),'utf8');
const themes=Object.fromEntries([...css.matchAll(/:root\[data-theme="([\w-]+)"\] \{([^}]*)\}/g)].map(([,id,body])=>
  [id,Object.fromEntries([...body.matchAll(/--([\w-]+):(#[0-9a-f]+)/g)].map(([,k,v])=>[k,v.length===4?'#'+[...v.slice(1)].map(c=>c+c).join(''):v]))]));
const linear=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4);
const light=h=>{const [r,g,b]=linear(h);return .2126*r+.7152*g+.0722*b};
const contrast=(a,b)=>{const [x,y]=[light(a),light(b)].sort((p,q)=>q-p);return (x+.05)/(y+.05)}; // WCAG 2
// Simulated color blindness at full severity: Machado et al. (2009), doi 10.1109/TVCG.2009.113. Distance in OKLab, times 100.
const sight={normal:[[1,0,0],[0,1,0],[0,0,1]],
  protan:[[.152286,1.052583,-.204868],[.114503,.786281,.099216],[-.003882,-.048116,1.051998]],
  deutan:[[.367322,.860646,-.227968],[.280085,.672501,.047413],[-.01182,.04294,.968881]],
  tritan:[[1.255528,-.076749,-.178779],[-.078411,.930809,.147602],[.004733,.691367,.3039]]};
function lab(hex,kind){
  const c=linear(hex),[r,g,b]=sight[kind].map(m=>Math.max(0,m[0]*c[0]+m[1]*c[1]+m[2]*c[2]));
  const l=Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b),m=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b),s=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b);
  return [.2104542553*l+.793617785*m-.0040720468*s,1.9779984951*l-2.428592205*m+.4505937099*s,.0259040371*l+.7827717662*m-.808675766*s];
}
const apart=(a,b,kind)=>{const p=lab(a,kind),q=lab(b,kind);return 100*Math.hypot(...p.map((x,i)=>x-q[i]))};

// The menu: six standard themes, then the high-contrast pair. Ids never change, so saved choices survive a rename.
const names=Object.fromEntries([...js.slice(js.indexOf('const names'),js.indexOf('};')).matchAll(/'?([\w-]+)'?:'([^']+)'/g)].map(m=>[m[1],m[2]]));
assert.deepEqual(names,{default:'Alpine Slate',aqua:'Aqua Splash',warm:'Coastal Dune',sage:'Desert Sage',earth:'Red Earth',dark:'Spectral Reef',
  contrast:'High Contrast Light','contrast-dark':'High Contrast Dark'});
assert.deepEqual(Object.keys(names).sort(),Object.keys(themes).sort());
for(const id in themes){
  const t=themes[id];
  for(const on of ['paper','surface','soft'])for(const text of ['ink','mute'])assert(contrast(t[text],t[on])>=4.5,id+' '+text+' on '+on);
  assert(contrast(t['on-action'],t.action)>=4.5&&contrast(t['on-action'],t.pressed)>=4.5,id+' buttons');
}
const tracks=['accent','rose','violet','blue','gold'],sensors=['s-ul','s-ll','s-jaw','s-tt','s-tb','s-td','s-tr'];
for(const id of ['contrast','contrast-dark']){
  const t=themes[id],page=id==='contrast'?'#ffffff':'#000000',out=[];
  for(const on of ['paper','surface','soft'])assert.equal(t[on],page,id+' '+on);
  assert.equal(t.ink,id==='contrast'?'#000000':'#ffffff');
  for(const k of ['ink','mute','action',...tracks])assert(contrast(t[k],page)>=7,id+' '+k+' '+contrast(t[k],page));
  for(const [k,on] of [['ink','highlight'],['gold','highlight'],['ink','hover'],['accent','hover']])assert(contrast(t[k],t[on])>=7,id+' '+k+' on '+on+' '+contrast(t[k],t[on]));
  for(const k of [...sensors,'focus','jaw','lips','target','off'])assert(contrast(t[k],page)>=4.5,id+' '+k+' '+contrast(t[k],page));
  for(const k of ['grid','zero'])assert(contrast(t[k],page)>=3,id+' '+k);
  for(const k of ['ink','accent','rose','jaw'])for(const on of ['air','tissue'])assert(contrast(t[k],t[on])>=3,id+' '+k+' on '+on+' '+contrast(t[k],t[on]));
  for(const [what,set] of [['tracks',tracks],['sensors',sensors]]){
    let least=[Infinity];
    for(const kind in sight)set.forEach((a,i)=>set.slice(i+1).forEach(b=>{const d=apart(t[a],t[b],kind);if(d<least[0])least=[d,a+'/'+b,kind]}));
    assert(least[0]>=8,id+' '+what+' '+least);out.push(what+' '+least[0].toFixed(1));
  }
  console.log(names[id]+': '+out.join(', ')+' apart at least; tracks '+Math.min(...tracks.map(k=>contrast(t[k],page))).toFixed(1)+':1');
}
// The three voices of the sound panel (audio/switch.css) have colors of their own, and PAVANE's change with the theme. Their text must stay readable in every theme.
const panel=fs.readFileSync(path.join(root,'audio/switch.css'),'utf8'),full=h=>h.length===4?'#'+[...h.slice(1)].map(c=>c+c).join(''):h;
// What a browser would show: later and more exact rules win, then variables and mixes are worked out.
function worn(id,voice){
  const v={...themes[id]};
  for(const rule of [':root',':root[data-theme='+id+']','[data-voice]','[data-voice='+voice+']',':root[data-theme='+id+'] [data-voice='+voice+']']){
    const at=panel.indexOf('\n'+rule+'{');if(at<0)continue;
    for(const part of panel.slice(at+rule.length+2).split('}')[0].split(';')){const m=/^\s*--([\w-]+):(.+)$/.exec(part);if(m)v[m[1]]=m[2].trim()}
  }
  const value=x=>{
    let m;
    if(/^#[0-9a-f]+$/.test(x))return full(x);
    if(m=/^var\(--([\w-]+)(?:,(.+))?\)$/.exec(x)){assert(v[m[1]]||m[2],id+' '+voice+': '+x);return value(v[m[1]]||m[2])}
    if(m=/^color-mix\(in srgb,(.+?\)|#\w+) (\d+)%,(.+)\)$/.exec(x)){
      const [a,b]=[value(m[1]),value(m[3])],w=m[2]/100;
      return '#'+[1,3,5].map(i=>Math.round(w*parseInt(a.slice(i,i+2),16)+(1-w)*parseInt(b.slice(i,i+2),16)).toString(16).padStart(2,'0')).join('');
    }
    throw Error(id+' '+voice+': cannot read '+x);
  };
  return k=>value(v[k]);
}
const rings=new Set;
for(const id in themes)for(const voice of ['pt','vtl','pavane']){
  const v=worn(id,voice),least=id.startsWith('contrast')?7:4.5;
  assert(contrast(v('on-voice'),v('voice'))>=least,id+' '+voice+' switch');assert(contrast(themes[id].ink,v('voice-soft'))>=7,id+' '+voice+' panel');
  assert(contrast(v('voice-edge'),v('voice-soft'))>=3&&contrast(v('voice'),themes[id].surface)>=3,id+' '+voice+' edge');
  if(voice==='pavane'){assert(contrast(v('logo-ring'),v('voice-soft'))>=3,id+' rings');rings.add(v('logo-ring'))}
}
assert.equal(rings.size,Object.keys(themes).length,'PAVANE has a color of her own in every theme');
console.log('PASS themes: names, order, text contrast, track contrast and color-blind separation, and the three voices');

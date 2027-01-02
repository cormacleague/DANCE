'use strict';
// The globe and family tree cover every language of the vocal tract page, and the globe draws land where there is land.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8'),M=require('../languages/data.js'),G=require('../languages/globe.js');
const menu=[.../<select id="language"[^]*?<\/select>/.exec(read('gl04/index.html'))[0].matchAll(/value="(\w+)"[^>]*>([^<]+)</g)].map(m=>[m[1],m[2]]);
assert.deepEqual(M.languages.map(l=>[l.id,l.name]),menu,'Add a new language to languages/build.cjs too');
assert.equal(new Set(M.languages.map(l=>l.code)).size,menu.length);
for(const l of M.languages){assert.equal(l.line[0],l.family,l.name);assert(l.branch===null||l.line.includes(l.branch),l.name);assert(Object.hasOwn(M.world.areas,l.area),l.name)}
assert.deepEqual(M.languages.filter(l=>l.moved).map(l=>[l.id,l.moved]),[['en','the middle of the United States'],['pt','São Paulo'],['es','Mexico City']]);for(const l of M.languages.filter(l=>l.moved))assert(read('docs/languages.md').includes(l.moved)&&read('languages/index.html').includes(l.moved));
const sum=o=>Object.values(o).reduce((a,b)=>a+b,0);
assert.equal(sum(M.world.areas),M.world.languages);assert(sum(M.world.largest)<M.world.languages);

// Turning: the chosen place faces the viewer, north stays up, and east stays right.
const close=(a,b)=>a.forEach((x,i)=>assert(Math.abs(x-b[i])<1e-9,a+' '+b));
for(const [lon,lat] of [[0,0],[35,25],[-155.4,19.6],[176.5,-38.3],[10,90]])close(G.turner(lon,lat)(G.ball(lon,lat)),[0,0,1]);
assert(G.turner(20,10)(G.ball(20,40))[1]<0);assert(G.turner(20,10)(G.ball(40,10))[0]>0);

// Fill the shapes as the canvas does (even-odd), with arcs as short steps, and ask what is at places we know, from many sides.
const coast=M.land.map(p=>p.map(G.unpack));
const flat=shape=>shape.flatMap(p=>{if(p.from==null)return [p];const n=Math.max(2,Math.ceil(Math.abs(p.to-p.from)/.005));return Array.from({length:n+1},(_,i)=>{const a=p.from+(p.to-p.from)*i/n;return [Math.cos(a),Math.sin(a)]})});
const crossings=(poly,x,y)=>{let n=0;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])n++}return n};
const LAND={Sahara:[10,23],Amazon:[-60,-5],Australia:[134,-25],Siberia:[100,62],Chukotka:[178,67.5],Greenland:[-40,72],Antarctica:[90,-80],'South Pole':[0,-89],Kansas:[-98,38],India:[78,22],Madagascar:[46.5,-19]};
const SEA={'North Pole':[0,89],Pacific:[-140,0],Atlantic:[-35,30],'Indian Ocean':[80,-30],'Southern Ocean':[0,-60],Caspian:[51,42],'Bering Sea':[-178,58],'South Pacific':[-120,-45]};
let looked=0;
for(let lon=-180;lon<180;lon+=20)for(let lat=-90;lat<=90;lat+=15){
  const turn=G.turner(lon+.37,Math.max(-90,Math.min(90,lat+.21))),shapes=coast.flatMap(rings=>G.visible(rings.map(r=>r.map(turn)))).map(flat);
  for(const [places,land] of [[LAND,1],[SEA,0]])for(const [name,at] of Object.entries(places)){
    const [x,y,z]=turn(G.ball(...at));if(z<.1)continue;
    assert.equal(shapes.reduce((n,s)=>n+crossings(s,x,y),0)%2,land,name+' seen from '+lon+', '+lat);looked++;
  }
}
// The outline has no straight seams: no step between neighbors is long.
const shores=M.land.flat().flatMap(G.shore);
for(const line of shores)for(let i=1;i<line.length;i++)assert(Math.hypot(...line[i].map((x,k)=>x-line[i-1][k]))<.25);
console.log('PASS '+menu.length+' languages on the globe and in the tree, and land and sea at '+looked+' views of known places');

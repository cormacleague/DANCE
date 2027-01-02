'use strict';
// Writes languages/data.js. Run: node languages/build.cjs languages.csv values.csv land-110m.json
// The first two are from Glottolog 5.1, https://github.com/glottolog/glottolog-cldf/tree/v5.1/cldf. The third is from the npm package
// world-atlas 2.0.2, which takes its coastlines from Natural Earth. To add a language, add a line to LANGUAGES and run this again.
const SUMS=['b5cb2e35d74d97d590469d3a219e16dd93629adf1e247c25a3da27327758c5e7','406ca06f38588272b1e9b2f253d0d6c82b521ef00e011868bbf3c979d8480410','ead5f68119c49a9250902e7da303bcb209341bbb8fefe7369a439b48b704658a'];
const fs=require('node:fs'),crypto=require('node:crypto'),files=process.argv.slice(2,5).map(f=>fs.readFileSync(f));
files.forEach((f,i)=>{if(crypto.createHash('sha256').update(f).digest('hex')!==SUMS[i])throw Error('Not the expected version of file '+(i+1))});
// Code on the site, name on the site, Glottocode, and the branch to show between the family and the language. The branch is our choice from Glottolog's path.
const LANGUAGES=[['ar','Arabic','stan1318','Semitic'],['hy','Armenian','nucl1235','Eastern-Western Armenian'],['eu','Basque','basq1248',null],['zh','Chinese','mand1415','Sinitic'],['da','Danish','dani1285','Germanic'],['din','Dinka','dink1262','Western Nilotic'],['en','English','stan1293','Germanic'],['et','Estonian','esto1258','Finnic'],['eve','Even','even1260','Ewenic'],['fi','Finnish','finn1318','Finnic'],['fr','French','stan1290','Romance'],
  ['ka','Georgian','nucl1302','Georgian-Zan'],['de','German','stan1295','Germanic'],['el','Greek','mode1248','Greek'],['kl','Greenlandic','kala1399','Inuit'],['gn','Guaraní','para1311','Tupi-Guarani'],['hts','Hadza','hadz1240',null],['ht','Haitian Creole','hait1244','Romance'],['haw','Hawaiian','hawa1245','Polynesian'],['hi','Hindi','hind1269','Indo-Aryan'],['id','Indonesian','indo1316','Malayic'],['ga','Irish','iris1253','Celtic'],['it','Italian','ital1282','Romance'],['ja','Japanese','nucl1643','Japanesic'],
  ['kbd','Kabardian','kaba1278','Circassian'],['kk','Kazakh','kaza1248','Kipchak'],['quc','K’iche’','kich1262','Core Quichean'],['ko','Korean','kore1280',null],['mi','Māori','maor1246','Polynesian'],['arn','Mapudungun','mapu1245',null],['moh','Mohawk','moha1258','Northern Iroquoian'],['mn','Mongolian','halh1238','Mongolic'],['ngu','Nahuatl','guer1241','Southern Uto-Aztecan'],['nv','Navajo','nava1243','Athabaskan'],['yuw','Nungon','yaum1237','Finisterre-Huon'],['pjt','Pitjantjatjara','pitj1243','Wati'],['pl','Polish','poli1260','Slavic'],['pt','Portuguese','port1283','Romance'],['qu','Quechua','sout2991','Southern Quechua'],['ru','Russian','russ1263','Slavic'],
  ['es','Spanish','stan1288','Romance'],['sw','Swahili','swah1253','Narrow Bantu'],['tl','Tagalog','taga1270','Greater Central Philippine'],['ta','Tamil','tami1289','Tamil-Kannada'],['shi','Tashlhiyt Berber','tach1250','Berber'],['th','Thai','thai1261','Southwestern Tai'],['tpi','Tok Pisin','tokp1240','Germanic'],['trq','Triqui','sanm1298','Mixtecan'],['tr','Turkish','nucl1301','Oghuz'],['vi','Vietnamese','viet1252','Vietic'],['xh','Xhosa','xhos1239','Narrow Bantu'],['yo','Yoruba','yoru1245','Yoruboid']];
// Dots that we moved from Glottolog's point, because the model follows an accent of the Americas: the place, longitude, latitude.
const MOVED={en:['the middle of the United States',-98.6,39.8],es:['Mexico City',-99.1,19.4],pt:['São Paulo',-46.6,-23.5]};
function csv(text){
  const rows=[];let row=[],cell='',quoted=false;
  for(let i=0;i<text.length;i++){const c=text[i];
    if(quoted){if(c!=='"')cell+=c;else if(text[i+1]==='"'){cell+='"';i++}else quoted=false}
    else if(c==='"')quoted=true;else if(c===','){row.push(cell);cell=''}
    else if(c==='\n'){row.push(cell.replace(/\r$/,''));rows.push(row);row=[];cell=''}else cell+=c}
  const [head,...rest]=rows;return rest.map(r=>Object.fromEntries(head.map((h,i)=>[h,r[i]])));
}
const entries=new Map(csv(files[0].toString('utf8')).map(r=>[r.ID,r])),path=new Map(),spoken=[];
for(const r of csv(files[1].toString('utf8'))){
  if(r.Parameter_ID==='classification')path.set(r.Language_ID,r.Value.split('/').filter(Boolean));
  if(r.Parameter_ID==='category'&&r.Value==='Spoken_L1_Language')spoken.push(entries.get(r.Language_ID));
}
const languages=LANGUAGES.map(([id,name,code,branch])=>{
  const e=entries.get(code),line=path.get(code)?.map(g=>entries.get(g).Name)??(e.Family_ID?[]:[name+' (isolate)']); // Glottolog gives no levels for a language without known relatives.
  if(!e||branch&&!line.includes(branch))throw Error(name+': '+line);
  return {id,name,code,family:line[0],branch,line,area:e.Macroarea,at:MOVED[id]?.slice(1)??[+(+e.Longitude).toFixed(1),+(+e.Latitude).toFixed(1)],...(MOVED[id]&&{moved:MOVED[id][0]})};
});
// How the languages of the world that people learn as a first language divide, by area and by family.
const count=f=>{const n={};for(const r of spoken){const k=f(r);n[k]=(n[k]??0)+1}return Object.entries(n).sort((a,b)=>b[1]-a[1])};
const areas=count(r=>r.Macroarea),families=count(r=>r.Family_ID?entries.get(r.Family_ID).Name:'\u0000'+r.ID);
const world={languages:spoken.length,families:families.length,areas:Object.fromEntries(areas),largest:Object.fromEntries(families.slice(0,6))};
// Coastlines: rings of longitude and latitude in tenths of a degree, each stored as steps from the point before.
const topo=JSON.parse(files[2]),{scale:[sx,sy],translate:[tx,ty]}=topo.transform;
const arcs=topo.arcs.map(a=>{let x=0,y=0;return a.map(([dx,dy])=>[(x+=dx)*sx+tx,(y+=dy)*sy+ty])});
const ring=list=>{const out=[];for(const i of list){const a=i<0?[...arcs[~i]].reverse():arcs[i];out.push(...(out.length?a.slice(1):a))}return out};
const land=topo.objects.land.geometries.flatMap(g=>g.arcs).map(p=>p.map(r=>{let px=0,py=0;return ring(r).flatMap(([x,y])=>{const a=Math.round(x*10),b=Math.round(y*10),d=[a-px,b-py];px=a;py=b;return d})}));
fs.writeFileSync(__dirname+'/data.js',`// Where the languages of the vocal tract page are from and how they are related: Glottolog 5.1 (Hammarström, Forkel, Haspelmath & Bank 2024),
// https://glottolog.org, under Creative Commons Attribution 4.0, https://creativecommons.org/licenses/by/4.0/. Changed: reduced to these languages and to counts, and the dots marked moved are ours.
// Coastlines: Natural Earth, https://www.naturalearthdata.com, in the public domain, through world-atlas by Michael Bostock.
// Written by languages/build.cjs.
const LanguageMap={languages:[\n${languages.map(l=>JSON.stringify(l)).join(',\n')}],\nworld:${JSON.stringify(world)},\nland:${JSON.stringify(land)}};\nif(typeof module!=='undefined')module.exports=LanguageMap;\n`);
console.log(languages.length+' languages in '+new Set(languages.map(l=>l.family)).size+' families; the world has '+world.languages+' in '+world.families,JSON.stringify(world.areas),JSON.stringify(world.largest));

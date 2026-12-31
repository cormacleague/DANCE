'use strict';
// Checks Estonian spelling, vowels, its three lengths, and pitch. Numbers and sources: docs/text.md, docs/vowels.md and docs/pitch.md.
// It says nothing about how the words sound to a listener.
const {assert,P,near,make,vowels,words}=require('./spoken.cjs');
const read=w=>P.estonian(w).map(x=>x.ipa??x);
// The first reading, and the overlong one where spelling allows both.
const list={sada:['ˈsɑ.tɑ'],saada:['ˈsɑː.tɑ','ˈsɑːː.tɑ'],kabi:['ˈkɑ.pi'],kapi:['ˈkɑp.pi'],kappi:['ˈkɑpː.pi'],kala:['ˈkɑ.lɑ'],kalla:['ˈkɑl.lɑ','ˈkɑlː.lɑ'],lehma:['ˈleh.mɑ','ˈlehː.mɑ'],koera:['ˈkoe̯.rɑ','ˈkoe̯ː.rɑ'],
  kool:['koːːl'],linn:['linː'],'õun':['ɤu̯ːn'],'öö':['øːː'],paat:['pɑːtː'],midagi:['ˈmi.tɑ.ki'],esimene:['ˈe.siˌme.ne'],'lõpetatigi':['ˈlɤp.peˌtɑt.ti.ki'],mesilasse:['ˈme.siˌlɑs.se'],'värviliste':['ˈvær.viˌlis.te','ˈværː.viˌlis.te'],
  rongile:['ˈroŋ.ki.le','ˈroŋː.ki.le'],eelmine:['ˈeːl.mi.ne','ˈeːːl.mi.ne'],Ameerika:['ɑˈmeː.ri.kɑ','ɑˈmeːː.ri.kɑ'],'välismaa':['ˈvæ.lisˌmɑːː'],'jõusaal':['ˈjɤu̯ːˌsɑːːl'],'šokolaad':['ˌʃok.koˈlɑːːt'],'aitäh':['ɑi̯ˈtæhː'],
  'pea-aegu':['ˈpeɑ̯ːˌɑe̯.ku'],'`kooli':['ˈkoːː.li'],'Tšehhi':['ˈt͡ʃeh.hi','ˈt͡ʃehː.hi']};
for(const [w,all] of Object.entries(list)){assert.deepEqual(read(w).map(x=>x.normalize('NFD')),all.map(x=>x.normalize('NFD')),w);for(const x of all)assert.equal(P.write(P.read(x,'et')),x,w+' read back')}
assert.deepEqual(P.estonian('saada').map(x=>x.label),['Long','Overlong']);
for(const [typed,x] of [['kɑlːɑ','kɑl.lɑ'],['kɑlːːɑ','kɑlː.lɑ'],['sɑːːtɑ','sɑːː.tɑ'],['lehːmɑ','lehː.mɑ']])assert.equal(P.write(P.read(typed,'et')),x,typed);
for(const bad of ['','b','çay','saada-','kaks sõna'])assert.throws(()=>P.estonian(bad),RangeError,bad);
assert.throws(()=>P.read('ˈsɑːː.tɑ','fi'),RangeError);assert.throws(()=>P.read('kɑlːːːɑ','et'),RangeError);
vowels('estonian');
words(Object.values(list).flat(),'et');
// What sounds in a word of two syllables: vowel, closure, vowel (ms), where pitch peaks in the first vowel, and how far it falls there.
const look=ipa=>{const {air,tune}=make(ipa,'et'),[a,b]=air.spans;let on=a[1],end=b[0];while(!air.can[on])on++;while(!air.can[end])end--;
  let last=0;for(let t=b[1];t<air.can.length;t++)last+=!!air.can[t];const top=Math.max(...tune.slice(0,b[1]+80));
  return {long:[end-on+1,b[1]-b[0],last],peak:(tune.indexOf(top)-on)/(end-on),top,fall:top-tune[end]}};
const triple=(x,to,by,what)=>x.long.forEach((v,i)=>to[i]&&near(v,to[i],by,what+' '+i));
const v=['ˈtɑ.tɑ','ˈtɑː.tɑ','ˈtɑːː.tɑ'].map(look),g=['ˈtɑi̯.tɑ','ˈtɑi̯ː.tɑ'].map(look),c=['ˈkɑ.te','ˈkɑt.te','ˈkɑtː.te'].map(look),n=['ˈtɑ.nɑ','ˈtɑn.nɑ','ˈtɑnː.nɑ'].map(look);
[[82,0,112],[144,0,85],[174,0,61]].forEach((to,i)=>triple(v[i],to,8,'vowel, length '+(i+1)));
[[144,0,85],[174,0,61]].forEach((to,i)=>triple(g[i],to,8,'gliding vowel, length '+(i+2)));
[[72,75,98],[67,134,79],[65,200,57]].forEach((to,i)=>triple(c[i],to,15,'stop, length '+(i+1)));
[63,111,147].forEach((to,i)=>near(n[i].long[1],to,6,'nasal, length '+(i+1)));
near(v[0].peak,.85,.1,'peak, short');near(v[1].peak,.85,.1,'peak, long');near(v[2].peak,.3,.06,'peak, overlong');near(v[2].fall,3.1,.6,'fall, overlong');near(v[2].top,3.6,.6,'top');
assert(v[1].fall<1.3&&c[2].peak<c[1].peak-.1,'pitch falls sooner only in overlong words');
console.log('PASS Estonian: '+Object.keys(list).length+' spellings, vowels, lengths '+v.map(x=>x.long[0]+'+'+x.long[2]).join(', ')+' ms, stops '+c.map(x=>x.long[1]).join('/')+' ms, peaks at '+v.map(x=>Math.round(100*x.peak)+'%').join(', ')+', fall '+v[2].fall.toFixed(1));

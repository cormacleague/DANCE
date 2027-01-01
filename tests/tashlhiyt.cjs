'use strict';
// Checks Tashlhiyt Berber spelling, syllables, vowels, timing, breath, words without vowels or voice, and pitch. Numbers and sources: docs/text.md,
// docs/vowels.md and docs/pitch.md. It says nothing about how the words sound to a listener.
const {assert,P,G,near,make,breath,spellings,vowels,words}=require('./spoken.cjs');
const mean=x=>x.reduce((a,b)=>a+b,0)/x.length,plain=s=>s.normalize('NFD').replace(/(.[ʷˤ]?)ː/g,'$1$1').replace(/\u0329/g,'');
const list={tbdgt:'tb̩.dɡ̩t',tftktstt:'tf̩.tk̩.ts̩tː',afrux:'af.ɾuχ',argaz:'aɾ.ɡaz',tammnt:'tam.mn̩t',ifassn:'i.fas.sn̩',ttut:'tːut','akkʷ':'akʷː','iẓi':'i.zˤi',izi:'i.zi','taṣṣa':'tasˤ.sˤa',tislit:'tis.lit','aḥanu':'a.ħa.nu',afus:'a.fus','xʷlan':'χ̩ʷ.lan',kra:'k̩.ɾa',ntl:'n̩.tl̩','fiɣt':'fi.χt̩'};
spellings(list,P.tashlhiyt,'shi');
for(const [a,b] of [['ⵜⴰⵎⴰⵣⵉⵖⵜ','tamaziɣt'],['tamazight','tamaziɣt'],['ⴰⵔⴳⴰⵣ','argaz'],['g-ʷmr','gʷmr']])assert.deepEqual(P.tashlhiyt(a),P.tashlhiyt(b),a);
for(const bad of ['','o','two words','bʷa','vla','ʷa'])assert.throws(()=>P.tashlhiyt(bad),RangeError,bad);
for(const bad of ['tf.tkt','ˈtut','tuːt','tr̩ː','a.i','ʈa'])assert.throws(()=>P.read(bad,'shi'),RangeError,bad);
// Where a native linguist divides words without vowels (Ridouane 2008, Table I; f.kt, s.χf and the rest), and words with other centers (Ridouane 2014, 5).
const divided='ks kst kks tfss kkstt f.kt s.χf fq.qs f.tχ tf.tħ tk.ʃf tʃ.tft tk.kst tχ.tft tf.sχt tqs.sf sfq.qst tfk.tstt ts.sk.ʃft tk.ks.tstt tf.tk.tstt tf.tχ.tstt ts.sk.ʃf.tstt a.man n.ɡa i.flt tʁ.fl ts.kr tb.dɡ tk.ti tb.dɡt tn.dm tu.ɡl tm.dlt tr.kmt fik k.fik tk.fik fnk k.fnk tk.fnk l.klf fl.klf fl.kif'.split(' ');
for(const w of divided)assert.equal(plain(P.write(P.read(w.replace(/\./g,''),'shi'))).replace(/ɾ/g,'r'),w,w);
vowels('berber');
words(['tbdgt','tftktstt','argaz','tammnt','ifassn','taṣṣa','xʷlan','kra','ntl','ttut'].map(w=>list[w]),'shi');
const air=w=>make(P.tashlhiyt(w)[0],'shi').air,shut=w=>{const [a,b]=air(w).spans[0];return b-a},quiet=w=>{const {can}=air(w),a=can.indexOf(true),b=can.indexOf(false,a);return can.indexOf(true,b)-b};
// Ridouane 2014, footnote 1: single and long stops 62 and 168 ms, fricatives 140 and 240. A fricative is timed by the gap that it leaves in the voice.
const stops=[1,2].map(n=>mean([...'tkqbdg'].map(c=>shut('a'+c.repeat(n)+'a')))),hiss=[1,2].map(n=>mean([...'fscx'].map(c=>quiet('a'+c.repeat(n)+'a'))));
[62,168].forEach((x,i)=>near(stops[i],x,10,'stop'));[140,240].forEach((x,i)=>near(hiss[i],x,8,'fricative'));
const puffs=['t','k','q','ṭ'].map(c=>breath(P.tashlhiyt(c+'ala')[0],'shi'));[[50,62],[50,62],[25,35],[8,20]].forEach(([a,b],i)=>assert(puffs[i]>=a&&puffs[i]<=b,'breath '+puffs));
// Hermes et al. 2011: consonants added in front do not move the last one away from the end, whether a vowel or a consonant is the center.
// A center that is a consonant takes about the time of a vowel: 142 and 134 ms from the consonant before to the one after.
const cs=w=>make(P.tashlhiyt(w)[0],'shi').nodes.filter(n=>/^(onset|nucleus|coda)$/.test(n.role)).sort((a,b)=>a.on-b.on),span=(w,last)=>{const x=cs(w),k=x.findLastIndex(c=>c.sound===last);return x.at(-1).on-x[k].on};
const rows=[['fik','kfik','tkfik'],['fnk','kfnk','tkfnk']].map(r=>r.map(w=>span(w,'f')));for(const r of rows)assert(Math.max(...r)-Math.min(...r)<1,'right edge '+r);
near(rows[1][0]/rows[0][0],142/134,.12,'center');
// A word without voice has none anywhere, and no pitch. Its closures all open but for the long one that ends it.
const mute=make(list.tftktstt,'shi');assert(!mute.air.can.some(Boolean)&&!mute.tune);assert(mute.air.spans.length===5);
// Between voiced consonants the voice goes on while the mouth opens, for 30 to 60 ms, and sounds like a short central vowel.
const {run,air:heard}=make(list.tbdgt,'shi'),between=heard.spans.slice(1).map((s,i)=>[heard.spans[i][1],s[0]]).slice(0,3),short=between.map(([a,b])=>heard.can.slice(a,b).filter(Boolean).length);
for(const [i,[a,b]] of between.entries()){assert(short[i]>=30&&short[i]<=60,'short vowel '+short);const [x,y]=G.resonances(run.frames[Math.round((a+b)/2)].areas,2);near(x,470,90,'its F1');near(y,1550,250,'its F2')}
// But not where the tongue stays, as from t to n.
const tn=air('tammnt').spans;assert(tn.at(-1)[1]-tn.at(-1)[0]>90,'t follows n without an opening');
// Rounded consonants open through narrow, rounded lips, and plain ones do not.
const lips=w=>{const {run,nodes}=make(P.tashlhiyt(w)[0],'shi'),n=nodes.find(n=>/^k/.test(n.sound));return Math.min(...run.frames[Math.round(n.on+n.long)].areas.slice(-4))};
assert(lips('akʷal')<lips('akal')/3,'rounding '+lips('akʷal')+' '+lips('akal'));
// The peak is on the last vowel, or the last open center in a word without one.
for(const [w,id] of [['tamaziɣt','V3'],['ifassn','V2'],['tndm','V2'],['argaz','V2'],['tugl','V1']]){
  const {nodes,air,tune}=make(P.tashlhiyt(w)[0],'shi'),v=nodes.find(n=>n.id===id),t=tune.indexOf(Math.max(...tune));assert(t>v.on+20&&t<v.on+320,w+' peaks at '+t);if(!/t$/.test(w))assert(tune[air.can.lastIndexOf(true)]<Math.max(...tune)-2.5,w+' ends low'); // Before voiceless consonants the fall is cut off (as in Röttger et al. 2012).
}
console.log('PASS Tashlhiyt: '+Object.keys(list).length+' spellings, '+divided.length+' divisions into syllables, vowels, stops '+stops.map(Math.round).join('/')+' and fricatives '+hiss.map(Math.round).join('/')+' ms, breath '+puffs.join('/')+' ms, last consonant to end '+rows.map(r=>r.map(Math.round).join('/')).join(' and ')+' ms, short vowels '+short.join('/')+' ms, pitch');

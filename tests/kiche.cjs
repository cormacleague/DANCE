'use strict';
// Checks K'iche' spelling, stress, dropped vowels, vowels, timing, glottal stops, and pitch. Numbers and sources: docs/text.md, docs/vowels.md and
// docs/pitch.md. It says nothing about how the words sound to a listener.
const {assert,P,near,make,breath,spellings,vowels,words}=require('./spoken.cjs');
const mean=x=>x.reduce((a,b)=>a+b,0)/x.length;
// As transcribed by Wood (2020, 2024, 2025), with stress on the last syllable. Some transcriptions there leave out the glottal stop before a first vowel.
const list={"tikö'n":'tiˈkɔʔn',"nab'e":'naˈɓe','säqwäch':'səqˈwət͡ʃ','wakäx':'waˈkəʃ',kintala:'kin.taˈla',kalto:'kalˈto','nïmäläj':'ˈnəm.ləχ',"jë'lïk":'χɛʔˈlɪk',"päjb'äl":'pəχˈɓəl',chanim:'t͡ʃaˈnim',"meb'a'":'meˈɓaʔ',"arko'":'aɾˈkoʔ',"ch'ab'äl":'t͡ʃʼaˈɓəl','chkäch':'t͡ʃkət͡ʃ',
  // Lax vowels dropped before the stress (Campbell 1977, in Wood 2020, Table 4.1). He wrote the ä of the last as a.
  'chïkop':'t͡ʃkop',"tz'ünun":'t͡sʼnun','kümätz':'kmət͡s','sänïk':'snək',
  // Other values of ï (Wood 2025, Table 15), and ä before a glottal stop.
  "b'ï'":'ɓeʔ',"rï'j":'ɾeʔχ',"tz'ï'":'t͡sʼɛʔ',"kïk'":'kikʼ','snïk':'snək',"kä'n":'kaʔn',
  oj:'ʔoχ',ixoq:'iˈʃoq',achi:'aˈt͡ʃi',"q'ëq":'qʼɛq',"xpa'ch":'ʃpaʔt͡ʃ',"k'iche'":'kʼiˈt͡ʃeʔ'};
spellings(list,P.kiche,'quc');
for(const [a,b] of [['K’iche’',"k'iche'"],['chïkop'.normalize('NFD'),'chïkop']])assert.deepEqual(P.kiche(a),P.kiche(b),a);
for(const bad of ['','ñam','two words','pst','vaca'])assert.throws(()=>P.kiche(bad),RangeError,bad);
// Tense vowels stay, and so do lax ones in a closed syllable, at the start of a word, and two syllables from the stress.
for(const [w,x] of [['tikon','tiˈkon'],['säqwäch','səqˈwət͡ʃ'],['ïxoq','ɪˈʃoq'],["k'ächelaj",'kʼə.t͡ʃeˈlaχ']])assert.equal(P.kiche(w)[0],x,w);
vowels('kiche',{i:.045}); // The second formant of [i] is out of reach of this tract: 2283 Hz for 2379.
words(Object.values(list),'quc');
// Wood 2025, Table 13: with stress and before a pause a tense vowel lasts 153 ms, a lax one 133, and a glottalized one 187 to its end, glottal part included.
// A stop of up to 25 ms in the middle of a glottalized vowel is part of it.
const GAP=25,voice=w=>{const {air}=make(P.kiche(w)[0],'quc'),{can,spans}=air,shut=t=>spans.some(([a,b])=>t>=a&&t<b);let best=0,from=-1,last=-99;can.forEach((c,t)=>{if(!c||shut(t))return;if(t-last>GAP)from=t;last=t;best=Math.max(best,t-from+1)});return best};
const frames=[['k','k'],['s','t'],['p','p'],["k'",'q'],["t'","t'"],['k','x'],['k','j'],["tz'","k'"],['ch','ch']];
const long=(v,f=frames)=>mean(f.map(([a,b])=>voice(a+v+b))),t=[...'ieaou'].map(v=>long(v)),l=[...'ïëäöü'].map(v=>long(v)),g=["e'","o'","ö'","ü'","a'"].map(v=>long(v,frames.filter(([,b])=>!/'$/.test(b))));
near(mean(t),153,6,'tense');near(mean(l),133,6,'lax');near(mean(g),187,8,'glottalized');
// A glottalized vowel keeps its voice while the folds press together. A glottal stop that ends the word ends the voice.
for(const w of ["pö't","sü't","k'a'n","mö's","ch'a'k"]){const {air,nodes}=make(P.kiche(w)[0],'quc'),n=nodes.find(n=>n.sound==='ʔ'),a=Math.round(n.on),part=air.can.slice(a,a+60);assert(part.filter(x=>!x).length<=GAP,w+' goes on');const low=Math.min(...air.drive.glottis.slice(a,a+120)),before=air.drive.glottis[a-40];assert(low<before*.8,w+' presses '+low+' '+before)}
for(const w of ["ka'","che'","meb'a'"]){const {air,nodes}=make(P.kiche(w)[0],'quc'),n=nodes.find(n=>n.sound==='ʔ');assert(!air.can.slice(Math.round(n.on)+60).some(Boolean),w+' ends')}
// Ours: short breath after plain stops.
const puffs=['p','t','k','q'].map(c=>breath(P.kiche(c+'am')[0],'quc'));[5,20,35,30].forEach((x,i)=>near(puffs[i],x,5,'breath'));
// Pitch rises into the stressed syllable and ends low.
for(const [w,id] of [['kintala','V3'],['chanim','V2'],['nïmläj','V1'],['wakäx','V2'],['mam','V1']]){const {nodes,air,tune}=make(P.kiche(w)[0],'quc'),v=nodes.find(n=>n.id===id),t=tune.indexOf(Math.max(...tune));assert(t>v.on+20&&t<v.on+360,w+' peaks at '+t+' '+v.on);assert(tune[air.can.lastIndexOf(true)]<Math.max(...tune)-2,w+' ends low')}
console.log('PASS K’iche’: '+Object.keys(list).length+' spellings, vowels, tense/lax/glottalized '+[t,l,g].map(x=>Math.round(mean(x))).join('/')+' ms, breath '+puffs.join('/')+' ms, glottal stops, pitch');

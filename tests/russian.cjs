'use strict';
// Checks Russian spelling with its list of stresses, soft and hard consonants, vowels, lengths, voice and pitch. Numbers and sources: docs/text.md, docs/vowels.md and docs/pitch.md.
// It says nothing about how the words sound to a listener.
const {assert,P,W,V,G,near,make,open,breath,vowels,words}=require('./spoken.cjs'),D=require('../text/russian.js');
const say=(w,d=D)=>P.russian(w,d).map(x=>x.ipa);
// 1. Words. Where a spelling has several readings, all of them.
const list={здравствуйте:['ˈzdras.tvʊj.tʲɪ'],молоко:['mə.ɫɐˈko'],мат:['mat'],мать:['matʲ'],няня:['ˈnʲæ.nʲə'],год:['ɡot'],отдых:['ˈod.dɨx'],счастье:['ˈɕːæsʲ.tʲjɪ'],солнце:['ˈson.t͡sə'],что:['ʂto'],его:['jɪˈvo'],сегодня:['sʲɪˈvo.dʲnʲə'],язык:['jɪˈzɨk'],
  тест:['tɛst'],отель:['ɐˈtɛlʲ'],замок:['ˈza.mək','zɐˈmok'],мука:['ˈmu.kə','mʊˈka'],все:['fsʲe','fsʲɵ'],ёлка:['ˈjɵɫ.kə'],елка:['ˈjɵɫ.kə'],борщ:['borɕː'],люблю:['lʲʊˈblʲu'],учиться:['ʊˈt͡ɕit.t͡sə'],взгляд:['vzɡlʲat'],жизнь:['ʐɨzʲnʲ'],большого:['bɐlʲˈʂo.və'],
  дорогого:['də.rɐˈɡo.və'],много:['ˈmno.ɡə'],мягкий:['ˈmʲa.xkʲɪj'],объект:['ɐˈbjekt'],семья:['sʲɪˈmja'],вообще:['vɐ.ɐpˈɕːe'],искусственный:['ɪˈskus.tvʲɪn.nɨj'],конечно:['kɐˈnʲe.ʂnə'],бог:['box'],сердце:['ˈsʲer.t͡sə']};
const nfd=l=>l.map(x=>x.normalize('NFD'));
for(const [w,all] of Object.entries(list)){assert.deepEqual(nfd(say(w)).sort(),nfd(all).sort(),w);for(const x of all)assert.equal(P.write(P.read(x,'ru')).normalize('NFD'),x.normalize('NFD'),w+' read back')}
assert.deepEqual(P.russian('замок',D).map(x=>x.label).sort(),['за\u0301мок','замо\u0301к']);
assert.deepEqual(say("за'мок"),['ˈza.mək']);assert.deepEqual(say('замо\u0301к',null),['zɐˈmok']);assert.deepEqual(say('ЗАМОК'),say('замок'));
const guess=P.russian('абракадабрина',D);assert.equal(guess.length,6);assert(guess.every(x=>x.guess));assert.equal(guess[0].ipa,'ɐ.brə.kə.dɐˈbrʲi.nə');
for(const bad of ['','moloko','в','ьма','за\'мо\'к','з\'амок','два слова','дом-'])assert.throws(()=>P.russian(bad,D),RangeError,bad);
assert.throws(()=>P.russian('молоко',null),/did not load/);assert.throws(()=>P.read('maɕːːa','ru'),RangeError);
// 2. Vowels, and whole words from start to sound.
vowels('russian');assert.equal(V.russian.length,17);
words(['здравствуйте','молоко','мать','няня','счастье','взгляд','учиться','борщ','мягкий','семья','искусственный'].map(w=>list[w][0]),'ru',40);
// A sample of the list is read, written back and planned.
let n=0;const letters=Object.fromEntries([...'abcdefghijklmnopqrstuvwxyzABCDEFG-'].map((c,i)=>[c,'абвгдеёжзийклмнопрстуфхцчшщъыьэюя-'[i]]));
const blocks=D.text.split('\n'),heads=blocks.map(b=>[.../^.([a-zA-G-]+)/.exec(b)[1]].map(c=>letters[c]).join(''));assert.equal(blocks.length,Math.ceil(D.count/60));
for(let i=0;i<heads.length;i+=13)for(const {ipa,guess} of P.russian(heads[i],D)){assert(!guess,heads[i]);assert.equal(P.write(P.read(ipa,'ru')),ipa,heads[i]);W.graph(P.read(ipa,'ru'),heads[i],'ru');n++}
// 3. Lengths of vowels (ms), averaged over the consonants around them.
const mean=a=>a.reduce((x,y)=>x+y,0)/a.length,kinds=(s,weak,near2,strong)=>{const out=[[],[],[]];for(const c of 'ptkbd')for(const d of 'ptkd'){const x=open(`mə.${c+s+weak}.${d+s+near2}ˈ${c+s+strong}.${d}ə`,'ru');if(x.length===5)[3,2,1].forEach((k,i)=>out[i].push(x[k]))}assert(out[0].length>16);return out.map(mean)};
const hard=kinds('','ə','ɐ','a'),soft=kinds('ʲ','ɪ','ɪ','e');
[112,64,49].forEach((x,i)=>near(hard[i],x,8,'after hard '+i));[132,57,53].forEach((x,i)=>near(soft[i],x,10,'after soft '+i));
// 4. Stops: how long they stay shut between vowels, and their voice at the start of a word.
const shut='ptkbdɡ'.split('').map(c=>{const [a,b]=make('ˈma.'+c+'ə','ru').air.spans[1];return b-a});[103,96,92,78,62,69].forEach((x,i)=>near(shut[i],x,5,'closure '+i));
const late=['p','t','k'].map(c=>breath('ˈ'+c+'a.tə','ru'));[18,20,38].forEach((x,i)=>near(late[i],x,6,'release to voice'));
const early=['b','d','ɡ'].map(c=>{const {air}=make('ˈ'+c+'a.tə','ru');return air.spans[0][1]-air.can.indexOf(true)});[70,75,78].forEach((x,i)=>near(early[i],x,8,'voice before the release'));
// 5. A soft consonant: the tongue starts to rise 20 ms after the closure, and as the consonant ends the second resonance is far higher than in the hard one.
const f2=(x,after=20)=>{const {run,nodes}=make('ˈ'+x+'.tə','ru'),c=nodes.find(n=>n.id==='C1'),t=Math.round(c.on+c.long)+after;return G.resonances(run.frames[t].areas,2)[1]};
for(const c of ['p','b','m','f','v','t','d','n','s','z','k','x','ɫ'])assert(f2(c==='ɫ'?'lʲa':c+'ʲa')-f2(c+'a')>250,c+' '+f2(c+'a'));
for(const c of ['pʲ','mʲ','tʲ','sʲ']){const g=make('ˈ'+c+'a.tə','ru').run.score.gestures.filter(g=>g.id.startsWith('fri1_')),rise=g.find(g=>g.id.endsWith('_place')),close=g.find(g=>/_close$|_slit$/.test(g.id));near(rise.on-close.on,20,1,c+' rises')}
// 6. Pitch peaks as the stressed vowel begins, and ends low.
const peaks=['молоко','матрёшка','сегодня','дом','хорошо','большого'].map(w=>{const y=P.read(say(w)[0],'ru'),k=Math.max(0,y.findIndex(y=>y.stress===1)),{nodes,air,tune}=make(say(w)[0],'ru'),c=nodes.filter(n=>n.role==='onset'&&n.syllable===k).at(-1);
  let on=Math.round(c.on+c.long);while(!air.can[on])on++;assert(tune[air.can.lastIndexOf(true)]<-4.5,w);return tune.indexOf(Math.max(...tune))-on});
assert(peaks.every(p=>p>-100&&p<40),'peaks '+peaks);
// Words of three syllables with stress on the second, against Makarova (2007): where the peak comes in the stressed vowel, then semitones below it.
const shape=['малина','корова','погода','минута','солома','могила'].map(w=>{const {nodes,air,tune}=make(say(w)[0],'ru'),[c2,c3]=['C2','C3'].map(id=>nodes.find(n=>n.id===id)),top=tune.indexOf(Math.max(...tune));let on=Math.round(c2.on+c2.long);while(!air.can[on])on++;
  const off=air.spans.find(s=>s[0]>on+20)?.[0]??Math.round(c3.on+30);return [(top-on)/(off-on),...[air.can.indexOf(true),Math.round(c2.on)+20,on,off,Math.round(c3.on+c3.long),air.can.lastIndexOf(true)].map(t=>tune[t]-tune[top])]});
[.34,-4.3,-1.93,-1,-5.26,-7.45,-9.24].forEach((x,i)=>near(mean(shape.map(s=>s[i])),x,i?.7:.12,'pitch '+i));
const r=l=>l.map(Math.round).join('/');
console.log('PASS Russian: '+Object.keys(list).length+' spellings, '+n+' more planned, vowels '+r(hard)+' and '+r(soft)+' ms, closures '+r(shut)+' ms, voice '+r(late)+' ms after and '+r(early)+' before the release, soft consonants, peaks '+r(peaks)+' ms from the vowel');

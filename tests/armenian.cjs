'use strict';
// Checks Armenian spelling, the list of exceptions, stress, vowels, lengths, and pitch. Numbers and sources: docs/text.md, docs/vowels.md and docs/pitch.md.
// It says nothing about how the words sound to a listener.
const {assert,P,near,make,open,breath,spellings,vowels,words}=require('./spoken.cjs');
const Words=require('../text/armenian.js'),bare=w=>P.armenian(w),look=w=>P.armenian(w,Words);
// By the rules alone.
const list={'դուռ':'dur','տուն':'tun','թութ':'tʰutʰ','ծառ':'t͡sɑr','հաց':'hɑt͡sʰ','քար':'kʰɑɾ','երեխա':'je.ɾeˈχɑ','ոսկի':'vosˈki','խնձոր':'χənˈd͡zoɾ','վկա':'vəˈkɑ','ստանալ':'stɑˈnɑl','մարդ':'mɑɾtʰ','մենք':'meŋkʰ','քսան':'kʰəˈsɑn','պատերազմ':'pɑ.teˈɾɑzm',
  'ճակատ':'t͡ʃɑˈkɑt','ճակատը':'t͡ʃɑˈkɑ.tə','պարտք':'pɑɾtkʰ','կյանք':'kjɑŋkʰ','ձյուն':'d͡zjun','աստղ':'ˈɑs.təʁ','Հայաստան':'hɑ.jɑsˈtɑn','երևան':'je.ɾeˈvɑn','ընկեր':'əŋˈkeɾ','ով':'ov','ճանապարհ':'t͡ʃɑ.nɑˈpɑɾ','միլիցիա':'mi.liˈt͡sʰjɑ','կրկնություն':'kəɾk.nuˈt͡sʰjun'};
spellings(list,bare,'hy');
// From the list.
const more={'աղջիկ':'ɑχˈt͡ʃʰik','եղբայր':'jeχˈpɑjɾ','օդ':'otʰ','դպրոց':'dəpˈɾot͡sʰ','հինգ':'hiŋɡ'};
spellings(more,look,'hy');
assert.deepEqual(look('շաբաթ'),['ʃɑˈpʰɑt','ʃɑˈpʰɑtʰ']);
for(const w of Object.keys(list))assert(look(w).includes(list[w]),w+' with the list');
// Every word of the list can be read, and none of them is there without need.
let n=0;for(const line of Words.text.trim().split('\n')){const w=line.split(' ')[0],all=look(w);for(const ipa of all)assert.equal(P.write(P.read(ipa,'hy')).normalize('NFD'),ipa.normalize('NFD'),w);let rule;try{rule=bare(w)[0]}catch{}assert(all.length>1||all[0]!==rule,w+' is regular');n++}
assert.equal(n,Words.count);
// A mark after a vowel moves the stress, as the rules and the list both know.
for(const w of ['ճա՛կատ','ճա\u0301կատ'])assert.equal(look(w)[0],'ˈt͡ʃɑ.kɑt',w);assert.equal(look('ա՛ղջիկ')[0],'ˈɑχ.t͡ʃʰik');assert.equal(look('տո՛ւն')[0],'tun');
for(const bad of ['','-','abc','տ՛ուն'])assert.throws(()=>bare(bad),RangeError,bad);
vowels('armenian');
words([...Object.values(list),...Object.values(more)],'hy',30);
// Stops of eight speakers (Seyfarth and others 2024, Figure 3): shut and breath before a vowel, and shut at the end of a word (ms).
const table={b:[131,5,80],d:[106,8,66],'ɡ':[103,17,67],p:[137,12,92],t:[128,13,75],k:[113,25,75],'pʰ':[110,74,82],'tʰ':[104,71,66],'kʰ':[87,80,65],'t͡s':[85,58],'t͡sʰ':[65,115]};
// Means over three vowels, because a jaw that is low shuts the lips later.
const mean=f=>['ɑ','i','u'].reduce((x,v)=>x+f(v)/3,0);
for(const [c,[shut,puff,last]] of Object.entries(table)){
  near(mean(v=>{const s=make(`b${v}.ˈ${c}${v}`,'hy').air.spans[1];return s[1]-s[0]}),shut,5,c+' is shut');
  near(mean(v=>breath(`b${v}.ˈ${c}${v}`,'hy',1)),puff,8,c+' has breath');
  if(last)near(mean(v=>{const s=make(`b${v}${c}`,'hy').air.spans[1];return s[1]-s[0]}),last,5,c+' is shut at the end');
}
// The voice of *b d g* goes on while the mouth is shut, and that of the others does not.
const bar=c=>{const {air}=make(`${c}ɑ`,'hy'),[a,b]=air.spans[0];return Math.max(0,...(air.flow.walls??[]).slice(Math.round(a)+40,Math.round(b)-20))};
for(const c of ['b','d','ɡ'])assert(bar(c)>0,c+' has voice');for(const c of ['p','tʰ'])assert(!bar(c),c+' has none');
// Vowels: 150 ms in a last stressed syllable and 80 without stress.
for(const c of ['b','d','p','tʰ','k','t͡s','s','χ','m']){near(mean(v=>open(`b${v}${c}`,'hy')[0]),150,8,'a last vowel before '+c);near(mean(v=>open(`b${v}.ˈ${c}${v}`,'hy')[0]),80,8,'a weak vowel before '+c)}
const pair=open('t͡ʃɑˈkɑt','hy');near(pair[0],80,8,'first vowel');near(pair[1],150,10,'last vowel');
// Pitch is highest at the start of the stressed vowel and falls through it.
{const {air,tune}=make('t͡ʃɑˈkɑt','hy'),a=air.can.indexOf(true),z=air.can.lastIndexOf(true),t=tune.slice(a,z+1),top=Math.max(...t);near(top-t.at(-1),3.6,.5,'fall');near(top-t[0],1.2,.4,'rise');assert(t.indexOf(top)>t.length*.3&&t.indexOf(top)<t.length*.65,'where it is highest')}
console.log('PASS Armenian: '+(Object.keys(list).length+Object.keys(more).length)+' spellings, '+n+' exceptions, vowels, '+Object.keys(table).length+' stops, lengths '+pair.join('/')+' ms, pitch');

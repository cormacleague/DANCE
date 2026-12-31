'use strict';
// Checks Georgian spelling, vowels, groups of consonants, breath, lengths, and pitch. Numbers and sources: docs/text.md, docs/vowels.md and docs/pitch.md.
// It says nothing about how the words sound to a listener.
const {assert,P,G,near,make,open,breath,spellings,vowels,words}=require('./spoken.cjs');
const lag=require('./lags.cjs'),mean=x=>x.reduce((a,b)=>a+b,0)/x.length;
const list={'მწვრთნელი':'ˈmt͡sʼfɾtʰnɛ.li','გვფრცქვნი':'ɡfpʰɾt͡sʰkʰfni','საქართველო':'ˈsɑ.kʰɑɾ.tʰfɛ.lɔ','გამარჯობა':'ˈɡɑ.mɑɾ.d͡ʒɔ.bɑ','ბაყაყი':'ˈbɑ.qʼɑ.qʼi','სიტყვა':'ˈsi.tʼqʼfɑ','ვეფხვი':'ˈvɛ.pʰxfi','თბილისი':'ˈtʰbi.li.si',
  'მზე':'mzɛ','კარგად':'ˈkʼɑɾ.ɡɑtʰ','ჭიქა':'ˈt͡ʃʼi.kʰɑ','ძაღლი':'ˈd͡zɑ.ɣli','ჟურნალი':'ˈʒuɾ.nɑ.li','ჰაერი':'ˈhɑ.ɛ.ɾi','შვიდი':'ˈʃfi.di','გული':'ˈɡu.li','ჩემი':'ˈt͡ʃʰɛ.mi','პური':'ˈpʼu.ɾi','ხე':'xɛ'};
spellings(list,P.georgian,'ka');
for(const [latin,own] of [["mts'vrtneli",'მწვრთნელი'],['sakartvelo','საქართველო'],["baq'aq'i",'ბაყაყი'],["ch'ika",'ჭიქა'],['dzaghli','ძაღლი'],['zhurnali','ჟურნალი'],['ᲛᲖᲔ','მზე'],['khe','ხე']])assert.deepEqual(P.georgian(latin),P.georgian(own),latin);
for(const bad of ['','xe','baqaqi','ab ga','აb','ჱ','c'])assert.throws(()=>P.georgian(bad),RangeError,bad);
vowels('georgian');
words(['მწვრთნელი','გვფრცქვნი','საქართველო','გამარჯობა','ბაყაყი','ჭიქა','კარგად'].map(w=>list[w]),'ka');
// The consonants of a group start in order, and the vowel comes no later after the last one, however many come before.
const from=[];
for(const w of ['nɛ.li','tʰnɛ.li','ɾtʰnɛ.li','fɾtʰnɛ.li','t͡sʼfɾtʰnɛ.li','mt͡sʼfɾtʰnɛ.li']){
  const {nodes}=make('ˈ'+w,'ka'),cs=nodes.filter(n=>n.role==='onset'&&n.syllable===0).sort((a,b)=>a.on-b.on);
  assert.equal(cs.map(n=>n.sound).join(''),w.split(/[ɛ]/)[0]);cs.slice(1).forEach((c,i)=>assert(c.on-cs[i].on>40,w));
  from.push(nodes.find(n=>n.id==='V1').on-cs.at(-1).on);
}
assert(Math.max(...from)-Math.min(...from)<1,'last consonant to vowel '+from);
// Crouch et al. (2023), Table 7, on words from their Table 3: the gap between two consonants as a share of both.
const gaps=[['ბრეგი ბნელი ბნედა ბლეფი მლოდე თმაზე დმანისი გრევი გლეხი',.52],['შხამა ბგერა ფთილა მნახე ხშავს გდება თბება',.34],['მთაზე მდარე რგება რბენა ლბება ლმობა',.30]]
  .map(([ws,to])=>{const x=-mean(ws.split(' ').map(w=>lag(P.georgian(w)[0]).share));near(x,to,.06,'gap');return x});
// Voice goes on through the gap in *bneda*, and sounds as a short vowel.
const {run,air}=make(P.georgian('ბნედა')[0],'ka'),[a,b]=[air.spans[0][1],air.spans[1][0]],weak=air.can.slice(a,b).filter(Boolean).length,at=G.resonances(run.frames[Math.round((a+b)/2)].areas,2).map(Math.round);
near(weak,37,25,'short vowel');near(at[0],500,150,'its F1');near(at[1],1500,250,'its F2');
const puffs=['pʰ','tʰ','kʰ','pʼ','tʼ','kʼ','qʼ'].map(c=>breath('ˈ'+c+'ɑ.dɑ','ka'));[70,73,83,33,33,33,33].forEach((x,i)=>near(puffs[i],x,5,'breath'));
const long=[[],[],[]];for(const c of ['bɑ','dɛ','ɡɔ','mɑ','nɛ','di'])for(const d of ['bɑ','dɛ','ɡɔ'])open('ˈ'+c+'.'+d+'.'+c,'ka').forEach((x,i)=>long[i].push(x));
const lengths=long.map(x=>Math.round(mean(x)));[127,116,127].forEach((x,i)=>near(lengths[i],x,7,'vowel length'));
const peaks=['დედა','მამალი','თბილისი','ბაბუა','გამარჯობა','მწვრთნელი'].map(w=>{const {nodes,air,tune}=make(P.georgian(w)[0],'ka'),v=nodes.find(n=>n.id==='V1'),top=Math.max(...tune),t=tune.indexOf(top);
  assert(t>v.on&&t<v.on+v.long,w+' peaks in its first vowel');assert(tune[air.can.lastIndexOf(true)]<-2.3,w+' ends low');return top});
near(mean(peaks),2.64,.3,'peak');
console.log('PASS Georgian: '+Object.keys(list).length+' spellings, vowels, gaps '+gaps.map(x=>x.toFixed(2)).join('/')+', short vowel '+weak+' ms at '+at.join('/')+' Hz, breath '+puffs.join('/')+' ms, vowels '+lengths.join('/')+' ms, peak '+mean(peaks).toFixed(2));

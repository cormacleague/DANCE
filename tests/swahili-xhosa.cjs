'use strict';
// Checks Swahili and Xhosa spelling, implosives, clicks, stops that begin in the nose, syllables without a vowel, and pitch.
// Numbers and sources: docs/text.md and docs/pitch.md. It says nothing about how the words sound to a listener.
const {assert,P,L,near,make,open,breath,spellings,words}=require('./spoken.cjs'),R=require('../gl04/run.js');
const swahili={kidogo:'kiˈɗɔ.ɠɔ',"ng'ombe":'ˈŋɔ.ᵐbɛ',mbwa:'ˈm̩.bwa',mtu:'ˈm̩.tu',mtoto:'m̩ˈtɔ.tɔ',nchi:'ˈɲ̩.t͡ʃi',nne:'ˈn̩.nɛ',mzee:'m̩ˈzɛ.ɛ',amka:'aˈm̩.ka',simba:'ˈsi.ᵐba',ndizi:'ˈⁿdi.zi',ngoma:'ˈᵑɡɔ.ma',daftari:'ɗafˈta.ɾi',labda:'ˈlab.ɗa',jambo:'ˈʄa.ᵐbɔ',mwanafunzi:'mwa.naˈfu.ⁿzi',nyumba:'ˈɲu.ᵐba'};
const xhosa={isiXhosa:'i.si.k͡ǁʰɔː.sa',iqanda:'i.k͡ǃaː.ⁿda',ucango:'u.k͡ǀaː.ᵑɡɔ',umntu:'u.m̩.ⁿtʼu',inkosi:'i.ᵑkʼɔː.si',gqiba:'ɡ͡ǃʱiː.ɓa',incwadi:'i.ŋ͡ǀwaː.dʱi',ingqondo:'i.ŋ͡ǃʱɔː.ⁿdɔ',hlala:'ɬaː.la',indlu:'iː.ⁿd͡ɮu',intloko:'i.ⁿt͡ɬʼɔː.kʼɔ',
  amkela:'a.m̩.kʼɛː.la',igama:'i.ɡʱaː.ma',tshisa:'t͡ʃʰiː.sa','úmntwána':'ú.m̩̀.ⁿtʼwáː.nà'};
spellings(swahili,P.swahili,'sw');spellings(xhosa,P.xhosa,'xh');
assert.equal(P.xhosa('tshisa')[1],'t͡ʃʼiː.sa');
for(const bad of ['','cat','xa',"a'b",'ha ka'])assert.throws(()=>P.swahili(bad),RangeError,bad);
for(const bad of ['','ikrele','ijam','úù̀','ab!'])assert.throws(()=>P.xhosa(bad),RangeError,bad);
words(['kidogo',"ng'ombe",'mbwa','mtoto','amka','ndizi','nyumba'].map(w=>swahili[w]),'sw');
words(['isiXhosa','iqanda','ucango','umntu','inkosi','gqiba','incwadi','intloko'].map(w=>xhosa[w]),'xh');
// Implosives: voice all the way through, and the mouth's pressure at or below zero at the release.
for(const c of ['ɓ','ɗ','ʄ','ɠ']){const {air}=make('a.'+c+'a','sw'),[a,b]=air.spans[0];assert(air.can.slice(a,b).every(Boolean),c);assert(air.mouth[b-1]<.5,c+' '+air.mouth[b-1])}
// In [ᵐb] the first part goes through the nose, and there is still pressure to release.
for(const c of ['ᵐb','ⁿd','ᵑɡ']){const {air}=make('a.'+c+'a','sw'),[a,b]=air.spans[0];assert(air.mouth[a+20]<1.5,c);assert(air.mouth[b-1]>4,c+' '+air.mouth[b-1]);assert(air.can.slice(a,a+35).every(Boolean),c)}
// Clicks: one pop each, when the front opens and before the back does. The air thins to about -120 cm H2O.
const deep=[];
for(const [c,at] of [['ǀ',158],['ǃ',141],['ǁ',145]])for(const v of ['i','ɛ','a','ɔ','u']){
  const {air,run}=make(v+'.k͡'+c+v,'xh');assert.equal(air.clicks.length,1,c+v);const [x]=air.clicks,span=air.spans.find(([a,b])=>a<x.ms&&b>x.ms-5);
  assert.equal(x.symbol,c);assert(span,c+v+' opens in front first');assert(x.drop<-30&&x.drop>=-120,c+v+' '+x.drop);deep.push(x.drop);
  near(run.frames[x.ms].rows[x.at].wall,at,10,c+' place');assert.equal(air.flow.pops.length,1);
}
for(const [c,voice] of [['ŋ͡ǃ',true],['ŋ͡ǀʱ',true],['k͡ǃ',false],['k͡ǁʰ',false]]){const {air}=make('a.'+c+'a','xh'),[a,b]=air.spans[0];assert.equal(air.can.slice(a+20,b).filter(Boolean).length>b-a-25,voice,c)}
// The pops survive the way through a worker.
{const {graph}=require('../text/plan.js').graph(P.read('a.k͡ǃa','xh'),'x','xh'),x=R.open(structuredClone(R.pack(R.build(graph,1))),graph);assert.equal(x.air.flow.pops.length,1);assert(x.air.flow.pops[0].level>0)}
// Breath (ms), set from Alsamaani (2021) for Swahili and Midtlyng (2011) for Zulu. In a click it is counted from the pop.
const puff=[];
for(const [lang,row] of [['sw',{p:25,t:32,k:50}],['xh',{'pʰ':51,'tʰ':76,'kʰ':85,'pʼ':31,'tʼ':43,'kʼ':59}]])for(const c in row){const x=breath(lang==='sw'?'ˈ'+c+'a.ta':c+'aː.ta',lang);near(x,row[c],6,c);puff.push(x)}
for(const [c,want,by] of [['k͡ǀ',55,10],['k͡ǃ',56,10],['k͡ǀʰ',74,14],['k͡ǃʰ',79,14],['k͡ǁʰ',87,14]]){const {air}=make('a.'+c+'aː.ta','xh'),from=air.clicks[0].ms;let t=from;while(!air.can[t])t++;near(t-from,want,by,c);puff.push(t-from)}
// Lengths in Xhosa (ms): the vowel before the last is the longest.
const long=['tʼ','s','n','ⁿd','k͡ǃ'].map(c=>open('naː.'+c+'a','xh').at(-2));long.forEach(x=>near(x,210,15,'long vowel'));
// Tones, and the lower start after a breathy consonant (semitones).
const at=(ipa,k,share)=>{const {tune,nodes}=make(ipa,'xh'),v=nodes.filter(n=>n.role==='vowel')[k];return tune[Math.round(v.on+share*v.long)]};
near(at('ná.náː.ná',1,.9)-at('nà.nàː.nà',1,.9),4,.4,'high over low');assert(at('ná.dáː.ná',1,.35)-at('ná.dʱáː.ná',1,.35)>.4,'breathy consonants lower pitch');
assert(at('nà.nâː.nà',1,.4)-at('nà.nâː.nà',1,.98)>1,'a falling tone falls');
{const {tune,nodes,air}=make(swahili.kidogo,'sw'),top=tune.indexOf(Math.max(...tune)),v=nodes.filter(n=>n.role==='vowel');assert(top>v[1].on&&top<v[2].on+60,'peak '+top);assert(tune[air.can.lastIndexOf(true)]<-2.5)}
// No sound is lost between its neighbors. The lips stay open at a click before a rounded vowel, and the nose is shut before an ejective opens.
for(const [lang,vowels] of [['xh','aɔu'],['hts','aou']])for(const c of ['k͡ǀ','k͡ǃ','k͡ǁ'])for(const v of vowels){
  const {run,air}=make('i.'+c+v+'.ta',lang),gap=Math.min(...run.frames[air.clicks[0].ms].rows.filter(r=>r.wall>=170).map(r=>r.area));assert(gap>20,c+v+' '+gap+' mm2 at the lips')}
for(const [ipa,lang] of [[xhosa.amkela,'xh'],['a.m̩.pʼa','xh'],['an.tʼa','hts'],['an.tʼa','quc'],['an.tʼa','ka'],['am.pʼa','ka'],['aŋ.kʼa','ka']]){
  const {air}=make(ipa,lang),end=air.spans.at(-1)[1]-3;assert(air.flow.port[end]<1&&air.mouth[end]>10,ipa+' '+lang+' '+air.mouth[end].toFixed(1)+' cm H2O')}
// The same for stops without voice after a nasal, in any language. Before this their pressure leaked through the nose.
for(const [ipa,lang] of [['ˈwɪn.təɹ','en'],['ˈkʰæm.pɪŋ','en'],['ˈfɹɑn.ki','en'],['ˈkɑn.t͡ʃə','en'],['ˈtan.to','it'],['ˈkam.po','es'],['ˈban.kə','de'],['ˈwaŋ.ka','pjt'],['ˈpan.t̪ai̯','id']]){
  const {nodes,air}=make(ipa,lang),n=nodes.filter(x=>/^(onset|coda)$/.test(x.role)).sort((a,b)=>a.on-b.on).find((x,i,all)=>i&&/^[mnŋ]/.test(all[i-1].sound)),end=air.spans.filter(([a,b])=>a<n.on+n.long+60&&b>n.on).at(-1)[1]-3;
  assert(air.flow.port[end]<5&&air.mouth[end]>5,ipa+' '+lang+' nose '+air.flow.port[end].toFixed(1)+' mm2, '+air.mouth[end].toFixed(1)+' cm H2O')}
// A very short glide must not stop the plan, as in *automobile*.
for(const ipa of ['au̯.toˈmɔ.bi.le','au̯.toˈma.ti.ko'])make(ipa,'it');
console.log('PASS Swahili and Xhosa: '+(Object.keys(swahili).length+Object.keys(xhosa).length)+' spellings, implosives, clicks at '+Math.round(Math.min(...deep))+' to '+Math.round(Math.max(...deep))+' cm H2O, breath '+puff.join('/')+' ms, long vowels '+long.join('/')+' ms, tones');

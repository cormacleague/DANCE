'use strict';
// Checks Hadza spelling, vowels, lengths, breath, clicks and tones. Numbers and sources: docs/text.md, docs/vowels.md and docs/pitch.md.
// It says nothing about how the words sound to a listener.
const {assert,P,near,make,open,breath,spellings,vowels,words}=require('./spoken.cjs');
const look=P.hadza;
// Words of Harvey, Griscom & Coburn 2026 and Coburn 2024, in our spelling and symbols.
const list={"hàdzà":'ɦà.d͡zà',"bàáwà":'bǎː.wà',"'áyàkó":'ʔá.jà.kó',"'ákwhákó":'ʔá.kʷʰá.kó',"'ínthàwè":'ʔí.ⁿtʰà.wè',"nkhòlòkó":'ᵑkʰò.lò.kó',"kwátlákó":'kʷá.t͡ɬá.kó',"tlhákwákó":'t͡ɬʰá.kʷá.kó',"tl'òdzò":'t͡ɬʼò.d͡zò',"xhá'ànò":'k͡ǁʰá.ʔà.nò',"céléé":'k͡ǀé.léː',"qhákùù":'k͡ǃʰá.kùː',
  "nqánà":'ŋ͡ǃá.nà',"nxá'à":'ŋ͡ǁá.ʔà',"tác'è":'tá.ŋ̊͡ǀˀè',"x'ò'ó":'ŋ̊͡ǁˀò.ʔó',"háq'ákó":'ɦá.ŋ̊͡ǃˀá.kó',"séétá":'séː.tá',"tìítì":'tǐː.tì',"ntshàkó":'ⁿt͡sʰà.kó',"ndzìíyèkó":'ⁿd͡zǐː.jè.kó',"ntchá":'ⁿt͡ʃʰá',"ng'wààkhá":'ŋʷàː.kʰá',"ngwììlàbé'é":'ᵑɡʷìː.là.bé.ʔé',"kw'àtá":'kʷʼà.tá',"p'á'ùù":'pʼá.ʔùː',
  "mphàlàmà'ókó":'ᵐpʰà.là.mà.ʔó.kó',"hlèkàbé'é":'ɬè.kà.bé.ʔé',"tcátcà":'t͡ʃá.t͡ʃà',"ngàáng'à":'ᵑɡǎː.ŋà',"jólò":'d͡ʒó.lò',"nyàmbògá":'ɲà.ᵐbò.ɡá'};
spellings(list,look,'hts');
// Other ways to type: curly apostrophes, click letters, no accents in a known word, and no apostrophe before a vowel.
for(const [a,b] of [["háq’ákó","háq'ákó"],["háǃ'ákó","háq'ákó"],["ǁhá'ànò","xhá'ànò"],["Hadzabe'e","hàdzàbé'é"],['baawa','bàáwà'],['áhù',"'áhù"]])assert.deepEqual(look(a),look(b),a);
for(const bad of ['','ab','kat','aibo','vava','tlka','n'])assert.throws(()=>look(bad),RangeError,bad);
assert.throws(()=>P.read('bǎ.wà','hts'),RangeError,'a short vowel has one tone');
vowels('hadza');
words(Object.values(list),'hts',30);
// Vowels, short and long (2026, Figure 3), before and after unlike consonants.
const T={a:[125,292],e:[105,288],i:[95,288],o:[108,268],u:[120,255]};
for(const [v,[s,l]] of Object.entries(T)){for(const c of ['k','t͡ɬʼ','ŋ̊͡ǃˀ'])near(open(`kʰ${v}́.${c}à`,'hts')[0],s,6,v+' before '+c);near(open(`kʰ${v}́ː.kà`,'hts')[0],l,6,v+'ː')}
for(const c of ['ɡ','m','t͡ɬ','ʔ','k͡ǁʰ','d͡z'])near(open(c+'á.kʰà','hts')[0],125,8,'a after '+c);
// From the release to the voice: League (forthcoming) for the side affricates, Sands and others 1996 for the rest.
for(const [c,x] of Object.entries({'t͡ɬʼ':107,'t͡ɬʰ':62,'t͡ɬ':39,k:23.6,'kʰ':45.2,'kʼ':50,'ŋ̊͡ǃˀ':51}))near(breath(c+'à.kà','hts'),x,7,c);
near(breath('á.t͡ɬʼà','hts'),84,5,'t͡ɬʼ inside');
assert((breath('k͡ǃà.kà','hts')+breath('k͡ǃʰà.kà','hts'))/2>36,'clicks');
for(const [c,x] of [['t͡ɬʼ',69],['t͡ɬ',76]])near(make(`á.${c}à`,'hts').air.spans[0].reduce((a,b)=>b-a),x,8,c+' shut');
// A glottalized click is nasal before its pop but has no voice there. A nasal one has voice all through.
const voiced=ipa=>{const {nodes,air}=make(ipa,'hts'),c=nodes.find(n=>/[ǃ]/.test(n.sound)&&n.role==='onset');return air.can.slice(Math.round(c.on)+60,Math.round(c.on+c.long)).filter(Boolean).length/(c.long-60)};
assert(voiced('á.ŋ̊͡ǃˀà')<.1&&voiced('á.ŋ͡ǃà')>.9,'voice in clicks');
for(const s of ['ŋ̊͡ǃˀ','ŋ͡ǃ'])assert(make(`á.${s}à`,'hts').nodes.some(n=>n.role==='nose'&&n.sound===s),s+' opens the nose');
// Tones: two levels, 4 semitones apart, and a rise inside a long vowel.
for(const [w,a,b] of [["kwétl'è",2,-2],['tekó',-2,2],['bàáwà',-2,-2],["tlhákwákó",2,2]]){const {air,tune}=make(look(w)[0],'hts'),t=Array.from(tune).slice(air.can.indexOf(true),air.can.lastIndexOf(true));near(t[40],a,.7,w+' start');near(t.at(-1),b,.5,w+' end')}
{const {tune}=make('bǎː.wà','hts');assert(Math.max(...tune)>1,'a rise')}
console.log('PASS Hadza: '+Object.keys(list).length+' words, vowels, lengths, breath, side affricates, 3 kinds of click, tones');

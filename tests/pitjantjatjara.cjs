'use strict';
// Checks Pitjantjatjara spelling, vowels, lengths, breath and pitch. Numbers and sources: docs/text.md, docs/vowels.md and docs/pitch.md.
// It says nothing about how the words sound to a listener.
const {assert,P,G,near,make,open,breath,spellings,vowels,words}=require('./spoken.cjs');
const look=P.pitjantjatjara;
// Examples of Tabain & Butcher 2014. We write [ɾ] for its r, which is most often a tap, and a dot between syllables.
const list={paka:'ˈpa.ka',puyu:'ˈpu.ju',tjina:'ˈci.na',tjuka:'ˈcu.ka',tali:'ˈta.li','kaṯaṉi':'ˈka.ʈa.ɳi','iṯi':'ˈi.ʈi','muṯi':'ˈmu.ʈi',ngalya:'ˈŋa.ʎa',nyiku:'ˈɲi.ku',nyiiku:'ˈɲiː.ku','aṉangu':'ˈa.ɳa.ŋu','maḻu':'ˈma.ɭu',kura:'ˈku.ɾa','kipaṟa':'ˈki.pa.ɻa','maṟu':'ˈma.ɻu',
  rapa:'ˈɻa.pa',wangka:'ˈwaŋ.ka','waṉka':'ˈwaɳ.ka',wanka:'ˈwan.ka',walytja:'ˈwaʎ.ca','puḻka':'ˈpuɭ.ka',tarka:'ˈtaɾ.ka',minyma:'ˈmiɲ.ma',inma:'ˈin.ma','ngaṉngi':'ˈŋaɳ.ŋi',tjaa:'ˈcaː',mai:'ˈmai̯','pauṉi':'ˈpau̯.ɳi',
  'tjiṉṯu':'ˈciɳ.ʈu','tjiṉtu':'ˈciɳ.ʈu',iriti:'ˈi.ɾi.ti',Pitjantjatjara:'ˈpi.caɲ.ca.ɾa','Uluṟu':'ˈu.lu.ɻu'};
for(const w of ['tjaa','mai'])list[w]=list[w].replace('ˈ',''); // One syllable shows no stress mark.
spellings(list,look,'pjt');
assert.deepEqual(look('a\u006e\u0332angu'),look('aṉangu'),'another way to type the line');
for(const bad of ['','sina','pak','tnaka','kaga','jina','bilby'])assert.throws(()=>look(bad),RangeError,bad);
vowels('pitjantjatjara');
words(Object.values(list),'pjt',30);
// Vowels between stops, and how long stops and nasals stay shut: first, middle, last (Babinski 2026, turned into lengths in docs/text.md).
for(const c of ['p','t','ʈ','c','k','n','ŋ'])open(`ˈka.${c}a.${c}a`,'pjt').forEach((x,i)=>near(x,[75,66,73][i],11,c+' vowel '+(i+1)));
near(open('ˈkaː.ka','pjt')[0],105,6,'long vowel');
for(const [c,lengths] of Object.entries({k:[62,64,55],c:[62,64,55],ŋ:[100,88,88]}))make(`ˈ${c}a.${c}a.${c}a`,'pjt').air.spans.forEach(([a,b],i)=>near(b-a,lengths[i],6,c+' shut '+(i+1)));
// From release to voice, at the start of a word and inside (Tabain and others 2016). [p] stays too short. See docs/text.md.
for(const [c,[first,later]] of Object.entries({t:[15,17],'ʈ':[15,15],c:[34,22],k:[37,24]})){const {air}=make(`ˈ${c}a.ka`,'pjt');near(air.can.indexOf(true)-air.spans[0][1],first,4,c+' breath');near(breath(`ˈa.${c}a.ka`,'pjt'),later,4,c+' breath inside')}
// The two new consonants: a curled tongue brings the third resonance down. [ɭ] never shuts the mouth.
const third=c=>{const {nodes,run}=make(`ˈka.${c}a`,'pjt'),n=nodes.find(n=>n.sound===c&&n.role==='onset');return G.resonances(run.frames[Math.round(n.on+n.long*.8)].rows.map(r=>r.area),3)[2]};
assert(third('ɭ')<third('l')-500,'ɭ is darker than l');assert(third('ɻ')<2600,'ɻ');
assert.equal(make('ˈa.ɭa','pjt').air.spans.length,0);
// Pitch: a raised first syllable, and a fall inside the last vowel (same study for the sizes).
for(const w of ['wangka','kipaṟa','aṉangu']){const {air,tune}=make(look(w)[0],'pjt'),t=Array.from(tune).slice(air.can.indexOf(true),air.can.lastIndexOf(true));near(Math.max(...t),.7,.1,w);const start=t.length-70;near(t[start],0,.4,w+' last vowel starts lower');near(t.at(-1),-.9,.3,w)}
console.log('PASS Pitjantjatjara: '+Object.keys(list).length+' words, vowels, lengths, 5 stops, curled l and r, pitch');

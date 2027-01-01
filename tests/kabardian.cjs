'use strict';
// Checks Kabardian spelling, stress, vowels, lengths, and pitch. Numbers and sources: docs/text.md, docs/vowels.md and docs/pitch.md.
// It says nothing about how the words sound to a listener.
const {assert,P,near,make,open,breath,spellings,vowels,words}=require('./spoken.cjs');
const bare=w=>P.kabardian(w);
// Words of Gordon & Applebaum 2006 in Cyrillic, with the sounds printed there. Our own: marks of stress and syllables, and the last vowel of псори.
const list={'бадзэ':'ˈbaː.d͡zɐ','сабэ':'ˈsaː.bɐ','пасэ':'ˈpʰaː.sɐ','напэ':'ˈnaː.pʰɐ','пӏалъэ':'ˈpʼaː.ɬɐ','дамэ':'ˈdaː.mɐ','фадэ':'ˈfaː.dɐ','шатэ':'ˈʃaː.tʰɐ','щабэ':'ˈʃaː.bɐ','ятӏэ':'ˈjaː.tʼɐ','джанэ':'ˈɡʲaː.nɐ','бзаджэ':'ˈbzaː.ɡʲɐ','кӏапсэ':'ˈkʲʼaːp.sɐ',
  'макӏуэ':'ˈmaː.kʷʼɐ','къалэ':'ˈqʼaː.lɐ','вакъэ':'ˈvaː.qʼɐ','кхъуафэ':'ˈqʷʰaː.fɐ','щӏакхъуэ':'ˈʃʼaː.qʷʰɐ','къуажэ':'ˈqʷʼaː.ʒɐ','лъакъуэ':'ˈɬaː.qʷʼɐ','мафӏэ':'ˈmaː.fʼɐ','фыз':'fəz','фӏы':'fʼə','лъы':'ɬə','лӏы':'ɬʼə','щӏалэ':'ˈʃʼaː.lɐ','мащӏэ':'ˈmaː.ʃʼɐ',
  'псы':'psə','псэ':'psɐ','псалъэ':'ˈpsaː.ɬɐ','шэ':'ʃɐ','шы':'ʃə','щы':'ʃə','кхъуэ':'qʷʰɐ','къуэ':'qʷʼɐ','сысей':'səˈseː','псори':'ˈpsoː.ɾiː'.replace(/^ˈ/,'').replace('.ɾ','ˈɾ'),
  // The letters of rounded sounds, and glides.
  'гу':'ɡʷə','гъуэгу':'ˈʁʷɐ.ɣʷə','ӏуэху':'ˈʔʷɐ.xʷə','хъуэхъу':'ˈχʷɐ.χʷə','унэ':'ˈwə.nɐ','дэ':'dɐ','бзу':'bzuː','уэшх':'wɐʃç','хьэ':'ħɐ','цӏэ':'t͡sʼɐ','гъатхэ':'ˈʁaːt.çɐ','псэу':'psoː','зауэ':'ˈzaː.wɐ','хьэнтхъупсы-р':'ħɐntˈχʷəp.səɾ'};
spellings(list,bare,'kbd');
for(const w of ['щIакхъуэ','щ1акхъуэ','щ|акхъуэ','ЩӀАКХЪУЭ'])assert.equal(bare(w)[0],list['щӏакхъуэ'],w);
for(const bad of ['','-','й','abc','псqэ'])assert.throws(()=>bare(bad),RangeError,bad);
// Stress: a heavy last syllable, or else the one before it. An accent overrules that.
assert.equal(bare('хъыджэбз')[0],'χəˈɡʲɐbz');assert.equal(bare('хамэ')[0],'ˈçɐ.mɐ'.replace('çɐ','çaː'));assert.equal(bare('хамэ́')[0],'çaːˈmɐ');
vowels('kabardian');
words([...Object.values(list),...['къэбэрдей','чырбыш','кино','куэд','кхъыӏэ','тхылъ'].map(w=>bare(w)[0])],'kbd',30);
// Consonants, as in the tables of the paper: shut between vowels, breath at the start, and breath between vowels (ms).
const table={'pʰ':[115,36,34],'tʰ':[103,51,46],'kʷʰ':[95,75,59],'qʰ':[53,67,39],'qʷʰ':[102,73,57],'pʼ':[116,42,43],'tʼ':[114,77,39],'kʷʼ':[97,34,25],'qʼ':[116,25,21],'qʷʼ':[110,19,20],b:[93],d:[100],'ɡʲ':[82]};
for(const [c,[shut,first,later]] of Object.entries(table)){
  const s=make(`ˈbaː.${c}ɐ`,'kbd').air.spans[1];near(s[1]-s[0],shut,4,c+' is shut');
  if(first){near(breath(`ˈ${c}aː`,'kbd'),first,3,c+' at the start');near(breath(`ˈbaː.${c}ɐ`,'kbd',1),later,3,c+' between vowels')}
  else near(breath(`ˈ${c}aː`,'kbd'),10,8,c+' at the start');
}
// Hiss: the time from the end of one vowel to the next, less the silence after an ejective.
const gap=c=>{const {air}=make(`ˈbaː.${c}ɐ`,'kbd'),from=air.spans[0][1]+100;let a=from;while(air.can[a])a++;let b=a;while(!air.can[b])b++;return b-a};
for(const [c,ms] of Object.entries({f:172,'ʃ':178,'ɬ':203,'fʼ':134+20,'ʃʼ':120+50,'ɬʼ':136+20}))near(gap(c),ms,4,c+' lasts');
// Vowels, read by eye from spectrograms: [aː] 220 under stress, short ones 130, and a last [ɐ] without stress 100.
for(const c of Object.keys(table))near(open(`ˈbaː.${c}ɐ`,'kbd')[0],220,10,'long a before '+c);
for(const c of ['pʰ','tʼ','s','ɬ','fʼ','d']){near(open(`ˈ${c}aː.bɐ`,'kbd')[0],220,10,'long a after '+c);near(open(`${c}ə`,'kbd')[0],130,10,'ə after '+c)}
const pair=open(list['щӏакхъуэ'],'kbd');near(pair[1],100,10,'last ɐ');
// Pitch rises to the stressed syllable and falls steeply, in a last stressed vowel too (Applebaum & Gordon 2007, Figures 1 and 2).
const tune=w=>{const {air,tune}=make(w,'kbd'),a=air.can.indexOf(true),z=air.can.lastIndexOf(true);return tune.slice(a,z+1)};
for(const [w,lo,hi] of [['ˈmaː.fʼɐ',0,.5],['səˈseː',.35,.7]]){const t=tune(w),top=Math.max(...t),at=t.indexOf(top)/t.length;near(top-t.at(-1),6.5,.7,'fall in '+w);assert(at>=lo&&at<=hi,w+' is highest at '+at)}
{const t=tune('səˈseː');near(Math.max(...t)-t[0],4,.8,'rise')}
console.log('PASS Kabardian: '+Object.keys(list).length+' spellings, stress, vowels, '+Object.keys(table).length+' stops, lengths '+pair.join('/')+' ms, pitch');

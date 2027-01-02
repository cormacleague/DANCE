'use strict';
// Model WORD/5. From syllables to a coupling graph (DANCE-graph/1), which PHASE/1 turns into a score.
// Rules, their sources, and what we chose ourselves: docs/text.md
const WordPlan=(()=>{
  const node=typeof module!=='undefined';
  const L=node?require('../gl04/link.js'):TractLink, V=node?require('../gl08/model.js'):Vowels;
  const P=node?require('../engine/planner.js'):DancePlanner;
  const MODEL='WORD/5', HZ=2, DEG=360*HZ/1000; // Degrees per ms.
  const QUICK_LIPS=65; // In a phrase, the lips of an unstressed syllable shut this fast (1/s) and not at 50, or the [m] of *me* would stay open (ours).
  const SHUT=60; // The nose starts to shut this long before the next consonant (ours, ms).
  const STRONG=10, APART=6.5; // Coupling to the vowel, and between two consonants that begin a syllable (1/s).
  const OVERLAP=15, SYLLABLE=240, GLIDE=180, AFTER_GLIDE=300, HALF=180, JOINED=45, STOP=125;
  // Unstressed syllables run this much faster. From syllable lengths in Zhang et al. (2008): 329 and 250 ms.
  // Greek: unstressed vowels are 34% shorter (Christodoulidou et al. 2023, adults). French has no word stress. Its last
  // syllable is longer, by 1.77 to 1 (Kehoe 2022, adults), which a longer last vowel and a faster start give together.
  // German: stressed verb prefixes are 1.20 times as long as unstressed ones (Samlowski et al. 2014, Table 3).
  // Consonants never run faster than 1.32, or stops would be too short to close.
  const QUICK=1.32, RATE={el:1.52,fr:1.35,de:1.2}, LAST={fr:400,ja:250};
  const rateOf=lang=>RATE[lang]??QUICK;
  // How far a vowel without stress stops short. Greek is set so that the vowel space shrinks as in the same study. None in French,
  // and none in German, where the targets are medians over stressed and unstressed vowels alike.
  const SHORT={el:.12,fr:0,de:0};
  // German: time from the start of a vowel to the next consonant or vowel (ms). Set so that a long vowel under stress sounds for
  // about twice as long as a short one (Hoole & Mooshammer 2002, cited in Li et al. 2022).
  // A group of consonants before the vowel adds the time by which its last one follows the vowel's start,
  // and a consonant longer than a stop adds the difference, so that it does not cover a short vowel (ours).
  const GAP={long:350,short:210};
  // Japanese: every beat (mora) takes the same time. 162 ms is the slower of the two rates in Lee (2015), eight speakers.
  // Consonants are shorter than elsewhere, so that a closure takes the measured share of its word (ours).
  const BEAT=162, JOIN=45, pace=s=>/^[pbm]$/.test(s)?.95:/^[tkcdɡ]$/.test(s)?.8:/^([sɕɸçh])$/.test(s)?.66:.72;
  // Pitch gestures start this long after their beat (ms). Set so that the peak comes as late as in Lee's Figure 8.
  const LATE=70;
  // Pitch in semitones: up to HIGH, or FLAT in a word without a fall, then down to LOW. See docs/pitch.md.
  const HIGH=4, FLAT=2.5, LOW=-6;
  // Chinese and Korean: how long the rest of a syllable lasts after its first consonants (ms). In the middle of a word 118 ms, and
  // for a word alone the vowels of Xu (1997), by tone. A Chinese syllable without tone lasts .6 of a full one (reviewed in Dong et al. 2025).
  // The last Korean syllable is twice as long as the same one inside a phrase (Jun 2014).
  const RHYME={mid:118,zh:{5:218,35:244,214:320,51:185},weak:.6,ko:236}, CLOSED=70; // A nasal or stop at the end of a syllable adds this (ours).
  // Breath after a release (ms): Chinese p t k with a puff, Korean stops of men born in the 1990s (Byun 2016, Table 2).
  const PUFF={zh:100,ko:78,lax:63}, TENSE='\u0348', HELD='\u031a';
  // Tone targets in semitones from 111 Hz, the middle of Xu's (1997) range, fitted to the four curves of his Figure 2:
  // where pitch starts, then each target and the share of the tone at which the next one takes over.
  const TONES={5:[2.5,[2.8,1]],35:[-.6,[-.5,.32],[4.8,1]],214:[-1.7,[-5.5,.43],[1,1]],21:[-1.7,[-5.5,1]],51:[4.2,[4.1,.32],[-7.6,1]]};
  const toneOf=levels=>TONES[levels.join('')]??[(levels[0]-3)*2,...levels.slice(levels.length>1?1:0).map((l,i,all)=>[(l-3)*2.2,(i+1)/all.length])];
  // Thai (docs/text.md). `lead` and `late`: the first consonant starts 16 ms before the vowel, and the tone 50 ms after it (Burroni & Tilsen 2025,
  // eight speakers). `vowel` and `coda`: how long a long or a short vowel lasts, and the nasal after it, which is longer after a short vowel
  // (Mixdorff et al. 2002, Table 3). `stopped`: vowels before p̚ t̚ k̚ (Abramson & Ren 1990). `inside`: the share of that before the last syllable (ours).
  const SIAM={lead:16,late:50,vowel:{long:207,short:129},coda:{long:83,short:118},stopped:{long:165,short:85},inside:.7,
    puff:{'pʰ':75,'tʰ':92,'kʰ':85,'t͡ɕʰ':45},voiced:{b:65,d:45}};
  // `puff` and `voiced` are set so that voice starts about 75 ms after an aspirated stop opens and about 100 ms before b and d do (Lisker & Abramson
  // 1965, over eleven languages with Thai among them).
  // Tones in semitones from the mid one: where pitch starts, then each target and how much of the rhyme has passed when the next one takes over.
  // The moments are those of Mixdorff et al. (Table 2). The sizes lie between theirs and the pitch targets of Prom-on & Xu (2012, Table 3).
  const SIAMESE={3:[0,[0,1]],21:[-1,[-2.7,1]],51:[2,[3.4,.67],[-6,1]],45:[.5,[.5,.37],[3.5,1]],114:[-1,[-3.3,.59],[3.4,1]]};
  // Vietnamese of Hanoi (docs/text.md). It shares the order of consonant, vowel and tone with Thai, and its split between vowel and last nasal.
  // `rhyme`: how long each tone is heard, in ms, in a word said alone (Kirby 2011, Figure 2, one man, read by eye). The low glottalized tone adds
  // the creak of Figure 3. `creak`: where it starts, as a share of the rhyme, and how long it lasts (Figure 3, one woman, read by eye).
  const VIET={rhyme:{3:250,21:255,34:230,31:160,'4ˀ5':250,'32ˀ':200,45:200,32:130},creak:{'4ˀ5':[.3,70],'32ˀ':[.6,80]},curt:.7,spill:35, // The voice outlasts its end by about `spill`. A short vowel before a stop has the share `curt` (ours).
    puff:{'tʰ':92},voiced:{'ɓ':0,'ɗ':0},after:{i:'e','ɨ':'əː',u:'o'}};
  // Tones in semitones from 158 Hz, the level tone of that man, in the form of SIAMESE.
  const HANOI={3:[0,[0,1]],21:[-2.3,[-1.5,.45],[-4.2,1]],34:[-2,[-1.9,.64],[5.4,1]],31:[-2.4,[-3,.3],[-7.6,1]],'4ˀ5':[1.9,[0,.5],[8.2,1]],'32ˀ':[-1.2,[-.8,.5],[-2,1]],45:[1.2,[2.4,.2],[7.8,.7],[5.4,1]],32:[-1.6,[-2,.4],[-4.6,1]]};
  const WEAK={target:-1,omega:9}; // A syllable without tone drifts to the middle (Chen & Xu 2006). Its slowness is ours.
  // A Chinese tone in a phrase. `move` is what its high parts and its low parts gain, in semitones, with all levels between them in proportion.
  const moved=(levels,move)=>{
    const [ready,...targets]=levels?.length?toneOf(levels):[0,[WEAK.target,1]],top=TONES[5][0]+.3,low=TONES[21][1][0];if(!move)return [ready,...targets];
    const to=t=>t+move[1]+(move[0]-move[1])*Math.max(0,Math.min(1,(t-low)/(top-low)));
    return [to(ready),...targets.map(([t,share])=>[to(t),share])];
  };
  // Korean phrases start low, or high after a tense or breathy consonant, s or h, then rise and fall at the end (Jun 2014).
  // Low and high are 4 semitones apart, as after Seoul stops (Choi et al. 2020). The rest is ours.
  const SEOUL={low:-2,high:2,top:3.5,end:-5};
  // Pitch of a stressed syllable, in semitones: up to `high`, then down to `low`. The fall starts at the share `peak` of the
  // syllable, and at most `most` ms into it, or `last` ms if no syllable follows. `ready` is where a word that starts with
  // stress begins. English, Spanish and Portuguese are fitted, and German and Greek borrow the English size. See docs/pitch.md.
  // Tagalog (docs/text.md). `long` a stressed vowel before the last syllable, `short` one without stress, `last` in the last syllable without and with stress:
  // one speaker, one pair of words, ábot and abót (Zuraw & Roca 2025, Figure 1). `shut`: a stressed vowel before the last whose syllable is closed (ours).
  // `turn`: where pitch starts to fall in a stressed last syllable. `from` and `near`: what the consonants before and after
  // a vowel give it or take from it, so that the right length sounds. `held` brings stops to the 120 ms of [b] in that figure, and `lead` voice before their release to 65 ms.
  const TAG={long:149,short:78,shut:110,last:[167,185],turn:215,rest:-20,end:{'ʔ':30,n:16,'t̪\u031a':13,'p\u031a':13},held:{b:60,p:45,'t̪':12,'d̪':16,k:28,'ɡ':32},lead:{b:-35,'d̪':-17,'ɡ':-27},
    from:{p:6,'t̪':5,k:6,b:16,'d̪':-6,'ɡ':1,m:16,n:-5,s:1,h:1,'ɾ':-24,'ʔ':-9,'t͡ʃ':18},near:{p:22,'t̪':6,k:17,b:7,'d̪':-13,'ɡ':-4,m:7,n:-13,'ŋ':-4,'ʔ':-18,'ɾ':-12,'t͡ʃ':16,'d͡ʒ':-5},
    around:(from,coda,next)=>besideAny({coda:[coda??next]})-(TAG.from[from]??0)-(coda?0:TAG.near[next]??0)};
  // Nungon (docs/text.md). `vowel`: short and long, seven speakers telling stories (Sarvasy and others 2022, Table 7). A glide counts as long (ours).
  // `from` and `near`: what the consonants before and after a vowel give it or take from it, so that the right length sounds. `shut` and `end`: the same for a consonant that closes
  // the syllable, inside a word and at its end.
  const NUN={vowel:[89,175],from:{'':-18,'pʰ':-10,'tʰ':-10,'kʰ':-11,b:0,d:-27,'ɡ':-29,m:0,n:-19,'ŋ':-13,s:-13,h:-13,f:-13,'ɾ':-23,'ᵐb':-6,'ⁿd':-28,'ᵑɡ':-31},near:{'pʰ':16,'tʰ':9,'kʰ':18,b:16,d:4,'ɡ':13,m:16,n:4,'ŋ':11,s:-13,h:-13,'ɾ':-10,'ᵐb':16,'ⁿd':4,'ᵑɡ':11},
    shut:{'p\u031a':16,'t\u031a':9,'k\u031a':18,m:16,n:4,'ŋ':11},end:{'p\u031a':16,'t\u031a':9,'k\u031a':18,m:14,n:4,'ŋ':9,'':16},
    around:(y,next)=>-(NUN.from[y.onset.at(-1)??'']??0)-(next===undefined?NUN.end[y.coda[0]??'']??0:y.coda.length?NUN.shut[y.coda[0]]??0:NUN.near[next.onset[0]??'']??0)};
  // Kabardian (docs/text.md). `vowel`: with and without stress, read by eye from seven spectrograms in Gordon & Applebaum (2006): 220 for aː, 130 for ə and ɐ, and 100 for a last ɐ
  // without stress. The rest is ours. `held`, `from`, `near`, `shut` and `end` are set so that the right lengths sound, as in NUN. `later`: breath inside a word. It and the breath in VOTS are set so that voice starts when it should. `lead`: voice before a stop that starts a word opens.
  const KBD={vowel:{'aː':[220,130],long:[180,120],'ɐ':[130,100],'ə':[130,85]},held:{b:152,d:122,'ɡʲ':119,m:152,n:112,'ɡʷ':127,'pʰ':174,'tʰ':133,'kʰ':149,'kʷʰ':141,'qʰ':97,'qʷʰ':145,'pʼ':175,'tʼ':144,'kʲʼ':156,'kʷʼ':143,'qʼ':159,'qʷʼ':153,'fʼ':136,'ʃʼ':122,'ɬʼ':138,f:157,s:170,'ʃ':163,'ɬ':188,'ç':170,'xʷ':170,'χ':170,'χʷ':170,'ħ':170,h:105},
    from:{b:4,d:-15,'ɡʲ':-17,m:15,n:-6,'ɡʷ':-22,'pʰ':4,'tʰ':3,'kʰ':2,'kʷʰ':1,'t͡s':17,'qʰ':2,'qʷʰ':1,'t͡ʃʰ':2,'t͡sʼ':-9,'pʼ':-9,'tʼ':-9,'kʲʼ':-9,'kʷʼ':-12,'qʼ':-9,'qʷʼ':-13,'fʼ':-9,'ʃʼ':-9,'ɬʼ':-9,f:-1,s:-1,'ʃ':-1,'ɬ':-1,'ç':-1,'xʷ':-30,'χ':-26,'χʷ':-30,'ħ':-1,h:-1,'ʔ':-25,'ʔʷ':-31,'ɾ':-25},
    near:{b:4,d:-7,'ɡʲ':2,m:9,n:-7,'ɡʷ':2,'pʰ':9,'tʰ':-2,'kʰ':8,'kʷʰ':7,'t͡s':-2,'qʰ':3,'qʷʰ':5,'t͡ʃʰ':7,'t͡sʼ':-24,'pʼ':-24,'tʼ':-24,'kʲʼ':-24,'kʷʼ':-25,'qʼ':-24,'qʷʼ':-25,'fʼ':-24,'ʃʼ':-24,'ɬʼ':-24,f:-24,s:-24,'ʃ':-24,'ɬ':-24,'ç':-24,'xʷ':-25,'χ':-24,'χʷ':-25,'ħ':-24,h:-24,'ʔ':-24,'ʔʷ':-24,'ɾ':-26},
    shut:{b:9,d:-7,'ɡʲ':2,m:9,n:-7,p:0,t:-2,k:0,'kʷ':-25,'t͡s':-2,q:-1,'qʷ':-25,'t͡ʃ':7,'t͡sʼ':-24,'pʼ':-24,'tʼ':-24,'kʲʼ':-24,'kʷʼ':-24,'qʼ':-24,'qʷʼ':-25,'fʼ':-24,'ʃʼ':-24,'ɬʼ':-24,f:-24,s:-24,'ʃ':-24,'ɬ':-24,'ç':-24,'xʷ':-24,'χ':-24,'χʷ':-25,'ħ':-24,'ʔ':-24,'ɾ':-26},
    end:{b:9,d:-7,'ɡʲ':2,m:9,n:-7,p:9,t:-2,k:8,'kʷ':-25,'t͡s':-2,q:6,'qʷ':-25,'t͡ʃ':7,'t͡sʼ':-24,'pʼ':-24,'tʼ':-24,'kʲʼ':-24,'kʷʼ':-25,'qʼ':-24,'qʷʼ':-25,'fʼ':-24,'ʃʼ':-24,'ɬʼ':-24,f:-24,s:-24,'ʃ':-24,'ɬ':-24,'ç':-24,'xʷ':-25,'χ':-24,'χʷ':-25,'ħ':-24,'ʔ':-24,'ɾ':-26},
    later:{'pʰ':23,'tʰ':52,'kʷʰ':58,'qʰ':39,'qʷʰ':57,'pʼ':19,'tʼ':33,'kʷʼ':13,'kʲʼ':23,'qʼ':10,'qʷʼ':9},sink:20,lead:{b:38,d:18,'ɡʲ':34,'ɡʷ':16,'d͡z':20},
    long:(y,all)=>(KBD.vowel[y.nucleus[0]+(y.long?'ː':'')]??KBD.vowel[y.long?'long':'ɐ'])[+!(y.stress===1||all.length===1)],
    around:(y,next)=>-(KBD.from[y.onset.at(-1)??'']??0)-(next===undefined?KBD.end[y.coda[0]??'']??0:y.coda.length?KBD.shut[y.coda[0]]??0:KBD.near[next.onset[0]??'']??0)};
  // Armenian (docs/text.md). `vowel`: under stress at the end of a word, under stress before that, without stress, and [ə] (ms). Words said alone, seven spectrograms, and one speaker’s
  // stress, by eye (Seyfarth and others 2024, Figures 2, 9 and 10). The second and the last are ours. The tables work as in KBD. `coda`: closures at the end of a syllable. `press`: how long an affricate is shut before its hiss begins to form, added to `held`.
  const ARM={vowel:[150,110,80,60],held:{b:180,d:128,'ɡ':140,'d͡z':165,'d͡ʒ':196,'t͡sʰ':143,'t͡ʃʰ':176,m:158,n:118,f:95,s:105,'ʃ':105,'χ':95,h:68,p:186,t:159,k:159,'pʰ':159,'tʰ':135,'kʰ':133,'t͡s':183,'t͡ʃ':217},
    coda:{b:128,d:90,'ɡ':105,'d͡z':151,'d͡ʒ':169,'t͡sʰ':125,'t͡ʃʰ':157,m:134,n:98,'ŋ':112,p:140,t:107,k:121,'pʰ':131,'tʰ':98,'kʰ':111,'t͡s':144,'t͡ʃ':176},
    from:{b:5,d:-15,'ɡ':-18,'d͡z':24,'d͡ʒ':26,'t͡sʰ':3,'t͡ʃʰ':2,m:15,n:-5,f:0,s:0,'ʃ':0,'χ':-25,h:3,p:17,t:-1,k:6,'pʰ':2,'tʰ':3,'kʰ':2,'t͡s':37,'t͡ʃ':37,'ɾ':-24,r:23},
    near:{b:-6,d:-12,'ɡ':-4,'d͡z':-12,'d͡ʒ':-5,'t͡sʰ':-5,'t͡ʃʰ':4,m:2,n:-7,f:-30,s:-30,'ʃ':-30,'χ':-30,h:-30,p:-12,t:-7,k:2,'pʰ':-6,'tʰ':-7,'kʰ':2,'t͡s':-5,'t͡ʃ':4,'ɾ':-31,r:-47},
    shut:{b:-5,d:-12,'ɡ':-4,'d͡z':56,'d͡ʒ':49,'t͡sʰ':-5,'t͡ʃʰ':4,m:2,n:-6,'ŋ':6,f:-30,s:-30,'ʃ':-30,'χ':-30,p:-12,t:-7,k:-7,'pʰ':-6,'tʰ':-7,'kʰ':2,'t͡s':-5,'t͡ʃ':4,'ɾ':-31,r:-47},
    end:{'':-1,b:-3,d:-12,'ɡ':-4,'d͡z':-4,'d͡ʒ':3,'t͡sʰ':-5,'t͡ʃʰ':4,m:-5,n:-12,'ŋ':-4,f:-30,s:-30,'ʃ':-30,'χ':-30,p:-4,t:-5,k:2,'pʰ':-6,'tʰ':-7,'kʰ':2,'t͡s':-5,'t͡ʃ':4,'ɾ':-31,r:-47},
    press:50,
    long:(y,k,all)=>ARM.vowel[y.stress!==1&&all.length>1?y.nucleus[0]==='ə'?3:2:k===all.length-1?0:1],
    around:(y,next)=>-(ARM.from[y.onset.at(-1)??'']??0)-(next===undefined?ARM.end[y.coda[0]??'']??0:y.coda.length?ARM.shut[y.coda[0]]??0:ARM.near[next.onset[0]??'']??0)};
  // Balsas Nahuatl of Oapan (docs/text.md). `vowel`: short without and with stress, from six speakers (Guion et al. 2010, Figures 9 and 10, by eye, for a), then long (ours).
  // `tones` are targets in semitones from 140 Hz, set so that the middle of each vowel matches Figure 4b, read by eye. `from` and `near` work as in KBD.
  const OAP={vowel:[[55,64],[85,100]],held:{p:122,t:118,k:122,'kʷ':122},puff:{p:12,t:18,k:28,'kʷ':28},press:20,lead:110,
    from:{'':-20,t:-6,p:16,k:-6,'kʷ':-6,'t͡ɬ':-1,'t͡s':-1,'t͡ʃ':-1,s:-10,'ʃ':-10,h:-10,m:10,n:-11},
    near:{t:-2,p:5,k:14,'kʷ':13,'t͡ɬ':5,'t͡s':1,'t͡ʃ':14,s:-18,'ʃ':-18,h:-18,m:29,n:10},shut:{'ɬ':-18},
    end:{'':11,'t͡ɬ':4,'ɬ':-20,n:9,h:-20,'ç':-20,k:13,s:-20,m:28,t:-1,p:14,'t͡ʃ':13,'t͡s':-1,'ʃ':-20},
    tones:{rest:-.9,high:.9,dip:-1.35,last:1.45,top:2.2,held:1.4,end:-2,after:-.8},
    long:y=>OAP.vowel[+!!y.long][+(y.stress===1)],
    around:(y,next)=>-(OAP.from[y.onset.at(-1)??'']??0)-(y.coda.length?(next?OAP.shut:OAP.end)[y.coda[0]]??OAP.near[y.coda[0]]??0:next?OAP.near[next.onset[0]??'']??0:OAP.end['']??0)};
  // Tamil (docs/text.md). `first`, `short`, `many`, `only`: the first vowel before one consonant and before two in words of two syllables, in longer words, and in words of one
  // syllable, short and long, from four speakers (Balasubramanian 1981). Later vowels are ours. `tones` are semitones from 140 Hz. `from` and `near` work as in KBD.
  const TAM={one:{i:[97,197],e:[96,192],a:[104,210],o:[94,188],u:[97,192],'ə':[101,201],'ɨ':[103,212]},two:{i:[70,140],e:[77,150],a:[84,176],o:[72,144],u:[70,139],'ə':[80,144],'ɨ':[75,145]},
    many:{i:[74,146],e:[80,152],a:[85,162],o:[79,154],u:[73,147],'ə':[82,160],'ɨ':[78,150]},lone:{i:[94,230],e:[100,244],a:[133,261],o:[100,251],u:[119,232],'ə':[110,240],'ɨ':[105,235]},later:[75,120],end:1.25,
    held:{n:95,'ɳ':95,l:85,'ɭ':85,'n̪':55},puff:{p:14,'t̪':21,'ʈ':2,k:10},inside:{p:14,'t̪':10,'ʈ':2,k:2},press:25,
    more:{p:[39,102],'t̪':[7,70],'ʈ':[23,86],k:[22,85],'t͡ʃ':[65,125],m:[118,118],n:[116,116],'ɳ':[125,125],l:[100,100],'ɭ':[100,100]},
    twice:(s,y,n)=>(TAM.more[s]??[90,90])[+(n===2&&!y.long)],
    from:{'t̪':-12,p:8,k:-21,'ɕ':-43,m:-1,n:-23,s:-17,h:-17,'ʈ':-29,b:-1,'d̪':-23,'ɡ':-17,r:5,'':-22,'ɽ':-21,'ɾ':-28,'ɳ':-14,'t͡ʃ':-9,'ɖ':-31,'d͡ʒ':35,l:-15,'ɭ':-15,'ɻ':-15,'ʋ':-15,j:-15,w:-15,'ɦ':-15,'β':-15,'ð':-15,'ɲ':-6,'ʂ':-17},
    near:{'t̪':10,'ɽ':-9,'ɕ':-11,'ɾ':-13,m:34,n:6,'ɳ':15,s:-11,'ʂ':-11,'d͡ʒ':14,l:-15,'ɭ':-15,'ɻ':-15,'ʋ':-15,j:-15,w:-15,'ɦ':-15,'β':-15,'ð':-15,h:-15,'ɡ':11,b:11,'d̪':10,'ɖ':11,'ʈ':11,p:11,k:11,'t͡ʃ':20},
    shut:{p:11,'t̪':9,'ʈ':11,k:11,'t͡ʃ':20,m:33,n:7,'ɳ':15,'ŋ':15,'n̪':6,'ɲ':15,'ɾ':-13},end2:{m:34,'':9,n:-4,'ɳ':6},
    tones:{start:-.6,high:4,last:-3.5,one:1},
    key:s=>({'ɪ':'i','ɛ':'e','ʊ':'u','ʌ':'a','ɯ':'ɨ'})[s[0]]??s[0],
    long:(y,k,all)=>{const n=all.length,big=+!!(y.long||y.nucleus[1]),end=k===n-1;
      return n===1?TAM.lone[TAM.key(y.nucleus[0])][big]:k?TAM.later[big]*(end?TAM.end:1):(n>2?TAM.many:y.coda.length?TAM.two:TAM.one)[TAM.key(y.nucleus[0])][big]},
    around:(y,next)=>-(TAM.from[y.onset.at(-1)??'']??0)-(y.coda.length?(next?TAM.shut:TAM.end2)[y.coda[0]]??TAM.near[y.coda[0]]??0:next?TAM.near[next.onset[0]??'']??0:TAM.end2['']??0)};
  // Even (docs/text.md). `vowel` and `long`: means of four speakers of the Bystraia dialect, read by eye (Aralova 2015). [iː] is ours for the gliding vowels, which take `glide` (ours).
  // [ə] is two thirds of [e], as Morozova and others measured (2023), and [ɐ] of [a] is ours, as are `end`, breath after p and t, and `tones`, in semitones. `from` and `near` work as in KBD.
  const EVE={vowel:{i:100,'ɪ':134,e:93,a:99,o:93,'ɔ':120,u:88,'ʊ':88,'ə':62,'ɐ':66},lengthy:{i:216,'ɪ':189,e:160,a:200,o:208,'ɔ':216,u:215,'ʊ':221},glide:{ie:170,'ɪa':200},end:1.2,puff:{p:25,t:30,k:46,q:47},
    from:{b:18,p:7,t:6,k:5,d:-12,q:5,'ɡ':-14,s:2,'t͡ʃ':11,'ħ':1,'d͡ʒ':30,m:18,n:-4,'ɲ':2,'ŋ':2,'ɣ':-14,w:-14,j:-14,l:-14,'ɫ':-14,'lʲ':-14,r:-4,'':-15},
    near:{b:9,p:5,t:-9,k:1,d:-14,q:-1,'ɡ':-5,s:-31,'t͡ʃ':0,'ħ':-31,'d͡ʒ':-6,m:5,n:-14,'ɲ':-5,'ŋ':-5,r:-48,'ɣ':-16,w:-16,j:-16,l:-16,'ɫ':-16,'lʲ':-16},
    shut:{p:-7,t:-9,d:-14,'ɡ':-5,q:-8,k:-8,'ɣ':-16,'t͡ʃ':0,s:-31,'ħ':-31,'d͡ʒ':-6,m:5,n:-14,'ɲ':-5,'ŋ':-5,r:-48,w:-16,j:-16,l:-16,'ɫ':-16,'lʲ':-16},
    end2:{'':-1,p:9,k:1,t:-9,d:-13,q:-1,'ɡ':-5,'ɣ':-15,s:-31,'t͡ʃ':0,'ħ':-31,'d͡ʒ':-6,m:9,n:-13,'ɲ':-5,b:9,'ŋ':-5,w:-15,j:-15,l:-15,'ɫ':-15,'lʲ':-15,r:-48},
    tones:{start:0,ready:1.6,top:2,low:-1,end:-3},
    long:(y,k,all)=>(EVE.glide[y.nucleus.join('')]??(y.long?EVE.lengthy:EVE.vowel)[y.nucleus[0]])*(k===all.length-1&&!y.long?EVE.end:1),
    around:(y,next)=>-(EVE.from[y.onset.at(-1)??'']??0)-(y.coda.length?(next?EVE.shut:EVE.end2)[y.coda[0]]??EVE.near[y.coda[0]]??0:next?EVE.near[next.onset[0]??'']??0:EVE.end2['']??0)};
  // Irish (docs/text.md). `vowel`: medians of two men inside a phrase (FLEURS, Conneau et al. 2022). The last vowel is longer by `end` (ours), and [ə] is ours.
  // `puff`: breath at the start of a word, one woman from Connemara (Ní Chiosáin & Padgett 2012, appendix), with k and c ours. `later`: inside a word, half of that (ours), and `less`, after s.
  // `tones`, in semitones, are ours. The peak sits at the start of the stressed syllable (Dalton & Ní Chasaide 2005). `from` and `near` work as in KBD.
  const IRI={vowel:{a:96,'ɔ':76,'ɛ':80,'ɪ':64,'ʊ':60,'ə':60,'iː':120,'eː':144,'ɑː':136,'oː':136,'uː':112,'iə':140,'uə':120,'əi':188,'əu':152},end:1.5,puff:{p:81,'pʲ':88,'t̪':95,'tʲ':127,k:95,c:110},less:15,hiss:40,
    from:{'':-15,b:5,'bʲ':4,'pʲ':-7,p:-7,'t̪':-8,'tʲ':-8,'dʲ':-3,'d̪':-25,k:-8,c:-9,'ɡ':-26,f:-10,'ɟ':-26,'fʲ':-10,s:-10,v:-14,'vʲ':-14,'ʃ':-10,x:-10,'ç':-10,m:4,h:-19,'mʲ':4,'nʲ':-17,'ɲ':-11,n:-16,'ŋ':-10,'ɾ':-21,'ɾʲ':-21,'ɫ':-14,'lʲ':-14,j:-14,w:-14,'ɣ':-14},
    near:{b:10,'bʲ':14,'pʲ':14,p:18,'t̪':3,'tʲ':4,'dʲ':-1,'d̪':-1,k:13,c:14,'ɡ':7,f:-18,'ɟ':8,'fʲ':-18,s:-18,v:-16,'vʲ':-16,'ʃ':-18,x:-18,'ç':-18,m:18,h:-18,'mʲ':13,'nʲ':-1,'ɲ':8,n:-1,'ŋ':7,'ɾ':-20,'ɾʲ':-20,'ɫ':-16,'lʲ':-16,j:-16,w:-16,'ɣ':-16},
    shut:{p:6,b:18,'pʲ':6,'bʲ':15,'t̪':4,'tʲ':4,'d̪':-1,'dʲ':-1,k:5,c:6,'ɡ':7,'ɟ':8,f:-18,v:-16,'fʲ':-18,'vʲ':-16,s:-18,'ʃ':-18,x:-18,m:18,'ç':-18,'mʲ':14,n:-1,'nʲ':-1,'ŋ':7,'ɲ':8,'ɾ':-20,'ɾʲ':-20,'ɫ':-16,'lʲ':-16,j:-16,w:-16,'ɣ':-16},
    end2:{'':5,p:9,b:9,'pʲ':9,'bʲ':9,'t̪':1,'tʲ':2,'d̪':-3,'dʲ':-3,k:12,c:12,'ɡ':6,'ɟ':6,f:-20,'fʲ':-20,v:-15,'vʲ':-15,s:-20,'ʃ':-20,x:-20,'ç':-20,m:9,'mʲ':9,n:-3,'nʲ':-3,'ŋ':6,'ɲ':6,'ɾ':-22,'ɾʲ':-22,'ɫ':-15,'lʲ':-15,j:-15,w:-15,'ɣ':-15},
    tones:{start:0,ready:2.6,top:3,low:-2,end:-4},
    hard:/^([pbmfvnsɾ]|[td]̪)$/,
    // A slender t hisses for about 40 ms more than it is asked to.
    puffed:(s,k,prior)=>/^[sʃ]$/.test(prior??'')&&IRI.puff[s]?IRI.less:IRI.puff[s]&&IRI.puff[s]*(k?.5:1)-(s==='tʲ'?IRI.hiss:0),
    key:s=>({i:'iː',u:'uː',e:'eː',o:'oː','ɑ':'ɑː'})[s]??s,
    soft:s=>/ʲ$|^[ʃçcɟjɲʒ]$/.test(s??''),
    long:(y,k,all)=>IRI.vowel[y.nucleus[1]?y.nucleus.join(''):IRI.key(y.nucleus[0])]*(k===all.length-1?IRI.end:1),
    around:(y,next)=>-(IRI.from[y.onset.at(-1)??'']??0)-(y.coda.length?(next?IRI.shut:IRI.end2)[y.coda[0]]??IRI.near[y.coda[0]]??0:next?IRI.near[next.onset[0]??'']??0:IRI.end2['']??0)};
  // Tok Pisin (docs/text.md). `vowel`: means of one recorded reading (Salesky et al. 2020). The last vowel is longer by `end`, and a gliding vowel by `glide`, both from the same
  // files. `held` aims at the consonants of those files. `puff`, the breath, is ours, and so are `tones`, in semitones. `from` and `near` work as in KBD.
  const TOK={vowel:{i:69,e:71,a:81,o:86,u:67},end:1.7,glide:1.9,held:{p:137,t:103,k:107,b:134,d:92,'ɡ':107,m:134,n:80},puff:{p:15,t:20,k:30},press:25,
    from:{p:18,t:-1,k:-2,b:10,d:-12,'ɡ':-19,m:10,n:-10,'ŋ':-6,l:-15,f:-6,s:-6,v:-6,'ɾ':-18,j:-15,w:-15,h:-6,'d͡ʒ':79},
    near:{p:-3,t:-3,k:8,b:13,d:-6,'ɡ':2,m:14,n:-5,'ŋ':3,l:-15,f:-25,s:-25,v:-25,'ɾ':-27,j:-15,w:-15,h:-25,'d͡ʒ':1},shut:{k:-3},end2:{p:13,k:7,m:13,n:-7,'ŋ':1},
    tones:{start:0,top:3,mid:0,end:-3,late:.1,sooner:120},
    long:(y,k,all)=>TOK.vowel[y.nucleus[0]]*(y.nucleus[1]?TOK.glide:1)*(k===all.length-1?TOK.end:1),
    around:(y,next)=>-(TOK.from[y.onset.at(-1)??'']??0)-(y.coda.length?(next?TOK.shut:TOK.end2)[y.coda[0]]??TOK.near[y.coda[0]]??0:next?TOK.near[next.onset[0]??'']??0:TOK.end2['']??0)};
  // Haitian Creole (docs/text.md). `vowel`: medians of one recorded reading (Salesky et al. 2020), then `nose` for a vowel said through the nose, and `end` for the last
  // syllable. `held` from the same files. `puff`, the breath, is ours. `tones`: semitones from 175 Hz (Teixeira Kalkhoff, Figure 2, by eye). `from` and `near` work as in KBD.
  const HAT={vowel:{i:87,e:85,'ɛ':95,a:108,'ɔ':108,o:90,u:105},nose:115,end:1.1,held:{p:155,t:116,k:118,b:140,d:118,'ɡ':123,m:140,n:101},puff:{p:15,t:20,k:30},press:25,
    from:{p:19,t:0,k:-2,b:9,d:-19,'ɡ':-21,m:9,n:-11,'ŋ':-10,l:-15,f:-6,s:-6,'ʃ':-6,v:-6,z:-6,'ʒ':-6,'ɣ':-6,j:-15,w:-15,'ɥ':-15,h:-6,'t͡ʃ':3,'d͡ʒ':80},
    near:{p:0,t:-1,k:9,b:16,d:-6,'ɡ':3,m:16,n:-6,'ŋ':3,l:-15,f:-23,s:-23,'ʃ':-23,v:-23,z:-23,'ʒ':-23,'ɣ':-23,j:-15,w:-15,'ɥ':-15,h:-23,'t͡ʃ':8,'d͡ʒ':2},shut:{k:0},end2:{p:16,k:8,'ŋ':3},
    tones:{start:.4,hold:0,last:-3.2},
    long:(y,k,all)=>(y.nucleus[0].endsWith('\u0303')?HAT.nose:HAT.vowel[y.nucleus[0]])*(k===all.length-1?HAT.end:1),
    around:(y,next)=>-(HAT.from[y.onset.at(-1)??'']??0)-(y.coda.length?(next?HAT.shut:HAT.end2)[y.coda[0]]??HAT.near[y.coda[0]]??0:next?HAT.near[next.onset[0]??'']??0:HAT.end2['']??0)};
  // Basque (docs/text.md). `vowel`: means in running speech (Egurtzegi & Carignan 2020, Table VIII). The last vowel is longer by `end`, and a gliding vowel by `glide` (ours).
  // `puff` gives the breath of Table IX: 19 ms for p t, 26 for k, and 30, 33, 36 for pʰ tʰ kʰ. `coda` is `near` for a consonant that ends the syllable.
  // `tones` are ours: semitones at the start, at the top of the stressed syllable, and at the end. `from` and `near` work as in KBD.
  const BAS={vowel:{i:81,e:76,a:88,o:98,u:85,y:79},end:1.6,glide:1.5,held:{'s̺':80,'z̺':80},puff:{p:18,t:27,k:27,'pʰ':22,'tʰ':41,'kʰ':36,c:26},
    from:{'':-8,b:8,c:-3,d:-21,f:-7,h:-7,k:0,'kʰ':-3,m:8,n:-13,p:4,'pʰ':4,r:15,s:-7,'s̺':-27,t:1,'tʰ':1,'t͡s':2,'t͡s̺':-33,'t͡ʃ':2,'ŋ':-7,'ɟ':-23,'ɡ':-22,'ɲ':-8,'ɾ':-18,'ʃ':-7,'ʒ':-7,z:-7,'z̺':-7},
    near:{b:8,c:7,d:-8,f:-25,h:-25,k:7,'kʰ':7,m:10,n:-8,p:8,'pʰ':8,r:-42,s:-25,'s̺':-25,t:-4,'tʰ':-4,'t͡s':-4,'t͡s̺':7,'t͡ʃ':6,'ŋ':2,'ɟ':1,'ɡ':1,'ɲ':2,'ɾ':-27,'ʃ':-25,'ʒ':-25,z:-25,'z̺':-25},
    coda:{s:-20,'s̺':-20,'ʃ':-20,'ɾ':-22,f:-20,'t͡s':-8},
    tones:{start:0,top:3,end:-3,late:.45},
    long:(y,k,all)=>BAS.vowel[y.nucleus[0]]*(y.nucleus[1]?BAS.glide:1)*(k===all.length-1?BAS.end:1),
    around:(y,next)=>-(BAS.from[y.onset.at(-1)??'']??0)-(y.coda[0]?BAS.coda[y.coda[0]]??BAS.near[y.coda[0]]??0:next?BAS.near[next.onset[0]??'']??0:0)};
  // Guaraní (docs/text.md). `vowel`: under stress at the end of a word and before, and without stress (ours). `held`: a stop before a stressed vowel, oral and nasal, and `puff`:
  // its breath (Walker 1998). `tones`: semitones from 200 Hz (one woman, Jun & Zubizarreta 2022, Figures 1 and 2, by eye). `from` and `near` work as in KBD.
  const GUA={vowel:[190,150,90],held:{p:[226,216],t:[195,193],k:[209,199],'kʷ':[209,199]},puff:{p:[21,22],t:[28,35],k:[40,40],'kʷ':[40,40]},press:0,
    from:{'d͡ʒ':5,h:-3,k:0,'kʷ':0,m:11,n:-10,p:3,s:-3,t:2,'ŋ':-3,'ɲ':-3,'ɾ':-21,'ʃ':-3,'ʔ':-28,'ᵐb':6,'ᵑɡ':-19,'ᵑɡʷ':-20,'ⁿd':-18},
    near:{'d͡ʒ':1,h:-24,k:8,'kʷ':8,m:8,n:-7,p:8,s:-24,t:-2,'ŋ':2,'ɲ':2,'ɾ':-26,'ʃ':-24,'ʔ':-23,'ᵐb':8,'ᵑɡ':2,'ᵑɡʷ':2,'ⁿd':-7},
    tones:{high:4.9,lone:2.8,low:-1.4,sharp:-5,top:4.5,end:-1.8,last:-4},
    nosy:y=>+y.nucleus[0].endsWith('\u0303'),
    around:(y,next)=>-(GUA.from[y.onset.at(-1)??'']??0)-(next?GUA.near[y.coda[0]??next.onset[0]??'']??0:0)};
  // Mongolian (docs/text.md). `long` and `short`: the first vowel in a word of one syllable, and before that in an open and a closed syllable (five speakers, Kenstowicz 2023).
  // `later` and `weak`: a full and a weak vowel after the first syllable; the first is ours, the second read by eye from two words (Karlsson). `puff`: breath after the first
  // stop, by what follows its vowel: a sonorant, a plain stop or [s], and an aspirated stop; then later in a word. `ahead`: breath before a later stop, inside and at the end of a word
  // (eight speakers, Jatteau & Hejná 2018). `tones`: semitones from 102 Hz (one speaker, Karlsson, by eye). `from`, `near`, `shut` and `end` work as in KBD.
  const MON={long:[350,237,186],short:[136,90,78],later:150,weak:60,puff:[63,52,34,45],ahead:[52,46],press:0,
    from:{b:8,f:-7,'kʰ':-6,m:8,'mʲ':8,n:-13,'nʲ':-13,p:15,'pʰ':-6,s:-7,t:-8,'tʰ':-6,'t͡s':-5,'t͡sʰ':-27,'t͡ʃ':-5,'t͡ʃʰ':-27,x:-7,'xʲ':-8,'ɡ':-7,'ɢ':-20,'ʃ':-7,r:15,'rʲ':15},
    near:{b:16,f:-22,'kʰ':-22,m:19,'mʲ':19,n:-5,'nʲ':-5,'pʰ':-22,s:-22,t:-1,'tʰ':-22,'t͡s':-1,'t͡sʰ':-22,'t͡ʃ':9,'t͡ʃʰ':-22,x:-22,'xʲ':-22,'ɡ':4,'ɢ':3,'ʃ':-22,r:-39,'rʲ':-39},
    shut:{b:16,'kʰ':-22,m:21,n:-3,'nʲ':-3,'pʰ':-22,s:-22,t:-1,'tʰ':-22,'t͡s':-1,'t͡sʰ':-22,'t͡ʃ':9,'t͡ʃʰ':-22,x:-22,'xʲ':-22,'ŋ':9,'ɡ':4,'ɢ':3,'ɬ':-22,'ʃ':-22,r:-39,'rʲ':-24},
    end:{'':8,b:16,'kʰ':-32,m:16,n:-5,'nʲ':-5,'pʰ':-32,s:-22,t:0,'tʰ':-32,'t͡s':0,'t͡sʰ':-32,'t͡ʃ':9,'t͡ʃʰ':-32,x:-22,'xʲ':-22,'ŋ':4,'ɡ':4,'ɢ':3,'ʃ':-22,r:-36,'rʲ':-24},
    tones:{long:[1,4.3],short:[1,-.7],last:[2,-3]},
    strong:s=>/ʰ$/.test(s??''),
    vowel:(y,k,all)=>y.nucleus[0]==='ə'?MON.weak:k?MON.later*(y.long||y.nucleus[1]?1:.6):MON[y.long||y.nucleus[1]?'long':'short'][all.length===1?0:y.coda.length?2:1],
    around:(y,next)=>-(MON.from[y.onset.at(-1)??'']??0)-(next===undefined?MON.end[y.coda[0]??'']??0:y.coda.length?MON.shut[y.coda[0]]??0:MON.near[next.onset[0]??'']??0)+(MON.strong(y.coda[0]??next?.onset[0])?MON.ahead[+(next===undefined)]:0)};
  // Dinka (docs/text.md). `vowel`: short, mid and long, as inside a sentence (ten speakers, in Remijsen & Manyang 2009). `from` and `end` make up for what
  // the consonants take, so that these lengths sound. `tones`: in semitones from 110 Hz, where pitch starts, then each target and the share of the
  // syllable when it takes over from the one before (one man, Figure 3a, read by eye). `breathy`: how far apart the folds stand, `BREATHY` in docs/text.md.
  const DIN={vowel:[70,100,150],from:{b:15,p:18,'t̪':-1,'ŋ':-1,'d̪':-6,m:15,r:21,d:-7,k:4,l:17,'n̪':-6,'ɟ':-2,w:44,c:3,n:-7,'ɡ':-1,j:19,'ɲ':-2,'ɣ̞':4,'ɦ':53},end:{'t̪':-2,t:-5,p:9,m:14,k:5,c:5,'':3,'ŋ':3,n:-6,r:-43,'ɲ':3,'n̪':-4},near:{},breathy:1.8,
    tones:{H:[-.8,[2.3,.3],[1,1]],HL:[-.3,[4,.15],[-2.2,1]],L:[2.2,[.6,.4],[-4.2,1]],LH:[-2.2,[-.4,.5],[-1.2,1]],'':[0,[0,1]]},
    long:y=>DIN.vowel[(y.long?1:0)+(y.over?1:0)],
    around:(y,next)=>-(DIN.from[y.onset.at(-1)??'']??0)-(y.coda.length?DIN.end[y.coda[0]]??0:next?DIN.near[next.onset[0]??'']??0:DIN.end['']??0)};
  // Mapudungun (docs/text.md). `vowel`: open at the end of a word, open and stressed elsewhere, and all others, read by eye from four words of one man
  // (Molineaux 2017, Figure 1). The rest of the table makes up for what neighbors take from a vowel, so that the right lengths sound.
  const MAP={vowel:[115,100,65],press:50,held:{p:131,k:112,t:107,'t͡ʃ':166,m:135,n:103,'t̪':110,'ʈ͡ʂ':167,'n̪':105,'ɲ':122,f:81,'θ':68,l:60,'ʎ':60,w:64,s:86,'ŋ':117,'ʐ':70,'ʃ':86,'l̪':60},
    coda:{m:134,n:103,'n̪':103,'ɲ':122,f:100,'θ':100,s:100,'ŋ':117,'ʃ':100},from:{p:20,k:4,t:6,'t͡ʃ':33,m:16,n:-5,'t̪':5,'ʈ͡ʂ':4,'n̪':-5,'ɲ':1,'θ':3,s:1,'ŋ':1,l:-15,'l̪':-15,'ʎ':-15},inner:{'':-25,p:3,t:-15,k:-10,'t͡ʃ':19,'ʈ͡ʂ':-11,f:-15,n:-20,'t̪':-9,'n̪':-19,'ɲ':-20,'θ':-13,s:-17,'ŋ':-15,'ʃ':-15,l:-32,'l̪':-32,'ʎ':-32},near:{p:-8,k:10,t:10,'t͡ʃ':19,m:3,n:16,'t̪':12,'ʈ͡ʂ':19,'n̪':18,'ɲ':24,f:-29,'θ':-13,s:-13,'ŋ':24,'ʃ':-13},
    shut:{m:4,n:16,'n̪':18,'ɲ':24,f:-29,'θ':-13,s:-13,'ŋ':24,'ʃ':-13},end:{m:2,n:16,'n̪':17,'ɲ':24,f:-28,'θ':-13,s:-13,'ŋ':24,'ʃ':-13},
    long:(y,k,all)=>MAP.vowel[y.coda.length?2:k===all.length-1?0:y.stress===1?1:2],
    around:(y,next)=>-((next?MAP.inner:MAP.from)[y.onset.at(-1)??'']??0)-(next===undefined?MAP.end[y.coda[0]??'']??0:y.coda.length?MAP.shut[y.coda[0]]??0:MAP.near[next.onset[0]??'']??0)};
  // Triqui of San Martín Itunyoso (docs/text.md). `rhyme`: how long the end of a last syllable lasts with each tone, in words of one syllable (six
  // speakers, DiCanio 2008, Table 7.2). In longer words the last one has the share `inner` and the others 81 ms. An h takes 0.4 of it and a glottal
  // stop half (both after the text of Chapter 7). `held`, `puff`, `from`, `near` and `end` are set so that the measured closures, breath and vowels come out.
  const TRI={rhyme:{'':{4:154,3:175,2:149,1:125,43:116,32:190,31:170},h:{4:169,3:200,2:182,1:139,43:169,32:170,35:140,13:178},'ʔ':{4:155,3:155,2:131,1:164}},inner:.75,weak:81,part:{'':1,h:.6,'ʔ':.55},creak:30,press:50,
    held:{'kʷː':161,p:131,'ʈ͡ʂ':171,k:131,'t͡ʃ':161,'ʈ͡ʂː':218,t:125,'kː':176,'t͡ʃː':183,'kʷ':113,'t͡s':133,'tː':198,'ᵑɡ':147,'ⁿd':132,'ʃ':94,s:94,n:124,'nː':207,m:165,'mː':248,'ᵑɡʷ':147,'β':90,'βː':153,j:90,'jː':153,l:90,'lː':153,'ʔ':60,'ɾ':50},
    near:{'kʷː':6,p:-10,'ʈ͡ʂ':7,k:2,'t͡ʃ':6,'ʈ͡ʂː':7,t:-3,'kː':2,'t͡ʃː':6,'kʷ':2,'t͡s':-3,'tː':-4,'ᵑɡ':1,'ⁿd':-12,'ʃ':-26,s:-26,n:-8,'nː':-8,m:12,'mː':12},
    from:{'kʷː':3,p:18,'ʈ͡ʂ':-3,k:4,'t͡ʃ':26,'ʈ͡ʂː':-7,t:5,'kː':3,'t͡ʃː':2,'kʷ':3,'t͡s':11,'tː':-6,'ᵑɡ':-17,'ⁿd':-15,'ʃ':-1,s:-1,n:-6,'nː':-7,m:16,'mː':16},end:{},
    base:s=>s?.replace(/^ˀ/,'')??'',
    // In semitones from 168 Hz, between the two middle tones: where pitch starts, then each target and the share of the syllable when it takes over from the one before.
    tones:{'':{4:[2.7,[2.7,1]],3:[1.5,[.9,1]],2:[-.6,[-1.2,1]],1:[-1.5,[-2.7,1]],43:[3.5,[3,.15],[.2,1]],32:[1.8,[1,.15],[-.4,1]],31:[1.2,[-4.3,.55],[-2.9,1]]},
      h:{4:[3.1,[3,.3],[.2,1]],3:[1.4,[1,.55],[-.6,1]],2:[.1,[-.6,.45],[-2.9,1]],1:[-2.5,[-2.9,.4],[-2.3,1]],43:[3.5,[3,.15],[.2,1]],32:[1.8,[.9,.5],[-.8,1]],35:[3.8,[7.2,.6],[4.2,1]],13:[-1.5,[-1.9,.15],[2,1]]},
      'ʔ':{4:[2.7,[.5,1]],3:[1.5,[-.7,1]],2:[-1.5,[-5,1]],1:[-1.8,[-8,1]]}},
    long:(y,k,all)=>k<all.length-1?TRI.weak:(TRI.rhyme[y.coda[0]??''][y.tone.join('')]??150)*(all.length>1?TRI.inner:1),
    around:(y,next)=>-(TRI.from[TRI.base(y.onset.at(-1))]??0)-(next?TRI.near[TRI.base(next.onset[0])]??0:TRI.end[y.coda[0]??'']??0)};
  const MELODY={
    en:{high:3,low:-3,peak:.66,most:174,ready:1}, de:{high:3,low:-3,peak:.98,most:205,ready:1}, el:{high:3,low:-3,peak:.66,most:174,ready:1},
    es:{high:2.5,low:-3,peak:1,most:400,last:240,ready:2.5}, mi:{high:2.5,low:-3,peak:1,most:400,last:240,ready:0}, pt:{high:3,low:-4.5,peak:.7,most:400,last:185,ready:2}, fr:{high:2,low:-4,peak:0,most:0,ready:2},
    it:{high:2.5,low:-3,peak:1.2,most:400,last:240,ready:1.5}, ar:{high:2,low:-1.8,peak:1,most:400,last:240,ready:0}, tr:{high:3,low:-3,peak:1,most:400,ready:.3}, fi:{high:2,low:-4.5,ready:0}, et:{high:4.4,low:-4.5,ready:0},
    ru:{high:5.5,low:-5.5,peak:.72,most:400,last:100,ready:0}, pl:{high:3,low:-3,peak:.75,most:400,last:130,ready:.5}, ka:{high:3.4,low:-3,peak:.8,most:400,last:130,ready:0}, sw:{high:2.5,low:-3,peak:.9,most:400,last:200,ready:0}, xh:{high:1,low:-3,peak:.6,most:400,last:200,ready:0}, qu:{high:3.1,low:-3.1,peak:.76,most:400,last:130,ready:0},
    haw:{high:2.5,low:-3,peak:1,most:400,last:240,ready:0}, quc:{high:3,low:-3,peak:1,most:400,last:200,ready:0}, id:{high:2,low:-4,peak:1,most:400,last:200,ready:0}, tl:{high:2,low:-3,peak:1,most:400,last:TAG.turn,ready:2}, arn:{high:8,low:-4,peak:1,most:400,turn:-.2,ready:-4}, hy:{high:1.5,low:-2.5,peak:.4,most:400,last:130,ready:0}, kbd:{high:4,low:-3,peak:.9,most:400,last:130,ready:0}, yuw:{high:2,low:-2.8,peak:1,most:400,last:110,ready:1.5}, hi:{high:3,low:-4,ready:-1.5}};
  const RISE=60; // Pitch starts to rise this long before a stressed syllable inside a word (ours, ms).
  // Turkish and Finnish: how long each vowel sounds (ms), so that length can tell words apart. Finnish: the pattern of Suomi (2006,
  // Table 1), 1.3 times as long, which brings short and long vowels to the 80 and 180 ms of Isei-Jaakkola (2003). A short vowel is
  // longer if it fills the second beat of the word, as in *tuli*. Turkish: 1.1 times as long with stress (Pycha 2006). The rest is ours.
  // Before a voiceless fricative or a tap a vowel sounds shorter than planned. This makes up for it in Māori and Yoruba,
  // and in Māori also before a closure made with the tongue.
  const beside=y=>/^[sʃfh]$/.test(y?.onset[0]??'')?30:y?.onset[0]==='ɾ'?20:0;
  // The same for the languages added last, before any breath or hiss.
  const besideAny=(y,next)=>{const s=plainOf(y.coda[0]??next?.onset[0]??'');return /^[sʃfçxχhɕʂɬ]$/.test(s)?30:s==='ɾ'?20:/^([pkcqʈ]|t̪?|[tʈ]͡.)[ʰʼ]?$/.test(s)?15:0}, stressed=(y,all)=>y.stress===1||all.length===1;
  // The parts of a symbol: a nasal start, as in [ᵐb], what the back of the tongue does in a click, and marks for breath and larynx.
  const isSoft=s=>/ʲ$|^(j|t͡ɕ|d͡ʑ|ɕː?)$/.test(s??''); // Russian consonants made with the tongue near the palate.
  const START=/^[ᵐⁿᶮᵑᶬ]/, ACCOMPANY=/^[kɡŋ]\u030a?͡(?=[ǀǃǁ])/, MARKS=/[ʰʼʱˀ\u0348\u031a]/g, isClick=s=>/[ǀǃǁ]/.test(s), coreOf=s=>s.replace(START,''),
    APICAL={'s̺':'ʂ','z̺':'ʐ','t͡s̺':'ʈ͡ʂ'}, baseOf=s=>APICAL[s]??coreOf(s).replace(ACCOMPANY,'').replace(MARKS,''), humOf=s=>/^[mnŋɲ]\u0329$/.test(s??'')?s[0]:null;
  // Estonian feet: which syllable of its foot this is, whether that is short (0), long (1) or overlong (2), and whether it has the main stress.
  const footOf=(all,k)=>{let at=k;while(at>0&&!all[at].stress)at--;const y=all[at];
    return {step:k-at,size:y.over?2:y.long||y.nucleus[1]||y.coda.length?1:0,first:y.stress===1||all.length===1}};
  const RU_MORE=[-10,-6,-10], RU_FIRST=20;
  const TIMED={
    // Hindi: three men (Ohala & Ohala 1992, read by eye from its figures). A word of one syllable: 180 and 75 ms for long and short vowels. The first of two:
    // about 125 and 65, and 12 less before a long consonant. A long vowel is 15 ms longer before a voiced stop. The last vowel is ours.
    hi:(y,k,all)=>{const big=y.long||y.nucleus[1],end=k===all.length-1,next=y.coda[0]??all[k+1]?.onset[0]??'',twin=!end&&y.coda.length===1&&all[k+1].onset[0]?.startsWith(y.coda[0]);
      return (all.length===1?big?180:75:end?big?y.coda.length?165:110:y.coda.length?80:60:big?96:!k&&y.onset.length?/^([pkʈ]|t̪|t͡ʃ)ʰ?$/.test(y.onset.at(-1))?40:55:65)-(twin?12:0)+(big&&/^([bdɡɖ]|d̪)ʱ?$|^d͡ʒ/.test(next)?15:0)+(/^([bdɡɖmnɳlʋjɽ]|d̪)/.test(next)?17:0)+besideAny(y,all[k+1])},
    // Hawaiian: stressed ai, au, ei and ou last about 145 ms in the sentences of eight elders (Kettig 2023, Figure 4, by eye). A long vowel is given
    // the same, and one that is long and glides half as much again. Short ones are ours, near those of Māori.
    haw:(y,k,all)=>((y.long?145:y.nucleus[1]?145:80)*(y.long&&y.nucleus[1]?1.4:1)*(y.stress===1?1.1:1))*(k===all.length-1?all.length===1?1.4:y.long||y.nucleus[1]?1:1.2:1)+besideAny(y,all[k+1]),
    // Russian: means of nine speakers in a sentence, with stress, right before it, and elsewhere (Padgett & Tabain 2005, Table A1): 112, 64
    // and 49 ms after a hard consonant, 132, 57 and 53 after a soft one. The last vowel is 1.3 times as long (ours).
    // RU_MORE makes up for what neighbors take from each kind of vowel, so that the right length sounds, and RU_FIRST for what the start of the voice takes.
    ru:(y,k,all)=>{const kind=stressed(y,all)?0:all[k+1]?.stress===1?1:2;
      return [[112,64,49],[132,57,53]][+isSoft(y.onset.at(-1))][kind]*(k===all.length-1&&all.length>1?1.3:1)+besideAny(y,all[k+1])+RU_MORE[kind]+(!k&&kind?RU_FIRST:0)},
    // Polish: 65 and 53 ms with and without stress in running speech (Nowak 2006, seen only in search results), 1.3 times as long in a word
    // alone, and the last vowel longer again (both ours).
    pl:(y,k,all)=>(stressed(y,all)?85:70)*(k===all.length-1&&all.length>1?1.3:all.length>1?1:1.3)*(y.nucleus[1]?1.5:1)+besideAny(y,all[k+1]),
    // K'iche': tense, lax and glottalized vowels with stress, in a sentence, 144, 124 and 178 ms, and 9 more before a pause (Wood 2025, Table 13, 11 speakers).
    // The last includes its glottal part, which `caught` allows for. Without stress they are 0.7 times as long (ours).
    quc:(y,k,all)=>(y.coda[0]==='ʔ'&&y.coda[1]?QUC.caught:/^[ieaou]$/.test(y.nucleus[0])?153:133)*(stressed(y,all)?1:.7)+QUC.before(y.coda[0]??all[k+1]?.onset[0]??''),
    // Mohawk: mean short and long vowels of one man, three of each (Renard 2023, Table 3).
    moh:(y,k,all)=>MOHAWK.vowels[y.nucleus[0][0]][+!!y.long]+MOHAWK.before(y.coda[0]??all[k+1]?.onset[0]??''),
    // Indonesian: read by eye from spectrograms of one man saying single words, in the recordings of Soderberg & Olson (2008). See docs/text.md.
    id:(y,k,all)=>{const end=k===all.length-1;return (y.nucleus[0]==='ə'?INDO.weak:end?y.coda.length?INDO.shut:INDO.open:INDO.inner)+INDO.before(y.coda[0]??all[k+1]?.onset[0]??'')},
    // Tagalog: see TAG.
    tl:(y,k,all)=>(k===all.length-1?TAG.last[+!!y.stress]+(y.coda.length?TAG.end[y.coda[0]]??5:0):y.stress?y.coda.length?TAG.shut:TAG.long:TAG.short)+TAG.around(y.onset.at(-1),y.coda[0],all[k+1]?.onset[0]??''),
    // Nungon: see NUN.
    yuw:(y,k,all)=>NUN.vowel[+!!(y.long||y.nucleus[1])]+NUN.around(y,all[k+1]),
    // Armenian: see ARM.
    hy:(y,k,all)=>ARM.long(y,k,all)+ARM.around(y,all[k+1]),
    ngu:(y,k,all)=>OAP.long(y)+OAP.around(y,all[k+1]),
    eve:(y,k,all)=>EVE.long(y,k,all)+EVE.around(y,all[k+1]),
    ga:(y,k,all)=>IRI.long(y,k,all)+IRI.around(y,all[k+1]),
    tpi:(y,k,all)=>TOK.long(y,k,all)+TOK.around(y,all[k+1]),
    ht:(y,k,all)=>HAT.long(y,k,all)+HAT.around(y,all[k+1]),
    ta:(y,k,all)=>TAM.long(y,k,all)+TAM.around(y,all[k+1]),
    eu:(y,k,all)=>BAS.long(y,k,all)+BAS.around(y,all[k+1]),
    gn:(y,k,all)=>GUA.vowel[!y.stress&&all.length>1?2:k===all.length-1?0:1]+GUA.around(y,all[k+1]),
    mn:(y,k,all)=>MON.vowel(y,k,all)+MON.around(y,all[k+1]),
    din:(y,k,all)=>DIN.long(y)+DIN.around(y,all[k+1]),
    arn:(y,k,all)=>MAP.long(y,k,all)+MAP.around(y,all[k+1]),
    trq:(y,k,all)=>TRI.long(y,k,all)*(k<all.length-1?1:TRI.part[y.coda[0]??''])+TRI.around(y,all[k+1]),
    // Kabardian: see KBD.
    kbd:(y,k,all)=>KBD.long(y,all)+KBD.around(y,all[k+1]),
    // Danish: see DAN.
    da:(y,k,all)=>{const end=k===all.length-1,long=+!!y.long,own=DAN.vowel[y.nucleus[0]]??[110,160],open=end&&!y.coda.length;
      return (stressed(y,all)||y.stress===2?own[long]*(y.stress===2?DAN.second:1)*(long&&y.cut==='vowel'?DAN.cut:1):open?DAN.end:own[long]*DAN.weak)+(y.nucleus[1]?DAN.glide+(y.cut==='vowel'&&!long?DAN.more:0):0)+(DAN.own[y.nucleus[0]]??0)+DAN.after(y.onset.at(-1)??'')+DAN.before(y.coda[0]??all[k+1]?.onset[0]??'')},
    // Hadza: see HAD.
    hts:(y,k,all)=>HAD.vowel[+!!y.long][y.nucleus[0][0]]+HAD.before(all[k+1]?.onset[0]??'',y.nucleus[0][0]),
    // Pitjantjatjara: see PIT.
    pjt:(y,k,all)=>PIT.vowel*(k?1:PIT.first)*(k===all.length-1?PIT.end:1)*(y.long||y.nucleus[1]?PIT.long:1)+PIT.before(y.coda[0]??all[k+1]?.onset[0]??'')-(k?0:8)+(y.onset.length?0:PIT.bare),
    // Kazakh: see KAZ.
    kk:(y,k,all)=>KAZ.vowel[+/[əɪʏʊ]/.test(y.nucleus[0])][k===all.length-1?2:+!!k]+KAZ.before(y.coda[0]??all[k+1]?.onset[0]??'',/[əɪʏʊ]/.test(y.nucleus[0])&&!k)+(y.onset.length?0:KAZ.bare)+KAZ.between(y,all[k+1],k===all.length-1)+(k===all.length-1&&!y.coda.length?KAZ.open:0),
    // Greenlandic: one woman saying single words (Nagano-Madsen 1988 and 1990, Table 2): 91 and 220 ms. See docs/text.md.
    kl:(y,k,all)=>KAL.vowel[+!!(y.long||y.nucleus[1])][+(k===all.length-1&&!y.coda.length)]+(k||y.onset.length?0:8)+KAL.before(y.coda[0]??all[k+1]?.onset[0]??''),
    // Tashlhiyt sets its own, in `berber`.
    shi:()=>0,
    // Georgian: the first vowel of a word said alone lasts about 127 ms (Crouch et al. 2023b, Figure 2). The last is as long, and those between
    // are shorter (Selmer 1935, in Borise 2019), by as much as the second vowel in Borise (105 and 96 ms, Table 9). A last vowel runs on by itself, so it is given less.
    ka:(y,k,all)=>(k===0?127:k===all.length-1?76:125)+besideAny(y,all[k+1]),
    // Swahili: ours. Xhosa: 217 ms for the vowel before the last in statements (Bloom Ström 2022, cited in a study of verum). Others are ours.
    sw:(y,k,all)=>y.hum?20:(stressed(y,all)?140:k===all.length-1?110:85)+besideAny(y,all[k+1]),
    xh:(y,k,all)=>y.hum?20:(y.long?217:k===all.length-1?60:95)+besideAny(y,all[k+1]),
    // Quechua: [a] without stress lasts about 75 ms before a stop of the next word (Gallagher & Whang, manuscript, 2013). The rest is ours.
    qu:(y,k,all)=>(stressed(y,all)?105:k===all.length-1?100:75)+besideAny(y,all[k+1]),
    fi:(y,k,all)=>{const first=all[0],light=!first.long&&!first.nucleus[1]&&!first.coda.length,big=y.long||y.nucleus[1];
      return big?k?180:194:k===0?light?75:95:k===1&&light?109:62},
    // Estonian: the first vowel of a stressed pair lasts 82, 144 and 174 ms in short, long and overlong words, and the second 112, 85 and 61
    // (Meister & Meister 2012, Table 1, ten speakers in sentences). Before a long consonant it is short (2013, Table 1). A pair with weaker
    // stress is shorter, and so is a third syllable (both ours). A last vowel runs on by itself, so it is given less.
    et:(y,k,all)=>{const {step,size,first}=footOf(all,k),big=y.long||y.nucleus[1];
      return (step===0?big?[144,144,174][size]:82:y.nucleus[1]?k===all.length-1?80:125:step===1?(k===all.length-1?[70,52,36]:[112,85,61])[size]:k===all.length-1?52:80)*(first||step>1?1:.9)+besideAny(y,all[k+1])},
    ar:y=>({i:[67,131],a:[84,158],u:[75,139],e:[67,153],o:[75,185]}[y.nucleus[0]]??[84,158])[+!!y.long],
    tr:y=>(y.long||y.nucleus[1]?165:90)*(y.stress===1?1.1:1),
    nv:(y,k,all)=>{const end=k===all.length-1,big=y.long||y.nucleus[1],shut=y.coda.length&&!/^[nmlzʒɣ]/.test(y.coda[0]);
      // A vowel sounds shorter than planned before breath or a glottal stop, whose glottis moves early. This makes up for it.
      const after=y.coda[0]??all[k+1]?.onset[0]??'';
      return (big?!y.coda.length?209:shut?291:313:!y.coda.length?109:96)*(end?1:big?.72:.8)+(/^[ʔhsʃɬx]$/.test(after)?30:0)},
    // Maori: means of two men in running speech (Maclagan et al. 2004, Table 4). A vowel that glides counts as long, and the last vowel
    // of a word said alone lasts longer (both ours).
    mi:(y,k,all)=>({i:[75,147],e:[71,120],a:[76,145],o:[84,130],u:[69,146]}[y.nucleus[0]])[+!!(y.long||y.nucleus[1])]*(k===all.length-1?1.3:1)+beside(all[k+1])+(/^[tknŋ]$/.test(all[k+1]?.onset[0]??'')?20:0),
    // Yoruba: the vowel that starts a word, for one man in a sentence (Przezdziecki 2005, Figure 3.9). [u] and later vowels are ours.
    yo:(y,k,all)=>({i:48,e:66,'ɛ':71,a:83,'ɔ':66,o:61,u:48}[y.nucleus[0][0]])*(k===all.length-1?1.4:k||y.onset.length?1.3:1)+(k||y.onset.length?0:10)+beside(all[k+1]),
    it:(y,k,all)=>y.stress!==1?k===all.length-1?115:85:k===all.length-1?125:y.long?170:y.coda.length?122:y.nucleus[1]?170:140};
  // Navajo: the last syllable of a word is its stem, and Zhang (2001, 126) measured its vowel for 15 speakers. Syllables before it
  // are shorter (ours).
  // Italian: a stressed vowel lasts about 170 ms before a single consonant and 122 before a long one, and the last vowel 87 to 145
  // (Di Benedetto & De Nardis 2020, Table XX, six speakers). Vowels without stress inside a word and stressed ones in other places are ours.
  // Arabic: the lengths in Norlin (1984, Table 3), from words inside a sentence.
  // How long their consonants are held, how much a long one adds, and what the last vowel gains at the end of a word (ours).
  const HOLD=s=>isClick(s)?L.CLICK:START.test(s)?/͡/.test(s)?175:/[zv]$/.test(s)?110:135:/[ɓɗʄɠʱ]/.test(s)?/͡/.test(s)?165:s==='ɽʱ'?60:130:s in L.twofold?140:/^([pkcʈ]|t̪?)ʰ?$/.test(s)?138:/^([bdɡɟmnŋɲɖɳ]|d̪)$/.test(s)?125:s==='ɾ'||s==='ɽ'?50:/^[lʋjrʎɭɻ]$/.test(s)?95:/͡/.test(s)?165:/^[szʃʒfvçxh]$/.test(s)?80:lasts(s), LASTING=1.5;
  const plainOf=s=>APICAL[s]??s.replace(/[ˤʲʷ]|(?<=ɕ)ː/,''), TWICE=(s,lang,over)=>lang==='kl'?KAL.twice[s]??KAL.twice.other:lang==='et'?(/^[ptk]$/.test(s)?[59,125]:[48,84])[over?1:0]:lang==='it'?/^[mnɲ]/.test(s)?121:/^[lrʎ]/.test(s)?113:/͡/.test(s)?78:/^[fvszʃ]/.test(s)?98:101:lang==='hi'?76:lang!=='ar'?92:/^[mnlrɾjw]/.test(s)?68:100; // Arabic: 50 and 119 ms for m n l r (Issa 2023). Others are ours.
  // Italian: how long a single consonant is held, set so that the closures come out as measured (same table, and ours for ʎ ɲ ʃ).
  const ITALIAN={r:75,l:85,m:145,n:115,f:120,v:120,s:120,'t͡s':193,'d͡z':193,'t͡ʃ':193,'d͡ʒ':193};
  const ESTONIAN={p:120,t:104,k:104,m:122,n:86,l:85,r:75}; // Set so that single and long consonants come out as measured (2013, Table 1).
  // Russian: how long a consonant is held (ms). The stops are set so that their closures come out as measured between vowels (Ringen &
  // Kulikov 2012, 14 speakers): 103, 96 and 92 for p t k, and 78, 62 and 69 for b d ɡ. Soft ones share the values. The rest is ours.
  const RUSSIAN={p:168,t:127,k:137,b:144,d:86,'ɡ':107,m:135,n:90,f:85,v:80,s:90,z:80,x:85,'ʂ':90,'ʐ':85,'ɕ':150,l:85,'ɫ':85,r:75,j:85,'t͡s':145,'t͡ɕ':145,'ʈ͡ʂ':150,'ɖ͡ʐ':140,'d͡z':135,'d͡ʑ':135},
    heldRu=s=>s==='rʲ'?70:s==='tʲ'?RUSSIAN.t+35:s==='dʲ'?RUSSIAN.d+15:RUSSIAN[plainOf(s)]??HOLD(plainOf(s)), HARDENED=/^([pbmfvtdnszr]|[td]͡[sz])$/;
  // A voiced stop that starts a word is held this much longer, so that its voice starts 70 to 78 ms before it opens (same study).
  const EAGER={p:0,t:-16,'pʲ':0}; // How long before the release the folds start to close, set to match the same study (ms).
  const VOICE_LEAD={b:9,d:40,'ɡ':29}, leadOf=(s,lang,start)=>lang==='tl'&&start?TAG.lead[s]??0:lang==='ru'&&start?VOICE_LEAD[plainOf(s)]??0:0;
  // Hindi: set so that single consonants between vowels come out as measured, from 107 ms for s down to 46 for d͡ʒ (Ohala & Ohala 1992, Figure 4, by eye).
  // Voiced and breathy stops at the lips, the soft palate and with the tongue curled back were not measured there, so theirs are ours.
  const HINDI={'t̪':109,p:151,'ʈ':134,k:129,s:92,n:101,'t̪ʰ':96,'ʈʰ':108,'pʰ':130,'kʰ':112,'t͡ʃ':200,'t͡ʃʰ':195,'d͡ʒ':169,'d͡ʒʱ':169,l:95,'d̪':91,'d̪ʱ':96,b:125,'ɖ':106,'ɖʱ':106,'ɡ':106,'ɡʱ':106,m:128,'ɳ':112}, PRESS=50; // Of t͡ʃ, this much more is closure (ms).
  const heldFor=(s,lang,strong)=>lang==='ga'?HOLD(plainOf(s)):lang==='tpi'?TOK.held[s]??HOLD(s):lang==='ht'?HAT.held[s]??HOLD(s):lang==='ta'?TAM.held[s]??HOLD(s):lang==='ngu'?OAP.held[s]??HOLD(s):lang==='eu'?BAS.held[s]??HOLD(s):lang==='gn'?(strong?GUA.held[s]?.[strong-2]:0)||HOLD(s):lang==='arn'?MAP.held[s]??HOLD(s):lang==='trq'?TRI.held[TRI.base(s)]??HOLD(s):lang==='hy'?ARM.held[s]??HOLD(s):lang==='kbd'?KBD.held[s]??HOLD(s):lang==='tl'?HOLD(s)+(TAG.held[s]??0):lang==='hts'?HAD.held[s]??HOLD(s):lang==='pjt'?PIT.held[PIT.kind(s)][strong===1?0:strong===2?1:2]+(PIT.fix[s]?.[0]??0):lang==='da'?(strong?DAN.strong[s]:null)??DAN.held[s]??HOLD(s):lang==='kl'?KAL.held[s]??HOLD(s):lang==='hi'?HINDI[s]??HOLD(s):lang==='ru'?heldRu(s):lang==='et'?ESTONIAN[s]??HOLD(s):lang==='ar'?{r:75,q:138,n:105,m:105,l:85,d:95}[plainOf(s)]??HOLD(plainOf(s)):lang==='it'?ITALIAN[s]??HOLD(s):lang==='moh'?MOHAWK.held[s]??HOLD(s):lang==='ka'&&/^[szʃʒxɣfv]$/.test(s)?115:lang==='pl'?{r:75}[s]??(/^[ɕʑʂʐ]$/.test(s)?85:HOLD(s)):lang==='qu'||lang==='quc'?/ʼ$/.test(s)&&!/͡/.test(s)?115:/^q$/.test(s)?125:/^[χʁ]$/.test(s)?85:HOLD(s):HOLD(s);
  const EARLY=40; // Set from the measured lengths below.
  const LEVEL=new Set(['eve','ga','tpi','ht','ta','ngu','eu','gn','mn','din','arn','trq','hy','kbd','yuw','tl','hts','pjt','kk','da','kl','moh','id','mi','yo','sw','xh','qu','pl','ka','et','ru','hi','haw','quc']); // Here a vowel right after another gets that time back, or it would be cut short.
  // Russian: 18, 20 and 38 ms at the start of a word, 14 speakers (Ringen & Kulikov 2012). They did not separate soft stops, so those are ours.
  // The hiss of a soft t comes on top.
  const RU_VOT={p:18,t:18,k:38,'pʲ':18,'tʲ':19,'kʲ':45,'t͡s':30,'t͡ɕ':30,'ʈ͡ʂ':30};
  // Swahili: men in three towns (Alsamaani 2021). Xhosa: one speaker of Zulu (Midtlyng 2011). The rest of their rows is ours.
  // Georgian: p t k with breath 70, 73 and 83 ms, twelve speakers (Beguš 2020). Ejectives 33 over all places, five speakers (Vicenik 2008).
  // Hindi: p t̪ ʈ k 17, 17, 9 and 36 ms, and with breath 80, 78, 81 and 98 (Ohala & Ohala 1992, Figure 6, by eye). After a breathy stop the vowel is about
  // 90 ms longer, for its breathy part. Affricates are ours. Hawaiian: p 38 and k 52 (Parker Jones 2018, one speaker).
  const VOTS={eve:EVE.puff,ga:IRI.puff,tpi:TOK.puff,ht:HAT.puff,ta:TAM.puff,ngu:OAP.puff,eu:BAS.puff,din:{p:12,'t̪':14,t:16,c:25,k:22},arn:{p:16,k:18,t:22,'t͡ʃ':4,'t̪':21,'ʈ͡ʂ':4},trq:{'kʷː':40,p:18,'ʈ͡ʂ':1,k:36,'t͡ʃ':11,'ʈ͡ʂː':1,t:21,'kː':41,'t͡ʃː':45,'kʷ':38,'t͡s':29,'tː':7},hy:{p:12,t:16,k:27,'pʰ':60,'tʰ':76,'kʰ':79,'t͡s':1,'t͡ʃ':1,'t͡sʰ':72,'t͡ʃʰ':48},
    kbd:{'pʰ':25,'tʰ':57,'kʰ':59,'kʷʰ':74,'qʰ':66,'qʷʰ':73,'pʼ':18,'tʼ':71,'kʷʼ':22,'kʲʼ':43,'qʼ':14,'qʷʼ':8,'t͡s':20,'t͡sʼ':30,'t͡ʃʰ':50,'fʼ':20,'ʃʼ':50,'ɬʼ':20},
    yuw:{'pʰ':40,'tʰ':45,'kʰ':55},tl:{p:19,'t̪':28,k:21,'t͡ʃ':20},hts:{p:24,t:24,k:24,'kʷ':24,'pʰ':33,'tʰ':51,'kʰ':45,'kʷʰ':45,'ᵐpʰ':32,'ⁿtʰ':44,'ᵑkʰ':36,'pʼ':26,'kʼ':37,'kʷʼ':38,'t͡sʼ':40,'t͡ʃʼ':40,'t͡ɬʼ':31,'t͡ɬʰ':12,'t͡sʰ':12,'t͡ʃʰ':12,'ⁿt͡sʰ':12,'ⁿt͡ʃʰ':12,'t͡ɬ':5,'t͡s':5,'t͡ʃ':5,'k͡ǀ':30,'k͡ǃ':30,'k͡ǁ':30,'k͡ǀʰ':55,'k͡ǃʰ':55,'k͡ǁʰ':55,'ŋ\u030a͡ǀˀ':51,'ŋ\u030a͡ǃˀ':51,'ŋ\u030a͡ǁˀ':51},pjt:{p:18,t:24,'ʈ':15,c:34,k:37},kk:{p:38,'t̪':35,k:36,q:33,'t͡ʃ':25,'t͡s':20},da:{p:14,t:31,k:30,'pʰ':54,'t͡sʰ':67,'kʰ':81},kl:{p:12,t:18,k:28,q:30,'t͡s':20},id:{p:10,'t̪':15,k:25,'t͡ʃ':25},hi:{p:17,'t̪':17,'ʈ':9,k:36,'t͡ʃ':20,'pʰ':66,'t̪ʰ':78,'ʈʰ':81,'kʰ':98,'t͡ʃʰ':50,'bʱ':105,'d̪ʱ':105,'ɖʱ':105,'ɡʱ':105,'d͡ʒʱ':60,'ɽʱ':60},haw:{p:26,k:50,t:26},moh:{d:15,'ɡ':30,'ɡʷ':30,'d͡ʒ':40,'d͡z':40,'tʰ':77,'kʰ':92,t:15,k:30},quc:{p:17,t:28,k:36,q:30,'t͡s':20,'t͡ʃ':20,'tʼ':35,'kʼ':40,'qʼ':35,'t͡sʼ':30,'t͡ʃʼ':30},ka:{'pʰ':58,'tʰ':76,'kʰ':83,'pʼ':10,'tʼ':25,'kʼ':22,'qʼ':22,'t͡sʼ':20,'t͡ʃʼ':20,'t͡sʰ':40,'t͡ʃʰ':40},sw:{p:20,t:40,k:50,'t͡ʃ':20},pl:{p:20,t:28,k:53,c:53},ru:RU_VOT,
    xh:{'pʰ':39,'tʰ':80,'kʰ':85,'cʰ':85,'pʼ':8,'tʼ':35,'kʼ':47,'cʼ':47,'t͡sʼ':40,'t͡ʃʼ':40,'t͡ʃʰ':70,'t͡sʰ':70},qu:{p:15,t:15,k:25,q:20,'pʰ':70,'tʰ':70,'kʰ':80,'qʰ':80,'pʼ':66,'tʼ':84,'kʼ':79,'qʼ':81,'t͡ʃʼ':60},ar:{'tʰ':59,'kʰ':59,'tˤ':28,q:28},tr:{'pʰ':41,'tʰ':50,'kʰ':69,'cʰ':69},nv:{t:6,k:45,'tʰ':130,'kʰ':154,'tʼ':108,'kʼ':94,'t͡sʼ':55,'t͡ʃʼ':55,'t͡ɬʼ':55,'t͡sʰ':50,'t͡ʃʰ':50,'t͡ɬʰ':50}};
  // Navajo: McDonough & Ladefoged (1993, in Palakurthy), seven speakers. The affricates are ours, and count from the end of the hiss.
  // Two tones, 4 semitones apart, as in McDonough's (2019) Figure 2.
  // Yoruba: high, mid and low for one man and one woman, at the same places (intrinsic pitch study, Table 3). See docs/pitch.md.
  const ACCENT={high:{H:5,LH:4.5,HL:4},low:-4,early:110,turn:{H:.9,LH:.7,HL:.35}}; // Mohawk, in semitones from the vowel before the stress. See docs/pitch.md.
  const DINE={H:2,L:-2}, LEVELS={nv:DINE,hts:{H:2,L:-2},xh:DINE,yo:{H:2.3,M:0,L:-2.9}}; // Arabic: Abudalbuh (2011) for t and tˤ, 22 speakers.
  // Turkish breath after a release (ms), 30 speakers (Öğüt et al. 2006, abstract).
  const EASE=30; // The folds need about this long to part from a closed glottis and start to sound.
  const NOSES='mnŋɲɴɳ', isNasal=s=>NOSES.includes(s.replace(/\u032a|ʲ|ʷ|\u031f|͡m$|^ˀ|ː$/,'')), NASAL_START=25, SLACK=2.5, DEPRESS=1.5, isSlack=s=>/ʱ$/.test(s??''); // The last three are ours.
  const PEAK=70, MIDWAY=-.3; // In an overlong Estonian syllable pitch turns down this long after the vowel begins (set to match, ms).
  const OVER=60; // An overlong consonant that closes a syllable is held this much longer (ours, ms).
  const AHEAD=95; // In a cluster of four, from the first consonant to the next (ours, ms).
  // In the languages added last, a nasal is held this much longer (ms), so that it does not open before the next closure.
  const CLOSE=new Set(['eve','ga','tpi','ht','ta','ngu','eu','gn','mn','din','arn','trq','hy','kbd','yuw','tl','hts','pjt','kk','da','kl','moh','id','pl','sw','xh','qu','ka','ru','hi','quc']), MEET=40;
  // English: a stop, nasal or fricative that closes a syllable is held TIGHT or MEETS longer (ms) before another consonant, and the sound after a
  // stop starts SOONER, so that the mouth does not open between them, as in *strengths* (ours). l and r are left alone, [t d] run
  // into a hiss at the same place as they are, and nothing changes before a vowel, a glide, l or r.
  const SOLID=/^([ptkbdɡmnŋfvszʃʒ]|[θð])/, HISS=/^[szʃʒθð]/, TIGHT=30, SOONER=30, MEETS=40, RUN=30;
  const tight=(s,near)=>/^[lɹ]$/.test(s)&&/^([szʃʒfv]|[θð])$/.test(near)?[0,RUN]:!SOLID.test(s)||!SOLID.test(near)||/^[td]$/.test(s)&&HISS.test(near)?[0,0]:/^[ptkbdɡ]/.test(s)?[TIGHT,SOONER]:isNasal(s)?[MEETS,0]:[0,MEETS];
  // Before l, ɹ, w or j at the start of a syllable: from one consonant to the next (ms), so that the second is in place as the first lets go
  // and no vowel is heard between them, as in *dry* and *few* (ours).
  const isFluid=s=>/^[lʎɹʁwjɥ]$/.test(s);
  const overlap=(a,b)=>/^[hɦ]/.test(a)?20:b==='ʁ'?85:/^[pbmfv]/.test(a)&&/[jɥ]/.test(b)?55:/^[fvszʃʒθð]/.test(a)?b==='l'?100:85:/^[td]/.test(a)&&b==='ɹ'?85:70;
  // Places around the vowel (degrees) where consonants settle with these lags. Each pulls on the vowel, so the sines add up to zero.
  const snug=(list,spread)=>{if(list.length<2||!list.some((s,i)=>i&&isFluid(s)))return null;
    const at=[0];for(let i=1;i<list.length;i++)at.push(at[i-1]+(isFluid(list[i])?overlap(list[i-1],list[i])*DEG:list.length===2?2*spread:spread));
    let a=-180,b=0;for(let n=0;n<40;n++){const m=(a+b)/2;at.reduce((t,x)=>t+Math.sin((x+m)*Math.PI/180),0)>0?b=m:a=m}
    return at.map(x=>x+a)};
  const pull=list=>Math.asin(Math.max(-1,Math.min(1,list.reduce((t,x)=>t-Math.sin(x*Math.PI/180),0))))*180/Math.PI; // What the vowel takes off a link after these.
  // Georgian: how long after one consonant lets go the next one is told to form (ms). Longer when the second is more open than the first,
  // so that the lags come out as in Crouch et al. (2023a, Table 7).
  const loud=s=>/^[lɾ]/.test(s)?2:/^[mnŋ]/.test(s)?1:/^v/.test(s)?1.5:0, LAGS={rise:14,flat:-40,fall:-48}, lagOf=(a,b)=>LAGS[loud(b)>loud(a)?'rise':loud(b)<loud(a)?'fall':'flat'];
  // A plain stop: the folds start to part this long after the lips or tongue start to move, so that voice runs into the closure and the folds
  // are widest near its middle, as in Dutch (Hoole and Bombien 2017). They stay parted at least PARTED (both ours, ms).
  const PART=45, PARTED=35, RUNS=(s,v,lang)=>/^[pb]/.test(s)?/^[yøuoʊ]/.test(v)?2:/^[œɔ]/.test(v)?5:/^(da|ta)$/.test(lang)&&/^[aɑ]/.test(v)?20:9:/^[tdc]/.test(s)?0:8; // RUNS: a measured vowel before such a stop ends this much sooner, as its voice now runs up to the closure (ours, ms).
  const TAP=55; // The next consonant starts at least this long after a tap, or the tap would be lost in it (ours, ms).
  // Tashlhiyt Berber (docs/text.md). `held`: how long a single and a long consonant are held, set so that they come out as measured (Ridouane 2014:
  // stops 62 and 168 ms, fricatives 140 and 240). Those of nasals, l and r are ours. `vowel`: before a single consonant, before a long one, and at the end (ours).
  // `gap`: from the end of one consonant to the start of the next (ours). `apart` when the mouth opens between them, `joined` when it does not, and `shut` when one closure goes on into the next, as from n to t.
  // Stops at the lips, the soft palate and the uvula are held 25 and 14 ms longer, because they close more slowly in this tract.
  // K'iche'. `caught`: the part of a glottalized vowel before its glottal part, set so that the whole comes to 187 ms. `dip`: how far the folds close in it, and `shut` how far in any other glottal stop (ours).
  // `creak`: how long before a glottal stop the voice turns creaky, in a glottalized vowel before a voiceless consonant and before a glottal stop that ends the word (ours). See docs/creak.md.
  // `before`: what the next consonant would take from a vowel or add to it, so that the right length sounds.
  // Mohawk. `puff`: set so that after the release of [d ɡ] and their like the voice comes back: 15 ms for d and 30 for ɡ, 40 to 46 in d͡ʒ, and 92 for k before h
  // (Renard 2023). `hush`: the voice runs into the closure between vowels and stops before its end. `held`: consonants whose length was measured.
  const SHUTS=new Set(['trq','quc','moh','id','tl']); // Languages where the folds stay shut after a last glottal stop.
  const MOHAWK={vowels:{a:[133,287],e:[109,298],i:[114,265],o:[139,268],'ʌ':[102,291],u:[135,306]},puff:{d:58,'ɡ':71,'ɡʷ':71,'d͡ʒ':40,'d͡z':40},hush:45,creak:60,shut:-1.2,last:-20,held:{d:105,'ɡ':102,'ɡʷ':105,k:120,t:120},
    before:s=>/^[dɡ]/.test(s)?12:/^[wjɾ]$/.test(s)?18:besideAny({coda:[s]})}; // `last` and `before` are set so that the right length sounds.

  // Greenlandic. `vowel`: short and long, inside a word and at its end. `held`, `twice`: a consonant and what a long one adds. All are set so that the
  // lengths come out as measured (docs/text.md). `tones`: semitones from the start, on the last three beats. `sooner`: how long before its beat each starts.
  // Kazakh (docs/text.md). `vowel`: low and then high vowels in the first, a middle and the last syllable, one woman in a sentence (McCollum & Chen
  // 2021, Table 15). `tones`: pitch there in semitones, from Table 14, mean of both vowels.
  const KAZ={vowel:[[78,92,132],[33,42,77]],between:(y,next,end)=>!end&&/[əɪʏʊ]/.test(y.nucleus[0])&&/^([ptkq]|t̪|t͡.)$/.test(y.onset.at(-1)??'')&&/^([ptkq]|t̪|t͡.)$/.test(y.coda[0]??next?.onset[0]??'')?10:0,bare:8,open:-12,last:0,before:(s,brief)=>({'t̪':4,q:-4,k:-2,p:brief?-6:-14,'d̪':brief?9:18,'ɡ':10,b:brief?0:-10,m:brief?0:-10,n:16,'ŋ':5,r:30})[s]??(/^[sʃfχh]$/.test(s)?29:/^t͡/.test(s)?10:/^[zʒʁv]$/.test(s)?12:0),tones:[0,-1.3,-1.6]};
  // Pitjantjatjara (docs/text.md). `vowel`: a short one inside a word, and then how many times as long it is in the `first` syllable, in the last one (`end`), and when
  // `long`: 28 speakers telling stories (Babinski 2026, Tables 1 and B). `held`: consonants at the start, right after the first vowel, and elsewhere, set to match the
  // same study. `later`: breath after stops inside a word (Tabain et al. 2016, nine speakers). `tones`: semitones in the first syllable, after it, and at the end.
  // `before`, `bare`, `last` and `fix` (added to the closure, and to the start of the vowel) are set so that the right lengths sound. `sooner`: the last fall starts so long before its vowel ends (ours).
  const PIT={vowel:66,first:1.132,end:1.103,long:1.408,bare:8,last:-29,held:{stop:[95,97,88],nose:[105,93,93],glide:[90,75,75],tap:[50,50,50]},later:{p:13,t:24,'ʈ':15,c:22,k:24},
    kind:s=>/^[ptʈck]$/.test(s)?'stop':isNasal(s)?'nose':s==='ɾ'?'tap':'glide',before:s=>({t:5,n:11,'ɾ':30,p:11,'ʈ':8,'ŋ':5,'ɲ':5,'ɳ':5})[s]??0,fix:{p:[26,4],m:[42,38],t:[0,3],n:[12,30],'ŋ':[29,37],'ɲ':[29,37],'ɳ':[29,37],'ʈ':[14,21],c:[14,14],k:[14,14],'ɾ':[0,16]},tones:[.7,0,-1.6],sooner:110};
  // Hadza (docs/text.md). `vowel`: short and long, medians of three men (Harvey, Griscom & Coburn 2026, Figure 3, by eye). `before` and `held` are set so that
  // the right lengths sound.
  const HAD={vowel:[{a:125,e:105,i:95,o:108,u:120},{a:292,e:288,i:288,o:268,u:255}],held:Object.fromEntries(['t͡ɬ','t͡ɬʰ','t͡s','t͡sʰ','t͡ʃ','t͡ʃʰ'].map(s=>[s,157])),press:80,later:{'t͡ɬʼ':8},last:0,
    before:(s,v)=>/[ʼˀʔ]$/.test(s)?23:/^[fsʃɬ]$/.test(s)?27:/ǀ/.test(s)?17:/^[ᵐⁿᵑ]?(d͡ʒ|t͡ʃ)/.test(s)?/d/.test(s)?1:/ʰ/.test(s)?-5:3:/^ⁿ?(d|n$)/.test(s)?9:/^ⁿ?t/.test(s)?4:/^ᵑ?ɡ|^[ŋɲ]ʷ?$/.test(s)?0:/^ᵐ?[pbm]/.test(s)?v==='u'?20:-7:-6,
    after:s=>/^ⁿ?d͡/.test(s)?/ʒ/.test(s)?-85:-74:/^t͡[sʃɬ]$/.test(s)?/ɬ/.test(s)?-20:-45:/ʼ$/.test(s)?12:s==='ʔ'?29:/^[bm]$/.test(s)?-10:/^[dn]$/.test(s)?10:/^(ᵑɡʷ?|ⁿd|ɡʷ)$/.test(s)?20:/^[ɡŋɲ]ʷ?$|^[fsʃɬ]$/.test(s)?4:0};
  const KAL={vowel:[[91,99],[220,205]],held:{p:142,t:113,k:113,q:118,m:152,n:117,'ɬ':80,'t͡s':125},twice:{p:118,t:97,k:86,q:95,other:99},before:s=>({p:1,t:4,k:-7,q:-5,n:7,'ŋ':-2,m:-9})[s]??(/^[sfxχɬ]$/.test(s)?25:/^t͡s/.test(s)?4:0),tones:[3.3,-2.6,5.6],sooner:[60,40,40]};
  // Danish (docs/text.md). `vowel`: short and long under stress, means of five speakers in a sentence (Bundgaard 1980). `cut`: a long vowel with stød
  // against one without. `weak`: without stress. `glide`: what a second part adds, as much as l. `more`: what stød adds to a consonant or a glide.
  // `late`: stød starts this long after its vowel does. `held`: set so that closures, l and n come out as measured.
  const DAN={vowel:{i:[95,144],e:[104,147],'ɛ':[117,159],a:[132,169],'æ':[132,169],'ɑ':[140,180],y:[96,139],'ø':[103,149],'œ':[118,163],u:[94,140],o:[101,149],'ɔ':[114,162],'ʌ':[132,166],'ɒ':[132,166],'ə':[110,160],'ɐ':[120,170]},
    cut:.83,weak:.5,second:.85,end:90,glide:56,more:30,late:42,held:{n:88,m:112,'ŋ':98,l:80,'ð̞':95},strong:{p:196,t:153,k:167,'pʰ':168,'t͡sʰ':140,'kʰ':143},last:0,rest:12,loose:.8,press:95,
    says:{p:'b\u0325',t:'d\u0325',k:'ɡ\u030a','t͡sʰ':'tˢ'},before:s=>/^([fsɕhv]|[pk]ʰ?)$/.test(s)?/^[fsɕh]$/.test(s)?24:/^k/.test(s)?-8:0:s==='n'?7:s==='m'?-5:0,
    own:{i:-14,e:-14,'ɛ':-14,y:-4,'ø':2,'œ':-3,u:9,o:3,'ɔ':-4,a:-15,'æ':-15,'ɑ':-18,'ʌ':-12,'ɒ':-10,'ə':0,'ɐ':0},after:s=>/^[tksʁfɕhn]$/.test(s)?16:0,low:-1.5,cutHigh:.5,high:3,drop:-4,sunk:0};
  const DANE=Object.fromEntries(Object.entries(DAN.says).map(([a,b])=>[b.normalize('NFD'),a])), danes=list=>list.map(s=>{const c=s.replace('ˀ','');return DANE[c.normalize('NFD')]??c});
  // Indonesian vowels (ms): [ə], others inside a word, and the last one with and without a consonant after it.
  const INDO={weak:45,inner:95,shut:110,open:200,before:s=>s==='r'?45:besideAny({coda:[s.replace('\u031a','')]})};
  const QUC={caught:99,dip:-.7,shut:-1.2,creak:[20,60],before:s=>/ʼ$/.test(s)?37:/^p/.test(s)?-20:/^(k|t)/.test(s)?-13:/^q/.test(s)?2:/^[sʃχh]$/.test(s)?28:s==='ʔ'?13:s==='ɾ'?15:0};
  const SHI={stop:[96,200],hiss:[125,225],nose:[85,175],side:[85,165],tap:[50,50],trill:[90,170],glide:[95,160],glottal:[90,150],vowel:[75,60,130],gap:{apart:12,joined:-15,shut:-40,tap:18},
    puff:{t:71,k:71,'kʷ':71,'tˤ':17,q:43,'qʷ':43,p:20},high:3,low:-3};
  const LEAD=150, FINAL=300, FADE=200, HEAD=110;
  // A fricative shorter than FULL forms its slit faster in proportion, so that it gets as far as one of FULL ms. At one speed for all, an 80 ms
  // one covered 86% of the way and made little hiss. Only the speed changes, never a length. The rule is ours. See docs/text.md.
  const FULL=150, SLITS=new Set(L.fricatives.filter(f=>!f.side).map(f=>f.part)), isSlit=g=>SLITS.has(g.task)&&g.target===1&&g.omega===50;
  // How long each constriction is held (ms).
  const lasts=s=>{
    if(isClick(s))return L.CLICK;if(START.test(s))return HOLD(s);
    const c=s.replace(/[ʰʼʱ\u0348\u031aˤʲ]|(?<=ɕ)ː/,'').replace('\u031f','');
    if(c in L.twofold)return 140;
    if(c in L.soft)return c==='ɣ̞'?80:90; // 68 and 61 without stress. Parrell (2011) simulated 80.
    return c.includes('͡')?190:c==='h'||c==='ɦ'?100:c==='ʔ'?90:c==='ɾ'||c==='ɽ'?50:c==='r'?130:c==='l'||c==='ʎ'||c==='ɫ'||c==='ɭ'?110:c==='ʁ'||c==='χ'?100:'ɹjwɥɻ'.includes(c)?120:'ptkcq'.includes(s)?125:'pbmtdnkɡŋɲcɟɴ'.includes(c)||/^([ʈɖɳ]|[td]̪)$/.test(c)?111:150;
  };
  const voiceless=s=>isClick(s)?!/^[ɡŋᵑ]/.test(s):/^(p|t|t̪|ʈ|k|k\u031f|c|q|kʷ|qʷ|k͡p|tˤ|h|t͡s|t͡ʃ|ʈ͡ʂ|t͡ɕ|t͡ɬ|p͡f)[ʰʼʲ\u0348\u031a\u033a]?$/.test(s)||L.fricatives.some(f=>f.symbol===plainOf(s).replace(TENSE,'')&&!f.voiced);
  const articulators=[['UL',4,50],['LL',1,50],['JAW',3,18],['GLO',1,50],['VEL',1,50],['LUNG',1,50],['RND',1000,25],['VT',1000,25],...['BODY','PLACE','FRONT','ROOT','BLADE','EXT'].map(a=>[a,1,25])]
    .map(([id,cost,omega])=>({id,cost,omega}));
  const tasks=[{id:'LC',map:{UL:1,LL:1,JAW:1,RND:1}},{id:'GLW',map:{GLO:1}},{id:'NAS',map:{VEL:1}},{id:'BREATH',map:{LUNG:1}},...Object.entries(L.parts).map(([k,a])=>({id:L.taskOf(k),map:{[a]:1}}))];
  // A vowel's posture. French has its own schwa.
  // A nasal vowel without its own posture keeps the oral one.
  function vowelFor(symbol,lang,long=false,back=false,y=null){
    if(lang==='ru'){
      // A Russian vowel lies further forward after a soft consonant, whether or not its sign shows it.
      const near=isSoft(y?.onset.at(-1)),weak=y?.stress===0&&!y.alone,s=near?{a:'æ',o:'ɵ','ɛ':'e',u:weak?'ʊ̟':'ʉ','ʉ':weak?'ʊ̟':'ʉ','ʊ':'ʊ̟','ə':'ə̟'}[symbol]??symbol:weak&&symbol==='ɨ'?'ɨ̞':symbol,own=V.russian.find(v=>v.symbol===s);
      if(own)return {posture:own.posture,nasal:false};
    }
    if(lang==='de'||lang==='da'){
      // Short tense vowels, as in the first syllable of *Theater*, take the posture of the long ones.
      const own=[symbol+(long?'ː':''),symbol,symbol+'ː'].map(s=>V[lang==='de'?'german':'danish'].find(v=>v.symbol===s)).find(Boolean);
      if(own)return {posture:own.posture,nasal:false};
    }
    if(TIMED[lang]&&!/^(sw|xh|da)$/.test(lang)){const own=V[{ka:'georgian',pl:'polish',qu:'quechua',mi:'maori',yo:'yoruba',nv:'navajo',it:'italian',ar:'arabic',tr:'turkish',fi:'finnish',et:'estonian',hi:'hindi',haw:'hawaiian',shi:'berber',quc:'kiche',moh:'mohawk',id:'indonesian',kl:'greenlandic',kk:'kazakh',pjt:'pitjantjatjara',hts:'hadza',tl:'tagalog',hy:'armenian',trq:'triqui',arn:'mapudungun',din:'dinka',mn:'mongolian',gn:'guarani',eu:'basque',ngu:'nahuatl',eve:'even',ga:'irish',tpi:'tokPisin',ht:'haitian',ta:'tamil',yuw:'nungon',kbd:'kabardian'}[lang]].find(v=>v.symbol===(lang==='ga'?IRI.key(symbol)+(symbol==='a'&&y?.near||symbol==='u'&&IRI.soft(y?.onset.at(-1))?'\u031f':''):lang==='ht'?symbol:symbol.replace(/[\u0303\u0324]/,''))+(lang==='din'&&!long&&!/^ɔ/.test(symbol)?'\u0306':'')+(y?.ends&&/^[ɑə]$/.test(symbol)?'\u031f':'')+(y?.light?'\u031d':'')+(/^(ar|shi)$/.test(lang)&&back?'ˤ':'')+(/^(ar|nv|mi|hi|haw|pjt|hts|kbd|ta)$/.test(lang)&&long||lang==='mn'&&long&&!/^[eoæ]/.test(symbol)?'ː':''))??(lang==='haw'||lang==='hi'?V[lang==='hi'?'hindi':'hawaiian'].find(v=>v.symbol.replace('ː','')===symbol[0]):null)??(lang==='nv'?V.navajo.find(v=>v.symbol==={i:'ɪ',e:'ɛ'}[symbol[0]]):null);if(own)return {posture:own.posture,nasal:symbol.endsWith('\u0303')}}
    if(symbol==='ə'&&lang==='fr')return {posture:V.frenchSchwa.posture,nasal:false};
    if(lang==='vi')symbol={a:'aː','ə':long?'əː':'ə'}[symbol]??symbol;
    if(/^(zh|ko|th|vi)$/.test(lang)){const own=V[{zh:'mandarin',ko:'korean',th:'thai',vi:'vietnamese'}[lang]].find(v=>v.symbol===symbol);if(own)return {posture:own.posture,nasal:false}}
    if(lang==='pt'){const own=V.brazilian.find(v=>v.symbol===symbol)??V.brazilian.find(v=>v.symbol===symbol+'\u0303');if(own)return {posture:own.posture,nasal:symbol.endsWith('\u0303')}}
    if(lang==='ja'){const own=V.japanese.find(v=>v.symbol===symbol.replace('\u0325',''));if(own)return {posture:own.posture,nasal:false,quiet:symbol.endsWith('\u0325')}}
    const nasal=symbol.endsWith('\u0303'),v=V.find(symbol)??V.find(symbol.replace('\u0303',''));
    if(!v)throw RangeError('No vowel '+symbol);
    return {posture:v.posture,nasal};
  }
  // syllables: [{onset, nucleus, coda, stress}] from Pronounce.read.
  // Portuguese: a nasal vowel under stress lasts 1.54 times as long as an oral one, 136 and 88 ms, and the stop after it is shorter
  // by about as much (Seara 2000). Not before a nasal consonant, where the vowel only takes on its nasality (Moraes & Wetzels 1992, in Seara).
  const WIDE=135, BRIEF=.8; // Affricates keep their length, or they would not close (ours).
  // `lang` sets the target of b d ɡ: Spanish ones aim just past contact.
  // `phrase` sets the pitch and length of every syllable of a phrase, from text/phrase.js: {pace, slow, stretch, tones, ready, longest, quick, range}, where `quick` speeds up the pitch and `range` moves Chinese tones instead of `tones`.
  // Without it a word is planned as one said alone.
  function graph(syllables,title='word',lang='en',{phrase=null}={}){
    // A nasal that is its own syllable is held in the posture of the vowel after it, or before it.
    syllables=syllables.map((y,k,all)=>{const m=lang!=='shi'&&humOf(y.nucleus[0]);if(!m)return y;
      const near=[...all.slice(k+1),...all.slice(0,k).reverse()].find(o=>!humOf(o.nucleus[0]));
      return {...y,hum:true,onset:[...y.onset,m],like:near?.nucleus[0]??'ə'}});
    if(lang==='arn'&&syllables.length>1)syllables=syllables.map(y=>({...y,light:y.stress!==1}));
    if(lang==='ga')syllables=syllables.map((y,k,all)=>({...y,near:IRI.soft(y.onset.at(-1))||IRI.soft(y.coda[0]??all[k+1]?.onset[0])}));
    if(lang==='kk'&&syllables.length>1)syllables=syllables.map((y,k)=>({...y,ends:k===syllables.length-1}));
    if(lang==='da')syllables=syllables.map(y=>({...y,cut:y.stod?'vowel':(i=>i<0?null:i)(y.coda.findIndex(s=>s.endsWith('ˀ'))),onset:danes(y.onset),coda:danes(y.coda)}));
    const marked=syllables.some(y=>y.stress),fast=rateOf(lang),timed=TIMED[lang],VOT=VOTS[lang]??{},puffOf=(s,k,prior)=>lang==='ga'?IRI.puffed(s,k,prior):lang==='gn'?GUA.puff[s]?.[GUA.nosy(syllables[k])]:lang==='mn'?MON.strong(s)?MON.puff[k?3:(n=>!n?0:MON.strong(n)?2:/^[ptsʃx]/.test(n)?1:0)(syllables[0].coda[0]??syllables[1]?.onset[0])]:{p:13,t:13}[s]&&(k?18:13):lang==='pjt'&&k?PIT.later[s]:lang==='ta'&&k?TAM.inside[s]:lang==='kbd'&&k?KBD.later[s]??VOT[s]:lang==='hts'&&k?HAD.later[s]??VOT[s]:VOT[s],firm=(y,k,all)=>lang==='gn'?y.stress&&all===1?2+GUA.nosy(y):0:lang==='pjt'?k===0?1:k===1?2:0:y.stress&&all===1,quick=timed?()=>false:lang==='fr'?y=>!!phrase||y!==syllables.at(-1):y=>!!phrase||marked&&!y.stress;
    const weak=y=>phrase&&lang!=='fr'?!timed&&marked&&!y.stress:quick(y); // Vowels without stress stop short, also in a phrase.
    const nodes=[],edges=[];let consonant=0,pose=0,lastSound='',tempo;
    // `at` is where the node should land, in degrees, if every coupling were met. It only sets the starting phases.
    const add=(id,sound,role,at,gestures,long)=>{const n={id,sound,role,at,gestures,long};nodes.push(n);return n};
    const couple=(from,to,lag,strength,rule)=>edges.push({from:from.id,to:to.id,lag_deg:lag,strength,rule});
    const single=(id,task,target,on,off)=>({id,task,target,omega:50,zeta:1,weight:1,on,off,ramp:Math.min(10,(off-on)/2)});
    // `pace` shortens a consonant, `wait` holds its closure longer, and `length` sets it outright (ms).
    const plain=(s,k)=>!!s&&/^(k͡p|[pbtdʈɖcɟkɡq])[\u0325\u030a\u032a\u031f]*$/.test(s)&&voiceless(s)&&(puffOf(s,k)??0)+12<=30;
    const runsOn=(y,k)=>{const s=y.coda.length?k<syllables.length-1&&y.coda[0]:syllables[k+1]?.onset[0];return !plain(s,y.coda.length?k:k+1)?0:lang==='pjt'&&s==='p'?5:lang==='ngu'&&s==='t'&&y.onset[0]==='t͡ɬ'?18:RUNS(s,y.nucleus.at(-1),lang)}; // After [t͡ɬ] the sides of the tongue close late.
    function make(symbol,role,at,{final=false,hurry=false,pace=1,wait=0,length,nose=100,puff,mute=false,glottis}={}){
      const start=START.test(symbol),click=isClick(symbol),drawl=symbol.endsWith('ʱ'),whole=symbol;symbol=coreOf(symbol.replace(/^ˀ/,'')).replace(/ː$/,'');
      const n=++consonant,index=L.sounds.indexOf(baseOf(symbol)),known=L.sounds.indexOf(symbol),i=known<0?index:known,base=baseOf(symbol),ejective=symbol.endsWith('ʼ'),gentle=base in L.soft||lang==='es'&&'bdɡ'.includes(base);
      // After a nasal, or d after l, the closure simply goes on. At the start of a word it is held longer.
      const joined=gentle&&!(base in L.soft)&&!!lastSound&&(isNasal(lastSound)?'nose':base==='d'&&lastSound==='l'&&'l'),natural=gentle&&!(base in L.soft)?joined?80:180:lasts(symbol),long=(length??natural*(hurry?Math.max(1,fast/QUICK):1)*pace)+wait,hard=(lang==='ru'?HARDENED:lang==='ga'?IRI.hard:null)?.test(base)??false,lips=!hard&&/^[pbm]$/.test(base)||base==='β̞';
      if(lang==='hi'&&/^t͡ʃ/.test(symbol))wait+=PRESS;if(lang==='da'&&symbol==='t͡sʰ')wait+=DAN.press;if(lang==='hts'&&/^t͡.ʰ?$/.test(symbol))wait+=HAD.press;if(lang==='hy'&&/^t͡/.test(symbol))wait+=ARM.press;if(lang==='trq'&&/^[tʈ]͡/.test(symbol))wait+=TRI.press;if(lang==='arn'&&/^[tʈ]͡/.test(symbol))wait+=MAP.press;if(lang==='mn'&&/^t͡/.test(symbol))wait+=MON.press;if(lang==='gn'&&/^d͡/.test(symbol))wait+=GUA.press;if(lang==='ngu'&&/^t͡/.test(symbol))wait+=OAP.press;if(lang==='ta'&&/^t͡/.test(symbol))wait+=TAM.press;if(lang==='ht'&&/^t͡/.test(symbol))wait+=HAT.press;if(lang==='tpi'&&/^t͡/.test(symbol))wait+=TOK.press;
      const prior=lastSound;lastSound=base;
      const glottal='hɦʔ'.includes(symbol)||symbol==='ʔʷ',held={h:8,'ɦ':2,'ʔ':glottis??-2}[symbol[0]];
      const id=lips?'con'+n+'_'+(ejective?10:base==='β̞'?9:'pbm'.indexOf(base)):'fri'+n+'_'+i;
      let list=glottal?symbol==='ʔʷ'?L.segment(id,symbol,0,long):[]:lips?[{...single(id,'LC',gentle?L.GAP+.5:13,0,long),...(!gentle&&phrase&&hurry&&{omega:QUICK_LIPS})}]:L.segment(id,i===known?symbol:base,0,long,{gentle,joined,wait,hard,...(hurry&&{beat:36*fast})});
      if(lang==='da'&&base==='ð̞')list=list.map(g=>g.task==='S2_dental'?{...g,target:DAN.loose}:g); // A glide, so the tongue never touches (how near it comes is ours).
      const open=(target,on,off)=>list.push(single('air'+n+'_'+i,'GLW',target,on,off));
      const stop=/^([pkcqʈ]|t̪?|k\u031f|k͡p)[ʰ\u0348\u031aˤʲ]?$/.test(symbol),blend=symbol.includes('͡')&&!(symbol in L.twofold)&&!click,little=lang==='hts'&&blend?20:/^(hy|trq|arn)$/.test(lang)&&blend?0:30;
      // Triqui h is breathy voice at first, and loses its voice at the end of a word said alone.
      if(lang==='trq'&&final&&symbol==='h'){open(2,0,long);list.push(single('air'+n+'b_'+i,'GLW',8,long*.9,long+FADE))}
      else if(glottal)open(SHUTS.has(lang)&&final?-2:held,0,final&&(symbol==='h'||SHUTS.has(lang))?long+FADE:long); // A last h runs on, or the voice would come back.
      // After ɬ the sides of the tongue must close again, or no stop could form.
      const beside=/^[ɬɮ]$/.test(prior)&&/^[td]/.test(base)&&L.fricatives.find(f=>f.symbol===prior).side;
      if(beside)list.push({...single(id+'_beside',beside,0,0,long*.6),omega:100});
      // So they must when a short vowel is all that parts two [t͡ɬ], as in Nahuatl.
      if(lang==='ngu'&&base==='t͡ɬ'&&n>1&&!beside)list.push({...single(id+'_beside',L.fricatives.find(f=>f.symbol==='ɬ').side,0,0,70),omega:100});
      if(glottal||mute);
      // The nasal start of an ejective has voice, so the folds shut after it.
      else if(ejective)list.push(...L.eject('air'+n+'_'+i,start?NASAL_START:0,long-(start?NASAL_START:0),(lang==='quc'&&final?FADE:puff??(click?45:80))-(start?20:0)-EASE));
      else if(base in L.implosives)list.push(...L.implode('air'+n+'_'+i,0,long));
      // Slack voice: the folds part a little as the closure opens (ours).
      else if(drawl)open(SLACK,long-10,long+(lang==='hi'?95:75));
      // Hadza [ŋ̊ǀˀ]: the folds shut as the click forms and part well after its pop. The nose stays open all the while (Sands et al. 1996).
      else if(click&&symbol.endsWith('ˀ'))open(-2,0,long+(puff??51)-EASE-12);
      else if(click&&puff!=null)open(puff>40?8:3.7,puff>40?90:0,long+puff-(puff>40?42:64));
      else if(click&&voiceless(symbol))open(symbol.endsWith('ʰ')?8:3.7,symbol.endsWith('ʰ')?90:0,symbol.endsWith('ʰ')?long+18:long-45);
      // Mohawk [d ɡ d͡ʒ]: voice stops in the closure and comes back a little after the release. At the start of a word it waits for the release.
      else if(lang==='moh'&&MOHAWK.puff[symbol])open(3.7,n===1?0:MOHAWK.hush,long+MOHAWK.puff[symbol]-45);
      // Kabardian: in a stop that starts a word, voice comes only some time after it closes.
      else if(lang==='kbd'&&n===1&&KBD.lead[symbol]){if(long-KBD.lead[symbol]>45)open(3.7,0,long-KBD.lead[symbol]-KBD.sink)}
      // Armenian *p t k* at the end of a word: less breath than after *pʰ tʰ kʰ*.
      else if(lang==='hy'&&final&&stop&&!symbol.endsWith('ʰ'))open(4.5,40,long+FADE);
      else if(voiceless(symbol)){
        const part=voiceless(prior||'a')?0:PART; // After a voiceless sound the folds are apart already.
        // Breath after the release, or a small early opening without it. At the end of a word the glottis stays open.
        if(symbol.endsWith(HELD))open(4,long*.4,long); // Held shut, so nothing is released.
        else if(puff!=null&&puff<=little){const off=blend?long-(lang==='hts'?53:60):long-(lang==='ru'?EAGER[base]??45:40);open(3.7,Math.max(0,Math.min(part,off-PARTED)),off)}
        else if(puff!=null)open(8,blend?55:long-70,long+puff-40);
        else if(final)open(8,blend?55:stop?40:0,long+FADE);
        else if(symbol.endsWith('ʰ'))open(8,55,blend?long+60:166);
        else if(stop)open(3.7,part*pace,wait+(part?90:80)*pace);
        else open(8,blend?55*pace:0,pace<1&&!blend?long-.25*(long-wait):long);
      }
      const o=add('C'+n,whole,role,at,list,long);
      // Mongolian: the folds part before the closure of an aspirated stop, so the vowel before it ends in breath.
      if(lang==='mn'&&n>1&&MON.strong(symbol)&&!voiceless(prior||'a')){const early=MON.ahead[+final],b=add('B'+n,'ʰ','breathy',at-early*DEG,[single('ahead'+n,'GLW',8,0,early+long*.6)],early+long*.6);couple(o,b,-early*DEG,STRONG,'Breath comes before this stop')}
      // In [ᵐb] and its like the nose shuts again well before the mouth opens. In a nasal click it stays open.
      if(start)nose=50+(ejective?15:Math.max(20,long-85))-long;
      // The nose opens 50 ms before the closure and closes 50 ms after it.
      if(isNasal(symbol)||start||click&&symbol[0]==='ŋ'){
        const open=add('N'+n,symbol,'nose',at-50*DEG,[single('nose'+n,'NAS',10,0,long+nose),...(start?[{...single('nose'+n+'_shut','NAS',-1,long+nose,long+50),omega:90}]:[])],long+nose);
        couple(o,open,-50*DEG,STRONG,'Nose opens 50 ms before the mouth closes');
      }
      return o;
    }
    if(lang==='ja')beats();
    if(lang==='zh'||lang==='ko')blocks();
    if(lang==='th'||lang==='vi')siam();
    if(lang==='shi')berber();
    let before=null,ready=0; // The vowel before, and the end of the last sound.
    let lastC=null,twin=0; // `twin` is what a long consonant adds before its syllable.
    if(!['ja','zh','ko','th','vi','shi'].includes(lang))for(const [k,y] of syllables.entries()){
      // After a consonant and a tap, as in *truena*, the glide follows the tap instead of joining the cluster.
      // In French a glide follows /l/ or /ʁ/ in the same way, as in *trois*.
      const tail=y.onset.length===3&&y.onset[1]==='ɾ'||lang==='fr'&&y.onset.length>2&&/[lʁχ]/.test(y.onset.at(-2))&&/[jwɥ]/.test(y.onset.at(-1)),all=y.onset.length-(+tail),chain=lang==='ka'||lang==='kbd',head=chain?Math.max(0,all-1):lang==='pl'||lang==='ru'||lang==='quc'||/^(moh|id|tl)$/.test(lang)?Math.max(0,all-3):0,count=all-head;
      if(count>3)throw RangeError('No timing yet for four consonants at the start of a syllable');
      // Where the consonants should settle around the vowel.
      // A tap needs a wider gap, or it would merge with the closure before it.
      const push=y.onset[1]==='ɾ'?STRONG:APART,spread=count===2?Math.acos(STRONG/(2*push))*180/Math.PI:75,group=y.onset.slice(head,all),close=!timed&&!chain&&snug(group,spread),places=close||[[],[0],[-spread,spread],[-spread,0,spread]][count],ahead=i=>chain?Math.max(y.onset[i]==='ɾ'?TAP:0,heldFor(y.onset[i],lang)+lagOf(y.onset[i],y.onset[i+1])):AHEAD,lead=Math.min(0,...places)-y.onset.slice(0,head).reduce((t,_,i)=>t+ahead(i),0)*DEG;
      const [first,second]=y.nucleus;
      const wanted=twin*DEG+(!before?0:lastC?ready-OVERLAP*DEG-lead:Math.max(before.at+(before.glide?before.slide?Math.min(before.slide+before.after-lead,359):AFTER_GLIDE:before.gap?chain?before.gap-lead:Math.min(before.gap-lead,359):SYLLABLE),0));
      const at=lang==='ru'&&before&&!lastC?Math.min(wanted,before.at+359):wanted;
      const v=add('V'+(k+1),first,'vowel',at,[],0);v.syllable=k;v.long2=lang==='de'&&!!y.long;v.like=y.like;
      if(lang==='de'){
        const late=Math.max(0,places.at(-1)??0)+(count?Math.max(0,lasts(y.onset[all-1])-STOP)*DEG:0);
        v.gap=GAP[y.long?'long':'short']*DEG+late;
        // A glide follows half a cycle after the vowel, or near the end of a long one, as in *Pferd* (ours).
        v.slide=(y.long?(GAP.long-60)*DEG:GLIDE)+late;v.after=y.long?80:120;
      }
      if(timed){
        // The next consonant forms when this vowel has sounded for its time. EARLY makes up for the closing and opening movements.
        const done=(places.at(-1)??0)/DEG+(lang==='hts'?HAD.after(y.onset[0]??''):0)+(lang==='pjt'&&count?(([a,b])=>b-a)(PIT.fix[y.onset[all-1]]??[0,0]):0)+(count?heldFor(y.onset[all-1],lang,firm(y,k,all))+leadOf(y.onset[0],lang,!k&&all===1)+(lang!=='nv'&&/^(t͡s|t͡ʃ)$/.test(y.onset[all-1])||lang==='ngu'&&y.onset[0]==='t͡ɬ'?35:lang==='ar'&&y.onset[all-1]==='ʔ'?45:lang==='nv'&&y.onset[all-1]==='ʔ'?25:/^([sʃfçxhħθɬʂ]ˤ?ʲ?|ɕː)$/.test(y.onset[all-1])?25:(puffOf(y.onset[all-1],k,y.onset[all-2])??0)):k?LEVEL.has(lang)?EARLY:0:110),heard=timed(y,k,syllables);
        v.done=done;v.heard=heard;v.gap=Math.min(359,(done+heard-EARLY-runsOn(y,k))*DEG);
        if(second){v.slide=(done+heard*.4)*DEG;v.after=v.gap-v.slide}
        v.hold=done+(lang==='nv'?heard-15:lang==='moh'||lang==='id'?Math.max(20,heard+MOHAWK.last):/^(tl|yuw|kbd|hy|trq|arn|din|mn|gn|eu|ngu|ta|ht|tpi|ga|eve)$/.test(lang)?Math.max(20,heard+TAG.rest):lang==='da'?heard+DAN.rest:lang==='kk'?Math.max(20,heard+KAZ.last):lang==='pjt'?Math.max(20,heard+PIT.last):lang==='hts'?Math.max(20,heard+HAD.last):heard*LASTING);
      }
      const wide=y=>lang==='pt'&&!!y&&y.nucleus.length===1&&y.nucleus[0].endsWith('\u0303'),nosy=isNasal(y.onset[0]??'-');
      if(wide(y)&&!isNasal(syllables[k+1]?.onset[0]??'-'))v.gap=SYLLABLE+WIDE*DEG;
      const tied=before&&chain&&head>0; // Then the first consonant of the group is timed instead, below.
      if(before&&!tied){
        if(lastC)couple(lastC,v,at-lastC.at,STRONG,'Next syllable follows the last consonant');
        else couple(before,v,at-before.at,STRONG,'Next syllable '+Math.round((at-before.at)/DEG)+' ms after the vowel before');
      }
      const cs=y.onset.slice(head,all).map((s,i)=>{const c=make(s,'onset',at+places[i]-(i?0:twin*DEG),{...(SHUTS.has(lang)&&s==='ʔ'&&{glottis:QUC.shut}),hurry:quick(y),...(y.hum&&{nose:40}),...(timed&&{length:heldFor(s,lang,firm(y,k,all))+leadOf(s,lang,!k&&all===1)+(y.hum?MEET:0),wait:i?0:twin,puff:puffOf(s,k,y.onset[i-1])&&puffOf(s,k,y.onset[i-1])+12}),pace:!i&&!nosy&&wide(syllables[k-1])&&/^[ptkbdɡ]$/.test(s)?BRIEF:1});c.syllable=k;couple(v,c,i||!twin?0:-twin*DEG,STRONG,twin&&!i?'A long consonant starts before its vowel':'Starts with its vowel');
        if(lang==='moh'&&s==='ʔ'&&k){const early=MOHAWK.creak,z=add('K'+(k+1),'creak','creak',c.at-early*DEG,[{...single('creak'+(k+1),'CREAK',1,0,HOLD(s)+early),omega:L.CREAK.omega}],HOLD(s)+early);z.syllable=k;couple(c,z,-early*DEG,STRONG,'The voice turns creaky before its glottal stop (our value)')}
        // A Triqui consonant that is glottalized starts in creaky voice, and a glottal stop between vowels is creaky all through.
        if(lang==='trq'&&(/^ˀ/.test(s)||s==='ʔ')){const early=TRI.creak,long=early+(s==='ʔ'?heldFor(s,lang)+early:heldFor(s,lang)*.5),z=add('KO'+(k+1),'creak','creak',c.at-early*DEG,[{...single('creako'+(k+1),'CREAK',1,0,long),omega:L.CREAK.omega}],long);z.syllable=k;couple(c,z,-early*DEG,STRONG,'The voice turns creaky just before this consonant')}
        return c});twin=0;
      for(let i=1;i<count;i++)if(close)couple(cs[i-1],cs[i],places[i]-places[i-1]+pull(places.slice(0,i)),STRONG,isFluid(group[i])?'Cluster: in place as its neighbor lets go (our value)':'Cluster: kept apart from its neighbor (our value)');else couple(cs[i-1],cs[i],count===3?150:HALF,count===3?STRONG:push,count===3?'Kept apart from its neighbor (our value)':'Half a cycle from its neighbor');
      // Polish and Russian words can begin with four consonants. The first ones line up before the last three.
      for(let i=head-1,after=cs[0];i>=0;i--){const s=y.onset[i],c=make(s,'onset',after.at-ahead(i)*DEG,chain?{length:heldFor(s,lang),puff:VOT[s]&&VOT[s]+12}:{hurry:quick(y),length:Math.min(110,heldFor(s,lang)),puff:15});c.syllable=k;couple(after,c,-ahead(i)*DEG,STRONG,chain?'Lets go before the next consonant forms':'Goes before the cluster (our value)');after=c;
        if(!i&&tied){const from=lastC??before;couple(from,c,c.at-from.at,STRONG,lastC?'Next syllable follows the last consonant':'Follows the vowel before')}}
      if(tail){const c=cs.at(-1),by=c.long*DEG,g=make(y.onset.at(-1),'onset',c.at+by,{hurry:quick(y)});g.syllable=k;couple(c,g,by,STRONG,'Follows the '+(c.sound==='ɾ'?'tap':'consonant before it')+' (our value)')}
      lastSound='';
      let end=at+(v.gap??HALF),link=v,lag=v.gap??HALF,rule=v.gap?'Follows its '+(y.long?'long':'short')+' vowel':'Half a cycle after its vowel';
      if(second){
        const slide=v.slide??GLIDE,g=add('G'+(k+1),second,'glide',at+slide,[],0);g.syllable=k;v.glide=g;couple(v,g,slide,STRONG,v.slide?'Near the end of its vowel (our value)':'Half a cycle after its vowel');
        link=g;lag=v.after??120;rule=v.slide?'Follows the glide (our value)':'A third of a cycle after the glide (our value)';end=at+slide+lag;
      }
      lastC=null;
      y.coda.forEach((s,i)=>{
        const last=k===syllables.length-1&&i===y.coda.length-1;
        // A long consonant is one closure, made by the next syllable and held longer.
        if(timed&&i===y.coda.length-1&&!last&&(syllables[k+1].onset[0]??'').replace('ʰ','').startsWith(s)){twin=lang==='ta'?TAM.twice(s,y,syllables.length):TWICE(lang==='it'?syllables[k+1].onset[0]:s,lang,y.over===2);return}
        const near=y.coda[i+1]??syllables[k+1]?.onset[0]??'',meets=CLOSE.has(lang)&&!last&&!(lang==='da'&&!near)&&isNasal(s)&&(!/^[szʃʒfvçxχhɕʂʐʑɬlrɾjw]/.test(near)||/^[tdʈɖ]͡/.test(near))?MEET:near&&lang==='en'?tight(s,near)[0]:0,hold=timed?(lang==='hy'?ARM.coda[s]:lang==='arn'?MAP.coda[s]:lang==='trq'?TRI.long(y,k,syllables)*(1-TRI.part[s]):null)??heldFor(s,lang)+(lang==='da'?(y.cut===i?DAN.more:0)+(last&&!voiceless(s)?DAN.last+FADE:0):0)+(y.over===2&&i===y.coda.length-1?OVER:0):0;
        const quiet=/^(id|tl|yuw)$/.test(lang)&&last&&s.endsWith(HELD); // Nothing is released at the end of a word.
        const c=make(s,'coda',end,{...(lang==='quc'&&s==='ʔ'&&{glottis:y.coda[1]?QUC.dip:QUC.shut}),...(/^(moh|id|tl)$/.test(lang)&&s==='ʔ'&&{glottis:MOHAWK.shut}),...(lang==='trq'&&s==='ʔ'&&{glottis:QUC.shut}),final:k===syllables.length-1&&(y.coda.slice(i).every(voiceless)||SHUTS.has(lang)&&s==='ʔ'&&!y.coda[i+1]),hurry:quick(y),...(timed&&{length:hold+meets+(quiet?FADE:0),...(meets&&{nose:60})}),...(!timed&&meets&&{wait:meets,nose:100-meets})});c.syllable=k;if(quiet||lang==='da'&&last&&!voiceless(s))c.tail=FADE;
        couple(link,c,lag,STRONG,rule);link=lastC=c;
        if(lang==='trq'&&s==='ʔ'||lang==='moh'&&s==='ʔ'||lang==='quc'&&s==='ʔ'&&(y.coda[1]?voiceless(y.coda[1]):last)){
          const early=lang==='trq'?TRI.creak:lang==='moh'?MOHAWK.creak:QUC.creak[+last],long=HOLD(s)+early,z=add('K'+(k+1),'creak','creak',end-early*DEG,[{...single('creak'+(k+1),'CREAK',1,0,long),omega:L.CREAK.omega}],long);
          z.syllable=k;couple(c,z,-early*DEG,STRONG,'The voice turns creaky before its glottal stop (our value)');
        }
        const next=y.coda[i+1]??(last?'':syllables[k+1]?.onset[0]),sooner=s==='m'&&next==='p͡f'?JOINED*DEG:lang==='en'&&next?tight(s,next)[1]*DEG:0; // The lips do not part between m and p͡f.
        lag=(c.long-meets)*DEG-OVERLAP*DEG-sooner;rule='Follows the consonant before it (our value)';
        ready=end+(c.long-meets)*DEG-sooner;end+=lag;
      });
      if(lang==='da'&&y.cut!=null){
        // Stød: the voice turns creaky a moment after the vowel starts, and stays so to the end of the sound that carries it.
        const c=y.cut==='vowel'?null:nodes.findLast(n=>n.role==='coda'&&n.syllable===k&&n.sound===y.coda[y.cut]),from=v.done+DAN.late,stop=c?(c.at-v.at)/DEG+c.long:v.done+v.heard,long=Math.max(60,stop-from)+(k===syllables.length-1&&(c?y.cut===y.coda.length-1:!y.coda.length)?FADE:0);
        const z=add('K'+(k+1),'stød','creak',v.at+from*DEG,[{...single('creak'+(k+1),'CREAK',1,0,long),omega:L.CREAK.omega}],long);z.syllable=k;couple(v,z,from*DEG,STRONG,'Stød starts soon after its vowel');
      }
      before=v;
    }
    if(lang==='da'&&!phrase)group();
    if(lang==='moh')accent();
    if(lang==='kl'&&!phrase)lastBeats();
    if(lang==='kk'&&!phrase)sink();
    if(lang==='pjt'&&!phrase)edge();
    if(lang==='mn'&&!phrase)rise();
    if(lang==='gn'&&!phrase)dip();
    if((lang==='eu'||lang==='tpi')&&!phrase)crest(lang==='eu'?BAS.tones:TOK.tones);
    if((lang==='ga'||lang==='eve')&&!phrase)early(lang==='ga'?IRI.tones:EVE.tones);
    if(lang==='ngu'&&!phrase)steps();
    if(lang==='ta'&&!phrase)climb();
    if(lang==='ht'&&!phrase)settle();
    if(phrase){if(!phrase.range)tune()}else if(MELODY[lang]&&!(lang==='xh'&&syllables.some(y=>y.tone)))melody();
    if(lang==='din')syllables.forEach((y,k)=>{
      const v=nodes.find(x=>x.role==='vowel'&&x.syllable===k),[ready,...goals]=DIN.tones[y.tone??''],rest=v.heard+(y.coda[0]&&!voiceless(y.coda[0])?90:0);
      const t=add('T'+(k+1),y.tone??'M','tone',v.at,[],0);t.syllable=k;t.levels=[...(y.tone??'M')];t.own=[ready,...goals.map(([to,share])=>[to,(v.done+share*rest)/(v.done+v.heard)])];
      couple(v,t,0,STRONG,'Tone starts with its vowel');
      if(y.nucleus[0].endsWith('\u0324')){const b=add('B'+(k+1),'breathy','breathy',v.at+v.done*DEG,[single('breathy'+(k+1),'GLW',DIN.breathy,0,v.heard),{...single('soft'+(k+1),'CREAK',-1,0,v.heard),omega:L.CREAK.omega}],v.heard);b.syllable=k;couple(v,b,v.done*DEG,STRONG,'The voice is breathy while the vowel sounds')}
    });
    if(lang==='trq')syllables.forEach((y,k)=>{
      const v=nodes.find(x=>x.role==='vowel'&&x.syllable===k),end=k===syllables.length-1,key=y.tone.join(''),[ready,...goals]=TRI.tones[end?y.coda[0]??'':''][key]??TRI.tones.h[key],rest=end?TRI.long(y,k,syllables):v.heard,lag=k?Math.max(0,v.done-60):0;
      const t=add('T'+(k+1),key,'tone',v.at+lag*DEG,[],0);t.syllable=k;t.levels=y.tone;t.own=[ready,...[[ready,-.1],...goals].map(([to,share])=>[to,Math.max(30,v.done-lag+share*rest)/(v.done+v.heard)])];
      couple(v,t,Math.min(359,lag*DEG),STRONG,'Tone starts with its vowel');
    });
    // Navajo. A new pitch target starts with each syllable whose tone differs from the one before. A long vowel can hold two. The second
    // starts early in the vowel, because pitch takes over 100 ms to get there (ours).
    if(LEVELS[lang]&&(lang!=='xh'||syllables.some(y=>y.tone))){const own=LEVELS[lang];let now='';syllables.forEach((y,k)=>{
      const tone=y.tone??(own.M===0?'M':'L'),v=nodes.find(x=>x.role==='vowel'&&x.syllable===k);const slack=isSlack(y.onset[0]);if(tone===now&&!slack)return;now=slack?'':tone.at(-1);
      const t=add('T'+(k+1),tone,'tone',v.at,[],0);t.syllable=k;t.levels=[...tone];t.own=[own[tone[0]],...[...tone].map((x,i)=>[own[x],(v.done+v.heard*(i+1===tone.length?1:.15))/(v.done+v.heard)])];
      // A consonant with slack voice starts its syllable lower.
      if(slack)t.own=[own[tone[0]]-DEPRESS,[own[tone[0]]-DEPRESS,(v.done+v.heard*.1)/(v.done+v.heard)],...t.own.slice(1)];
      couple(v,t,0,STRONG,'Tone starts with its vowel');
    })}
    // Mohawk: pitch rises to the stressed vowel. It falls inside one with a falling accent, near the end of one with a rising accent, and after a short one.
    // The shapes follow our measurements of recordings of one speaker. See docs/pitch.md.
    function accent(){
      const main=syllables.findIndex(y=>y.tone),k=Math.max(0,main),v=nodes.find(x=>x.role==='vowel'&&x.syllable===k),{high,low,early,turn}=ACCENT,tone=syllables[k].tone??'H',start=v.done+Math.min(0,v.done-early>-v.at/DEG?-early:0);
      const put=(id,name,target,at,rule)=>{const t=add(id,name,'tone',v.at+at*DEG,[],0);t.syllable=k;t.target=target;couple(v,t,Math.min(359,at*DEG),STRONG,rule);return t};
      const up=Math.max(k?-200:0,start),down=v.done+v.heard*turn[tone],first=!k&&tone==='HL'; // No vowel before it to rise from, so a falling accent there starts high (ours).
      put('T1','H',high[tone],up,first?'Pitch starts high for the stress':'Pitch rises for the stress').ready=first?high.HL:0;put('T2','L',low,Math.max(up+40,down),{HL:'Pitch falls inside a vowel with a falling accent',LH:'Pitch stays up in a vowel with a rising accent',H:'Pitch falls after a short high vowel'}[tone]);
    }
    // Danish of Copenhagen: the stressed syllable is low and the next one jumps up, and then pitch sinks slowly. A word that ends with its stress rises
    // to its end. A syllable with stød starts higher and then falls.
    function group(){
      const main=Math.max(0,syllables.findIndex(y=>y.stress===1)),n=syllables.length,y=syllables[main],at=k=>nodes.find(x=>x.role==='vowel'&&x.syllable===k),v=at(main),cut=y.cut!=null;let i=0;
      const put=(name,target,x,ms,rule)=>{const t=add('T'+(++i),name,'tone',x.at+ms*DEG,[],0);t.syllable=x.syllable;t.target=target;couple(x,t,Math.min(359,ms*DEG),STRONG,rule);return t};
      const whole=v.heard+y.coda.reduce((t,s)=>t+(voiceless(s)?0:heldFor(s,lang)),0);
      put('L',cut?DAN.cutHigh:DAN.low,v,main?Math.max(-60,v.done-90):0,cut?'A syllable with stød starts higher':'Pitch is low in the stressed syllable').ready=main?0:cut?DAN.cutHigh:DAN.low+.5;
      if(cut)put('L',DAN.drop,v,v.done+DAN.late,'Pitch falls with the stød');
      if(main===n-1){if(!cut)put('H',DAN.high-.5,v,v.done+whole*.2,'Pitch rises to the end of a last stressed syllable');return}
      const a=at(main+1);put('H',DAN.high,a,Math.max(0,a.done-110),'Pitch jumps up after the stressed syllable');
      if(main<n-2){const b=at(n-1);put('L',DAN.sunk,b,Math.max(0,b.done-60),'Pitch sinks slowly after that')}
    }
    // Pitjantjatjara: pitch is raised in the first syllable, and falls inside the last vowel. Where the fall stands is ours.
    function edge(){
      const n=syllables.length,at=k=>nodes.find(x=>x.role==='vowel'&&x.syllable===k);let i=0;
      const put=(name,target,v,ms,rule)=>{const t=add('T'+(++i),name,'tone',v.at+ms*DEG,[],0);t.syllable=v.syllable;t.target=target;if(i===1)t.ready=target;couple(v,t,Math.min(359,ms*DEG),STRONG,rule)};
      put('H',PIT.tones[0],at(0),0,'Pitch is raised in the first syllable');
      if(n>2)put('M',PIT.tones[1],at(1),Math.max(0,at(1).done-60),'Pitch comes down after the first syllable');
      put('L',PIT.tones[2],at(n-1),Math.max(0,at(n-1).done+at(n-1).heard-PIT.sooner-(n===2?40:0)),'Pitch falls in the last vowel (our value)');
    }
    // Kazakh: pitch is highest in the first syllable and sinks from there. In one syllable it sinks by as much within its vowel (ours).
    function sink(){
      const n=syllables.length,at=k=>nodes.find(x=>x.role==='vowel'&&x.syllable===k);
      const put=(i,target,v,ms,rule)=>{const t=add('T'+i,'L','tone',v.at+ms*DEG,[],0);t.syllable=v.syllable;t.target=target;if(i===1)t.ready=target;couple(v,t,Math.min(359,ms*DEG),STRONG,rule)};
      put(1,KAZ.tones[0],at(0),0,'Pitch is highest in the first syllable');
      if(n>2)put(2,KAZ.tones[1],at(1),Math.max(0,at(1).done-60),'Pitch sinks after the first syllable');
      put(n>2?3:2,KAZ.tones[2],at(n-1),n>1?Math.max(0,at(n-1).done-60):at(0).done+at(0).heard*.3,'Pitch is lowest in the last syllable');
    }
    // Balsas Nahuatl: each syllable has a level. High tones and stress are high, and the rest is low.
    function steps(){
      const n=syllables.length,at=k=>nodes.find(x=>x.role==='vowel'&&x.syllable===k),T=OAP.tones,main=Math.max(0,syllables.findIndex(y=>y.stress===1)),first=syllables.findIndex(y=>y.tone);let i=0,now=null;
      const put=(name,target,v,ms,rule)=>{const t=add('T'+(++i),name,'tone',v.at+ms*DEG,[],0);t.syllable=v.syllable;t.target=target;if(i===1)t.ready=target;couple(v,t,Math.min(359,Math.max(0,ms)*DEG),STRONG,rule)};
      syllables.forEach((y,k)=>{
        const v=at(k),[name,to,rule]=k===main&&k<n-1?['H',first<0?T.top:T.held,'Pitch is high in the stressed syllable']:y.tone?['H',T.high,'A high tone']:k===main?['H',first<0?T.top:T.last,'Pitch is high in the stressed syllable']
          :k>main?['L',first===main-1&&first>=0?T.after:T.end,'Pitch falls after the stressed syllable']:first>=0&&k>first?['L',T.dip,'Pitch is low between a high tone and the stress']:['L',T.rest,'Pitch is low before a high tone or the stress'];
        if(to!==now)put(name,to,v,k?v.done-OAP.lead:0,rule);now=to;
      });
      if(n===1)put('L',T.end,at(0),at(0).done+at(0).heard*.3,'Pitch falls at the end');
    }
    // Basque and Tok Pisin: pitch rises to the stressed syllable and falls after it. The sizes are ours.
    function crest(T){
      const n=syllables.length,at=k=>nodes.find(x=>x.role==='vowel'&&x.syllable===k),main=Math.max(0,syllables.findIndex(y=>y.stress===1)),v=at(main),z=at(n-1);
      const put=(id,name,target,v,ms,rule)=>{const t=add(id,name,'tone',v.at+ms*DEG,[],0);t.syllable=v.syllable;t.target=target;t.ready=name==='H'?T.start:null;if(t.ready==null)delete t.ready;couple(v,t,Math.min(359,Math.max(0,ms)*DEG),STRONG,rule)};
      put('T1','H',T.top,v,v.done-(T.sooner??(main&&main===n-1?120:60)),'Pitch rises to the stressed syllable');
      // Basque stays high up to the last syllable. Tok Pisin comes down one syllable after the stress.
      if(T.mid!=null&&main<n-2)put('T3','M',T.mid,at(main+1),Math.max(0,at(main+1).done-40),'Pitch comes down after the stressed syllable');
      put('T2','L',T.end,z,main===n-1?z.done+z.heard*T.late:z.done-40,'Pitch falls after the stressed syllable');
    }
    // Irish and Even: the peak is where the stressed vowel starts, and pitch falls from there (Dalton & Ní Chasaide 2005).
    function early(T){
      const n=syllables.length,at=k=>nodes.find(x=>x.role==='vowel'&&x.syllable===k),main=Math.max(0,syllables.findIndex(y=>y.stress===1)),v=at(main),z=at(n-1);let i=0;
      const put=(name,target,v,ms,rule,ready)=>{const t=add('T'+(++i),name,'tone',v.at+ms*DEG,[],0);t.syllable=v.syllable;t.target=target;if(ready!=null)t.ready=ready;couple(v,t,Math.min(359,Math.max(0,ms)*DEG),STRONG,rule)};
      main?put('H',T.top,at(main-1),at(main-1).done+at(main-1).heard*.5,'Pitch is highest where the stressed vowel starts',T.start):put('H',T.top,v,0,'Pitch is highest where the stressed vowel starts',T.ready);
      if(main<n-1)put('L',T.low,v,v.done+v.heard*(main?.4:.1),'Pitch falls after the peak');
      put('L',T.end,z,main===n-1?z.done+z.heard*.1:z.done,'Pitch is lowest at the end');
    }
    // Guaraní: pitch is high, dips just before the stressed syllable, is high in it, and ends low.
    function dip(){
      const n=syllables.length,at=k=>nodes.find(x=>x.role==='vowel'&&x.syllable===k),T=GUA.tones,main=Math.max(0,syllables.findIndex(y=>y.stress===1)),v=at(main);let i=0;
      const put=(name,target,v,ms,rule,ready)=>{const t=add('T'+(++i),name,'tone',v.at+ms*DEG,[],0);t.syllable=v.syllable;t.target=target;if(ready!=null)t.ready=ready;couple(v,t,Math.min(359,Math.max(0,ms)*DEG),STRONG,rule)};
      if(main>1)put('H',T.high,at(0),0,'Pitch is high from the start',T.high);
      if(main)put('L',main>1?T.low:T.sharp,at(main-1),main>1?0:at(main-1).done-40,'Pitch falls before the stressed syllable',main>1?null:T.lone);
      put('H',T.top,v,main?0:v.done,'Pitch rises in the stressed syllable',main?null:0);
      const z=at(n-1);put('L',main===n-1?T.last:T.end,z,main===n-1?z.done+z.heard*.35:0,'Pitch falls at the end');
    }
    // Haitian Creole: pitch stays level to the last syllable, which has the stress, and falls in it, as at the end of a statement.
    function settle(){
      const n=syllables.length,at=k=>nodes.find(x=>x.role==='vowel'&&x.syllable===k),T=HAT.tones;let i=0;
      const put=(name,target,v,ms,rule,ready)=>{const t=add('T'+(++i),name,'tone',v.at+ms*DEG,[],0);t.syllable=v.syllable;t.target=target;if(ready!=null)t.ready=ready;couple(v,t,Math.min(359,Math.max(0,ms)*DEG),STRONG,rule)};
      const z=at(n-1);put('M',n>1?T.hold:T.start,at(0),0,'Pitch stays level before the last syllable',T.start);
      put('L',T.last,z,n===1?z.done+z.heard*.2:Math.max(0,z.done-40),'Pitch falls in the last syllable');
    }
    // Tamil: pitch rises slowly to the second-to-last syllable and falls in the last.
    function climb(){
      const n=syllables.length,at=k=>nodes.find(x=>x.role==='vowel'&&x.syllable===k),T=TAM.tones;let i=0;
      const put=(name,target,v,ms,rule,ready)=>{const t=add('T'+(++i),name,'tone',v.at+ms*DEG,[],0);t.syllable=v.syllable;t.target=target;if(ready!=null)t.ready=ready;couple(v,t,Math.min(359,Math.max(0,ms)*DEG),STRONG,rule)};
      const z=at(n-1);
      if(n===1)put('H',T.one,z,0,'Pitch starts high in a word of one syllable',T.one);
      else for(let k=0;k<n-1;k++)put('H',T.start+(T.high-T.start)*(k+1)/(n-1),at(k),Math.max(0,at(k).done-25),'Pitch rises to the second-to-last syllable',k?null:T.start);
      put('L',T.last,z,n===1?z.done+z.heard*.3:z.done-60,'Pitch falls in the last syllable');
    }
    // Mongolian: pitch rises over the first two beats, so it is high in a first vowel that is long, and low in a short one. It falls in the last vowel.
    function rise(){
      const n=syllables.length,at=k=>nodes.find(x=>x.role==='vowel'&&x.syllable===k),T=MON.tones,long=syllables[0].long||syllables[0].nucleus[1];let i=0;
      const put=(name,target,v,ms,rule,ready)=>{const t=add('T'+(++i),name,'tone',v.at+ms*DEG,[],0);t.syllable=v.syllable;t.target=target;if(ready!=null)t.ready=ready;couple(v,t,Math.min(359,ms*DEG),STRONG,rule)};
      const a=at(0),z=at(n-1);
      if(long)put('H',T.long[1],a,Math.max(0,a.done-60),'Pitch rises in a long first vowel',T.long[0]);else put('L',T.short[1],a,Math.max(0,a.done-60),'Pitch is low in a short first vowel',T.short[0]);
      if(n>1){const b=at(1);if(!long||n>2)put('H',long?3:T.last[0]+1,b,Math.max(0,b.done-90),'Pitch is high in the second syllable')}
      put('L',T.last[1],z,n>1?Math.max(0,z.done):a.done+a.heard*(long?.55:.3),'Pitch falls in the last vowel');
    }
    // Greenlandic: high, low and high on the last three beats, where a long vowel has two. Shorter words keep the end of it.
    function lastBeats(){
      const all=syllables.flatMap((y,k)=>{const v=nodes.find(x=>x.role==='vowel'&&x.syllable===k),n=y.long||y.nucleus[1]?2:1;return Array.from({length:n},(_,i)=>({v,at:v.done+v.heard*i/n}))}).slice(-3),from=3-all.length;
      all.forEach(({v,at},i)=>{const j=i+from,lag=Math.max(i?20:-v.at/DEG,at-KAL.sooner[j]),t=add('T'+(i+1),'HLH'[j],'tone',v.at+lag*DEG,[],0);t.syllable=v.syllable;t.target=KAL.tones[j];if(!i)t.ready=0;
        couple(v,t,lag*DEG,STRONG,['Pitch rises on the third beat from the end','Pitch falls on the beat before the last','Pitch rises on the last beat'][j])});
    }
    // The pitch targets of a phrase. Each is timed with the vowel of its syllable, `lag` ms after it, and holds until the next one.
    function tune(){
      phrase.tones.forEach(({syllable,target,name,lag=0},i)=>{
        const v=nodes.find(x=>x.role==='vowel'&&x.syllable===syllable),t=add('T'+(i+1),name,'tone',v.at+lag*DEG,[],0);
        t.syllable=syllable;t.target=target;if(!i)t.ready=phrase.ready??target;
        couple(v,t,lag*DEG,STRONG,'Pitch target of the phrase');
      });
    }
    // One rise and fall, on the main stress. French has no word stress, so its fall comes with the last syllable.
    function melody(){
      if(lang==='fi'||lang==='et')return beat();
      const {high,low,peak,most,last=most,ready}=MELODY[lang],n=syllables.length,levels=syllables.map(y=>y.stress);
      const main=lang==='fr'||lang==='hi'?n-1:lang==='xh'?Math.max(0,n-2):n===1?0:levels.includes(1)?levels.indexOf(1):levels.findIndex(Boolean);
      if(main<0)return; // A Greek word without an accent mark stays flat.
      // A secondary stress before the main one is as high (Eriksson & Heldner 2015). In French the rise comes on the syllable before the last.
      const first=lang==='fr'||lang==='hi'?Math.max(0,main-1):lang==='xh'?main:n===1?0:levels.findIndex(Boolean),vowel=k=>nodes.find(x=>x.role==='vowel'&&x.syllable===k);
      const begin=k=>Math.min(...nodes.filter(x=>x.syllable===k&&(x.role==='onset'||x.role==='vowel')).map(x=>x.at));
      const put=(id,name,target,v,at,rule)=>{const t=add(id,name,'tone',at,[],0);t.syllable=v.syllable;t.target=target;couple(v,t,at-v.at,STRONG,rule);return t};
      // A long group of consonants comes before the vowel, so there the time runs from the vowel.
      const a=vowel(first),b=vowel(main),from=lang==='ka'||(lang==='pl'||lang==='ru')&&syllables[main].onset.length>3?b.at:begin(main),long=(main<n-1?begin(main+1):b.at+(b.slide??0)*DEG+(LAST[lang]??FINAL)*DEG)-from;
      const up=put('T1','H',high,a,first?begin(first)-RISE*DEG:a.at,lang==='fr'?'Pitch rises before the last syllable':'Pitch rises for the stress');
      if(!first||lang==='hi'||lang==='tl')up.ready=ready; // A Hindi word starts low, wherever its rise comes, and a Tagalog one high.
      // With stress on the last syllable, pitch in Turkish stays level to the end (Pycha 2006, Figure 10b).
      if(lang==='tr'&&main===n-1)return;
      // Hindi: pitch is high as the last vowel starts to sound, and falls through it (ours, after Genzel & Kügler 2010).
      if(lang==='hi'){put('T2','L',low,b,b.at+Math.min(359,Math.max(20,b.done+(n===1?.25:-.1)*b.heard)*DEG),'Pitch falls in the last vowel');return}
      // Mapudungun: pitch falls through a stressed last syllable that ends in a consonant, and stays high in one that ends in a vowel (one man, Molineaux 2017, Figure 1).
      if(lang==='arn'&&main===n-1){if(n===1||syllables[main].coda.length)put('T2','L',low,b,b.at+Math.min(359,(b.done+(n>1?MELODY.arn.turn:.3)*b.heard)*DEG),'Pitch falls in the last vowel');return}
      // Nungon: in a last stressed vowel the fall starts once the vowel sounds.
      if(lang==='yuw'&&main===n-1){put('T2','L',low,b,b.at+Math.min(359,(b.done+.3*b.heard-40)*DEG),'Pitch falls in the last vowel');return}
      put('T2','L',low,b,Math.max(up.at+20*DEG,from+Math.min(peak*long,(main<n-1?most:last)*DEG)),lang==='fr'?'Pitch falls over the last syllable':'Pitch falls from its peak in the stressed syllable');
    }
    // Finnish: pitch rises over the first beat of the word and falls over the second, whatever syllables they fall in (Suomi et al. 2001).
    function beat(){
      // Estonian: the peak is at the end of the stressed vowel in short and long words, and in its first third in overlong ones (Mihkla & Kalvik 2011).
      const own=lang==='et',main=own?Math.max(0,syllables.findIndex(y=>y.stress===1)):0,first=syllables[main],v=nodes.find(x=>x.role==='vowel'&&x.syllable===main);
      const big=first.long||first.nucleus[1],lag=(v.done+(own&&first.over?PEAK:v.heard*(own?.85:big?.5:1)))*DEG;
      const put=(id,name,target,at,rule)=>{const t=add(id,name,'tone',at,[],0);t.syllable=main;t.target=target;couple(v,t,at-v.at,STRONG,rule);return t};
      put('T1','H',MELODY[lang].high,v.at,own?'Pitch rises in the stressed syllable':'Pitch rises over the first beat').ready=MELODY[lang].ready;
      // In an overlong vowel pitch is back where it began by the end, and falls further after it (the contour of Meister & Meister 2012).
      const two=own&&first.over===1;
      put('T2','L',two?MIDWAY:MELODY[lang].low,v.at+lag,!own?'Pitch falls over the second beat':first.over?'Pitch falls early in an overlong syllable':'Pitch falls after the stressed vowel');
      if(two)put('T3','L',MELODY[lang].low,v.at+(v.done+v.heard*.85)*DEG,'Pitch falls further after the stressed vowel');
    }
    // Japanese. Vowels follow each other by whole beats. ん, っ and a long vowel each fill a beat of their own.
    function beats(){
      const one=BEAT*DEG,many=n=>n===1?'one beat':n===2?'two beats':n+' beats',V1=[];let m=0,gone=0,held='';
      syllables.forEach((y,k)=>{
        const at=m*one,v=add('V'+(k+1),y.nucleus[0],'vowel',at,[],0);v.syllable=k;v.long2=!!y.long;V1.push(v);
        if(k)couple(V1[k-1],v,gone*one,STRONG,'Starts '+many(gone)+' after the vowel before');
        if(y.onset.length>2||y.nucleus.length>1)throw RangeError('No Japanese timing for this syllable. Write one vowel for each beat');
        const [first,glide]=y.onset;
        if(held&&!(first===held||first?.startsWith(held+'͡')))throw RangeError('In Japanese only a nasal or a long consonant can close a syllable');
        if(first){
          const c=make(first,'onset',at-(held?one:0),{pace:pace(first),wait:held?BEAT:0});c.syllable=k;
          couple(v,c,held?-one:0,STRONG,held?'A long consonant starts one beat before its vowel':'Starts with its vowel');
          if(glide){const g=make(glide,'onset',at+JOIN*DEG,{pace:pace(glide)});g.syllable=k;couple(v,g,JOIN*DEG,STRONG,'Overlaps the consonant before it (our value)')}
        }
        lastSound='';held='';gone=1+(+!!y.long);
        for(const s of y.coda){
          const place=(m+gone)*one,last=k===syllables.length-1;
          if(isNasal(s)||s==='ɰ̃'){
            const c=s==='ɰ̃'?add('C'+(++consonant),s,'coda',place,[single('nose'+consonant,'NAS',10,0,BEAT)],BEAT):make(s,'coda',place,{length:last?BEAT+140:BEAT+15,nose:last?100:20});
            c.tail=last&&s!=='ɰ̃'?80:0; // A last nasal stays shut until the voice has stopped.
            c.syllable=k;couple(v,c,gone*one,STRONG,'Fills '+(gone>1?'the beat after the long vowel':'the beat after its vowel'));
          }else held=s;
          lastSound='';gone++;
        }
        m+=gone;
      });
      if(held)throw RangeError('In Japanese only a nasal or a long consonant can close a syllable');
      if(phrase)return; // A phrase sets its own pitch.
      // Pitch rises with the second beat, or with the first if it falls right after it or if the first syllable fills two beats.
      const fall=syllables.findIndex(y=>y.drop),early=fall===0||syllables[0].long||syllables[0].coda.length||!V1[1],from=V1[early?0:1];
      const late=LATE*DEG,up=add('T1','H','tone',from.at+late,[],0);up.syllable=from.syllable;couple(from,up,late,STRONG,early?'Pitch rises with the first beat':'Pitch rises with the second beat');
      up.target=fall<0?FLAT:HIGH;
      // A fall after the last beat has nothing to fall on, so it is not heard in a word alone.
      const end=V1[fall],more=fall>=0&&(fall<syllables.length-1||end.long2||syllables[fall].coda.length);
      if(more){const down=add('T2','L','tone',end.at+one+late,[],0);down.syllable=end.syllable;down.target=LOW;couple(end,down,one+late,STRONG,'Pitch falls after the marked beat')}
    }
    // Chinese and Korean. Every syllable is a consonant, a glide, a vowel, and a nasal, l or a held stop, each of them optional.
    // A Chinese tone is timed like a second consonant: tone and consonant both start with the vowel but push each other apart,
    // so the vowel starts halfway between them (Gao 2008, in Yi 2014).
    function blocks(){
      const zh=lang==='zh',apart=Math.acos(STRONG/(2*APART))*180/Math.PI;let V0=null,span=0,held='';
      syllables.forEach((y,k)=>{
        const end=k===syllables.length-1,[first,glide]=/^[jwɥ]$/.test(y.onset[0]??'')?[undefined,y.onset[0]]:y.onset,lead=first??glide,tone=zh&&y.tone;
        const push=lead&&tone?apart:0,at=V0?V0.at+span+push:0,v=add('V'+(k+1),y.nucleus[0],'vowel',at,[],0);v.syllable=k;v.shift=push;
        if(V0)couple(V0,v,at-V0.at,STRONG,'Follows the vowel before by the length of its syllable');
        let c=null,done=lead?0:k?30:110; // Without a consonant the first vowel forms before the voice starts.
        // `done` is when the beginning of the syllable is over, in ms from the vowel's start.
        if(first){
          const bare=first.replace(/[ʰ\u0348]/,''),noisy=/͡/.test(bare),stop=/^[ptk]$/.test(bare)||noisy,puff=!stop?undefined:first.endsWith('ʰ')?zh?PUFF.zh:PUFF.ko:zh||first.endsWith(TENSE)||voicelessBefore(k)?15:PUFF.lax;
          // Tense consonants are held longer inside a word (ours).
          const wait=first.endsWith(TENSE)&&k?held?25:55:0;
          c=make(first,'onset',at-push,{puff,wait,pace:noisy?.85:zh||!/^[bdɡ]$|^d͡ʑ$/.test(first)?1:.8});
          c.syllable=k;couple(v,c,0,STRONG,'Starts with its vowel');
          done=-push/DEG+c.long+(puff>30?(puff-15)*.6:0);
        }
        if(glide){
          const lag=first?Math.max(30,c.long-55):0,g=make(glide,'onset',first?c.at+lag*DEG:at-push,{length:first?105:115});g.syllable=k;
          if(first)couple(c,g,lag*DEG,STRONG,'Overlaps the consonant before it (our value)');else{couple(v,g,0,STRONG,'Starts with its vowel');c=g}
          done=Math.max(done,(g.at-at)/DEG+g.long-20);
        }
        if(zh){
          const t=add('T'+(k+1),y.tone?y.tone.join(''):'0','tone',at+push,[],0);t.syllable=k;t.levels=y.tone??[];
          couple(v,t,0,STRONG,'Tone starts with its vowel');
          if(push)couple(c,t,180,APART,'Tone and consonant push each other apart, so the vowel starts halfway between');
        }
        const [tail]=y.coda,second=y.nucleus[1],weak=zh&&!y.tone?RHYME.weak:1;
        if(y.coda.length>1||tail&&!(zh?/^[nŋ]$/:/^([nmŋl]|[ptk]\u031a)$/).test(tail))throw RangeError(zh?'A Chinese syllable can end only in n or ŋ':'A Korean syllable can end only in m n ŋ l, or p̚ t̚ k̚');
        const body=zh?end?RHYME.zh[y.tone?.join('')]??RHYME.zh[5]:RHYME.mid*(y.tone?1:1/RHYME.weak*.75):end?RHYME.ko:RHYME.mid,rest=body*weak*(end&&k===0&&!zh?1.1:1)+(tail&&!end?CLOSED:0)+(second?25:0);
        if(second){const slide=(done+rest*.47)*DEG,g=add('G'+(k+1),second,'glide',at+slide,[],0);g.syllable=k;couple(v,g,Math.min(slide,359),STRONG,'Late in its vowel (our value)')}
        held='';
        if(tail){
          const stop=tail.endsWith(HELD),length=end?stop?110+FADE:Math.max(110,rest*.5)+(stop?0:80):stop?125:115;
          const from=done+(end?stop?rest*.7:rest-(length-80):rest-length+15),d=make(tail,'coda',at+from*DEG,{length,nose:end?100:20});
          d.syllable=k;d.tail=end?stop?FADE+90:80:0;couple(v,d,Math.min(from*DEG,359),STRONG,'Late in its syllable (our value)');if(stop)held=tail;
        }
        lastSound=''; // Contact always starts anew.
        V0=v;span=(done+rest-(held?40:tail?OVERLAP:0))*DEG; // A held stop opens only after the next closure has formed.
        v.until=done+rest;v.begun=done;
        if(!end&&span+apart>359)span=359-apart;
      });
      if(!zh&&!phrase){
        // One phrase tone where the word begins, a peak on the second syllable, and a fall over the last.
        const y=syllables[0],high=/[ʰ\u0348]|^[sɕhç]/.test(y.onset[0]??''),vs=nodes.filter(n=>n.role==='vowel'),on=vs[0],n=vs.length;
        const t=add('T1',high?'H':'L','tone',on.at,[],0);t.syllable=0;t.target=high?SEOUL.high:SEOUL.low;t.ready=t.target;couple(on,t,0,STRONG,high?'Pitch starts high after this consonant':'Pitch starts low');
        const put=(id,name,target,v,lag,why)=>{const x=add(id,name,'tone',v.at+lag*DEG,[],0);x.syllable=v.syllable;x.target=target;couple(v,x,lag*DEG,STRONG,why)};
        if(n>1)put('T2','H',SEOUL.top,vs[1],-20,'Pitch rises on the second syllable');
        put('T3','L',SEOUL.end,vs[n-1],vs[n-1].begun+(n===1?80:n===2?40:-10),'Pitch falls over the last syllable');
      }
    }
    // Thai. A syllable is one or two consonants, a vowel, and a nasal, a glide or a held stop. All its parts are timed from the vowel, and nothing
    // competes: the consonant does not move away from the tone as in Chinese (Burroni & Tilsen 2025).
    function siam(){
      const hanoi=lang==='vi',puff=hanoi?VIET.puff:SIAM.puff,voiced=hanoi?VIET.voiced:SIAM.voiced;
      let V0=null,span=0,held='';
      syllables.forEach((y,k)=>{
        const end=k===syllables.length-1,[first,second]=y.onset,[tail]=y.coda,size=(hanoi?!/^[aə]$/.test(y.nucleus[0])&&!/[\u031f͡]/.test(y.coda[0]??''):false)||y.long||y.nucleus[1]?'long':'short',key=hanoi?y.tone.map((l,i)=>l+(y.creak===i+1?'ˀ':'')).join(''):y.tone.join(''),stop=!!tail?.endsWith(HELD),glides=/^[jw]$/.test(tail??''),shrink=end?1:SIAM.inside;
        const v=add('V'+(k+1),y.nucleus[0],'vowel',V0?V0.at+span:0,[],0);v.syllable=k;
        if(V0)couple(V0,v,v.at-V0.at,STRONG,'Follows the vowel before by the length of its syllable');
        const after=(n,ms,why)=>couple(v,n,Math.min(359,ms*DEG),STRONG,why);
        let done=k?30:110; // When the start of the syllable is over, in ms from the vowel's start.
        if(first){
          const noisy=/͡/.test(first),breathy=first.endsWith('ʰ'),mute=/^[ptk]ʰ?$/.test(first)||noisy;
          const c=make(first,'onset',v.at-SIAM.lead*DEG,{puff:mute?puff[first]??15:undefined,pace:noisy?.85:1,wait:!k?voiced[first]??0:0});c.syllable=k;
          couple(v,c,-SIAM.lead*DEG,STRONG,'Starts just before its vowel');
          const gone=breathy?35:hanoi&&/^[hx]$/.test(first)?40:/^[sf]$/.test(first)?30:mute?18:0; // Voice returns late after breath or hiss, and the vowel counts from about there (ours).
          done=c.long-SIAM.lead+gone;
          if(second){
            const lag=second==='ɾ'?c.long-20:Math.max(30,c.long-45),d=make(second,'onset',c.at+lag*DEG,second==='w'?{length:105}:{});d.syllable=k;
            couple(c,d,lag*DEG,STRONG,'Overlaps the consonant before it (our value)');done=(d.at-v.at)/DEG+d.long+gone*.5;
          }
        }
        const whole=SIAM.vowel[size]+SIAM.coda[size],part=!tail||glides?1:stop?size==='long'?1:VIET.curt:SIAM.vowel[size]/whole,heard=hanoi?VIET.rhyme[key]*shrink-(end&&!stop?VIET.spill:0):0;
        const vowel=hanoi?heard*part:(stop?SIAM.stopped:SIAM.vowel)[size]*shrink,coda=hanoi?heard*(1-part):SIAM.coda[size]*shrink,rest=vowel+(hanoi&&glides?0:!tail?size==='long'?coda:0:stop?end?0:110:tail==='ʔ'?60:coda);
        if(y.nucleus[1]){const at=done+vowel*.4,g=add('G'+(k+1),y.nucleus[1],'glide',v.at+at*DEG,[],0);g.syllable=k;if(hanoi)g.like=VIET.after[y.nucleus[0]];after(g,at,'Late in its vowel (our value)')}
        if(glides){const at=done+vowel-40,g=add('E'+(k+1),tail==='j'?'i':'u','glide',v.at+at*DEG,[],0);g.syllable=k;after(g,at,'Ends its syllable')}
        else if(tail){
          // A last consonant sets off a little before the vowel should end, by the time it takes to close.
          const from=done+vowel-({m:54,n:42,ŋ:36}[tail]??38),d=make(tail,'coda',v.at+from*DEG,{length:stop?end?110+FADE:125:tail==='ʔ'?end?60+FADE:75:end?coda+60:Math.max(115,coda+30),nose:end?100:20});
          d.syllable=k;d.tail=end?stop?FADE+90:tail==='ʔ'?FADE:80:0;after(d,from,size==='long'?'Closes a long vowel':'Closes a short vowel');
        }
        const t=add('T'+(k+1),key,'tone',v.at+SIAM.late*DEG,[],0),[ready,...goals]=(hanoi?HANOI:SIAMESE)[key];t.syllable=k;t.levels=y.tone;
        after(t,SIAM.late,'Tone starts just after its vowel');
        t.own=[ready,...goals.map(([to,share])=>[to,Math.max(30,done-SIAM.late+share*rest)/(done+rest)])];
        const rough=hanoi&&VIET.creak[key];
        if(rough){
          // The voice turns creaky in the middle of the broken tone, and at the end of the low glottalized one, where the folds then shut.
          const last=key==='32ˀ',from=done+rough[0]*rest,long=last?rest-rough[0]*rest+(end?FADE:0):rough[1],z=add('K'+(k+1),'creak','creak',v.at+from*DEG,[{...single('creak'+(k+1),'CREAK',1,0,long),omega:L.CREAK.omega}],long);
          z.syllable=k;after(z,from,last?'The voice turns creaky at the end of this tone':'The voice turns creaky in the middle of this tone');
          if(last&&end){const at=done+rest,c=make('ʔ','coda',v.at+at*DEG,{length:60+FADE,glottis:-1.2});c.syllable=k;c.tail=FADE;after(c,at,'The folds shut at the end of this tone')}
        }
        held=stop?tail:'';lastSound='';
        V0=v;v.done=done;v.heard=rest;v.until=done+rest-(/^[mnŋ]$/.test(tail??'')?29:0);v.begun=done; // The voice outlasts `until` by about as much.
        span=Math.min(359,(done+rest+SIAM.lead-(held?40:tail&&!glides?OVERLAP:0))*DEG); // A held stop opens only after the next closure has formed.
      });
    }
    // Tashlhiyt. The center of a syllable is a vowel or any consonant. Either is timed from the one consonant before it, and every other consonant
    // follows the sound before it, so adding consonants in front does not move the last one (Hermes et al. 2011). Between consonants the tongue rests
    // where [ə] is (ours). It sounds only where the folds vibrate and the mouth opens.
    function berber(){
      // Two of the same in a row are one long consonant.
      const items=[];syllables.forEach((y,k)=>{for(const [part,list] of [['onset',y.onset],['nucleus',y.nucleus],['coda',y.coda]])for(const whole of list){
        const s=whole.replace(/[\u0329ː]/g,''),old=items.at(-1);
        if(old&&old.s===s&&!/^[aiu]/.test(s)){old.twin=true;old.parts.push([k,part]);continue}
        items.push({s,twin:whole.endsWith('ː'),k,part,parts:[[k,part]],vowel:/^[aiu]/.test(s)});
      }});
      const place=s=>/^[pbmf]/.test(s)?'lips':/^[tdsznlrɾʃʒ]/.test(s)?'tip':/^[kɡ]/.test(s)?'back':/^[qχʁ]/.test(s)?'uvula':s,shuts=s=>/^[pbtdkɡqmn]/.test(s),tap=s=>s?.[0]==='ɾ';
      const kind=s=>/^[mn]/.test(s)?'nose':s[0]==='l'?'side':tap(s)?'tap':s[0]==='r'?'trill':/^[jw]/.test(s)?'glide':s==='ɦ'?'glottal':shuts(s)?'stop':'hiss';
      const gap=(a,b)=>tap(a)||tap(b)?SHI.gap.tap:!shuts(a)?SHI.gap.joined:place(a)!==place(b)?SHI.gap.apart:shuts(b)?SHI.gap.shut:SHI.gap.joined,puffOf=s=>SHI.puff[s]??(voiceless(s)?40:0); // After a hiss the voice returns late.
      const deep=syllables.some(y=>[...y.onset,...y.nucleus,...y.coda].some(s=>s.includes('ˤ')));
      let at=0,from=null; // When the next sound starts (ms), and the sound it is timed from.
      items.forEach((x,i)=>{
        const next=items[i+1],before=items[i-1],end=!next;
        if(x.vowel){
          const v=nodes.find(n=>n.id==='V'+(x.k+1))??Object.assign(add('V'+(x.k+1),x.s,'vowel',at*DEG,[],0),{syllable:x.k,deep}),c=before?.parts.some(([k])=>k===x.k)?before:null,done=c?c.node.long+puffOf(c.s):110;
          v.done=done;v.heard=SHI.vowel[end?2:next.twin?1:0]+(next&&/^[tkqpfsʃχħ]/.test(next.s)?20:tap(next?.s)?15:0);v.hold=done+v.heard*LASTING;x.at=c?c.at:at;x.node=v;
          at=x.at+Math.max(20,done+v.heard-EARLY);from=v;return;
        }
        const long=SHI[kind(x.s)][+x.twin]+(/^[kɡq]/.test(x.s)?14:/^[pbm]/.test(x.s)?25:0)+(end&&!voiceless(x.s)?50:0)+(!before&&x.part==='nucleus'&&/^[mnlr]/.test(x.s)?60:0); // The voice takes a moment to start.
        const c=x.node=make(x.s,x.part,at*DEG,{length:long,mute:voiceless(x.s),nose:60,final:end});c.syllable=x.k;c.twin=x.twin;if(end&&!voiceless(x.s))c.tail=50;x.at=at;
        for(const [k,part] of x.parts)if(!nodes.some(n=>n.id==='V'+(k+1))){
          const v=add('V'+(k+1),syllables[k].nucleus[0],'vowel',at*DEG,[],0);v.syllable=k;v.like=/^[aiu]/.test(v.sound)?undefined:'ə';v.deep=deep;v.done=0;v.heard=0;v.hold=0;
          if(part!=='onset')couple(c,v,0,STRONG,'The tongue rests between the consonants (our value)');else x.lead=v;
        }
        const ms=from?at-from.at/DEG:0;
        if(from)couple(from,c,ms*DEG,STRONG,x.part==='nucleus'&&before.k===x.k?'The center of its syllable follows the consonant before it':from.role==='vowel'?'Follows its vowel':'Follows the consonant before it (our value)');
        if(x.lead)couple(c,x.lead,0,STRONG,'Starts with its consonant');
        from=c;if(next)at+=next.vowel?0:long+gap(x.s,next.s);lastSound='';
      });
      // The folds part once for a whole run of voiceless consonants (after Ridouane 2008).
      for(let i=0;i<items.length;i++){
        if(items[i].vowel||!voiceless(items[i].s))continue;let j=i;while(items[j+1]&&!items[j+1].vowel&&voiceless(items[j+1].s))j++;
        const a=items[i],b=items[j],next=items[j+1],stop=kind(b.s)==='stop',puff=next?.vowel?puffOf(b.s):15,wide=i<j||kind(a.s)==='hiss'||puff>30||!next;
        const on=wide&&kind(a.s)==='stop'?Math.min(a.node.long-60,40):0,off=b.at-a.at+b.node.long+(!next?FADE:stop?puff-40:0),n=a.node.id.slice(1);
        a.node.gestures.push(single('air'+n+'_'+L.sounds.indexOf(a.s),'GLW',wide?8:3.7,on,off));i=j;
      }
      // Pitch peaks on the last vowel, or in a word without one on the last nasal, l or r at the center of a syllable, and falls after it. Without any of these,
      // it peaks on the last voiced center or consonant, and a word without voice has no pitch (Grice et al. 2011; Röttger et al. 2012; the choice among their patterns is ours).
      const center=x=>x.parts.some(([,p])=>p==='nucleus'),top=items.findLast(x=>x.vowel)??items.findLast(x=>center(x)&&/^[mnlr]/.test(x.s))??items.findLast(x=>center(x)&&!voiceless(x.s))??items.findLast(x=>!voiceless(x.s));
      if(!top)return;
      const v=top.node,start=nodes[0],begun=top.vowel?v.done:0,lasts=top.vowel?v.heard:v.long,put=(id,name,target,node,lag,rule)=>{const t=add(id,name,'tone',node.at+lag*DEG,[],0);t.syllable=top.k;t.target=target;couple(node,t,lag*DEG,STRONG,rule);return t};
      const up=Math.max(-300,Math.min(begun-60,Math.max(begun-120,-top.at)));
      put('T1','H',SHI.high,v,up,'Pitch rises to the last open center of a syllable').ready=0;put('T2','L',SHI.low,v,Math.max(up+60,begun+lasts*(top.vowel?.5:.1)),'Pitch falls to the end');
    }
    // A plain Korean stop after a held one has no breath of its own.
    function voicelessBefore(k){return k>0&&!!syllables[k-1].coda[0]?.endsWith(HELD)}
    const wrap=x=>x-360*Math.round(x/360);
    const data=(list,duration)=>({schema:P.SCHEMA,model:P.MODEL,title,lead_ms:LEAD,duration_ms:duration,...(tempo?.length&&{tempo}),articulators:[...articulators,...(sung()?[{...L.PITCH.articulator}]:[]),...(raised()?[{...L.LARYNX.articulator}]:[]),...(creaks()?[{...L.CREAK.articulator}]:[]),...slits(list).map(id=>({id,cost:1,omega:50}))],
      tasks:[...tasks,...(sung()?[structuredClone(L.PITCH.task)]:[]),...(raised()?[structuredClone(L.LARYNX.task)]:[]),...(creaks()?[structuredClone(L.CREAK.task)]:[]),...slits(list).map(id=>({id,map:{[id]:1}}))].filter(t=>t.id!=='NAS'||nodes.some(n=>n.gestures.some(g=>g.task==='NAS'))),
      oscillators:nodes.map(n=>({id:n.id,hz:HZ,start_lag_deg:Math.round(1e4*wrap(n.at))/1e4,
        // A ramp may be half of a gesture but no longer, so it stays a hair under that against rounding.
        gestures:n.gestures.map(({on,off,...g})=>({...g,...(g.ramp>(off-on)/2-1e-6&&{ramp:(off-on)/2-1e-6}),on_deg:on*DEG,off_deg:off*DEG}))})),
      couplings:edges.map(({rule,...e})=>({...e,lag_deg:Math.round(1e6*e.lag_deg)/1e6}))});
    const raised=()=>nodes.some(n=>n.gestures.some(g=>g.task==='LARYNX'));
    const creaks=()=>nodes.some(n=>n.gestures.some(g=>g.task==='CREAK'));
    const sung=()=>nodes.some(n=>n.role==='tone'&&n.gestures.length);
    const slits=list=>[...new Set(list.flatMap(n=>n.gestures.map(g=>g.task)))].filter(t=>/^S\d_/.test(t));
    // Settle once to learn when each vowel starts. A vowel lasts until the next one takes over.
    const settled=P.settle(data(nodes,1000)),ms=i=>settled.lag_deg[i]/DEG,when=new Map(nodes.map((n,i)=>[n,ms(i)]));
    const poses=nodes.filter(n=>n.role==='vowel'||n.role==='glide').sort((a,b)=>when.get(a)-when.get(b));
    const held=nodes.filter(n=>/^(onset|nucleus|coda)$/.test(n.role)),final=poses.at(-1);
    // The last vowel lasts at least 170 ms after the consonants before it, as in *μάτια* (ours).
    const blocky=/^(zh|ko|th|vi)$/.test(lang);
    const extra=final.long2&&lang==='ja'?BEAT:0; // A long last vowel fills one more beat.
    const last=nodes.find(n=>n.id==='V'+(final.syllable+1));
    const lastEnd=Math.max(...(timed?[when.get(last)+(syllables.at(-1).coda.length?last.done+60:last.hold)]:blocky?[when.get(final.role==='glide'?nodes.find(n=>n.id==='V'+(final.syllable+1)):final)+nodes.find(n=>n.id==='V'+(final.syllable+1)).until]:[when.get(final)+extra+(LAST[lang]??FINAL),...held.filter(n=>n.role==='onset'&&n.syllable===final.syllable).map(n=>when.get(n)+n.long+extra+170)]),...held.map(n=>when.get(n)+n.long-(n.tail??0)+(n.role==='coda'&&voiceless(n.sound)?70:0)));
    const total=Math.ceil(lastEnd+FADE);
    poses.forEach((n,i)=>{
      const from=when.get(n),to=i+1<poses.length?when.get(poses[i+1])+20:total;
      const {posture,nasal,quiet}=vowelFor(lang==='de'&&n.role==='glide'&&n.sound==='ɪ'&&syllables[n.syllable].nucleus[0]==='ɔ'?'ʏ':n.like??n.sound,lang,n.role==='vowel'&&!!syllables[n.syllable].long,n.deep||[...syllables[n.syllable].onset,...syllables[n.syllable].coda].some(s=>s.endsWith('ˤ')),syllables.length>1?syllables[n.syllable]:{...syllables[n.syllable],alone:true}),hurry=weak(syllables[n.syllable]),short=SHORT[lang];
      const own=hurry?L.reduce(posture,V.find('ə').posture,short):posture;n.gestures=L.pose(++pose,own,0,to-from);n.long=to-from;
      // A click raises the jaw. The lips of a rounded vowel then open by as much, or the click would sound behind closed lips.
      if(n.role==='vowel'&&own.extension>0)for(const c of held)if(c.syllable===n.syllable&&c.role==='onset'&&isClick(c.sound)){
        const jaw=c.gestures.find(g=>g.task===L.taskOf('jaw'));
        c.gestures.push({...jaw,id:jaw.id.replace(/jaw$/,'lip'),task:L.taskOf('lip'),target:L.toPart('lip',L.keepLips(own))});
      }
      if(blocky&&posture.tip){
        // The raised tip of ɻ̩ and ɹ̩ is let go as the next consonant starts, or both together would close the airway (ours).
        const next=Math.min(...held.map(c=>when.get(c)-from).filter(t=>t>60)),tip=n.gestures.find(g=>g.task==='P_tip');
        if(next<tip.off)tip.off=next;
      }
      if(quiet){
        // The vocal folds stay apart until the next consonant takes over.
        const next=held.filter(c=>c.syllable!==n.syllable).map(c=>when.get(c)-from).filter(t=>t>0);
        n.gestures.push(single('voiceless'+(n.syllable+1),'GLW',8,0,Math.min(...next)+30));
      }
      if(nasal){
        // The nose opens once the consonant before is over, so that *bon* does not start like *mon*. It shuts in time for the next one.
        const own=held.filter(c=>c.syllable===n.syllable&&c.role==='onset'),m=own.at(-1),after=held.filter(c=>when.get(c)>from+60&&!own.includes(c)&&!/^[ʔh]$/.test(c.sound)).sort((a,b)=>when.get(a)-when.get(b))[0];
        const isNose=c=>!!c&&isNasal(c.sound),open=m&&!isNose(m)?Math.max(0,when.get(m)+m.long-from):0;
        const shut=isNose(after)?when.get(after)+50:after?Math.min(to,when.get(after)-SHUT*(hurry?fast:1)):to;
        n.gestures.push({...single('nose'+(n.syllable+1)+(n.role==='glide'?'g':'v'),'NAS',10,open,Math.max(open+40,shut-from))});
      }
    });
    // A stop without voice needs a shut nose after a nasal, or its pressure would leak away and its release be lost, as in *winter*. An ejective needs it even more.
    // So the nose shuts as the stop forms, as fast as in [ᵑkʼ]. Where it is let go before that already, it is left alone, but for ejectives.
    for(const n of held)if(isNasal(n.sound)&&!START.test(n.sound)){
      const open=nodes.find(o=>o.id==='N'+n.id.slice(1)),next=held.filter(c=>when.get(c)>when.get(n)).sort((a,b)=>when.get(a)-when.get(b))[0],sharp=next?.sound.endsWith('ʼ');
      if(!open||!next||START.test(next.sound)||!sharp&&(isClick(next.sound)||!/^([ptʈkcq]|[bdɡ]\u030a?\u0325|ɡ\u030a)/.test(next.sound)))continue;
      const at=when.get(next)-when.get(open),g=open.gestures[0];if(sharp?at>=g.off+50:at>=g.off)continue;
      open.gestures=[{...g,off:Math.min(g.off,at)},{...single(g.id+'_shut','NAS',-1,Math.min(g.off,at),at+next.long),omega:90}];
    }
    const root=n=>nodes.find(v=>v.id==='V'+(n.syllable+1));
    const tones=nodes.filter(n=>n.role==='tone').sort((a,b)=>when.get(a)-when.get(b));
    // Chinese and Japanese pitch in a phrase moves faster by as much as the syllables are shorter, so that they keep their shape (ours).
    tones.forEach((n,i)=>{
      const from=when.get(n),to=tones[i+1]?when.get(tones[i+1]):total;
      n.long=to-from;
      if(n.levels){
        // A tone with two targets is two gestures of one clock. Its length is what sounds, so the last one runs on.
        const heard=Math.min(to,lastEnd)-from,[,...targets]=n.own??moved(n.levels,phrase?.range?.[n.syllable]);let on=0;
        n.gestures=targets.map(([target,share],j)=>{const off=j===targets.length-1?to-from:Math.min(to-from-10,share*(n.own?root(n).done+root(n).heard:heard)),g={...single('pitch'+(i+1)+'_'+(j+1),'PITCH',target,on,off),omega:(n.levels.length?L.PITCH.omega:WEAK.omega)*(phrase?.quick??1)};on=off;return g});
      }else n.gestures=[{...single('pitch'+(i+1)+'_'+n.sound.replace(/\W/g,''),'PITCH',n.target,0,to-from),omega:L.PITCH.omega*(phrase?.quick??1)}];
      // Speakers set their pitch before they start (ours). This gesture belongs to the clock that starts first.
      if(!i&&(blocky||n.own||n.ready!=null)){
        const early=[...when].reduce((a,b)=>b[1]<a[1]?b:a)[0],ready=n.own?n.own[0]:n.levels?n.levels.length?moved(n.levels,phrase?.range?.[n.syllable])[0]:WEAK.target:n.ready;
        early.gestures=[...early.gestures,{...single('pitch0_ready','PITCH',ready,0,Math.max(60,from-when.get(early))),omega:40}];
      }
    });
    // Breath starts as the first consonant forms, or once the first vowel has formed, and stops with the last sound.
    const start=nodes.find((n,i)=>ms(i)===Math.min(...nodes.map((_,j)=>ms(j)))),firstVowel=syllables[0].onset.length===0&&!(lang==='shi'&&syllables[0].nucleus[0].endsWith('\u0329'));
    const from=firstVowel?Math.max(0,when.get(poses[0])-when.get(start)+100):Math.max(0,Math.min(...held.map(n=>when.get(n)))-when.get(start))+(L.fricatives.some(f=>f.symbol===syllables[0].onset[0])||/^[hɦ]/.test(syllables[0].onset[0])?30:60);
    // After a last fricative without voice, the mouth opened while the lungs still pushed, and a puff as loud as [s] followed: *strength* ended like *strengths*. So they stop sooner (ours).
    const SIGH=15,endmost=held.reduce((a,b)=>!a||when.get(b)+b.long>=when.get(a)+a.long?b:a,null),until=endmost?when.get(endmost)+endmost.long:0;
    const sighs=endmost?.role==='coda'&&/^([tʈ]͡)?[fθsʃʂɕçxχħɬɸ]/.test(endmost.sound)&&endmost.syllable===syllables.length-1;
    start.gestures=[...start.gestures,{...single('breath','BREATH',1,from,(sighs?Math.min(lastEnd,until-SIGH):lastEnd)-when.get(start)),ramp:10}];
    // Stress slows the clock, so an unstressed syllable passes faster. A syllable starts with its first consonant.
    const begins=syllables.map((_,k)=>k?Math.min(...nodes.filter(n=>n.syllable===k&&n.role!=='tone').map(n=>when.get(n))):0).concat(lastEnd);
    const deg=t=>Math.round(1e4*t*DEG)/1e4;
    // In a phrase, focus slows a whole syllable and a boundary slows its end, from HEAD ms on.
    tempo=phrase?syllables.flatMap((_,k)=>{
      const from=begins[k],to=begins[k+1],all=to-from,head=Math.min(HEAD,all/2),f=phrase.slow[k],b=phrase.stretch[k],rest=(all*b-head)/(all-head);
      return [[from,from+head,1],[from+head,to,rest]].map(([a,z,x])=>({from_deg:deg(a),to_deg:deg(z),rate:Math.max(.25,Math.min(4,phrase.pace/(f*x)))}));
    }):syllables.flatMap((y,k)=>quick(y)?[{from_deg:deg(begins[k]),to_deg:deg(begins[k+1]),rate:fast}]:[]);
    const real=t=>P.warp(tempo,t*DEG)/DEG,duration=Math.ceil(LEAD+real(total));
    const longest=phrase?.longest??3000;if(duration>longest)throw RangeError('This '+(phrase?'phrase':'word')+' would last '+(duration/1000).toFixed(1)+' s. The limit is '+longest/1000+' s');
    // Measured after stress and phrasing have sped the clock up.
    for(const n of nodes){const t=when.get(n);n.gestures=n.gestures.map(g=>isSlit(g)?{...g,omega:Math.max(g.omega,Math.round(g.omega*FULL/(real(t+g.off)-real(t+g.on))))}:g)}
    const out=data(nodes,duration);
    return {graph:out,starts:begins.map(t=>LEAD+real(t)),nodes:nodes.map(n=>({id:n.id,sound:lang==='da'?DAN.says[n.sound]??n.sound:n.sound,role:n.role,syllable:n.syllable,stress:timed?!!syllables[n.syllable]?.stress:!weak(syllables[n.syllable]??{stress:1}),on:LEAD+real(when.get(n)),long:real(when.get(n)+n.long)-real(when.get(n))})),
      rules:edges.map((e,i)=>({...e,settled_deg:settled.couplings[i].settled_deg}))};
  }
  return {SIAM,SIAMESE,MODEL,MELODY,TIMED,VOTS,TONES,DINE,LEVELS,toneOf,moved,RHYME,PUFF,SEOUL,HZ,QUICK,RATE,LEAD,BEAT,LATE,HIGH,FLAT,LOW,vowelFor,lasts,voiceless,graph};
})();
if(typeof module!=='undefined')module.exports=WordPlan;

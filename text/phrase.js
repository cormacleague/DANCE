'use strict';
// Model PHRASE/3. Phrases, boundaries and focus, on top of WORD/5. The words of one language can take the prosody of another.
// Sources, fits, and what we chose ourselves: docs/prosody.md
const Phrases=(()=>{
  const node=typeof module!=='undefined';
  const P=node?require('./pronounce.js'):Pronounce, W=node?require('./plan.js'):WordPlan;
  const MODEL='PHRASE/3', LONGEST=6000, MOST=15, RISE=210;
  const fail=m=>{throw new RangeError(m)};
  // Lengths are ratios to a syllable with nothing special about it. Pitch is in semitones from the speaker's middle.
  const LENGTH={
    // Ends of phrases: Jun & Fougeron (2000, Figure 10.5), three speakers, 150, 203 and 312 ms. Read by eye.
    // Focus: Dohen & Loevenbruck (2004), one man. The syllable before the focus is longer too.
    fr:{pace:1.35,accentual:1.35,intonational:2.08,focus:[1.34,1.34,1.34],before:1.2,after:1},
    // Vowels before a big boundary last twice as long (reviewed in Jun 2014), and small ones add nothing (K-ToBI).
    // Focus: Jeon & Nolan (2017), four speakers, first, inner and last syllables. After it: Jun & Lee (1998, Table 5), mean of five.
    ko:{pace:1.25,accentual:1,intonational:1.5,focus:[1.27,1.14,1.25],before:1,after:.94},
    // Stressed syllables, those with the main stress, and the ends of small and big phrases: medians read by eye from Prieto et al.
    // (2010, Figures 4 and 5), eight speakers each. Ends are ratios to a syllable elsewhere. The main stress counts as stress at an end.
    // Focus lengthens the stressed syllable only. English: a three-syllable word gets 6% longer, and later words 4% shorter (Arnhold 2021,
    // Figure 2, by eye, 28 speakers). Spanish: 204 to 216 ms (van Rijswijk & Muntendam 2014, adjectives, Cuzco).
    en:{pace:1.5,stress:1.55,nuclear:1.92,accentual:1.75,intonational:1.93,focus:1.14,after:.96},
    es:{pace:1.5,stress:1.18,nuclear:1.54,accentual:1.72,intonational:1.54,focus:1.06,after:1},
    // Greek. Stress: 242 to 164 ms, and focus adds nothing reliable (Botinis et al. 2001, Table II, four women). An accent does not lengthen
    // stress further either (Katsika & Tsai 2021). Ends: mean of 177 to 115 ms and 212 to 130, without stress (Baltazani & Nicolaidis 2022,
    // Table 3, normal rate, eight speakers). They did not tell the two sizes of phrase apart, so both get the same here.
    el:{pace:1.5,stress:1.48,nuclear:1.48,accentual:1.58,intonational:1.58,focus:1,after:1},
    // German. Stress: the same prefix with and without it, 140 to 117 ms (Samlowski et al. 2014, Table 3, 30 speakers), so `same` keeps what
    // the sounds themselves add. The accent: vowels 10% longer than without one (Roessig et al. 2022, Table 1, 27 speakers). Sentence end: 229 to
    // 140 ms (Samlowski et al.). A small phrase: that, less the 17% by which last syllables are longer at big ones (Yuen et al. 2024,
    // Table 2, mean of four ratios, news, 9 speakers). Contrast: 247 to 261 ms (Kügler & Gollrad 2015, eight speakers).
    de:{pace:1.5,stress:1.2,nuclear:1.32,accentual:1.4,intonational:1.63,focus:1.06,after:1,same:true},
    // Our means over the 14 speakers in the open data of Seo, Kim & Cho (2021). The last syllable of a big phrase against the same one
    // inside, as [one beat, more], in words without a fall and with one. Focus: first and last syllables. The inner value is ours.
    // Words after the focus: Lee & Xu (2012), Figure 5, by eye.
    ja:{pace:1.25,accentual:1,intonational:[[1.69,1.26],[1.52,1.18]],focus:[1.14,1.1,1.05],before:1,after:.97},
    // `focus` by the number of syllables in the word: one (Wang, Kuegler & Genzel 2022, 8 speakers), two and four (Chen 2003, 4). Three is ours.
    // Small boundary: 20 to 24 ms on 169 (Wang et al. 2022). Big one: the last syllable of a group of four against the others (Xu & Wang 2009).
    zh:{pace:1.25,accentual:1.13,intonational:1.3,focus:[1.4,1.18,1.14,1.1],before:1,after:1}};
  // What can shape a sentence. `even` and `beats` are strict timing, which no measured language shows. They keep the melody of the words' language.
  const PROSODY={
    en:{name:'English',stress:true,small:'intermediate phrase'},
    es:{name:'Spanish',stress:true,small:'intermediate phrase'},
    el:{name:'Greek',stress:true,small:'intermediate phrase'},
    de:{name:'German',stress:true,small:'intermediate phrase'},
    fr:{name:'French',small:'accentual phrase'},
    ko:{name:'Korean',small:'accentual phrase'},
    ja:{name:'Japanese',pitch:true,small:'accentual phrase'},
    zh:{name:'Chinese',pitch:true,small:'phonological phrase'},
    even:{name:'Every syllable equal',strict:true},
    beats:{name:'Every stress group equal',stress:true,strict:true}};
  // Why words cannot take a model. Korean, Japanese and Chinese words have no stressed syllable here. Pitch is part of a Japanese or
  // Chinese word, so those words keep their own melody, and words without such pitch cannot take it.
  const refuse=(lang,prosody)=>{
    const x=PROSODY[prosody];if(!x)return 'No such prosody';if(x.stress&&/^(ko|ja|zh)$/.test(lang))return 'This prosody needs stressed syllables, and '+PROSODY[lang].name+' words have none';
    if(x.strict||prosody===lang)return '';
    return x.pitch?'This prosody needs words with '+x.name+' pitch':PROSODY[lang].pitch?'Pitch is part of '+PROSODY[lang].name+' words, so they keep their own prosody':''};
  const allowed=(lang,prosody)=>!refuse(lang,prosody);
  const tuneOf=(lang,prosody)=>PROSODY[prosody].strict?lang:prosody;
  // `raise` is what focus adds to the peak. Korean: Jun & Lee (1998, Figure 1), mean of five speakers, by eye, 3.9 semitones. The value
  // here is smaller because a neutral peak does not quite reach its target. French: 20%, Dohen & Loevenbruck.
  // `step`: how high each later peak of a sentence stands above the low level, as a share of the one before. Korean: the same figure, median.
  // `hush`: what French peaks before the focus lose, 17.3%. The other sizes are ours.
  const PITCH={
    fr:{low:-2,first:2,high:3,step:.8,end:-5,rise:5,raise:3.2,hush:-3.3},
    ko:{low:-2,start:2,high:3.5,step:.45,end:-5,rise:5,raise:2.8,hush:0},
    // English focus: the peak is 1.5 semitones higher, and pitch then stays low (Greif & Skopeteas 2021, Figure 2, by eye, 16 speakers).
    // Spanish focus moves the peak into the stressed syllable (reviewed in Face & Prieto 2007). `after`: the low level that follows. The rest is ours.
    en:{low:-1,high:2.5,step:.85,end:-4,rise:5,raise:1.5,after:-3},
    es:{low:-1.5,high:3,step:.8,end:-4,rise:6,raise:1,after:-3},
    // Greek: which tones there are, and where, follows Arvaniti & Baltazani (2005) and Baltazani (2003). `small` and `big`: the rises at the ends of
    // phrases inside a sentence, 30 Hz apart (the same chapter, four speakers), or 2 semitones at 230 Hz. Focus peaks are higher (Arvaniti, Katsika
    // & Hu 2024, 13 speakers), but the study has no semitones. `ask`: the late peak of a question. The sizes, but for that step of 2, are ours.
    el:{low:-2,high:3,step:.8,end:-4.5,raise:1.5,after:-3.5,small:2.5,big:4.5,ask:4},
    // German: which tones there are follows GToBI (Grice & Baumann 2002). `step`: the last peak is 1.9 lower than the first in a neutral sentence,
    // and `hush`: peaks before a contrast are 2 lower (Kügler & Gollrad 2015, Table 3, eight women, 263 to 236 and 263 to 234 Hz). `raise`: a contrast
    // against a neutral last peak. That peak's height above the end, and the low level after the focus, .5 above it: Roessig et al. (2022,
    // Table 1), means of two vowels, 27 speakers. `mid` and `level`: ends inside a
    // sentence, after a focus and without one. Those, `rise` and the low before a peak are ours.
    de:{low:-1.5,high:3,step:.58,end:-3.1,rise:6,raise:1.5,hush:-2,after:-2.5,mid:1,level:2},
    // Lee & Xu (2012, Figures 1 and 3), seven speakers, by eye. `high` and `flat`: words with and without a fall, 1.6 semitones apart.
    // `step`: after a word with a fall, later ones are 3.9 lower. `fade`: each step without one. Focus undoes the step and adds `raise`, or `lift`
    // without a fall. `hush`: what later falls lose after a focused word with a fall. `reach`: a fall after the first beat leaves
    // little time to rise, so the pitch aims higher there. That, the lows and the ends are ours.
    ja:{low:-3,high:4,flat:2.5,step:.45,fade:.9,fall:-4.5,end:-6,rise:6,reach:.9,raise:1.35,lift:1.2,hush:-1.5},
    // Chinese words have their own tones (text/plan.js). Here they are only moved. [high, low] tones in semitones.
    // Focus: Lee, Wang & Liberman (2016), mean of the high tones, and tone 3, five speakers; Wang et al. (2022) have 2.8 and 2.1 for tone 1.
    // After it: Wang, Li et al. (2012, Figure 3), four speakers, by eye. `down`: a high tone after a low one, and how much of that each
    // syllable wins back. The study has 2.8 and about .2. Pitch is also slow to climb back from the low tone, so less is needed. `ask`: questions, and their last low tone (Juhasz & Bartos 2023; Yuan et al. 2002).
    zh:{focus:[2.6,-1.5],after:[-3.5,0],down:1.5,back:.2,ask:[2.7,2.7],half:6.5}};
  // The last French syllable already lasts 400 ms on its own clock, against 333 for the others.
  const LAST={fr:333/400,ko:1/1.5,en:1,es:1,el:1,de:1,ja:1,zh:1};
  // Small words that lean on the next one and have no stress. The lists are ours.
  const LEAN={ko:new Set(),ja:new Set(),zh:new Set(),fr:new Set("le la les un une des du de au aux ce cet cette ces mon ma mes ton ta tes son sa ses notre nos votre vos leur leurs je tu il elle on nous vous ils elles ne se me te en dans sur sous par pour avec sans et ou à chez a ont est sont".split(' ')),
    en:new Set("the a an of to in on at for from with by and or but as is are was were be been am has have had do does did can will would could should must my your his her its our their he she it we they i you me him us them that this who than it's he's she's i'm".split(' ')),
    de:new Set("der die das den dem des ein eine einen einem einer eines und oder aber dass wenn ich du er sie es wir ihr mich dich ihn ihm uns euch sich man mein meine meinen dein deine sein seine ihre unser unsere in im an am auf aus bei mit nach von vom vor zu zum zur für um über unter ist sind war hat haben habe wird werden will kann ja als wie".split(' ')),
    es:new Set("el la los las un una unos unas de del al a en con por para sin y e o u que se me te le lo les nos mi tu su mis tus sus es son".split(' '))};
  // Greek small words are known by their sound, so that they count in Latin letters too.
  // One syllable with a written accent is a full word, such as πού (where) next to που (that). Only ή (or) is small.
  const SMALL_EL=new Set("ο η το οι τα τον την τη του της των τους τις στο στη στον στην στου στους στις στα σε με για από και κι να θα ας δε δεν μη μην που πως ότι αν ή μου σου μας σας".split(' ').map(w=>P.greek(w)[0]));
  const leans=(w,lang)=>{if(lang!=='el')return LEAN[lang].has(w.toLowerCase().replace(/’/g,"'"));try{const x=P.greek(w)[0];return SMALL_EL.has(x)&&(/ˈ/.test(x)||x==='i'||!/[\u0301']/.test(w.normalize('NFD')))}catch{return false}};
  // English, Spanish and Chinese melodies need no small phrases. Korean, French and Japanese ones are made of them.
  const guess=(words,lang,prosody=lang)=>words.slice(1).map((_,i)=>PROSODY[tuneOf(lang,prosody)].stress||tuneOf(lang,prosody)==='zh'||leans(words[i],lang)?0:1);
  const isV=y=>y.onset.length===0;
  // Sentences to start from. The French ones and the first Korean one follow the studies above. The rest are ours.
  const EXAMPLES={
    fr:[{words:['Romain','ranima','la','jolie','maman'],sounds:['ʁɔ.mɛ̃','ʁa.ni.ma','la','ʒɔ.li','ma.mɑ̃'],breaks:[1,1,0,0],means:'Romain revived the pretty mom'},
      {words:['Marion','mangera','des','bananes'],sounds:['ma.ʁjɔ̃','mɑ̃.ʒʁa','de','ba.nan'],breaks:[1,1,0],means:'Marion will eat some bananas'},
      {words:['Les','loups','suivaient','Marilou'],sounds:['le','lu','sɥi.vɛ','ma.ʁi.lu'],breaks:[0,1,1],means:'The wolves followed Marilou'}],
    ko:[{words:['미라네가','바나나를','먹어요'],breaks:[1,1],means:'Mira’s family eats bananas'},
      {words:['민수가','내일','서울에','가요'],breaks:[1,1,1],means:'Minsu goes to Seoul tomorrow'},
      {words:['할머니가','떡볶이를','사요'],breaks:[1,1],means:'Grandmother buys tteokbokki'}],
    // The first English and Spanish sentences are a pair from Prieto et al., with 13 syllables each.
    en:[{words:['The','mother','of','Susana','is','from','Badalona'],sounds:['ðə','ˈmʌ.ðəɹ','əv','suˈzæ.nə','ɪz','fɹəm','bæ.dəˈloʊ.nə'],breaks:[0,0,0,0,0,0]},
      {words:['Layla','brought','the','bread','today'],sounds:['ˈleɪ.lə','ˈbɹɔt','ðə','ˈbɹɛd','təˈdeɪ'],breaks:[0,0,0,0]},
      {words:['Melanie','made','lemonade'],sounds:['ˈmɛ.lə.ni','ˈmeɪd','lɛ.məˈneɪd'],breaks:[0,0]}],
    es:[{words:['La','madre','de','Susana','es','de','Badalona'],breaks:[0,0,0,0,0,0],means:'Susana’s mother is from Badalona'},
      {words:['Manolo','compró','bananas'],breaks:[0,0],means:'Manolo bought bananas'},
      {words:['La','bailarina','vende','limones'],breaks:[0,0,0],means:'The dancer sells lemons'}],
    // Greek: from Baltazani & Nicolaidis (2022), where the boundary decides what μου goes with, Arvaniti & Baltazani (2005), and Baltazani (2003).
    el:[{words:['Η','Μαρίνα','μου','δωρίζει','μήλα'],breaks:[0,0,1,0],means:'My Marina offers apples'},
      {words:['Μυρίζουν','τα','λουλούδια'],breaks:[0,0],means:'The flowers smell'},
      {words:['Πάμε','σινεμά'],breaks:[0],means:'We are going to the movies'}],
    // German: the second is the neutral statement in the guide to GToBI. The others are ours.
    de:[{words:['Maria','malt','eine','Blume'],sounds:['maˈʁiː.a','ˈmaːlt','ˈaɪ.nə','ˈbluː.mə'],breaks:[0,0,0],means:'Maria is painting a flower'},
      {words:['Mein','Zahn','tut','weh'],sounds:['maɪn','ˈt͡saːn','ˈtʰuːt','ˈveː'],breaks:[0,0,0],means:'My tooth hurts'},
      {words:['Oma','kauft','Bananen','und','Limonade'],sounds:['ˈoː.ma','ˈkʰaʊft','baˈnaː.nən','ʊnt','li.moˈnaː.də'],breaks:[0,0,0,0],means:'Grandma buys bananas and lemonade'}],
    // The two sentences of Lee & Xu (2012): every word falls after its first beat, or none does.
    ja:[{words:['緒方が','来るまで','任期を','書いてる'],sounds:['oꜜ.ɡa.ta.ɡa','kɯꜜ.ɾɯ.ma.de','ɲiꜜŋ.ki.o','kaꜜ.i.te.ɾɯ'],breaks:[1,1,1],means:'Ogata is writing the term of office until they come. It was made up for a study, for its pitch'},
      {words:['岡田が','車で','人気を','欠いてる'],sounds:['o.ka.da.ɡa','kɯ.ɾɯ.ma.de','ɲiŋ.ki.o','ka.i.te.ɾɯ'],breaks:[1,1,1],means:'Okada is lacking popularity by car. It was made up for a study, for its pitch'},
      {words:['妹が','公園で','本を','読む'],sounds:['i.moː.toꜜ.ɡa','koː.eɰ̃.de','hoꜜɰ̃.o','joꜜ.mɯ'],breaks:[1,1,1],means:'My younger sister reads a book in the park'}],
    // The first two are from Wang, Li et al. (2012). In the third, low tones change next to each other.
    zh:[{words:['妈妈','摸','猫咪'],sounds:['ma˥.ma˥','mwo˥','mɑʊ̯˥.mi˥'],breaks:[0,0],means:'Mom strokes the kitty'},
      {words:['妈妈','叫','妹妹','去','买','槟榔'],sounds:['ma˥.ma','t͡ɕjɑʊ̯˥˩','meɪ˥˩.meɪ','t͡ɕʰy˥˩','maɪ˨˩˦','piŋ˥.lɑŋ˧˥'],breaks:[0,0,0,0,0],means:'Mom asks the younger sister to go and buy areca nut'},
      {words:['我','想','买','水果'],sounds:['wo˨˩˦','ɕjɑŋ˨˩˦','maɪ˨˩˦','ʂweɪ˧˥.kwo˨˩˦'],breaks:[0,0,0],means:'I want to buy fruit'}]};
  // Split what someone typed. A question mark at the end asks a question.
  const split=text=>{const t=text.normalize('NFC').trim(),question=/[?？]\s*$/.test(t);return {question,words:t.replace(/[.,;:!?…«»“”"¿¡。、，！？；：「」]/g,' ').split(/\s+/).filter(Boolean)}};
  // Chinese is written without spaces, so one run of characters is cut into the longest words of the dictionary.
  // A Japanese particle typed apart joins its word.
  const divide=(words,lang,dictionary)=>lang==='ja'?P.joinParticles(words):lang==='zh'&&words.length===1&&dictionary?P.chineseWords(words[0],dictionary):words;
  // IPA for French words, one by one. Short forms such as l’ lend their consonant to the next word.
  function frenchSounds(words,dictionary){
    return words.map(w=>{
      const whole=P.french(w,dictionary)[0];if(whole)return whole;
      const m=/^(qu|[ldjnstmc])['’](.+)$/i.exec(w),rest=m&&P.french(m[2],dictionary)[0];
      if(!rest)fail('“'+w+'” is not in the French dictionary');
      const list=P.read(rest,'fr');list[0].onset.unshift({j:'ʒ',c:'s',qu:'k'}[m[1].toLowerCase()]??m[1].toLowerCase());return P.write(list);
    });
  }
  // English from the CMU dictionary, with the weak forms of small words, and Spanish by its spelling rules.
  const WEAK={the:'ðə',a:'ə',an:'ən',of:'əv',to:'tə',and:'ən',for:'fəɹ',at:'ət',from:'fɹəm',was:'wəz',were:'wəɹ',can:'kən',as:'əz',but:'bət',that:'ðət',than:'ðən',them:'ðəm',has:'həz',have:'həv',had:'həd',are:'əɹ'};
  // Their full forms, said when the word itself is in focus.
  const FULL={the:'ði',a:'eɪ',an:'æn',of:'ʌv',to:'tu',and:'ænd',for:'fɔɹ',at:'æt',from:'fɹʌm',was:'wʌz',were:'wɜɹ',can:'kæn',as:'æz',but:'bʌt',that:'ðæt',than:'ðæn',them:'ðɛm',has:'hæz',have:'hæv',had:'hæd',are:'ɑɹ'};
  const PLAIN={die:'diː',in:'ɪn',im:'ɪm',an:'an',am:'am',es:'ɛs'};
  function sounds(words,lang,dictionary){
    if(lang==='fr')return frenchSounds(words,dictionary);
    if(lang==='es')return words.map(w=>{const x=P.spanish(w)[0];if(!x)fail('“'+w+'” cannot be read');return x});
    if(lang==='el')return words.map(w=>P.greek(w)[0]);
    if(lang==='de'){
      if(!dictionary)fail('Typed German needs its dictionary');
      return words.map(w=>{
        // The dictionary lists some forms that belong to other words or to fast speech, such as [iˈʔɛn], for i. N., and [ˈhaː.bəm].
        const all=P.german(w,dictionary),x=PLAIN[w.toLowerCase()]??all.find(x=>!/n$/i.test(w)||!/[mŋ]$/.test(x))??all[0];
        if(!x)fail('“'+w+'” is not in the German dictionary');return x});
    }
    if(lang==='ja')return words.map(w=>P.japanesePhrase(w,dictionary));
    if(lang==='zh')return words.map(w=>/^(ma|de|le|ba|ne|a|zhe)$/i.test(w)?P.chinese(w,true)[0]:P.chineseWord(w,dictionary)[0].ipa); // Particles have no tone.
    if(lang==='en'&&!dictionary)fail('Typed English needs its dictionary');
    if(lang==='en')return words.map(w=>{const low=w.toLowerCase().replace(/’/g,"'"),x=WEAK[low]??P.english(w,dictionary)[0];if(!x)fail('“'+w+'” is not in the English dictionary');return x});
  }
  // The highest voiced pitch of a word. Pitch is often still falling from the word before when a word begins, so if the first tone
  // is lower and another one follows, only what comes after that fall counts.
  function peak({owner,starts,tones},word,tune,voiced){
    const first=owner.indexOf(word),last=owner.lastIndexOf(word),own=tones.filter(t=>t.syllable>=first&&t.syllable<=last);
    let from=Math.round(starts[first]),high=-Infinity;
    if(own.length>1&&own[0].syllable===first&&own[0].target<tune[from]){let low=from;for(let t=from;t<starts[own[1].syllable+(own[1].syllable===first?1:0)];t++)if(tune[t]<tune[low])low=t;from=low}
    for(let t=from;t<starts[last+1];t++)if(voiced[t])high=Math.max(high,tune[t]);
    return high;
  }
  // A Japanese syllable fills a beat, and one more for a long vowel and for a sound that closes it.
  const beatsOf=y=>1+(+!!y.long)+y.coda.length;
  // Chinese tones next to each other, in one phrase. 不 rises before a falling tone, and so does 一, which falls before the others.
  // A low tone rises before another one. From right to left, so in a long row every second one rises (ours). It turns up at the end
  // only before a big boundary (ours).
  function joinTones(syllables,owner,words,B){
    const low=t=>t?.[0]===2,is=(t,...l)=>t?.join('')===l.join('');
    for(let k=syllables.length-1;k>=0;k--){
      const y=syllables[k],next=syllables[k+1],edge=owner[k+1]!==owner[k],gap=next?edge?B[owner[k]]:0:2;if(!edge)continue;
      const w=words[owner[k]];
      if(next&&!gap&&next.tone){
        if(w==='不'&&is(y.tone,5,1)&&is(next.tone,5,1))y.tone=[3,5];
        if(w==='一'&&is(y.tone,5))y.tone=is(next.tone,5,1)?[3,5]:[5,1];
      }
      if(low(y.tone))y.tone=!gap&&low(next.tone)?[3,5]:gap===2?[2,1,4]:[2,1];
    }
  }
  // words: spellings. sounds: IPA for each word, except in Korean. breaks: 0, 1 or 2 after each word but the last. focus: a word or null.
  function plan({lang,prosody=lang,words,sounds:given,breaks,focus=null,question=false,after='join'}){
    if(!LENGTH[lang])fail('No phrases yet for this language');
    if(!allowed(lang,prosody))fail(refuse(lang,prosody));
    const n=words.length;if(!n)fail('Type a sentence first');
    const own=tuneOf(lang,prosody),B=[...(breaks??guess(words,lang,prosody)).slice(0,n-1),2],T=LENGTH[own],Q=PITCH[own],heads=!!PROSODY[own].stress,spoken=given??sounds(words,lang);
    if(B.length!==n||B.some(b=>![0,1,2].includes(b)))fail('Invalid boundaries');
    if(focus!==null&&!(Number.isInteger(focus)&&focus>=0&&focus<n))fail('Invalid focus');
    // In French, Korean and Japanese a focused word starts a phrase of its own. In Chinese, focus and boundaries do not depend on each other.
    // In Korean the words after it can join that phrase.
    // French articles and other small words stay with it.
    let begin=focus??0;
    while(begin>0&&!B[begin-1]&&leans(words[begin-1],lang))begin--;
    if(begin&&!heads&&own!=='zh')B[begin-1]=Math.max(1,B[begin-1]);
    let reach=n; // First word after the focus that belongs to another sentence melody.
    if(focus!==null){reach=focus+1;while(reach<n&&B[reach-1]!==2)reach++;if(own==='ko'&&after==='join')for(let i=focus;i<reach-1;i++)B[i]=0}
    // Sounds. Korean rules, such as voicing between vowels, work inside an accentual phrase (Jun 1993, in K-ToBI).
    let syllables=[],owner=[];
    if(lang==='ko')for(let i=0;i<n;){
      let j=i;while(B[j]===0)j++;
      const chars=words.slice(i,j+1).map(w=>w.normalize('NFC')),list=P.read(P.korean(chars.join(''))[0],'ko');
      chars.forEach((w,k)=>{for(const _ of w)owner.push(i+k)});
      if(list.length!==chars.join('').length)fail('Use whole Hangul syllables');
      syllables.push(...list);i=j+1;
    }else words.forEach((w,i)=>{
      const small=leans(w,lang)&&i!==focus,list=P.read(lang==='en'&&i===focus&&FULL[w.toLowerCase()]||spoken[i],lang);
      if(!small&&list.length===1&&/^(e[nsl]|de)$/.test(lang))list[0].stress=1;
      if(small)for(const y of list)y.stress=0;
      // A last consonant moves to a word that starts with a vowel, unless a big boundary comes between.
      const prior=syllables.at(-1);
      if(!/^(en|de|ja|zh)$/.test(lang)&&prior&&B[i-1]!==2&&isV(list[0])&&prior.coda.length)list[0].onset=[prior.coda.pop()];
      // Spanish b, d and g soften after a vowel, inside a phrase.
      if(lang==='es'&&prior&&!B[i-1]&&!prior.coda.length&&!isV(list[0]))list[0].onset[0]={b:'β̞',d:'ð̞','ɡ':'ɣ̞'}[list[0].onset[0]]??list[0].onset[0];
      syllables.push(...list);for(const _ of list)owner.push(i);
    });
    const m=syllables.length;if(m>MOST)fail('This sentence has '+m+' syllables. The limit is '+MOST);
    if(lang==='zh')joinTones(syllables,owner,words,B);
    const first=i=>owner.indexOf(i),last=i=>owner.lastIndexOf(i);
    // Phrases as runs of syllables.
    const phrases=[];let from=0;
    for(let i=0;i<n;i++)if(B[i]){phrases.push({from,to:last(i),word:owner[from],end:B[i]});from=last(i)+1}
    // Lengths.
    const slow=Array(m).fill(1),stretch=Array(m).fill(1),of=focus===null?[-1,-1]:[first(focus),last(focus)];
    phrases.forEach(p=>{stretch[p.to]=p.end===2?own==='ja'?T.intonational[+syllables.some((y,k)=>owner[k]===owner[p.to]&&y.drop)][+(beatsOf(syllables[p.to])>1)]:T.intonational:T.accentual});
    stretch[m-1]*=LAST[lang];
    // Stressed syllables. French words take theirs on the last full syllable. `accents` are those that carry a peak: none after the focus.
    const heavy=syllables.map((y,k)=>lang==='fr'?!(leans(words[owner[k]],lang)&&owner[k]!==focus)&&k===last(owner[k])-(y.nucleus[0]==='ə'&&last(owner[k])>first(owner[k])?1:0):!!y.stress);
    if(lang==='fr')words.forEach((w,i)=>{const z=last(i);if(!(leans(w,lang)&&i!==focus)&&z>first(i)&&syllables[z].nucleus[0]==='ə')heavy[z-1]=true});
    const beaten=k=>heavy[k]&&(lang==='fr'||syllables[k].stress===1),after1=k=>focus!==null&&k>of[1]&&owner[k]<reach,accents=syllables.map((_,k)=>k).filter(k=>beaten(k)&&!after1(k));
    const mainOf=p=>{const list=accents.filter(k=>k>=p.from&&k<=p.to),mine=focus===null?-1:list.findLast(k=>owner[k]===focus)??-1;return mine>=0?mine:list.at(-1)??-1};
    if(heads){
      // German small words with a diphthong, such as mein, would be as long as stressed ones by their sounds alone (ours).
      if(lang==='de')syllables.forEach((y,k)=>{if(y.nucleus.length>1&&!y.stress&&leans(words[owner[k]],lang)&&owner[k]!==focus)slow[k]=.75});
      heavy.forEach((x,k)=>{if(x)slow[k]=T.stress});
      for(const p of phrases){const k=mainOf(p);if(k>=0&&k<p.to&&owner[k]!==focus)slow[k]=T.nuclear}
      if(focus!==null){
        // The word that already has the main stress of a neutral sentence keeps that length too.
        const p=phrases.find(p=>of[0]>=p.from&&of[0]<=p.to),neutral=syllables.map((_,k)=>k).filter(k=>beaten(k)&&k>=p.from&&k<=p.to).at(-1);
        for(let k=of[0];k<=of[1];k++)if(heavy[k])slow[k]=(k===neutral&&k<p.to?T.nuclear:T.stress)*T.focus;
        for(let k=of[1]+1;k<m&&owner[k]<reach;k++)slow[k]*=T.after;
      }
    }else if(focus!==null){
      for(let k=of[0];k<=of[1];k++)slow[k]=own==='zh'?T.focus[Math.min(of[1]-of[0],3)]:T.focus[k===of[0]?0:k===of[1]?2:1];
      if(begin)slow[first(begin)-1]*=T.before;
      for(let k=of[1]+1;k<m&&owner[k]<reach;k++)slow[k]*=T.after;
    }
    // Pitch. Tones are listed by syllable. A later one on the same syllable replaces the one before.
    const tones=[],put=(k,name,target,lag=0)=>{const old=tones.findIndex(t=>t.syllable===k&&!lag&&!t.lag);if(old>=0)tones.splice(old,1);tones.push({syllable:k,name,target,lag})};
    let place=0,falls=0,ready=null; // Phrases, and Japanese words with a fall, since the last big boundary.
    const range=own==='zh'?rangeOf():null;
    phrases.forEach((p,at)=>{
      if(own==='zh')return;
      const {from:a,to:z}=p,len=z-a+1,end=p.end===2,final=z===m-1,asks=final&&question;
      const height=(v,extra=0)=>Q.low+(v-Q.low)*Q.step**place+extra,mine=focus!==null&&of[0]>=a&&of[0]<=z,tail=focus!==null&&a>of[1]&&owner[a]<reach,quiet=focus!==null&&!mine&&z<of[0];
      const extra=mine?Q.raise:quiet?Q.hush:0,close=()=>end&&put(z,asks||!final?'H%':'L%',asks?Q.rise:final?Q.end:Q.rise-1,final&&!asks&&len>1&&own==='ko'?mine&&len===2?150:60:0);
      if(own==='ja'){
        // One fall for each phrase. In words joined to another phrase only the first one stays. Without a fall the pitch stays high.
        const fall=syllables.findIndex((y,k)=>k>=a&&k<=z&&y.drop),has=fall>=0,early=fall===a||len===1||beatsOf(syllables[a])>1,top=has?Q.high:Q.flat;
        const loud=tail&&syllables.some((y,k)=>k>=of[0]&&k<=of[1]&&y.drop);
        const level=Q.low+(top-Q.low)*Q.fade**place*(mine?1:Q.step**falls)+(mine?has?Q.raise:Q.lift:loud&&has?Q.hush:0),rise=final&&question;
        if(!early)put(a,'L',Q.low);
        if(!a)ready=early?0:Q.low;
        put(early?a:a+1,'H',level+(fall===a&&beatsOf(syllables[a])===1?Q.reach:0),early?20:W.LATE);
        // The fall comes one beat after the marked one, if the phrase has another beat.
        if(has&&(fall<z||beatsOf(syllables[z])>1))put(fall,'L',final&&!rise?Q.end:Q.fall,W.BEAT+W.LATE);
        const rest=Math.max((beatsOf(syllables[z])-1)*W.BEAT+60,fall===z?W.BEAT+W.LATE+70:has&&fall===z-1?W.BEAT*(1-beatsOf(syllables[fall]))+W.LATE+70:0);
        if(rise)put(z,'H%',Q.rise,Math.max(rest,early&&len===1?W.LATE+60:0));else if(final&&!has&&len>1)put(z,'L%',Q.low-1,rest);else if(end&&!final)put(z,'H%',Q.flat-1,rest);
        place++;if(has)falls++;if(end)place=falls=0;return;
      }
      if(own==='el'){
        const list=accents.filter(k=>k>=a&&k<=z),main=mainOf(p),low=tail?Q.after:Q.low,asked=asks||question&&mine&&reach===n,loud=main>=0&&owner[main]===focus;
        if(!list.includes(a))put(a,tail?'L-':'L',low);
        list.forEach((k,i)=>{
          const high=Q.low+(Q.high-Q.low)*Q.step**(place+i),next=list[i+1]??z+1;
          if(k!==main){
            // Before the last accent, pitch is low where the stressed syllable begins and peaks in the next one. Without a next one it peaks early.
            put(k,'L*+H',low);if(k+1<next)put(k+1,'H',high);else put(k,'H',high,90);
            // Pitch stays up before a neutral last peak, and comes down before the other accents.
            if(next-k>2&&(next!==main||loud||asked||!final))put(next-1,'L',low);
          }else if(asked||!final&&!loud)put(k,'L*',low-1); // Low in a question, and before a rise that says that more is to come.
          else{put(k,loud?'L+H*':'H*',high+(loud?Q.raise:0));if(k<z)put(k+1,'L-',loud?Q.after:Q.end+1.5)}
        });
        place+=list.length;
        const same=main===z;
        if(asks){
          // The late peak of a question: on the last stressed syllable, or near the end if that is the word asked about. Then pitch falls.
          const s=heavy.findLastIndex((x,k)=>x&&k>=a&&k<=z),apart=s>=0&&(main<0||owner[s]!==owner[main]),at=apart?s:main<0?z:Math.max(z-1,main+1);
          const hit=Math.min(at,z),lag=same?70:0;put(hit,'H-',Q.ask,lag);put(z,'L%',Q.end,hit===z?same?190:170:0);
        }else if(final)put(z,'L%',Q.end,same?110:0);
        else if(loud||tail||mine){if(end){if(same)put(z,'L-',Q.after,90);put(z,'H%',Q.small,same?200:main===z-1?90:0)}else put(z,'L-',Q.after,same?110:0)}
        else put(z,end?'H%':'H-',end?Q.big:Q.small,same?120:0);
        if(end)place=0;return;
      }
      if(own==='de'){
        const list=accents.filter(k=>k>=a&&k<=z),main=mainOf(p),asked=asks||question&&mine&&reach===n;
        // The stressed syllables of the big phrase. Peaks come down in even steps, so that the last one is always as low as in the study.
        const big=phrases.slice(0,at).findLastIndex(x=>x.end===2),whole=syllables.map((_,k)=>k).filter(k=>beaten(k)&&k>=(big<0?0:phrases[big].to+1)&&k<=phrases.slice(at).find(x=>x.end===2).to);
        const peakOf=k=>Q.low+(Q.high-Q.low)*Q.step**(whole.indexOf(k)/Math.max(1,whole.length-1));
        if(!list.includes(a))put(a,tail?question&&reach===n?'H-':'L-':'L',tail?question&&reach===n?Q.high:Q.after:Q.low);
        list.forEach((k,i)=>{
          const loud=k===main&&owner[k]===focus,next=list[i+1]??z+1,ahead=focus!==null&&k<of[0]&&owner[k]<focus;
          const high=!final&&k===main&&!loud&&!ahead?Q.level:peakOf(k)+(loud?Q.raise:ahead?Q.hush:0);
          if(k!==main){
            // Before the main accent, pitch rises from late in the stressed syllable to a peak in the next one. If the next accent follows at
            // once, it peaks earlier. RISE is ours.
            put(k,'L*+H',Q.low);put(k,'H',high,k+1<next?RISE:90);
            // Pitch stays up before a neutral last peak, as in the hat pattern, and comes down before the other accents.
            if(next-k>2&&(next!==main||asked||owner[next]===focus||!final))put(next-1,'L',Q.low);
          }else if(asked){put(k,'L*',Q.low-1);if(k<z&&(k+1<z||!end))put(k+1,'H-',Q.high)} // Low, then up, and it stays up.
          else if(!final&&!loud)put(k,'H*',ahead?Q.level+Q.hush:high); // Then level, which says that more is to come.
          else{put(k,loud?'L+H*':'H*',high);if(k<z)put(k+1,'L-',loud?Q.after:Q.after+.5)}
        });
        const same=main===z,level=focus!==null&&z<of[0]?Q.level+Q.hush:Q.level;
        if(asks)put(z,'H%',Q.rise,same?130:0);
        else if(final)put(z,'L%',Q.end,same?120:0);
        else if(asked||tail&&question&&reach===n)put(z,'H-',Q.high,same?110:0);
        else if(mine||tail){if(end){if(same)put(z,'L-',Q.after,90);put(z,'H%',Q.mid,same?200:main===z-1?90:0)}else put(z,'L-',Q.after,same?110:0)}
        else put(z,'H-',level,same?110:0);
        return;
      }
      if(heads){
        const list=accents.filter(k=>k>=a&&k<=z),main=mainOf(p),low=tail?Q.after:Q.low;
        if(!list.includes(a))put(a,tail?'L-':'L',tail&&question?Q.high:low);
        list.forEach((k,i)=>{
          const mineToo=owner[k]===focus,high=Q.low+(Q.high-Q.low)*Q.step**(place+i)+(mineToo?Q.raise:0),next=list[i+1]??z+1;
          if(k!==main){
            // Spanish peaks come late, after the stressed syllable. English ones come within it.
            if(own==='es'){put(k,'L*',low);if(k+1<next)put(k+1,'H',high);else put(k,'H',high,90)}
            else put(k,'H*',high);
            if(next-k>(own==='es'?2:1)&&next<=z)put(next-1,'L',low);
          }else if(asks&&!(mineToo&&own==='es')){put(k,'L*',low-1);if(own==='en'&&k+1<z)put(k+1,'H-',Q.high)} // A yes-no question goes low, then up. In English it stays up.
          else{put(k,mineToo?'L+H*':'H*',high);if(k<z)put(k+1,'L-',mineToo?Q.after:Q.end+1.5)}
        });
        place+=list.length;
        const stop=asks?'H%':final?'L%':end?'H%':'H-',to=asks?Q.rise:final?Math.min(Q.end,Q.after):end?Q.high+.5:Q.high-1;
        put(z,stop,to,main===z?asks?130:own==='es'?120:110:0);
        if(end)place=0;return;
      }
      if(tail&&(own==='fr'||after==='join')){ // After the focus pitch stays flat, high in a French question.
        close();
      }else if(own==='ko'){
        const strong=/[ʰ\u0348]|^[sɕhç]/.test(syllables[a].onset[0]??'');
        put(a,strong?'H':'L',strong?height(Q.start,extra):Q.low);
        if(len>3||end&&(len>2||len===2&&!asks)||len===3&&mine)put(a+1,'H',height(Q.high,extra));
        // The low between two highs, or the low level after the focused word.
        const down=mine&&of[1]<z?of[1]+1:len>3?Math.max(a+2,Math.min(z-1,a+Math.ceil(len/2))):0;
        if(down&&down<z||down&&mine)put(down,'L',mine&&!asks?Math.min(Q.low-1,Q.low):Q.low);
        if(end)close();else if(!(mine&&of[1]<z))put(z,'H',height(Q.high,extra));
      }else{
        const content=(()=>{for(let k=a;k<=z;k++)if(!leans(words[owner[k]],lang))return k;return a})();
        if(mine){
          const top=asks?of[1]:of[0]; // In a question the peak comes at the end of the word.
          if(top>a)put(a,'L',Q.low);
          put(top,'Hf',Q.first+(Q.high-Q.first)*(asks?1:0)+Q.raise);
          if(of[1]<z||!end&&at+1<phrases.length&&owner[z+1]<reach){const k=of[1]+1;if(k<m)put(k,asks||question?'M':'L',question?Q.first:Q.end)}
          if(end)close();
        }else{
          const early=len>3||final&&len>1&&!asks;
          if(!(early&&content===a))put(a,'L',Q.low);
          if(early&&content<z)put(content,'Hi',height(Q.first,extra));
          if(early&&content<z-1)put(z-1,'L',Q.low);
          if(end)close();else put(z,'H*',height(Q.high,extra));
        }
      }
      place=end?0:place+1;
    });
    // How far each Chinese tone is moved: what its high and its low parts gain, in semitones.
    function rangeOf(){
      const toned=syllables.map((y,k)=>y.tone?k:-1),end=Math.max(...toned),list=[];let down=0;
      syllables.forEach((y,k)=>{
        const mine=k>=of[0]&&k<=of[1],gone=after1(k);let hi=0,lo=0;
        if(question){hi+=Q.ask[0];lo+=k===end?0:Q.ask[1]} // At the end of a question a low tone falls nearly as far as in a statement.
        if(mine){hi+=Q.focus[0];lo+=Q.focus[1]}
        if(gone){hi+=Q.after[0]*(question?.5:1);lo+=Q.after[1]}
        else hi-=down*(mine?.5:1); // What follows a low tone is lower. Focus weakens this, and the fall after focus hides it.
        // A falling tone before another one falls only a little (Wang, Li et al. 2012, Figure 3, by eye).
        if(!mine&&y.tone?.join('')==='51'&&syllables[k+1]?.tone?.join('')==='51'&&!(owner[k+1]!==owner[k]&&B[owner[k]]===2))lo+=Q.half;
        list.push([hi,lo]);put(k,'T'+(y.tone?y.tone.join(''):'0'),W.moved(y.tone,[hi,lo])[0]);
        down=B[owner[k]]===2&&k===owner.lastIndexOf(owner[k])?0:y.tone?.[0]===2?Q.down:Math.max(0,down-Q.back);
      });
      return list;
    }
    tones.sort((x,y)=>x.syllable-y.syllable||x.lag-y.lag);
    const options={pace:T.pace,...(PROSODY[own].pitch&&{quick:LENGTH[lang].pace}),slow,stretch,tones,...(range&&{range}),ready:ready??(tones[0].name==='Hf'?0:heads?Math.min(tones[0].target,0):tones[0].target),longest:LONGEST};
    const make=()=>W.graph(syllables,words.join(' '),lang,{phrase:options});
    options.pace=LENGTH[lang].pace; // How fast the words go does not depend on whose prosody they take.
    if(PROSODY[prosody].strict){
      // Strict timing: plan once, measure, then give every syllable, or every group from one stress to the next, the same time.
      slow.fill(1);stretch.fill(1);const s=make().starts,plain=syllables.map((_,k)=>s[k+1]-s[k]),mean=plain.reduce((a,b)=>a+b)/m;
      if(prosody==='even')plain.forEach((d,k)=>{slow[k]=mean/d});
      else{
        const starts=heavy.flatMap((x,k)=>x?[k]:[]);if(!starts.length)fail('This sentence has no stressed syllable');
        const ends=[...starts.slice(1),m],one=mean*(m-starts[0])/starts.length;
        starts.forEach((k,i)=>{const sum=plain.slice(k,ends[i]).reduce((a,b)=>a+b);for(let j=k;j<ends[i];j++)slow[j]=one/sum});
      }
    }
    else if((heads||/^(e[nsl]|de)$/.test(lang))&&m>1){
      // Sounds alone already make some syllables longer. So plan once without prosody, measure, and set stress so that stressed
      // syllables are longer than the others by the chosen amount on average. The planner also gives the last vowel of a word
      // extra time. Here the boundary does that, so the last syllable starts from the usual length.
      const keep=[[...slow],[...stretch]];slow.fill(1);stretch.fill(1);const s=make().starts,plain=syllables.map((_,k)=>s[k+1]-s[k]);
      const mean=test=>{const list=plain.filter((_,k)=>k<m-1&&test(k));return list.length?list.reduce((a,b)=>a+b)/list.length:0};
      const light=mean(k=>!heavy[k]),strong=mean(k=>heavy[k]),usual=heads&&light?light:mean(()=>true);
      slow.splice(0,m,...keep[0]);stretch.splice(0,m,...keep[1]);
      if(heads&&light&&strong&&!T.same)heavy.forEach((x,k)=>{if(x&&k<m-1)slow[k]*=light/strong});
      // For German the study compared like with like. So the last syllable starts from the length it has with another syllable after it.
      let base=usual;
      if(T.same){
        const tail=[...syllables.slice(-3),{onset:['n'],nucleus:['ə'],coda:[],stress:0}],n=tail.length,even=Array(n).fill(1);
        const t=W.graph(tail,'',lang,{phrase:{pace:options.pace,slow:even,stretch:even,tones:[{syllable:0,name:'L',target:0,lag:0}],ready:0,longest:LONGEST}}).starts;base=t[n-1]-t[n-2];
      }
      stretch[m-1]=T.intonational*base/plain[m-1];
    }
    else if(own==='ja'||own==='zh'){
      // The planner gives the last syllable of a word extra time. Here the boundary does that, so the last syllable starts from the length it
      // would have inside a phrase. In Chinese that is one length for all tones, so that tones which last longer at the end still do.
      const k=m-1,y=syllables[k],keep=stretch[k],hold=slow[k];stretch[k]=slow[k]=1;const s=make().starts,now=s[m]-s[k];slow[k]=hold;
      stretch[k]=keep*(own==='ja'?W.BEAT*beatsOf(y)/options.pace/now:y.tone?(now*options.pace-W.RHYME.zh[5]+W.RHYME.mid)/(now*options.pace):1);
    }
    const made=make();
    return {...made,model:MODEL,lang,prosody,heavy,words,leans:words.map(w=>leans(w,lang)),breaks:B.slice(0,-1),focus,question,after,ipa:syllables.map(y=>P.write([y])),owner,phrases,options,tones,
      text:phrases.map(p=>P.write(syllables.slice(p.from,p.to+1))+(p.end===2?' ‖':' |')).join(' ')};
  }
  return {MODEL,LONGEST,MOST,LENGTH,PITCH,PROSODY,EXAMPLES,allowed,refuse,tuneOf,guess,split,divide,beatsOf,sounds,frenchSounds,peak,plan};
})();
if(typeof module!=='undefined')module.exports=Phrases;

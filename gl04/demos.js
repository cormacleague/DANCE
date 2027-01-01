'use strict';
// The words to try in each language. To add one, add a line: the word, a label of a word or three, what it shows, and, where the
// spelling allows several readings, the IPA of the one meant. The first line is the word that a language opens with.
// Keep it to about five. *Italics* name words. tests/demos.cjs checks that sounds in [brackets] are in the word.
const Demos={
  en:[
    ['computer','Puffs of breath','Puffs of breath after [kʰ pʰ], a tap for t, the English r, and a weak [ə].'],
    ['strengths','Crowded ending','One syllable with three consonants before the vowel and three after it, [ŋkθs].'],
    ['little','Tap','The two letters t are one quick tap, [ɾ], and the last vowel is weak.'],
    ['choice','Gliding vowel','The vowel [ɔɪ] moves from one posture to another. It begins after [t͡ʃ], a stop that opens into a hiss.']],
  es:[
    ['barriga','Trilled rr','A trilled rr, and a g that softens between vowels.'],
    ['pero','But','It means “but,” with a single tap, [ɾ]. Compare *perro*.'],
    ['perro','Dog','It means “dog,” with a trill, [r], where *pero* has a tap.'],
    ['niño','Child','It means “child.” For [ɲ] the middle of the tongue presses against the palate.']],
  fr:[
    ['aventure','Nasal and rounded vowels','A nasal vowel [ɑ̃], the rounded front vowel [y], and an r made at the back. The last syllable is the longest.'],
    ['vin','Wine','It means “wine.” Its nasal vowel is [ɛ̃]. Compare *vent* and *vont*.'],
    ['vent','Wind','It means “wind.” Its nasal vowel is [ɑ̃], and the t is silent. Compare *vin* and *vont*.'],
    ['vont','They go','It means “(they) go.” Its nasal vowel is [ɔ̃], with rounded lips. Compare *vin* and *vent*.']],
  da:[
    ['rødgrød','Berry pudding','It means “berry pudding.” *Rødgrød med fløde* is a well-known test for foreigners. Each *d* is soft, [ð̞]: the tongue comes near the teeth and never closes.'],
    ['hun','She','It means “she.” Compare *hund*, which has the same sounds and stød.'],
    ['hund','Dog','It means “dog.” The *d* is silent. The word differs from *hun* only in its stød, a short creak of the voice, marked ˀ.'],
    ['læser','Reader','It means “reader,” and has no stød. Compare the verb.','ˈlɛː.sɐ'],
    ['læser','Reads','It means “reads.” It is spelled like “reader,” but its vowel has stød.','ˈlɛːˀ.sɐ'],
    ['tak','Thanks','It means “thanks.” The *t* ends in a hiss, [tˢ]. The *k* has no breath here, so it is [ɡ̊].']],
  de:[
    ['Apfelstrudel','Big clusters','The sound [p͡f], a syllable that begins with three consonants, [ʃtʁ], and a long [uː] next to short vowels.'],
    ['ich','Front ch','It means “I.” After a front vowel, ch is [ç], made at the palate. Compare *Buch*.'],
    ['Buch','Back ch','It means “book.” After a back vowel, ch is [x], made further back. Compare *ich*.'],
    ['schön','Rounded vowel','It means “beautiful.” In [øː] the tongue is forward and the lips are rounded.']],
  el:[
    ['ψυχολογία','Starts with ps','It starts with [ps], both sounds spoken, and γ becomes [ʝ] before i.'],
    ['θάλασσα','Sea','It means “sea.” It begins with [θ], the tongue tip at the teeth.'],
    ['γάλα','Milk','It means “milk.” Before a, γ is [ɣ], a soft friction at the back of the mouth.'],
    ['χέρι','Hand','It means “hand.” Before e, χ is [ç], made at the palate.']],
  ja:[
    ['いらっしゃい','Equal beats','Every beat lasts equally long, and [ɕɕ] fills a beat of its own. The pitch rises, then falls after [ɕa].'],
    ['箸','Chopsticks','It means “chopsticks.” The pitch falls after the first beat, [haꜜ]. Compare 橋.'],
    ['橋','Bridge','It means “bridge.” The pitch rises on the second beat and would fall after it, [ɕiꜜ]. Compare 箸.','ha.ɕiꜜ'],
    ['きって','Stamp','It means “postage stamp.” The first half of [tt] fills a beat, and the vowel before it, [i̥], is whispered.']],
  zh:[
    ['xīhóngshì','Three tones','Its three tones are high, rising, and falling. The vowel of shì is made with the tongue tip.'],
    ['mā','High','It means “mother.” The tone stays high, [˥]. Compare the other three.'],
    ['má','Rising','It means “hemp.” The tone rises, [˧˥]. Compare the other three.'],
    ['mǎ','Low','It means “horse.” The tone dips low, [˨˩˦]. Compare the other three.'],
    ['mà','Falling','It means “to scold.” The tone falls, [˥˩]. Compare the other three.']],
  pt:[
    ['tradição','Nasal glide','It ends in a nasal vowel that glides, [ɐ̃ũ̯], and d becomes [d͡ʒ] before i.'],
    ['avó','Grandmother','It means “grandmother.” The last vowel is open, [ɔ]. Compare *avô*.'],
    ['avô','Grandfather','It means “grandfather.” The last vowel is closer, [o]. Only this vowel sets it apart from *avó*.'],
    ['trabalho','Work','It means “work.” In [ʎ] the middle of the tongue touches the palate and air passes at the sides.']],
  it:[
    ['cappuccino','Long consonants','Two consonants are long, [pp] and [tt͡ʃ]. In the second, only the closure is longer, not the hiss. The stressed [iː] is long because nothing closes its syllable.'],
    ['pala','Shovel','It means “shovel.” The consonant is short, so the vowel before it is long, [aː]. Compare *palla*.'],
    ['palla','Ball','It means “ball.” The consonant is long, [ll], and the vowel before it is short. Compare *pala*.'],
    ['gnocchi','Dumplings','It begins with [ɲ], made at the palate, and has a long [kk].']],
  ar:[
    ['طبيعة','Emphatic t','It means “nature.” [tˤ] is an emphatic consonant, made with the root of the tongue drawn back, and [ʕ] is made in the throat.'],
    ['قلب','Heart','It means “heart.” It begins with [q], made far back in the mouth. Compare كلب.'],
    ['كلب','Dog','It means “dog.” It begins with [kʰ], further forward, with a puff of breath. Compare قلب.']],
  hi:[
    ['घोड़ा','Breathy voice','It means “horse.” [ɡʱ] has a breathy voice: the vocal folds part a little as the tongue lets go. In [ɽ] the tip of the tongue taps the roof of the mouth, behind the teeth ridge.'],
    ['पल','Moment','It means “moment.” In [p] the voice starts as the lips open. Compare फल and बल.'],
    ['फल','Fruit','It means “fruit.” In [pʰ] a puff of breath comes before the voice. Compare पल and बल.'],
    ['बल','Strength','It means “strength.” In [b] the voice goes on while the lips are shut. Compare पल and फल.'],
    ['भालू','Bear','It means “bear.” [bʱ] is voiced and then breathy, the fourth kind of stop beside [p], [pʰ], and [b].']],
  ru:[
    ['здравствуйте','Soft consonants','It means “hello.” The first в is written but not said. [tʲ] is soft: the tongue rises toward the palate while it is made. Only the first vowel has stress, and it is the longest.'],
    ['мат','Checkmate','It means “checkmate.” The last consonant is hard, [t]. Compare *мать*.'],
    ['мать','Mother','It means “mother.” The last consonant is soft, [tʲ]: the tongue rises toward the palate while it is made. Compare *мат*.'],
    ['молоко','Milk','It means “milk.” All three vowels are written o. Only the last, with the stress, is said [o].']],
  pl:[
    ['szczęście','Two kinds of hiss','It means “happiness.” It begins with two hisses made at the teeth ridge, [ʂʈ͡ʂ], and later has two softer ones, [ɕ] and [t͡ɕ].'],
    ['kasa','Cash desk','It means “cash desk,” with a plain [s]. Compare *kasza* and *Kasia*.'],
    ['kasza','Groats','It means “groats.” For [ʂ] the tongue tip is further back. Compare *kasa* and *Kasia*.'],
    ['Kasia','A name','A short form of Katarzyna. For [ɕ] the middle of the tongue rises toward the palate. Compare *kasa* and *kasza*.']],
  tr:[
    ['kırmızı','Vowel harmony','All three vowels are [ɯ], because vowels in a word tend to agree. The stress comes last, and pitch stays high to the end.'],
    ['göz','Eye','It means “eye.” In [ø] the tongue is forward and the lips are rounded, and g before it is [ɟ], made at the palate.'],
    ['dağ','Mountain','It means “mountain.” The ğ has no sound of its own. It makes the vowel long, [aː].'],
    ['çiçek','Flower','It means “flower.” Two [t͡ʃ], and a k that is [c], made at the palate, after a front vowel.']],
  fi:[
    ['kaappikello','Short and long','Vowels and consonants are short or long. Here [ɑː], [pp], and [ll] are long, and [i], [e], and [k] are short.'],
    ['tuli','Fire','It means “fire.” Every sound is short. Compare *tuuli* and *tulli*.'],
    ['tuuli','Wind','It means “wind.” The vowel is long, [uː]. Compare *tuli* and *tulli*.'],
    ['tulli','Customs','It means “customs.” The consonant is long, [ll]. Compare *tuli* and *tuuli*.']],
  et:[
    ['saada','Overlong vowel','The spelling hides one of three lengths. With a long vowel it means “send!”, and with an overlong one, [ɑːː], “to get.” Choose one next to the IPA. The second vowel is shorter after an overlong one, and pitch falls sooner.'],
    ['lina','Short','It means “linen.” The [n] is short. Compare *linna*, long and overlong.'],
    ['linna','Long','It means “of the town,” with a long consonant, [nn]. Written the same, but overlong, it means “to town.”','ˈlin.nɑ'],
    ['linna','Overlong','It means “to town,” with an overlong consonant, [nː]. Written the same, but only long, it means “of the town.”','ˈlinː.nɑ'],
    ['õun','Apple','It means “apple.” In [ɤ] the tongue is back, as for o, but the lips are not rounded.']],
  kbd:[
    ['щӏакхъуэ','Bread','It means “bread.” It begins with [ʃʼ], an ejective fricative. The vocal folds shut and the larynx rises while the tongue hisses. The next consonant, [qʷʰ], is made far back with rounded lips.'],
    ['лӏы','Man','It means “man.” [ɬʼ] is an ejective fricative whose air passes the sides of the tongue. Compare *лъы*.'],
    ['лъы','Blood','It means “blood.” [ɬ] is the same sound as in *лӏы* without the ejective, and its hiss is longer.'],
    ['къуэ','Son','It means “son.” It begins with [qʷʼ], an ejective with rounded lips. Compare *кхъуэ*.'],
    ['кхъуэ','Pig','It means “pig.” It begins with [qʷʰ], which ends in breath. Compare *къуэ*.'],
    ['мафӏэ','Fire','It means “fire.” [fʼ] is an ejective made with the lip and the teeth. Few languages have one.']],
  hy:[
    ['խնձոր','Apple','It means “apple.” The spelling begins with three consonants. A short [ə] that is not written comes after the first one, and the stress is on the last vowel.'],
    ['դուռ','Door','It means “door.” It begins with [d]. The last letter, *ռ*, is the rolled [r]. Armenian also has a short tap, written *ր*.'],
    ['տուն','House','It means “house.” [t] has no voice and almost no breath. Compare *դուռ* and *թութ*.'],
    ['թութ','Mulberry','It means “mulberry.” [tʰ] has a strong puff of breath, at the end of the word too. Compare *տուն*.'],
    ['ծառ','Tree','It means “tree.” [t͡s] has no breath. Compare the last sound of *հաց*, bread, which has it.'],
    ['աղջիկ','Girl','It means “girl.” The letters *ղ* and *ջ* stand for voiced sounds in other words. Here they are [χ] and [t͡ʃʰ], without voice.']],
  trq:[
    ['chunh','The town','It is the name of the town, San Martín Itunyoso. The *n* after the vowel makes it nasal, and the last *h* is a glottal stop [ʔ].'],
    ['nnee','Water','It means “water.” It begins with a long [nː], and its tone falls a little. Compare *nneè*.'],
    ['nneè','Meat','It means “meat.” Only the tone is different from *nnee*: it falls far.'],
    ['ttanj','Spine','It means “spine.” The mouth stays shut for the long [tː] nearly twice as long as a short one. Compare *tanh*, corncob.'],
    ['yoój','Forehead','It means “forehead.” The tone starts high and rises. Compare *yòoj*.'],
    ['yòoj','Light','It means “light,” an adjective. The tone starts low and rises.']],
  arn:[
    ['mapudungun','The language','It is the name of the language. The stress is on the last syllable, because a consonant closes it. *D* is [θ], as in English “thin.”'],
    ['füt\'a','Husband','It means “husband.” The apostrophe marks a [t̪] with the tongue tip between the teeth. Compare *füta*.'],
    ['füta','Elderly person','It means “elderly person.” The [t] is made behind the teeth. Compare *füt\'a*.'],
    ['trawa','Skin','It means “skin.” *Tr* is [ʈ͡ʂ], a “ch” with the tongue tip drawn back.'],
    ['kagül\'','Phlegm','It means “phlegm.” *Ü* is [ɘ], a vowel in the middle of the mouth, and the word ends in an [l̪] with the tongue at the teeth.'],
    ['elün','Leave','It means “leave.” Compare *elun*, give, which has [ʊ] instead.']],
  din:[
    ['cól','Mouse','It means “mouse.” The vowel is short, and the tone is high. *C* is [c], between English “ch” and “k.” Compare *cǒol*.'],
    ['cǒol','Charcoal','It means “charcoal.” The vowel is half long. The tone is called rising, but at the end of an utterance it stays level. Compare *còool*.'],
    ['còool','Charcoal, plural','It is the plural of *cǒol*. Three letters mark the longest vowel, and the tone is low.'],
    ['ròoor','Forest','It means “forest.” The voice is plain. Compare *rö̀oor*.'],
    ['rö̀oor','Men','It means “men.” The two dots mark breathy voice: the folds stay a little apart, and [o̤] sounds softer. Compare *ròoor*.'],
    ['ròok','Kidney','It means “kidney.” The tone is low and falls. With a high tone, *róok*, it means “kidneys.”']],
  mn:[
    ['морь','Horse','It means “horse.” The soft sign *ь* raises the tongue during [rʲ].'],
    ['тал','Steppe','It means “steppe.” *Л* is [ɮ], air pushed past the sides of the tongue, with voice.'],
    ['татах','To pull','It means “to pull.” Breath comes before the second *т*, so [a] ends in a whisper. The second vowel is weak.'],
    ['баг','Team','It means “team.” It ends in [ɡ], at the soft palate. Compare *бага*.'],
    ['бага','Small','It means “small.” The last letter is silent, and *г* is made farther back, [ɢ]. Compare *баг*.'],
    ['сайн','Good','It means “good.” *Ай* is a long [æː], and the last *н* is [ŋ].']],
  gn:[
    ['tupa','Bed','It means “bed.” Stress is on the last vowel, as in most words. Compare *tupã*.'],
    ['tupã','God','It means “god.” The tilde marks a nasal vowel, and it turns the vowel before it nasal too. Compare *tupa*.'],
    ['aguara','Fox','It means “fox.” Pitch starts high, dips just before the stressed syllable, and rises in it. *Gu* is [ɣʷ].'],
    ['mbarakaja','Cat','It means “cat.” It begins with [ᵐb], one sound that starts in the nose.'],
    ['yvy','Earth','It means “earth.” *Y* is [ɨ], with the tongue high and farther back than in *i*.'],
    ['ñe\'ẽ','Language','It means “language” or “word.” The apostrophe is a catch in the throat, [ʔ], and both vowels are nasal.']],
  yuw:[
    ['yaarop','Moon','It means “moon” and “month.” The first vowel is long, [ˈjaː], and takes the stress. The last [p̚] closes without a puff.'],
    ['bot','Pig','It means “pig.” The vowel is the open [ɔ], and it is short. Compare *bööt*.'],
    ['bööt','Sister’s husband','It means “sister’s husband.” The vowel is [o], written *ö*, and it is long. Compare *bot*.'],
    ['ombu','Great-grandparent','It means “great-grandparent.” [ᵐb] begins in the nose and ends as a stop. Without it, *obu* is “hand.”'],
    ['uyego','New','It means “new.” A *g* between vowels is soft, [ɣ], and the tongue does not close. Stress is on the second syllable.'],
    ['göot','Frog','It means “frog.” Two different vowels meet, and a [w] that is not written comes between them.']],
  nv:[
    ['yáʼátʼééh','Ejective','It is a greeting. [tʼ] is an ejective. The vocal folds shut and the larynx rises, which squeezes the air behind the tongue. Every syllable has a high tone.'],
    ['shimá','My mother','It means “my mother.” The tone is low, then high, [mɑ́].'],
    ['łóóʼ','Fish','It means “fish.” In [ɬ] the air hisses past the sides of the tongue. The vocal folds shut at the end, [ʔ].'],
    ['tłʼízí','Goat','It means “goat.” [t͡ɬʼ] is an ejective that opens at the sides of the tongue.']],
  ka:[
    ['მწვრთნელი','Six consonants','It means “trainer.” It begins with six consonants, which form one after another. [t͡sʼ] is an ejective. In Latin letters, type mts\'vrtneli.'],
    ['დარი','Weather','It means “good weather.” It begins with [d]. Compare თარი and ტარი. In Latin letters, type dari.'],
    ['თარი','Lute','It is a kind of lute. It begins with [tʰ], with a puff of breath. Compare დარი and ტარი. In Latin letters, type tari.'],
    ['ტარი','Handle','It means “handle.” It begins with [tʼ], an ejective. Compare დარი and თარი. In Latin letters, type t\'ari.']],
  qu:[
    ['q\'uñi','Ejective q','It means “warm.” [qʼ] is an ejective made far back in the mouth. Next to it u is lowered to [o].'],
    ['tanta','Together','It means “together.” It begins with a plain [t]. Compare *thanta* and *t\'anta*.'],
    ['thanta','Worn out','It means “worn out.” It begins with [tʰ], with a puff of breath. Compare *tanta* and *t\'anta*.'],
    ['t\'anta','Bread','It means “bread.” It begins with [tʼ], an ejective. Compare *tanta* and *thanta*.']],
  kk:[
    ['домбыра','Dombra','It means “dombra,” a lute with two strings. Each vowel is longer than the one before, and the middle one is very short.'],
    ['құн','Value','It means “value.” It is a back word, with [q] and a back vowel. Compare *күн*.'],
    ['күн','Sun','It means “sun” or “day.” It is a front word, with [k] and a front vowel. Compare *құн*.'],
    ['рахмет','Thanks','It means “thank you.” It came from Arabic, and mixes a back vowel with a front one.'],
    ['Qazaqstan','Kazakhstan','The name of the country, in the Latin letters of 2021. In Cyrillic it is *Қазақстан*.']],
  hts:[
    ["háq'ákó",'Stone','It means “stone.” In the click [ŋ̊͡ǃˀ] air goes out through the nose before it and the glottis is shut, so the vowel before it sounds nasal. Hadza is related to no other language we know of.'],
    ["tl'òdzò",'Language','It means “language.” [t͡ɬʼ] hisses at the sides of the tongue for a moment, and then there is silence until the vowel. It is pushed out by the larynx.'],
    ["xhá'ànò",'Dog','It means “dog.” The click [k͡ǁʰ] lets go at the sides of the tongue, and breath follows it. The first syllable is high, and the rest are low.'],
    ["nxá'à",'Scavenge','It means “to scavenge.” The voice goes on through the nose while the mouth makes the click [ŋ͡ǁ].'],
    ['hàdzà','Human','It means “human,” and is where the name of the language comes from. Both syllables are low.']],
  pjt:[
    ['aṉangu','Person','It means “person,” and is what people of this region call themselves. The line under n marks [ɳ], with the tip of the tongue curled back. In [ŋ] the back of the tongue closes instead.'],
    ['wanka','Awake','It means “awake.” Its [n] is made just behind the teeth. Compare *waṉka* and *wangka*.'],
    ['waṉka','Spider','It means “spider.” In [ɳ] the tip of the tongue is curled back. Compare *wanka* and *wangka*.'],
    ['wangka','Talk','It means “talk.” In [ŋ] the back of the tongue closes, and stays shut for the [k]. Compare *wanka* and *waṉka*.'],
    ['Pitjantjatjara','The language','It is the name of the language. Of two like syllables in the spelling, speakers almost always say one. [c] is made with the flat of the tongue.']],
  quc:[
    ["k'iche'",'The language','It is the name of the language. [kʼ] is an ejective, pushed out by the larynx, and [t͡ʃ] is not. The word ends in a glottal stop.'],
    ["ja'",'Water','It means “water.” The voice turns creaky, and then the glottal stop cuts it off. Without it, *ja* means “house.”'],
    ['chaj','Ashes','It means “ashes.” [a] is tense, at the edge of the vowel space. Compare *chäj*.'],
    ['chäj','Pine tree','It means “pine tree.” The two dots mark a lax vowel, here [ə], which is shorter and closer to the middle. Compare *chaj*.'],
    ["pö't",'Glottalized vowel','It is the blouse called a huipil. The vocal folds press together inside the word without closing fully. The voice dips and turns creaky.'],
    ['chïkop','Dropped vowel','It means “animal.” The lax vowel before the stress is dropped, so the word starts with two consonants.']],
  id:[
    ['bahasa','Language','It means “language.” Every vowel is said in full, and the one before the last stands out a little.'],
    ['kucing','Cat','It means “cat.” The last syllable ends in a consonant, so *u* and *i* open to [ʊ] and [ɪ].'],
    ['becak','Pedicab','It is a three-wheeled taxi. The *k* that ends the word is a glottal stop, [ʔ]. The spelling does not show that *e* is [e] here, so a word list does.'],
    ['babat','Held ending','It means “tripe.” The last stop is held shut and never released.'],
    ['teras','Porch','It means “porch,” with [e]. Written the same, it is also “heartwood,” with [ə].','ˈt̪e.ɾas'],
    ['keenam','Sixth','It means “sixth.” A glottal stop [ʔ], not written, keeps the prefix *ke-* apart from *enam*, “six.”']],
  tl:[
    ['ngitî','Smile','It means “smile.” It begins with [ŋ], the sound that ends English *sing*. The accent *î* marks stress and a glottal stop, [ʔ], at the end. Everyday spelling leaves it out.'],
    ['bása','Read','It means “read.” The first vowel is stressed and long, and pitch falls right after it. Everyday spelling is *basa*. Compare *basâ*.'],
    ['basâ','Wet','It means “wet.” The last vowel is stressed, and a glottal stop cuts it off. The first vowel is half as long as in *bása*.'],
    ['babáe','Woman','It means “woman.” No syllable begins with a vowel, so a glottal stop that the spelling never shows stands before *e*.'],
    ['nakakapagpabagabag','Troubling','It means “troubling.” Prefixes pile up before the root *bagabag*, “trouble.”']],
  moh:[
    ["kanien'kéha",'The language','It is the name of the language. The accent marks a short vowel with high pitch. Here *ni* is [ɲ].'],
    ['kaná:ta','Town','It means “town.” Before a vowel, *k* and *t* are [ɡ] and [d]. The accent and the colon mark a long vowel with rising pitch.'],
    ['onón:ta','Mountain','It means “mountain.” The pitch rises and stays up in the long vowel. Compare *onòn:ta*.'],
    ['onòn:ta','Milk','It means “milk.” The pitch falls inside the long vowel. Compare *onón:ta*.'],
    ["otsikhè:ta'",'Sugar','It means “sugar.” [kʰ], written *kh*, has a puff of breath, and *tsi* begins with [d͡ʒ].'],
    ["raksá:'a",'Creaky voice','It means “child” or “boy.” The voice turns slow and uneven before the glottal stop [ʔ].']],
  shi:[
    ['tbdgt','No vowel','It means “you are wet.” The centers of its two syllables are [b̩] and [ɡ̩]. What sounds like a short vowel is the voice going on while the mouth opens between them.'],
    ['tftktstt','No vowel, no voice','It means “you sprained it.” It has three syllables, and the vocal folds never sound. The last [tː] is long.'],
    ['izi','Fly','It means “fly,” the insect. Compare *iẓi*.'],
    ['iẓi','Bile','It means “bile.” [zˤ] is emphatic, made with the root of the tongue drawn back, and lowers both vowels. Compare *izi*.'],
    ['tidi','Sweat','It means “sweat.” The [d] is short. Compare *tiddi*.'],
    ['tiddi','Size','It means “size.” The [d] is long, closed almost three times as long as a short one. Compare *tidi*.']],
  kl:[
    ['qajaq','Kayak','It means “kayak,” which English took from the Inuit languages. [q] is like a *k* made further back, and it darkens the vowel before it.'],
    ['ataata','Father','It means “father.” It has four beats, because the long vowel counts as two. Compare *ataataa*.'],
    ['ataataa','His father','It means “his father” or “her father.” One more beat at the end is the only difference. Compare *ataata*.'],
    ['illu','House','It means “house.” Long *l* has no voice. It is [ɬ], a hiss at the sides of the tongue.'],
    ['nanoq','Polar bear','It means “polar bear.” The *u* sound is [o] before [q], and is written *o*.'],
    ['illoqarpoq','Has a house','One word for a whole sentence: “He or she has a house.” The *r* is not heard by itself. It makes the [p] long. Compare *illu*.']],
  haw:[
    ['ʻāina','Glottal stop','It means “land.” The ʻ is a consonant of its own, [ʔ], made by shutting the vocal folds. The stressed vowel is long and glides, [aːi̯].'],
    ['aloha','A greeting','Three open syllables, with the stress on the second. The [h] is only breath.'],
    ['pau','Finished','It means “finished.” One syllable, with a gliding vowel, [au̯]. Compare *paʻu*.'],
    ['paʻu','Soot','It means “soot.” The ʻ is a consonant, [ʔ], and splits the vowels into two syllables. Compare *pau*.'],
    ['humuhumunukunukuāpuaʻa','A fish','A triggerfish, the state fish of Hawaiʻi. Twelve open syllables, with one long vowel, [aː].']],
  mi:[
    ['whanaungatanga','Open syllables','It means “kinship.” Every syllable ends in a vowel, and [ŋ] starts two of them. The stressed vowel glides, [au̯].'],
    ['kaka','Garment','It means “garment.” Both vowels are short. Compare *kākā*.'],
    ['kākā','Parrot','It is a kind of parrot. Both vowels are long, [aː]. Compare *kaka*.'],
    ['whare','House','It means “house.” Written wh, said [f], and the r is a tap, [ɾ].']],
  yo:[
    ['ìgbàgbọ́','Two closures at once','It means “belief.” In [ɡ͡b] the lips and the back of the tongue close at the same time. The tones are low, low, and high.'],
    ['ọkọ','Husband','It means “husband.” Both tones are mid, [ɔ̄]. Compare *ọkọ́* and *ọkọ̀*.'],
    ['ọkọ́','Hoe','It means “hoe.” The second tone is high, [ɔ́]. Compare *ọkọ* and *ọkọ̀*.'],
    ['ọkọ̀','Vehicle','It means “vehicle.” The second tone is low, [ɔ̀]. Compare *ọkọ* and *ọkọ́*.']],
  sw:[
    ['kidogo','Implosives','It means “a little.” In [ɗ] and [ɠ] the larynx moves down while the mouth is shut, so the voice stays strong.'],
    ['ng\'ombe','Cow','It means “cow.” It begins with [ŋ], which English has only later in a word. In [ᵐb] the nose closes just before the lips open.'],
    ['mtu','Person','It means “person.” The [m̩] is a syllable with no vowel, and it carries the stress.'],
    ['nyumba','House','It means “house.” It begins with [ɲ], made at the palate.']],
  xh:[
    ['isiXhosa','Side click','It is the name of the language. The click [ǁ] is made at the side of the tongue, with a puff of breath after it. The vowel after it is long.'],
    ['ucango','Front click','It means “door.” The click [ǀ] is made at the teeth, with a hiss.'],
    ['iqanda','Sharp click','It means “egg.” The click [ǃ] is made behind the teeth ridge and pops, without a hiss.'],
    ['uxolo','Side click','It means “peace.” The click [ǁ] opens at the side of the tongue. Here it has no puff of breath, unlike in *isiXhosa*.']],
  th:[
    ['สวัสดี','Tones','It means “hello.” The tones are low, low, and mid. The [t̚] in the middle is held shut and never released. The last vowel is long.'],
    ['มา','Come','It means “come.” The tone is mid, [˧]. Compare ม้า and หมา.'],
    ['ม้า','Horse','It means “horse.” The tone is high, [˦˥]. Compare มา and หมา.'],
    ['หมา','Dog','It means “dog.” The tone falls a little and then rises, [˩˩˦]. Compare มา and ม้า.']],
  vi:[
    ['phở','Noodle soup','It is the noodle soup. The tone falls, [˧˩], and is short. *Ph* is [f].'],
    ['ma','Level tone','It means “ghost.” The tone is level, [˧]. Compare *mã* and *mạ*.'],
    ['mã','Broken tone','It means “code.” The voice turns creaky in the middle, marked ˀ, and then pitch rises high. Compare *ma* and *mạ*.'],
    ['mạ','Creaky ending','It means “rice seedling.” The voice turns creaky at the end, and the vocal folds shut. Compare *ma* and *mã*.'],
    ['học','Two closures','It means “to study.” The lips and the back of the tongue close together at the end, [k͡p̚], and are held shut.'],
    ['bánh','Cake','It means “cake” or “bread.” It begins with the implosive [ɓ] and ends with an [ŋ] made further forward than usual.']],
  ko:[
    ['떡볶이','Tense consonants','All three syllables begin with a tense consonant, marked ͈ , with almost no breath. The k in the middle is held shut and never released.'],
    ['달','Moon','It means “moon.” It begins with a plain [t]. Compare 탈 and 딸.'],
    ['탈','Mask','It means “mask.” It begins with [tʰ], with a strong puff of breath. Compare 달 and 딸.'],
    ['딸','Daughter','It means “daughter.” It begins with a tense consonant, [t͈], with almost no breath. Compare 달 and 탈.']]
};
if(typeof module!=='undefined')module.exports=Demos;

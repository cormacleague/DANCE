# WORD/5 · From spelling to movement

Type one Arabic, Armenian, Basque, Chinese, Danish, Dinka, English, Estonian, Even, Finnish, French, Georgian, German, Greek, Greenlandic, Guaraní, Hadza, Haitian Creole, Hawaiian, Hindi, Indonesian, Irish, Italian, Japanese, Kabardian, Kazakh, K’iche’, Korean, Māori, Mapudungun, Mohawk, Mongolian, Nahuatl, Navajo, Nungon, Pitjantjatjara, Polish, Portuguese, Quechua, Russian, Spanish, Swahili, Tagalog, Tamil, Tashlhiyt Berber, Thai, Tok Pisin, Triqui, Turkish, Vietnamese, Xhosa, or Yoruba word on the [vocal tract page](http://dance.cormacleague.com/gl04/). DANCE turns it into IPA, then into a timing graph, then into a gestural score that moves the tract and makes the sound. You can correct the IPA or edit the score at any step. Each language opens with a word that shows something the others here lack, such as *Apfelstrudel* or *떡볶이*. Buttons under the word offer three to five more, many of them sets that differ in one sound, such as Thai *มา*, *ม้า*, *หมา* (come, horse, dog). They are listed in `gl04/demos.js`, one line for each word, and `tests/demos.cjs` checks that every sound a description names is in the word. The meanings and descriptions are ours.

    spelling → IPA and syllables → coupling graph → score → movement → air and sound
             text/pronounce.js     text/plan.js     PHASE/1  engine     LINK/5

**What this is evidence for.** The tests verify that the rules below are applied as written. They do not show that people time words this way, or that listeners recognize the words. No language user or expert has judged one. Every value marked *ours* is a choice, not a measurement.

## 1. Pronunciation

**English** comes from the [CMU Pronouncing Dictionary](https://github.com/cmusphinx/cmudict) (124,926 words here). It loads the first time you ask for an English word. We leave out entries with dots, hyphens, or digits. A word with several entries offers each one. A word that is not listed needs its IPA typed in.

The dictionary lists sounds, not fine detail. We add these, for General American:

| Rule | Example |
| --- | --- |
| /p t k/ are aspirated at the start of a word or stressed syllable, but not after /s/ | *pie* [pʰaɪ], *spy* [spaɪ] |
| /t d/ become a tap between a vowel, or a vowel and /ɹ/, and an unstressed vowel. Not before /ən/, as in *button* | *water* [ˈwɔ.ɾəɹ] |
| ER is a vowel followed by /ɹ/: [ɜɹ] with stress, [ə] + [ɹ] without | *bird* [bɜɹd] |
| A final /oʊ/ with second stress counts as unstressed | *tomato* [tʰəˈmeɪ.ɾoʊ] |

**Spanish** comes from its spelling, for a general Latin American accent. *C* before *e i* and *z* are /s/. *Ll* and *y* are /ʝ/. *R* at the start of a word, after *l n s*, and *rr* are the trill. *H* is silent. *N* becomes [ŋ] before velars and [m] before lips. Between vowels, and in most other places, *b d g* are the softer [β̞ ð̞ ɣ̞]. They stay [b d ɡ] at the start of a word and after a nasal, and so does *d* after *l*. An unaccented *i* or *u* next to another vowel glides. The written accent marks stress. Without one, stress falls on the next to last syllable after a vowel, *n*, or *s*, and otherwise on the last. A few words with *x* as in *México* are listed by hand. We wrote these rules from the standard spelling system and checked them on 30 words. They have not been checked against a pronunciation dictionary.

**French** comes from [Lexique 4](http://www.lexique.org) (New, Pallier, and others, 2026), under CC BY-SA 4.0: 132,818 spellings here. We keep only spellings and sounds. A plural in *-s* that sounds like its singular is found from the singular. Names and most phrases are missing. Three changes are ours:

- /ʁ/ becomes [χ] next to a voiceless consonant, as in *trois* [tχwa].
- Nine entries with /ø/ before a final /ʁ/ get /œ/, as the other 4,399 have.
- /tʃ dʒ/ become affricates.

The dictionary keeps [œ̃] in *un*. Many speakers now say [ɛ̃].

**German** comes from the [German Wiktionary](https://de.wiktionary.org), as collected by [german-ipa-dict](https://github.com/devio-at/german-ipa-dict) and [ipa-dict](https://github.com/open-dict-data/ipa-dict), under CC BY-SA. 490,968 spellings of up to four syllables can be found. The file keeps 187,385 of them. The rest follow from a shorter word by a regular ending, as *machst* from *mach*, and are left out only if the rule gives back exactly the same pronunciation. The same rules can also answer for a form that Wiktionary does not list, and then the result is a guess. Capital letters do not matter. We add or change:

| Rule | Example |
| --- | --- |
| /p t k/ are aspirated at the start of a word or stressed syllable, but not after [ʃ] or [s]. The dictionary does not mark this | *Kiste* [ˈkʰɪs.tə], *Straße* [ˈʃtʁaː.sə] |
| A consonant that carries a syllable gets a short [ə] | *Apfel* [ˈa.p͡fəl] |
| [i̯ u̯ o̯ y̯] before a vowel become [j w w ɥ] | *Familie* [faˈmiː.ljə] |

- **[ʔ]** is kept where the dictionary has it, inside words, as in *beantworten*. The dictionary does not write it at the start of a word, and we do not add it.
- **[ʁ]** keeps its voice next to voiceless consonants, although speakers often lose it there.
- **[ɔɪ]** ends with rounded lips, at [ʏ]. Pätzold & Simpson ([1997](https://www.ipds.uni-kiel.de/kjk/pub_exx/aipuk32/mpas.pdf)) measured its end at 398 and 1440 Hz, almost the same as [ʏ].
- No German speaker has checked these words.

**Danish** comes from the [lexicon](https://www.nb.no/sprakbanken/en/resource-catalogue/oai-nb-no-sbr-26/) of Nordisk Språkteknologi (NST), which the National Library of Norway publishes without restrictions (CC0). Danish spelling shows too little to go by rules. The file keeps 96,863 words of up to four syllables: the frequent words, places, and first names. Surnames and companies are left out. Where the lexicon has two readings, as for *læser*, the page offers both.

The lexicon uses letters of its own. We write its sounds much as Grønnum ([1998](https://doi.org/10.1017/S0025100300006290)) does:

| Sound | Example |
| --- | --- |
| *b d g* have no voice: [b̥ d̥ ɡ̊]. After a vowel, *p t k* become the same sounds | *tak* [tˢɑɡ̊] |
| *p t k* that begin a syllable have breath, and *t* ends in a hiss: [pʰ tˢ kʰ] | *kat* [kʰad̥] |
| The soft *d* is a glide, [ð̞]. The tongue never touches | *fløde* [ˈfløːð̞.ə] |
| *r* after a vowel becomes [ɐ̯] or joins the vowel | *mor* [moɐ̯], *læser* [ˈlɛː.sɐ] |
| Stød is marked ˀ, after the sound that carries it | *hund* [hunˀ], *viser* [ˈviːˀ.sɐ] |

- The lexicon writes one symbol for three sounds. We read it as [ɐ] at the end of a weak syllable, [ɐ̯] after a vowel, and [ʌ] elsewhere. So *grøn* gets the vowel of *konge*. Other descriptions give it a front vowel.
- Speakers often drop [ə] and let the consonant before it fill the syllable. The lexicon keeps [ə], and so do we.
- No language user or expert has checked these words or listened to one.

**Greek** comes from its spelling, for Standard Modern Greek. The accent mark gives the stress. Without one, a longer word is spoken with no stress, and the page says so.

| Rule | Example |
| --- | --- |
| Two letters for one vowel: *αι ει οι υι ου*, unless an accent or dots separate them | *και* [ce], *τσάι* [ˈt͡sa.i] |
| *αυ ευ ηυ* end in [v], or in [f] before a voiceless consonant or at the end | *αυγό* [aˈvɣo], *ευχαριστώ* [ef.xa.ɾiˈsto] |
| /k ɡ x ɣ/ become [c ɟ ç ʝ] before /i e/ | *χέρι* [ˈçe.ɾi] |
| An unstressed *ι* between a consonant and a vowel becomes a palatal | *μάτια* [ˈma.tça], *ήλιος* [ˈi.ʎos] |
| /s/ becomes [z] before a voiced consonant, but not before /l/ | *κόσμος* [ˈko.zmos] |
| *μπ ντ γκ* are [b d ɡ]. A second version adds the nasal inside a word | *πέντε* [ˈpe.de] or [ˈpen.de] |

Spelling does not say when *ι* keeps its own syllable, as in *κύριος* [ˈci.ɾi.os]. The page offers both, with our guess first.

You can also type Greek in Latin letters, as in *psychología*, close to the [ELOT 743](https://en.wikipedia.org/wiki/Romanization_of_Greek) standard, with an accent mark for the stress. One Latin letter can stand for several Greek ones, so we take the simplest spelling with the same sound (*ours*). We wrote these rules from general descriptions of Greek and checked them on 23 words. They have not been checked against a pronunciation dictionary or by a Greek speaker.

**Japanese** is typed in kanji, in kana, or in romaji, as in *東京*, *とうきょう*, or *tōkyō*. Romaji can follow Hepburn or Kunrei spelling and is turned into kana first. Kanji are looked up in [Kanjium](https://github.com/mifunetoshiro/kanjium), under CC BY-SA 4.0. It also says after which beat the pitch falls. 116,749 words are kept, those of up to ten beats. A word with several readings offers each one. The common reading comes first for about 120 everyday words we list by hand, and otherwise the reading that begins the most longer words (*ours*).

| Rule | Example |
| --- | --- |
| *し ち じ* are [ɕi t͡ɕi ʑi], *ひ* [çi], *ふ* [ɸɯ], *に* [ɲi], *つ* [t͡sɯ] | *ひと* [çi̥.to] |
| [z ʑ] begin with a closure at the start of a word and after *ん* or *っ* | *ざっし* [d͡zaɕ.ɕi], *かぜ* [ka.ze] |
| *っ* holds the next consonant for an extra beat | *きっぷ* [ki̥p.pɯ] |
| *ー*, a repeated vowel, *おう*, and *えい* are long | *とうきょう* [toː.kjoː] |
| *ん* takes the place of the next closure. Before a vowel, glide, or fricative it is a nasal glide | *さんぽ* [sam.po], *でんわ* [deɰ̃.wa] |
| At the end of a word *ん* is [ɲ] after *i*, [ŋ] after *e ɯ*, and [ɴ] after *a o* | *さん* [saɴ], *きん* [kiɲ] |
| [i ɯ] lose their voice between voiceless consonants, but not twice in a row or where pitch falls | *すし* [sɯ̥.ɕi] |

Kana and romaji do not show where pitch falls, so the page offers every place. The falls that the dictionary lists for a word with that sound come first, and they may belong to different words, as for *はし*, "bridge," "chopsticks," or "edge." You can type ＼ after a kana to give the fall yourself. The last-but-one rule simplifies Maekawa ([2023](https://doi.org/10.1017/S0025100321000050)), who found in 11 speakers that the vowel before predicts where the final nasal closes. We read the abstract and a summary, not the article. The other rules come from general descriptions. No Japanese speaker has checked them. Particles are not handled, so *は* is always [ha].

**Portuguese** comes from its spelling, for the city of São Paulo.

| Rule | Example |
| --- | --- |
| *t* and *d* are [t͡ʃ d͡ʒ] before [i] | *dia* [ˈd͡ʒi.ɐ], *noite* [ˈnoi̯.t͡ʃi] |
| At the end of a word, without stress, *a e o* are [ɐ i u] | *filho* [ˈfi.ʎu] |
| *m* or *n* that closes a syllable makes the vowel nasal. A stressed vowel before a nasal consonant is nasal too | *campo* [ˈkɐ̃.pu], *cama* [ˈkɐ̃.mɐ] |
| *ão ãe õe*, and *-am -em* at the end, are nasal and glide | *pão* [pɐ̃ũ̯], *homem* [ˈõ.mẽĩ̯] |
| *l* that closes a syllable becomes a glide | *Brasil* [bɾaˈziu̯] |
| *r* at the start and *rr* are [h]. Elsewhere *r* is a tap | *carro* [ˈka.hu], *mar* [maɾ] |
| A short [i] breaks up stops that cannot start a syllable | *advogado* [a.d͡ʒi.voˈɡa.du] |

A written accent marks stress, then a tilde. Otherwise stress falls next to last after *a e o* (with or without *s*) and *-am -em -ens*, and on the last syllable elsewhere. Without an accent, spelling does not show whether a stressed *e* or *o* is open, as in *jogo* [ˈʒo.ɡu], "game," and *jogo* [ˈʒɔ.ɡu], "I play." A word list decides, taken from Wiktionary by [WikiPron](https://github.com/CUNY-CL/wikipron) (Lee and others [2020](https://aclanthology.org/2020.lrec-1.521/)), under CC BY-SA. It has 6,937 words of this kind. We reduced it to 69 rules for endings and 749 exceptions. For words it does not have, only the rules apply. On words left out while making them, the rules were right for 87%, where "always closed" would be right for 57%. This measures agreement with Wiktionary, not with speakers. 412 words are listed in both ways, mostly a noun and a verb, and then the page offers both. *X* has several sounds, and some words with *qu* or *gu* pronounce the *u*. We list common ones by hand, so rarer ones may be wrong. We wrote these rules from general descriptions and tried them on 115 words. No Brazilian speaker has checked them.

**Italian** comes from its spelling, in the standard variety.

- *c* and *g* are [t͡ʃ d͡ʒ] before *e i*, and *ch gh* are [k ɡ]. An *i* that only marks this is silent, as in *ghiaccio* [ˈɡjat.t͡ʃo]. *gli*, *gn*, and *sc(i)* are [ʎ ɲ ʃ], and long between vowels. So is *z*, as in *azione*.
- Double letters are long consonants. [p t k] have no breath, *n* is [ŋ] before [k ɡ], and *s* is [z] before a voiced consonant.
- *i* and *u* beside another vowel become glides unless they carry the stress.
- A stressed vowel at the end of the next-to-last syllable is long, as in [ˈkaː.sa] (Bertinetto & Loporcaro [2005](https://doi.org/10.1017/S0025100305002148)). They find no such length in the last syllable, and little of it earlier in the word.

The spelling hides four things: the stress, unless it is on the last vowel; whether a stressed *e* or *o* is open; and whether *s* between vowels and *z* have voice. For these we use the Italian entries of the English Wiktionary, read by [Wiktextract](https://kaikki.org/dictionary/Italian/), under CC BY-SA. `text/build-it.cjs` learns rules for endings from 82,880 words, and stores the 16,395 words that do not follow them or have two readings, such as *pesca*, "peach" or "fishing". Another 2,679 entries do not fit our spelling rules, mostly loanwords, and are left out.

Words outside the list follow the rules alone. We tested this by leaving out a tenth of the words at a time, with related words kept together. The stress was right for 93.5% and every sound for 86.9%. So a rare word may have the wrong stress, and the page does not warn you.

Italians differ by region in open and closed *e o* and in *s* and *z*. The list follows the standard. Lengthening at the start of a word after some other words, as in *a casa*, is left out, because DANCE says one word at a time. No Italian speaker has checked these rules or listened to a word.

**Arabic** is Standard Arabic, typed in Arabic or Latin letters.

| Rule | Example |
| --- | --- |
| Everyday spelling leaves out short vowels, so the word is looked up. Words that share a spelling are all offered | *كتاب* [kʰiˈtʰaːb] or [kʰutˈtʰaːb] |
| With all its vowel marks, a word follows rules and needs no dictionary | *مُدَرِّس* [muˈdar.ris] |
| In Latin letters, a line or a doubled letter makes a vowel long. *3* and *7* can stand for *ʿ* and *ḥ* | *ṣabāḥ*, *saba7* |
| *l* of the article takes on the sound of *t d s z n l r sh* and their like | *الشمس* [ʔaʃˈʃams], *القمر* [ˈʔal.qa.mar] |
| Stress is on a last syllable with a long vowel and a consonant, or two consonants. If not, it is on the one before when that is heavy, or else on the third from the end | *kitāb*, *madīna*, *madrasa* |
| *t k* have a puff of breath before a vowel | *بيت* [bajt], *تين* [tʰiːn] |

The dictionary is Wiktionary, through [WikiPron](https://github.com/CUNY-CL/wikipron), under CC BY-SA: 13,936 spellings here. We drop entries whose consonants do not match the spelling. Those are mostly dialect forms. Nouns go before past tense verbs with the same spelling, and shorter forms first (*ours*). Endings for case are not added.

The stress rule follows Al-Oshari & Al-Shar'abi's ([paper](https://roa.rutgers.edu/content/article/files/1522_aloshari_1.pdf)) account of Standard Arabic as spoken in Cairo, but where they allow the second or third syllable from the end, we always take the third. So *madrasa* is [ˈmad.ra.sa], and in Cairo it is often [madˈra.sa].

**Emphatic consonants**, [tˤ dˤ sˤ ðˤ lˤ], are their plain partners with the root of the tongue drawn back. The vowels of the same syllable change with them, after Norlin (1984). In speech the effect can spread further, and it does not here. [q] and [r], which also affect vowels, do not change them here beyond the movement of the tongue.

| Drop in F2 at the start of the vowel, *t* and *s* averaged | Model | Measured |
| --- | --- | --- |
| short *a* | 470 Hz | 422 (for /æ/) |
| long *i* | 416 Hz | 437 |
| long *u* | 214 Hz | 268 |

The measurements are from 22 Jordanian speakers (Abudalbuh [2011](https://journals.ku.edu/kwpl/article/view/17445)). One value, how strongly the consonant pulls against its vowel, was chosen to come near all three. The vowels themselves came from Norlin.

No Arabic speaker has checked these rules or listened to a word.

**Navajo** (Diné Bizaad) comes from its standard spelling, which shows every sound, tone, and length.

- *b d g* are [p t k] without breath, *t k* are [tʰ kʰ], and *tʼ kʼ* are the ejectives [tʼ kʼ]. In the same way *dz j dl*, *ts ch tł*, and *tsʼ chʼ tłʼ* are [t͡s t͡ʃ t͡ɬ], [t͡sʰ t͡ʃʰ t͡ɬʰ], and [t͡sʼ t͡ʃʼ t͡ɬʼ].
- *ł* is [ɬ], *sh zh gh* are [ʃ ʒ ɣ], and *ʼ* is [ʔ]. A word that starts with a vowel in writing starts with [ʔ].
- Double vowels are long. Short *i* and *e* are [ɪ ɛ]. *ai ei oi ao* glide. A hook marks a nasal vowel.
- An accent marks a high tone, written [ɑ́], and no accent a low one, [ɑ̀]. A long vowel can fall, [ɑ̂ː], or rise, [ɑ̌ː].

We compared the rules with 989 words in Wiktionary, through WikiPron. The rules read 945 of them, and 92.5% have the same sounds and tones once differences of notation are set aside. Several others are slips in Wiktionary. An *n* that is a syllable of its own, as in *ńdaʼ*, is refused, because it has no gestures yet.

The rules leave out some known details. The breath of [tʰ kʰ] is rough, close to [x], and *gh* and *h* change with the vowel after them. No Navajo speaker has checked these rules or listened to a word.

**Māori** comes from its spelling, which shows every sound. A long vowel has a macron, or is written twice.

- *wh* is [f], *ng* is [ŋ], and *r* is [ɾ]. *p t k* have no breath. The model follows two men born about 1885. In a recording of a man born in that year, 6% of these stops had breath, against 88% for one born in 1972 (Harlow 2006, in [Wikipedia](https://en.wikipedia.org/wiki/M%C4%81ori_phonology)). For *wh* such early speakers also used other sounds, and [f] is today's.
- Two vowels share a syllable if the second is higher: *ai ae ao au ei eu oi ou*, also after a long vowel, as in *kāinga*. Researchers disagree on this list, so it is *ours*. Any other two vowels are two syllables.
- Stress looks at the last four beats of the word, where a long vowel or a gliding one has two. It takes the first long vowel, or else the first gliding one, or else the first short one, after Biggs and Bauer as described in Thompson and others ([2011](https://www.isca-archive.org/interspeech_2011/thompson11_interspeech.html)) and Harlow (2006). The prefix *whaka-* has no stress of its own.

Other prefixes, compounds, repeated words, and loans can have a different stress, and the rules do not know about them. We compared the sounds with 1,005 words in Wiktionary, through WikiPron. The rules read 992, and all but one agree once [f] and [ɸ] count as the same and *aa* as [aː]. That is a check of the spelling only, because Wiktionary marks no stress there.

**Yoruba** comes from its standard spelling, with all its marks.

- *p* is [k͡p] and *gb* is [ɡ͡b], with the lips and the back of the tongue closed at once. *ṣ* is [ʃ], *j* is [d͡ʒ], *y* is [j], and *ẹ ọ* are [ɛ ɔ].
- An *n* that ends a syllable makes its vowel nasal and is not sounded itself. After *m* and *n*, all vowels but *e* and *o* are nasal too.
- An accent marks a high tone, [á], a grave accent a low one, [à], and no mark the middle one, [ā]. Everyday writing often leaves the marks out. Then every tone comes out as mid.

We compared the sounds, without tones, with 3,825 words in Wiktionary, leaving out entries with sounds from other dialects. Wiktionary lists them without tone marks, so tones could not be compared. The rules read 3,683, and 92% agree. Many of the others are loans, or have an *n* that is a syllable of its own. That kind of *n* or *m*, as in *ǹjẹ́*, has no gestures yet, and is refused if it carries a tone mark.

No Māori or Yoruba speaker has checked these rules or listened to a word.

**Polish** comes from its spelling. We wrote the rules from general descriptions, mainly [Wikipedia](https://en.wikipedia.org/wiki/Polish_phonology).

| Rule | Example |
| --- | --- |
| *sz ż rz cz dż* are [ʂ ʐ ʐ ʈ͡ʂ ɖ͡ʐ], and *ś ź ć dź* are the softer [ɕ ʑ t͡ɕ d͡ʑ]. An *i* after *s z c dz n* makes them soft too | *siostra* [ˈɕɔs.tra] |
| In a run of stops and fricatives the last one decides the voice, and at the end of a word all lose it. *w* and *rz* follow the sound before them instead | *także* [ˈta.ɡʐɛ], *krzak* [kʂak] |
| *ą ę* are [ɔ ɛ] with a nasal before a stop, with a nasal glide before a fricative, and without a nasal before *l ł*. A last *ę* is [ɛ] | *gęba* [ˈɡɛm.ba], *szczęście* [ˈʂʈ͡ʂɛĩ̯ɕ.t͡ɕɛ] |
| *ł* is [w], and silent between consonants | *jabłko* [ˈjap.kɔ] |
| Stress is on the last syllable but one. It is one earlier in forms such as *robiliśmy*, and in a short list of words from Greek and Latin | *muzyka* [ˈmu.zɨ.ka] |

We compared the sounds, without stress and small differences in notation, with 148,662 words in Wiktionary, through [WikiPron](https://github.com/CUNY-CL/wikipron). 98% are the same. Many of the others are loans, such as *business*, or words in *-nia* that keep a [j], such as *harmonia*. We corrected some rules after an earlier comparison with the same words, so this is not an independent test.

**Georgian** comes from its spelling, in Georgian letters or in the national system of Latin letters. One letter is one sound, so there are few rules. They follow Shosted & Chikovani ([2006](https://doi.org/10.1017/S0025100306002659)) and [Wikipedia](https://en.wikipedia.org/wiki/Georgian_language).

- *p t k ts ch* have a puff of breath, and *p' t' k' q' ts' ch'* are ejectives.
- *v* is [f] next to a voiceless consonant. After one, some describe it as rounded lips instead, [ʷ].
- *b d g* at the end of a word are [pʰ tʰ kʰ]. Descriptions say this can happen. In Wiktionary it does in nearly every word.
- *q'* is a stop here, [qʼ]. Speakers also say it as a fricative or as [ʔ].
- Stress is on the first syllable. A light one, and not every linguist hears it (Borise [2019](https://lnborise.github.io/assets/Borise_PDA_GeorgianStress.pdf)).
- Any group of consonants can begin a word. Inside a word we split groups ourselves (*ours*). It changes the timing only a little.

We compared the sounds with 20,839 entries in Wiktionary, through [WikiPron](https://github.com/CUNY-CL/wikipron). 99.8% are the same. We counted [f], [v] and [ʷ] as one sound, and [x χ] and [qʼ χʼ] too, because Wiktionary writes *v*, *kh* and *q'* differently. We added the rule for the last *b d g* after a first comparison, which agreed in 92%, so this is not an independent test. Of 6,936 words that we tried, every one could be planned.

**Quechua** comes from its spelling. The model is called Quechua and is based on two southern varieties: sounds and vowels from Bolivia, and pitch from Cuzco, Peru. They are close relatives, but no single speaker sounds like this mix.

- *p t ch k q* come plain, with a puff of breath (*ph*), and as ejectives (*p'*). Spelling with three vowels (*sunqu*) and with five (*sonqo*) gives the same result.
- *i* and *u* are lowered to [e] and [o] next to *q qh q'*, also with *n r l s* or *y* in between.
- Plain *q* is a voiced [ʁ] after a vowel, *r*, or *l*, and a stop at the start of a word or after a nasal. Gallagher ([2022](https://doi.org/10.1017/S0025100322000135)) recorded eight speakers of South Bolivian Quechua. In her word list 60% of cases after a vowel were like [ʁ], 49% after a pause were stops, and 91% after a nasal were stops. Those last ones often have a voice, which we leave out.
- A stop that ends a syllable is a fricative, [x] or [χ], as in *llaqta* [ˈʎaχ.ta]. This rule, and [ʃ] for *ch* in *qhichwa*, are from general descriptions.
- Stress is on the last syllable but one, unless an accent shows another, as in *arí*.

We found no word list to compare with.

**Swahili** comes from its spelling, from general descriptions such as [Wikipedia](https://en.wikipedia.org/wiki/Swahili_language).

- *b d j g* are the implosives [ɓ ɗ ʄ ɠ], except in *mb nd nj ng*. In a study of five speakers from Tanzania and Kenya, four did this ([2019](https://doi.org/10.1121/1.5102013), abstract read).
- *mb nd nj ng nz mv* are one sound each, with a nasal start. *Ng'* is [ŋ].
- *m* before most other consonants is a syllable of its own, as in *mtoto* [m̩ˈtɔ.tɔ], and so is *n* in *nchi*. In *mbwa* it is too, because the word would otherwise have one syllable.
- Two vowels are two syllables, and stress is on the last syllable but one.

Of 305 words in Wiktionary, 93% have the same sounds. Nearly all the others write *aa* as one long vowel.

**Xhosa** comes from its spelling, from the table in [Wikipedia](https://en.wikipedia.org/wiki/Xhosa_language).

| Spelling | Sound |
| --- | --- |
| *c q x* | Clicks behind the teeth [k͡ǀ], at the ridge [k͡ǃ], and at the side [k͡ǁ] |
| *ch gc nc ngc nkc*, and the same with *q* and *x* | A click with breath [k͡ǀʰ], slack voice [ɡ͡ǀʱ], nasal [ŋ͡ǀ], nasal with slack voice [ŋ͡ǀʱ], and an ejective with a nasal start [ᵑk͡ǀʼ] |
| *p t k ts*, and *ph th kh ths* | Ejectives, and stops with breath |
| *bh d g dy*, and *b* | Slack voice [bʱ dʱ ɡʱ ɟʱ], and the implosive [ɓ] |
| *hl dl* | [ɬ ɮ] |
| *m* before most consonants | A syllable of its own, as in *umntu* [u.m̩.ⁿtʼu] |

*Tsh* can have breath or be an ejective, and the page offers both. The vowel before the last syllable is long. Spelling leaves out the tones. You can add them: *á* high, *à* low, *â* falling. Without them the word gets the plain melody of a statement, which is not how a speaker would say it. *Kr* has no gestures yet, and loans that end in a consonant are refused.

Of 859 words in Wiktionary 96% have the same sounds, tone and voice quality aside. Most of the others are *nkc nkq nkx*, which Wiktionary writes as nasals with a glottal stop, and *mv* and *mf*. As for Polish, we corrected some rules after an earlier comparison.

No speaker of Polish, Georgian, Quechua, Swahili, or Xhosa has checked these rules or listened to a word.

**Russian** uses spelling rules and a list. Spelling shows almost every sound once the stress is known, but not the stress. The list has 675,716 forms of words. For most of them [OpenRussian](https://github.com/Badestrand/russian-dictionary) marks the stress. [WikiPron](https://github.com/CUNY-CL/wikipron), a list made from Wiktionary, adds 119,085 more: those whose sounds our rules give with one place of stress only. Both are under CC BY-SA, and so is our file. `node text/build-ru.cjs` makes it.

| Rule | Example |
| --- | --- |
| A consonant is soft before *е ё и ю я ь*, and hard elsewhere. *ж ш ц* are always hard, and *ч щ й* always soft | *мат* [mat], *мать* [matʲ] |
| Without stress, *о* and *а* are [ɐ] right before the stress, at the start of a word, and beside another such vowel. Elsewhere they are [ə] | *молоко* [mə.ɫɐˈko] |
| Without stress, *е* and *я* after a soft consonant are [ɪ], but *я* in many endings is [ə] | *язык* [jɪˈzɨk], *няня* [ˈnʲæ.nʲə] |
| A stop or fricative has no voice at the end of a word, and takes the voice of the one after it. *в* does not pass on its own | *год* [ɡot], *отдых* [ˈod.dɨx] |
| *щ* is [ɕː], and so are *сч* and *зч* | *счастье* [ˈɕːæsʲ.tʲjɪ] |
| Some letters are silent or say something else | *солнце* [ˈson.t͡sə], *что* [ʂto], *его* [jɪˈvo] |

- [æ ʉ] are written for *а* and *у* between two soft consonants, and [ɵ] for *о* after one, as in Wiktionary.
- The rules follow Yanushevskaya & Bunčić ([2015](https://doi.org/10.1017/S0025100314000395)). A long consonant is short beside another one (theirs) and at the end of a word (*ours*).
- A loan can keep a hard consonant before *е*, as in *тест* [tɛst]. The list marks 3,455 such words, found with WikiPron.
- Two words with one spelling are both offered, as in *замок*, [ˈza.mək] “castle” and [zɐˈmok] “lock.” So are words where *е* may stand for *ё*.
- For a word that is not listed, every place of stress is offered, and the page says that it is a guess. `'` after a vowel sets the stress: *за'мок*.

We compared the rules with the 277,093 words that both lists have, given the stress. 96.9% have the same sounds, and 98.1% with the marked loans. The rules were corrected with the same list, so this is not an independent test. We left out length and some softness inside groups, which Wiktionary writes in more than one way. Most of the others are words made of two parts, where Wiktionary gives the first a weaker stress of its own, as in *медсестра*. We leave that out.

No Russian speaker has checked these rules or listened to a word.

**Hindi** uses spelling rules and a short list. Devanagari shows every sound but one: a consonant without a vowel sign has a short *a* [ə] after it, and that vowel is often silent.

| Rule | Example |
| --- | --- |
| The short *a* is silent at the end of a word, except after most groups that end in *y v r l m n* | *घर* [ɡʱəɾ], *राष्ट्र* [ɾaːʃ.ʈɾə] |
| Inside a word it is silent between two single consonants with a vowel on each side. We go from the end to the start | *लड़का* [ləɽ.kaː], *समझना* [sə.məd͡ʒʱ.naː] |
| It stays before a last syllable with short *i* or *u*, and those two are long at the end of a word | *शक्ति* [ʃək.t̪iː] |
| It is [ɛ] before *h* if no other vowel follows | *पहला* [pɛɦ.laː], *शहर* [ʃɛ.ɦɛɾ] |
| The dot (anusvara) is a nasal made where the next stop is. Before other sounds, and after a long front or *o* vowel before a voiceless stop, the vowel is nasal | *ठंडा* [ʈʰəɳ.ɖaː], *मैं* [mɛ̃ː] |
| *ज्ञ* is [ɡj], *ष* is [ʃ], and *ऋ* is [ɾɪ] | *ज्ञान* [ɡjaːn] |
| *ज़ फ़* are [z f]. *क़ ख़ ग़* are read as plain [k kʰ ɡ] | *ज़मीन* [zə.miːn] |

- The sounds follow Ohala ([1994](https://doi.org/10.1017/S0025100300004990)). The rule for the silent vowel is hers, and the exceptions to it are *ours*.
- Compared with 30,348 spellings in [WikiPron](https://github.com/CUNY-CL/wikipron), a list made from Wiktionary, the rules give a listed pronunciation for 95.2%. We wrote the exceptions with the same list, so this is not an independent test. The other 1,469 words are taken from it, under CC BY-SA. `node text/build-hi.cjs` makes the file.
- Most of these are words made of two parts, such as *लोकसभा*, where the vowel at the seam is silent, and forms in *-ओं*. A compound that is not in the list can come out wrong.
- In fast speech *यह* and *वह* are [jeː] and [ʋoː]. Type the IPA for those.

**Hawaiian** comes from its spelling, which shows every sound.

| Rule | Example |
| --- | --- |
| The ʻokina is [ʔ], and a line over a vowel makes it long | *ʻōlelo* [ˌʔoːˈle.lo] |
| *w* is [w] after *o* and *u*, and [v] elsewhere. Speakers vary | *Hawaiʻi* [haˈvai̯.ʔi] |
| *ai ae ao au ei eu iu oi ou* are one syllable. So are *āi āe āo āu ēi ōu* | *ʻāina* [ˈʔaːi̯.na] |
| The main stress falls on the syllable that holds the second beat from the end. A long vowel, or one that glides, has two beats | *aloha* [aˈlo.ha], *auwē* [ˌau̯ˈweː] |

- The rules follow Parker Jones ([2018](https://doi.org/10.1017/S0025100316000438)). In longer words spelling does not show the weaker stresses, as in *ʻelemakule*, so we mark only those on long and gliding vowels, and on the first of two short ones right before the main stress.
- Of 2,067 words in WikiPron, 2,062 have the same sounds, stress aside. Names with *r*, *s*, or *d* are refused.

No speaker of Hindi or Hawaiian has checked these rules or listened to a word.

**Tashlhiyt Berber** is spoken in southern Morocco. Any consonant can be the center of a syllable there, so a word can lack vowels, and even voice. Type Latin letters or Tifinagh.

| Rule | Example |
| --- | --- |
| *ḍ ṭ ṣ ẓ ṛ ḷ* are emphatic, *ɣ x* are [ʁ χ], *ḥ ɛ* are [ħ ʕ], *c j y* are [ʃ ʒ j]. A small ʷ rounds *k g q x ɣ* | *iẓi* [i.zˤi] |
| A letter written twice is one long consonant | *ttut* [tːut], *tidi* [ti.di], *tiddi* [tid.di] |
| A syllable begins with one consonant and ends in one or none. Only the first can begin without one. A long consonant at the edge of a word counts as one | *argaz* [aɾ.ɡaz] |
| The most open sounds are the centers: vowels, then *l r*, *m n*, voiced and voiceless fricatives, voiced and voiceless stops. The mark ̩ goes under a consonant that is a center | *tammnt* [tam.mn̩t], *tbdgt* [tb̩.dɡ̩t], *tftktstt* [tf̩.tk̩.ts̩tː] |
| A voiced stop or fricative loses its voice right before a voiceless consonant. Not at a center (*ours*), nor if long | *fiɣt* [fi.χt̩] |
| *r* is a tap [ɾ]. Long, or at a center, it is a trill (the second is *ours*) | *ẓr* [zˤr̩] |

- The sounds follow Ridouane ([2014](https://doi.org/10.1017/S0025100313000388)). The scale of openness is Dell and Elmedlaoui's, as he and Ridouane ([2008](https://shs.hal.science/halshs-00382862)) describe it. We have not read their own work.
- One word can often be divided in more than one way. The most open center decides first. In a tie, a division that begins with a bare stop loses, then the other centers count, then the number of consonants that end a syllable. This order is *ours*. It was set to give the divisions of Ridouane, a linguist and native speaker, and it gives all 44 that we took from his two papers, Hermes and others (2011), and Röttger and others (2012). So this is not an independent test. *idqqi* comes out as [i.tq̩.qi], which no source confirms.
- Of 485 words in [WikiPron](https://github.com/CUNY-CL/wikipron) without [ə], 452 have the same sounds. Most of the others are emphatic or rounded in a way that their spelling does not show, as in *aẓru*. The words it lists with [ə] are left out, because the letter *e* stands for no sound here.
- Emphasis spreads over the whole word here. Ridouane gives the syllable as its smallest reach and the word as its largest.
- In IPA, leave out all dots and marks to have syllables found for you, or give all of them.

No speaker of Tashlhiyt has checked these rules or listened to a word.

**K’iche’** is a Mayan language of Guatemala. Its towns differ. The model follows Chichicastenango, which has tense and lax vowels where some others have long and short ones. Type the standard spelling, with two dots on a lax vowel and an apostrophe for a glottal sound.

| Rule | Example |
| --- | --- |
| *i e a o u* are tense, and *ï ë ä ö ü* are lax [ɪ ɛ ə ɔ ʊ] | *chaj* [t͡ʃaχ] ashes, *chäj* [t͡ʃəχ] pine tree |
| *t’ k’ q’ tz’ ch’* are ejectives, *b’* is [ɓ], and *’* alone is a glottal stop. *x j r y* are [ʃ χ ɾ j] | *ch’ab’äl* [t͡ʃʼaˈɓəl] |
| Stress is on the last syllable. *-läj* stays outside it | *nab’e* [naˈɓe], *nïmläj* [ˈnəm.ləχ] |
| A lax vowel in an open syllable right beside the stress is dropped if a consonant comes before it. Tense vowels stay | *kümätz* [kmət͡s], *sänïk* [snək] |
| *ï* is [e] before a glottal stop and [ə] beside a nasal, and *ä* is [a] before a glottal stop | *b’ï’* [ɓeʔ], *nïm* [nəm] |
| A stressed vowel at the start of a word gets a glottal stop | *oj* [ʔoχ] |

- The letters, stress, and the values of *ï* follow Wood ([2020](https://elizabethawood.github.io/files/Wood2020.pdf), [2025](https://doi.org/10.1017/S0025100325100698)). She heard *ï* otherwise in four words, *tz’ï’*, *sqï’n*, *tï’t*, and *kïk’*, which are listed one by one. Some words vary from speaker to speaker.
- In the speech of eight people, lax vowels in such syllables were dropped over 90 percent of the time ([Wood 2025](https://doi.org/10.1017/S0025100325100765)). The model always drops them. The dropped vowels in the examples are from Campbell (1977), whom we know only through Wood.
- **Verbs are wrong in part.** Their stress is on the first tense or closed syllable of the stem. Spelling does not show what is a verb, so the model treats them as other words. One case it does catch: a lax vowel at the end of a word is an ending of verbs and is never stressed.
- The [ʔ] inside a word like *pö’t* is made as a partial closing. In Wood’s recordings such vowels were creaky, or dipped in loudness, or sounded plain, and almost never stopped. The model has the dip, and before a voiceless consonant also [creaky voice](creak.md). A vowel with a glottal stop after it at the end of a word, as in *ja’*, was creaky in most recordings. In the model it turns creaky, and then the folds close.
- *b’* is always drawn inward here, as is usual ([Bennett and others](https://people.ucsc.edu/~rbennett/resources/papers/pdfs/Bennett%20et%20al%20%28to%20appear%29%20-%20Glottalized%20stops%20and%20affricates%20in%20Eastern%20Mayan%20languages.pdf)). Speakers vary, and in casual speech *b’* and *q’* can be just a glottal stop.

No speaker of K’iche’ has checked these rules or listened to a word.

**Mohawk** (Kanien’kéha’) is an Iroquoian language of Quebec, Ontario, and New York. Its spelling shows almost every sound. Type *y* as in the west or *i* as in the east.

| Rule | Example |
| --- | --- |
| *t k* are [d ɡ] before a vowel or [j], and [t k] elsewhere. *th kh* before a vowel have a puff of breath, and *kw* is [ɡʷ] | *kaná:ta’* [ɡaˈnǎː.daʔ] town |
| *tsi tsy ty* are [d͡ʒ], and *ts* before other vowels is [d͡z] | *otsikhè:ta’* [o.d͡ʒiˈkʰêː.daʔ] sugar |
| *en on* are the nasal vowels [ʌ̃ ũ], unless a vowel follows | *akwé:kon* [aˈɡʷěː.ɡũ] all |
| *s* is [z] before a vowel, at the start of a word or after a vowel | *sakón:ne* [zaˈɡũ̌ː.ne] |
| *á* is short and high, *á:* long and rising, *à:* long and falling. The accent also shows the stress | *onón:ta’* [oˈnũ̌ː.daʔ] mountain, *onòn:ta’* [oˈnũ̂ː.daʔ] milk |
| A glottal stop that ends a word of two or more syllables can be said or not. Both are offered, the one as written first | *kátshe’* [ˈɡáts.heʔ] or [ˈɡáts.he] bottle |

- The rules follow Renard ([2023](https://www.wailconference.org/proceedings)) and the [Kanien’kéha language profile](https://languageprofiles.ca/home/kanienkeha/) (McFadden, Ozburn, Renard & Venegas Guillen 2025).
- **The last glottal stop.** Some speakers no longer say it, and some materials leave it out. We always write it, because other forms of a word depend on it, such as those with a suffix. In the [Kanien’kéha language profile](https://languageprofiles.ca/home/kanienkeha/), *otsikhè:ta’* “sugar” has it again in *teketsikhe’táhrhos* “I coat it with sugar.” Renard mostly did not hear it. We found no source for it in a few of the words of the [sound charts](../charts/index.html), which are as they were.
- **Dialects.** *r* is [ɾ] as in the east. In the center it is [l], and in the west usually [ɻ]. *tsi* is [d͡ʒ] as in the west and center. In the east it is [d͡z].
- **Without an accent** in what you type, the vowel before the last is stressed. It is high before two consonants or *h*, and rising elsewhere. The same rule holds for most words, but it cannot know which vowels should fall.
- **Where syllables divide is ours.** A short high accent stands before two consonants, as if the first closed the syllable, so they are split here. Renard argues that both start the next syllable.
- A vowel before a glottal stop is [creaky](creak.md), as Renard describes. The short [n] that the paper reports between a nasal vowel and a stop is left out.

No speaker of Mohawk has checked these rules or listened to a word.

**Indonesian** comes from its spelling, except for one letter: *e* is [e] in some words and [ə] in most.

| Rule | Example |
| --- | --- |
| *e* is [ə] unless a list says [e]. Typing *é* makes it [e] | *belum* [bəˈlʊm] not yet, *becak* [ˈbe.t͡ʃaʔ] pedicab |
| *c j ny ng sy kh* are [t͡ʃ d͡ʒ ɲ ŋ ʃ x] | *nganga*, *syarat* [ˈʃa.ɾat̪̚] condition |
| *p t* that close a syllable are not released, and *k* is a glottal stop at the end of a word | *babat* [ˈba.bat̪̚] tripe |
| *i u e o* are [ɪ ʊ ɛ ɔ] in a last syllable that ends in a consonant. The vowel before changes too if both are high or both are mid | *kucing* [ˈkʊ.t͡ʃɪŋ] cat, *bobot* [ˈbɔ.bɔt̪̚] weight |
| *b d g* that close a syllable lose their voice | *murid* [ˈmʊ.ɾɪt̪̚] student |
| A glottal stop keeps two *a* apart, and *ke- se-* from a vowel | *maaf* [ˈma.ʔaf] sorry, *keenam* [kə.ʔəˈnam] sixth |
| *ai au oi* at the end of a longer word glide | *pantai* [ˈpan.t̪ai̯] beach |
| The syllable before the last stands out, or the last if that one has [ə] | *bahasa*, *benar* [bəˈnar] correct |

- The rules follow Soderberg & Olson ([2008](https://doi.org/10.1017/S0025100308003320)), who describe one man from Central Java. He mostly has a trill for *r* and sometimes a tap. Here it is a tap before a vowel inside a word, and a trill elsewhere.
- The list has 3,069 of 17,088 words of [WikiPron](https://github.com/CUNY-CL/wikipron), made from Wiktionary under CC BY-SA. They are those with [e], or with a last *ai* or *au* that is two vowels. Where Wiktionary has both, both are offered: *teras* with [e] is “porch,” and with [ə] “heartwood.” It sometimes disagrees with itself from word to word. A word that is not listed gets [ə].
- **Prefixes are guessed.** A word with *ke-* or *se-* before a vowel gets a glottal stop, unless it is short. *di-* before a vowel gets none, although it should.
- Recent studies conclude that Indonesian has no word stress (Athanasopoulou and others [2021](https://doi.org/10.1017/S0022226721000141), of which we have read the abstract). So the mark [ˈ] changes only the [pitch](pitch.md) here, and no vowel gets longer from it.

No speaker of Indonesian has checked these rules or listened to a word.

**Tagalog**, the base of Filipino, has a simple spelling that hides two things: which syllable is stressed, and whether the word ends in a glottal stop. Both can change the word. Dictionaries show them with accents, and you can type those.

| Rule | Example |
| --- | --- |
| *á* is stressed. *à* ends the word in a glottal stop, with stress on the syllable before. *â* is both | *bása* [ˈba.sa] read, *batà* [ˈba.t̪aʔ] child, *basâ* [baˈsaʔ] wet |
| Without accents, a list decides. It can offer several words | *basa*, *bata*, *puno* |
| A word that is not listed gets stress on the second-last syllable if that is open, or else on the last | *asawa* [ʔaˈsa.wa] spouse, *umaga* [ʔuˈma.ɡa] morning |
| No syllable begins with a vowel. A glottal stop fills the gap | *babáe* [baˈba.ʔɛ] woman |
| *ng* is [ŋ], also at the start. Alone, *ng* is [naŋ], and *mga* is [maˈŋa] | *ngitî* [ŋiˈt̪iʔ] smile |
| *ts* is [t͡ʃ], *dy* and *j* are [d͡ʒ], *sy* is [ʃ], *ny* is [ɲ] | *tsinelas* [t͡ʃiˈnɛ.las] slippers, *dyip* [d͡ʒip̚] jeepney |
| *i* and *u* without stress glide before another vowel after a consonant | *kuwento* [ˈkwɛn.t̪o] story |
| *e* is [ɛ]. *o* is [o] in the last syllable and [ɔ] before it | *kotse* [ˈkɔ.t͡ʃɛ] car |
| *p t k* that close a syllable are held and not released | *salamat* [saˈla.mat̪̚] thanks |

- The list has the accents of 13,945 words, out of 25,716 in [WikiPron](https://github.com/CUNY-CL/wikipron), made from Wiktionary under CC BY-SA. The rest follow the rules already. 2,937 of 35,667 entries did not fit their spelling and are left out. Where a spelling is several words, the order is the list’s, except for about 30 everyday words that we put first, such as *batà*.
- We wrote the rules from general descriptions and compared them with that list.
- That a last stop is held is also what the figure of Zuraw & Roca ([2025](https://doi.org/10.1017/S0952675725000041), Figure 1) shows, for one speaker.
- Left out: *d* that turns into *r* between words, [x] or [h] for *k* in fast speech, and [ts] for *ts*, which some speakers have.
- No language user or expert has checked these words or listened to one.

**Kabardian** is a Circassian language of the Caucasus, and many speakers live in Turkey. The model follows speech from there, which Gordon & Applebaum ([2006](https://doi.org/10.1017/S0025100306002532)) recorded. The input is the standard Cyrillic spelling used in Russia. The rules from letters to sounds are *ours*, checked against the words and sounds of that paper. It prints words in IPA only, so the spellings of its words are ours too.

| Rule | Example |
| --- | --- |
| *э* is [ɐ], *ы* is [ə], and *а* is the long [aː] | *псэ* [psɐ] life, *псы* [psə] water, *напэ* [ˈnaː.pʰɐ] face |
| After a consonant *и е о у* are long [iː eː oː uː]. So are *ый эй эу ыу* | *псори* [ˈpsoː.ɾiː] all |
| At the start or after a vowel *е и* begin with [j], *у* with [w]. *я ю ё* always begin with [j] | *ятӏэ* [ˈjaː.tʼɐ] dirt, *унэ* [ˈwə.nɐ] house |
| *ӏ* alone is [ʔ], and after a letter it makes an ejective, also of a fricative | *пӏалъэ* [ˈpʼaː.ɬɐ] date, *мафӏэ* [ˈmaː.fʼɐ] fire |
| *у* after *г гъ к къ кхъ кӏ х хъ ӏ* rounds the consonant. With no vowel letter after it comes [ə] | *къуэ* [qʷʼɐ] son, *гу* [ɡʷə] heart |
| *къ* is the ejective [qʼ], and *кхъ* has breath, [qʰ] | *къалэ* [ˈqʼaː.lɐ] city, *кхъуэ* [qʷʰɐ] pig |
| *п т к* have breath, but not before another stop or fricative or at the end of a word | *пасэ* [ˈpʰaː.sɐ] early |
| *дж* is [ɡʲ] and *кӏ* is [kʲʼ]. *х* is [ç], *ху* [xʷ], *хъ* [χ], *хь* [ħ], *г* [ʝ], and *лъ* [ɬ] | *джанэ* [ˈɡʲaː.nɐ] shirt, *кӏапсэ* [ˈkʲʼaːp.sɐ] rope |
| *ш* and *щ* are both [ʃ]. Speakers in Russia keep them apart | *шы* horse and *щы* three, both [ʃə] |

Stress goes to the last syllable if it has a long vowel or ends in a consonant, and otherwise to the one before it (Applebaum & Gordon ([2007](https://icphs2007.de/conference/Papers/1279/1279.pdf))). Some endings do not count, such as *-р*. Put a hyphen before one, as in *хьэнтхъупсы-р* [ħɐntˈχʷəp.səɾ] soup. An accent that you type goes before the rule.

- *гу* is the stop [ɡʷ] at the start of a word, and softer, [ɣʷ], between vowels, as the paper says. After a consonant we write [ɡʷ] (*ours*).
- *к* without another letter and *ч* are in loanwords. The paper does not have them, so [kʰ] and [t͡ʃʰ] are *ours*.
- The paper writes the ejective of *щӏ* as [ɕʼ] in some places and as [ʃʼ] in others. We write [ʃʼ].
- Two consonants in the middle of a word are split between the syllables (*ours*). Groups of up to three begin words.
- Left out: the short vowels are rounder or further back beside rounded and back consonants, and the breath of [qʰ] often sounds like [χ]. Ejective fricatives sometimes begin with a short closure.

No language user or expert has checked these words or listened to one.

**Armenian** is Eastern Armenian as in Yerevan, typed in the reformed spelling of Armenia. Sounds, syllables, and stress follow Seyfarth and others ([2024](https://doi.org/10.1017/S0025100323000130)). Western Armenian, spoken by much of the diaspora, has other sounds for many letters, and the page does not have it.

| Rule | Example |
| --- | --- |
| Three kinds of stops and affricates: voiced *բ դ գ ձ ջ*, plain *պ տ կ ծ ճ*, and with breath *փ թ ք ց չ* | *դուռ* [dur] door, *տուն* [tun] house, *թութ* [tʰutʰ] mulberry |
| *ե* and *ո* begin with [j] and [v] at the start of a word. So does *ե* after another vowel | *երեխա* [je.ɾeˈχɑ] child, *ոսկի* [vosˈki] gold |
| Consonants that cannot stand together get an [ə] that is not written | *խնձոր* [χənˈd͡zoɾ] apple, *վկա* [vəˈkɑ] witness |
| *ս շ զ ժ* and a stop can begin a word without it | *ստանալ* [stɑˈnɑl] receive |
| *բ դ գ ձ ջ* after *ր* have breath instead of voice | *մարդ* [mɑɾtʰ] person |
| A voiced sound loses its voice before a voiceless one, and *ն* before *կ գ ք* is [ŋ] | *մենք* [meŋkʰ] we |
| *ռ* is the rolled [r], and *ր* the tap [ɾ] | *ծառ* [t͡sɑr] tree, *քար* [kʰɑɾ] stone |

Stress is on the last vowel that is not [ə].

Spelling does not show everything. In many words a voiced letter stands for a sound with breath, such as *աղջիկ* [ɑχˈt͡ʃʰik] girl, and nothing tells where a loan keeps its first two consonants together. We compared the rules with 17,897 words of Wiktionary, through [WikiPron](https://github.com/CUNY-CL/wikipron). They give the listed pronunciation for 82%. The other 3,215 are in `text/armenian.js`, made by `node text/build-hy.cjs`, under CC BY-SA. We wrote the rules with the same list in view, so this is not an independent test.

- We write [ɑ e o] for vowels that vary in Yerevan. Voiced stops there are often breathy. We write them plain.
- *Պ տ կ* at the end of a word can be ejectives, as in some recordings of the paper. The model gives them a small release.
- A word such as *քսան* [kʰəˈsɑn] twenty can lose its [ə]. We keep it.
- Left out: weaker stress on the first syllable, fricative forms of *ր*, and words without stress, such as the forms of “to be,” which get stress here.

No language user or expert has checked these words or listened to one.

**Triqui** is the language of San Martín Itunyoso in Oaxaca, typed in the spelling of DiCanio and Cruz Martínez. Sounds, tones, and spelling follow DiCanio ([2010](https://doi.org/10.1017/S0025100310000034)). Other Triqui towns have other tones and spellings.

| Rule | Example |
| --- | --- |
| *j* at the end is [h], and *h* is a glottal stop, at the end or between vowels | *síj* [sih˦] arrive, *tanh* [tə̃ʔ˧] corncob |
| *n* at the end makes the vowel nasal. Nasal *a* is [ə̃] | *man* [mə̃˧] that, *chrun* [ʈ͡ʂũ˧] tree |
| Two letters for a long consonant, only in words of one syllable | *ttanj* [tːə̃h˧] spine, *cchuj* [t͡ʃːuh˧] egg |
| *ch* is [t͡ʃ], *chr* [ʈ͡ʂ], *x* [ʃ], *b* [β], *y* [j] | *chrinj* [ʈ͡ʂĩh˧] spiny plant, *béj* [βeh˦] beat |
| *nd* and *ng* begin with a nasal | *nga* [ᵑɡa˧] cloud |
| *h* before *m n b y l nd ng* starts that sound with creaky voice | *chuhba* [t͡ʃu˧.ˀβa˧] |
| *i* and *u* of the last syllable are nasal after *m* and *n*. A nasal vowel makes *a i u* before it nasal too, if nothing or only [ʔ β j] stands between | *kàhànj* [kə̃˨.ʔə̃h˨] four |

| Tone | Written | Example |
| --- | --- | --- |
| ˦ | *á* | *bbé* [βːe˦] hair |
| ˧ | *a* | *nne* [nːe˧] plow |
| ˨ or ˩ | *à* | *nnè* [nːe˨] lie, [nːe˩] naked |
| ˦˧, ˧˨, ˧˩ | *áa*, *aa*, *aà* | *líi* [li˦˧] small, *nnee* [nːe˧˨] water, *nneè* [nːe˧˩] meat |
| ˧˥, ˩˧ | *aáj*, *àaj* | *yoój* [joh˧˥] forehead, *yòoj* [joh˩˧] light |

The spelling has one sign, *à*, for two tones, so the page offers both. A syllable before the last one gets only a level tone. We checked the rules with 74 words, nearly all from the paper. They give the printed form for 71. The other three are *ahníj* and *ahmij*, where the paper prints a plain [i] after a nasal although its text says such an [i] is nasal, and *ahyoh*, printed with a last [h] although it is spelled with the letter for [ʔ].

- “We” is an ending on the verb: *-néh* with you, and *-únj* without you (DiCanio ([2016](https://www.acsu.buffalo.edu/~cdicanio/pdfs/DiCanio_2016.pdf))). The accents are our spelling of its tones.
- Left out: the sound [cn] of *cnákinj*, opossum, [ð ɣ ɣʷ], each in one native word, and the trilled and voiceless forms of [ɾ].
- Long stops often have a short breath before them, 37 ms in 68 percent of cases. The model leaves it out.

No language user or expert has checked these words or listened to one.

**Mapudungun** is the language of the Mapuche, in Chile and Argentina, typed in the spelling of Zúñiga (2001), with *sh* added. Sounds follow Sadowsky and others ([2013](https://doi.org/10.1017/S0025100312000369)), who describe Isla Huapi in the south. Other regions have other sounds, and many people write with other alphabets.

| Rule | Example |
| --- | --- |
| *t' n' l'* are made at the teeth: [t̪ n̪ l̪] | *füt'a* [ˈfɘ.t̪ɐ] husband, *mün'a* [ˈmɘ.n̪ɐ] cousin |
| *t n l* are made behind them | *füta* [ˈfɘ.tɐ] elderly person |
| *ch* is [t͡ʃ], *tr* [ʈ͡ʂ], *sh* [ʃ], *d* [θ], *g* [ɣ], *r* [ʐ], *y* [j] | *trafon* [ʈ͡ʂɐˈfon] shatter, *rayen* [ʐɐˈjen] flower |
| *ñ* is [ɲ], *ng* [ŋ], *lh* [ʎ] | *tranga* [ˈʈ͡ʂɐ.ŋɐ] jaw, *lhufu* [ˈʎʊ.fʊ] depth |
| *i e a o u ü* are [ɪ e ɐ o ʊ ɘ] | *korü* [ˈko.ʐɘ] soup |
| A last syllable that ends in a consonant has the stress | *makuñ* [mɐˈkʊɲ] cape |
| In other words of three or more syllables the one before the last has it | *mawida* [mɐˈwɪ.θɐ] mountain |

Words of two syllables that end in a vowel vary, and the page offers both. Listeners put the stress of such words on the first syllable in about 6 of 10 cases, so that one comes first (Molineaux ([2017](https://doi.org/10.1177/0023830916628899))). An accent, which the spelling does not have, sets the stress by hand.

- *Iñchiñ* is “we.”
- Left out: [k ŋ ɣ] move forward in the mouth before [ɪ e], and a last [l] or [l̪] can lose its voice.
- The paper also hears a second, weaker stress in words of four or more syllables. Molineaux finds no sign of one in simple words, so we leave it out.
- The apostrophe can also be typed as ’. A syllable has at most one consonant before its vowel and one after it, so Spanish loans with other shapes do not work.

No language user or expert has checked these words or listened to one.

**Dinka** is spoken in South Sudan. We follow the dialect of Luanyjang, as described by Remijsen & Manyang ([2009](https://doi.org/10.1017/S0025100308003605)). Other dialects have other lengths and tones.

| Rule | Example |
| --- | --- |
| *th dh nh* are made at the teeth: [t̪ d̪ n̪] | *thǎaal* [t̪ǎːːl] cooked, *nhòm* [n̪òm] head |
| *ny* is [ɲ], *ŋ* or *ng* [ŋ], *c* [c], *j* [ɟ], *y* [j] | *nyǎaal* [ɲǎːːl] girl, *jä̌l* [ɟǎ̤l] guest |
| *ɣ* is [ɦ] before *i e ɛ*, and elsewhere a weak sound at the soft palate, [ɣ̞] | *ɣǎal* [ɣ̞ǎːl] cough |
| One, two, or three letters for a short, half long, or long vowel | *cól* [cól] mouse, *cǒol* [cǒːl] charcoal, *còool* [còːːl] its plural |
| Two dots for breathy voice | *ròoor* [ròːːr] forest, *rö̀oor* [rò̤ːːr] men |
| *u* is always breathy, and *ɛ* is never short | |
| *à á ǎ â* for a low, high, rising, or falling tone | *ròok* [ròːk] kidney, *róok* [róːk] kidneys |

Dinka spelling does not mark tone and has two lengths, not three. The accents and the third letter are our additions, after the paper. A word without an accent could have any tone, so the page offers all four.

- *Ɣòok* is “we.” When it is not stressed the first sound is dropped.
- The paper writes the first sound of *ɣòok* as [ɰ]. We use our nearest sound, [ɣ̞].
- A syllable begins with one consonant, and *w* or *y* can follow it. It ends in at most one, and *b dh d j g* do not end it.
- Only the last syllable has a tone. One before it can be high, which the last tone decides. The model leaves it in the middle (*ours*).
- Left out: last stops can stay closed, last [l r m n] can be very short, and [p t c k] can weaken between vowels.

No language user or expert has checked these words or listened to one.

**Mongolian** here is Halh, the dialect of Ulaanbaatar. Type Cyrillic, or the same word in Latin letters: *kh* for *х*, *ts* for *ц*, *ch* for *ч*, *sh* for *ш*, *ö* for *ө*, *ü* for *ү*.

| Rule | Example |
| --- | --- |
| *п т к ц ч* have breath: [pʰ tʰ kʰ t͡sʰ t͡ʃʰ]. *б д з ж* have none: [p t t͡s t͡ʃ] | *тос* [tʰɔs] oil, *дотор* [tɔtʰər] inside |
| *б* is [b] inside and at the end of a word | *хялбар* [xʲaɮbər] easy |
| *л* is [ɮ], and [ɬ] before a voiceless sound with breath | *тал* [tʰaɮ] steppe, *алт* [aɬtʰ] gold |
| *г* is [ɢ] before *а о у я ё ы*, and elsewhere [ɡ] | *бага* [paɢ] small, *баг* [paɡ] team |
| *н* is [ŋ] at the end of a word and before *г к х*. Before a silent vowel it is [n] | *хүн* [xuŋ] person, *хана* [xan] wall |
| *ь* makes the consonant before it soft, and so does *и* in words with *а о у* | *морь* [mɔrʲ] horse |
| *о у* are [ɔ ʊ], and *ө ү* are [ɵ u]. Double letters are long, and *өө* is [oː] | *уул* [ʊːɮ] mountain, *өөр* [oːr] other |
| *ай* is [æː], *эй* [eː], *ий* and *ы* [iː] | *сайн* [sæːŋ] good |
| A short vowel after the first syllable is weak, [ə], and at the end of a word it is silent | *монгол* [mɔŋɢəɮ] |

- *Бид* is “we.”
- Many speakers now say *у* and *ө* alike or nearly so (Ueta ([2021](https://doi.org/10.14943/97224))). The model keeps them apart.
- The first sound of *гэр*, and *б* inside a word, are often weaker than stops. The model keeps the stop.
- Weak vowels can vanish in real speech, and Mongolian can have several consonants at the end of a syllable. The model says every weak vowel inside a word.
- A few borrowed words keep full vowels that these rules weaken.

No speaker of Mongolian has checked these rules or listened to a word.

**Guaraní** here is the language of Paraguay, in its standard spelling.

| Rule | Example |
| --- | --- |
| Stress is on the vowel with an accent, or else on the last one with a tilde, or else on the last vowel | *óga* [ˈoɣ̞a] house, *tupa* [tuˈpa] bed |
| *y* is [ɨ] | *yvy* [ɨˈʋɨ] earth |
| A tilde marks a nasal vowel | *tupã* [tũˈpã] god |
| *mb nd ng* are one sound each: [ᵐb ⁿd ᵑɡ] | *mbarakaja* [ᵐbaɾakaˈd͡ʒa] cat |
| *ch* is [ʃ], *j* [d͡ʒ], *v* [ʋ], *g* [ɣ̞], *r* [ɾ], *rr* [r] | *jasy* [d͡ʒaˈsɨ] moon |
| *gu ku* before a vowel are [ɣʷ kʷ], and *hu* is [hw] | *aguara* [aɣʷaˈɾa] fox |
| *’* is [ʔ] | *mba’e* [ᵐbaˈʔe] thing |
| *i* and *u* after a vowel with an accent end its syllable | *mba’éichapa* [ᵐbaˈʔei̯ʃapa] how |

**Nasal sounds spread.** A nasal vowel, *m n ñ g̃*, or *mb nd ng* turns every vowel before it nasal, up to a stressed vowel that is not. A stressed nasal vowel also changes those after it. A vowel right after *m n ñ g̃* is nasal. So *kuña* is [kũˈɲã] and *ñe’ẽ* is [ɲẽˈʔẽ].

- Guaraní has two words for “we”: *ñande*, with the listener, and *ore*, without.
- In nasal words [ɾ ʋ ɣ̞] are nasal too. The model keeps them as they are, and says *g̃* as [ŋ], which is firmer than in real speech.
- *J* varies between speakers, from a stop like [ɟ] to a glide.
- Spanish words that end in a consonant are refused.

No speaker of Guaraní has checked these rules or listened to a word.

**Basque** here is Mixean, from the east of the French Basque Country. Type standard spelling, or the eastern letters *ü ph th kh*, which standard spelling leaves out.

| Rule | Example |
| --- | --- |
| Stress is on the second-to-last syllable, unless an accent shows another | *gizon* [ˈɡison] man, *alhabá* [alhaˈβ̞a] the daughter |
| *z tz* are [s t͡s], with the blade of the tongue | *atzo* [ˈat͡so] yesterday |
| *s ts* are [s̺ t͡s̺], with the tip, farther back | *atso* [ˈat͡s̺o] old woman |
| *x tx* are [ʃ t͡ʃ], and *j* is [ʒ] | *etxe* [ˈet͡ʃe] house, *jan* [ʒan] eat |
| *ph th kh* have breath | *ethorri* [eˈtʰori] come |
| *tt dd ll ñ* are [c ɟ ʎ ɲ] | *onddo* [ˈonɟo] mushroom |
| *b d g* soften after a vowel, or after *r s z l*, but *d* stays a stop after *l* | *lagun* [ˈlaɣ̞un] friend |
| *s z x* have voice before a voiced consonant | *esne* [ˈez̺ne] milk |
| *r* is [ɾ], and *rr* is [r] | *gorri* [ˈɡori] red |
| *i u* after *a e o* end the syllable | *lau* [lau̯] four |

The stress rule and several examples are in Egurtzegi ([2025, slides](https://egurtzegi.github.io/static/files/2-Zuberoan&Mixean.pdf)). That source says some words have stress on the last syllable, such as plurals in *-ek*. Spelling does not show which, so write an accent.

- Egurtzegi and others ([2024](https://doi.org/10.1017/S0025100324000045)) found that [s̺] and [ʃ] are not reliably apart in Mixean, while the blade [s] is apart from both. The model gives [s̺] the shape of its [ʂ].
- The sounds of *in il* between vowels are not changed, as they are in the south.
- The nasal [h̃] of the east is said as [h].
- Standard spelling shows no breath, so *etorri* typed without *h* has none.

No speaker of Basque has checked these rules or listened to a word.

**Nahuatl** here is Balsas Nahuatl of San Agustín Oapan, in Guerrero, Mexico. In most villages nearby, a syllable can end in [h] or [ɦ]. Oapan lost that sound inside words, and a high tone took its place. Type the *h*, and the rules place the tone. They follow Guion, Amith, Doty & Shport ([2010](https://doi.org/10.1016/j.wocn.2009.03.006)) and a conference [abstract by Amith](https://bpb-us-w2.wpmucdn.com/campuspress.yale.edu/dist/4/1207/files/2015/10/Amith_SSMCA-1m6684e.pdf).

| Rule | Example |
| --- | --- |
| *tl ts ch x kw y* are [t͡ɬ t͡s t͡ʃ ʃ kʷ j]. A line or a colon marks a long vowel | *kwexomatl* [kʷeˈʃomat͡ɬ] wooden tray |
| The older spelling works too: *hu uh* are [w], *cu uc* [kʷ], *qu* [k], *c z* [s] or [k], *j* [h] | *nahuatl* [ˈnawat͡ɬ] the language |
| Stress is on the second-to-last syllable | *tlapechtli* [t͡ɬaˈpeʃt͡ɬi] bed |
| *h* at the end of a syllable is lost. The syllable before it gets a high tone | *kamohtli* [kámoˈt͡ɬi] sweet potato |
| If *h* ends the first syllable, that syllable gets the tone | *kwehtomatl* [kʷétoˈmat͡ɬ] pillow |
| A high tone just before the stressed syllable moves stress to the last syllable | both of these |
| A long vowel keeps its stress all the same | *ahmōlli* [áˈmoːɬli] jujube tree |
| *k* and *w* before a consonant are [h] | *chikiwtli* [t͡ʃiˈkiht͡ɬi] basket |
| *l* before a consonant or at the end is [ɬ], and *w* at the end is [ç] after *e i* | *pilisāl* [piˈlisaːɬ] blanket |
| *ts ch* before a consonant that stops the air are [s ʃ], and *n* before *p k* is [m ŋ] | *ātēnpan* [aːˈteːmpan] river’s edge |

*H* at the end of a word stays. These rules give the printed form of every Oapan word we tried from Tables 2 to 4, except *wood chopper*, where *kwa* has become *ko*.

- The tone is not always where the rule puts it. An accent places it by hand, and then the rule is not used. The pronouns have two high vowels: *náwá* I, *tṓméh* we ([Amith 2006](https://listserv.linguistlist.org/pipermail/nahuat-l/2006-February/003114.html)).
- A word with *h* in two syllables gets one tone, before the first, as in *ōtlakwahtahsikeh* [oːt͡ɬákʷataˈsikeh]. Other such words may have two.
- [ç] after *i*, [h] for a last *w* after *a o*, and keeping *ts ch* before *m n l w y* are *ours*. The study has *ch* before *w* only.
- Some verb forms lose a *k* between vowels in Oapan, and doubled syllables change their tone and length. The rules do neither. Type such words as they are said.

No speaker of Nahuatl has checked these rules or listened to a word.

**Tamil** is written one way and spoken another. These rules give the Tamil of conversation. They follow Balasubramanian ([1972](http://hdl.handle.net/1842/23695)), a description of the writer’s own speech, which is that of a Brahmin (Iyer) community. Other speakers differ. Type Tamil letters or Latin ones.

| Rule | Example |
| --- | --- |
| A single stop is breathy or tapped between vowels: *p t ṭ k c* are [β ð ɽ ɦ ɕ] | முகம் *mukam* [moɦʌ̃] face |
| *k* is [j] there before *i* | |
| A stop after a nasal is voiced | தம்பி *tambi* [t̪ambɪ] younger brother |
| A double stop is long and has no voice | பத்து *pattu* [pat̪t̪ɨ] ten |
| *R* written twice is [t̪t̪], and *nR* is [nn] in the last syllable | காற்று *kāRRu* [kaːt̪t̪ɨ] wind |
| *i u* of a first syllable are [e o] before one consonant and *a* or *ai* | குடை *kuḍai* [koɽɛ] umbrella |
| *i e* of a first syllable are [ɨ ə] before a consonant with the tongue tip curled back | எட்டு *eṭṭu* [əʈʈɨ] eight |
| A word does not begin with *e* or *o*. It gets a [j] or [w] | இலை *ilai* [jɛlɛ] leaf |
| *u* of a later syllable is [ʊ] after a rounded vowel and [ɨ] elsewhere | பூட்டு *pūṭṭu* [puːʈʈʊ] lock |
| *a* of a later syllable is [ə], and *ai* is [ɛ] | |
| A vowel and *m* or *n* that end a longer word become one vowel through the nose | மரம் *maram* [maɾʌ̃] tree |
| The plural ending *-kaḷ* and *avaḷ* lose their *ḷ* | நாங்கள் *nāngaḷ* [naːŋɡə] we |

Words that end in *r*, and short words of a vowel and one consonant, get a vowel at the end: ஊர் *ūr* [uːɾʊ] town. Tamil letters do not show whether a stop that begins a word has a voice. Latin letters do: *baayam* fear. A capital that begins a word is read as a small letter, so write *ḍ* there, not *D*.

- The thesis drops some short vowels inside longer words, and adds a vowel after a last *l n y* in some. The rules do neither.
- There are two words for *we*. *Nāma* includes the listener and *nāngaḷ* does not ([Universal Dependencies](https://universaldependencies.org/ta/features.html), which gives the written forms).
- [õː] at the end of a word, for written *-ōm*, is *ours*.
- Some loanwords keep the letters’ sounds, and the rules may change them.

No language user or expert has checked these rules or listened to a word.

**Haitian Creole** has a spelling that shows its sounds closely. The sounds follow the [APiCS survey of Haitian Creole](https://apics-online.info/surveys/49), which describes people who speak only Creole, and the spelling follows [Wikipedia’s account](https://en.wikipedia.org/wiki/Haitian_Creole).

| Spelling | Sound | Example |
| --- | --- | --- |
| *è ò ou* | [ɛ ɔ u] | *nou* [nu] we |
| *an en on* before a consonant or at the end | [ã ɛ̃ ɔ̃] | *lanmè* [lãˈmɛ] sea |
| *an en on* before a vowel | [an en on] | *anana* [a.naˈna] pineapple |
| *àn èn òn* | [an ɛn ɔn] | *pàn* [pan] breakdown |
| *ann enn onn* | [ãn ɛ̃n ɔ̃n] | *grenn* [ɡɣɛ̃n] seed |
| *oun* inside a word, and at its end | [ũ], [un] | *oungan* [ũˈɡã] vodou priest, *moun* [mun] person |
| *ui* | [ɥi] | *uit* [ɥit] eight |
| *r* | [ɣ] | *diri* [diˈɣi] rice |
| *ch j tch dj y* | [ʃ ʒ t͡ʃ d͡ʒ j] | *bonjou* [bɔ̃ˈʒu] hello |
| *ng* at the end | [ŋ] | *lang* [lãŋ] tongue |

Stress is on the last syllable. The nasal vowels are separate sounds: *pan* “peacock” is not *pa* “step.” Many speakers also say other vowels through the nose next to *m* and *n*, and differ in which words ([Valdman & Iskrova](https://scholarworks.iu.edu/dspace/bitstreams/4dc5e06c-7806-4614-a4d8-336d491d54d5/download)). The model does not. The survey writes [ẽ õ] for our [ɛ̃ ɔ̃].

- [ŋ] for a last *ng* after a nasal vowel is *ours*.
- *ũ* has the mouth of [u], which is *ours*.

No language user or expert has checked these rules or listened to a word.

**Tok Pisin** has a spelling that shows its sounds closely. The sounds follow the [APiCS survey of Tok Pisin](https://apics-online.info/surveys/22) and [Wikipedia](https://en.wikipedia.org/wiki/Tok_Pisin).

| Spelling | Sound | Example |
| --- | --- | --- |
| *ai au oi* and the like | the vowel glides | *haus* [hau̯s] house |
| *ng*, and *n* before *k* or *g* | [ŋ] | *singim* [ˈsi.ŋim] sing |
| *ng* before *r* or *l* | [ŋɡ] | *hangre* [ˈhaŋ.ɡɾe] hungry |
| *r* | [ɾ] | *meri* [ˈme.ɾi] woman |
| *j y* | [d͡ʒ j] | *yumi* [ˈju.mi] we, with you |
| *b d g* at the end | [p t k] | *pik* [pik] pig |

The survey calls *r* a trill, and Wikipedia says that most dialects tap it. We tap it, and it is short in the reading too.

- Stress on the first syllable is *ours*. The survey gives two pairs of words where stress seems to tell them apart, such as *nating*, “nothing” or “I think.” An accent moves the stress: *natíng* [naˈtiŋ].
- Between vowels *l* after a stop begins a new syllable, and *r* does not: *liklik* [ˈlik.lik] little, *mitripela* [ˈmi.tɾi.pe.la] the three of us. This is *ours*, and so is the [ɡ] in *hangre*.

Tok Pisin differs from place to place. Many people begin *b d g* through the nose, and some do not tell *l* from *r*, or *p* from *f*. The model leaves that out. No language user or expert has checked these rules or listened to a word.

**Irish** follows [Wikipedia on spelling](https://en.wikipedia.org/wiki/Irish_orthography) and [on sounds](https://en.wikipedia.org/wiki/Irish_phonology). Dialects differ, and where the tables give a Connacht value we use it. Each consonant is *broad* or *slender*. A broad one has the back of the tongue raised, and we write it plain. A slender one has the tongue raised toward the palate, marked ʲ or with its own sign. The vowel letters beside a consonant show which: *e i* make it slender, *a o u* broad.

| Spelling | Sound | Example |
| --- | --- | --- |
| *b*, *b* beside *e i* | [b bʲ] | *bó* [boː] cow, *beo* [bʲoː] alive |
| *c g s* beside *e i* | [c ɟ ʃ] | *uisce* [ˈɪʃ.cə] water |
| *bh mh*, beside *e i* | [w] at the start, else [v], [vʲ] | *naomh* [niːv] saint |
| *ch*, *dh gh* | [x ç], [ɣ j] at the start | *loch* [ɫɔx] lake |
| *th sh*, *fh* | [h], silent | *máthair* [ˈmɑː.həɾʲ] mother |
| *á é í ó ú* | long vowels | *bán* [bɑːn] white |
| *ao*, *eo*, *ae* | [iː oː eː] | *saol* [siːɫ] life |
| *abh odh*, *adh eidh* | [əu̯], [əi̯] with stress | *leabhar* [lʲəu̯ɾ] book |
| *mb gc nd bhf dt* at the start | the first letter is said | *gcáis* [ɡɑːʃ] cheese |

- After a short vowel, [ə] parts *l n r* from a *b bh ch f g m mh* after it: *dearg* [ˈdʲa.ɾəɡ] red. This happens only in words of one or two syllables.
- A vowel is long or glides before *ll nn rr* and *m* at the end, and before *rd rl rn*: *ceann* [cɑːn] head, *poll* [pəu̯ɫ] hole.
- *n* after a consonant other than *s* at the start of a word is [ɾ]: *mná* [mɾɑː] women.
- The *f* in the endings of verbs is [h]. It takes the voice from a stop before it, as *th* does: *scuabtha* [ˈskuə̯.pə] swept.
- Stress is on the first syllable. About 25 words, such as *amach* and *isteach*, have it on the second.
- A part after a hyphen has its own, weaker stress. Syllable division is *ours*, and so is [eː] in *aon*.

For “we” the west says *muid*, and *sinn* is used elsewhere ([Wikipedia](https://en.wikipedia.org/wiki/Connacht_Irish)).

The rules do not know compound words without a hyphen, loanwords, or how small words change beside others. Older speakers can have three or four kinds of *l* and *n*. We have two. No language user or expert has checked these rules or listened to a word.

**Even** is a Tungusic language of eastern Siberia. The sounds follow [Aralova 2015](https://www.fon.hum.uva.nl/archive/2015/2015-PhD-NataliaAralova.pdf), who describes two dialects and reports Novikova’s description (1960) of the speech of Ola, the base of the standard. The letters are on [Wikipedia](https://en.wikipedia.org/wiki/Even_language). The vowels of a word all come from one of two sets:

| Set | Letters | Vowels |
| --- | --- | --- |
| 1 | *и ы, э, ө ӫ, у, е* | [i e o u ie̯] |
| 2 | *и ы, а, о ё, у, я* | [ɪ a ɔ ʊ ɪa̯] |

- *и ы у* are written alike in both sets. If a word has no other vowel letter, we read it as set 1, unless our list of words says set 2: *дыл* [dɪɫ] head. That default is *ours*.
- The usual spelling does not show length. A macron makes a vowel long. Without one, we know the length of about 45 words that the thesis gives, such as *окат* [ˈɔ.qaːt] river, and read all other vowels as short.
- *д* and *н* before *ь и е ё ю я ӫ* are [d͡ʒ] and [ɲ]: *дю* [d͡ʒʊː] house. Before *ы* they are [d n].
- *к* is [q] in words of set 2, except before [ɪ]. *г* is [ɣ] after a vowel, except before [d͡ʒ]: *тог* [tɔɣ] fire. *л* is [ɫ] in set 2, and [lʲ] before *ч*, [d͡ʒ] and [ɲ].
- *х* is [ħ], and *в* is [w].
- Short *э* and *а* are [ə] and [ɐ] after the first syllable. Novikova hears them as an unclear [ɨ] there.
- We put stress on the first syllable, which Novikova describes as often the prominent one. Aralova finds that the root matters more.

Evens of the Bystraia district in Kamchatka, whose vowels we use, drop the [ħ] at the start of a word, say [s] close to [ʃ], and have [u] for many an [o]. Here the consonants and words are those of the standard. Loanwords with *ж з ф ц ш щ* are refused. For “we,” *бу* leaves you out and *мут* includes you. No language user or expert has checked these rules or listened to a word.

**Nungon** is spoken in villages of the Uruwa valley in Papua New Guinea. Its spelling shows every sound but not the stress. Rules and examples are from Sarvasy ([2014](https://doi.org/10.25903/7d6p-6746), chapter 2), in the speech of the village of Towet. Other villages speak differently.

| Rule | Example |
| --- | --- |
| *e* is [ɛ], *o* is [ɔ], and *ö* is [o]. Two vowels are a long one | *bot* [bɔt̚] pig, *bööt* [boːt̚] sister’s husband |
| *i* after another vowel glides, and so do *u* and *ö* after *a* or *o* | *yoi* [jɔi̯] two |
| Between two other vowels comes [j] after *e i* and [w] after *o ö u* | *göot* [ɡoˈwɔt̚] frog |
| *p t k* have a puff of breath before a vowel, and close without one at the end of a syllable | *yaarop* [ˈjaː.ɾɔp̚] moon |
| *mb nd ngg* before a vowel are one sound that begins in the nose | *ombu* [ˈɔ.ᵐbu] great-grandparent |
| *ng* is [ŋ], *w* is [β], and *y* is [j], or [ʑ] before *i* at the start | *yiip* [ʑiːp̚] salt |
| *g* between vowels is soft, [ɣ], but not beside *i* | *uyego* [uˈjɛ.ɣɔ] new, *hagim-o* [ˈha.ɡi.mɔ] its leaf |

Stress goes to the first syllable with a long or gliding vowel. Without one it goes to the second syllable of two if that ends in a consonant, and otherwise to the first. In a doubled word, such as *tektek*, and where the second syllable begins with *mb* or *nd*, it goes to the first. A hyphen before *-na*, *-ya*, *-no*, *-o*, *-ni*, or *-mo* draws it to the syllable before. An accent that you type goes before all of this.

- The thesis describes these patterns, and the exact rules are *ours*. They place the stress as printed in 201 of the 258 words of the chapter that we compared. The other 57 are in a list, so the model gives all 258 as printed. We made the rules with these words in view, so the count does not show how well they do on new ones.
- The thesis sometimes writes one sound in two ways. We write [ɾ] where it has [r] or [ɾ], and [ᵐb] where it has [mb].
- Left out: a long consonant where two equal ones meet, *l* for *r*, which are both heard, and weaker stress after the main one.
- No language user or expert has checked these words or listened to one.

**Turkish** comes from its spelling, for an Istanbul accent.

| Rule | Example |
| --- | --- |
| *ğ* is silent. It makes the vowel before it long, joins two equal vowels, and is [j] between *e* and *i* | *dağ* [daː], *ağaç* [aːt͡ʃ], *değil* [deˈjil] |
| *k g* are [c ɟ] in a syllable with *e i ö ü*, or before *â û* | *güzel* [ɟyˈzel], *kâr* [cʰaːɾ] |
| *p t k* have a puff of breath before a vowel | *kitap* [cʰiˈtʰap] |
| *n* takes the place of a following *k g* | *Ankara* [ˈaŋ.kʰa.ɾa] |

Stress is on the last syllable. In verbs with *-yor* it is on the vowel before it. A word typed with a capital letter is read as the name of a place, where stress often comes earlier, and the page offers both. That rule is from Sezer (1983), which we know only from later work. Fifteen common words with early stress, such as *anne*, are listed by hand (*ours*). Other suffixes that push stress back, such as the negative *-me*, are not handled.

We compared the sounds, without stress or fine detail, with 10,223 Turkish words in Wiktionary, through WikiPron. For 80% they are the same. In the misses we looked at, Wiktionary either writes the same sound another way or has a long vowel that the spelling of a loanword does not show, as in *dinen* [diːnen]. That second kind is a real error here.

**Finnish** comes from its spelling, for Standard Finnish.

| Rule | Example |
| --- | --- |
| A double letter is a long sound | *tuli* [ˈtu.li], *tuuli* [ˈtuː.li], *tulli* [ˈtul.li] |
| Two vowels glide if the second is *i*. Other pairs do so only in the first syllable | *kaupunki* [ˈkɑu̯.puŋ.ki], *vapaus* [ˈʋɑ.pɑ.us] |
| *nk* is [ŋk] and *ng* is a long [ŋ] | *kengät* [ˈkeŋ.ŋæt] |
| *h* before a consonant is [ç] after *i y* and [x] after *a o u* | *vihko* [ˈʋiç.ko], *tuhka* [ˈtux.kɑ] |

Stress is on the first syllable. A weaker stress falls on every second syllable after it, but not on the last, and moves one further to reach a heavier syllable. A hyphen starts a new word inside a compound. Without one, the weaker stress of a long compound may land in the wrong place. The same comparison gives 94% of 159,852 words, and most of the rest differ in how Wiktionary writes *h* and *n*. The consonant that some words add at the end, as in *sade*, is left out.

**Estonian** comes from its spelling, for Standard Estonian. A stressed syllable is short, long, or overlong, and linguists call these Q1, Q2, and Q3. We write [ˈsɑ.tɑ] *sada* “hundred,” [ˈsɑː.tɑ] *saada* “send!”, and [ˈsɑːː.tɑ] *saada* “to get.” The extra length can also fall on a consonant, as in [ˈkɑlː.lɑ] *kalla* “pour!”

- Spelling shows all three lengths only around *p t k* after a short vowel: *kabi* is short, *kapi* long, and *kappi* overlong. Other words get two readings, long and overlong, and the page lets you choose.
- A grave accent before the word asks for the overlong one, as in *`kooli*. Estonian dictionaries use the same mark.
- A stressed syllable that no weak one follows is always overlong, as in *kool* [koːːl].
- *b d g* are short and have no voice, so *sada* has [t].
- *n* is [ŋ] before *k* and *g*. *õ* is [ɤ].
- Stress is on the first syllable, and a weaker one falls on every second syllable after it, but not on the last (Lippus and others [2014](https://www.isca-archive.org/speechprosody_2014/lippus14_speechprosody.pdf)).
- A long vowel later in the word marks a loan with stress there, as in *Ameerika*, or a compound, as in *välismaa*. The rule that tells them apart is *ours*, and it will be wrong at times. A hyphen settles it: *pea-aegu*.

We compared the sounds with 2,742 words in Wiktionary, through [WikiPron](https://github.com/CUNY-CL/wikipron). 99.2% are the same, most of the rest foreign names. We left out length and stress, because Wiktionary marks them only at times. So those have no check but the examples in the papers. Soft consonants such as [nʲ], which spelling does not show, are left out too.

No Turkish, Finnish, or Estonian speaker has checked these rules or listened to a word.

**Thai** comes from a list, not from rules. 16,958 spellings are taken from [WikiPron](https://github.com/CUNY-CL/wikipron), a list made from Wiktionary, under CC BY-SA. A word with several readings offers each one, as with *น้ำ*, whose vowel is written short but usually said long. Text that is not listed is split into the fewest listed words, and the page says so. Such a split can be wrong, because the first reading of each part is used. Thai spelling does follow rules, but they are many, and the page does not know them. `node text/build-th.cjs` makes the list. It leaves out words of more than eight syllables and 434 readings with sounds or shapes that Standard Thai lacks.

| Rule | Example |
| --- | --- |
| Every syllable has a tone: mid ˧, low ˨˩, falling ˥˩, high ˦˥, or rising ˩˩˦ | *คา* [kʰaː˧], *ข่า* [kʰaː˨˩], *ฆ่า* [kʰaː˥˩], *ค้า* [kʰaː˦˥], *ขา* [kʰaː˩˩˦] |
| A syllable can end only in [p̚ t̚ k̚ ʔ m n ŋ w j], and the stops are not released | *ครับ* [kʰɾap̚˦˥] |
| *r* is a tap | *เรือ* [ɾɯa̯˧] |

The inventory follows Tingsabadh & Abramson ([1993](https://doi.org/10.1017/S0025100300004746)), who say that *r* is most often a tap. Many speakers say [l] instead or drop it after another consonant. The page keeps the tap. No language user or expert has checked these words or listened to one.

**Kazakh** comes from its spelling, in Cyrillic or in the Latin letters of April 2021. The sounds and most of the rules are those of McCollum & Chen ([2021](https://doi.org/10.1017/S0025100319000185)), who describe one woman from the Zhambyl region.

| Rule | Example |
| --- | --- |
| *е* is [je] at the start of a word and after a vowel, and [e] elsewhere | *ет* [jet̪], *тес* [t̪es] |
| *у* beside a vowel is [w]. Between a consonant and a vowel it is [uw], and *и* is [ij] | *тау* [t̪ɑw], *суық* [su.wəq], *қиын* [qi.jən] |
| *л* is [ɫ] beside a back vowel and [l] beside a front one | *қол* [qoɫ], *көл* [kɵl] |
| *н* takes the place of a stop or of [ʁ] after it | *шапанға* [ʃɑ.pɑŋ.ʁɑ] |
| [s z] become [ʃ] before [ʃ], and *с* turns *ж* into [ʃ] | *тасжол* [t̪ɑʃ.ʃoɫ] |
| *b d g ғ* lose their voice at the end of a word, and all noisy consonants before a voiceless one | *клуб* [klup] |

We compared the rules with the 705 words of two letters or more in the broad list of [WikiPron](https://github.com/CUNY-CL/wikipron). 633 agree, or 90%, when we ignore differences of notation. Of the other 72, 26 write a rounded vowel where we do not.

- **Rounding.** After a rounded vowel many speakers round *ы* and *і* too, so that *қозы* ends in [ʊ]. McCollum & Chen found it optional and fading. It is not in the spelling, and we leave it out.
- **Stress.** The page gives none. Kazakh is often said to stress its last syllable, but that study of one speaker could not confirm it.
- Words from Russian are read by the same rules, although many speakers say them as in Russian.
- Left out: [β ɣ] for *п к* between vowels, [χ] for *қ* in fast speech, and a short vowel before *р* at the start of a word.
- No language user or expert has checked these words or listened to one.

**Pitjantjatjara** comes from its spelling. The sounds and rules are those of Tabain & Butcher ([2014](https://doi.org/10.1017/S0025100314000073)), whose main speaker is a woman from Areyonga in the Northern Territory.

| Rule | Example |
| --- | --- |
| A line under *t n l r* marks a curled tongue: [ʈ ɳ ɭ ɻ] | *kaṯaṉi* [ˈka.ʈa.ɳi], *maḻu* [ˈma.ɭu], *maṟu* [ˈma.ɻu] |
| *tj ny ly* are [c ɲ ʎ], *ng* is [ŋ], *y* is [j] | *walytja* [ˈwaʎ.ca] |
| At the start of a word *r* is always [ɻ], and *t n l* have no curled partners | *rapa* [ˈɻa.pa] |
| A curled *n* or *l* and a *t* beside it go together, whichever has the line | *tjiṉṯu* [ˈciɳ.ʈu] |
| Two like vowels are a long one. *ai* and *au* glide | *nyiiku* [ˈɲiː.ku], *mai* [mai̯] |
| Stress is on the first syllable, and nowhere else | *kipaṟa* [ˈki.pa.ɻa] |

- **The name.** In *Pitjantjatjara* the spelling has *tja* twice, and speakers almost always say it once. The page does so for this one word.
- ***r* without a line** is a trill or a tap. A tap is the most common, so we write [ɾ].
- ***tj ny ly*** are made with the blade of the tongue, just behind the ridge. Our [c ɲ ʎ] are made with its middle, farther back. At the start of a word *tj* also has a strong hiss, which we leave out.
- Left out: voice in stops between vowels, *t* and *ṯ* as taps, softer *tj*, and syllables dropped in fast speech.
- No language user or expert has checked these words or listened to one.

**Hadza** has no agreed spelling (Coburn 2024, *The Hadza Language: Vitality, Phonetics, and Phonology*, Indiana University, first 80 pages read), so the letters here are *ours*. They are close to those of Swahili and, for clicks, Xhosa. Sounds, tones, and words are from Harvey, Griscom & Coburn ([2026](https://journals.flvc.org/sal/en/article/view/135198)).

| Rule | Example |
| --- | --- |
| *c q x* are clicks [k͡ǀ k͡ǃ k͡ǁ], and *h* adds breath. *ǀ ǃ ǁ* work too | *xhá'ànò* [k͡ǁʰá.ʔà.nò], *céléé* [k͡ǀé.léː] |
| *n* before a click makes it nasal with voice. An apostrophe after it makes it nasal without voice, and then the glottis is shut | *nxá'à* [ŋ͡ǁá.ʔà], *háq'ákó* [ɦá.ŋ̊͡ǃˀá.kó] |
| *tl hl* hiss at the sides, *tc* is [t͡ʃ], *j* is [d͡ʒ], *ny* is [ɲ], *ng* is [ᵑɡ], *ng'* is [ŋ] | *kwátlákó* [kʷá.t͡ɬá.kó], *dóngókó* [dó.ᵑɡó.kó] |
| *h* after a stop is breath, and an apostrophe after it makes an ejective. Alone they are [ɦ] and [ʔ] | *khélá* [kʰé.lá], *tl'òdzò* [t͡ɬʼò.d͡zò], *hàdzà* [ɦà.d͡zà] |
| An accent is a high (*á*) or low (*à*) tone. A long vowel is written twice and can have two | *séétá* [séː.tá], *bàáwà* [bǎː.wà] |
| Every syllable is one consonant and one vowel. A word that seems to begin with a vowel begins with [ʔ] | *áhù* [ʔá.ɦù] |

- **Tones without accents.** About 65 words get the tones printed in those two works. In any other word a vowel without an accent is low.
- **The side affricates.** We write [t͡ɬ]. Both the sketch and Coburn place these sounds at the palate, and Sands, Maddieson & Ladefoged ([1996](https://journals.flvc.org/sal/en/article/view/107401)) found the blade of the tongue behind the ridge. Our tongue closes at the ridge, a little too far forward.
- **Clicks with and without breath.** The sketch tells them apart. The study of 1996 found no such difference. We follow the sketch.
- **Stress** is not marked. The sources describe tone and not stress.
- Left out: last vowels that lose their voice, which is common, *l* as a tap between vowels, the rare vowels [ĩ ũ] unless you type them, and a lip click known from one exclamation.
- No language user or expert has checked these words or listened to one.

**Greenlandic** comes from its spelling, which changed in 1973 to follow the sounds closely. The accent is West Greenlandic. The rules are from Wikipedia ([Greenlandic phonology](https://en.wikipedia.org/wiki/Greenlandic_phonology), [Inuit phonology](https://en.wikipedia.org/wiki/Inuit_phonology)), which takes them from Fortescue, Rischel, and others. We have not read those.

| Rule | Example |
| --- | --- |
| A letter written twice is long. A long vowel counts as two beats | *ataata* [a.taː.ta] |
| Before *q* and *r*, the three vowels are [ə ɑ o] and not [i a u] | *nanoq* [na.noq], *qajaq* [qa.jɑq] |
| *r* before another consonant makes it long, and shows only in the vowel before it | *illoqarpoq* [iɬ.ɬo.qɑp.poq] |
| Long *v l g r* have no voice: [f ɬ x χ] | *illu* [iɬ.ɬu], *nerrivik* [nəχ.χi.vik] |
| *t* is [t͡s] before [i] and its [ə], and *ts* is long | *tikeq* [t͡si.kəq] |
| *b*, *d*, and a first *g*, in words from Danish, are [p t k] | *Guuti* [kuː.t͡si] |
| *ai* is one gliding vowel at the end of a word | *takuai* [ta.ku.ai̯] |

We compared the rules with the 1,582 words of [WikiPron](https://github.com/CUNY-CL/wikipron). 1,548 agree, when we allow for what its transcription leaves out, such as the change of a vowel before [q]. Most of the rest are words from Danish or differ only in notation. The page knows no letters that Greenlandic lacks, such as *c* and *æ*.

Real vowels change more than this. They are less extreme in fast speech, and *i* is rounded between *p*, *m*, and *v*. Those changes are left out. No language user or expert has checked these words or listened to one.

**Vietnamese** comes from its spelling, which shows every sound and tone. The accent is that of Hanoi, after Kirby ([2011](https://doi.org/10.1017/S0025100311000181)). Each syllable is written apart, so a word can have spaces, as in *Việt Nam*.

| Rule | Example |
| --- | --- |
| Six marks for six tones, two of them with creak, marked ˀ | *ma* ˧, *mà* ˨˩, *má* ˧˦, *mả* ˧˩, *mã* ˦ˀ˥, *mạ* ˧˨ˀ |
| Before a last *p t c ch* there are two tones, with no creak | *mát* [maːt̚˦˥], *mạt* [maːt̚˧˨] |
| *d*, *gi*, and *r* are [z]. *s* and *x* are [s]. *ch* and *tr* are [t͡ɕ] | *gì* [zi˨˩] |
| *b* and *đ* are the implosives [ɓ ɗ] | *đa* [ɗaː˧] |
| After *u ô o*, a last *c* or *ng* closes the lips too | *học* [hɔk͡p̚˧˨], *ông* [ʔoŋ͡m˧] |
| A last *ch* or *nh* is a velar made further forward, and *a* before it is [ɛ] | *sách* [sɛk̟̚˦˥], *canh* [kɛŋ̟˧] |
| *ă* and *â* are short [a] and [ə]. *a* and *ơ* are long | *tay* [taj˧], *tai* [taːj˧] |

We compared the rules with 27,000 Hanoi words of [WikiPron](https://github.com/CUNY-CL/wikipron). 87 percent agree. Nearly all the rest differ in notation: WikiPron writes [ï] before *nh* and *ch* and [ʊw] before *ng* and *c*. It also has [iw] for *ưu*, which Kirby says is usual in everyday speech. We keep [ɨw]. Kirby says that [ɓ ɗ] are not always implosive. They always are here. The page knows no loanwords with letters or endings that Vietnamese lacks.

No language user or expert has checked these words or listened to one.

**Korean** comes from Hangul, or from the Revised Romanization, as in *hangugeo*. That spelling writes sounds, so we turn it into Hangul that sounds the same. *Ng* before a vowel can be read in two ways, as in *jungang*, and the page offers both unless a hyphen shows where the syllable ends. We follow the Korean [Standard Pronunciation](https://ko.wikisource.org/wiki/표준어_규정) (Ministry of Education notice 88-2, 1988), articles 5, 8 to 14, 17 to 20, and 23 to 25, with a Seoul accent.

| Rule | Example |
| --- | --- |
| Stops come in three kinds: plain, aspirated, and tense. The tense mark is ͈ | *불* [pul], *풀* [pʰul], *뿔* [p͈ul] |
| Plain stops are voiced between voiced sounds | *한국어* [han.ɡu.ɡʌ] |
| A stop at the end of a syllable is held, [p̚ t̚ k̚], and makes a plain consonant after it tense | *학교* [hak̚.k͈jo] |
| Stops before a nasal become nasals, and ㄴ next to ㄹ becomes [l] | *국물* [kuŋ.mul], *설날* [sʌl.lal] |
| ㅎ joins a plain stop to make an aspirated one, and is [ɦ] between voiced sounds | *좋다* [t͡ɕo.tʰa] |
| ㅐ and ㅔ are both [e] | *노래* [no.ɾe] |

Hangul does not show every tense consonant. When a plain one follows a nasal or ㄹ, the page offers a second version with all of these tensed at once. A word that tenses only some of them needs its IPA typed. Many Seoul speakers keep ㅎ weaker than this, or drop it. We leave out the long vowels of the standard, because most Seoul speakers no longer make them.

**Chinese** is Standard Chinese typed in characters, simplified or traditional, in pinyin, with tone marks or numbers after each syllable, or in Zhuyin (Bopomofo), such as *ㄋㄧˇㄏㄠˇ*. Zhuyin is turned into pinyin first, so both give the same result. A Zhuyin syllable without a mark has the first tone, and a dot before or after it means the weak tone. Characters are looked up in [CC-CEDICT](https://www.mdbg.net/chinese/dictionary?page=cc-cedict), under CC BY-SA 4.0. 120,554 words of up to six syllables are kept. A word with several readings offers each one, starting with the reading that most words use (*ours*). Text that is not listed as one word is put together from the longest listed words, from the left, and the page says so. An apostrophe separates syllables, as in *Xī'ān*. The transcription follows the [table of finals](https://en.wikipedia.org/wiki/Help:IPA/Mandarin) on Wikipedia, with small changes.

| Rule | Example |
| --- | --- |
| Tones are ˥, ˧˥, ˨˩˦, and ˥˩. A syllable without a tone mark has a weak tone and no letters | *māma* [ma˥.ma] |
| The third tone rises before another third tone | *nǐhǎo* [ni˧˥.xɑʊ̯˨˩˦] |
| It stays low before any other tone | *Běijīng* [peɪ˨˩.t͡ɕiŋ˥] |
| *Zhi chi shi ri* and *zi ci si* have vowels made with the tongue tip | *shì* [ʂɻ̩˥˩], *sì* [sɹ̩˥˩] |

Three third tones in a row change in a way that depends on how the words group, so the page offers two versions. Typed characters also get the tone changes of *一* and *不*: both rise before a falling tone, and *一* otherwise falls, except at the end of a word and in numbers and dates. In pinyin and Zhuyin these changes are not applied: type the tone you hear. The added *-r* of Beijing speech, as in *huār*, is not supported.

No Korean or Chinese speaker has checked these rules or listened to a word.

**Syllables.** Consonants between vowels join the later vowel if they can begin a syllable in that language. In typed IPA, dots and stress marks decide instead. A mark under a vowel, as in [oi̯], makes it glide. For French, our syllable breaks match Lexique's own in 98.3% of 14,441 sampled words. Most of the rest are words where Lexique is not consistent, as with *ex-*.

## 2. Timing

Each consonant, vowel, and glide has one oscillator at 2 Hz (*ours*; a cycle lasts 500 ms). [PHASE/1](planning.md) finds the timing they settle on. The page lists each link, its rule, and what it settled at under **How this word was timed**.

| Link | Asked for | Basis |
| --- | --- | --- |
| Consonant that begins a syllable, and its vowel | Together, strength 10 | In-phase coupling, as in [*pie*](planning.md) |
| Two consonants that begin a syllable, except before /l ʎ ɹ ʁ w j ɥ/ | Half a cycle apart, strength 6.5 (10 before a tap) | Competing coupling, as in *spy*. The strengths are *ours* |
| Three consonants that begin a syllable, except before those | 150° from each neighbor, strength 10 | *Ours*. With 180° the three have no single best order |
| A consonant before /l ʎ ɹ ʁ w j ɥ/ at the start of a syllable, in languages without measured lengths | 70 ms after a stop or nasal, 55 from a lip sound to /j ɥ/, 85 from [t d] to /ɹ/, before /ʁ/ and after a fricative, 100 from a fricative to /l/, 20 after /h/ | *Ours*, so that no vowel is heard between them. In *dry* and *music* the mouth was wide open for 36 and 54 ms |
| First consonant after the vowel | Half a cycle later | Anti-phase coupling |
| Later consonants after the vowel | When the one before ends, less 15 ms | *Ours*, so that the mouth does not open between them, as in *hand* |
| In English, a stop, nasal or fricative after the vowel, before another | A stop is held 30 ms longer and the next sound starts 30 ms sooner. A nasal is held 40 ms longer. After a fricative the next sound starts 40 ms sooner, and a fricative after /l ɹ/ 30 ms sooner | *Ours*, from [report 83](https://github.com/cormacleague/DANCE/issues/83): in *strengths* the mouth was open for 50 ms between [k] and [θ]. [t d] before [s z ʃ ʒ θ ð] stay as they were |
| Second half of a diphthong | Half a cycle later | As in *pie* |
| Next syllable | 333 ms after a simple vowel, 417 ms after a diphthong, or right after the last consonant | *Ours* |
| Nose | 50 ms before the closure | As in the [score editor](tract-link.md#postures-as-gestures) |

Two consonants pull against their shared vowel and settle 79° (110 ms) apart, with their center on the vowel. Three settle 75° apart. Before /l/ and its like they settle at the times in the table. In words such as *truena*, the glide follows the tap and does not join the cluster. French *trois* works the same way after /ʁ/ or /l/.

**Length, before stress.** Stops and nasals last 111 ms, as in *pie*, or 125 for unaspirated /p t k/. Fricatives last 150 ms, affricates 190, /l ʎ/ 110, /ʁ χ/ 100, /ɹ j w ɥ/ 120, the trill 130, and the tap 50 (all *ours*). A vowel lasts until the next one begins. The last one lasts at least 170 ms after the consonants before it (*ours*). Words can last up to 3 s.

**Short fricatives move faster.** Many of the languages with measured vowels hold a fricative for only 80 ms. That number is *ours*, chosen with Turkish and Finnish, and no study stands behind it. Others are near it: 85 in Polish [ʂ ɕ], 90 in Russian, 92 in Hindi *s*, 99 in Japanese *s*, and 114 in syllables without stress. At the usual stiffness of 50 rad/s a gesture of 80 ms covers 86% of its way, and one of 150 ms 99%. The last part matters most, so the opening stayed at 65 mm² in Swahili [a.sa], 52 in Polish, and 34 in Italian [a.ʃa], against 13 in English [a.sa]. That is too wide for much hiss.

The others stopped short in the same way: Swahili [a.fa] stayed 62 mm² open.

So the slit of a fricative now forms faster the shorter it is: stiffness = 50 × 150 / length, and never below 50. Length is counted after stress and phrasing. 80 ms gives 94 rad/s. Every fricative then gets as far as one of 150 ms. The three sibilants above open to 15, 14 and 12 mm², and [a.fa] to 14. Voiced ones keep their voice throughout. No length changes, and fricatives of 150 ms or more move as before. The rule is *ours*. That short fricatives reach their target is what we want from the model, and no measured speed stands behind it. Left out are [ɬ ɮ], which keep the tip in contact, [ʋ], which should not hiss, and affricates, which already move at 100 rad/s. `node tests/fricatives.cjs` checks this.

## 3. Stress

Two changes, both from the framework DANCE already uses. [Saltzman et al. (2008)](https://www.isca-archive.org/speechprosody_2008/saltzman08_speechprosody.pdf) describe *modulation gestures* that change the rate of time or the size of movements in part of an utterance.

**1. The clock.** They slow the clock during a stressed syllable. Here an unstressed syllable runs 1.32 times as fast as a stressed one, which is the same idea stated the other way round. Everything in the syllable shortens together: vowel, consonants, and gaps. The planner stores this as `tempo`, and it is applied after the phases settle, so the coupling does not change.

- The number comes from [Zhang, Nissen & Francis (2008)](https://doi.org/10.1121/1.2902165). Ten speakers of American English read seven noun and verb pairs such as *permit*. Stressed syllables averaged 329 ms and unstressed ones 250. Every word occurs with both stresses, so place in the word is balanced. We read these values in a machine-made summary of the article's table and have not checked them against the page.
- Saltzman et al.'s own simulation gives 1.39 for two syllables and 1.36 for three.
- Spanish uses the same number, because we found no balanced Spanish measurement we could read. See the comparison below.

**2. The size of vowels.** A vowel without stress stops 23% of the way from its posture toward [ə]. The number comes from the ten native speakers in [Bland's thesis (2016)](https://vtechworks.lib.vt.edu/server/api/core/bitstreams/8a24097a-96a8-415b-bf81-66d24f3bed52/content), Table E-2. Their unstressed Spanish /e/ and /o/ lay 23% closer to the middle of the vowel space in F2, averaged over two tasks. We apply it to all vowels in both languages, which is *ours*. English also has [ə] in many unstressed syllables, from the dictionary.

Shorter vowels alone were not enough. At this slow rate they still reached their targets.

| Test words *tata, tete, toto*, stressed on either syllable | Model | Measured |
| --- | --- | --- |
| Length, stressed over unstressed, same place in the word | 1.29 | 1.32 for English syllables (used to set it). About 1.5 for native Spanish vowels (Bland, Table E-4), where place in the word was not balanced |
| Share of F2 distance kept by unstressed /e/, /o/ | 0.89, 0.69 | 0.82, 0.67 (their average was used to set it) |
| F1 of /a/ | About 823 Hz with stress, 768 without | Higher with stress in Argentine Spanish ([Romanelli et al. 2018](https://doi.org/10.1159/000484611), abstract only). Not used to set anything |

Only the last row is a comparison with something we did not fit, and it checks a direction, not a size.

**Greek** has its own numbers, from [Christodoulidou, Nicolaidis & Stamovlasis (2023)](https://doi.org/10.21437/Interspeech.2023-995) (read in full). They compared the first vowel of pairs such as *πόλη* and *πολύ*.

| First vowel, stressed on it or on the next | Model | Measured |
| --- | --- | --- |
| Length ratio | 1.51 | 1.52: unstressed vowels were 34% shorter in adults (used to set it) |
| Area of the vowel space, unstressed over stressed | 0.69 | 0.69, children and adults together, normalized (used to set it) |

The clock runs 1.52 times as fast without stress. Vowels stop 12% short, and the shorter time does the rest. Consonants never run faster than 1.32, or stops would be too short to close (*ours*).

**German** has its own numbers.

| | Model | Measured |
| --- | --- | --- |
| Length, stressed over unstressed syllable | 1.2 | 1.20 for verb prefixes in accented verbs, 140 and 117 ms ([Samlowski, Möbius & Wagner 2014](https://www.coli.uni-saarland.de/~moebius/documents/samlowski_etal_2014_fpsyg-05-00500.pdf), Table 3, read). Used to set it |
| Length, long over short vowel under stress | 1.9 to 2 | About 2 (used to set it) |

The second number is from Hoole & Mooshammer (2002), which we have not read. According to PubMed, a study of ten speakers cites it for tense vowels being about twice as long as lax ones, and only under stress ([DOI](https://doi.org/10.1177/00238309211064857)). In the model the next sound starts 350 ms after a long vowel begins and 210 ms after a short one. A group of consonants before the vowel, or one longer than a stop, adds its extra time, so that it does not cover a short vowel (*ours*). In /p͡f/ the lower lip closes against the teeth. Many speakers close both lips first. Between [m] and [p͡f], as in *Strumpf*, the mouth stays shut. Unstressed vowels are not reduced further, because the [targets](vowels.md#german-vowels) are medians over stressed and unstressed vowels.

**Portuguese** uses the same clock as English and Spanish, 1.32 times as fast without stress. That lies between two measurements for vowels in Seara ([2000](https://fonapli.paginas.ufsc.br/files/2020/04/Tese_Izabel_Seara.pdf), sections read): 1.20 in her own data and 1.42 in Moraes & Wetzels (1992), as she corrects it. A stressed nasal vowel lasts about 1.5 times as long as an oral one. She measured 136 and 88 ms, and we set the model from that. She also found that the stop after a nasal vowel is shorter by about as much. Here it is only 20% shorter, or it would not close (*ours*).

**Italian** sets each length directly too, from six speakers who read words like *papa* and *pappa* (Di Benedetto & De Nardis [2020](https://arxiv.org/abs/2005.06959), Table XX, which includes the earlier results for stops, nasals, and liquids).

| Consonant | Single, measured | Model | Long, measured | Model |
| --- | --- | --- | --- | --- |
| Stops | 91 | 79 (*p*) | 182 | 180 (*p*) |
| Nasals | 91 | 93 (*n*) | 212 | 215 (*n*) |
| Fricatives | 135 | 135 (*f*) | 233 | 233 (*f*) |
| Affricates | 177 | 177 (*t͡ʃ*) | 255 | 255 (*t͡ʃ*) |

A stressed vowel aims for 170 ms before a single consonant and 122 before a long one. They measured 150 to 184 and 111 to 127. The model gives 150 to 183 and 102 to 135. This is a fit, not a prediction. *l* and *r* are set from the same table, but we cannot measure them in the model in the same way. Vowels without stress last about 85 ms (*ours*). The last vowel sounds for about 190 ms, longer than the 88 to 145 they measured.

**Arabic** also sets each length directly. Vowels aim for Norlin's (1984) Table 3: 67, 84, and 75 ms for short *i a u*, and 131, 158, and 139 when long. The model reaches these after *t* and *s*, but a short *i* between two *d* sounds for only about 40 ms. A long consonant adds 68 ms for *m n l r*, after Issa ([2023](https://www.isca-archive.org/interspeech_2023/issa23_interspeech.html), four speakers of Libyan Arabic, 50 and 119 ms), and 100 for others (*ours*). The breath after *t* aims for 59 ms and after *tˤ* for 28 (Abudalbuh 2011). For *k* and *q* we use the same two values (*ours*). Stress does not lengthen a vowel here. In Tunisian Arabic it did not outside of focus (Bouchhioua [2016](https://doi.org/10.3989/loquens.2016.034)). Work on Jordanian Arabic that we could not read reports that it does.

**Navajo** sets each length directly. The last syllable of a word is its stem, and Zhang ([2001](https://roa.rutgers.edu/files/452-0701/452-0701-ZHANG-0-0.PDF), (126)) measured its vowel for 15 speakers recorded by McDonough. Breath and ejectives follow McDonough & Ladefoged (1993), seven speakers, as listed by Palakurthy ([paper](https://par.nsf.gov/servlets/purl/10090186), Table 1).

| Length (ms) | Measured | Model |
| --- | --- | --- |
| Short vowel at the end, before a stop or ʔ, before *n* | 109, 96, 95 | 106, 91, 86 |
| Long vowel in the same places | 209, 291, 313 | 204, 286, 293 |
| From release to voice, *d g* | 6, 45 | 11, 45 |
| *t k* | 130, 154 | 126, 156 |
| *tʼ kʼ* | 108, 94 | 114, 106 |

This is a fit, not a prediction. In the newer recordings of Palakurthy *k* has less breath, about 103 ms between vowels, most of all for younger speakers. Vowels before the last syllable are 20 to 28% shorter, and the lengths of affricates and closures are *ours*. Navajo has no word stress in the model. A consonant cannot start more than one cycle, 500 ms, after its vowel, so a long vowel between [tʰ] or [kʰ] and *n* comes out near 260 ms instead of 313.

**Māori** sets each length directly, from running speech of two men born about 1885 (Maclagan, Harlow, King, Keegan & Watson [2004](https://nzlingsoc.org/wp-content/uploads/2024/01/TR47MaclaganEtAl.pdf), Table 4). We use the mean of both.

| Vowel (ms), short and long | a | e | i | o | u |
| --- | --- | --- | --- | --- | --- |
| Measured | 76, 145 | 71, 120 | 75, 147 | 84, 130 | 69, 146 |
| Model, between two *n* | 76, 147 | 70, 122 | 74, 149 | 88, 135 | 71, 152 |

This is a fit, not a prediction. For the two younger speakers in the study, born in the 1970s, long and short vowels were less distinct. A gliding vowel counts as long, the last vowel of the word is planned 1.3 times as long, and consonants keep the lengths of other languages (*ours*). Stress does not change a length.

**Yoruba** also sets each length directly. We found only one set of measurements, the vowel that starts a word, for one man in a sentence (Przezdziecki [2005](https://zenodo.org/records/3967375), Figure 3.9).

| First vowel (ms) | i | e | ɛ | a | ɔ | o |
| --- | --- | --- | --- | --- | --- | --- |
| Measured | 48 | 66 | 71 | 83 | 66 | 61 |
| Model, before *b* | 46 | 72 | 64 | 83 | 73 | 64 |

This is a fit too. Vowels later in the word are planned 1.3 times as long, and the last one 1.4 times (*ours*). [u] borrows the length of [i].

**Polish, Quechua, Swahili, and Xhosa** set each length directly too, but little of it is measured.

| | Source | Model |
| --- | --- | --- |
| Polish, stressed over unstressed vowel | 65 and 53 ms, or 1.2 (Nowak 2006, seen only in search results) | 1.2 |
| Quechua ejectives, from release to voice | About 84 ms inside a word and 95 at its start (Gallagher & Whang, manuscript, 2013, twelve speakers from Cochabamba, read by eye from Figure 10) | 91 to 92 |
| Quechua plain *q* | 20 ms (Gallagher 2022, median) | 18 |
| Xhosa vowel before the last syllable | 217 ms in statements (Bloom Ström 2022, as cited in a [later study](https://doi.org/10.1515/zfs-2023-2013), seen only in search results) | 197 to 212 |
| Swahili *p t k*, from release to voice | 25, 32, and 50 ms for men, averaged over Mombasa, Nairobi, and Iringa (Alsamaani [2021](https://ucalgary.scholaris.ca/server/api/core/bitstreams/2ad6082d-6ba6-4634-89a3-2aa50012a9ee/content), Tables 3-5, 3-9, and 3-13, which give a statistical model) | 29, 34, 50 |
| Xhosa *ph th kh*, and *p t k* | 51, 76, 85, and 31, 43, 59 ms for one woman who speaks Zulu, a close relative (Midtlyng [2011](https://www.lingref.com/cpp/acal/40/paper2569.pdf), Table 4, words alone) | 51, 75, 86, and 32, 41, 60 |
| Xhosa clicks *c q x*, plain | 55, 56, and 29 ms, the same speaker (Table 5) | 48, 53, and 48, from the pop |
| The same with breath | 74, 79, and 87 ms | 77, 82, and 77 |

Everything else is *ours*: all lengths in Swahili, the other vowels of Xhosa and Quechua, most consonants, and the breath after *p t k* in Polish and Quechua. Plain [k͡ǁ] has more breath here than it should. In Zanzibar some Swahili stops have a puff of breath that the spelling does not show, and the model leaves it out. Jessen ([2002](https://doi.org/10.1159/000066068), abstract read) also reports long breath in Xhosa stops and clicks. A study of Polish that we know of could not be opened.

**Hindi** has more measured lengths than most. All are from three men (Ohala & Ohala [1992](https://www.isca-archive.org/icslp_1992/ohala92_icslp.pdf)). Apart from the means in its text, we read them by eye from its plots.

| Value (ms) | Measured | Model |
| --- | --- | --- |
| Long and short vowels in a word of one syllable | 182, 75 | 196, 89 |
| First of two syllables: long, short, short before a long consonant | 120, 65, 53 | 137, 77, 65 |
| Closure of *p t̪ ʈ k t͡ʃ* between vowels | 95, 80, 88, 83, 70 | 95, 79, 88, 83, 77 |
| The same, long | 165, 166, 165, 148, 141 | 172, 155, 164, 160, 154 |
| Closure of *t̪ʰ ʈʰ d̪ d͡ʒ n* | 67, 62, 69, 46, 79 | 66, 61, 68, 44, 79 |
| The same, long | 142, 133, 136, 119, 145 | 142, 138, 146, 123, 156 |
| Release to voice, *p t̪ ʈ k* | 17, 17, 9, 36 | 5, 11, 16, 35 |
| The same with breath | 80, 78, 81, 98 | 80, 74, 83, 100 |
| Vowel after a breathy stop, breath included | 225 to 243 | 225 |

These are fits. The model keeps *p* shorter in breath than *ʈ*, which is the wrong order. In a breathy stop [bʱ d̪ʱ ɖʱ ɡʱ] the folds part by 2.5 mm from just before the release until 95 ms after it (*ours*). In [ʈ ɖ ɳ] the tip closes where it does in the [consonant chart](consonants.md)'s retroflex fricatives, and [ɽ] is a tap there. Last vowels, [b ɖ ɡ m ɳ] and the breathy stops have lengths of our choice. Stops at the end of a word are released here, but Ohala (1994) says that they often are not.

**Hawaiian** *p* and *k* have 38 and 52 ms of breath in one speaker (Parker Jones 2018), and 37 and 50 in the model. In interviews with eight elders, stressed *ai au ei ou* in ordinary words last 125 to 155 ms (Kettig [2023](https://www.internationalphoneticassociation.org/icphs-proceedings/ICPhS2023/full_papers/798.pdf), Figure 4, by eye). In the model a word alone is slower, at 181. All other lengths are *ours*.

**K’iche’** vowels have the lengths of 11 speakers, read from a model fitted to them in Wood ([2025](https://doi.org/10.1017/S0025100325100698), Table 13): stressed and in a sentence, 144 ms for a tense vowel, 20 less for a lax one, 34 more for a glottalized one, and 9 more before a pause. No numbers for its consonants were found, so their lengths and the breath after stops are *ours*. In most Mayan languages a stop that ends a word ends in a puff of breath ([Bennett 2016](https://doi.org/10.1111/lnc3.12148)), and here too.

| K’iche’, stressed, before a pause | Measured | Model |
| --- | --- | --- |
| Tense vowel | 153 ms | 152 |
| Lax vowel | 133 ms | 132 |
| Glottalized vowel, to the end of its glottal part | 187 ms | 188 |
| Breath after *p t k q* before [a] | none found | 5, 21, 35, 28 ms |

The vowel lengths were set to these numbers, so they test nothing. Vowels without stress are 0.7 times as long (*ours*).

**Mohawk** vowels and stops follow one man in Renard ([2023](https://www.wailconference.org/proceedings)), Table 3 and the text. He learned Mohawk after English.

| Mohawk | Measured | Model |
| --- | --- | --- |
| Long vowels *a e i o en*, before *t* in the model | 287, 298, 265, 268, 291 ms | 287, 297, 264, 268, 291 |
| Short vowels *a e i o en* | 133, 109, 114, 139, 102 ms | 133, 108, 113, 139, 102 |
| Breath after *t k kh* at the start of a word | 15, 30, 92 ms | 9, 29, 93 |
| Glottal stop between vowels, silent part | 101 ms | 75 |

These were set to the numbers, so they test nothing. Between vowels the voice runs into [d ɡ] and stops before they open, as in the paper. Where it stops, the creaky voice 60 ms before a glottal stop, and most other consonants are *ours*.

**Indonesian** lengths are read by eye from the recordings of Soderberg & Olson ([2008](https://doi.org/10.1017/S0025100308003320)), one man saying single words: about 110 ms for a vowel inside a word, 50 for [ə], 130 in a last syllable with a consonant after it, and 200 or more at the end of a word. The model gives 107, 48, 132, and 202. His speech is slow and careful. We found no measured breath after stops, so 9, 11, and 23 ms for *p t k* are *ours*, and so are all consonants.

**Kabardian** has measured consonants (Gordon & Applebaum ([2006](https://doi.org/10.1017/S0025100306002532))). The paper gives how long stops between vowels are shut, from voice onset times at the start of a word and inside it, and the hiss of six fricatives. The model lands on these means within 4 ms.

| Sound | At the start, breath | Between vowels, breath | Between vowels, shut |
| --- | --- | --- | --- |
| pʰ tʰ kʷʰ | 36, 51, 75 | 34, 46, 59 | 115, 103, 95 |
| qʰ qʷʰ | 67, 73 | 39, 57 | 53, 102 |
| pʼ tʼ kʷʼ | 42, 77, 34 | 43, 39, 25 | 116, 114, 97 |
| qʼ qʷʼ | 25, 19 | 21, 20 | 116, 110 |
| b d ɡʲ | −6 over all | voiced | 93, 100, 82 |

[f ʃ ɬ] hiss for 172, 178, and 203 ms, and their ejectives [fʼ ʃʼ ɬʼ] for 134, 120, and 136. After an ejective fricative comes a silence. Its length, 20 to 50 ms, is *ours*. At the start of a word *б д дж* are often voiceless until they open. The mean is 6 ms of voice before that, while the model has the voice start 5 to 16 ms after they open.

The paper gives no vowel lengths. We read seven spectrograms in it by eye. [aː] lasted about 220 ms under stress, and [ə] and [ɐ] about 130 in words of one syllable. A last [ɐ] without stress lasted about 100. The paper also cites Choi, who found [aː] nearly twice as long as [ɐ], and longer than other long vowels. So [iː eː oː uː] get 180 under stress. That number, the lengths without stress other than 100, and all other consonants are *ours*.

**Armenian** has measured stops (Seyfarth and others ([2024](https://doi.org/10.1017/S0025100323000130)), Figure 3, read by eye). Eight speakers read 155 words in a sentence. The plot gives how long the mouth is shut and the breath after that, at the start and at the end of a word. We use the first for every stop before a vowel.

| Stop | Start, shut | Start, breath | End, shut |
| --- | --- | --- | --- |
| b d ɡ | 131, 106, 103 | 5, 8, 17 | 80, 66, 67 |
| p t k | 137, 128, 113 | 12, 13, 25 | 92, 75, 75 |
| pʰ tʰ kʰ | 110, 104, 87 | 74, 71, 80 | 82, 66, 65 |

Over three vowels the model lands within 5 ms of these closures and within 8 of the breath. It gives [b d ɡ] voice all through. The speakers had voice for about three quarters of that time at the start of a word, and none at all in 15% of the cases. A last stop of every kind is released there, with 27 to 80 ms of breath. In the model it is released too, more weakly for *p t k*, and its breath is not timed.

[t͡s] and [t͡sʰ] are timed after one token each between vowels (Figure 5): about 85 ms shut and 58 of hiss, and about 65 and 115. [t͡ʃ t͡ʃʰ] are planned the same (*ours*). The hiss of [t͡ʃ] comes out longer, near 88 ms.

In seven spectrograms of words said alone the vowel lasted 110 to 175 ms, about 150 in the middle. That is what a last stressed vowel gets. In a sentence one speaker’s [ɑ] lasted about 90 ms with stress and 80 without (Figure 10), and a vowel without stress gets the 80. A stressed vowel before the last syllable, 110, and [ə], 60, are *ours*.

**Triqui** has measured consonants (DiCanio ([2010](https://doi.org/10.1017/S0025100310000034)), Figure 2, read by eye). Eight speakers read words of one syllable in a sentence. The plot gives how long the mouth is shut, and then the breath or hiss up to the vowel.

| Sound | Short | Long |
| --- | --- | --- |
| t | 94 and 14 ms | 167 and 11 |
| k | 86 and 35 | 131 and 41 |
| kʷ | 67 and 39 | 116 and 40 |
| t͡ʃ | 58 and 70 | 69 and 115 |
| ʈ͡ʂ | 62 and 63 | 86 and 94 |
| n | 102 | 185 |

The model shuts within 6 ms of these, and its breath or hiss lands within 13. A long [m] is planned like [n], and long [β j l] are held 1.7 times as long as short ones, after the paper’s [β].

What follows the consonant of a word of one syllable lasts from 116 to 201 ms, depending on the tone and on the last [h] or [ʔ] (six speakers, [DiCanio 2008](https://www.acsu.buffalo.edu/~cdicanio/pdfs/DiCanio_dissertation_papersaver.pdf), Chapter 7). The shortest is ˦˧ and the longest is ˧ with [h]. In longer words the last syllable gets 0.75 of that, and the others 81 ms, from means of 126 and 81. How an [h] or [ʔ] shares that time with its vowel is *ours*: the vowel gets 0.6 and 0.55 of it. Stress is on the last syllable, and it shows only in these lengths.

**Mapudungun** has no published means of lengths that we found. Ours are read by eye from sound waves of four words that one man said alone (Molineaux ([2017](https://doi.org/10.1177/0023830916628899)), Figure 1).

| Sound | Read, ms | Model |
| --- | --- | --- |
| Last vowel, open | 107 and 125 | 115 |
| Stressed vowel before the last | 100 | 100 |
| Other vowels | 60 to 75 | 65 |
| m, between vowels and at the start | 105 and 72 | shut for 88 |
| n, ɲ at the end | 79, 93 | 79, 85 |
| f, θ | 50 to 165, 30 | 95, 80 |
| k, with its breath | 103 and 52 | 85 |
| w, ʎ | 65, 60 | 64, 60 |

Stress does not make a vowel longer: in seven other speakers only pitch marked it (Molineaux’s thesis of 2014, as the same paper reports). The model’s last vowel is long because it is last. Everything that is not in the table is *ours*: [p t t̪] are shut for 75 to 80 ms with 12 to 15 of breath, and [t͡ʃ ʈ͡ʂ] for 60 with 65 of hiss.

**Dinka** has three lengths of vowel. Ten speakers said words inside a sentence, and the means were 70 ms for a short vowel, 100 for a half long one, and 150 for a long one (Remijsen & Gilley 2008, as Remijsen & Manyang ([2009](https://doi.org/10.1017/S0025100308003605)) report). The model uses these three numbers for every vowel.

We found no lengths of consonants. Those are *ours*, and so is the breath after [p t̪ t c k], of about 10 to 25 ms.

**Mongolian** has long and short vowels in the first syllable. Kenstowicz ([2023](https://doi.org/10.1007/s10831-023-09262-w)) gives means of five speakers.

| First vowel | Long | Short |
| --- | --- | --- |
| In a word of one syllable | 350 ms | 136 ms |
| Before another syllable, open | 237 | 90 |
| Before another syllable, closed | 186 | 78 |

The model lands within 10 ms of these between the consonants we tested. [æː] counts as long. A weak vowel has 60 ms, read by eye from two words in the slides that [pitch](pitch.md) follows. A long vowel later in a word has 150, which is *ours*.

Breath follows Jatteau & Hejná ([2018](https://doi.org/10.2218/pihph.3.2018.2821)), eight speakers. After the first stop it lasts 63 ms before a vowel and a sound like [ɮ], 53 when a plain stop follows the vowel, and 34 when a second stop with breath follows, as in *татах*. Plain stops have 13. Breath also comes **before** a stop that has it: 52 ms inside a word and 46 at the end. This is added to the vowel, as Karlsson & Svantesson ([2011](https://lup.lub.lu.se/record/2116945)) found for dialects in China. In the graph it is a node of its own, tied to the stop.

**Guaraní** stops follow Walker (1998, [chapter 4 of this dissertation](https://roa.rutgers.edu/files/405-0800/roa-405-walker-5.pdf)), who measured [p t k] before a stressed vowel.

| Stop | Closed, oral | Closed, nasal | Breath, oral | Breath, nasal |
| --- | --- | --- | --- | --- |
| p | 169 ms | 159 | 21 | 31 |
| t | 165 | 163 | 20 | 27 |
| k | 163 | 153 | 40 | 40 |

The model closes within 11 ms of these, and its breath is within 8. We found no lengths of vowels in any study. All are *ours*: 190 ms under stress at the end of a word, 150 under stress before that, and 90 without stress.

**Basque** vowels have the mean lengths of Mixean speech in Egurtzegi & Carignan ([2020](https://doi.org/10.1121/10.0000996), [free copy](https://discovery.ucl.ac.uk/10096647/1/JASA_MixeanBasque-preprint.pdf)), Table VIII: [i] 81 ms, [e] 76, [a] 88, [o] 98, [u] 85, [y] 79. They come from running speech. The last vowel of a word is 1.6 times longer, and a gliding vowel 1.5 times. Both are *ours*.

The voice waits after each stop as in Table IX: [p t] 19 ms, [k] 26, [pʰ] 30, [tʰ] 33, [kʰ] 36. The model is within 8 ms of these, except for [p], which has 8 in place of 19. The two kinds are close in Mixean, and the same study found that speakers often mix them. In Zuberoan, farther east, they are 20 to 28 against 61 to 83. The study gives a lead of 28 to 41 ms for voice in [b d ɡ], which the model does not use. No lengths of consonants were found, so those are *ours*.

**Nahuatl** vowels are short. Guion, Amith, Doty & Shport ([2010](https://doi.org/10.1016/j.wocn.2009.03.006)) measured [a] in open syllables of six Oapan speakers. We read Figures 9 and 10 by eye: 64 ms with stress and 53 without at the end of a phrase, and about the same, 60, with a high tone. The model uses 64 and 55. In Oapan stress makes a vowel longer, and a high tone does not.

No study gives the length of long vowels, so 100 ms with stress and 85 without are *ours*. In two words shown in Figure B1 a long vowel is only about 1.2 times as long as a short one, which is less than in the model. Consonants are *ours* too. The breath of [t], 18 ms, is from one picture (Figure A1).

**Tamil** vowels are long or short, and so are its consonants. [Balasubramanian 1981](https://doi.org/10.1016/S0095-4470%2819%2930941-6) measured the first vowel of words by four speakers. The model uses his means for each vowel, in ms. These are for *a*:

| | Short | Long |
| --- | --- | --- |
| One syllable | 133 | 261 |
| Two syllables, before one consonant | 104 | 210 |
| Two syllables, before a long or double one | 84 | 176 |
| Three syllables or more | 85 | 162 |

A long stop holds the air for 178 ms after a short vowel in a word of two syllables, from the same paper. After a long vowel, or in a longer word, we use 115, from the word tables of Balasubramanian ([1972](http://hdl.handle.net/1842/23695)), pages 625 to 628, where such stops are between 90 and 140. Long *m n ṇ l ḷ* hold for 189. The model lands within 11 ms of each.

Stops have little breath: about 13 ms for *p t̪*, 10 for *k* and almost none for *ʈ* at the start of a word. Vowels after the first have no published mean by syllable that we found, only that they are shorter ([Keane 2003](https://www.internationalphoneticassociation.org/icphs-proceedings/ICPhS2003/papers/p15_1257.pdf)), so 75 ms, 120 when long, and a quarter more at the end are *ours*. So is the length of sounds that do not stop the air.

**Haitian Creole** lengths are from one recorded reading of the Bible in the VoxClamantis corpus ([Salesky and others 2020](https://aclanthology.org/2020.acl-main.415/)). A program, not a person, divided the recording into sounds, so each length is rough. We took medians for consonants and means for vowels. In ms:

| i | e | ɛ | a | ɔ | o | u | ã ɛ̃ ɔ̃ |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 87 | 85 | 95 | 108 | 108 | 90 | 105 | 115 |

- The last syllable is a tenth longer, as vowels before a pause are in the reading.
- The program splits *an en on* into a vowel and *n*. Their length is that of both parts. Before a stop we took away the usual length of the stop.
- Between vowels, *p t* last 100 ms with their breath, *k d* 95, *g* 85, and *b m n* 75.

The model lands within 12 ms for stops and for the vowels beside them. [Teixeira Kalkhoff](https://alexander.teixeirakalkhoff.eu/wp-content/uploads/2019/01/Teixeira-Kalkhoff_HC-prosody-working-hypothesis-1.pdf) hears the second-to-last vowel lengthened in some words, and the model leaves that out. We found no published measurements of breath in Haitian Creole, so 15 ms for *p*, 20 for *t* and 30 for *k* are *ours*.

**Tok Pisin** lengths are from one recorded reading of the Bible in the VoxClamantis corpus ([Salesky and others 2020](https://aclanthology.org/2020.acl-main.415/)). A program, not a person, divided the recording into sounds, so each length is rough. We took means for vowels inside a phrase and medians for consonants, from the files named “unitran.” In ms:

| i | e | a | o | u | ai | au | oi |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 69 | 71 | 81 | 86 | 67 | 153 | 164 | 167 |

- A vowel that glides is 1.9 times as long as a plain one.
- The last vowel of a word is 1.7 times as long, as vowels before a pause are in the reading.
- Between vowels, *p* lasts 80 ms with its breath, *t* 85, *k* 90, *b m g* 70, *d* 68, and *n* 55. For *d* and *n* we chose a value between the median and the mean.

The model lands within 12 ms for these. The reading is quick, so words typed here are quick too. Stress does not change lengths in the model. We found no published measurements of breath in Tok Pisin, so about 7 ms for *p*, 12 for *t* and 30 for *k* are *ours*.

**Irish** lengths are medians from 116 sentences that two men read in the [FLEURS recordings](https://arxiv.org/abs/2205.12446) (Conneau and others 2022). A small aligner that we trained on the recordings and these spelling rules divided them into sounds. No person checked the divisions, and steps of 8 ms make each length rough. Vowels with stress, inside a phrase, in ms:

| a | ɔ | ɛ | ɪ | ʊ | iː | eː | ɑː | oː | uː | iə | uə | əi | əu |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 96 | 76 | 80 | 64 | 56 | 120 | 144 | 136 | 136 | 112 | 140 | 100 | 188 | 152 |

- Long vowels without stress are as long as those with it, so stress does not change lengths in the model.
- We gave [ʊ] 60 ms and [uə] 120, a little more than measured. [ə] has 60, which is *ours*, because the aligner often gave it the shortest length it could.
- The last vowel of a word is 1.5 times as long (*ours*).
- In Cois Fharraige short *a* is said to be long, and told from *á* by its sound. Here it is 96 ms against 136.

The model lands within 12 ms beside most consonants. Breath after a stop that starts a word is from one woman from Connemara who said single words ([Ní Chiosáin & Padgett 2012](https://doi.org/10.1017/S0025100312000059), appendix): 81 ms for *p*, 88 for slender *p*, 95 for *t*, and 127 for slender *t*, which hisses. For *c* we took 95 and 110, and half of each inside a word. After *s* it is 15 ms. All three are *ours*.

**Even** lengths are means of four speakers of the Bystraia dialect, two women and two men, read by eye from Figures 3.14 and 3.15 of [Aralova 2015](https://www.fon.hum.uva.nl/archive/2015/2015-PhD-NataliaAralova.pdf). They said the words alone and in a sentence. In ms:

| | i | ɪ | e | a | o | ɔ | u | ʊ |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Short | 100 | 134 | 93 | 99 | 93 | 120 | 88 | 88 |
| Long | 216 | 189 | 160 | 200 | 208 | 216 | 215 | 221 |

- For long [ɪː] we left out one man, who has very little data for it.
- [ə] is two thirds of [e], as in the connected speech of one speaker from Yakutia ([Morozova and others 2023](https://doi.org/10.22250/24107190_2023_9_2_120), 96 against 64 ms). We shorten [ɐ] as much, which is *ours*: in that speaker short [a] stays as long as it was. Short vowels at the end of a word are 1.2 times as long, and the gliding vowels have 170 and 200 ms. Both are *ours*.
- Breath after *k* is 46 ms in set 1 and 47 in set 2, as measured in the thesis. After *p* and *t* it is 25 and 30 ms, which is *ours*. We found no measured lengths of its closures, so those are our usual ones.

The model lands within 14 ms after *t*, and for [a] beside the consonants that its test tries. After *b*, short [o] and [u] come out up to 30 ms too short, and a weak vowel between two lip sounds can vanish.

**Nungon** has measured lengths for its vowels (Sarvasy, Li, Elvin & Escudero [2022](https://doi.org/10.3389/fpsyg.2022.805447), Table 7). Seven people telling stories had means of 89 ms for short vowels and 175 for long ones, with much spread (46 and 79). In conversation long ones were shorter, 134 against 82. The model takes the stories, and gives 89 and 175 in *bot* and *bööt*.

A glide counts as a long vowel (*ours*). The paper does not give lengths by stress, so stress changes none in the model. We found no measured breath after stops. The thesis says that *p t k* have it, and 52, 39, and 56 ms are *ours*. In two plots of the thesis, each of one word, the [t.d] of *hönggot-du-ng* is shut for about 153 ms and that of *wet-du-ng* for about 96. That is too little to set a length, so the consonants are *ours* too.

**Tagalog** makes a stressed vowel before the last syllable about twice as long as one without stress. We found measured lengths for a single pair of words by one speaker, Zuraw & Roca ([2025](https://doi.org/10.1017/S0952675725000041), Figure 1), read by eye.

| Vowel (ms) | Measured | Model |
| --- | --- | --- |
| First *a* of *ábot*, stressed | 149 | 150 |
| First *a* of *abót* | 78 | 79 |
| Last *o* of *ábot* | 167 | 167 |
| Last *o* of *abót*, stressed | 185 | 185 |

The *b* between them is shut for 119 and 128 ms, and for 121 in the model. All stops and nasals are set near that. *p t k* have little breath, 20 ms on average, and voice starts 65 ms before the release of *b d g* (Abella and others 2015, as given by Li [2021](https://cla-acl.ca/pdfs/actes-2021/Li-Voice_onset_time_in_Winnipeg.pdf), Table 1). The model has 23 and 68.

These are fits, not predictions, and one pair of words is thin ground. That every vowel has the length of these *a* and *o* is *ours*. So is 110 ms for a stressed vowel before the last in a closed syllable. A word that begins with a voiced stop and a short vowel before a nasal, such as *bumili*, starts its voice later than it should, as in other languages here.

**Tashlhiyt** has a timing rule of its own. Each center, vowel or consonant, is timed from the one consonant before it. Every other consonant follows the sound before it. So consonants added at the front push nothing.

| Value (ms) | Measured | Model |
| --- | --- | --- |
| Stop between vowels, single and long | 62, 168 (Ridouane 2014, five speakers, all positions) | 67, 172 |
| Fricative between vowels, single and long | 140, 240 (same) | 140, 240, from the gap in the voice |
| Release to voice, *t k q ṭ* | 50 to 60, 50 to 60, about 30, 10 to 20 (same) | 54, 61, 30, 11 |
| *f* to *k* in *fik*, *kfik*, *tkfik* | 134, 127, 123 (Hermes and others [2011](https://shs.hal.science/halshs-00636854), three speakers) | 220, 220, 220 |
| *f* to *k* in *fnk*, *kfnk*, *tkfnk* | 142, 127, 131 (same) | 207, 207, 207 |
| Voice between consonants in *tbdgt* | Seen, not measured in the papers we read | 44, 56, 44 |

The first three rows are fits. The next two show the shape of the rule, which we put in: the distance hardly changes when consonants are added, and a consonant in the center takes about as long as a vowel. The model is slower because it says a word alone, and the speakers were in the middle of a sentence.

- **Short vowels that nobody planned.** Between consonants the tongue rests where [ə] is (*ours*). If a stop opens before the next consonant forms and the folds vibrate, that sounds like a short vowel, at about 470 and 1550 Hz. Ridouane finds such vowels next to voiced consonants and not inside voiceless groups. That comes out of the model without a rule. The pause between two consonants made in different places, 12 ms before the second starts to form, is *ours*.
- **Words without voice.** The folds part once for a whole run of voiceless consonants, as Ridouane (2008) saw in most words of this kind. In *tftktstt* they never sound.
- **Rounded consonants** take the jaw and lips of [w] until 40 ms after they open (*ours*).
- Vowels of 75 ms, or 60 before a long consonant and 130 at the end of a word, and the lengths of nasals, *l*, and *r* are *ours*.

**Russian** sets each length directly, and more of it is measured.

| Value (ms) | Measured | Model |
| --- | --- | --- |
| Vowel after a hard consonant: with stress, right before it, elsewhere | 112, 64, 49 | 115, 66, 49 |
| The same after a soft consonant | 132, 57, 53 | 139, 64, 59 |
| Closure of *p t k* between vowels | 103, 96, 92 | 100, 97, 92 |
| Closure of *b d g* between vowels | 78, 62, 69 | 76, 62, 70 |
| Release to voice, *p t k* at the start of a word | 18, 20, 38 | 17, 15, 38 |
| Voice before the release, *b d g* at the start of a word | 70, 75, 78 | 72, 69, 73 |

The vowels are means of nine speakers reading in a sentence (Padgett & Tabain [2005](https://doi.org/10.1159/000087223), Table A1). The stops are from 14 speakers in St. Petersburg (Ringen & Kulikov [2012](https://ojs.ung.si/index.php/JSL/article/view/238), items 9 and 11). All of these are fits. The model values for vowels average words with *p t k b d* around the vowel.

A **soft consonant** is one consonant with two movements. The tongue rises toward the palate, and the lips or the tip of the tongue close. Oh and others ([2024](https://doi.org/10.16995/labphon.10185)) followed the tongue and lips of four speakers in *b* and *m* and their like. The tongue started to rise about 20 ms after the lips started to close (Figure 8, read by eye), and a longer closure did not delay it. A consonant and a glide of its own would behave differently. The model starts the rise 20 ms after the closure in all soft consonants but [lʲ kʲ ɡʲ xʲ], whatever their length.

These are *ours*: the rise lasts 25 ms past the release, [kʲ ɡʲ xʲ] close where Polish [c ɟ] do, soft *t* and *d* end in a hiss of 45 and 25 ms, the back of the tongue rises a little in hard consonants, the last vowel is planned 1.3 times as long, and all consonants but the stops have lengths of our choice. Of 281 random words, one lost a weak vowel, *неприсоединении*.

**Four consonants in a row**, as in Polish *pstrąg*, had no timing before. The last three follow the rule for three. The first starts 95 ms before the second and is not linked to the vowel (*ours*). Russian uses the same rule, as in *взгляд*. Other languages still stop at three, except Georgian, below.

**Georgian** groups of consonants have a rule of their own. In English the consonants before a vowel share it, and each one more pushes the last one later. Crouch, Katsika & Chitoran ([2022](https://doi.org/10.21437/SpeechProsody.2022-44)) tracked the tongue and lips of three speakers and found no such push in Georgian. So only the last consonant is linked to the vowel. The one before it is linked to that one, and so on, for as many as there are. After a vowel, the first consonant of the group is timed from that vowel.

The same speakers let go of one consonant before the next one was in place ([2023](https://doi.org/10.1017/S0025100323000026)). The gap was longest when the second consonant was more open than the first, as in *bneda*. We measured our words in the same way: the gap, as a share of the time from the first target to the second release, with targets and releases where the speed falls below 20% of its peak.

| Second consonant | Measured (Table 7) | Model, 22 of their words |
| --- | --- | --- |
| More open, as in *bneda* | 0.52 | 0.53 |
| Alike, as in *bgera* | 0.34 | 0.36 |
| Less open, as in *mtaze* | 0.30 | 0.35 |

This is a fit: three numbers were set to match three. A tap needs a wider gap, or it would be lost, so words such as *rgeba* have more than they should (*ours*). What follows was not set. In *bneda* the voice goes on through the gap, so a short vowel sounds there. The speakers have one too, 37 ms long on average, near 500 and 1500 Hz ([2023](https://www.internationalphoneticassociation.org/icphs-proceedings/ICPhS2023/full_papers/613.pdf)). Ours lasts 50 ms, near 380 and 1700 Hz. They have it in 56% of such words, and our model in every one.

| | Source | Model |
| --- | --- | --- |
| *p t k*, from release to voice | 70, 73, and 83 ms, twelve speakers (Beguš [2020](https://gbegus.github.io/assets/pdf/BegusCaucasian.pdf)) | 71, 71, and 84 |
| Ejectives | 33 ms over all places, five speakers (Vicenik [2008](https://escholarship.org/uc/item/63t1324h)) | 34, 31, 34, and 33 for *p' t' k' q'* |
| First vowel, word said alone | About 127 ms (Crouch and others [2023](https://www.internationalphoneticassociation.org/icphs-proceedings/ICPhS2023/full_papers/613.pdf), Figure 2, read by eye) | 126 |
| Middle and last vowel | The middle one is shortest and the last like the first (Selmer 1935, one speaker, as cited by Borise [2019](https://lnborise.github.io/assets/Borise_PDA_GeorgianStress.pdf)). We take the size from Borise's first and second vowels, 105 and 96 ms | 116 and 131 |

Five speakers gave a shorter 58 ms for *p t k* (Vicenik 2008), and another study 25 ms for ejectives (cited by Beguš). Longer words have shorter syllables (Borise, Table 5), which the model leaves out. Closures of *b d g* have full voice here, but are often weak in speech. The lengths of consonants, and breath in *ts* and *ch*, are *ours*.

**Estonian** sets the length of each sound directly, as Finnish does. The first two syllables of a word share a pattern: the longer the first, the shorter the second. The same ten speakers read all of these words in sentences (Meister & Meister [2012](https://www.isca-archive.org/interspeech_2012/meister12_interspeech.pdf), [2013](https://www.isca-archive.org/interspeech_2013/meister13_interspeech.pdf)).

| Vowel | Measured, first and second | Model, *tada* and the same with [ɑː] and [ɑːː] |
| --- | --- | --- |
| Short, *sada* | 82, 112 ms | 76, 112 ms |
| Long, *saada* | 144, 85 ms | 140, 85 ms |
| Overlong, *saada* | 174, 61 ms | 170, 61 ms |

| Consonant | Measured, stop and next vowel | Model, *kade, kate, katte* | Measured, *l m n s* | Model, *n* |
| --- | --- | --- | --- | --- |
| Short | 75, 98 ms | 73, 112 ms | 63 ms | 63 ms |
| Long | 134, 79 ms | 133, 85 ms | 111 ms | 112 ms |
| Overlong | 200, 57 ms | 199, 61 ms | 147 ms | 149 ms |

These are fits, not predictions. A long and an overlong vowel differ by only 30 ms, so the second vowel and the pitch carry much of the difference. A word said alone probably ends with a longer vowel than these, which come from sentences. A vowel that glides is as long as a plain one (Lippus & Asu [2019](https://www.internationalphoneticassociation.org/icphs-proceedings/ICPhS2019/papers/ICPhS_1188.pdf), 122 and 155 ms in free speech). The third syllable, syllables with weaker stress, and an overlong consonant before another one, as in [ˈlehː.mɑ], are *ours*.

**Finnish and Turkish** set the length of each vowel and consonant directly, and stress does not change the clock.

| Finnish, in *papa*, *paapa*, *pappa* and the same with *m* | Model | Measured |
| --- | --- | --- |
| Short and long vowel in the first syllable | 78 and 198 ms | 79 and 180 (Isei-Jaakkola [2003](https://www.isca-archive.org/eurospeech_2003/iseijaakkola03_eurospeech.html), three speakers). 87 and 187 (Doty and others [2007](https://www.isca-archive.org/interspeech_2007/doty07_interspeech.html), three women). Used to set it |
| *p* and *pp* | 80 and 170 ms | 94 and 188 (Isei-Jaakkola). Used to set it |
| *m* and *mm* | 67 and 157 ms | 69 and 137 (Isei-Jaakkola). Used to set it |

In Finnish a short vowel has several lengths. It is longest when it fills the second beat of the word, so the last vowel of *tuli* is longer than that of *tuuli*. We use the pattern in Suomi ([2006](https://journals.lub.lu.se/LWPL/article/view/2313), Table 1), 1.3 times as long throughout (*ours*). A last vowel is 1.5 times as long, because the word is said alone (*ours*).

Turkish vowels are 1.1 times as long with stress, after 78 and 71 ms in Pycha ([2006](https://linguistics.berkeley.edu/phonlab/documents/2006/Pycha_UCPLAR2006.pdf), five speakers). The other Turkish lengths are *ours*. The breath after *p t k* aims for 41, 50, and 69 ms, the averages of 30 speakers in Öğüt and others ([2006](https://acikerisim.ege.edu.tr/items/d795c70a-15f2-4c36-8241-a781c44596a0/full), abstract only).

[ʋ] uses the gesture of [v] at 0.6 of its size, so that it does not hiss (*ours*).

**French has no word stress.** Its last syllable is longer instead, and pitch falls over it. [Kehoe (2022)](https://doi.org/10.1177/00238309211030312) (tables read, article found through PubMed) had French speakers name pictures with two-syllable words. In adults the last syllable averaged 1.77 times the first (166 and 96 ms). Our syllables are much slower, and we match only the ratio: a last vowel of 400 ms and a clock 1.35 times as fast before it give 1.77. French vowels are not reduced, and typed stress marks change nothing.

**Japanese has no stress.** See [below](#6-japanese-beats).

Secondary stress counts as stress. If no syllable is marked, none is reduced. Stress also moves pitch, as described on the [pitch page](pitch.md#stress). It does not yet change loudness, which speakers also use.

## 4. Spanish *b d g*

[Parrell (2011)](https://doi.org/10.1515/labphon.2011.016) (read in full) recorded lip movement in Spanish /p/ and /b/. He proposed that /b/ does not have two versions. It has one target, only just past contact, and between vowels it is too short to get there. In his TaDA simulations a target 0.5 mm past contact stayed open at 80 ms and closed at 200 ms.

DANCE uses that account. [b d ɡ] and [β̞ ð̞ ɣ̞] share one target, 0.5 mm past contact, against 3 mm for the lips in /p/. Only the length differs: 180 ms at the start of a word, 90 between vowels (80 for *g*), all before stress. After a nasal the closure simply continues. The *b* and *d* of *boda* show both cases.

**Try it.** Type *nada* and stretch the [ð̞]. It closes.

| What follows without being built in | |
| --- | --- |
| Tighter in a stressed syllable | [aˈβ̞a] narrows to 19 mm², [ˈa.β̞a] to 68. Studies cited by Parrell report the same direction |
| Tighter next to a close vowel | [ˈi.β̞i] narrows to 26 mm². For *g*, a study cited by Parrell found more closure in *aga* than *ugu*, so this may be wrong |

**Not from Parrell.** He measured only the lips, and we extend the account to the tongue. The spelling rule still decides which length a sound gets, so where softening happens is given, not predicted. His /b/ averaged 72 ms between vowels.

## 5. French nasal vowels

In [ɑ̃ ɛ̃ ɔ̃ œ̃] the nose opens, and the tongue and lips change too. [Delvaux (2007)](https://hdl.handle.net/20.500.12907/11641), a manuscript read in full, measured both with MRI and sound in four speakers of Belgian French. The postures follow those measurements: see the [vowel chart notes](vowels.md#nasal-vowels).

- **The nose** opens as far as in a nasal consonant. Delvaux found the same opening for all four vowels, and nearly the same for oral vowels spoken with the nose open.
- **It opens when the consonant before is over,** so *bon* does not begin like *mon*, and starts to shut 60 ms before the next one (both *ours*). It stays open beside a nasal consonant.
- **Schwa** is rounded, halfway between /ø/ and /œ/, as in [Articulatory setting](setting.md).
- **Portuguese** uses the same nose timing. Many speakers end a nasal vowel with a short nasal murmur, which the model leaves out.
- **Any vowel** can carry the nasal mark in typed IPA. Without a posture of its own, it keeps the oral one.
- **This is one accent.** Speakers of Québec French shape [ɛ̃] in the opposite way ([Carignan 2011](https://discovery.ucl.ac.uk/10152459/1/Carignan_ICPhS_2011.pdf)).

## 6. Japanese beats

Each vowel starts a whole number of beats after the one before. *っ*, *ん*, and the second half of a long vowel each fill one beat. Consonants start with their vowel, as in the other languages.

| Value | Basis |
| --- | --- |
| A beat lasts 162 ms | The slow rate of eight speakers in [Lee (2015)](https://discovery.ucl.ac.uk/id/eprint/1470249/1/Submmission.pdf). Their normal rate was 118 |
| Consonants last .66 to .95 of their usual length | *Ours*, so that a single closure takes the share measured below |
| A long consonant closes one beat earlier | *Ours* |
| [j] after a consonant starts 45 ms later | *Ours* |

| Comparison | Measured | Model | |
| --- | --- | --- | --- |
| Closure as a share of its beats, single | .22 | .22 | Set |
| The same, long | .45 | .48 | Follows from the extra beat |
| Long vowel against short | 2.9 (2.6 to 3.4) | 3.0 | Not set |
| Words with *っ*, *ん*, a long vowel, or another kana | About the same length | The same | Built in |

The first two and the last are from Hirata & Amano ([2010](https://www.isca-archive.org/interspeech_2010/hirata10_interspeech.pdf)), four speakers. The vowels are from Nishi et al. ([2008](https://doi.org/10.1121/1.2931949), tables read; according to PubMed a correction appeared in 2010, which we have not read), four men. We compare the voiced time in [te.te] and [teː.te], 81 and 245 ms.

The last vowel lasts at least 250 ms after the consonant before it (*ours*). Shepherd ([2008](https://dornsife.usc.edu/ling/wp-content/uploads/sites/50/2023/09/2008_1_Shepherd.pdf)) found vowels 1.3 to 2.1 times as long before a pause in four speakers. Vowels use [Japanese postures](vowels.md#japanese-vowels). Pitch has [its own page](pitch.md).

## 7. Chinese, Korean, and Thai syllables

Both languages build a word from blocks: a consonant, a glide, a vowel, and an ending, each optional but the vowel. The next vowel starts when the block before it is over, so this section replaces the last three links of the table in section 2.

**Chinese tones are timed like a second consonant.** Tone and consonant both start with the vowel, but push each other apart. The vowel then starts halfway between them, about 55 ms after the consonant and 55 ms before the tone. Gao (2008) found this order in Mandarin, reviewed by Yi ([2014](https://zenodo.org/records/3726818)), who reports vowels starting 45 to 57% of the way. We have not read Gao. The halfway point follows from the coupling. The size of the gap follows from our strengths. A Korean consonant and vowel start together.

| Value | Basis |
| --- | --- |
| Vowel and ending inside a word: 118 ms, plus 70 for a nasal or stop | Near the 111 to 137 ms vowels in [Xu (1997)](https://discovery.ucl.ac.uk/id/eprint/1561943/). The 70 is *ours* |
| A Chinese vowel at the end: 218, 244, 320, or 185 ms for the four tones | Vowels said alone, Xu |
| A Chinese syllable with no tone: .6 as long | Reviewed in Dong and others ([2025](https://doi.org/10.21437/Interspeech.2025-2070)) |
| A Korean vowel at the end: 236 ms, twice as long as inside | Reviewed in Jun ([2014](https://linguistics.ucla.edu/people/jun/papers%20in%20pdf/JUN-JKL14-FINAL.pdf)) |
| A glide after a consonant overlaps its last 55 ms | *Ours* |
| Tense consonants between vowels last 55 ms longer | *Ours* |
| A held stop opens only after the next closure has formed, or after the voice ends | *Ours* |

| Release to voice at the start of a word | Measured | Model | |
| --- | --- | --- | --- |
| Korean plain | 63 ms | 62 | Set |
| Korean aspirated | 78 | 78 | Set |
| Korean tense | 17 | 16 | Set |
| Chinese aspirated | About 99 to 110 | Set near 100 | Values of Liao (2005), which we have not read |

The Korean values are from men born in the 1990s (Byun [2016](https://doi.org/10.13064/KSSS.2016.8.1.025), Table 2). Older speakers keep the plain and aspirated stops further apart. In younger speech pitch separates them instead, as on the [pitch page](pitch.md#korean).

**Thai** has blocks too, with its own timing. Burroni & Tilsen ([2025](https://doi.org/10.1016/j.wocn.2024.101389)) followed the tongue and lips of eight speakers. The consonant starts about 16 ms before the vowel, and the tone about 50 ms after it. They found no sign that consonant and tone push each other apart, so here they do not.

| Value (ms) | Measured | Model |
| --- | --- | --- |
| Long and short vowel before a nasal, last syllable | 207 and 129 | 211 and 133 |
| Nasal after a long and after a short vowel | 83 and 118 | 82 and 118 |
| Long vowel compared with short, before a final stop | 1.9 times (165 and 85) | 2.0 times |
| Release to voice, *pʰ tʰ kʰ* | About 75 | 77, 75, 75 |
| Voice before the release, *b d* | About 100 | 91, 95 |

All of these are set, not predicted. The first two rows are one man's *loon, lon, saang, sang, waan, wan*, averaged (Mixdorff and others [2002](https://www.isca-archive.org/icslp_2002/mixdorff02_icslp.pdf), Table 3). The third is another man's five pairs (Abramson & Ren [1990](https://doi.org/10.1016/S0095-4470%2819%2930395-X)). The last two are rounded values over eleven languages, Thai among them (Lisker & Abramson, *Stop Categorization and Voice Onset Time*, congress of 1964, printed 1965). That paper has no table for Thai alone.

These are *ours*: syllables before the last are .7 as long, an open long vowel is as long as a vowel with a nasal, the second consonant of a group overlaps the first by 20 to 45 ms, [a̯] starts 40% into its vowel, and breath in *ch* lasts about 114 ms. A last [ʔ] is kept, although speakers often drop it in weak syllables.

**Danish** vowels are long or short, and the lower the vowel, the longer it lasts. The lengths are from nonsense words in a sentence, five speakers (Bundgaard [1980](https://tidsskrift.dk/ARIPUC/article/view/131738), Table 1). Closures are averages of ten speakers, and the times from release to voice of 18 (Fischer-Jørgensen [1980](https://tidsskrift.dk/ARIPUC/article/view/131741), Tables 6, 8, and 10), and the effects of stød are from four (Fischer-Jørgensen [1987](https://tidsskrift.dk/ARIPUC/article/view/131884), Appendix II).

| Value (ms) | Measured | Model |
| --- | --- | --- |
| [i iː], [ɛ ɛː], [ɑ ɑː] under stress | 95, 144; 117, 159; 140, 180 | 95, 144; 117, 159; 140, 180 |
| Closure of *p t k*, and of *b d g* | 106, 86, 97, and 134, 123, 121 | 106, 88, 97, and 134, 123, 121 |
| From release to voice, *p t k*, and *b d g* | 68, 84, 81, and 17, 23, 31 | 68, 84, 82, and 9, 24, 29 |
| A long vowel with stød, as a share of one without | 83% | 84% |
| *n* in *venner*, and with stød in *vennen* | 65, 99 | 63, 93 |
| *n* in *ven*, and with stød in *vend* | 79, 103 | 80, 110 |

All of these are set, not predicted. *b* misses by 8 ms: after the lips open, the voice of the model starts either at once or 28 ms later, and nothing we tried fell between. One thing was not set: a vowel is about 18 ms shorter after *p t k* than after *b d g*. Fischer-Jørgensen found 14 to 24. The stops are those that start a stressed syllable. Closures in other places are shorter (*ours*). Younger speakers from Copenhagen had more breath, 93 to 115 ms, and the model has the average of all.

Vowels without stress last half as long as with it, which is what one speaker did. A second part of a vowel, as in *hej*, adds as much as an *l* (*ours*). In words said alone long vowels are much longer than here. When stød starts is from Grønnum & Basbøll ([2003](https://www.internationalphoneticassociation.org/icphs-proceedings/ICPhS2003/papers/p15_0455.pdf)), and is described with [creaky voice](creak.md#danish).

**Hadza** vowels have the median lengths of three men saying single words, short and long (Harvey, Griscom & Coburn [2026](https://journals.flvc.org/sal/en/article/view/135198), Figure 3, read by eye).

| Vowel (ms) | *a* | *e* | *i* | *o* | *u* |
| --- | --- | --- | --- | --- | --- |
| Short: measured, model | 125, 124 | 105, 104 | 95, 94 | 108, 107 | 120, 119 |
| Long: measured, model | 292, 291 | 288, 287 | 288, 287 | 268, 266 | 255, 254 |

The side affricates are timed after measurements that Cormac League made for a chapter on lateral ejectives (forthcoming). Jeremy Coburn recorded the words. They are 237 words of two men with [t͡ɬʼ t͡ɬʰ t͡ɬ ɬ], cut into closure, hiss, and silence or breath.

| From release to voice (ms) | Words | Measured, mean and standard deviation | Model |
| --- | --- | --- | --- |
| *tl'* at the start of a word | 72 | 107 ± 31: a hiss of 44, then 63 of silence | 107 |
| *tl'* inside a word | 18 | 84 ± 17: 39, then 45 | 84 |
| *tlh* at the start of a word | 34 | 62 ± 14: 42, then 35 of breath where there was any | 66 |
| *tl* at the start of a word | 13 | 39 ± 16 | 33 |
| *tl'* and *tl* shut inside a word | 18, 12 | 69 ± 28, 76 ± 26 | 64, 71 |

Breath after stops and clicks is from seven speakers (Sands, Maddieson & Ladefoged [1996](https://journals.flvc.org/sal/en/article/view/107401)).

| From release to voice (ms) | Measured | Model |
| --- | --- | --- |
| *k*, *kh*, *k'* | 24, 45, 50 | 22, 45, 49 |
| Clicks without a nasal part | 46 | 28 (*q*), 54 (*qh*) |
| *q'* | 51 | 51 |

All of these are set, not predicted. The study of 1996 did not split clicks into plain and breathy ones. Our two values stand on both sides of its mean (*ours*). Other stops were not measured there, and get the values of *k kh k'*. Two miss: *p* has 34 ms and *t* 16, where we asked for 24. *ts* and *tc* follow *tl*, and how long other consonants are shut is *ours*.

**Pitjantjatjara** lengths are from 28 speakers telling stories, 29,012 vowels (Babinski [2026](https://doi.org/10.1017/S0025100325100832)). The study gives a mean vowel, 74 ms (Table 1), and a model of what makes sounds longer (its appendix). We turned that model into lengths. We scaled it so that the two vowels of a short word have that mean, and the consonants along with them (*ours*).

| Value (ms) | From the study | Model |
| --- | --- | --- |
| Vowel in the first, a middle, and the last syllable | 75, 66, 73 | 72, 70, 69 |
| Long vowel, first syllable | 105 | 103 |
| *k* shut in the first syllable, after it, and later | 62, 64, 55 | 62, 65, 58 |
| *ng* there | 100, 88, 88 | 97, 85, 90 |

| From release to voice (ms) | Measured, start of a word and inside | Model |
| --- | --- | --- |
| *p* | 18, 13 | 7, 6 |
| *t* | 15, 17 | 17, 17 |
| *ṯ* | 15, 15 | 17, 17 |
| *tj* | 34, 22 | 34, 20 |
| *k* | 37, 24 | 38, 23 |

The breath is from nine speakers saying single words (Tabain, Breen, Butcher, Jukes & Beare [2016](https://www.journal-labphon.org/article/id/6184/), Table 3a). It measures the burst of the stop. All these values are set, not predicted, except *p*, which the model can make only shorter or much longer.

- The vowels are between *k* sounds. Beside other consonants they differ by up to 11 ms.
- The study does not say whether its stops include the burst. We took its stops as the closure alone (*ours*).
- Consonants were measured at the start of a syllable. We give those at its end the same length (*ours*), so *ngk* in *wangka* is shut for 177 ms.
- The lengths of [l ɭ ʎ ɾ ɻ] are *ours*. In [ɻ] the tip of the tongue nears the place of [ʈ] without touching. In [ɭ] it touches, and air passes at its sides. The third resonance falls to about 2000 Hz in [ɭ] and 2450 Hz in [ɻ]. We found no measurement for this language to compare it with.
- First syllables were also 1 dB louder. That is left out.

**Kazakh** vowels are measured by their place in the word. The values are means of 271 words that one woman said in a sentence (McCollum & Chen [2021](https://doi.org/10.1017/S0025100319000185), Tables 1 and 15).

| Value (ms) | Measured | Model |
| --- | --- | --- |
| *а* in the first, a middle, and the last syllable | 78, 92, 132 | 78, 92, 133 |
| *ы* there | 33, 42, 77 | 44, 50, 77 |
| From release to voice, *p t k q* | 49, 28, 37, 33 | 49, 28, 35, 31 |
| Voice before the release of *b d g* at the start of a word | 48, 46, 72 | 49, 69, 64 |

The vowels are between stops and, like the breath, are set, not predicted. The voice of *b d g* is not set: it follows from the closure.

- *ы* between two voiceless stops gets 10 ms more than measured (*ours*). Without that it lost its voice. She dropped some of these vowels altogether, and those are not in the means.
- The other high vowels *і ұ ү* follow *ы*, and the rest follow *а* (*ours*). Other studies also find two such groups, but this speaker’s single words did not show them.
- She had longer vowels in open syllables than in closed ones. In the model that holds only at the end of a word, by 12 ms.
- First syllables were also 1 to 3 dB louder. That is left out.
- No consonant was measured. Their lengths are *ours*.

**Greenlandic** counts beats. Each vowel has one, or two if long, and a long consonant adds one. No syllable is stressed. All lengths are from single words, or words in a short frame, by Nagano-Madsen ([1988](https://journals.lub.lu.se/LWPL/en/article/view/17132), [1990](https://journals.lub.lu.se/LWPL/en/article/view/2590)).

| Value (ms) | Measured | Model |
| --- | --- | --- |
| Short and long vowel, one woman | 91, 220 | 92, 221 |
| Single *p t k q*, two speakers | 91, 95, 94, 103 | 92, 95, 94, 103 |
| Long *p t k q* | 209, 192, 180, 198 | 210, 192, 180, 198 |
| The words *ataata*, *ataataa*, *ataataata*, *ataatatta* | 675, 833, 997, 978 | 673, 832, 988, 956 |

Vowels and stops are set, not predicted. The last vowel is set from the first two words, and the other two words follow from the rest. How the last syllable divides into consonant and vowel is *ours*. So are breath after stops, and the lengths of other consonants, which are about 95 ms and get 99 more when long. In running speech vowels are shorter, 56 to 66 ms. The model has only the careful kind.

**Vietnamese** borrows the order of consonant, vowel, and tone from Thai. We know no such measurement for Vietnamese. How long a syllable lasts depends on its tone.

| Value (ms) | Measured | Model |
| --- | --- | --- |
| Vowel with the tone ˧, ˨˩, ˧˦, ˦ˀ˥ | 250, 255, 230, 250 | 252, 257, 232, 252 |
| Vowel with the tone ˧˩ | 160 | 162 |
| Vowel with the tone ˧˨ˀ | 125, and about 75 of creak | 204 in all |
| Vowel before a last stop, with ˦˥ and ˧˨ | 200, 130 | 199, 145 |

These are set, not predicted. They are read by eye from plots of one man (Kirby, Figure 2), and the creak from one word of a woman (Figure 3). The rest is *ours*: a short vowel before a stop lasts .7 as long, a vowel and its last nasal share the time as in Thai, syllables before the last are .7 as long, and [tʰ] has the breath of Thai. The voice of [ɓ ɗ] starts about 80 to 105 ms before the release. In Figure 3 it is 55 to 75.

## 8. Gestures

- **Vowels** use the postures of the [vowel chart](vowels.md).
- **Stops and nasals of the tongue** close with the same slit as an affricate, 1.5 mm past contact, so contact does not depend on the vowels around it. This differs from **Add** in the score editor, which searches for a tongue target.
- **/l ɹ j w/** use the whole postures of the [consonant chart](consonants.md). In /l/ the sides open to 30 mm².
- **[c ɟ]** close at the place of [ɲ]. **[ʎ]** has the tongue of /j/ with contact behind the teeth ridge and open sides. **[ɥ]** has the tongue of /j/ with rounded lips. All are *ours*.
- **The jaw** stays with the vowel in /l ʎ/, as in the other tongue tip sounds. Before this, /l/ after [o] shut the rounded lips for a moment, as in *sol*.
- **The tap** is one brief contact. **The trill** is four contacts, 36 ms apart or close to it. The beat is imposed. It does not come from the air, as it would in a speaker.
- **Glottis.** Aspirated stops open it 55 ms after the closure begins. Plain ones open it 3.7 mm from 45 to 90 ms after the lips or tongue start to move, which is about when they meet. So voice runs on for 9 to 18 ms after the mouth shuts, the folds are widest a little before the middle of the closure, and voice is back 4 to 17 ms after the release. In Dutch, whose plain stops are of this kind, the folds are widest at about the middle of the closure ([Hoole & Bombien 2017](https://www.phonetik.uni-muenchen.de/~hoole/pdf/hoolebombien_jslhr_60_2017.pdf)). The numbers are *ours*. After a voiceless sound, as in *spy*, the folds are apart already, so the gesture starts with the stop. Until 2 January 2027 it always did, and voice stopped up to 20 ms before the lips met. Where vowel lengths were measured, a vowel before a plain [p] or [k] now ends a few ms sooner to make up for it.
- **Breath.** Lung pressure rises as the first sound forms and falls after the last. Without this the model voices the resting tract, which sounds like an extra vowel. Older scores have no breath gesture and keep constant pressure, so *pie* and *spy* are unchanged.

After a last fricative without voice, the lungs stop pushing 15 ms before the mouth opens (*ours*). They used to push for 80 ms more, and a puff of breath nearly as loud as [s] followed, so *strength* ended like *strengths*. In PAVANE the puff is now about 15 dB weaker than before.

- **Implosives.** A voiced stop whose larynx moves down by 14 mm while the folds are pressed together. The mouth's pressure is then near or below zero at the release, and the voice never stops. The size is *ours*, set to match the [consonant chart](consonants.md).
- **[ᵐb] and its like** are one closure. The nose is open at first and shuts before the mouth opens. When it shuts is *ours*. In [ᵐpʼ] the folds shut after the nose does.
- **Slack voice**, written [ʱ], parts the folds by 2.5 mm as the closure opens (*ours*), and lowers [pitch](pitch.md).
- **A nasal that is a syllable** is a long closure in the posture of the next vowel.
- **Clicks** are described on the [tract page](tract-link.md#clicks).

## 9. What we checked

`node tests/text.cjs` checks:

- 30 Spanish, 10 English, 23 Greek, and 12 French spellings against pronunciations written by hand
- that writing and reading IPA agree, for every 97th word in both dictionaries
- that every link settles where the analysis says it should, for every 388th English and 970th French word
- that the nose is shut during [b] and open in the vowel of *bombe*, and that each nasal vowel is near its target
- the Greek and French ratios above
- in 34 words, that each stop, nasal, affricate, and tap closes the airway, each vowel is voiced for over 60 ms, and nothing is voiced before or after the word
- that Spanish [β̞ ð̞ ɣ̞] leave a gap, close when the same gesture lasts 200 ms, and are tighter with stress
- that stressed vowels are 1.2 to 1.4 times as long, and unstressed ones nearer to the middle
- that full breath gives exactly the old air pressure, breath noise, and hiss. Only the start of the voice differs, because it begins from silence

`node tests/german.cjs` checks 17 German spellings, the endings, the vowels, 12 words from start to sound, and the two ratios above.

`node tests/japanese.cjs` checks kana spellings, beats, the comparisons above, and pitch.

`node tests/korean.cjs` checks 171 examples from the Standard Pronunciation, 19 with hidden tense consonants, the vowels, closures, and voicing of 8 words, and the values above. `node tests/portuguese.cjs` checks 53 spellings, the vowels, 12 words from start to sound, and the length of nasal vowels. `node tests/chinese.cjs` checks 20 pinyin spellings, that Zhuyin can spell every pinyin syllable we know, the vowels, 10 words from start to sound, the order of consonant, vowel, and tone, and the shape of each tone.

`node tests/polish.cjs`, `node tests/hindi.cjs`, `node tests/hawaiian.cjs`, `node tests/tashlhiyt.cjs`, `node tests/kiche.cjs`, `node tests/mohawk.cjs`, `node tests/indonesian.cjs`, `node tests/tagalog.cjs`, `node tests/nungon.cjs`, `node tests/even.cjs`, `node tests/irish.cjs`, `node tests/tokpisin.cjs`, `node tests/haitian.cjs`, `node tests/tamil.cjs`, `node tests/nahuatl.cjs`, `node tests/basque.cjs`, `node tests/guarani.cjs`, `node tests/mongolian.cjs`, `node tests/dinka.cjs`, `node tests/mapudungun.cjs`, `node tests/triqui.cjs`, `node tests/armenian.cjs`, `node tests/kabardian.cjs`, `node tests/vietnamese.cjs`, `node tests/greenlandic.cjs`, `node tests/danish.cjs`, `node tests/kazakh.cjs`, `node tests/pitjantjatjara.cjs`, `node tests/hadza.cjs`, `node tests/russian.cjs`, `node tests/georgian.cjs`, `node tests/estonian.cjs`, `node tests/thai.cjs`, `node tests/quechua.cjs`, and `node tests/swahili-xhosa.cjs` check spellings, whole words from start to sound, and the values above. `node tests/sources.cjs` checks that the panel **About the … model** covers every language, and that these pages have each of its links.

`node tests/words.cjs` checks words from the Chinese, Japanese, and Portuguese dictionaries, words in Latin letters against the same words in their own script, and that a sample of both large dictionaries can be planned. `node tests/stress.cjs` checks the pitch of stressed syllables. `node tests/arabic.cjs` checks Arabic spelling, lengths, and emphatic consonants. `node tests/italian.cjs` checks Italian spelling, that a sample of the list can be planned, the vowels, lengths, and pitch. `node tests/navajo.cjs` checks Navajo spelling, vowels, lengths, ejectives, and tones. `node tests/maori-yoruba.cjs` checks spelling, vowels, lengths, double stops, and pitch in those two languages. `node tests/turkish-finnish.cjs` checks spelling, lengths, and pitch in those two languages.

## Limits

- **Every word is said as a short statement.** Pitch does not change for questions or lists.
- **Tense consonants** differ here in breath, length, and pitch. Speakers also change their voice quality, which the model does not.
- **The same stress rule for English and Spanish.** Reviews describe a larger stress difference in English. Here it differs only through its [ə].
- **No lengthening at the end of a word,** except in French, Thai, Japanese, Korean, and Chinese, although speakers do this. In German, Samlowski et al. measured 229 ms for prefixes at the end of a phrase, against 140.
- **Shared sounds are the same in every language.** Greek and Spanish /e o/ use the close-mid postures. Greek /s/ and French /t d/ are not adjusted.
- **Greek /i u/ keep their voice** without stress, although speakers often lose it.
- **Slow and careful.** Two cycles per second is slower than conversation. It leaves room for vowels in closed syllables.
- **No blending rule between sounds.** English /l/ is the same at both ends of a word, and nasals do not spread beyond their own 50 ms.
- **One word at a time.** Four consonants cannot begin a syllable, except in Polish, Russian, and Georgian. A Georgian word without a vowel is refused.
- **Not compared with TaDA** or with recordings. See the [coverage list](tada.md).

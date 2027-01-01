'use strict';
// What the model of each language is based on, for the panel beside the tract. Links are written as [text](address).
// The full account, with every number, is in docs/text.md, docs/vowels.md and docs/pitch.md. "Ours" means a value we chose.
const LanguageSources=(()=>{
  const chart='The postures of the [vowel chart](../gl08/index.html), set from reference values for a man’s voice (Catford 2001, as listed in [Wikipedia](https://en.wikipedia.org/wiki/Formant)). They are not measurements of this language.';
  return {
    en:{voice:'General American.',rows:[
      ['Sounds','[CMU Pronouncing Dictionary](https://github.com/cmusphinx/cmudict).'],
      ['Vowels','American men for *bit*, *bat*, and *book* ([Peterson & Barney 1952](https://doi.org/10.1121/1.1906875)). The rest are from the [vowel chart](../gl08/index.html).'],
      ['Timing','Stressed and unstressed syllables of ten Americans ([Zhang, Nissen & Francis 2008](https://doi.org/10.1121/1.2902165)).'],
      ['Pitch','Time of the peak from [Grabe 1998](https://www.phon.ox.ac.uk/files/people/grabe/thesis.html), size from [Eriksson & Heldner 2015](https://www.isca-archive.org/interspeech_2015/eriksson15_interspeech.html).']],
      ours:'How far apart consonants in a cluster start, and how long most consonants last.'},
    da:{voice:'Standard Danish of Copenhagen. Most measurements are from speakers recorded between about 1970 and 1987.',rows:[
      ['Sounds','The [Danish lexicon](https://www.nb.no/sprakbanken/en/resource-catalogue/oai-nb-no-sbr-26/) of Nordisk Språkteknologi, published by the National Library of Norway. We write its sounds much as Grønnum does ([1998](https://doi.org/10.1017/S0025100300006290)).'],
      ['Vowels','Eight men saying words ([Fischer-Jørgensen 1972](https://tidsskrift.dk/ARIPUC/article/view/130908)).'],
      ['Lengths','Vowels from five speakers ([Bundgaard 1980](https://tidsskrift.dk/ARIPUC/article/view/131738)). Stops from up to 18 speakers ([Fischer-Jørgensen 1980](https://tidsskrift.dk/ARIPUC/article/view/131741)).'],
      ['Stød','What it does to lengths and pitch, from [Fischer-Jørgensen 1987](https://tidsskrift.dk/ARIPUC/article/view/131884). When it starts, from [Grønnum & Basbøll 2003](https://www.internationalphoneticassociation.org/icphs-proceedings/ICPhS2003/papers/p15_0455.pdf).'],
      ['Pitch','Three speakers, read by eye from plots in [Fischer-Jørgensen 1987](https://tidsskrift.dk/ARIPUC/article/view/131884).']],
      ours:'The vowel in *år*, vowels without stress, how near the tongue comes in the soft *d*, and how deep the pitch falls in stød.'},
    de:{voice:'Standard German.',rows:[
      ['Sounds','[German Wiktionary](https://de.wiktionary.org).'],
      ['Vowels','Twelve recordings of men reading ([Pätzold & Simpson 1997](https://www.ipds.uni-kiel.de/kjk/pub_exx/aipuk32/mpas.pdf)).'],
      ['Timing','Stress from [Samlowski, Möbius & Wagner 2014](https://www.coli.uni-saarland.de/~moebius/documents/samlowski_etal_2014_fpsyg-05-00500.pdf). Long and short vowels from Hoole & Mooshammer 2002, known only through later work.'],
      ['Pitch','Time of the peak from [Grabe 1998](https://www.phon.ox.ac.uk/files/people/grabe/thesis.html).']],
      ours:'The size of the pitch rise, which is the English one.'},
    es:{voice:'A general Latin American accent.',rows:[
      ['Sounds','Spelling rules, written by us.'],['Vowels',chart],
      ['Timing','English stress ratio ([Zhang, Nissen & Francis 2008](https://doi.org/10.1121/1.2902165)). Weaker vowels without stress from ten speakers ([Bland 2016](https://vtechworks.lib.vt.edu/server/api/core/bitstreams/8a24097a-96a8-415b-bf81-66d24f3bed52/content)).'],
      ['b d g','One target just past contact ([Parrell 2011](https://doi.org/10.1515/labphon.2011.016)).'],
      ['Pitch','Two men saying single words ([Yao 2014](https://doi.org/10.3989/loquens.2014.011)).']],
      ours:'Using English timing for Spanish, and extending the account of *b* to *d* and *g*.'},
    fr:{voice:'Standard French.',rows:[
      ['Sounds','[Lexique](http://www.lexique.org) dictionary.'],['Vowels',chart],
      ['Nasal vowels','MRI and sound from four Belgian speakers ([Delvaux 2007](https://hdl.handle.net/20.500.12907/11641)).'],
      ['Timing','The long last syllable from [Kehoe 2022](https://doi.org/10.1177/00238309211030312).'],
      ['Pitch','The pattern of [Jun & Fougeron 2002](https://sunahjun.humspace.ucla.edu/pdf/Probus-French.pdf).']],
      ours:'The size of the pitch movements.'},
    pt:{voice:'São Paulo, Brazil.',rows:[
      ['Sounds','Spelling rules, with open and close *e o* from Wiktionary, through [WikiPron](https://github.com/CUNY-CL/wikipron).'],
      ['Vowels','Ten men from São Paulo ([Escudero and others 2009](https://doi.org/10.1121/1.3180321)). Nasal ones from five men from Florianópolis ([Seara 2000](https://fonapli.paginas.ufsc.br/files/2020/04/Tese_Izabel_Seara.pdf)).'],
      ['Timing','Longer nasal vowels from Seara. Stress as in English, which lies between two Brazilian measurements she gives.'],
      ['Pitch','Word lists in [Barbosa and others 2013](https://www.isca-archive.org/interspeech_2013/barbosa13_interspeech.html).']],
      ours:'When the nose opens and closes.'},
    it:{voice:'Standard Italian.',rows:[
      ['Sounds','Spelling rules, with stress and open vowels from [Wiktionary](https://kaikki.org/dictionary/Italian/).'],
      ['Vowels','Five men on television news (Albano Leoni and others 1995), read from a chart in [Kenstowicz](http://lingphil.mit.edu/papers/kenstowicz/kenstowicz-2.pdf).'],
      ['Timing','Single and long consonants of six speakers ([Di Benedetto & De Nardis 2020](https://arxiv.org/abs/2005.06959)).'],
      ['Pitch','Time of the peak from three speakers in Pisa ([Gili Fivela 2002](https://mail.sprosig.org/sp2002/pdf/gili.pdf)).']],
      ours:'The size of the pitch movements, and vowels without stress.'},
    hi:{voice:'Standard Hindi. The vowels are those of young men from Delhi.',rows:[
      ['Sounds','Spelling rules, written by us after [Ohala 1994](https://doi.org/10.1017/S0025100300004990) and compared with [WikiPron](https://github.com/CUNY-CL/wikipron), a list made from Wiktionary. It also supplies the words that the rules get wrong.'],
      ['Vowels','Five men aged 15 to 20 ([Yadav, Acoustic Space of Hindi Vowels](https://linguistics.uok.edu.in/Files/f6ec3740-422d-4ac1-9f52-ddfe2cffcb28/Journal/16d6b669-eaba-40fe-ac1c-7a6ebf7824e6.pdf)).'],
      ['Timing','Vowels, long and short consonants, and breath after stops: three men ([Ohala & Ohala 1992](https://www.isca-archive.org/icslp_1992/ohala92_icslp.pdf)), mostly read by eye from plots.'],
      ['Pitch','The pattern of [Genzel & Kügler 2010](https://www.isca-archive.org/speechprosody_2010/genzel10_speechprosody.pdf): low at the start of a word, high toward its end, and low at the end of a statement.']],
      ours:'The size of the pitch movements, how far the vocal folds part in a breathy stop, last vowels, and the consonants that the study of timing left out.'},
    quc:{voice:'K’iche’ as spoken in Chichicastenango, Guatemala. Some other towns have long and short vowels instead of tense and lax ones.',rows:[
      ['Sounds and stress','Spelling rules, written by us after [Wood 2020](https://elizabethawood.github.io/files/Wood2020.pdf) and [Wood 2025](https://doi.org/10.1017/S0025100325100698).'],
      ['Dropped vowels','Lax vowels beside the stress are dropped, as in over 90 percent of such cases in the speech of eight people ([Wood 2025](https://doi.org/10.1017/S0025100325100765)).'],
      ['Vowels','Means of five men ([Wood 2020](https://elizabethawood.github.io/files/Wood2020.pdf)). How long tense, lax and glottalized vowels last is from 11 speakers ([Wood 2025](https://doi.org/10.1017/S0025100325100698)).'],
      ['Glottal sounds','Glottalized vowels almost never close fully. Before a voiceless consonant, and before a glottal stop that ends the word, the voice is creaky here, as it was in 35 and 62 percent of recordings (same paper). That *b’* is drawn inward and the others are ejectives is from there and from [Bennett and others](https://people.ucsc.edu/~rbennett/resources/papers/pdfs/Bennett%20et%20al%20%28to%20appear%29%20-%20Glottalized%20stops%20and%20affricates%20in%20Eastern%20Mayan%20languages.pdf).'],
      ['Breath','Stops at the end of a word end in a puff of breath, as in most Mayan languages ([Bennett 2016](https://doi.org/10.1111/lnc3.12148)).']],
      ours:'How long consonants are held, breath after stops at the start of a syllable, how hard the folds press in a glottalized vowel, when creaky voice starts, the lengths of vowels without stress, and the size of the pitch movements. No K’iche’ study with these numbers was found.'},
    id:{voice:'Standard Indonesian. The speaker of the recordings is from Central Java.',rows:[
      ['Sounds and stress','Spelling rules, written by us after [Soderberg & Olson 2008](https://doi.org/10.1017/S0025100308003320). Which *e* is [e], which the spelling hides, is from [WikiPron](https://github.com/CUNY-CL/wikipron), a list made from Wiktionary.'],
      ['Vowels','[i e a o u ə]: means of 13 men who grew up with Toba Batak, Javanese, or Sundanese, saying vowels alone ([van Zanten & van Heuven 1984](https://hdl.handle.net/1887/2828)). [ɪ ɛ ɔ ʊ]: our measurements of a few words in the recordings of Soderberg & Olson, one man of 66.'],
      ['Timing','How long vowels last is set after the same recordings, read by eye.']],
      ours:'How long consonants last, breath after stops, and all of the pitch. Whether Indonesian has word stress at all is disputed, and the pitch here is a plain statement with a small peak before the last syllable.'},
    moh:{voice:'Mohawk (Kanien’kéha), with *r* as in the east, [ɾ], and *tsi* as in the west and center, [d͡ʒ].',rows:[
      ['Sounds and stress','Spelling rules, written by us after [Renard 2023](https://www.wailconference.org/proceedings) and the [Kanien’kéha language profile](https://languageprofiles.ca/home/kanienkeha/) (McFadden, Ozburn, Renard & Venegas Guillen 2025).'],
      ['Vowels and timing','Vowels read by eye from a plot, the length of short and long ones, and breath after stops: one man from Tyendinaga, who learned Mohawk after English (Renard 2023). He may say the vowels closer to the middle than first-language speakers do.'],
      ['Pitch','Our measurements of 18 words said by Tekahawáhkwen Onwá:ri McDonald in the recordings of the language profile.'],
      ['Glottal stop','The vowel before it is creaky, and a glottal stop that ends a longer word is mostly not heard (Renard 2023).']],
      ours:'How long most consonants last, when creaky voice starts, and where syllables divide. We found no measurements of more than one speaker.'},
    shi:{voice:'Tashlhiyt Berber as spoken around Agadir, Morocco.',rows:[
      ['Sounds and syllables','Spelling rules, written by us after [Ridouane 2014](https://doi.org/10.1017/S0025100313000388) and compared with [WikiPron](https://github.com/CUNY-CL/wikipron), a list made from Wiktionary. Where syllables divide follows the examples in that paper and in [Ridouane 2008](https://shs.hal.science/halshs-00382862).'],
      ['Vowels','Five speakers, beside plain and emphatic consonants, read by eye from a plot ([Ridouane 2014](https://doi.org/10.1017/S0025100313000388)).'],
      ['Timing','How long single and long consonants last, and breath after stops, are from the same paper. That new consonants in front do not move the last one is from [Hermes and others 2011](https://shs.hal.science/halshs-00636854).'],
      ['Pitch','A peak on the last vowel, or on an open consonant in a word without one, then a fall ([Grice and others 2011](https://www.internationalphoneticassociation.org/icphs-proceedings/ICPhS2011/OnlineProceedings/RegularSession/Grice/Grice.pdf), [Röttger and others 2012](https://www.isca-archive.org/speechprosody_2012/rottger12_speechprosody.pdf)).']],
      ours:'How one division into syllables is weighed against another, where the tongue rests between consonants, the lengths of vowels, nasals, *l* and *r*, how rounded consonants are made, and the size of the pitch movements.'},
    tl:{voice:'Tagalog of Manila, the base of Filipino.',rows:[
      ['Sounds and stress','Spelling rules, written by us. Stress and the last glottal stop, which everyday spelling hides, are from [WikiPron](https://github.com/CUNY-CL/wikipron), a list made from Wiktionary.'],
      ['Vowels','Three men and three women speaking freely ([Intlekofer 2012](https://dgintlekofer.ws.gc.cuny.edu/files/2021/08/Intlekofer_TagalogLowering.pdf), from the Filipino Speech Corpus). That paper gives places without units. We turned them into Hz with the *i* and *a* of Indonesian men.'],
      ['Timing and pitch','One speaker saying one pair of words, *ábot* and *abót* ([Zuraw & Roca 2025](https://doi.org/10.1017/S0952675725000041), Figure 1).'],
      ['Breath and early voice','One mean for *p t k* and one for *b d g* (Abella and others 2015, as given by [Li 2021](https://cla-acl.ca/pdfs/actes-2021/Li-Voice_onset_time_in_Winnipeg.pdf)).']],
      ours:'The scale of the vowels, the length of a stressed vowel in a closed syllable, how long most consonants last, and how all of this carries over to longer words.'},
    kk:{voice:'Kazakh of Kazakhstan. The measurements are from one woman from the southeast of the country.',rows:[
      ['Sounds','Spelling rules, written by us after [McCollum & Chen 2021](https://doi.org/10.1017/S0025100319000185) and compared with [WikiPron](https://github.com/CUNY-CL/wikipron), a list made from Wiktionary.'],
      ['Vowels','The first syllables of 272 words, and how vowels move forward in the last syllable (the same paper, Tables 6, 16, and 17). We divided by 1.17 for the vocal tract of a man.'],
      ['Timing','Vowels by their place in the word, and the breath after stops (the same paper, Tables 15 and 1).'],
      ['Pitch','The highest pitch of each vowel, by its place in the word (the same paper, Table 14).']],
      ours:'The lengths of consonants, and the lengths of vowels other than *а* and *ы*.'},
    hts:{voice:'Hadza of northern Tanzania. The vowels are those of three men.',rows:[
      ['Sounds and tones','Spelling rules and words, written by us after [Harvey, Griscom & Coburn 2026](https://journals.flvc.org/sal/en/article/view/135198) and Coburn’s 2024 dissertation at Indiana University, *The Hadza Language*, first 80 pages read. Hadza has no agreed spelling.'],
      ['Vowels','Three men, read by eye from plots of resonances and of lengths (the same paper, Figures 2 and 3).'],
      ['Breath','After *k*, *kh*, *k’*, and clicks, seven speakers ([Sands, Maddieson & Ladefoged 1996](https://journals.flvc.org/sal/en/article/view/107401)).'],
      ['*tl*, *tlh*, *tl’*','How long the closure, the hiss, and the silence last: two men, 237 words with these sounds or *hl*. Measured by Cormac League for a chapter on lateral ejectives (forthcoming), in recordings by Jeremy Coburn.'],
      ['Clicks','The [consonant chart](../gl09/index.html) model, as for Xhosa.']],
      ours:'The spelling, breath after other consonants, the lengths of closures, how far apart the two tones are, and the split between clicks with and without breath.'},
    pjt:{voice:'Pitjantjatjara of central Australia. The vowels are those of three women.',rows:[
      ['Sounds','Spelling rules, written by us after [Tabain & Butcher 2014](https://doi.org/10.1017/S0025100314000073).'],
      ['Vowels','5,458 vowels of three women, read by eye from a plot (the same paper, Figure 3). We divided by 1.17 for the vocal tract of a man.'],
      ['Lengths','28 speakers telling stories, 29,012 vowels ([Babinski 2026](https://doi.org/10.1017/S0025100325100832)). We turned its model of the first syllable, last syllable, and long vowels into lengths.'],
      ['Breath','After stops, from nine speakers ([Tabain and others 2016](https://www.journal-labphon.org/article/id/6184/), Table 3a).'],
      ['Pitch','How much the first syllable is raised, and how far pitch moves in a vowel (Babinski 2026).']],
      ours:'The lengths of *l*, *r*, and their like, where pitch falls in the last vowel, and how near the tongue comes in [ɻ].'},
    kl:{voice:'West Greenlandic (Kalaallisut).',rows:[
      ['Sounds','Spelling rules, written by us after Wikipedia ([Greenlandic phonology](https://en.wikipedia.org/wiki/Greenlandic_phonology), [Inuit phonology](https://en.wikipedia.org/wiki/Inuit_phonology)) and compared with [WikiPron](https://github.com/CUNY-CL/wikipron), a list made from Wiktionary.'],
      ['Vowels','29 stressed vowels of one man, read off a plot ([Wood 1971](https://journals.lub.lu.se/LWPL/en/article/view/16691), Figure 3).'],
      ['Lengths','Vowels from one woman, and single and long stops from two speakers ([Nagano-Madsen 1990](https://journals.lub.lu.se/LWPL/en/article/view/2590)). Whole words ([Nagano-Madsen 1988](https://journals.lub.lu.se/LWPL/en/article/view/17132)).'],
      ['Pitch','Three words of one woman, read by eye from a plot ([Nagano-Madsen 1993](https://journals.lub.lu.se/LWPL/en/article/view/2510)).']],
      ours:'Breath after stops, the lengths of consonants other than stops, and the pitch of words with fewer than three beats.'},
    haw:{voice:'Hawaiian. The vowels are those of one man, a native speaker.',rows:[
      ['Sounds','Spelling rules, written by us after [Parker Jones 2018](https://doi.org/10.1017/S0025100316000438) and compared with [WikiPron](https://github.com/CUNY-CL/wikipron), a list made from Wiktionary.'],
      ['Vowels','Short vowels of one man reading a passage, read by eye from a plot whose points lie far apart (same paper). Long *a* is lower in the mouth, as the paper found.'],
      ['Breath','After *p* and *k*, from the same man (same paper).'],
      ['Timing','Vowels that glide, from interviews with eight elders ([Kettig 2023](https://www.internationalphoneticassociation.org/icphs-proceedings/ICPhS2023/full_papers/798.pdf)), read by eye from a plot.']],
      ours:'How low long *a* is, the lengths of short vowels and consonants, and the pitch, which is the Māori one. No study of Hawaiian pitch was found that gives sizes.'},
    ru:{voice:'Standard Russian. The vowels are those of a man from Moscow.',rows:[
      ['Sounds','Spelling rules, written by us after [Yanushevskaya & Bunčić 2015](https://doi.org/10.1017/S0025100314000395) and compared with [WikiPron](https://github.com/CUNY-CL/wikipron), a list made from Wiktionary.'],
      ['Stress','[OpenRussian](https://github.com/Badestrand/russian-dictionary), which marks it on every form of a word. WikiPron adds words that it lacks.'],
      ['Vowels','One man of 19, the only man of nine speakers, read from plots ([Padgett & Tabain 2005](https://doi.org/10.1159/000087223)). How long they last is the mean of all nine.'],
      ['Soft consonants','The tongue starts to rise about 20 ms after the lips start to close: four speakers, with sensors on the tongue ([Oh and others 2024](https://doi.org/10.16995/labphon.10185), read by eye from a plot).'],
      ['Stops','How long they stay shut, and their voice: 14 speakers from St. Petersburg ([Ringen & Kulikov 2012](https://ojs.ung.si/index.php/JSL/article/view/238)).'],
      ['Pitch','Five women saying words alone as statements ([Makarova 2007](https://cla-acl.artsci.utoronto.ca/pdfs/actes-2007/Makarova.pdf)), partly read by eye from a plot.']],
      ours:'How far the back of the tongue rises in hard consonants, the hiss of soft *t* and *d*, and the lengths of all consonants but the stops.'},
    pl:{voice:'Standard Polish.',rows:[
      ['Sounds','Spelling rules, written by us from general descriptions such as [Polish phonology](https://en.wikipedia.org/wiki/Polish_phonology).'],
      ['Vowels','Men’s values quoted by [Balas 2009](https://doi.org/10.2478/v10015-009-0009-2). [ɔ] is from Wierzchowska 1980, quoted by [Cęcelewski & Gendrot 2025](https://doi.org/10.21437/HSCR.2025-10).'],
      ['Timing','Stressed vowels are 1.2 times as long (Nowak 2006, seen only in search results).'],
      ['Pitch','Studies agree that pitch marks the main stress, as reviewed by [Oliver & Grice 2003](https://www.internationalphoneticassociation.org/icphs-proceedings/ICPhS2003/papers/p15_2027.pdf).']],
      ours:'The size and time of the pitch movements, breath after *p t k*, and how four consonants in a row are timed.'},
    el:{voice:'Standard Modern Greek.',rows:[
      ['Sounds','Spelling rules, written by us.'],['Vowels',chart],
      ['Timing','Length and size of vowels without stress ([Christodoulidou, Nicolaidis & Stamovlasis 2023](https://doi.org/10.21437/Interspeech.2023-995)).'],
      ['Pitch','The pattern of [Baltazani 2003](https://www.isca-archive.org/eurospeech_2003/baltazani03_eurospeech.html).']],
      ours:'The size of the pitch movements, which is the English one.'},
    ar:{voice:'Standard Arabic, with vowels from Cairo.',rows:[
      ['Sounds','Spelling rules, and Wiktionary for words without vowel marks, through [WikiPron](https://github.com/CUNY-CL/wikipron).'],
      ['Vowels','Six speakers from Cairo ([Norlin 1984](https://journals.lub.lu.se/LWPL/article/view/16927)).'],
      ['Timing','Vowels from Norlin. Long consonants from four Libyan speakers ([Issa 2023](https://www.isca-archive.org/interspeech_2023/issa23_interspeech.html)). Breath after *t* and *ṭ* from [Abudalbuh 2011](https://journals.ku.edu/kwpl/article/view/17445).'],
      ['Pitch','Egyptian Arabic ([Hellmuth 2006](https://www.sfb632.uni-potsdam.de/downloads/publications/D2_Hellmuth%202006.pdf), [2007](https://eprints.whiterose.ac.uk/43996/)).']],
      ours:'Mixing several countries in one voice, and the time of the pitch peak.'},
    yuw:{voice:'Nungon of the village of Towet, in the Uruwa valley of Papua New Guinea.',rows:[
      ['Sounds and stress','Spelling rules, written by us from the grammar of [Sarvasy 2014](https://doi.org/10.25903/7d6p-6746). Words with stress elsewhere are in a list taken from it.'],
      ['Vowels','Two men telling stories ([Sarvasy and others 2022](https://doi.org/10.3389/fpsyg.2022.805447)).'],
      ['Lengths','Short and long vowels of seven people telling stories, from the same paper.'],
      ['Pitch','One word, *yuugok*, read by eye from a plot in [Sarvasy 2014](https://doi.org/10.25903/7d6p-6746).']],
      ours:'How long the puffs of breath and the consonants last, where in the word pitch starts to fall, and that stress does not change the length of a vowel.'},
    nv:{voice:'Navajo (Diné Bizaad).',rows:[
      ['Sounds','Spelling rules. The spelling shows every sound, tone, and length.'],
      ['Vowels','Seven women (McDonough, Ladefoged & George 1993, as listed in [Wikipedia](https://en.wikipedia.org/wiki/Navajo_phonology)), lowered to a man’s range.'],
      ['Timing','Vowels of 15 speakers ([Zhang 2001](https://roa.rutgers.edu/files/452-0701/452-0701-ZHANG-0-0.PDF)). Breath and ejectives from McDonough & Ladefoged 1993, as listed by [Palakurthy](https://par.nsf.gov/servlets/purl/10090186).'],
      ['Tones','[McDonough 2019](https://www.sas.rochester.edu/cls/assets/pdf/working/fall-19/5mcdonoughthirdpaper.pdf), read by eye.']],
      ours:'The lengths of closures, and how much women’s vowels were lowered.'},
    ka:{voice:'Standard Georgian.',rows:[
      ['Sounds','Spelling rules, written by us from [Shosted & Chikovani 2006](https://doi.org/10.1017/S0025100306002659) and [Wikipedia](https://en.wikipedia.org/wiki/Georgian_language).'],
      ['Vowels','One man from Tbilisi (Shosted & Chikovani), read by eye.'],
      ['Groups of consonants','Three speakers, with sensors on the tongue and lips ([Crouch and others 2023](https://doi.org/10.1017/S0025100323000026)). Each consonant lets go before the next one forms. The vowel is linked only to the last one, as in their [study of 2022](https://doi.org/10.21437/SpeechProsody.2022-44).'],
      ['Breath','*p t k* in twelve speakers ([Beguš 2020](https://gbegus.github.io/assets/pdf/BegusCaucasian.pdf)). Ejectives in five ([Vicenik 2008](https://escholarship.org/uc/item/63t1324h)).'],
      ['Vowel length','The first vowel in words said alone ([Crouch and others 2023](https://www.internationalphoneticassociation.org/icphs-proceedings/ICPhS2023/full_papers/613.pdf)), and the pattern of the rest from [Borise 2019](https://lnborise.github.io/assets/Borise_PDA_GeorgianStress.pdf).'],
      ['Pitch','A peak on the first syllable, 2.6 semitones up, in one speaker (Selmer 1935, as cited by Borise).']],
      ours:'The lengths of consonants, the size of the last fall, breath in *ts* and *ch*, and how groups inside a word are split.'},
    qu:{voice:'Based on Bolivian and Cuzco Quechua: sounds and vowels from Bolivia, pitch from Cuzco, Peru.',rows:[
      ['Sounds','Spelling rules, written by us. *q* follows eight Bolivian speakers ([Gallagher 2022](https://doi.org/10.1017/S0025100322000135)): often a voiced [ʁ] between vowels.'],
      ['Vowels','Five Bolivian men ([Holliday & Martin 2017](https://doi.org/10.1017/S0025100317000512)). *i* and *u* are lower next to *q*, as in their study.'],
      ['Ejectives','Twelve speakers from Cochabamba, Bolivia (Gallagher & Whang, manuscript, 2013), read by eye.'],
      ['Pitch','Four men from Cuzco ([O’Rourke 2009](https://doi.org/10.1017/S0025100309990144)). Sizes are read by eye.']],
      ours:'Breath after plain and aspirated stops, the lengths of most sounds, and combining two countries in one voice.'},
    mi:{voice:'Two men born about 1885, except that *wh* is today’s [f].',rows:[
      ['Sounds','Spelling rules. Stress as described in [Thompson and others 2011](https://www.isca-archive.org/interspeech_2011/thompson11_interspeech.html).'],
      ['Vowels and timing','The same two men ([Maclagan and others 2004](https://nzlingsoc.org/wp-content/uploads/2024/01/TR47MaclaganEtAl.pdf)).'],
      ['Pitch','A high peak on the stress, then a fall (Thompson and others).']],
      ours:'The size of the pitch movements, and which vowels glide together.'},
    yo:{voice:'Standard Yoruba.',rows:[
      ['Sounds','Spelling rules. The spelling shows every sound and tone.'],
      ['Vowels','Four men ([Przezdziecki 2005](https://zenodo.org/records/3967375)), read by eye. [u] is adjusted from another dialect.'],
      ['Timing','The first vowel of a word, for one man in the same study.'],
      ['Tones','A man and a woman ([Shittu 2022](https://al-kindipublisher.com/index.php/ijllt/article/view/4220)).']],
      ours:'The lengths of all later vowels and of the consonants.'},
    sw:{voice:'Standard Swahili, as spoken in Tanzania and Kenya.',rows:[
      ['Sounds','Spelling rules, written by us from general descriptions such as [Swahili](https://en.wikipedia.org/wiki/Swahili_language). *b d j g* are implosives except after a nasal, as in four of five speakers ([study of 2019](https://doi.org/10.1121/1.5102013), abstract read).'],
      ['Vowels',chart],
      ['Breath','After *p t k*, men from Mombasa, Nairobi, and Iringa ([Alsamaani 2021](https://ucalgary.scholaris.ca/server/api/core/bitstreams/2ad6082d-6ba6-4634-89a3-2aa50012a9ee/content)).']],
      ours:'All lengths, and the size of the pitch rise on the last syllable but one.'},
    xh:{voice:'Standard Xhosa of South Africa.',rows:[
      ['Sounds','Spelling rules, written by us from the table in [Wikipedia](https://en.wikipedia.org/wiki/Xhosa_language). Tones are not in the spelling, but you can type them.'],
      ['Vowels',chart],
      ['Clicks','The [consonant chart](../gl09/index.html) model. The closures last as long as in Zulu, a close relative ([Thomas-Vilakati 2010](https://www.ucpress.edu/flyer/books/coproduction-and-coarticulation-in-isizulu-clicks/paper), seen only in search results).'],
      ['Breath','After stops and clicks, one speaker of Zulu ([Midtlyng 2011](https://www.lingref.com/cpp/acal/40/paper2569.pdf)). For Xhosa itself, [Jessen 2002](https://doi.org/10.1159/000066068) also reports long breath, abstract read.'],
      ['Timing','A long vowel before the last syllable (Bloom Ström 2022, cited in a [later study](https://doi.org/10.1515/zfs-2023-2013)).']],
      ours:'The sizes of the tones, how much slack voice lowers pitch, and the pressure in a click, which is set and not computed.'},
    tr:{voice:'Istanbul.',rows:[
      ['Sounds','Spelling rules, written by us.'],
      ['Vowels','Ten men ([Malkoç 2009](https://dergipark.org.tr/en/download/article-file/780177)).'],
      ['Timing and pitch','Five speakers ([Pycha 2006](https://linguistics.berkeley.edu/phonlab/documents/2006/Pycha_UCPLAR2006.pdf)). Breath after *p t k* from 30 speakers ([Öğüt and others 2006](https://acikerisim.ege.edu.tr/items/d795c70a-15f2-4c36-8241-a781c44596a0/full), abstract read).']],
      ours:'The lengths of consonants, and a pitch that stays high to the end.'},
    fi:{voice:'Standard Finnish.',rows:[
      ['Sounds','Spelling rules, written by us.'],
      ['Vowels','Four to ten speakers for each vowel ([Eerola & Savela 2012](https://kirj.ee/public/Linguistica_Uralica/2012/issue_3/ling-2012-3-200-208.pdf)), lowered by 8%.'],
      ['Timing','[Isei-Jaakkola 2003](https://www.isca-archive.org/eurospeech_2003/iseijaakkola03_eurospeech.html), [Doty and others 2007](https://www.isca-archive.org/interspeech_2007/doty07_interspeech.html), and [Suomi 2006](https://journals.lub.lu.se/LWPL/article/view/2313).'],
      ['Pitch','The timing in [Suomi and others 2001](https://journals.lub.lu.se/LWPL/article/view/2391).']],
      ours:'The 8%, and the size of the pitch movements.'},
    et:{voice:'Standard Estonian.',rows:[
      ['Sounds','Spelling rules, written by us.'],
      ['Vowels','Five men ([Meister & Meister 2011](https://www.isca-archive.org/interspeech_2011/meister11_interspeech.pdf)).'],
      ['Three lengths','Ten speakers reading sentences. Vowels as in *sada, saada* from [Meister & Meister 2012](https://www.isca-archive.org/interspeech_2012/meister12_interspeech.pdf), and consonants as in *kade, kate, katte* from [2013](https://www.isca-archive.org/interspeech_2013/meister13_interspeech.pdf).'],
      ['Pitch','A peak at the end of a short or long vowel, and in the first third of an overlong one ([Mihkla & Kalvik 2011](https://www.internationalphoneticassociation.org/icphs-proceedings/ICPhS2011/OnlineProceedings/RegularSession/Mihkla/Mihkla.pdf)).'],
      ['Stress','On the first syllable, and a weaker one on every second syllable after it ([Lippus and others 2014](https://www.isca-archive.org/speechprosody_2014/lippus14_speechprosody.pdf)).']],
      ours:'The third syllable, weaker syllables, an overlong consonant before another one, and which long vowels mark a loan or a compound.'},
    th:{voice:'Standard Thai, based on the speech of Bangkok.',rows:[
      ['Sounds','[WikiPron](https://github.com/CUNY-CL/wikipron), a list made from Wiktionary. *r* is a tap, as in [Tingsabadh & Abramson 1993](https://doi.org/10.1017/S0025100300004746).'],
      ['Vowels','Two men, read by eye from plots ([Jitwiriyanont 2019](https://so03.tci-thaijo.org/index.php/JLC/article/download/241642/164007/831468)), and a third for five of the nine vowels ([Abramson & Ren 1990](https://doi.org/10.1016/S0095-4470%2819%2930395-X)).'],
      ['Long and short','One man ([Mixdorff and others 2002](https://www.isca-archive.org/icslp_2002/mixdorff02_icslp.pdf)). Vowels before *p t k* from Abramson & Ren.'],
      ['Tones','When each tone turns is from Mixdorff and others. The sizes lie between theirs and those of three men and two women in [Prom-on & Xu 2012](https://www.isca-archive.org/tal_2012/promon12_tal.pdf).'],
      ['Timing','The consonant starts just before the vowel, and the tone about 50 ms after it: eight speakers, with sensors on the tongue ([Burroni & Tilsen 2025](https://doi.org/10.1016/j.wocn.2024.101389)).'],
      ['Breath and voice','Lisker & Abramson 1965, an average over eleven languages, Thai among them.']],
      ours:'How far the falling tone falls, syllables before the last one, groups such as *kr*, breath in *ch*, and one posture for each long and short pair.'},
    vi:{voice:'Hanoi.',rows:[
      ['Sounds','Spelling rules after [Kirby 2011](https://doi.org/10.1017/S0025100311000181), checked against [WikiPron](https://github.com/CUNY-CL/wikipron), a list made from Wiktionary.'],
      ['Vowels','Two men ([Han 1968](https://files.eric.ed.gov/fulltext/ED082552.pdf), Tables 1, 5 and 6).'],
      ['Tones','The pitch and length of eight tones, read by eye from plots of one man (Kirby, Figure 2).'],
      ['Creaky voice','Where it starts and how long it lasts, read by eye from two words of one woman (Kirby, Figure 3).'],
      ['Timing','The order of consonant, vowel and tone is borrowed from Thai ([Burroni & Tilsen 2025](https://doi.org/10.1016/j.wocn.2024.101389)).']],
      ours:'Syllables before the last one, short vowels before a stop, breath, how a vowel and a last nasal share the syllable, and how far forward [ŋ̟ k̟̚] are.'},
    ja:{voice:'Tokyo.',rows:[
      ['Sounds','Readings and pitch from [Kanjium](https://github.com/mifunetoshiro/kanjium).'],
      ['Vowels','Four men ([Nishi and others 2008](https://doi.org/10.1121/1.2931949)).'],
      ['Timing','The length of a beat from [Lee 2015](https://discovery.ucl.ac.uk/id/eprint/1470249/1/Submmission.pdf), closures from [Hirata & Amano 2010](https://www.isca-archive.org/interspeech_2010/hirata10_interspeech.pdf).'],
      ['Pitch','The size and speed of the fall from Lee.']],
      ours:'The length of the last vowel, and how much consonants shorten.'},
    ko:{voice:'Seoul.',rows:[
      ['Sounds','The rules of the [Standard Pronunciation](https://ko.wikisource.org/wiki/표준어_규정) of 1988.'],
      ['Vowels','Male speakers, read by eye from [Han & Kim 2014](https://doi.org/10.13064/KSSS.2014.6.1.031).'],
      ['Timing','Breath in men born in the 1990s ([Byun 2016](https://doi.org/10.13064/KSSS.2016.8.1.025)). Last vowels from [Jun 2014](https://linguistics.ucla.edu/people/jun/papers%20in%20pdf/JUN-JKL14-FINAL.pdf).'],
      ['Pitch','The pattern of Jun, with a size from [Choi and others 2020](https://doi.org/10.1371/journal.pone.0240682).']],
      ours:'The size of the pitch movements after the first syllable.'},
    zh:{voice:'Standard Chinese.',rows:[
      ['Sounds','[CC-CEDICT](https://www.mdbg.net/chinese/dictionary?page=cc-cedict) for characters. Pinyin shows the rest.'],
      ['Vowels','Ten men ([Zee & Lee 2001](https://doi.org/10.21437/Eurospeech.2001-169)).'],
      ['Tones and timing','Eight men saying *ma* ([Xu 1997](https://discovery.ucl.ac.uk/id/eprint/1561943/)). The order of consonant, vowel, and tone follows Gao 2008, as reviewed by [Yi 2014](https://zenodo.org/records/3726818).']],
      ours:'The pitch of syllables without a tone, and the length of endings.'}
  };
})();
if(typeof module!=='undefined')module.exports=LanguageSources;

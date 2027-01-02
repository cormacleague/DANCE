# GL-08 · Vowel chart

[Open the chart](http://dance.cormacleague.com/gl08/). Choose **i**, then **y**. The lips round while the tongue stays high and forward. Then compare **i** with **ɯ**.

## What it does

Each of 28 vowel symbols has one held posture of the [GL-04/2 vocal tract](geometry.md). The page computes the first two resonances of that shape, synthesizes the sound with [PT-oral/1](synthesis.md), and lists both against reference formants. There are no recordings. **Adjust this posture** opens it in GL-04.

## Movement between vowels

Choose a second vowel under **Move to**. The tract, the formant values, and a path on the formant plot follow the sound.

Every setting of the tract follows one [critically damped](engine.md) response from the first posture to the second, 1 − (1 + ωt)e^(−ωt), after a 150 ms hold. **Time to 90%** sets ω = 3.89/time, so 200 ms gives 19.4 rad/s. The movement runs until t = 10/ω, when it is 99.95% complete, and then holds for 150 ms.

- **One schedule for all parts.** Real speakers move the jaw, tongue, and lips on different schedules. The three times are choices for a demonstration, not measurements, and no pair is offered as a model of a diphthong.
- **One tube length.** The sound engine cannot change the number of sections during a sound, so a movement uses the mean midline length of its two postures. Across the 600 pairs of the first 25 vowels this shifts F1 or F2 at the ends by up to 8.1% (for /u/) and by 2.4% at the median, compared with the held vowels.
- In no pair does the airway close on the way. The smallest gap is 1.14 mm, from /ɔ/ to /ʊ/.

## Length, tone, nose, and no voice

These can be added to any vowel, and the symbol shows them.

- **Length.** Extra-short, short, half-long, and long are 80, 160, 240, and 320 ms. **Hold** is 0.9 s. A long vowel here is twice as long as a short one, as in stressed [German vowels](#german-vowels). In [Japanese](text.md#6-japanese-beats) it is about three times as long. The values are *ours*.
- **Tone.** The five level marks ˥ ˦ ˧ ˨ ˩ are 3 semitones apart, a full octave in all (*ours*). The middle is the pitch chosen on the page. A contour such as ˥˩ starts at its first level and moves to the next like a [pitch gesture](pitch.md), at the speed of the fastest falls that speakers make. Tones of particular languages are not modeled yet.
- **Nose open** opens the same passage as in the [nasal consonants](consonants.md), 100 mm². The tongue and lips stay as they are. The table still lists the resonances of the mouth and throat alone.
- **No voice** holds the glottis open, so only breath sounds.

## Reference formants

The values are for a male voice, taken from [Wikipedia's formant table](https://en.wikipedia.org/wiki/Formant) on 2026-12-29. The table cites Catford, J. C. (2001), *A Practical Introduction to Phonetics* (2nd ed.), Oxford University Press, p. 154. **We have not checked them against the book.** They describe one style of reference vowel, not any language's average.

That table has 16 vowels. Version GL-08/2 adds nine more, chosen from these sources before any fitting:

| Vowels | Source | Kind of value |
| --- | --- | --- |
| ɪ, ʊ, æ | Peterson & Barney ([1952](https://doi.org/10.1121/1.1906875)), as [reprinted here](https://www.cs.princeton.edu/courses/archive/spr99/cs325/formants.html) | Averages for American men in *bit*, *book* and *bat* |
| ɨ, ʉ | [Arnaud et al. (2018)](https://doi.org/10.1016/j.neuropsychologia.2018.06.009), Table 1, found through PubMed | Prototypes for a synthesized adult male voice, based on vowels in the UPSID survey |
| ʏ, ə, ɜ, ɐ | [Boë, Vallée, Schwartz & Abry (2002)](https://doi.org/10.1250/ast.23.221), Table 1 | Prototypes, not recordings |

- **Checked on 2026-12-29. No value changed.**
  - *Peterson & Barney.* We could not open the paper itself, so we averaged the men's individual measurements, as [distributed with Praat](https://github.com/praat/praat/blob/master/dwtools/Table_dataSets.cpp). There are 66 tokens of each vowel. F1 and F2 come to 392 and 1993 Hz for /ɪ/, 437 and 1023 for /ʊ/, and 664 and 1727 for /æ/. All are within 1% of the values used here.
  - *Boë et al.* We read the table in the paper. Our values for /ʏ/, /ə/, /ɜ/, and /ɐ/ match it exactly.
- **One reprint swaps two labels.** We first took the prototypes from a table that [Koffi](https://langsci-press.org/catalog/view/120/1321/1099-2) credits to Schwartz, Boë, Vallée & Abry (1997), *Journal of Phonetics* 25. It exchanges [y] and [ʏ]. The authors' own 2002 table gives [y] 277 and 1937 Hz, and [ʏ] 344 and 1770 Hz, which is what we had assumed. We have not read the 1997 paper.
- **Sources disagree.** For /ɨ/, F1 and F2 are 252 and 1521 Hz in Arnaud et al., 277 and 1520 in Boë et al., and 312 and 2078 for Daniel Jones, as reprinted by Koffi. [Recasens & Sánchez-Miret (2025)](https://doi.org/10.3390/languages10010012) cite cross-language averages of 415 and 1490. For /ə/ they give 568 and 1410, against 414 and 1516 here.
- **Do not compare vowels across sources.** A difference between /ɪ/ and /ʏ/, for example, mixes a difference in vowels with a difference in method.
- **/ɘ/, /ɵ/ and /ɞ/ use our own estimates.** We searched again on 2026-12-30 and found no reference values for them that we could read and check. Boë et al. list one shared prototype for a mid 'ə' or 'ɵ', at 487 and 1492 Hz, but the IPA's /ɵ/ is close-mid. Version GL-08/3 therefore puts each one halfway, in log frequency, between the front and back vowels beside it on the chart: /ɘ/ between /e/ and /ɤ/, /ɵ/ between /ø/ and /o/, /ɞ/ between /œ/ and /ɔ/.
  - *How good is the rule?* For three central vowels with published values it gives 268 and 1826 Hz for /ɨ/ (published 252 and 1521), 242 and 1118 for /ʉ/ (262 and 1257), and 605 and 1491 for /ɜ/ (565 and 1462). It misses F2 of /ɨ/ by 20%. Treat the three estimates as placeholders until measured values are found.

## How the postures were found

A random search with local refinement adjusted jaw, tongue root, tongue body height and position, tongue front, lip narrowing, and protrusion. It minimized the distance in log F1 and log F2, with a small preference for less movement. These limits came from the vowel's label, not from measured speakers:

- Rounded vowels protrude the lips by at least two sections (about 8 mm). Unrounded vowels have none, and their lips are at least 8 mm apart.
- The tongue body center is at least 104 mm along the outer wall for front and near-front vowels, at most 100 mm for back and near-back vowels, and 95 to 110 mm for central vowels.
- Only back and near-back vowels lower the tongue front. No vowel uses the tongue tip.
- The jaw is within 2° of 0, 2, 5, and 8° for close, close-mid, open-mid, and open vowels. The centers are 1, 3.5, and 6.5° for near-close, mid, and near-open vowels.
- The IPA does not specify rounding for /ə/ and /ɐ/. We treated them as unrounded.
- Gaps stay at or above 1.5 mm, so no vowel depends on contact.

Several very different postures can give the same F1 and F2. Without the limits, the search found a good /y/ with spread lips. The one shown is a choice, not a finding.

| Vowel | Model F1, F2 | Reference F1, F2 | Difference (%) |
| --- | --- | --- | --- |
| i | 242, 2328 | 240, 2400 | +0.7, −3.0 |
| y | 236, 2097 | 235, 2100 | +0.3, −0.1 |
| ɯ | 305, 1378 | 300, 1390 | +1.6, −0.9 |
| u | 250, 595 | 250, 595 | 0.0, −0.1 |
| e | 387, 2263 | 390, 2300 | −0.7, −1.6 |
| ø | 370, 1895 | 370, 1900 | −0.1, −0.3 |
| ɤ | 460, 1310 | 460, 1310 | 0.0, 0.0 |
| o | 360, 641 | 360, 640 | +0.1, +0.1 |
| ɛ | 610, 1899 | 610, 1900 | 0.0, −0.1 |
| œ | 585, 1711 | 585, 1710 | 0.0, +0.1 |
| ʌ | 600, 1171 | 600, 1170 | 0.0, +0.1 |
| ɔ | 502, 721 | 500, 700 | +0.4, +3.0 |
| a | 850, 1610 | 850, 1610 | 0.0, 0.0 |
| ɶ | 820, 1531 | 820, 1530 | 0.0, 0.0 |
| ɑ | 717, 975 | 750, 940 | −4.3, +3.7 |
| ɒ | 630, 831 | 700, 760 | −9.9, +9.3 |
| ɪ | 389, 1988 | 390, 1990 | −0.3, −0.1 |
| ʏ | 345, 1771 | 344, 1770 | +0.3, 0.0 |
| ʊ | 439, 1019 | 440, 1020 | −0.2, −0.1 |
| æ | 659, 1719 | 660, 1720 | −0.1, −0.1 |
| ɨ | 304, 1597 | 252, 1521 | +20.7, +5.0 |
| ʉ | 263, 1256 | 262, 1257 | +0.4, 0.0 |
| ə | 416, 1517 | 414, 1516 | +0.4, +0.1 |
| ɜ | 566, 1464 | 565, 1462 | +0.2, +0.1 |
| ɐ | 648, 1412 | 648, 1405 | −0.1, +0.5 |
| ɘ | 424, 1734 | 424, 1736 (estimate) | 0.0, −0.1 |
| ɵ | 365, 1103 | 365, 1103 (estimate) | 0.0, 0.0 |
| ɞ | 540, 1094 | 541, 1094 (estimate) | −0.2, 0.0 |

**/ɨ/ is not reached.** Within these limits, the search could not bring F1 below about 300 Hz while the lips stayed at least 8 mm apart. The same happens with /ɯ/, whose reference F1 is 300 Hz. We kept the target rather than change to a source that fits better.

## Change to the vocal tract

GL-04 could not reach open back vowels. The tongue body center stopped at 85 mm, above the pharynx, and nothing lowered the front of the tongue to enlarge the mouth. Two changes address this:

- **Tongue body center** starts at 60 mm instead of 85.
- **Tongue front lowering** is a new control, from 0 to 12 mm. It lowers the tongue around 120 mm with the same width as the tongue body control. The size, center, and width are our choices, not measurements.

With the new control at zero, every earlier posture keeps its shape, areas, and sound. Earlier files open with it at zero. Do not open files that use it in older copies of DANCE, which ignore it.

| Best match found | /ɑ/ F1, F2 | /ɒ/ F1, F2 |
| --- | --- | --- |
| Before both changes | −7%, +24% | −18%, +18% |
| Both changes | −4%, +4% | −10%, +9% |

### Why the open back vowels stay off

The remaining difference is partly in the target. The reference /ɑ/ has F2 at 940 Hz. American men average about [730 and 1090 Hz](https://www.cs.princeton.edu/courses/archive/spr99/cs325/formants.html) for the vowel in *father* (Peterson & Barney, 1952, as reprinted there), so the reference is an unusually far back vowel.

Tract length also sets a limit. In a lossless tube made of two uniform sections, with an area ratio of at most 20 and F1 of at least 730 Hz, the lowest possible F2 is about 1140 Hz at 175 mm and 973 Hz at 205 mm. The posture for /ɑ/ is about 171 mm long. It does better than the simple tube because its shape is more complex. The model also omits the lip end correction, which would lower both resonances. A longer pharynx, a lowered larynx, or that correction could be studied next. We did not adjust them just to match these two vowels.

## Japanese vowels

Five more postures serve Japanese [typed words](text.md). They are not on the chart. We fitted them to the long vowels of four men saying words alone (Nishi et al. [2008](https://doi.org/10.1121/1.2931949), according to PubMed). Short vowels in that study were nearer the middle. Here they use the same posture and may not reach it in time.

| Vowel | Measured F1, F2 | Model |
| --- | --- | --- |
| i | 295, 2243 | 295, 2248 |
| e | 443, 1982 | 444, 1967 |
| a | 709, 1175 | 709, 1176 |
| o | 423, 732 | 424, 732 |
| ɯ | 322, 1139 | 322, 1132 |

This is a fit, not a prediction. Many postures give the same two resonances. The lips of /ɯ/ are nearly neutral, which is *ours*.

## Hadza vowels

Ten postures serve Hadza [typed words](text.md). They are not on the chart. The references are means of three men, in verbs, read by eye from a plot (Harvey, Griscom & Coburn [2026](https://journals.flvc.org/sal/en/article/view/135198), Figure 2). They are men, so nothing is divided.

| Vowel | Read, three men | Model |
| --- | --- | --- |
| i | 315, 2057 | 315, 2052 |
| iː | 302, 2205 | 302, 2203 |
| e | 474, 1715 | 474, 1714 |
| eː | 453, 1812 | 454, 1804 |
| a | 662, 1374 | 662, 1374 |
| aː | 688, 1249 | 687, 1250 |
| o | 459, 1018 | 459, 1019 |
| oː | 440, 865 | 440, 865 |
| u | 323, 890 | 322, 889 |
| uː | 312, 725 | 312, 725 |

These are fits, not predictions. Another three men, in an older study (Sands, Maddieson & Ladefoged [1996](https://journals.flvc.org/sal/en/article/view/107401), Figure 14), had *i* and *u* at much the same places, and *e* and *o* lower in the mouth, near 540 and 495 Hz.

## Pitjantjatjara vowels

Six postures serve Pitjantjatjara [typed words](text.md). They are not on the chart. The references are means of three women, 5,280 short and 178 long vowels, read by eye from a plot (Tabain & Butcher [2014](https://doi.org/10.1017/S0025100314000073), Figure 3). The model has a man's vocal tract, so we divided them by 1.17, as for [Navajo](#navajo-vowels).

| Vowel | Read, three women | Divided by 1.17 | Model |
| --- | --- | --- | --- |
| a | 688, 1683 | 588, 1438 | 588, 1438 |
| aː | 775, 1666 | 662, 1424 | 661, 1424 |
| i | 448, 2477 | 383, 2117 | 383, 2116 |
| iː | 457, 2602 | 391, 2224 | 390, 2227 |
| u | 479, 1129 | 409, 965 | 409, 965 |
| uː | 485, 1040 | 415, 889 | 414, 890 |

These are fits, not predictions. The short vowels are near [ɪ ɐ ʊ], and we write them *i a u*, as the paper does. Stress did not move them (Babinski [2026](https://doi.org/10.1017/S0025100325100832)), so every syllable has the same three.

## Kazakh vowels

Thirteen postures serve Kazakh [typed words](text.md). They are not on the chart. The references are means of one woman, in the first syllables of 272 words (McCollum & Chen [2021](https://doi.org/10.1017/S0025100319000185), Table 6, read). The model has a man's vocal tract, so we divided them by 1.17, as for [Navajo](#navajo-vowels).

| Vowel | Measured, one woman | Divided by 1.17 | Model |
| --- | --- | --- | --- |
| ɑ | 937, 1439 | 801, 1230 | 801, 1231 |
| ɑ̟ | see below | 758, 1399 | 757, 1400 |
| o | 582, 1032 | 497, 882 | 496, 882 |
| ə | 668, 1409 | 571, 1204 | 571, 1204 |
| ə̟ | see below | 510, 1373 | 510, 1373 |
| ʊ | 560, 1090 | 479, 932 | 479, 933 |
| u | 452, 882 | 386, 754 | 386, 754 |
| æ | 908, 2068 | 776, 1768 | 776, 1767 |
| e | 486, 2416 | 415, 2065 | 414, 2064 |
| ɵ | 530, 1567 | 453, 1339 | 453, 1340 |
| ɪ | 617, 2040 | 527, 1744 | 527, 1745 |
| ʏ | 531, 1911 | 454, 1633 | 454, 1634 |
| i | 361, 2543 | 309, 2174 | 309, 2174 |

These are fits, not predictions.

- **The last syllable.** [ɑ̟] and [ə̟] stand for *а* and *ы* there. In the same study F2 was 14% higher in the last syllable than in the first, and F1 5% lower for *а* and 11% lower for *ы* (Tables 16 and 17). We applied those ratios. Syllables in between moved by 3 or 4% and keep the first posture. Other vowels were not measured by place.
- ***е* and *ө* move** while they last: *е* begins nearer to [i], and *ө* moves forward (Figure 4). The model holds them still, except that *е* begins with [j] at the start of a word.
- ***и* and *у*** are written [ij] and [uw] in the paper. It found them steady, so here they are [i] and [u].

## Danish vowels

Twenty-two postures serve Danish [typed words](text.md). They are not on the chart. We fitted them to the means of eight men saying words with long and short vowels (Fischer-Jørgensen [1972](https://tidsskrift.dk/ARIPUC/article/view/130908), table on page 52).

| Vowel | Reference F1, F2 | Model | | Vowel | Reference F1, F2 | Model |
| --- | --- | --- | --- | --- | --- | --- |
| iː | 219, 2169 | 227, 2250 | | i | 239, 2208 | 237, 2190 |
| eː | 286, 2231 | 286, 2232 | | e | 295, 2200 | 294, 2205 |
| ɛː | 373, 2099 | 374, 2096 | | ɛ | 386, 2007 | 386, 2008 |
| æː | 598, 1831 | 597, 1830 | | a | 734, 1594 | 734, 1594 |
| ɑː | 750, 1185 | 750, 1185 | | yː | 240, 1903 | 240, 1911 |
| y | 256, 1756 | 257, 1755 | | øː | 283, 1694 | 282, 1695 |
| ø | 303, 1594 | 303, 1594 | | œː | 384, 1563 | 384, 1565 |
| œ | 403, 1556 | 403, 1555 | | uː | 254, 781 | 254, 781 |
| u | 273, 819 | 273, 821 | | oː | 308, 659 | 308, 659 |
| ɔː | 376, 912 | 376, 912 | | ɔ | 399, 969 | 399, 970 |
| ʌ | 588, 1126 | 588, 1126 | | ɒː | 540, 900 (*ours*) | 540, 899 |

These are fits, not predictions. The largest miss is [iː], 4% in both. Danish has many vowels close together at the front: [i e ɛ] and [y ø œ] each span less than 170 Hz in F1.

- Her short /o/ and /ɔ/ are the vowels now written [ɔ] and [ʌ], as in *ost* and *konge*.
- She gives no short [ɑ], [o], or [ɒ]. They use the postures of the long ones. She gives no [ɒː] at all, as in *år*, so that value is *ours*.
- [ə] and [ɐ] use the postures of the chart.
- Danish *r* changes the vowels beside it. That is here only as far as the lexicon writes a different vowel.

## German vowels

Sixteen postures serve German [typed words](text.md). They are not on the chart. We fitted them to the medians of Pätzold & Simpson ([1997](https://www.ipds.uni-kiel.de/kjk/pub_exx/aipuk32/mpas.pdf), Table 2b, table read), from twelve recordings of men reading sentences and stories.

| Vowel | Measured F1, F2 | Model | | Vowel | Measured F1, F2 | Model |
| --- | --- | --- | --- | --- | --- | --- |
| iː | 290, 1986 | 290, 1993 | | ɪ | 343, 1803 | 342, 1816 |
| yː | 310, 1505 | 311, 1501 | | ʏ | 374, 1431 | 374, 1431 |
| eː | 372, 1879 | 372, 1872 | | ɛ | 498, 1639 | 497, 1636 |
| øː | 375, 1458 | 373, 1467 | | œ | 437, 1504 | 437, 1504 |
| aː | 639, 1225 | 636, 1227 | | a | 608, 1309 | 607, 1301 |
| oː | 380, 907 | 380, 911 | | ɔ | 506, 1060 | 507, 1060 |
| uː | 309, 961 | 310, 961 | | ʊ | 382, 1058 | 383, 1060 |
| ɐ | 503, 1372 | 505, 1381 | | ə | 370, 1521 | 372, 1520 |

This is a fit, not a prediction, and only the resonances were matched. Some postures are unlikely in detail: for /œ/ the search kept the tongue low and narrowed the lips instead. Vowels in running speech lie nearer the middle than vowels said alone, so these are more central than the chart's. /ɛː/, as in *Bär*, uses the posture of /ɛ/. The four nasal vowels in loanwords use the French ones.

## Chinese vowels

Nine postures serve Chinese [typed words](text.md). They are not on the chart. We fitted them to the means of ten men in Zee & Lee ([2001](https://doi.org/10.21437/Eurospeech.2001-169)). The last three are made with the tongue tip or a curled tongue, and there we also fitted the third resonance.

| Vowel | Measured | Model |
| --- | --- | --- |
| i | 300, 2443 | 294, 2304 |
| y | 310, 2031 | 311, 2056 |
| ɤ | 441, 1059 | 440, 1055 |
| u | 345, 661 | 345, 662 |
| a | 957, 1328 | 930, 1337 |
| ɐ | 654, 1220 | 653, 1219 |
| ɚ | 428, 1435, 1811 | 429, 1427, 1813 |
| ɹ̩ | 397, 1296 | 397, 1296 |
| ɻ̩ | 411, 1632, 1962 | 411, 1629, 1960 |

This is a fit, not a prediction. The model's [i] has an F2 6% too low, the largest miss. Other vowels, such as those of *bei* and *hong*, use the postures of the chart.

## Korean vowels

Seven postures serve Korean typed words. We fitted them to values of male speakers from Han & Kang (2013), as plotted in Figure 4 of Han & Kim ([2014](https://doi.org/10.13064/KSSS.2014.6.1.031)). We read them by eye, so they may be off by some tens of hertz.

| Vowel | Read by eye | Model |
| --- | --- | --- |
| i | 245, 2303 | 256, 2253 |
| e | 471, 1995 | 469, 1999 |
| ɯ | 292, 1250 | 298, 1267 |
| u | 290, 762 | 291, 762 |
| o | 325, 655 | 322, 657 |
| ʌ | 487, 875 | 489, 872 |
| a | 788, 1293 | 785, 1294 |

This is a fit, not a prediction.

## Brazilian Portuguese vowels

Twelve postures serve Portuguese [typed words](text.md). They are not on the chart. The oral ones are fitted to ten men from São Paulo (Escudero and others [2009](https://doi.org/10.1121/1.3180321), Table I). The nasal ones are fitted to five men from Florianópolis (Seara [2000](https://fonapli.paginas.ufsc.br/files/2020/04/Tese_Izabel_Seara.pdf), stressed means).

| Vowel | Measured F1, F2 | Model |
| --- | --- | --- |
| i | 285, 2198 | 285, 2188 |
| e | 357, 2028 | 357, 2047 |
| ɛ | 518, 1831 | 518, 1827 |
| a | 683, 1329 | 683, 1330 |
| ɔ | 532, 927 | 532, 929 |
| o | 372, 804 | 372, 805 |
| u | 310, 761 | 310, 762 |
| ɐ̃ | 560, 1321 | 559, 1318 |
| ẽ | 502, 2038 | 505, 2031 |
| ĩ | 277, 2362 | 278, 2288 |
| õ | 488, 786 | 487, 788 |
| ũ | 269, 718 | 269, 720 |

This is a fit, not a prediction. The measured nasal vowels include the effect of the open nose on F1 and F2. We fitted the mouth alone to those values, so once the nose opens the model's nasal vowels may be somewhat off. The final [ɐ] of *casa* is the posture of [ɐ̃] with the nose shut (*ours*).

## Italian vowels

Seven postures serve Italian [typed words](text.md). They are not on the chart. They are fitted to five men on television news from the Rome area, measured by Albano Leoni and others (1995), which we have not read. We read the values from a chart in [Kenstowicz](http://lingphil.mit.edu/papers/kenstowicz/kenstowicz-2.pdf) (26). It is in Bark, and we turned it back into hertz with the formula of Traunmüller (1990). Our readings match the four differences in F1 that he lists to within 0.01 Bark. If he used another formula, the values in hertz would shift.

| Vowel | F1, F2 from the chart | Model |
| --- | --- | --- |
| i | 247, 2248 | 254, 2240 |
| e | 352, 1996 | 351, 1995 |
| ɛ | 488, 1853 | 489, 1857 |
| a | 723, 1458 | 725, 1460 |
| ɔ | 536, 1049 | 537, 1046 |
| o | 394, 938 | 394, 940 |
| u | 296, 832 | 296, 836 |

This is a fit, not a prediction. The F1 of [i] is 3% too high, and the rest are within 1%. Vowels without stress use the same postures, with [e o] for all mid vowels. In the chart they lie nearer the middle, and the model leaves that out.

## Arabic vowels

Fourteen postures serve Arabic [typed words](text.md). They are not on the chart. They are fitted to six speakers from Cairo (Norlin [1984](https://journals.lub.lu.se/LWPL/article/view/16927), Tables 1 and 2). The paper does not say whether they were men. ˤ marks the vowels measured next to an emphatic *s*. It moves *a* most and long *u* hardly at all.

| Vowel | Measured F1, F2 | Model |
| --- | --- | --- |
| iː | 288, 2289 | 289, 2285 |
| eː | 369, 2135 | 369, 2150 |
| aː | 557, 1710 | 557, 1712 |
| oː | 389, 856 | 390, 857 |
| uː | 294, 767 | 294, 770 |
| i | 425, 1872 | 425, 1873 |
| a | 575, 1575 | 576, 1578 |
| u | 415, 1131 | 416, 1133 |
| iˤː | 315, 2171 | 316, 2181 |
| aˤː | 572, 1086 | 573, 1091 |
| uˤː | 304, 761 | 303, 763 |
| iˤ | 435, 1551 | 433, 1547 |
| aˤ | 596, 1156 | 593, 1158 |
| uˤ | 433, 967 | 435, 965 |

This is a fit, not a prediction. The speakers used Cairo Arabic in everyday words, and we use their vowels for Standard Arabic (*ours*). [eː oː] occur only in typed IPA.

## Navajo vowels

Eight postures serve Navajo [typed words](text.md). They are not on the chart. The references come from seven women (McDonough, Ladefoged & George 1993), as listed in [Wikipedia](https://en.wikipedia.org/wiki/Navajo_phonology). We have not read the paper. The model has a man's vocal tract, so we divided each value by 1.17 (*ours*).

| Vowel | Measured, seven women | Divided by 1.17 | Model |
| --- | --- | --- | --- |
| iː | 315, 2528 | 269, 2161 | 269, 2159 |
| ɪ | 391, 2069 | 334, 1768 | 335, 1770 |
| eː | 498, 2200 | 426, 1880 | 428, 1887 |
| ɛ | 619, 2017 | 529, 1724 | 529, 1724 |
| oː | 488, 943 | 417, 806 | 417, 801 |
| o | 558, 1176 | 477, 1005 | 476, 1008 |
| ɑː | 802, 1279 | 685, 1093 | 684, 1091 |
| ɑ | 808, 1299 | 691, 1110 | 690, 1106 |

This is a fit, not a prediction. One factor for every vowel is a rough stand-in for the difference between men and women. Nasal vowels use the same postures with the nose open, because we found no measurements of them.

## Māori and Yoruba vowels

These postures serve [typed words](text.md) and are not on the chart. The Māori references are the means of two men born about 1885 and recorded in 1948 (Maclagan and others [2004](https://nzlingsoc.org/wp-content/uploads/2024/01/TR47MaclaganEtAl.pdf), Table 3).

| Māori vowel | Measured (F1, F2 in Hz) | Model |
| --- | --- | --- |
| iː | 319, 2122 | 319, 2115 |
| i | 374, 1991 | 375, 1998 |
| eː | 438, 1930 | 436, 1940 |
| e | 456, 1740 | 455, 1740 |
| aː | 713, 1192 | 715, 1192 |
| a | 537, 1245 | 538, 1244 |
| oː | 439, 874 | 439, 871 |
| o | 435, 1009 | 435, 1009 |
| uː | 328, 1142 | 327, 1144 |
| u | 364, 1210 | 363, 1207 |

The Yoruba references are the means of four men who speak Standard Yoruba (Przezdziecki [2005](https://zenodo.org/records/3967375)). We read each man's mean by eye from Figures 4.45 to 4.48. For one of them the text also gives F1 for *e ẹ o ọ*, and our readings agree.

| Yoruba vowel | Measured (F1, F2 in Hz) | Model |
| --- | --- | --- |
| i | 287, 1970 | 287, 1974 |
| e | 350, 1885 | 351, 1890 |
| ɛ | 457, 1574 | 457, 1574 |
| a | 603, 1193 | 602, 1191 |
| ɔ | 472, 888 | 469, 893 |
| o | 365, 783 | 364, 781 |
| u | 309, 760 (*ours*) | 309, 761 |

This is a fit, not a prediction. The study measured the first vowel of a word, and Standard Yoruba words do not start with [u]. Our target for it starts from four men who speak the Àkùrẹ́ dialect (Figures 4.1 to 4.4). Their mean, about 343 and 764 Hz, was lowered in F1 by the same factor by which their [i] lies above the Standard one. Nasal vowels use the oral postures with the nose open, because we found no measurements of them.

## Hindi and Hawaiian vowels

These postures serve [typed words](text.md) and are not on the chart. The Hindi references are means of five men from Delhi, aged 15 to 20 (Yadav, [Acoustic Space of Hindi Vowels](https://linguistics.uok.edu.in/Files/f6ec3740-422d-4ac1-9f52-ddfe2cffcb28/Journal/16d6b669-eaba-40fe-ac1c-7a6ebf7824e6.pdf)). Nasal vowels use the same postures with the nose open. [ɛ], which *a* becomes beside *h*, shares the posture of [ɛː].

| Hindi vowel | Reference F1, F2 | Model |
| --- | --- | --- |
| iː | 289, 2235 | 289, 2232 |
| ɪ | 395, 1763 | 397, 1769 |
| eː | 410, 2217 | 410, 2213 |
| ɛː | 586, 1784 | 586, 1785 |
| ə | 639, 1481 | 638, 1479 |
| aː | 816, 1179 | 817, 1179 |
| ɔː | 573, 1120 | 574, 1121 |
| oː | 432, 928 | 432, 928 |
| uː | 334, 862 | 334, 862 |
| ʊ | 389, 1163 | 389, 1163 |

The Hawaiian references are for one man, a native speaker who reads a short story (Parker Jones [2018](https://doi.org/10.1017/S0025100316000438), Figure 2). They are the middle of each cloud of points, read by eye. The clouds are wide, so these values are rough. In the paper long *a* has a higher F1 than short *a*, but no numbers are given. Our target for it is 1.25 times as high (*ours*). The other long vowels share the short postures, because the paper had too few of them to measure. A study of eight elders (Kettig 2021) has measured over 19,000 Hawaiian vowels. We could not open it.

| Hawaiian vowel | Reference F1, F2 | Model |
| --- | --- | --- |
| i | 380, 2100 | 381, 2099 |
| e | 440, 1950 | 440, 1947 |
| a | 560, 1130 | 560, 1128 |
| aː | 700, 1150 | 699, 1151 |
| o | 480, 820 | 480, 821 |
| u | 370, 830 | 370, 830 |

These are fits, not predictions.

## Tashlhiyt vowels

These postures serve [typed words](text.md) and are not on the chart. The references are the middles of the groups of points for five speakers from Agadir (Ridouane [2014](https://doi.org/10.1017/S0025100313000388), Figure 1), read by eye, so they are rough. The figure compares vowels next to [t] and [tˤ]. The second set is used in every word with an emphatic consonant.

| Vowel | Reference F1, F2 | Model | Emphatic | Model |
| --- | --- | --- | --- | --- |
| i | 330, 2065 | 329, 2071 | 430, 1900 | 430, 1901 |
| u | 390, 1200 | 390, 1201 | 515, 1100 | 515, 1100 |
| a | 700, 1560 | 700, 1559 | 810, 1370 | 810, 1370 |

These are fits, not predictions. [u] lies far forward because the figure shows it next to [t]. At the end of a word Ridouane hears a further back [ɑ], which the model leaves out.

## K’iche’ vowels

These postures serve [typed words](text.md) and are not on the chart. The references are the means of five men from Chichicastenango (Wood [2020](https://elizabethawood.github.io/files/Wood2020.pdf), Tables 2.6 to 2.10).

| Tense | Reference F1, F2 | Model | Lax | Reference F1, F2 | Model |
| --- | --- | --- | --- | --- | --- |
| i | 384, 2379 | 378, 2283 | ɪ | 459, 1898 | 459, 1895 |
| e | 464, 2058 | 464, 2057 | ɛ | 582, 1820 | 581, 1820 |
| a | 761, 1463 | 762, 1463 | ə | 533, 1666 | 533, 1667 |
| o | 509, 958 | 508, 958 | ɔ | 577, 1102 | 577, 1102 |
| u | 384, 1184 | 384, 1184 | ʊ | 478, 1267 | 478, 1268 |

These are fits, not predictions. **[i] does not reach its reference.** Its second formant is 4 percent low, and no posture that we found comes closer. [u] lies far forward, as its high second formant asks. In a later study of 11 people, [ʊ] and [o] did not differ ([Wood 2025](https://doi.org/10.1017/S0025100325100698)).

## Mohawk vowels

These postures serve [typed words](text.md) and are not on the chart. The references are for one man in his 40s from Tyendinaga (Renard ([2023](https://www.wailconference.org/proceedings)), Figure 11), read by eye from the plot. He learned Mohawk after English, and the paper warns that his vowels may lie closer to the middle because of it.

| Vowel | Reference F1, F2 | Model |
| --- | --- | --- |
| i | 275, 2080 | 275, 2093 |
| e | 390, 1700 | 388, 1695 |
| a | 565, 1160 | 565, 1159 |
| o | 410, 980 | 410, 981 |
| ʌ, the mouth of nasal *en* | 600, 1485 | 600, 1485 |
| u, the mouth of nasal *on* | 375, 1515 | 376, 1515 |

These are fits, not predictions. An open nose changes formants, and the nasal vowels were fitted as if it were shut. A word with a *u* of its own, which is rare, gets the same [u].

## Indonesian vowels

These postures serve [typed words](text.md) and are not on the chart. [i e a o u ə] are the means of up to 13 men saying vowels alone (van Zanten & van Heuven ([1984](https://hdl.handle.net/1887/2828)), Table I). They grew up with Toba Batak, Javanese, or Sundanese and all speak Indonesian.

For [ɪ ɛ ɔ ʊ] we found no table. We measured them in recordings of Soderberg & Olson ([2008](https://doi.org/10.1017/S0025100308003320)), one man of 66 from Central Java. Each rests on a few words, so they are rough.

| Vowel | Reference F1, F2 | Model | Vowel | Reference F1, F2 | Model |
| --- | --- | --- | --- | --- | --- |
| i | 298, 2210 | 298, 2212 | ɪ | 416, 2141 | 416, 2139 |
| e | 461, 2028 | 462, 2030 | ɛ | 548, 1789 | 549, 1789 |
| a | 748, 1363 | 748, 1362 | ə | 450, 1505 | 449, 1506 |
| o | 526, 884 | 526, 883 | ɔ | 550, 1055 | 550, 1055 |
| u | 348, 806 | 348, 807 | ʊ | 415, 1052 | 415, 1052 |

These are fits, not predictions.

## Tagalog vowels

Six postures serve [typed words](text.md) and are not on the chart. We found no table in Hz that we could open. Intlekofer ([2012](https://dgintlekofer.ws.gc.cuny.edu/files/2021/08/Intlekofer_TagalogLowering.pdf), Appendices C and D) measured three men and three women speaking freely, and gives means without units, scaled so that speakers can be compared. To turn them back into Hz we need two vowels to hold on to. We took [i] and [a] of the Indonesian men above, a related language. So those two are Indonesian values, and the others lie where Intlekofer’s numbers put them between the two.

| Vowel | Scaled F1, F2 | In Hz, for a man | Model |
| --- | --- | --- | --- |
| i | −1.12, 1.79 | 298, 2210 | 298, 2212 |
| ɛ | 0.27, 1.09 | 500, 1807 | 500, 1808 |
| a | 1.98, 0.32 | 748, 1363 | 748, 1362 |
| ɔ, *o* before the last syllable | 0.39, −0.54 | 517, 867 | 517, 868 |
| o, *o* in the last syllable | 0.03, −0.63 | 465, 816 | 466, 815 |
| u | −0.70, −0.67 | 359, 793 | 359, 793 |

One check is possible. [u] lands at 359 and 793, and the same Indonesian men had 348 and 806. That supports the scale, but it does not test the other vowels.

These are fits, not predictions.

## Kabardian vowels

Seven postures serve [typed words](text.md) and are not on the chart. The references are the means of five men from Turkey (Gordon & Applebaum ([2006](https://doi.org/10.1017/S0025100306002532)), Table 15). Kabardian is known for having only two or three vowels that tell words apart, which differ in height alone. The other four come from a short vowel that melts with [j] or [w].

| Vowel, and its spelling | Men, Hz | Model |
| --- | --- | --- |
| ə, *ы* | 483, 1571 | 483, 1569 |
| ɐ, *э* | 627, 1440 | 626, 1441 |
| aː, *а* | 734, 1271 | 734, 1272 |
| iː, *и* | 369, 1996 | 371, 1993 |
| eː, *е* | 485, 1950 | 484, 1950 |
| oː, *о* | 535, 966 | 535, 965 |
| uː, *у* | 399, 947 | 399, 946 |

Neighbors color the short vowels strongly, and one posture each leaves that out. What the tongue and lips do on the way from a consonant still moves them. These are fits, not predictions.

## Armenian vowels

Six postures serve [typed words](text.md) and are not on the chart. The references are the means of three men of Yerevan, from the thesis of Toparlak (2019) as given by Seyfarth and others ([2024](https://doi.org/10.1017/S0025100323000130)) in Table 2, rounded there to 10 Hz.

| Vowel | Men, Hz | Model |
| --- | --- | --- |
| i | 290, 2240 | 291, 2243 |
| e | 430, 1790 | 430, 1791 |
| ə | 460, 1440 | 459, 1440 |
| ɑ | 570, 1210 | 570, 1211 |
| o | 420, 1020 | 420, 1019 |
| u | 320, 950 | 319, 951 |

The paper says that [ɑ o u] are about 200 Hz further forward after voiced stops and after stops with breath. The model leaves that out. These are fits, not predictions.

## Triqui vowels

Six postures serve [typed words](text.md) and are not on the chart. The references are means of three men of San Martín Itunyoso, read by eye from a plot in bark (DiCanio ([2010](https://doi.org/10.1017/S0025100310000034)), Figure 3) and rounded to 10 Hz.

| Vowel | Men, Hz | Model |
| --- | --- | --- |
| i | 310, 2410 | 313, 2292 |
| e | 430, 2150 | 430, 2147 |
| ə | 390, 1620 | 391, 1626 |
| a | 740, 1670 | 740, 1670 |
| o | 420, 940 | 419, 941 |
| u | 290, 980 | 290, 981 |

[ə] is the vowel of nasal [ə̃] and never stands alone. Nasal [ĩ ũ] use the postures of [i u], because the plot puts them close together. The second resonance of [i] stays 5 percent low. These are fits, not predictions.

## Mapudungun vowels

Twelve postures serve [typed words](text.md) and are not on the chart: six for stressed syllables and six for the others. The references are means of four women and five men of Isla Huapi, read by eye from a plot (Sadowsky and others ([2013](https://doi.org/10.1017/S0025100312000369)), Figure 10) and rounded to 10 Hz. The paper adjusted for the size of each speaker and gave one scale for all.

| Vowel | Stressed, Hz | Without stress, Hz |
| --- | --- | --- |
| ɪ | 330, 1870 | 320, 1810 |
| e | 370, 1760 | 350, 1700 |
| ɐ | 470, 1420 | 450, 1440 |
| ɘ | 360, 1450 | 340, 1440 |
| o | 370, 1090 | 360, 1110 |
| ʊ | 340, 1100 | 330, 1170 |

All twelve land within 1 percent. The vowels are close together, and much closer than in most languages here. The paper writes the vowels without stress with symbols of their own, such as [ɨ] for [ɘ]. We write one symbol for both, and the posture changes with the stress. A word of one syllable has the stressed ones. These are fits, not predictions.

## Dinka vowels

Twelve postures serve [typed words](text.md) and are not on the chart. Seven are for half long and long vowels, and come from means of one man of another Rek dialect (a master’s thesis at the University of Edinburgh ([2012](https://era.ed.ac.uk/items/7ea4d484-78ed-47b8-8431-eeacac23da2a)), Table 4.2). We took the mean over his tones, and rounded. Breathy and plain vowels differed little there, so each pair shares one posture.

| Vowel | Hz |
| --- | --- |
| i | 370, 2100 |
| e | 460, 1830 |
| ɛ | 640, 1650 |
| a | 750, 1310 |
| ɔ | 630, 1110 |
| o | 490, 940 |
| u | 410, 990 |

Short vowels are closer to the center, except [ɔ]. Remijsen & Manyang ([2009](https://doi.org/10.1017/S0025100308003605)) show this in a sketch without numbers, so these five are *ours*: i 430, 1720; e 530, 1500; a 600, 1350; o 530, 1240; u 440, 1250.

All twelve land within 1 percent. These are fits, not predictions.

## Mongolian vowels

Fifteen postures serve [typed words](text.md) and are not on the chart. Thirteen are read by eye from Figure 1.3 of Svantesson and others (2005), *The Phonology of Mongolian*. We did not have the book, and used the copy of the figure in Ueta ([2021](https://doi.org/10.14943/97224)).

| Vowel | Long, Hz | Short, Hz |
| --- | --- | --- |
| i | 348, 2225 | 353, 1980 |
| e | 386, 2039 | the same |
| a | 809, 1343 | 796, 1411 |
| ɔ | 602, 953 | 561, 1024 |
| ʊ | 432, 939 | 490, 950 |
| o, ɵ | 392, 1010 | 361, 1350 |
| u | 355, 953 | 368, 1017 |

The figure has two marks for short [i], and we took the middle. Ueta measured eleven speakers, and for them [oː] and [ʊː] are closer together.

Two are *ours*. [æː] is at 730, 1590, between [e] and [a], where a chart without Hz in Kenstowicz ([2023](https://doi.org/10.1007/s10831-023-09262-w)) puts it. The weak [ə] is at 490, 1450.

All fifteen land within 1 percent. These are fits, not predictions.

## Guaraní vowels

Six postures serve [typed words](text.md) and are not on the chart. **These rest on less than those of most languages here.** Fernández Barrera ([2015](https://hdl.handle.net/1887/35007)) recorded twelve women, but says the words chosen cannot define the vowel space. The figures there show normalized values, which look like Hz and are not.

Two numbers can be used. Tables 8 and 10 estimate the second resonance of [ɨ] and [i] in Hz, by area and by the sound before. The mean over those cells is about 1,740 for [ɨ] and 2,245 for [i]. We divided both by 1.15 for this longer tract, and took 1,515 and 1,950. Each rests on a few words.

| Vowel | Hz | From |
| --- | --- | --- |
| i | 320, 1950 | second value after the thesis |
| ɨ | 380, 1515 | second value after the thesis |
| e | 470, 1850 | *ours* |
| a | 720, 1390 | *ours* |
| o | 480, 950 | *ours* |
| u | 400, 1015 | *ours* |

Ours keep the order of the vowels in Figure 7 of the thesis. Nasal vowels share these postures, with the nose open. All six land within 1 percent. These are fits, not predictions.

## Basque vowels

Six postures serve [typed words](text.md) and are not on the chart. They are the means for Mixean in Egurtzegi & Carignan ([2020](https://doi.org/10.1121/10.0000996), [free copy](https://discovery.ucl.ac.uk/10096647/1/JASA_MixeanBasque-preprint.pdf)), Table VII, from ten speakers, seven men and three women. The authors evened the values out across speakers and turned them back into Hz.

| Vowel | Hz |
| --- | --- |
| i | 404, 2170 |
| e | 507, 1838 |
| a | 679, 1450 |
| o | 531, 1110 |
| u | 442, 1057 |
| y | 438, 1612 |

[y] lies between French [y] and a central vowel, and the authors also write it [ʉ]. All six land within 1 percent. These are fits, not predictions.

## Nahuatl vowels

Four postures serve [typed words](text.md) and are not on the chart. Long and short vowels share them. Only [a] is measured. Guion, Amith, Doty & Shport ([2010](https://doi.org/10.1016/j.wocn.2009.03.006)) give its mean for six Oapan speakers, three women and three men, in four sets: 621, 1568 with stress, 643, 1547 without, 658, 1486 with a high tone, and 665, 1495 without one. Neither stress nor tone made a reliable difference, so we took the mean of all four.

| Vowel | Hz | From |
| --- | --- | --- |
| a | 647, 1524 | the study |
| i | 340, 2120 | *ours* |
| e | 470, 1830 | *ours* |
| o | 480, 985 | *ours* |

All four land within 1 percent. These are fits, not predictions.

## Tamil vowels

Sixteen postures serve [typed words](text.md) and are not on the chart. Balasubramanian ([1972](http://hdl.handle.net/1842/23695)) gives steady values for the fourteen vowels of his own speech in Table 1, and for vowels said through the nose in Table 9. Long and short vowels have their own.

| Vowel | Hz | Vowel | Hz |
| --- | --- | --- | --- |
| iː | 300, 2235 | ɪ | 375, 2283 |
| eː | 462, 2250 | ɛ | 570, 2042 |
| aː | 747, 1267 | a | 747, 1262 |
| oː | 470, 882 | o | 497, 962 |
| uː | 337, 750 | ʊ | 382, 750 |
| əː | 608, 1435 | ə | 642, 1400 |
| ɨː | 377, 1492 | ɨ | 443, 1534 |
| ʌ̃ | 675, 1050 | ɯ̃ | 450, 1050 |

All sixteen land within 1 percent. These are fits, not predictions. The mouth of [ʌ̃] and [ɯ̃] is fitted with the nose closed, and then the nose opens. The other vowels through the nose use the mouth of the plain vowel, which is *ours*. The thesis gives them other values.

## Haitian Creole vowels

Ten postures serve [typed words](text.md) and are not on the chart. We found no published values for adults, so we measured them: medians at the middle of vowels of 50 ms or more in one recorded reading of the VoxClamantis corpus ([Salesky and others 2020](https://aclanthology.org/2020.acl-main.415/)). The corpus gives the formants, and we left out vowels beside *n* or *m* that come after them. Whether the reader is a man or a woman is not stated.

| Vowel | Hz | Measured vowels |
| --- | --- | --- |
| i | 335, 2087 | 20,667 |
| e | 412, 1934 | 27,037 |
| ɛ | 547, 1825 | 12,007 |
| a | 745, 1402 | 37,277 |
| ɔ | 551, 1054 | 4,186 |
| o | 422, 1043 | 8,838 |
| u | 361, 1024 | 7,788 |
| ɛ̃ | 508, 1935 | 4,095 |
| ã | 643, 1361 | 4,642 |
| ɔ̃ | 490, 940 | 2,504 |

All ten land within 1 percent. These are fits, not predictions. The program that divided the recording reads *ou* as *o* and *u*, so [u] is its second part. For the nasal vowels it is the part before *n*. Their mouth is fitted with the nose closed, and then the nose opens. Wallen and Fox (2011, Proceedings of the 2nd Pronunciation in Second Language Learning and Teaching Conference) measured young children, whose values are higher.

## Tok Pisin vowels

Five postures serve [typed words](text.md) and are not on the chart. We found no published values, so we measured them: medians at the middle of vowels of 50 ms or more in one recorded reading of the VoxClamantis corpus ([Salesky and others 2020](https://aclanthology.org/2020.acl-main.415/)). The corpus gives the formants, and we left out vowels beside *m n ng w y*. Whether the reader is a man or a woman is not stated.

| Vowel | Hz | Measured vowels |
| --- | --- | --- |
| i | 318, 1917 | 29,692 |
| e | 448, 1602 | 9,994 |
| a | 627, 1321 | 29,490 |
| o | 487, 937 | 26,372 |
| u | 350, 983 | 8,782 |

All five land within 1 percent. These are fits, not predictions. Medians are taken again around the first median, so that wrong values count less.

## Irish vowels

Thirteen postures serve [typed words](text.md) and are not on the chart. We found no published table of Irish vowels in Hz, so we measured them in the [FLEURS recordings](https://arxiv.org/abs/2205.12446) of Irish (CC BY), which do not say where a reader is from. We grouped the recordings by voice. In two men *á* is well behind short *a* and *ú* is far back, as is described for Connacht, and we used only those two. In the other groups of men *ú*, and in some *á* too, is further forward, as in Ulster. We did not measure the women. That they are from the west is our reading, not a fact we know.

One published check is possible. The F2 of *á* between broad consonants was 950 to 1,060 Hz for a woman from Connemara ([Ní Chiosáin & Padgett 2012](https://doi.org/10.1017/S0025100312000059), appendix), and 1,200 to 1,350 for short *a*. Our two men have 960 and 1,110 to 1,160.

Each value is the median at the middle of vowels of 45 ms or more, away from nasals, averaged over the two men.

| Vowel | Hz |
| --- | --- |
| iː | 285, 2125 |
| ɪ | 390, 1745 |
| eː | 407, 1950 |
| ɛ | 528, 1605 |
| a between broad consonants | 635, 1140 |
| a beside a slender one | 650, 1282 |
| ɑː | 546, 962 |
| ɔ | 480, 981 |
| oː | 438, 810 |
| ʊ | 445, 964 |
| uː after a broad consonant | 365, 1060 |
| uː after a slender one | 330, 1330 |
| ə | 525, 1440 |

All land within 1 percent. These are fits, not predictions. A vowel that glides goes from the posture of its first sign to that of its second.

## Even vowels

Ten postures serve [typed words](text.md) and are not on the chart. Eight are means of the two men of the Bystraia dialect in Figure 3.16 of [Aralova 2015](https://www.fon.hum.uva.nl/archive/2015/2015-PhD-NataliaAralova.pdf), read by eye and turned from Bark into Hz. A reading can be off by about 0.2 Bark, or 20 to 50 Hz. She plots short and long vowels together.

| Vowel | Hz | Set |
| --- | --- | --- |
| i | 318, 2081 | 1 |
| ɪ | 365, 1928 | 2 |
| e | 462, 1670 | 1 |
| a | 615, 1339 | 2 |
| o | 455, 1162 | 1 |
| ɔ | 519, 1027 | 2 |
| u | 345, 747 | 1 |
| ʊ | 379, 761 | 2 |
| ə | 422, 1489 | 1 |
| ɐ | 500, 1420 | 2 |

Vowels of set 2 have a higher first resonance than their partners. Novikova describes them as made with a narrowed throat. Aralova finds no such narrowing by ear in the two dialects she recorded, and we did not put one in on purpose. For [ə] we moved [e] by the ratio between strong and weak [ɛ] in [Morozova and others 2023](https://doi.org/10.22250/24107190_2023_9_2_120). [ɐ] is *ours*, lower than [ə], as Novikova describes.

All land within 1 percent. These are fits, not predictions.

## Nungon vowels

Six postures serve [typed words](text.md) and are not on the chart. The references are the means of two men telling stories (Sarvasy, Li, Elvin & Escudero [2022](https://doi.org/10.3389/fpsyg.2022.805447), Table 6), over all places in a word and over short and long vowels together. Vowels beside a nasal were left out there.

| Vowel, and its spelling | Men, Hz | Model |
| --- | --- | --- |
| i | 338, 2242 | 338, 2238 |
| ɛ, *e* | 444, 2038 | 445, 2039 |
| a | 656, 1486 | 655, 1486 |
| ɔ, *o* | 522, 1146 | 522, 1146 |
| o, *ö* | 432, 927 | 433, 928 |
| u | 332, 1177 | 331, 1178 |

[u] is further forward than [o]. In conversation the men’s vowels lay closer together. A long vowel has the posture of the short one. These are fits, not predictions.

## Russian vowels

These postures serve [typed words](text.md) and are not on the chart. The references are for one man of 19 from Moscow, the only man among the nine speakers of Padgett & Tabain ([2005](https://doi.org/10.1159/000087223)). They are the middle of each vowel in the paper's Figure 2, read from where its labels stand and turned from ERB into Hz. A Russian vowel depends on the consonant before it, so most have two postures.

| Vowel | After a hard consonant, F1, F2 | Model | After a soft one | Model |
| --- | --- | --- | --- | --- |
| *и ы* with stress | ɨ 325, 1606 | 325, 1604 | i 289, 2020 | 291, 2022 |
| *э е* | ɛ 520, 1530 | 520, 1530 | e 434, 1739 | 434, 1737 |
| *а я* | a 641, 1144 | 641, 1144 | æ 626, 1446 | 626, 1445 |
| *о ё* | o 451, 996 | 452, 996 | ɵ 490, 1211 | 490, 1212 |
| *у ю* | u 329, 949 | 329, 949 | ʉ 343, 1201 | 343, 1200 |
| Right before the stress | ɐ 602, 1123 | 602, 1125 | | |
| *а о* elsewhere without stress | ə 539, 1177 | 539, 1177 | ə̟ 426, 1626 | 426, 1636 |
| *у* without stress | ʊ 366, 1109 | 366, 1109 | ʊ̟ 350, 1436 | 350, 1436 |
| *и е я* without stress | ɨ̞ 372, 1381 | 371, 1384 | ɪ 385, 1681 | 385, 1680 |

These are fits, not predictions. The first name in each cell is the posture, and typed words may show a plainer sign: *мясо* is written [ˈmʲa.sə] but uses the posture of [æ]. [ɪ] averages three of his vowels without stress, and [ʊ̟] averages two. In his speech the vowel in the middle of a word without stress lies closer to the center than one right before the stress, and the table keeps that only for *а о*.

## Polish and Quechua vowels

These postures serve [typed words](text.md) and are not on the chart. The Polish references are for men. All but [ɔ] are quoted in Balas ([2009](https://doi.org/10.2478/v10015-009-0009-2), section 3.4), which does not name the study there and says that it had few speakers. It gives no usable value for a rounded [ɔ], so that one is from Wierzchowska (1980), as listed in Cęcelewski & Gendrot ([2025](https://doi.org/10.21437/HSCR.2025-10), Table 3). We have not read Wierzchowska.

| Vowel | Reference F1, F2 | Model |
| --- | --- | --- |
| i | 261, 2280 | 261, 2283 |
| ɨ | 389, 1984 | 389, 1986 |
| ɛ | 537, 1862 | 537, 1862 |
| a | 726, 1346 | 726, 1347 |
| ɔ | 500, 1000 | 500, 999 |
| u | 360, 787 | 359, 787 |

The Quechua references are for five Bolivian men (Holliday & Martin [2017](https://doi.org/10.1017/S0025100317000512)). The paper gives a statistical model, not a table of means, so we added up its terms for men after plain stops (Tables 4 and 5). [e] and [o] are *i* and *u* next to a uvular consonant. *a* also changes there, by about 40 Hz in F1 and 110 in F2, and we leave that out.

| Vowel | Reference F1, F2 | Model |
| --- | --- | --- |
| a | 654, 1514 | 653, 1514 |
| i | 385, 1874 | 385, 1872 |
| u | 408, 1041 | 408, 1041 |
| e | 515, 1670 | 515, 1668 |
| o | 539, 1015 | 540, 1015 |

These are fits, not predictions. Swahili and Xhosa use the postures of the chart, because we found no measurements of men that we could read.

## Thai vowels

These postures serve [typed words](text.md) and are not on the chart. The references average two men that Jitwiriyanont ([2019](https://so03.tci-thaijo.org/index.php/JLC/article/download/241642/164007/831468), Figures 3 and 8) plotted, read by eye. For the five vowels that Abramson & Ren ([1990](https://doi.org/10.1016/S0095-4470%2819%2930395-X)) measured, a third man is added.

| Vowel | Reference F1, F2 | Model |
| --- | --- | --- |
| i | 312, 2389 | 313, 2292 |
| ɯ | 365, 1484 | 365, 1486 |
| u | 368, 821 | 367, 822 |
| e | 446, 2283 | 444, 2271 |
| ɤ | 488, 1477 | 488, 1477 |
| o | 501, 923 | 501, 923 |
| ɛ | 607, 2056 | 606, 2056 |
| ɔ | 640, 1085 | 640, 1087 |
| a | 762, 1541 | 761, 1541 |

These are fits, not predictions. The second value of [i] is 4% low, because this tract cannot make it higher. Long and short vowels share a posture. Tingsabadh & Abramson ([1993](https://doi.org/10.1017/S0025100300004746)) call the difference between them small.

## Greenlandic vowels

These postures serve [typed words](text.md) and are not on the chart. The references are 29 stressed vowels in carefully said words of one man, 3 to 7 for each vowel (Wood [1971](https://journals.lub.lu.se/LWPL/en/article/view/16691), Figure 3). Wood gives no table, so we measured the marks in the scan of the plot.

| Vowel | Reference F1, F2 | Model |
| --- | --- | --- |
| i | 343, 2065 | 343, 2069 |
| a | 632, 1512 | 633, 1513 |
| u | 345, 1026 | 345, 1026 |
| ə, for *i* before [q ʁ χ] | 505, 1358 | 505, 1359 |
| ɑ, for *a* there | 724, 1208 | 723, 1207 |
| o, for *u* there | 434, 855 | 434, 854 |

These are fits, not predictions. Long vowels share the postures of short ones (*ours*). Wood says that his speaker’s [a] and [ɑ] run into each other, without a gap. Here there are only the two means.

## Vietnamese vowels

These postures serve [typed words](text.md) and are not on the chart. The references are the means of two men who spoke the Hanoi dialect at home, each saying words of the form *t–n* with a level tone (Han [1968](https://files.eric.ed.gov/fulltext/ED082552.pdf), Tables 1 and 5). One man has 20 values for each vowel and the other 3, and each man counts the same.

| Vowel | Reference F1, F2 | Model |
| --- | --- | --- |
| i | 328, 2289 | 328, 2288 |
| e | 561, 1993 | 561, 1994 |
| ɛ | 659, 1950 | 659, 1950 |
| aː | 850, 1442 | 850, 1441 |
| ə | 696, 1402 | 696, 1403 |
| əː | 588, 1290 | 588, 1289 |
| ɨ | 456, 1360 | 455, 1361 |
| ɔ | 668, 1059 | 668, 1060 |
| o | 546, 1023 | 545, 1021 |
| u | 328, 829 | 328, 828 |

These are fits, not predictions. The men differ most in [ɨ], with a first value of 536 and 375 Hz. Short [a], written *ă*, is higher than [aː] for one man and lower for the other, and Kirby ([2011](https://doi.org/10.1017/S0025100311000181)) calls their quality the same, so they share a posture. Kirby says the same of [ə] and [əː]. For both men the first value of [ə] is about 100 Hz above that of [əː], so here they differ.

The second part of [iə̯ ɨə̯ uə̯] is three different vowels in Han (Table 6), near [e], [əː], and [o]. They have those postures here.

## Estonian vowels

These postures serve [typed words](text.md) and are not on the chart. The references are five men reading sentences (Meister & Meister [2011](https://www.isca-archive.org/interspeech_2011/meister11_interspeech.pdf), Table 2), averaged over all three lengths.

| Vowel | Reference F1, F2 | Model |
| --- | --- | --- |
| i | 297, 2113 | 296, 2122 |
| y, spelled ü | 304, 1654 | 304, 1653 |
| u | 339, 693 | 339, 693 |
| e | 443, 1815 | 444, 1811 |
| ø, spelled ö | 416, 1533 | 416, 1533 |
| ɤ, spelled õ | 424, 1289 | 425, 1291 |
| o | 444, 818 | 444, 817 |
| æ, spelled ä | 595, 1490 | 595, 1489 |
| ɑ, spelled a | 588, 1109 | 587, 1108 |

This is a fit, not a prediction. Short vowels lie a little nearer the middle than long ones, by less than 1 Bark in read speech, which the model leaves out.

## Georgian vowels

These postures serve [typed words](text.md) and are not on the chart. The references are one man from Tbilisi saying 30 nonsense words (Shosted & Chikovani [2006](https://doi.org/10.1017/S0025100306002659), Figure 6). The figure shows F1 against the distance from F1 to F2, with an ellipse for each vowel. We read the centers by eye.

| Vowel | Reference F1, F2 | Model |
| --- | --- | --- |
| i | 324, 2134 | 324, 2133 |
| ɛ | 408, 1948 | 409, 1946 |
| ɑ | 697, 1242 | 697, 1244 |
| ɔ | 482, 899 | 481, 900 |
| u | 442, 1013 | 442, 1013 |

This is a fit, not a prediction. For this man [ɔ] and [u] overlap, and one speaker cannot stand for a language.

## Turkish and Finnish vowels

Eight postures serve Turkish [typed words](text.md) and eight serve Finnish ones. They are not on the chart. The Turkish ones are fitted to ten men (Malkoç [2009](https://dergipark.org.tr/en/download/article-file/780177), Table 1), in short syllables read aloud.

| Vowel | Reference F1, F2 | Model |
| --- | --- | --- |
| i | 306, 2111 | 306, 2103 |
| y | 324, 1799 | 323, 1797 |
| ɯ | 396, 1500 | 395, 1495 |
| u | 379, 931 | 379, 929 |
| e | 470, 1866 | 470, 1870 |
| ø | 466, 1511 | 466, 1506 |
| o | 481, 914 | 480, 915 |
| a | 642, 1128 | 641, 1128 |

The Finnish ones are fitted to long vowels in Eerola & Savela ([2012](https://kirj.ee/public/Linguistica_Uralica/2012/issue_3/ling-2012-3-200-208.pdf), Table 3), from four to ten speakers for each vowel. The table is in mel. We turned it into hertz with the usual formula, 2595 log(1 + *f*/700), which the paper does not name. It does not say how many speakers were women, and its values are high for men, so we lowered all of them by 8% (*ours*). We found no table for men alone that we could read. Short vowels use the same postures. In the study they were nearer the middle, *u* most of all.

| Vowel | Reference F1, F2 | Model |
| --- | --- | --- |
| i | 316, 2396 | 319, 2299 |
| y | 305, 1686 | 305, 1679 |
| u | 326, 716 | 325, 715 |
| e | 469, 2091 | 466, 2084 |
| ø | 455, 1675 | 454, 1669 |
| o | 480, 926 | 481, 927 |
| æ | 765, 1535 | 765, 1535 |
| ɑ | 672, 1175 | 673, 1176 |

These are fits, not predictions.

## Nasal vowels

Four French nasal vowels have postures of their own. They are on the chart, in [typed words](text.md), and in the score editor.

[Delvaux (2007)](https://hdl.handle.net/20.500.12907/11641) compared oral and nasal vowels in two women and two men who spoke Belgian French. We took the ratio of nasal to oral F1 and F2 (Table 4, mean of the two groups in log frequency) and applied it to our oral vowels. We did the same with the lip opening and the width of the throat (Table 2). A search like the one above then looked for a posture that meets all four.

| Vowel | From | Target F1, F2 | Model, nose shut | Lips (mm): oral, wanted, model | Throat (mm): oral, wanted, model |
| --- | --- | --- | --- | --- | --- |
| ɑ̃ | a | 866, 1172 | 791, 1205 | 18.7, 13.1, 18.8 | 5.3, 2.7, 2.7 |
| ɛ̃ | ɛ | 767, 1494 | 769, 1496 | 12.4, 17.4, 17.6 | 10.5, 5.6, 6.6 |
| ɔ̃ | ɔ | 448, 749 | 447, 751 | 11.7, 6.9, 7.6 | 2.5, 1.1, 1.5 |
| œ̃ | œ | 710, 1492 | 708, 1492 | 14.4, 18.3, 18.8 | 11.5, 7.3, 7.2 |

- **[ɑ̃] misses.** Its lips do not close as much as in the MRI. We made them protrude, because [Carignan (2011)](https://discovery.ucl.ac.uk/10152459/1/Carignan_ICPhS_2011.pdf) reports more protrusion in all three of his French speakers. The best fit without that rule came closer in F1 but had no rounding.
- **The nose is left out of the fit.** The measured values come from vowels with the nose open, which also changes the peaks. Delvaux explains the shifts in F1 and F2 mainly by the tongue and lips, and we follow that.
- **This is a fit, not a test.** The four speakers set the targets, so the match says nothing about other speakers.

## Verification and validation

[gl08/check.cjs](../gl08/check.cjs) checks that the postures are valid, that the listed formants and synthesized peaks agree with the geometry, that known misses stay the same size, that movements settle, stay open, and keep to the limits above, and that the presets are unchanged. This is **verification**.

There is **no validation** yet. The formant match is built in by the search. It says nothing about whether the postures are realistic or the sounds recognizable. Suggested tests, planned before looking at results:

1. **Postures.** Compare tongue shape and constriction with MRI. The [Dresden Vocal Tract Dataset](https://doi.org/10.1038/s41597-020-00597-w) (Birkholz et al., 2020) covers 16 German vowels from two speakers. From X-ray data, [Wood (1979)](https://doi.org/10.1016/s0095-4470(19)31031-9) reports four constriction locations: hard palate, soft palate, upper pharynx, and lower pharynx.
2. **Sounds.** Ask listeners to identify each vowel. In [Bunton & Story (2009)](https://doi.org/10.1121/1.3033740), listeners often confused neighboring vowels synthesized from MRI-based areas.
3. **Reference values.** Repeat the comparison with formants measured from several speakers.

## Limits

- /ɒ/ is not reached closely. The table lists resonances of a tube without losses. In the synthesized sound, losses merge its F1 and F2 into one broad peak near 786 Hz.
- Only F1 and F2 were fitted. F3, bandwidths, and voice quality were not.
- In the synthesized /ʉ/, losses lower the first peak to about 237 Hz, 10% below the tube resonance in the table.
- /ø/, /œ/, /ɶ/, and /ɒ/ are rounded mostly by protrusion. Their lips stay more than 13 mm apart.
- The chart has no nasal vowels. Four French ones are used in [typed words](text.md).
- The tract is one schematic size, without measured anatomy.

The symbols and arrangement follow the [IPA chart](https://www.internationalphoneticassociation.org/content/ipa-chart). The drawing is our own simplification and includes no IPA artwork.

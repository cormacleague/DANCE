# Pink Trombone

Adapted from Pink Trombone 1.1 by Neil Thapen, Glottis and Tract
https://github.com/IMAGINARY/pink-trombone/blob/dd2e9447e1e101139aa37a949dd1e6f2ba0842b6/index.html
DANCE changes: deterministic excitation, oral-only propagation, area control,
fixed-rate offline synthesis, output filtering and WAV encoding.

Copyright 2017 Neil Thapen

Permission is hereby granted, free of charge, to any person obtaining a
copy of this software and associated documentation files (the "Software"),
to deal in the Software without restriction, including without limitation
the rights to use, copy, modify, merge, publish, distribute, sublicense,
and/or sell copies of the Software, and to permit persons to whom the
Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS
IN THE SOFTWARE.

# CMU Pronouncing Dictionary

`text/cmudict.js` is made from https://github.com/cmusphinx/cmudict at commit
74790861f652b15e4ac49015a90074ad62a27690 by `text/build.cjs`. DANCE changes: entries with
dots, hyphens or digits are left out, and each sound is stored as one character.

Copyright (C) 1993-2015 Carnegie Mellon University. All rights reserved.

Redistribution and use in source and binary forms, with or without
modification, are permitted provided that the following conditions
are met:

1. Redistributions of source code must retain the above copyright
   notice, this list of conditions and the following disclaimer.
   The contents of this file are deemed to be source code.

2. Redistributions in binary form must reproduce the above copyright
   notice, this list of conditions and the following disclaimer in
   the documentation and/or other materials provided with the
   distribution.

This work was supported in part by funding from the Defense Advanced
Research Projects Agency, the Office of Naval Research and the National
Science Foundation of the United States of America, and by member
companies of the Carnegie Mellon Sphinx Speech Consortium. We acknowledge
the contributions of many volunteers to the expansion and improvement of
this dictionary.

THIS SOFTWARE IS PROVIDED BY CARNEGIE MELLON UNIVERSITY ``AS IS'' AND
ANY EXPRESSED OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO,
THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR
PURPOSE ARE DISCLAIMED.  IN NO EVENT SHALL CARNEGIE MELLON UNIVERSITY
NOR ITS EMPLOYEES BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL,
SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT
LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF USE,
DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON ANY
THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT
(INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE
OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.

# Lexique 4

`text/lexique.js` is made from http://www.lexique.org/databases/Lexique400/Lexique400.tsv, dated 10
February 2026, by `text/build-fr.cjs`. DANCE changes: only spellings and sounds are kept, phrases and
entries with other symbols are left out, plurals in -s that sound like their singular are left out, nine
entries have their last vowel corrected, and each sound is stored as one character.

Lexique 4.00 by Boris New, Christophe Pallier, Gauvain Schalchli, Jessica Bourgin, Manuel Gimenes, and
others. New, B., Pallier, C., Schalchli, G., Bourgin, J., & Gimenes, M. (2026). Lexique 4: a major upgrade
of the "Lexique" French lexical database. Behavior Research Methods.

License: Creative Commons Attribution-ShareAlike 4.0 International,
https://creativecommons.org/licenses/by-sa/4.0/. `text/lexique.js` keeps this license. It is provided as is,
without warranties. The authors of Lexique do not endorse DANCE.

# German Wiktionary, through ipa-dict

`text/german.js` is made from https://github.com/open-dict-data/ipa-dict (data/de.txt), taken on 29 December
2026, by `text/build-de.cjs`. That list comes from https://github.com/devio-at/german-ipa-dict, which was
extracted from the German Wiktionary, https://de.wiktionary.org. DANCE changes: words of more than four
syllables, phrases, and entries with rare symbols are left out, forms that follow from a shorter word by a
regular ending are left out, spellings are in lower case, and each sound is stored as one character.

By the contributors to the German Wiktionary.

License: Creative Commons Attribution-ShareAlike, https://creativecommons.org/licenses/by-sa/4.0/.
`text/german.js` keeps this license. It is provided as is, without warranties. The contributors do not
endorse DANCE.

# Kanjium

`text/japanese.js` is made from https://github.com/mifunetoshiro/kanjium, by Uros O., by `text/build-ja.cjs`.
Its words and readings come from EDICT and KANJIDIC, https://www.edrdg.org, property of the Electronic
Dictionary Research and Development Group, and are used in conformance with the Group's licence. DANCE changes:
words of more than ten beats or with other signs are left out, katakana is written as hiragana, and readings
are put in a new order.

License: Creative Commons Attribution-ShareAlike 4.0, https://creativecommons.org/licenses/by-sa/4.0/.
`text/japanese.js` keeps this license. It is provided as is, without warranties.

# CC-CEDICT

`text/mandarin.js` is made from CC-CEDICT, https://cc-cedict.org, published by MDBG, https://www.mdbg.net, by
`text/build-zh.cjs`. CEDICT is copyright 1997, 1998 Paul Andrew Denisowski, and has grown since through its
contributors. DANCE changes: meanings, words of more than six syllables, and words with anything but characters
are left out, and readings are put in a new order.

License: Creative Commons Attribution-ShareAlike 4.0, https://creativecommons.org/licenses/by-sa/4.0/.
`text/mandarin.js` keeps this license. It is provided as is, without warranties.

# Wiktionary, through WikiPron

`text/portuguese.js` and `text/arabic.js` are made from https://github.com/CUNY-CL/wikipron
(por_latn_bz_broad.tsv and ara_arab_broad.tsv), taken on 30 December 2026, by `text/build-pt.cjs` and
`text/build-ar.cjs`. WikiPron takes its pronunciations from the English Wiktionary,
https://en.wiktionary.org. DANCE changes: the Portuguese list is reduced to rules and exceptions for open and
closed vowels. In the Arabic list, entries whose consonants do not match their spelling are left out, forms are
put in a new order, and each sound is stored as one letter.

By the contributors to Wiktionary.

License: Creative Commons Attribution-ShareAlike, https://creativecommons.org/licenses/by-sa/4.0/. Both files
keep this license. They are provided as is, without warranties. The contributors do not endorse DANCE.

# Wiktionary, through Wiktextract

`text/italian.js` is made from https://kaikki.org/dictionary/Italian/, taken on 30 December 2026, by
`text/build-it.cjs`. That file holds the Italian entries of the English Wiktionary, https://en.wiktionary.org,
as read by Wiktextract (Tatu Ylonen, 2022). DANCE changes: the pronunciations are reduced to rules for
endings, and to codes for words that do not follow them, which give the stress, open or closed e and o, and
the sounds of s and z. Meanings and all else are left out.

By the contributors to Wiktionary.

License: Creative Commons Attribution-ShareAlike, https://creativecommons.org/licenses/by-sa/4.0/.
`text/italian.js` keeps this license. It is provided as is, without warranties. The contributors do not
endorse DANCE.

# VocalTractLab

`vtl/src` holds part of the VocalTractLab backend, API 2.4.2, from
https://github.com/TUD-STKS/VocalTractLabBackend-dev, as packed in vocaltractlab-cython 0.0.17
(https://pypi.org/project/vocaltractlab-cython/). `vtl/core.js` is built from it and from `vtl/dance.cpp` by `vtl/build.sh`.
DANCE changes, December 2026: only the acoustic core and one model of the vocal folds are kept, a new program runs them on
areas from DANCE, and in `TdsModel.cpp` the jet of a sibilant strikes the teeth from any distance. No speaker file is included.

Copyright (C) 2020 Peter Birkholz, Dresden, Germany. www.vocaltractlab.de

License: GNU General Public License, version 3 or later. The text is in [LICENSE](LICENSE). It comes without any warranty.
The author does not endorse DANCE.

# Emscripten

`vtl/core.js` contains support code from Emscripten 4.0.9, https://emscripten.org, and from the libraries it links:
musl (MIT), and libc++ and compiler-rt (Apache License 2.0 with LLVM Exceptions).

Copyright (c) 2010-2014 Emscripten authors, see its AUTHORS file. musl is copyright 2005-2020 Rich Felker and others.

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.

'use strict';
// Vowel postures for the GL-04/2 tract. Sources and fitting: docs/vowels.md
const Vowels=(()=>{
  const MODEL='GL-08/3'; // Version 3 adds three vowels with estimated targets. The first 25 are unchanged.
  // Symbol, height, backness, rounded (null where the IPA does not specify it), reference F1 and F2 (Hz), then the fitted
  // jaw, root, body, place, front, lip and extension settings.
  const rows=[
    ['i','close','front',0,240,2400, 0,8,16,118,0,0,0],
    ['y','close','front',1,235,2100, 0,6,15,126,0,0,2],
    ['ɯ','close','back',0,300,1390, 0,8,16,91,0,0,0],
    ['u','close','back',1,250,595, 2,8,16,85,4,9,3],
    ['e','close-mid','front',0,390,2300, 2,8,16,118,0,0,0],
    ['ø','close-mid','front',1,370,1900, 2,1,16,125,0,0,3],
    ['ɤ','close-mid','back',0,460,1310, 0,2,14,86,0,1,0],
    ['o','close-mid','back',1,360,640, 4,1,16,83,9,10,3],
    ['ɛ','open-mid','front',0,610,1900, 3,1,8,126,0,3,0],
    ['œ','open-mid','front',1,585,1710, 3,4,4,122,0,1,2],
    ['ʌ','open-mid','back',0,600,1170, 4,2,12,74,0,9,0],
    ['ɔ','open-mid','back',1,500,700, 6,-8,16,83,12,10,3],
    ['a','open','front',0,850,1610, 7,-6,2,106,0,5,0],
    ['ɶ','open','front',1,820,1530, 9,-5,1,104,0,5,2],
    ['ɑ','open','back',0,750,940, 6,-9,11,74,12,10,0],
    ['ɒ','open','back',1,700,760, 9,-8,13,77,12,9,3],
    ['ɪ','near-close','near-front',0,390,1990, 0,-6,15,114,0,0,0],
    ['ʏ','near-close','near-front',1,344,1770, -1,-4,12,122,0,0,2],
    ['ʊ','near-close','near-back',1,440,1020, 1,-3,12,65,0,4,3],
    ['æ','near-open','front',0,660,1720, 5,5,3,119,0,8,0],
    ['ɨ','close','central',0,252,1521, 0,8,16,102,0,1,0],
    ['ʉ','close','central',1,262,1257, -1,-1,8,101,0,3,3],
    ['ə','mid','central',null,414,1516, 2,5,16,96,0,2,0],
    ['ɜ','open-mid','central',0,565,1462, 5,3,15,98,0,8,0],
    ['ɐ','near-open','central',null,648,1405, 6,-1,14,96,0,10,0],
    ['ɘ','close-mid','central',0,424,1736, 1,3,15,107,0,3,0],
    ['ɵ','close-mid','central',1,365,1103, 0,-5,13,103,0,5,2],
    ['ɞ','open-mid','central',1,541,1094, 5,-4,15,96,0,8,3]
  ];
  // Where each reference comes from. They are different kinds of value: see docs/vowels.md
  const sources=[['ɪʊæ','Peterson & Barney 1952'],['ɨʉ','Arnaud et al. 2018'],['ʏəɜɐ','Boë et al. 2002'],['ɘɵɞ','Our estimate']];
  const list=rows.map(([symbol,height,back,rounded,f1,f2,jaw,root,body,place,front,lip,extension])=>({
    symbol,height,back,rounded:!!rounded,paired:rounded!==null,reference:[f1,f2],
    source:sources.find(([s])=>s.includes(symbol))?.[1]??'Catford 2001',
    name:height+' '+back+(rounded===null?'':rounded?' rounded':' unrounded')+' vowel',
    posture:{jaw,root,body,place,front,tip:0,blade:145,lip,extension}}));
  // French nasal vowels, fitted to measured differences from the oral vowels: see docs/vowels.md. They are not on the chart.
  // Symbol, oral vowel, reference F1 and F2 with the nose shut, then jaw, root, body, place, front, lip and extension.
  const nasals=[
    ['ɑ\u0303','a',866,1172, 7,-8,9,76,1,5,2],
    ['ɛ\u0303','ɛ',767,1494, 6,-5,16,101,9,4,0],
    ['ɔ\u0303','ɔ',448,749, 4,1,14,70,11,10,2],
    ['œ\u0303','œ',710,1492, 7,-4,4,96,0,5,3]
  ].map(([symbol,oral,f1,f2,jaw,root,body,place,front,lip,extension])=>({symbol,oral,nasal:true,rounded:extension>0,reference:[f1,f2],
    source:'Delvaux 2007',name:'nasal vowel',posture:{jaw,root,body,place,front,tip:0,blade:145,lip,extension}}));
  const find=symbol=>list.find(v=>v.symbol===symbol)??nasals.find(v=>v.symbol===symbol);
  // French schwa is rounded: halfway between /ø/ and /œ/, as in docs/setting.md.
  const frenchSchwa={symbol:'ə',name:'French schwa',posture:Object.fromEntries(Object.entries(find('ø').posture).map(([k,x])=>[k,Math.round((x+find('œ').posture[k])/2)]))};
  function measure(geometry,v){
    const tract=geometry.shape(v.posture), formants=geometry.resonances(tract.areas,2);
    // The lips are listed separately, so describe the narrowest point behind them.
    const narrow=tract.minima.slice(0,3).reduce((a,b)=>a.raw<=b.raw?a:b);
    return {tract,formants,narrow,lips:tract.minima[3],
      error:formants.map((f,i)=>100*(f/v.reference[i]-1))};
  }
  // True if the sound has a single peak where the lossless tube has two resonances.
  const merged=(peaks,[f1,f2])=>peaks.filter(f=>f>.92*f1&&f<1.08*f2).length===1&&f2<1.5*f1;
  // Move from one posture to another. After a hold, every setting follows one critically damped
  // response, the same kind of movement as in docs/engine.md. `reach` is the time to cover 90%.
  const HOLD=150, K90=3.88972; // (1+K90)e^-K90 = .1
  function move(geometry,from,to,reach=200){
    if(!(reach>=50&&reach<=600))throw RangeError('Invalid movement time');
    const w=K90/reach,last=Math.round(HOLD+10/w+HOLD),keys=Object.keys(from.posture);
    const postures=Array.from({length:last+1},(_,t)=>{
      const x=w*Math.max(0,t-HOLD),u=1-(1+x)*Math.exp(-x);
      return Object.fromEntries(keys.map(k=>[k,from.posture[k]+u*(to.posture[k]-from.posture[k])]));
    });
    // The sound engine keeps one tube length, so use the mean of the two ends.
    const lengths=[from,to].map(v=>geometry.measure(v.posture).length);
    const sections=Math.round((lengths[0]+lengths[1])/2/geometry.dx);
    return {from,to,reach,last,sections,postures,frames:postures.map(p=>geometry.measure(p,sections))};
  }
  // Japanese vowels, fitted to the long vowels of four men (Nishi et al. 2008, citation form). See docs/vowels.md.
  const japanese=[['i',295,2243, -1,8,13,121,0,0,0],['e',443,1982, 2,8,16,108,1,0,0],['a',709,1175, 3,-8,12,80,6,5,0],['o',423,732, 4,-5,16,85,9,9,3],['ɯ',322,1139, -1,7,15,92,0,3,0]]
    .map(([symbol,f1,f2,jaw,root,body,place,front,lip,extension])=>({symbol,name:'Japanese '+symbol,reference:[f1,f2],source:'Nishi et al. 2008',posture:{...find(symbol).posture,jaw,root,body,place,front,lip,extension}}));
  // Pitch of a tone in semitones, one value per ms. `levels` are Chao's, from 1 (low) to 5 (high), 3 semitones apart (ours).
  // Pitch starts at the first level and moves to each later one like a pitch gesture in a score: see docs/pitch.md.
  const TONE=3, SPEED=19;
  function tone(levels,ms){
    if(!levels.length||levels.some(l=>!(l>=1&&l<=5))||!(ms>=1))throw RangeError('Invalid tone');
    const at=l=>(l-3)*TONE,n=levels.length-1,w=SPEED/1000,out=[];let x=at(levels[0]),v=0;
    for(let t=0;t<=ms;t++){
      out.push(x);
      const to=at(levels[Math.min(n,Math.floor(n*(t/ms)+.85))]),d=x-to,b=v+w*d,e=Math.exp(-w); // Exact step of a critically damped spring.
      x=to+(d+b)*e;v=(v-w*b)*e;
    }
    return out;
  }
  // German vowels in read speech: medians of twelve recordings of men (Pätzold & Simpson 1997, Table 2b). The same search as for
  // the Japanese ones. ː marks a long vowel. /aː/ and /a/ differ mostly in length, and so do their targets here.
  const german=[['iː',290,1986,-1,8,14,115,0,1,0],['ɪ',343,1803,0,-8,15,121,0,0,0],['yː',310,1505,0,8,13,122,3,3,3],['ʏ',374,1431,-1,-6,12,115,2,4,1],
    ['eː',372,1879,1,6,16,107,0,1,0],['ɛ',498,1639,-1,-3,9,108,2,2,0],['øː',375,1458,2,2,16,118,0,3,3],['œ',437,1504,3,8,-2,121,0,8,2],
    ['aː',639,1225,1,-10,12,88,3,5,0],['a',608,1309,4,-1,16,94,7,5,0],['oː',380,907,4,5,16,95,9,10,3],['ɔ',506,1060,6,-2,12,85,12,10,3],
    ['uː',309,961,2,7,12,86,2,8,3],['ʊ',382,1058,1,5,12,66,6,4,3],['ɐ',503,1372,4,2,16,92,1,5,0],['ə',370,1521,1,5,16,101,0,3,0]]
    .map(([symbol,f1,f2,jaw,root,body,place,front,lip,extension])=>({symbol,reference:[f1,f2],source:'Pätzold & Simpson 1997',
      posture:{jaw,root,body,place,front,tip:0,blade:145,lip,extension}}));
  // Beijing vowels, fitted to ten men (Zee & Lee 2001, Table 1), and Seoul ones, fitted to eighteen (Han & Kang 2013, read by eye
  // from a plot in Han & Kim 2014). The same search. ɹ̩ and ɻ̩ are the vowels of *si* and *shi*. For ɻ̩ and ɚ the third resonance was fitted too.
  const from=(source,rows)=>rows.map(([symbol,reference,jaw,root,body,place,front,lip,extension,tip=0,blade=145])=>({symbol,reference,source,posture:{jaw,root,body,place,front,tip,blade,lip,extension}}));
  const mandarin=from('Zee & Lee 2001',[['i',[300,2443],-1,8,13,122,0,0,0],['y',[310,2031],1,7,16,126,1,1,2],['ɤ',[441,1059],0,2,15,86,5,3,0],['u',[345,661],4,8,15,78,9,10,3],
    ['a',[957,1328],9,-7,5,72,11,0,0],['ɐ',[654,1220],4,-4,10,74,0,10,0],['ɚ',[428,1435,1811],1,-10,15,106,0,4,2,10,137],
    ['ɹ\u0329',[397,1296],-1,4,11,87,0,2,0,9,151],['ɻ\u0329',[411,1632,1962],0,-10,16,118,4,3,1,5,136]]);
  const korean=from('Han & Kang 2013',[['i',[245,2303],-1,8,13,126,0,1,0],['e',[471,1995],2,8,13,116,0,3,0],['ɯ',[292,1250],-1,8,15,100,0,3,0],['u',[290,762],1,8,15,88,5,6,3],
    ['o',[325,655],3,5,15,79,10,9,3],['ʌ',[487,875],1,1,14,76,12,6,0],['a',[788,1293],7,-6,10,81,2,10,0]]);
  // São Paulo vowels, fitted to ten men (Escudero et al. 2009, Table I), and nasal vowels, fitted to five men from Florianópolis
  // (Seara 2000, stressed means). The nose is not part of the fit. Final [ɐ] is [ɐ̃] with the nose shut (ours).
  const brazilian=[...from('Escudero et al. 2009',[['i',[285,2198],-1,6,14,117,0,0,0],['e',[357,2028],1,8,16,110,0,0,0],['ɛ',[518,1831],0,-3,7,121,0,3,0],['a',[683,1329],4,-1,11,76,0,6,0],
    ['ɔ',[532,927],5,-3,13,79,12,7,3],['o',[372,804],4,7,14,81,7,10,3],['u',[310,761],3,8,14,74,4,10,3]]),
    ...from('Seara 2000',[['ɐ\u0303',[560,1321],0,-3,10,81,1,4,0],['e\u0303',[502,2038],4,8,16,108,0,0,0],['i\u0303',[277,2362],0,8,15,121,0,0,0],['o\u0303',[488,786],6,0,14,77,10,10,3],['u\u0303',[269,718],2,8,15,86,1,9,3]])];
  // Turkish vowels, fitted to ten men (Malkoç 2009, Table 1), and Finnish long vowels, fitted to Eerola & Savela (2012, Table 3),
  // turned from mel into Hz and lowered by 8%, because the group is not said to be men only (ours).
  const turkish=from('Malkoç 2009',[['i',[306,2111],-1,4,14,115,0,0,0],['y',[324,1799],-1,4,11,124,0,3,1],['ɯ',[396,1500],0,3,15,95,0,0,0],['u',[379,931],4,7,16,97,6,10,3],
    ['e',[470,1866],-1,8,7,109,0,0,0],['ø',[466,1511],2,-2,11,117,0,3,3],['o',[481,914],6,5,13,81,11,10,3],['a',[642,1128],1,-6,12,74,5,3,0]]);
  const finnish=from('Eerola & Savela 2012',[['i',[316,2396],1,8,16,119,0,0,0],['y',[305,1686],-1,3,13,119,0,0,2],['u',[326,716],2,8,15,81,4,7,3],['e',[469,2091],3,7,16,110,0,0,0],
    ['ø',[455,1675],2,-3,12,125,0,3,3],['o',[480,926],6,5,13,82,11,10,3],['æ',[765,1535],5,-2,6,75,0,4,0],['ɑ',[672,1175],4,-1,11,79,12,6,0]]);
  // Arabic vowels, fitted to six Cairo speakers (Norlin 1984, Tables 1 and 2). ˤ marks those next to an emphatic consonant.
  const arabic=from('Norlin 1984',[['iː',[288,2289],-1,7,13,123,0,0,0],['eː',[369,2135],1,3,16,113,0,0,0],['aː',[557,1710],1,-2,4,118,0,5,0],['oː',[389,856],4,1,13,76,8,10,3],['uː',[294,767],2,8,14,80,8,8,3],
    ['i',[425,1872],2,7,16,104,0,0,0],['a',[575,1575],1,-5,9,107,2,5,0],['u',[415,1131],4,8,14,103,1,9,3],
    ['iˤː',[315,2171],-1,8,15,118,2,0,0],['aˤː',[572,1086],1,-3,11,68,12,5,0],['uˤː',[304,761],2,7,14,76,5,8,3],['iˤ',[435,1551],-1,8,12,95,0,0,0],['aˤ',[596,1156],1,-6,10,74,10,5,0],['uˤ',[433,967],5,8,13,87,5,10,3]]);
  // Italian vowels, fitted to five men on television news from the Rome area (Albano Leoni et al. 1995). The values are read from
  // the chart in Kenstowicz (2010), which is in Bark, and turned back into Hz (Traunmüller 1990).
  const italian=from('Albano Leoni et al. 1995',[['i',[247,2248],-1,8,13,126,0,2,0],['e',[352,1996],1,4,16,115,0,3,0],['ɛ',[488,1853],0,3,7,123,1,3,0],['a',[723,1458],3,-9,4,87,0,5,0],
    ['ɔ',[536,1049],6,-7,13,86,11,10,3],['o',[394,938],4,0,13,84,8,10,3],['u',[296,832],2,8,14,87,6,10,2]]);
  // Navajo vowels, from seven women (McDonough, Ladefoged & George 1993, as listed in Wikipedia). The model has a man's vocal tract,
  // so each value is divided by 1.17 (ours). Nasal vowels use the same postures with the nose open.
  const navajo=from('McDonough et al. 1993, divided by 1.17',[['iː',[269,2161],-1,6,15,119,1,1,0],['ɪ',[334,1768],0,2,16,104,0,0,0],['eː',[426,1880],2,6,16,106,0,1,0],['ɛ',[529,1724],0,1,2,121,1,3,0],
    ['oː',[417,806],4,0,16,88,9,9,3],['o',[477,1005],6,8,13,89,10,10,3],['ɑː',[685,1093],3,-5,11,70,12,5,0],['ɑ',[691,1110],3,-6,11,73,12,5,0]]);
  // Māori vowels, from two men born about 1885 and recorded in 1948 (Maclagan et al. 2004, Table 3, the mean of both).
  const maori=from('Maclagan et al. 2004',[['iː',[319,2122],-1,4,13,119,0,1,0],['i',[374,1991],-1,7,16,118,5,1,0],['eː',[438,1930],1,6,13,115,0,3,0],['e',[456,1740],1,7,13,107,0,3,0],['aː',[713,1192],3,-8,11,73,0,5,0],
    ['a',[537,1245],0,-10,8,81,10,5,0],['oː',[439,874],4,1,13,76,11,8,3],['o',[435,1009],5,4,11,71,10,10,3],['uː',[328,1142],3,4,13,104,4,10,3],['u',[364,1210],2,8,8,89,7,6,3]]);
  // Standard Yoruba vowels, from four men (Przezdziecki 2005, Figures 4.45 to 4.48, read by eye). [u] never starts a word there, so it was
  // not measured. Its target comes from four men who speak the Àkùrẹ́ dialect (Figures 4.1 to 4.4), adjusted by us.
  const yoruba=from('Przezdziecki 2005',[['i',[287,1970],-1,2,15,118,1,2,0],['e',[350,1885],1,7,16,112,0,3,0],['ɛ',[457,1574],-1,5,3,92,3,3,0],['a',[603,1193],1,-7,10,79,9,5,0],
    ['ɔ',[472,888],5,-7,13,78,12,10,3],['o',[365,783],4,8,14,79,9,10,3],['u',[309,760],3,8,14,77,4,10,3]]);
  // Polish vowels, from men. All but [ɔ] are quoted in Balas (2009, section 3.4), which does not name the study. [ɔ] is a rounded value
  // from Wierzchowska (1980), as given in Cęcelewski & Gendrot (2025, Table 3).
  const polish=from('Balas 2009; Wierzchowska 1980',[['i',[261,2280],0,7,15,124,0,0,0],['ɨ',[389,1984],0,8,15,114,2,1,0],['ɛ',[537,1862],4,5,16,109,1,4,0],['a',[726,1346],4,-3,7,72,12,5,0],
    ['ɔ',[500,1000],4,7,13,78,3,7,2],['u',[360,787],1,0,14,76,3,5,3]]);
  // Quechua vowels of five Bolivian men, from the statistical models of Holliday & Martin (2017, Tables 4 and 5), after plain stops.
  // [e] and [o] are i and u next to a uvular consonant.
  const quechua=from('Holliday & Martin 2017',[['a',[654,1514],3,4,9,96,7,3,0],['i',[385,1874],1,-7,16,119,0,2,0],['u',[408,1041],1,-5,12,85,6,4,3],['e',[515,1670],0,8,9,98,1,0,0],['o',[539,1015],5,2,14,80,3,6,2]]);
  // Russian vowels of speaker AC, the only man of nine in Padgett & Tabain (2005, Figure 2, read from the drawing). After hard consonants
  // [ɨ u o ɛ a] with stress, [ɐ] right before it, and [ə ʊ ɨ̞] elsewhere. After soft ones [i ʉ ɵ e æ] with stress, and [ə̟ ʊ̟] without.
  // [ɪ] averages the e o a of syllables without stress. [ʊ̟] averages both kinds of syllable without stress.
  const russian=from('Padgett & Tabain 2005',[['i',[289,2020],0,3,16,113,0,1,0],['ɨ',[325,1606],0,4,16,100,0,0,0],['u',[329,949],1,-6,13,84,7,6,3],['ʉ',[343,1201],1,-7,9,84,3,6,3],['o',[451,996],1,0,13,80,0,2,3],['ɵ',[490,1211],1,3,10,86,5,0,3],
    ['ɛ',[520,1530],2,-1,16,97,3,0,0],['e',[434,1739],1,-8,14,126,0,0,0],['a',[641,1144],5,2,13,77,11,4,0],['æ',[626,1446],4,4,12,90,2,5,0],['ɐ',[602,1123],3,0,13,70,1,6,0],['ə',[539,1177],2,2,14,74,4,0,0],
    ['ʊ',[366,1109],2,-5,10,79,7,9,2],['ʊ̟',[350,1436],1,3,9,117,2,5,3],['ɪ',[385,1681],0,8,15,104,1,1,0],['ə̟',[426,1626],0,3,16,103,3,0,0],['ɨ̞',[372,1381],2,8,16,88,0,1,0]]);
  // Hindi vowels, fitted to five men from Delhi aged 15 to 20 (Yadav, five-man means). Nasal ones use the same postures with the nose open.
  const hindi=from('Yadav, Acoustic Space of Hindi Vowels',[['iː',[289,2235],1,6,16,125,0,1,0],['ɪ',[395,1763],0,-3,16,107,1,1,0],['eː',[410,2217],1,5,14,120,0,1,0],['ɛː',[586,1784],2,8,2,116,0,3,0],['ə',[639,1481],2,-3,8,92,3,5,0],
    ['aː',[816,1179],6,-6,9,66,10,3,0],['ɔː',[573,1120],4,-1,14,87,3,1,3],['oː',[432,928],2,-4,13,80,12,7,2],['uː',[334,862],1,2,13,75,10,5,3],['ʊ',[389,1163],1,6,9,84,10,3,3]]);
  // Hawaiian short vowels of one man reading a passage (Parker Jones 2018, Figure 2): the middle of each cloud, read by eye. The clouds are wide.
  // Long a is lower than short a there, by an amount the paper does not print, so its target is ours. Other long vowels share the short postures.
  const hawaiian=from('Parker Jones 2018, by eye',[['i',[380,2100],1,0,16,121,1,1,0],['e',[440,1950],0,-2,16,114,3,1,0],['a',[560,1130],1,2,14,69,4,0,0],['aː',[700,1150],4,0,12,66,8,5,0],['o',[480,820],3,-1,14,75,7,7,2],['u',[370,830],0,1,15,88,7,4,2]]);
  // Thai vowels. All nine long ones in two men (Jitwiriyanont 2019, Figures 3 and 8, read by eye), averaged for i u e o a with the long vowels
  // of a third (Abramson & Ren 1990, Table I). Short vowels share these postures. [i] is as far forward as this tract goes: its second resonance is 4% low.
  const thai=from('Jitwiriyanont 2019; Abramson & Ren 1990',[['i',[312,2389],1,8,16,120,0,0,0],['ɯ',[365,1484],0,2,16,97,1,0,0],['u',[368,821],0,7,15,75,2,0,3],['e',[446,2283],3,8,16,120,0,0,0],['ɤ',[488,1477],2,7,16,103,4,5,0],
    ['o',[501,923],5,2,13,78,5,8,3],['ɛ',[607,2056],4,2,16,116,3,1,0],['ɔ',[640,1085],5,-4,13,81,4,5,2],['a',[762,1541],7,4,8,79,1,3,0]]);
  // Estonian vowels, fitted to five men reading sentences (Meister & Meister 2011, Table 2), over all three lengths.
  const estonian=from('Meister & Meister 2011',[['i',[297,2113],1,1,16,126,0,0,0],['y',[304,1654],-2,1,11,122,3,1,2],['u',[339,693],2,2,16,86,6,9,2],['e',[443,1815],1,6,16,112,3,3,0],['ø',[416,1533],2,6,8,121,3,7,2],
    ['ɤ',[424,1289],0,1,15,89,1,1,0],['o',[444,818],4,3,14,73,1,8,3],['æ',[595,1490],2,7,6,78,3,4,0],['ɑ',[588,1109],2,2,13,73,7,3,0]]);
  // Georgian vowels of one man from Tbilisi, in 30 nonsense words (Shosted & Chikovani 2006, Figure 6). The centers of the ellipses, read by
  // eye. The figure gives F1 and the distance from F1 to F2.
  const georgian=from('Shosted & Chikovani 2006',[['i',[324,2134],1,1,16,122,0,0,0],['ɛ',[408,1948],0,1,15,110,1,0,0],['ɑ',[697,1242],6,-1,12,73,3,5,0],['ɔ',[482,899],5,8,14,73,3,9,2],['u',[442,1013],2,5,12,75,2,4,3]]);
  // Tashlhiyt vowels of five speakers from Agadir, next to a plain consonant and, with ˤ, next to an emphatic one (Ridouane 2014, Figure 1, read by eye).
  const berber=from('Ridouane 2014, by eye',[['i',[330,2065],1,-1,16,122,0,3,0],['u',[390,1200],3,7,9,94,0,8,3],['a',[700,1560],5,1,7,97,3,7,0],['iˤ',[430,1900],0,-5,12,124,0,1,0],['uˤ',[515,1100],3,1,11,75,4,7,2],['aˤ',[810,1370],4,-10,9,93,6,3,0]]);
  // K'iche' vowels of Chichicastenango: means of five men (Wood 2020, Tables 2.6 to 2.10).
  const kiche=from('Wood 2020, five men',[['i',[384,2379],2,8,16,122,0,0,0],['ɪ',[459,1898],2,4,14,116,0,5,0],['e',[464,2058],2,1,15,115,0,2,0],['ɛ',[582,1820],3,5,14,107,3,1,0],['a',[761,1463],5,2,7,79,9,1,0],['ə',[533,1666],3,3,15,105,1,5,0],['o',[509,958],4,1,15,83,6,5,2],['ɔ',[577,1102],6,7,11,78,6,8,2],['u',[384,1184],1,2,11,97,6,4,3],['ʊ',[478,1267],2,5,10,97,10,2,3]]);
  // Mohawk vowels of one man who learned the language as an adult (Renard 2023, Figure 11, the middle of each cloud, read by eye). ʌ and u are always nasal.
  const mohawk=from('Renard 2023, by eye',[['i',[275,2080],0,0,15,124,0,1,0],['e',[390,1700],1,3,16,101,0,0,0],['a',[565,1160],5,2,14,72,8,1,0],['o',[410,980],1,-4,15,95,7,6,2],['ʌ',[600,1485],3,7,7,84,1,6,0],['u',[375,1515],0,-4,6,118,12,4,2]]);
  // Indonesian: i e a o u ə of 13 men whose other language is Toba Batak, Javanese or Sundanese, said alone (van Zanten & van Heuven 1984, Table I).
  // ɪ ɛ ɔ ʊ: our measurements of one or a few words each of one man, in the recordings of Soderberg & Olson (2008). See docs/vowels.md.
  const indonesian=from('van Zanten & van Heuven 1984; recordings of Soderberg & Olson 2008',[['i',[298,2210],0,8,15,118,0,1,0],['ɪ',[416,2141],2,8,16,125,2,4,0],['e',[461,2028],0,-2,11,123,0,0,0],['ɛ',[548,1789],3,1,16,107,2,3,0],['a',[748,1363],5,-2,9,76,4,6,0],['ə',[450,1505],2,6,15,99,0,4,0],['o',[526,884],3,3,14,70,11,0,3],['ɔ',[550,1055],4,5,12,81,10,5,2],['u',[348,806],1,4,14,76,1,5,3],['ʊ',[415,1052],3,7,13,94,4,9,2]]);
  // Vietnamese of Hanoi: the mean of two men (Han 1968, Tables 1 and 5). a and aː share a posture, since the men disagree on which is lower. See docs/vowels.md.
  const vietnamese=from('Han 1968',[['i',[328,2289],1,7,16,118,0,0,0],['e',[561,1993],2,3,10,123,1,1,0],['ɛ',[659,1950],5,-2,16,111,2,0,0],['aː',[850,1442],6,-6,6,69,0,2,0],['ə',[696,1402],6,6,11,70,0,4,0],['əː',[588,1290],3,2,13,79,2,2,0],['ɨ',[456,1360],0,-1,15,94,2,1,0],['ɔ',[668,1059],3,-10,12,74,0,0,2],['o',[546,1023],3,-3,13,81,3,3,3],['u',[328,829],0,0,16,89,1,1,3]]);
  // West Greenlandic: stressed vowels in carefully said words, one man (Wood 1971, Figure 3, read off the plot). [ə], [ɑ] and [o] stand before [q], [ʁ] and [χ]. See docs/vowels.md.
  const greenlandic=from('Wood 1971',[['i',[343,2065],0,-1,14,123,0,0,0],['a',[632,1512],2,-3,12,95,2,3,0],['u',[345,1026],1,-1,11,75,8,5,3],['ə',[505,1358],4,-4,16,85,2,0,0],['ɑ',[724,1208],2,-7,11,68,1,1,0],['o',[434,855],2,-2,14,80,3,5,3]]);
  // Danish, long and short (docs/vowels.md). Eight men, in words. The value of ɒː is ours, and ə and ɐ are those of the chart.
  const danish=from('Fischer-Jørgensen 1972',[['iː',[219,2169],0,8,16,126,1,1,0],['i',[239,2208],0,4,16,126,1,0,0],['eː',[286,2231],0,8,15,126,1,1,0],['e',[295,2200],0,3,15,121,0,0,0],['ɛː',[373,2099],1,2,15,120,0,3,0],['ɛ',[386,2007],2,-1,16,125,0,3,0],['æː',[598,1831],4,1,11,119,0,8,0],['a',[734,1594],6,-4,0,111,1,10,0],['ɑː',[750,1185],5,-9,12,76,6,2,0],['yː',[240,1903],-2,4,13,126,2,0,2],['y',[256,1756],0,5,15,123,0,4,1],['øː',[283,1694],-1,1,15,122,2,3,1],['ø',[303,1594],-1,-4,9,126,2,2,3],['œː',[384,1563],1,2,8,124,0,6,2],['œ',[403,1556],1,3,6,123,3,3,3],['uː',[254,781],-1,3,14,83,3,3,3],['u',[273,819],-1,6,15,95,3,2,3],['oː',[308,659],2,4,15,78,3,8,3],['ɔː',[376,912],1,0,13,71,0,5,3],['ɔ',[399,969],2,7,13,86,2,5,3],['ʌ',[588,1126],4,-5,13,89,4,7,2],['ɒː',[540,900],4,7,15,63,10,2,3]]);danish.at(-1).source='Our estimate';
  // Kazakh, fitted to one woman in the first syllables of words (McCollum & Chen 2021, Table 6), divided by 1.17 for the tract of a man. ɑ̟ and ə̟ are ɑ and ə
  // in the last syllable, which lie further forward (Tables 16 and 17, as ratios to the first syllable).
  const kazakh=from('McCollum & Chen 2021, divided by 1.17',[['ɑ',[801,1230],7,-5,9,65,0,8,0],['ɑ̟',[758,1399],5,-9,13,89,0,5,0],['o',[497,882],5,3,14,82,12,7,3],['ə',[571,1204],3,2,14,87,6,5,0],['ə̟',[510,1373],2,6,14,95,3,4,0],['ʊ',[479,932],4,-1,16,92,6,7,3],['u',[386,754],3,-4,14,76,3,9,3],
    ['æ',[776,1768],5,-2,5,112,2,1,0],['e',[415,2065],1,1,16,126,3,1,0],['ɵ',[453,1339],2,-6,6,88,2,5,3],['ɪ',[527,1744],1,6,11,100,0,0,0],['ʏ',[454,1633],1,3,9,118,0,3,2],['i',[309,2174],0,1,15,120,0,0,0]]);
  // Pitjantjatjara, fitted to three women, read from a plot (Tabain & Butcher 2014, Figure 3), divided by 1.17 for the tract of a man.
  const pitjantjatjara=from('Tabain & Butcher 2014, read from a plot and divided by 1.17',[['a',[588,1438],3,8,10,83,0,5,0],['aː',[662,1424],4,-4,13,93,1,6,0],['i',[383,2117],0,3,13,126,1,1,0],['iː',[391,2224],2,7,16,118,0,1,0],['u',[409,965],1,6,12,74,12,2,3],['uː',[415,889],2,2,15,75,1,6,1]]);
  // Hadza. F1 and F2 at the middle of short and long vowels in verbs, three men (Harvey, Griscom & Coburn 2026, Figure 2), read by eye. See docs/vowels.md.
  const hadza=from('Harvey et al. 2026, three men, read from a plot',[['i',[315,2057],1,-1,16,124,0,1,0],['iː',[302,2205],0,7,16,118,1,1,0],['e',[474,1715],2,6,15,107,1,4,0],['eː',[453,1812],2,3,15,112,0,5,0],['a',[662,1374],4,1,10,79,0,7,0],['aː',[688,1249],6,-4,13,78,3,5,0],['o',[459,1018],1,-4,14,89,0,2,3],['oː',[440,865],2,5,15,72,6,5,1],['u',[323,890],1,4,14,91,2,9,1],['uː',[312,725],0,-2,15,84,3,6,2]]);
  // Tagalog, from the means of three men and three women in running speech, which were published without units (Intlekofer 2012, Appendixes C and D). We turned them
  // into Hz with the i and a of the Indonesian men above as the ruler. o is the vowel of a last syllable, and ɔ one before it. See docs/vowels.md.
  const tagalog=from('Intlekofer 2012, scaled to i and a of van Zanten & van Heuven 1984',[['i',[298,2210],0,8,15,118,0,1,0],['ɛ',[500,1807],4,5,16,118,1,9,0],['a',[748,1363],5,-2,9,76,4,6,0],['o',[465,816],2,1,14,72,10,5,2],['ɔ',[517,867],3,-3,14,75,5,8,1],['u',[359,793],2,-8,16,90,4,8,3]]);
  // Nungon, from the means of two men telling stories (Sarvasy and others 2022, Table 6), which mix long and short vowels. ɛ ɔ o are e o ö in spelling.
  const nungon=from('Sarvasy et al. 2022, two men telling stories',[['i',[338,2242],0,4,15,122,1,0,0],['ɛ',[444,2038],2,0,16,113,0,2,0],['a',[656,1486],2,-5,6,85,2,5,0],['ɔ',[522,1146],2,6,14,73,4,2,0],['o',[432,927],2,5,14,78,0,3,3],['u',[332,1177],-1,2,9,76,6,1,3]]);
  // Kabardian, from the means of five men (Gordon & Applebaum 2006, Table 15). Every vowel there is stressed, next to consonants made with the tip of the tongue.
  const kabardian=from('Gordon & Applebaum 2006, five men',[['ə',[483,1571],0,8,12,95,1,0,0],['ɐ',[627,1440],3,3,10,88,2,5,0],['aː',[734,1271],4,-4,10,71,3,6,0],['iː',[369,1996],0,-4,15,121,1,1,0],['eː',[485,1950],1,8,11,117,1,3,0],['oː',[535,966],5,-2,14,76,0,7,2],['uː',[399,947],1,4,14,85,0,7,1]]);
  // Eastern Armenian, from the means of three men of Yerevan (Seyfarth and others 2024, Table 2, after Toparlak 2019).
  const armenian=from('Seyfarth and others 2024, three men',[['i',[290,2240],0,6,15,120,0,1,0],['e',[430,1790],0,-8,14,122,1,0,0],['ə',[460,1440],1,0,15,92,0,1,0],['ɑ',[570,1210],4,3,14,69,2,1,0],['o',[420,1020],3,4,15,96,0,6,3],['u',[320,950],-2,-1,13,72,0,3,1]]);
  // Itunyoso Triqui, from the means of three men (DiCanio 2010, Figure 3, read by eye in bark). The middle one is only nasal there, [ə̃].
  const triqui=from('DiCanio 2010, three men, read by eye',[['i',[310,2410],1,8,16,120,0,0,0],['e',[430,2150],0,5,11,122,0,0,0],['ə',[390,1620],0,3,15,101,0,1,0],['a',[740,1670],4,-4,2,100,1,4,0],['o',[420,940],1,5,15,92,11,4,2],['u',[290,980],-2,-4,12,82,10,3,1]]);
  // Mapudungun of Isla Huapi, from the means of nine speakers (Sadowsky and others 2013, Figure 10, read by eye). With \u031d: without stress.
  const mapudungun=from('Sadowsky and others 2013, nine speakers, read by eye',[['ɪ',[330,1870],0,-1,16,109,0,1,0],['e',[370,1760],1,5,16,108,0,3,0],['ɐ',[470,1420],2,5,15,94,1,3,0],['ɘ',[360,1450],1,7,16,98,0,3,0],['o',[370,1090],0,-7,12,91,7,5,2],['ʊ',[340,1100],-1,6,11,81,0,3,2],
    ['ɪ\u031d',[320,1810],0,5,16,105,0,0,0],['e\u031d',[350,1700],0,7,16,103,1,0,0],['ɐ\u031d',[450,1440],1,8,15,98,3,2,0],['ɘ\u031d',[340,1440],0,6,16,95,1,0,0],['o\u031d',[360,1110],-1,8,11,88,4,2,2],['ʊ\u031d',[330,1170],2,-1,9,83,3,8,3]]);
  // Dinka (Rek), from the means of one man (a thesis at the University of Edinburgh, 2012, Table 4.2). With \u0306: short vowels, moved toward the center as in the sketch of Remijsen & Manyang 2009.
  const dinka=from('Edinburgh thesis of 2012, one man of Malual',[['i',[370,2100],0,0,14,125,1,0,0],['e',[460,1830],1,-7,16,121,2,1,0],['ɛ',[640,1650],3,-3,2,115,1,7,0],['a',[750,1310],4,-4,11,73,3,2,0],['ɔ',[630,1110],5,-4,12,79,0,4,3],['o',[490,940],1,-2,13,62,3,2,3],['u',[410,990],-1,6,14,79,3,1,1]]).concat(from('our values, after a sketch in Remijsen & Manyang 2009',[['i\u0306',[430,1720],2,3,16,109,0,5,0],['e\u0306',[530,1500],1,3,13,96,2,2,0],['a\u0306',[600,1350],2,3,10,78,1,5,0],['o\u0306',[530,1240],1,-2,10,87,7,2,2],['u\u0306',[440,1250],-1,-7,9,77,0,2,2]]));
  // Mongolian of Ulaanbaatar. Read by eye from Figure 1.3 of Svantesson and others (2005), as printed again in Ueta (2021). [i] lies midway between its two marks.
  // [æː] is placed between them by Figure 2 of Kenstowicz (2023), which has no Hz. [ə] is ours. See docs/vowels.md.
  const mongolian=from('Svantesson and others 2005, by eye',[['iː',[348,2225],1,3,16,117,0,0,0],['i',[353,1980],0,5,15,110,0,0,0],['e',[386,2039],2,0,16,124,0,4,0],['aː',[809,1343],7,-4,9,74,2,8,0],['a',[796,1411],6,-9,-1,100,1,8,0],['ɔː',[602,953],1,-9,13,74,5,0,2],['ɔ',[561,1024],2,-6,11,70,12,3,2],['ʊː',[432,939],1,-6,14,87,3,6,2],['ʊ',[490,950],2,-1,14,82,4,7,1],['uː',[355,953],2,4,16,100,0,8,2],['u',[368,1017],0,0,12,71,0,3,3],['o',[392,1010],-1,3,13,86,3,3,1],['ɵ',[361,1350],1,-1,5,89,0,7,2]]).concat(from('our value, after a chart without Hz in Kenstowicz 2023',[['æ',[730,1590],3,-7,3,96,2,4,0]]),from('our value',[['ə',[490,1450],2,6,15,93,3,0,0]]));
  // Guaraní. The second resonance of [i] and [ɨ] is from estimates for women in Fernández Barrera (2015), Tables 8 and 10, divided by 1.15 for this tract.
  // The thesis gives no Hz that can be compared for the other vowels, so they are ours, laid out as in its Figure 7. See docs/vowels.md.
  const guarani=from('our value, F2 after Fernández Barrera 2015',[['i',[320,1950],0,1,16,109,0,0,0],['ɨ',[380,1515],0,0,16,98,1,0,0]]).concat(from('our value',[['e',[470,1850],2,5,15,112,1,4,0],['a',[720,1390],5,-4,10,85,0,9,0],['o',[480,950],2,2,13,76,5,5,2],['u',[400,1015],-1,-4,13,89,4,2,2]]));
  // Balsas Nahuatl of Oapan. [a] is the mean of six speakers, three women and three men (Guion et al. 2010, section 3.1.3.4). No study gives the others, so they are ours. See docs/vowels.md.
  const nahuatl=from('Guion and others 2010, six speakers',[['a',[647,1524],3,3,9,84,0,3,0]]).concat(from('our value',[['i',[340,2120],0,3,16,114,1,0,0],['e',[470,1830],1,-6,15,111,0,3,0],['o',[480,985],3,7,13,81,6,3,3]]));
  // Mixean Basque, seven men and three women, evened out across speakers (Egurtzegi & Carignan 2020, Table VII). See docs/vowels.md.
  const basque=from('Egurtzegi & Carignan 2020',[['i',[404,2170],2,3,16,119,0,1,0],['e',[507,1838],0,6,11,111,3,1,0],['a',[679,1450],2,-2,8,70,0,3,0],['o',[531,1110],3,5,11,79,8,2,3],['u',[442,1057],1,7,12,72,2,4,2],['y',[438,1612],-1,0,8,116,5,0,2]]);
  // Tamil of one man, the steady part of each vowel after [p] (Balasubramanian 1972, Table 1), and two nasal vowels (Table 9). See docs/vowels.md.
  const tamil=from('Balasubramanian 1972',[['iː',[300,2235],1,7,16,122,0,2,0],['ɪ',[375,2283],2,8,16,122,0,1,0],['eː',[462,2250],2,8,16,118,2,0,0],['ɛ',[570,2042],3,5,14,114,2,1,0],['aː',[747,1267],5,0,12,60,0,2,0],['a',[747,1262],6,-7,12,75,3,2,0],['oː',[470,882],4,-7,14,82,5,9,3],['o',[497,962],1,-2,13,76,5,3,2],['uː',[337,750],-1,3,15,69,3,1,3],['ʊ',[382,750],1,3,15,79,6,5,2],['əː',[608,1435],1,4,10,78,2,0,0],['ə',[642,1400],2,1,11,77,1,1,0],['ɨː',[377,1492],1,4,16,100,0,3,0],['ɨ',[443,1534],2,7,15,100,0,4,0]]).concat(from('Balasubramanian 1972, with a nasal vowel',[['ʌ',[675,1050],3,-2,12,60,7,6,0],['ɯ',[450,1050],2,1,15,76,5,3,0]]));
  // Haitian Creole: medians of one recorded reading (Salesky et al. 2020), measured by us from the corpus files. See docs/vowels.md.
  const haitian=from('Salesky et al. 2020',[['i',[335,2087],0,0,15,123,1,1,0],['e',[412,1934],0,-5,14,122,1,0,0],['ɛ',[547,1825],2,-4,14,109,0,3,0],['a',[745,1402],5,2,9,63,2,5,0],['ɔ',[551,1054],4,2,14,87,7,5,2],['o',[422,1043],2,6,13,90,1,4,3],['u',[361,1024],0,3,11,78,11,4,2]]).concat(from('Salesky et al. 2020, with a nasal vowel',[['ɛ\u0303',[508,1935],2,2,13,114,0,3,0],['a\u0303',[643,1361],2,-4,11,88,3,5,0],['ɔ\u0303',[490,940],3,2,13,77,6,4,3]]));
  // Tok Pisin: medians of one recorded reading (Salesky et al. 2020), measured by us from the corpus files. See docs/vowels.md.
  const tokPisin=from('Salesky et al. 2020',[['i',[318,1917],0,-6,16,122,1,1,0],['e',[448,1602],1,-2,16,99,1,0,0],['a',[627,1321],2,5,12,69,2,1,0],['o',[487,937],2,1,14,81,6,1,3],['u',[350,983],1,4,12,71,4,7,2]]);
  // Irish: two men of the FLEURS recordings who speak like Connacht, measured by us. \u031f marks [a] beside a slender consonant and [uː] after one. See docs/vowels.md.
  const irish=from('Conneau et al. 2022',[['iː',[285,2125],0,-1,16,116,0,1,0],['ɪ',[390,1745],1,-8,15,125,0,3,0],['eː',[407,1950],1,-6,16,115,0,2,0],['ɛ',[528,1605],2,6,12,100,0,4,0],['a',[635,1140],4,-3,13,69,3,3,0],['a\u031f',[650,1282],2,0,12,70,1,2,0],['ɑː',[546,962],4,0,14,75,7,9,0],
    ['ɔ',[480,981],4,-1,15,77,9,3,1],['oː',[438,810],1,-3,14,75,5,7,1],['ʊ',[445,964],1,6,13,68,10,1,3],['uː',[365,1060],1,1,11,79,3,5,3],['uː\u031f',[330,1330],-1,2,7,98,4,3,2],['ə',[525,1440],2,5,14,99,3,5,0]]);
  // Even: two men of the Bystraia dialect, read by eye from a plot in Bark. [ə] follows a measured ratio and [ɐ] is ours. See docs/vowels.md.
  const even=from('Aralova 2015',[['i',[318,2081],1,0,16,123,0,3,0],['ɪ',[365,1928],1,-4,16,125,1,3,0],['e',[462,1670],1,7,13,104,0,3,0],['a',[615,1339],4,0,13,80,0,3,0],['o',[455,1162],3,2,15,103,2,10,1],
    ['ɔ',[519,1027],5,8,12,74,3,9,2],['u',[345,747],0,-1,15,83,3,5,2],['ʊ',[379,761],1,6,15,77,6,2,3],['ə',[422,1489],1,4,15,99,0,3,0],['ɐ',[500,1420],2,1,15,94,1,3,0]]);
  return {MODEL,HOLD,even,irish,tokPisin,haitian,tamil,nahuatl,basque,guarani,mongolian,dinka,mapudungun,triqui,armenian,kabardian,nungon,tagalog,hadza,pitjantjatjara,kazakh,danish,greenlandic,vietnamese,indonesian,mohawk,kiche,berber,hindi,hawaiian,russian,thai,estonian,georgian,polish,quechua,maori,yoruba,navajo,italian,arabic,turkish,finnish,brazilian,german,mandarin,korean,TONE,tone,list,nasals,japanese,frenchSchwa,find,measure,merged,move};
})();
if(typeof module!=='undefined')module.exports=Vowels;

'use strict';
// "How it compares with speakers", one table for each experiment page. A page adds <section id="evidence" data-lab="…">.
// Findings marked † were read as abstracts only. Reasons and checks: docs/evaluation.md
(()=>{
  const doi=(id,text)=>'<a href="https://doi.org/'+id+'">'+text+'</a>',doc=(file,text)=>'<a href="https://github.com/cormacleague/DANCE/blob/main/docs/'+file+'">'+text+'</a>';
  const labs={
    gl02:{intro:'This page simulates two lip movements. None of its settings were fitted to a speaker.',rows:[
      ['Movements lengthen near a phrase boundary, on both sides of it. Where the effect spreads, it weakens with distance.',doi('10.1121/1.2217135','Byrd, Krivokapić and Lee (2006)')+'†','Agrees','Slowing is strongest at its center and fades on both sides. This is how the clock is built, so it is not a test.'],
      ['The slowing builds toward the boundary and recovers after it.',doi('10.1121/1.2161436','Lee, Byrd and Krivokapić (2006)')+'†','Agrees','Same reason.'],
      ['Some speakers slightly shorten movements a little further after the boundary.',doi('10.1121/1.2217135','Byrd, Krivokapić and Lee (2006)')+'†','Disagrees','The clock can slow down but never speed up, so no setting shortens anything.'],
      ['Lengthening starts earlier when the last stressed syllable is earlier in the word.',doi('10.1016/j.wocn.2015.12.003','Katsika (2016)')+', Greek†','Left out','The page has no stress. You can move the center of the slowing by hand.'],
      ['Boundaries come in different strengths, and listeners notice.',doi('10.1016/j.wocn.2012.02.011','Krivokapić and Byrd (2012)')+'†','Not tested','Slowing strength can vary, but no value here stands for a real kind of boundary.']]},
    gl03:{intro:'The two controllers are different ideas about what the mouth does with a part it does not need. Studies favor different ones.',rows:[
      ['When the jaw is pushed during a sound made with the tongue tip, the lips do not react in five of six speakers. When the sound needs the lips, the lips or jaw make up for it.',doi('10.1121/1.398223','Shaiman (1989)')+'†','Mixed','The released controller agrees. The always-controlled one moves the lips even when they are not needed. See the test above.'],
      ['Jaw height over whole recordings of one speaker.',doc('validation.md#results-on-pb2007','DANCE test on PB2007'),'Mixed','The always-controlled rule did slightly better than the released one. Neither passed the limit set in advance, and tongue tip height alone did better than both.'],
      ['Jaw and lips respond differently to a faster rate, and to different vowels.',doi('10.1121/1.428504','Hertrich and Ackermann (2000)')+'†','Disagrees','With a fixed jaw cost, the jaw always takes the same share.'],
      ['Across repetitions, a larger jaw movement is not reliably matched by a smaller lip movement.',doi('10.1121/1.395282','Smith and McLean-Muse (1987)')+'†; '+doi('10.1121/1.428504','Hertrich and Ackermann (2000)')+'†','Disagrees','Here the lips always make up the exact difference, because the target is always met.'],
      ['The jaw turns about a joint, so it moves the lips more than the tongue body.',doc('tract-link.md#what-it-shows','Vocal tract shape'),'Left out','Both targets get the same help from the jaw.']]},
    gl04:{intro:'The tract is a simplified drawing of no real person. Its vowels were adjusted to match published resonances, so that match is not evidence.',rows:[
      ['<i>Pie</i> has a longer delay before voicing than <i>spy</i>. English /p/ averages 58 ms, from 20 to 120.',doc('airflow.md#5-results','Lisker and Abramson (1964), through Kim'),'Agrees','About 81 and 8 ms. Weak evidence, since reasonable constants give anything from 4 to 170 ms for <i>pie</i>.'],
      ['The first vowel in <i>pie</i> is open. Men’s /ɑ/ has a first resonance near 730 Hz.',doi('10.1121/1.1906875','Peterson and Barney (1952)'),'Disagrees','The word reaches only about 570 Hz. Its targets were chosen before they had a tract to act on, and larger ones alone do not fix it.'],
      ['Sound spreads out from the lips, which makes the airway act slightly longer.',doc('geometry.md','Geometry notes'),'Left out','Resonances come out somewhat too high, most of all with open lips.'],
      ['/ʃ/ is lower in pitch than /s/.',doi('10.1044/2020_JSLHR-19-00345','Reilly (2020)'),'Fitted','The tongue and teeth were placed to match these values.'],
      ['Whether a listener would recognize any of these words.','No study yet','Not tested','Nobody has been asked.']]},
    gl05:{intro:'The clocks explain relative timing. The page checks the mathematics of coupled clocks, not a recording.',rows:[
      ['Adding a consonant at the start of a syllable moves the first one earlier and pushes the last one into the vowel.',doi('10.1123/mcj.14.3.380','Marin and Pouplier (2010)')+', 7 speakers†; '+doi('10.1044/2024_JSLHR-24-00025','Cheng and others (2024)')+', 9 speakers†','Agrees','With equal links and rates, the two consonants move apart by the same amount around the vowel.'],
      ['How far they move depends on which consonants they are.',doi('10.1044/2024_JSLHR-24-00025','Cheng and others (2024)')+'†','Left out','Every consonant is the same kind of clock. You can only change the strengths by hand.'],
      ['Consonants at the end of a syllable line up one after another. Clusters with /l/ do not fit the pattern.',doi('10.1123/mcj.14.3.380','Marin and Pouplier (2010)')+'†','Left out','The page has one final consonant, not clusters.'],
      ['A single consonant and its vowel start together.',doi('10.1515/phon-2021-2014','Svensson Lundmark and others (2021)')+', 19 Swedish speakers†','Mixed','The model starts them together. In this study, the answer depended on how the start was measured.'],
      ['Faster speech keeps the same angle between clocks, so gaps in milliseconds shrink in proportion.','No source yet','Not tested','This is a prediction of the model. We have not checked it against data.']]}
  };
  const place=document.getElementById('evidence'),lab=labs[place?.dataset.lab];
  if(!lab)return;
  const css=document.createElement('style');
  css.textContent='#evidence{margin-top:16px;padding:20px;background:var(--surface,#fff);border:1px solid var(--grid,#d6ded9);border-radius:14px}#evidence h2{margin:0 0 6px;font-size:18px}#evidence p{margin:0 0 10px;color:var(--mute,#4e6867);max-width:75ch}'+
    '#evidence table{border-collapse:collapse;width:100%;font-size:14px}#evidence th,#evidence td{text-align:left;vertical-align:top;padding:10px 14px 10px 0;border-bottom:1px solid var(--grid,#d6ded9);font-variant-numeric:normal}#evidence td:nth-child(1){width:42%}#evidence td small{display:block;font-size:12px;color:var(--mute,#4e6867);margin-top:3px}'+
    '#evidence td b{white-space:nowrap}#evidence>small{display:block;margin-top:10px;font-size:12px;color:var(--mute,#4e6867)}#evidence a{color:var(--accent,#006660)}'+
    '#evidence[data-lab=gl04]{margin:0 12px 16px}'+
    '@media(max-width:600px){#evidence{padding:14px}#evidence thead{display:none}#evidence tr{display:block;padding:10px 0;border-bottom:1px solid var(--grid,#d6ded9)}#evidence td,#evidence td:nth-child(1){display:block;width:auto;border:0;padding:2px 0}}';
  document.head.append(css);
  place.innerHTML='<h2>How it compares with speakers</h2><p>'+lab.intro+'</p><table><thead><tr><th>What studies found</th><th>Match</th><th>What this model does</th></tr></thead><tbody>'+
    lab.rows.map(([found,source,match,model])=>'<tr><td>'+found+'<small>'+source+'</small></td><td><b>'+match+'</b></td><td>'+model+'</td></tr>').join('')+
    '</tbody></table><small>† Read as an abstract, not in full. <a href="https://github.com/cormacleague/DANCE/blob/main/docs/evaluation.md">How we judged these</a></small>';
})();

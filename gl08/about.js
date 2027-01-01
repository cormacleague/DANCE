'use strict';
// "About this chart", shared by the vowel and consonant pages. Details: docs/vowels.md and docs/consonants.md
(()=>{
  const link=(href,text)=>'<a href="'+href+'">'+text+'</a>',doi=(id,text)=>link('https://doi.org/'+id,text),doc=(file,text)=>link('https://github.com/cormacleague/DANCE/blob/main/docs/'+file,text);
  const list=items=>'<ul>'+items.map(x=>'<li>'+x+'</li>').join('')+'</ul>';
  document.getElementById('aboutChart').innerHTML='<summary>About this chart: methods and sources</summary>'+
  '<p>This chart is a computer model, not a set of recordings. Each symbol is a set of positions and movements of one simplified vocal tract. The shape of the airway sets its resonances, estimated air pressure decides when there is voice or noise, and a digital tube turns the result into sound. The same tract makes every symbol, and it stands for no real person or language.</p>'+
  '<p><b>No language user or expert has tested these sounds.</b> A symbol here means that the model makes the movement described, not that the result would be recognized.</p>'+
  '<h3>How each part was made</h3><table class="how"><thead><tr><th>Part</th><th>Method</th><th>What that means</th></tr></thead><tbody>'+
  [['Vowel shapes','Searched for postures that give published values of the first two resonances','Fitted. A good match is built in'],
   ['Places of consonants','Set from each symbol’s name, such as lips or soft palate','Chosen by us'],
   ['Movement','A smooth pull away from the vowel and back','Published idea. The amounts and times are ours'],
   ['Voicing and noise','Computed from air pressure in the mouth','Calculated. The overall noise level is ours'],
   ['j, w, ɹ, l','Searched for postures that match values used in a speech synthesizer','Fitted'],
   ['s and ʃ','Placed the tongue and teeth to match the pitch measured in men','Fitted'],
   ['Nasals','Added a passage to the nose with measured size','Measured size. The opening is ours'],
   ['Ejectives and implosives','Set the larynx so that mouth pressure falls in the range measured in speakers','Fitted. How pressure changes from place to place was not'],
   ['Trills','Swung the tongue or lips at a set rate','Imposed. In speech the air does this']]
    .map(r=>'<tr>'+r.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table>'+
  '<h3>Least certain</h3><p>Trills, retroflex consonants, /θ ð/, lateral sounds other than /l/, and the vowels /ɒ/ and /ɨ/, which miss their targets. /ɘ ɵ ɞ/ have only our own estimates as targets. The model has no space under the tongue, no moving larynx in the picture, and no detail across the width of the mouth.</p>'+
  '<h3>Sources</h3>'+list([
    '<b>Symbols.</b> '+link('https://www.internationalphoneticassociation.org/content/ipa-chart','International Phonetic Association')+'. The layout is our own simplification, not the official chart. It is not tied to one language. Plain /p t k/ have no aspiration, and aspirated ones are listed separately.',
    '<b>Vowel resonances.</b> Catford (2001), as listed by '+link('https://en.wikipedia.org/wiki/Formant','Wikipedia')+' and not checked against the book; '+doi('10.1121/1.1906875','Peterson and Barney (1952)')+'; '+doi('10.1250/ast.23.221','Boë and others (2002)')+'; '+doi('10.1016/j.neuropsychologia.2018.06.009','Arnaud and others (2018)')+'.',
    '<b>Shape of the tract.</b> After '+doi('10.1121/1.1913427','Mermelstein (1973)')+', simplified.',
    '<b>Consonant movement.</b> '+doi('10.1121/1.1910340','Öhman (1967)')+'.',
    '<b>Air pressure.</b> '+link('https://www.rothenberg.org/Breath-Stream/7.htm','Rothenberg (1968)')+', simplified.',
    '<b>Approximants.</b> '+doi('10.1121/1.383940','Klatt (1980)')+', chosen for a synthesizer.',
    '<b>Pitch of s and ʃ.</b> '+doi('10.1044/2020_JSLHR-19-00345','Reilly (2020)')+'.',
    '<b>Nose.</b> '+link('https://results.atr.jp/35th/techreport/TR-H-0030/TR-H-0030.pdf','Dang, Honda, and Suzuki')+', from MRI of four people.',
    '<b>Ejectives.</b> Pressure from '+link('https://www.internationalphoneticassociation.org/icphs-proceedings/ICPhS2023/full_papers/391.pdf','Solé (2023)')+', in two trained phoneticians. Voicing delay from '+doi('10.21437/Eurospeech.2001-254','Maddieson (2001)')+', in Yapese.',
    '<b>Implosives.</b> Pressure from '+link('https://people.clas.ufl.edu/fmcl/files/McLaughlinJIPA2005.pdf','McLaughlin (2005)')+', in Seereer-Siin. Larynx timing from '+doi('10.1515/phon-2023-0052','Oh and others (2024)')+', in Hausa.',
    '<b>Sound.</b> Three voices. '+doc('pavane.md','PAVANE')+' is DANCE’s own. One is adapted from '+link('https://dood.al/pinktrombone/','Pink Trombone')+' by Neil Thapen, under the MIT license. The third is the acoustic core of '+link('https://www.vocaltractlab.de','VocalTractLab')+' by Peter Birkholz, under the GPL. '+doc('vocaltractlab.md','What it changes')+'.'])+
  '<p>Full details: '+doc('vowels.md','vowels')+', '+doc('consonants.md','consonants')+', '+doc('geometry.md','vocal tract')+', '+doc('airflow.md','air pressure')+', and '+doc('synthesis.md','sound')+'.</p>';
})();

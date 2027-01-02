'use strict';
const get=id=>document.getElementById(id);
const {MODEL,controls,presets,neutral,shape,resonances}=Geometry;
const initialPosture=new URLSearchParams(location.search).get('start')==='neutral' ? neutral : presets['High front'];
let p={...initialPosture}, tract=shape(p), index=tract.tightest.i;
let heldPosture=p; // What Back to posture returns to. A running score overwrites p.
const rested=shape(neutral);
let word=null, time=0; // A running score, or null while a posture is held.
const editor=ScoreEditor.attach({apply,ready:(score,preview)=>TractJobs.ready(score,preview?5:1),message:s=>{get('status').textContent=s}});
const heldNote='Sustained vowel-like preview · 0.9 s · areas estimated from gaps.';
const sound=soundPanel({
  lab:'GL04', comparison:()=>word&&editor.edited()?'Original':'Neutral',
  note:'<span id="soundNote">'+heldNote+'</span>',
  ready:other=>editor.idle()??(other&&word&&editor.edited()?TractJobs.ready(word.from):null),
  voices:true,
  render(other,hz,voice){
    const more=voice!=='pt',held=t=>more?TractJobs.render(t,hz,()=>TractVoice.held(t,901,hz),voice):TractJobs.render(t,hz,()=>[Array(901).fill(t.areas),hz]);
    if(!word)return held(other?rested:tract);
    // The neutral comparison of a score keeps a flat voice.
    if(other&&!editor.edited())return more?TractJobs.render(word.rest,hz,()=>TractVoice.held(word.rest,word.last+1,hz),voice):TractJobs.render(word.rest,hz,()=>[Array(word.last+1).fill(word.rest.areas),hz]);
    const run=other?original():word.run;
    const tune=()=>DanceFlow.pitch(hz,run.tune,run.air.flow.creak);
    if(more)return TractJobs.render(run,hz,()=>TractVoice.moving(run,tune()),voice);
    return TractJobs.render(run,hz,()=>[run.areas(),tune(),run.air.flow]);
  },
  seek:t=>{if(word)show(t)},
  prepare:()=>{if(word)show(0)}
});
for(const [key,title,lo,hi,step] of controls){
  get('controls').insertAdjacentHTML('beforeend','<div><label for="'+key+'">'+title+
    '<output id="o'+key+'"></output></label><input type="range" id="'+key+
    '" min="'+lo+'" max="'+hi+'" step="'+step+'"></div>');
  get(key).oninput=()=>{p[key]=+get(key).value;update()};
}
const hertz=a=>resonances(a).map(f=>Math.round(f/10)*10).join(' · ');
function update(track=true){
  sound.stop();
  tract=shape(p);
  if(track)index=tract.tightest.i;
  get('status').textContent='';
  for(const [k,,,,,unit] of controls){
    get(k).value=p[k];
    get('o'+k).textContent=k==='extension'?(p[k]*Geometry.dx).toFixed(1)+' mm':p[k]+unit;
  }
  get('length').textContent=tract.rows.length+' sections · midline '+tract.length.toFixed(1)+' mm';
  get('formants').textContent=hertz(tract.areas)+' Hz (Neutral '+hertz(rested.areas)+')';
  get('warning').textContent=tract.rows.some(r=>r.raw<.5)?
    'Narrowing below 0.5 mm. The acoustic tube never closes completely. See model notes.':'';
  get('station').max=tract.rows.length;
  postureView.held(tract,p,()=>sound.stop());
  draw();
}
// Words from the score engine. Links such as ?word=pie open them.
const wordNotes={
  pie:'The lips close while the tongue is already moving toward the vowel. The vocal folds spread, so voicing stops and breath follows the release.',
  spy:'The tongue tip narrows the airway first, then the lips close. The narrowing is too wide for a real /s/, so there is little hiss. For a real one, add the fricative s.'
};
const partNames={UL:'Upper lip down',LL:'Lower lip up',JAW:'Jaw up',TB:'Tongue body up',TBX:'Tongue body forward',TT:'Tongue tip up',GLO:'Glottis wider',VEL:'Nose open',LAR:'Larynx up',F0:'Pitch',CRK:'Creak'};
let spoken=null; // The typed word on show: its graph, its rules, and a note.
get('blank').onclick=()=>start('Blank score',ScoreEditor.blank(TractLink.toScore(TractWords.pie)),0);
// Leaves the score and returns to the posture that was held before it.
get('unscore').onclick=()=>{hold();p={...heldPosture};update();get('blank').focus()};
function hold(){
  turn++;
  word=null;spoken=null;showRules();
  get('held').hidden=get('useScore').hidden=false;get('moving').hidden=get('timeline').hidden=get('unscore').hidden=true;
  get('soundNote').textContent=heldNote;
}
const {build}=TractJobs;
function start(name,source,at,from=source){
  if(spoken&&spoken.graph!==source)spoken=null;
  const run=build(source), {last}=run, base=from===source?run.score:TractLink.toScore(from);
  if(from!==source)build(from,5);
  if(at!==undefined&&(!Number.isInteger(at)||at<0||at>last))throw RangeError('Invalid time');
  turn++;sound.stop();
  if(!word)heldPosture=p;
  // Describe a word only if its source is the bundled one.
  const known=Object.keys(TractWords).find(w=>JSON.stringify(TractWords[w])===JSON.stringify(from));
  if(known)name=known;else if(Object.hasOwn(TractWords,name))name+=' (edited)';
  word={...run,run,name,from,known};
  get('held').hidden=get('useScore').hidden=true;get('moving').hidden=get('timeline').hidden=get('unscore').hidden=false;
  get('wordTitle').textContent=name;
  get('status').textContent=get('warning').textContent='';
  // Open at the tightest moment, so the first picture shows a constriction.
  index=run.frame(run.tight).tightest.i;time=at??run.tight;
  editor.open(run.score,base,TractLink.isLab(source)?'This run belongs to another experiment. Edit it there.':
    run.score.clock.length?'This score slows its clock, so its gestures cannot be edited here.':'');
  showRules();refresh();
}
// Show the current run, after opening it or after an edit.
function refresh(){
  const changed=editor.edited(), {last,known}=word;
  get('wordNote').textContent=changed?'Edited.':
    word.source.model==='GL-03/2'?'Opened the always-controlled trial. The released comparison is available in Sharing the jaw.':
    spoken?.note??wordNotes[known]??(word.name==='Blank score'?'Use Add to place a vowel, a consonant, or a gesture at the time cursor.':
      word.name==='New score'?'Your posture is now a gesture. Drag it, or add others around it.':'Opened from a file.');
  get('soundNote').textContent='Moving tract · '+(last/1000).toFixed(1)+' s · voicing and noise follow estimated air pressure.';
  sound.stop(true);
  postureView.moving(word,show,()=>sound.stop());
  scale();show(time);
}
// A typed word: spelling, then IPA, then a coupling graph, then the same path as *pie*.
// Words to try in each language are in demos.js.
const languages={
  en:{name:'English',from:'from the CMU dictionary, in General American.',
    file:'../text/cmudict.js?v=auto',words:()=>typeof CMUDict==='undefined'?null:CMUDict,look:(w,d)=>Pronounce.english(w,d)},
  es:{name:'Spanish',from:'from Spanish spelling, in a general Latin American accent.',look:w=>Pronounce.spanish(w)},
  fr:{name:'French',from:'from the Lexique dictionary.',
    file:'../text/lexique.js?v=auto',words:()=>typeof Lexique==='undefined'?null:Lexique,look:(w,d)=>Pronounce.french(w,d)},
  // The rounded end of [ɔɪ] and the dictionary's own notation are explained in docs/text.md.
  da:{name:'Danish',from:'from the Danish lexicon of Nordisk Språkteknologi.',
    file:'../text/danish.js?v=auto',words:()=>typeof DanishWords==='undefined'?null:DanishWords,look:(w,d)=>Pronounce.danish(w,d)},
  de:{name:'German',from:'from the German Wiktionary.',
    file:'../text/german.js?v=auto',words:()=>typeof GermanWords==='undefined'?null:GermanWords,look:(w,d)=>Pronounce.german(w,d)},
  el:{name:'Greek',from:'from Greek spelling.',look:w=>Pronounce.greek(w)},
  ja:{name:'Japanese',from:'from Japanese spelling, with pitch from the Kanjium dictionary.',
    // Without the dictionary, kana and romaji still work.
    file:'../text/japanese.js?v=auto',optional:true,words:()=>typeof JapaneseWords==='undefined'?null:JapaneseWords,look:(w,d)=>Pronounce.japaneseWord(w,d)},
  zh:{name:'Chinese',from:'from its spelling.',
    file:'../text/mandarin.js?v=auto',needs:w=>/\p{Script=Han}/u.test(w),words:()=>typeof ChineseWords==='undefined'?null:ChineseWords,look:(w,d)=>Pronounce.chineseWord(w,d)},
  pt:{name:'Portuguese',from:'from Portuguese spelling, in a São Paulo accent.',
    file:'../text/portuguese.js?v=auto',optional:true,words:()=>typeof PortugueseVowels==='undefined'?null:PortugueseVowels,look:(w,d)=>Pronounce.portuguese(w,d)},
  it:{name:'Italian',from:'from Italian spelling.',
    file:'../text/italian.js?v=auto',optional:true,words:()=>typeof ItalianWords==='undefined'?null:ItalianWords,look:(w,d)=>Pronounce.italian(w,d)},
  ar:{name:'Arabic',from:'from Arabic spelling, as Standard Arabic.',
    file:'../text/arabic.js?v=auto',optional:true,words:()=>typeof ArabicWords==='undefined'?null:ArabicWords,look:(w,d)=>Pronounce.arabic(w,d)},
  hi:{name:'Hindi',from:'from Hindi spelling, with exceptions from Wiktionary.',
    file:'../text/hindi.js?v=auto',optional:true,words:()=>typeof HindiWords==='undefined'?null:HindiWords,look:(w,d)=>Pronounce.hindi(w,d)},
  id:{name:'Indonesian',from:'from Indonesian spelling, with words from Wiktionary where e is [e].',
    file:'../text/indonesian.js?v=auto',optional:true,words:()=>typeof IndonesianWords==='undefined'?null:IndonesianWords,look:(w,d)=>Pronounce.indonesian(w,d)},
  moh:{name:'Mohawk',from:'from Mohawk spelling, where the accents show the stress and its pitch.',look:w=>Pronounce.mohawk(w)},
  ru:{name:'Russian',from:'from Russian spelling, with its stress from OpenRussian and Wiktionary.',
    file:'../text/russian.js?v=auto',words:()=>typeof RussianWords==='undefined'?null:RussianWords,look:(w,d)=>Pronounce.russian(w,d)},
  pl:{name:'Polish',from:'from Polish spelling.',look:w=>Pronounce.polish(w)},
  tr:{name:'Turkish',from:'from Turkish spelling, in an Istanbul accent.',look:w=>Pronounce.turkish(w)},
  fi:{name:'Finnish',from:'from Finnish spelling.',look:w=>Pronounce.finnish(w)},
  et:{name:'Estonian',from:'from Estonian spelling.',look:w=>Pronounce.estonian(w)},
  kbd:{name:'Kabardian',from:'from Cyrillic spelling, with the sounds of Kabardian in Turkey. Type ӏ as it is, or as I, 1, or |. An accent shows stress where you want to choose it.',look:w=>Pronounce.kabardian(w)},
  hy:{name:'Armenian',from:'from Armenian spelling, in the pronunciation of Yerevan, with exceptions from Wiktionary.',
    file:'../text/armenian.js?v=auto',optional:true,words:()=>typeof ArmenianWords==='undefined'?null:ArmenianWords,look:(w,d)=>Pronounce.armenian(w,d)},
  trq:{name:'Triqui',from:'from Triqui spelling, as in San Martín Itunyoso. A grave accent can stand for two tones.',look:w=>Pronounce.triqui(w)},
  arn:{name:'Mapudungun',from:'from Mapudungun spelling. In words of two syllables that end in a vowel, you can choose the stress.',look:w=>Pronounce.mapudungun(w)},
  din:{name:'Dinka',from:'from Dinka spelling, with accents for the tones. Without one, you can choose the tone.',look:w=>Pronounce.dinka(w)},
  mn:{name:'Mongolian',from:'from Cyrillic spelling, or the same word in Latin letters.',look:w=>Pronounce.mongolian(w)},
  gn:{name:'Guaraní',from:'from Guaraní spelling. Without an accent, stress is on the last vowel.',look:w=>Pronounce.guarani(w)},
  eu:{name:'Basque',from:'from Basque spelling. Stress is on the second-to-last syllable unless you write an accent.',look:w=>Pronounce.basque(w)},
  ngu:{name:'Nahuatl',from:'from Nahuatl spelling, as said in Oapan. An h that ends a syllable leaves a high tone. Write long vowels with a line, as in ō.',look:w=>Pronounce.nahuatl(w)},
  ta:{name:'Tamil',from:'from Tamil letters or Latin ones, as said in conversation. Write T D N L zh for sounds with the tongue tip curled back, and double long vowels.',look:w=>Pronounce.tamil(w)},
  ht:{name:'Haitian Creole',from:'from its official spelling. “An,” “en,” and “on” are vowels through the nose, and “ou” is [u].',look:w=>Pronounce.haitian(w)},
  tpi:{name:'Tok Pisin',from:'from its usual spelling. Stress is on the first syllable unless an accent shows another, as in “natíng.”',look:w=>Pronounce.tokPisin(w)},
  ga:{name:'Irish',from:'from Irish spelling, by the rules for Connacht.',look:w=>Pronounce.irish(w)},
  eve:{name:'Even',from:'from Even spelling in Cyrillic, with lengths from a list.',look:w=>Pronounce.even(w)},
  yuw:{name:'Nungon',from:'from Nungon spelling, as in the village of Towet. An accent shows stress where you want to choose it.',look:w=>Pronounce.nungon(w)},
  nv:{name:'Navajo',from:'from Navajo (Diné Bizaad) spelling.',look:w=>Pronounce.navajo(w)},
  ka:{name:'Georgian',from:'from Georgian spelling.',look:w=>Pronounce.georgian(w)},
  qu:{name:'Quechua',from:'from Quechua spelling, based on Bolivian and Cuzco Quechua.',look:w=>Pronounce.quechua(w)},
  kl:{name:'Greenlandic',from:'from Greenlandic spelling, in a West Greenlandic accent.',look:w=>Pronounce.greenlandic(w)},
  haw:{name:'Hawaiian',from:'from Hawaiian spelling.',look:w=>Pronounce.hawaiian(w)},
  mi:{name:'Māori',from:'from Māori spelling.',look:w=>Pronounce.maori(w)},
  yo:{name:'Yoruba',from:'from Yoruba spelling.',look:w=>Pronounce.yoruba(w)},
  sw:{name:'Swahili',from:'from Swahili spelling.',look:w=>Pronounce.swahili(w)},
  xh:{name:'Xhosa',from:'from Xhosa spelling, which leaves out the tones.',look:w=>Pronounce.xhosa(w)},
  kk:{name:'Kazakh',from:'from Kazakh spelling, in Cyrillic or Latin letters.',look:w=>Pronounce.kazakh(w)},
  tl:{name:'Tagalog',from:'from Tagalog spelling, with its stress and last glottal stop from Wiktionary.',
    file:'../text/tagalog.js?v=auto',optional:true,words:()=>typeof TagalogWords==='undefined'?null:TagalogWords,look:(w,d)=>Pronounce.tagalog(w,d)},
  hts:{name:'Hadza',from:'from our spelling of Hadza, where c q x are clicks and accents show high and low tones.',look:w=>Pronounce.hadza(w)},
  pjt:{name:'Pitjantjatjara',from:'from Pitjantjatjara spelling, where a line under a letter shows a curled tongue.',look:w=>Pronounce.pitjantjatjara(w)},
  quc:{name:'K’iche’',from:'from K’iche’ spelling as in Chichicastenango, where two dots mark a lax vowel.',look:w=>Pronounce.kiche(w)},
  shi:{name:'Tashlhiyt Berber',from:'from Tashlhiyt spelling, in Latin letters or Tifinagh.',look:w=>Pronounce.tashlhiyt(w)},
  th:{name:'Thai',from:'from Wiktionary, in Standard Thai.',
    file:'../text/thai.js?v=auto',words:()=>typeof ThaiWords==='undefined'?null:ThaiWords,look:(w,d)=>Pronounce.thai(w,d)},
  vi:{name:'Vietnamese',from:'from Vietnamese spelling, in a Hanoi accent.',look:w=>Pronounce.vietnamese(w)},
  ko:{name:'Korean',from:'from Korean spelling, in a Seoul accent.',look:w=>Pronounce.korean(w)}
};
const typedWords={}; // The last word typed in each language.
const waits={};
function loadDictionary(lang){
  const {file,words,name}=languages[lang];
  if(!file||words())return Promise.resolve();
  return waits[lang]??=new Promise((done,fail)=>{
    const s=document.createElement('script');s.src=file;
    s.onload=done;s.onerror=()=>{delete waits[lang];s.remove();fail(Error('The '+name+' dictionary did not load'))};
    document.head.append(s);
  });
}
let turn=0; // Counts what was asked for, so that a slow answer cannot replace a newer one.
async function speak(ipa,name,from,play){
  const mine=++turn;
  const lang=get('language').value,list=Pronounce.read(ipa,lang),text=Pronounce.write(list);
  const {graph,nodes,rules}=WordPlan.graph(list,name,lang);
  const wait=TractJobs.ready(graph);
  if(wait){
    const late=setTimeout(()=>{if(mine===turn)get('status').textContent='Working…'},300);
    try{await wait}finally{clearTimeout(late)}
    if(mine!==turn)return;
  }
  const was=spoken;spoken={graph,nodes,rules,lang,note:'['+text+'] '+from};
  try{start(name,graph,0)}catch(e){spoken=was;throw e}
  get('ipa').value=text;mark();
  if(play)get('hear').click();
}
const plain=s=>s.replace(/\*/g,'');
async function say(play=true,want){
  const lang=get('language').value,w=get('spelling').value.trim(),language=languages[lang],mine=++turn;
  if(play)sound.wake(); // Phones allow sound only from the tap itself, not after a wait.
  const status=s=>{get('status').textContent=s};
  try{
    if(!w)throw RangeError('Type a word first');
    if(/\s/.test(w)&&lang!=='zh'&&lang!=='vi')throw RangeError('One word at a time for now'); // Pinyin and Zhuyin are often written with spaces, and Vietnamese always is.
    if(language.file&&!language.words()&&(!language.needs||language.needs(w))){
      status('Loading the '+language.name+' dictionary…');await loadDictionary(lang).catch(e=>{if(!language.optional)throw e});status('');
      if(mine!==turn||get('language').value!==lang||get('spelling').value.trim()!==w)return; // The choice changed while it loaded.
    }
    const all=language.look(w,language.words?.()).map(x=>typeof x==='string'?{ipa:x}:x),found=all.map(x=>x.ipa);
    if(!found.length)throw RangeError('“'+w+'” is not in the '+language.name+' dictionary. Type its IPA instead');
    const tries=Demos[lang].filter(d=>d[0]===w),pick=[want,tries[0]?.[3]].find(x=>found.includes(x))??found[0];
    // What a demo says holds for one reading: the one it names, or the first.
    const about=ipa=>{const demo=tries.find(d=>(d[3]??found[0])===ipa);return language.from+(demo?' '+plain(demo[2]):lang==='et'&&found.length>1?' The spelling does not show whether it is long or overlong. Choose one next to the IPA.':lang==='el'&&/\./.test(found[0])&&!found[0].includes('ˈ')?' It has no accent mark, so no syllable is stressed.':lang==='ja'&&found.length>1?all.some(x=>x.label)?' This word has several readings. Choose below, where ꜜ marks a fall in pitch.':all[0].known?' The falls in pitch that the dictionary lists come first. Choose below, where ꜜ marks the fall.':/\p{Script=Han}/u.test(w)?' The dictionary lists more than one pitch. Choose below, where ꜜ marks the fall.':' Kana do not show where the pitch falls. Choose below, where ꜜ marks the fall.':found.length>1&&lang==='moh'?' Some speakers say the glottal stop at the end, and some no longer do. Choose below.':found.length>1&&lang==='ko'?' In some words a consonant after n, m, ng, or l turns tense, and the spelling does not show it. Choose below.':found.length>1&&lang==='tr'?' With a capital letter it is read as the name of a place, where the stress often comes earlier. Choose below.':found.length>1&&lang==='ru'?all[0].guess?' It is not in the list, so its stress is a guess. Choose below, or put \' after the stressed vowel.':' This spelling has more than one reading. Choose below.':found.length>1&&lang==='pt'?' Two words can share this spelling, one with an open e or o and one with a closed one. Choose below.':(lang==='zh'||lang==='th')&&all[0].joined?' The dictionary does not list it as one word, so it is put together from shorter ones.':found.length>1&&(lang==='th'||lang==='zh'&&/\p{Script=Han}/u.test(w))?' The dictionary lists more than one reading. Choose below.':found.length>1&&lang==='zh'?' Three low tones in a row change in a way that depends on how the words group. Choose below.':'')};
    get('variants').replaceChildren(...(found.length>1?found:[]).map((ipa,i)=>{
      const b=document.createElement('button'),{label}=all[i];b.type='button';b.textContent=(label?label+' ':'')+ipa;b.dataset.ipa=ipa;
      b.onclick=async()=>{sound.wake();try{await speak(ipa,w,about(ipa),true)}catch(e){status(e.message+'.')}};return b;
    }));
    await speak(pick,w,about(pick),play);
  }catch(e){status(e.message+'.')}
}
// The words to try in the chosen language, as buttons under the word.
function showDemos(){
  const lang=get('language').value,box=get('demos');if(box.dataset.lang===lang)return;box.dataset.lang=lang;
  box.replaceChildren(...Demos[lang].map(([word,label,shows,ipa])=>{
    const b=document.createElement('button'),w=document.createElement('span'),l=document.createElement('small');b.type='button';b.title=plain(shows);
    w.textContent=word;w.lang=lang;l.textContent=label;b.append(w,' ',l);b.dataset.word=word;if(ipa)b.dataset.ipa=ipa;
    b.onclick=()=>{get('spelling').value=typedWords[lang]=word;say(true,ipa)};return b;
  }));
}
const mark=()=>{
  for(const b of get('demos').children)b.setAttribute('aria-pressed',!!spoken&&word?.name===b.dataset.word&&(b.dataset.ipa??get('ipa').value)===get('ipa').value);
  for(const b of get('variants').children)b.setAttribute('aria-pressed',b.dataset.ipa===get('ipa').value)};
async function sayIpa(){
  sound.wake();
  try{const ipa=get('ipa').value.trim();get('variants').replaceChildren();await speak(ipa,get('spelling').value.trim()||ipa,'typed as IPA.',true)}
  catch(e){get('status').textContent=e.message+'.'}
}
get('typed').onsubmit=e=>{e.preventDefault();say()};
get('sayIpa').onclick=sayIpa;
get('ipa').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();sayIpa()}};
get('spelling').oninput=()=>{typedWords[get('language').value]=get('spelling').value};
// Choosing a language brings up its demo word, or the last word typed in it, without playing it.
get('language').onchange=()=>{
  const lang=get('language').value;
  get('spelling').value=typedWords[lang]?.trim()||Demos[lang][0][0];get('spelling').lang=lang;
  get('ipa').value='';get('variants').replaceChildren();showDemos();say(false);
};
get('spelling').lang=get('language').value;get('spelling').value=Demos[get('language').value][0][0];showDemos();
function showRules(){
  showSources();mark();
  const box=get('rulesPanel');box.hidden=!spoken;if(!spoken)return;
  const {nodes,rules}=spoken,find=id=>nodes.find(n=>n.id===id),name=n=>n.role==='creak'?'Creak':n.role==='breathy'?n.sound==='ʰ'?'Breath before the stop':'Breathy voice':n.role==='tone'?/[HML]/.test(n.sound)?'Pitch '+({H:'up',L:'down',M:'in the middle',HL:'falls',LH:'rises'})[n.sound]:n.sound==='0'?'Weak tone':'Tone '+[...n.sound].map(l=>'˩˨˧˦˥'[l-1]).join(''):(n.role==='nose'?'Nose for ':'')+'/'+n.sound+'/',cells=a=>'<tr>'+a.map(x=>'<td>'+x+'</td>').join('')+'</tr>';
  const cycle=d=>Math.round(d/.72)+' ms';
  get('rules').tBodies[0].innerHTML=rules.map(r=>cells([name(find(r.to)),name(find(r.from)),cycle(r.lag_deg),cycle(r.settled_deg),r.rule])).join('');
}
// What the model of this language rests on. *Italics* and [text](address) are the only marks in the text.
function showSources(){
  const box=get('sourcePanel'),lang=spoken?.lang,x=LanguageSources[lang];box.hidden=!x;if(!x||box.dataset.lang===lang)return;
  box.dataset.lang=lang;get('onGlobe').href='../languages/index.html#'+lang;get('onChart').href='../charts/index.html#'+lang;get('sourceName').textContent='About the '+languages[lang].name+' model';
  const rich=(tag,text)=>{
    const out=document.createElement(tag);
    for(const part of text.split(/(\[[^\]]+\]\([^)\s]+\)|\*[^*]+\*)/)){
      const link=/^\[([^\]]+)\]\((\S+)\)$/.exec(part),soft=/^\*(.+)\*$/.exec(part);
      if(link){const a=document.createElement('a');a.href=link[2];a.textContent=link[1];out.append(a)}
      else if(soft){const i=document.createElement('i');i.textContent=soft[1];out.append(i)}
      else out.append(part);
    }
    return out;
  };
  get('sources').replaceChildren(rich('p',x.voice),document.createElement('dl'));
  for(const [name,text] of [...x.rows,['Our own choices',x.ours]])get('sources').lastChild.append(rich('dt',name),rich('dd',text));
  get('sources').append(rich('p',(Feedback.judged(FeedbackLog,lang,['gl04','feedback'])?Feedback.judged(FeedbackLog,lang,['gl04','feedback'])+'. [Read them](../feedback/index.html#log)':'No language user or expert has judged these words')+'. [All numbers and sources](https://github.com/cormacleague/DANCE/blob/main/docs/text.md)'));
}
const original=()=>build(word.from); // The unedited run, for listening.
// From the editor. A preview has fewer frames and leaves the movement viewer alone.
function apply(score,preview){
  const run=build(score,preview?5:1);
  sound.stop(true);word={...word,...run,run};
  if(!preview)editor.redraw();
  if(preview){scale();show(time)}else refresh();
}
function scale(){
  get('time').max=word.last;get('station').max=word.sections;
  index=Math.min(index,word.sections-1);time=Math.min(time,word.last);tracks();
}
function show(t){
  time=Math.max(0,Math.min(word.last,t));
  tract=word.frame(time);p=word.posture(time);
  if(word.every===1)Motion.follow(time);
  get('time').value=time;get('now').textContent=time;
  const q=word.q(time);
  get('parts').innerHTML=word.score.articulators.map((a,i)=>!partNames[a.id]?'':
    '<dt>'+partNames[a.id]+'</dt><dd>'+(q[i]+0).toFixed(1).replace('-0.0','0.0').replace('-','−')+(a.id==='F0'?' semitones':a.id==='CRK'?'':' mm')+'</dd>').join('');
  get('length').textContent=time+' ms · '+word.sections+' sections';
  get('formants').textContent=tract.rows.some(r=>r.raw<.5)?'Not shown while the airway is closed':hertz(tract.areas)+' Hz';
  // The same scale as tx, but in CSS, so the line stays inside the page while it resizes.
  for(const n of document.querySelectorAll('.needle'))n.style.left='calc(84px + (100% - 94px)*'+time/word.last+')';
  draw();
}
const tx=t=>84+t*(get('ticks').clientWidth-94)/word.last;
function tracks(){
  const {ticks,last}=word, w=get('ticks').clientWidth;
  const top=6, peak=Math.max(...ticks.flatMap(k=>k.gaps)), gapY=v=>top+96-90*v/Math.max(20,peak);
  const base=top+214, hzY=v=>base-90*v/2500;
  const step=[100,200,500,1000].find(s=>(w-94)*s/last>=(w<450?60:44))??1000;
  // Time marks to a given depth. The score has its own, so it can be read with the plot closed.
  const marks=y=>{
    let s=label(0,y+16,'ms');
    for(let t=0;t<=last;t+=step)s+='<path d="M'+tx(t)+' 0V'+y+'" stroke="var(--grid,#dde6e2)"/>'+label(Math.min(tx(t)-8,w-28),y+16,t);
    return s;
  };
  get('ticks').innerHTML=marks(4);
  if(word.air){
    // Where the folds can vibrate. The rest is silent or noisy.
    const {can}=word.air,runs=[];
    can.forEach((on,t)=>{if(on)runs.at(-1)?.[1]===t?runs.at(-1)[1]++:runs.push([t,t+1])});
    const row=get('voicing').lastChild;
    row.innerHTML=runs.map(([a,b])=>'<i style="left:'+100*a/(last+1)+'%;width:'+100*(b-a)/(last+1)+'%"></i>').join('');
    // The pitch that results, as a line. Sounds without voice leave gaps, and so does creak, which has no steady pitch.
    const {tune}=word,lane=get('melody'),{creak}=word.air.flow,steady=can.map((on,t)=>on&&!(creak?.[t]>.5));lane.hidden=!tune;
    if(tune){
      const top=Math.max(4,...tune),low=Math.min(-4,...tune),y=v=>(3+30*(top-v)/(top-low)).toFixed(1);let d='',pen=false;
      steady.forEach((on,t)=>{if(t%5&&t!==last)return;if(on)d+=(pen?'L':'M')+(1000*t/last).toFixed(1)+' '+y(tune[t]);pen=on});
      const said=Array.from(tune).filter((_,t)=>steady[t]),say=v=>(v<0?'−':'+')+Math.abs(v).toFixed(1);
      lane.lastChild.innerHTML='<svg viewBox="0 0 1000 36" preserveAspectRatio="none" aria-hidden="true"><path class="zero" d="M0 '+y(0)+'H1000"/><path d="'+d+'"/></svg>';
      lane.lastChild.setAttribute('aria-label',said.length?'Pitch from '+say(Math.min(...said))+' to '+say(Math.max(...said))+' semitones':'No voicing');
    }
    row.setAttribute('aria-label','Voicing possible: '+(runs.map(([a,b])=>a+' to '+(b-1)+' ms').join(', ')||'never'));
  }
  if(!get('plotPanel').open)return;
  let html=marks(base);
  html+=label(0,top+10,'Gap (mm)')+label(0,base-88,'F1, F2 (Hz)');
  for(const v of [0,10,20])html+=label(62,gapY(v)+4,v)+'<path d="M84 '+gapY(v)+'H'+(w-10)+'" stroke="var(--grid,#d7e2de)"/>';
  for(const v of [0,1000,2000])html+=label(54,hzY(v)+4,v)+'<path d="M84 '+hzY(v)+'H'+(w-10)+'" stroke="var(--grid,#d7e2de)"/>';
  const styles=[['var(--blue,#4c5f9e)','2 4'],['var(--gold,#a86400)','none'],['var(--rose,#953b61)','7 4'],['var(--accent,#006c68)','none']]; // Pharynx, body, tip, lips
  styles.forEach(([color,dash],i)=>{html+='<polyline fill="none" stroke="'+color+'" stroke-width="2.5" stroke-dasharray="'+dash+
    '" points="'+ticks.map(k=>tx(k.t).toFixed(1)+','+gapY(k.gaps[i]).toFixed(1)).join(' ')+'"/>'});
  for(const i of [0,1]){
    let d='',pen=false;
    for(const k of ticks){if(k.f)d+=(pen?'L':'M')+tx(k.t).toFixed(1)+' '+hzY(k.f[i]).toFixed(1);pen=!!k.f}
    html+='<path d="'+d+'" fill="none" stroke="var(--mute,#345658)" stroke-width="2"/>';
  }
  get('tracks').setAttribute('height',base+22);
  get('tracks').innerHTML=html;
}
get('time').oninput=()=>{sound.stop();show(+get('time').value)};
get('tracks').onpointerdown=e=>{
  sound.stop();
  const box=get('tracks').getBoundingClientRect();
  show(Math.round((e.clientX-box.left-84)*word.last/(box.width-94)));
};
const xy=(x,y)=>[118+2.86*x,303+2.86*y];
const outer=r=>xy(r.x,r.y), inner=r=>xy(r.lx,r.ly);
const label=(x,y,s)=>'<text x="'+x+'" y="'+y+'">'+s+'</text>';
function profile(){
  const rows=tract.rows,r=rows[index],lo=rows.map(inner),hi=rows.map(outer);
  const at=s=>rows.findIndex(r=>r.wall>=s), front=at(151), lip=at(157);
  const mid=lo[front],last=lo[lo.length-1],top=hi[hi.length-1];
  const hinge=xy(Geometry.hinge.x,Geometry.hinge.y);
  // The ramus lies beside the airway, so it is drawn faintly behind it.
  const turn=(x,y)=>{const q=Geometry.rotate(x,y,p.jaw);return xy(q.x,q.y)};
  const angle=turn(-8,-42),chin=turn(88,-52);
  const line=(a,b,color,width)=>'<path d="M'+a+' L'+b+'" fill="none" stroke="'+color+'" stroke-width="'+width+'"/>';
  const path=(a,attrs)=>'<path d="M'+a.join(' L')+'" '+attrs+'/>';
  const start=inner(r),end=outer(r);
  const ref=(word?word.rest:shape({...neutral,extension:p.extension})).rows.map(inner);
  get('art').innerHTML=
    '<path d="M118 66 Q190 12 283 22 L'+top[0]+' 22 L'+top+' L'+hi.slice(0,-1).reverse().join(' L')+' L76 300 L76 134 Q77 99 118 66" fill="var(--bone,#e2e7df)"/>'+
    '<path d="M'+hinge+' L'+angle+' L'+chin+'" fill="none" stroke="var(--jaw,#9a8665)" stroke-width="6" stroke-linejoin="round" opacity=".3"/>'+
    '<path d="M'+lo.slice(0,front+1).join(' L')+' Q'+(mid[0]-10)+' '+(mid[1]+45)+' 274 '+(178+4*p.jaw)+' Q184 208 '+(lo[0][0]+36)+' 301 Z" fill="var(--tissue,#edd0cb)" opacity=".85"/>'+
    path([...hi,...lo.slice().reverse()],'fill="var(--air,#b3ddd8)"')+
    path(hi,'stroke="var(--ink,#365f60)" fill="none" stroke-width="3"')+
    path(lo,'stroke="var(--rose,#973f56)" fill="none" stroke-width="3"')+
    path(ref,'stroke="var(--mute,#755d5d)" stroke-width="1.5" stroke-dasharray="4 4" fill="none"')+
    rows.filter(v=>v.i%2===0).map(v=>line(outer(v),inner(v),'#559f9c',.8)).join('')+
    line(hi[lip],top,'var(--rose,#a54253)',6)+path(lo.slice(lip),'fill="none" stroke="var(--rose,#a54253)" stroke-width="6" stroke-linejoin="round"')+
    line([angle[0]+.45*(chin[0]-angle[0]),angle[1]+.45*(chin[1]-angle[1])],chin,'var(--jaw,#9a8665)',6)+'<circle cx="'+hinge[0]+'" cy="'+hinge[1]+'" r="7" fill="var(--surface,#fff)" stroke="var(--jaw,#9a8665)" stroke-width="3"/>'+
    line(start,end,'var(--gold,#ba6702)',4)+[start,end].map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="4" fill="var(--gold,#ba6702)"/>').join('')+
    label(250,36,'Palate')+label(205,140,'Tongue')+label(chin[0]-18,chin[1]+27,'Jaw')+label(4,38,'Jaw')+label(4,53,'joint')+
    label(100,322,'Glottis')+label(top[0]+15,top[1]+4,'Upper lip')+label(last[0]+15,Math.max(last[1]+4,top[1]+20),'Lower lip')+label(14,219,'Pharynx')+
    line([336,286],[362,286],'var(--air,#b3ddd8)',9)+label(369,291,'Airway')+
    line([336,309],[362,309],'var(--gold,#ba6702)',3)+label(369,314,'Section '+(index+1));
}
// Exported files keep the short region names.
const named=r=>({Body:'Tongue body',Tip:'Tongue tip'}[r]??r);
function areaPlot(){
  if(!get('areaPanel').open)return;
  const svg=get('area'),w=svg.clientWidth,h=svg.clientHeight;
  const rows=tract.rows,dx=(w-45)/rows.length;
  const max=Math.max(400,Math.ceil((word?word.peak:Math.max(...rows.map(r=>r.area)))/100)*100);
  const y=v=>h-22-(h-36)*v/max;
  let html='';
  for(const v of [0,max/2,max])html+=label(0,y(v)+4,v)+'<path d="M32 '+y(v)+'H'+(w-10)+'" stroke="var(--grid,#d7e2de)"/>';
  for(const r of rows){
    html+='<rect x="'+(32+dx*r.i)+'" y="'+y(r.area)+'" width="'+(dx-.7)+'" height="'+(y(0)-y(r.area))+'" fill="'+(r.i===index?'var(--gold,#ba6702)':'var(--accent)')+'"/>';
  }
  html+='<path d="M'+(32+(index+.5)*dx)+' 5V'+y(0)+'" stroke="var(--gold,#ba6702)" stroke-width="2"/>';
  for(const s of [0,50,100,150])html+=label(26+(w-45)*s/tract.length,h-5,s);
  svg.innerHTML=html+label(w-24,h-5,'mm');
}
// Circles that move one part of the tract. Each sits on the inner wall.
const handleNames={root:'Tongue root',body:'Tongue body',tip:'Tongue tip',lips:'Lips',jaw:'Jaw'};
get('handles').innerHTML=Object.entries(handleNames).map(([k,n])=>'<circle data-part="'+k+'" r="8"><title>'+n+'</title></circle>').join('');
const tasksOf={lips:['LC'],tip:['TTE'],body:['TBH','TBF'],root:[],jaw:[]};
function handleAt(part){
  if(part==='lips')return inner(tract.rows.at(-1));
  if(part==='jaw'){const q=Geometry.rotate(88,-52,p.jaw);return xy(q.x,q.y)}
  return inner(Geometry.line(p,{root:42,body:p.place,tip:p.blade}[part]));
}
function placeHandles(){
  for(const c of get('handles').children){
    const part=c.dataset.part,[x,y]=handleAt(part);
    c.setAttribute('cx',x);c.setAttribute('cy',y);
    c.style.display=!word||editor.holder(tasksOf[part],time)?'':'none';
  }
  get('dragRow').hidden=[...get('handles').children].every(c=>c.style.display==='none');
}
const steps=Object.fromEntries(controls.map(([k,,lo,hi])=>[k,v=>Math.max(lo,Math.min(hi,Math.round(v)))]));
// The posture `q` changed so that this part of the tongue, lips or jaw passes through a point, as far as the sliders allow.
function pulled(q,part,x,y){
  const next={...q},{hinge}=Geometry;
  if(part==='jaw'){
    next.jaw=steps.jaw((Math.atan2(y-hinge.y,x-hinge.x)-Math.atan2(-52-hinge.y,88-hinge.x))*180/Math.PI);
    return next;
  }
  if(part==='root'){const r=Geometry.line(q,42);next.root=steps.root(q.root+(x-r.x)-r.raw);return next}
  if(part==='lips'){
    const end=Geometry.line(q,(44+q.extension)*Geometry.dx);
    next.extension=steps.extension(q.extension+(x-end.x)/Geometry.dx);
    next.lip=steps.lip(q.lip+end.raw-(y-end.y));
    return next;
  }
  const [center,amount]=part==='body'?['place','body']:['blade','tip'],[,,lo,hi]=controls.find(([k])=>k===center);
  let best=Infinity,at=q[center];
  for(let s=lo;s<=hi;s++){
    // Distance from the point to the line across the airway at s.
    const r=Geometry.line({...neutral},s),l=Math.hypot(r.lx-r.x,r.ly-r.y),d=Math.abs((x-r.x)*(r.ly-r.y)-(y-r.y)*(r.lx-r.x))/l;
    if(d<best-1e-9){best=d;at=s}
  }
  next[center]=at;
  const r=Geometry.line({...neutral},at),l=Math.hypot(r.lx-r.x,r.ly-r.y),want=((x-r.x)*(r.lx-r.x)+(y-r.y)*(r.ly-r.y))/l;
  next[amount]=steps[amount](q[amount]+Geometry.line(next,at).raw-want);
  return next;
}
function grab(part,e,at){
  const [hx,hy]=handleAt(part),svg=get('tract'),mm=([x,y])=>[(x-118)/2.86,(y-303)/2.86];
  const point=ev=>{const q=new DOMPoint(ev.clientX,ev.clientY).matrixTransform(svg.getScreenCTM().inverse());return [q.x,q.y]};
  const dx=hx-at[0],dy=hy-at[1],from=mm([hx,hy]),how=word&&editor.holder(tasksOf[part],time),t=time;
  const zAt=(score,task,t)=>TractLink.run(score,{every:50}).rows[t].tasks[score.tasks.findIndex(x=>x.id===task)].z;
  let hold=null,axis='',moved=false;
  sound.stop();svg.setPointerCapture(e.pointerId);svg.classList.add('dragging');
  svg.onpointermove=ev=>{
    const [px,py]=point(ev),[x,y]=mm([px+dx,py+dy]);
    if(!moved&&Math.hypot(px-at[0],py-at[1])<3)return;
    moved=true;
    try{
      if(!word){
        const next=pulled(p,part,x,y);
        if(controls.some(([k])=>next[k]!==p[k])){p=next;update()}
      }else if(how==='pose'){
        hold??=editor.grabPose(t);
        hold.move(pulled(hold.posture,part,x,y));
      }else{
        const right=x-from[0],up=from[1]-y;
        axis||=part!=='body'||Math.abs(up)>=Math.abs(right)?tasksOf[part][0]:'TBF';
        hold??=editor.grabTrack(axis,t,zAt);
        hold.move(axis==='TBF'?right:up);
      }
    }catch(err){get('status').textContent=err.message+'.'}
  };
  svg.onpointerup=svg.onpointercancel=ev=>{
    svg.onpointermove=svg.onpointerup=svg.onpointercancel=null;svg.classList.remove('dragging');
    hold?.end(ev.type==='pointercancel');
    if(moved&&ev.type==='pointerup'&&get('auto').checked)get('hear').click();
  };
}
function draw(){
  const r=tract.rows[index];
  get('station').value=index+1;
  get('inspect').textContent=named(r.region)+' · '+r.s.toFixed(1)+' mm from glottis · Gap '+r.gap.toFixed(2)+' mm · Area '+r.area.toFixed(2)+' mm²'+(r.raw<=0?' · Contact':'');
  get('sites').innerHTML=tract.minima.map(a=>'<button class="'+(a.i===index?'active':'')+
    '" data-index="'+a.i+'">'+named(a.region)+'<b>'+a.gap.toFixed(2)+' mm</b><span>at '+a.s.toFixed(1)+' mm</span></button>').join('');
  profile();placeHandles();areaPlot();
}
get('sites').onclick=e=>{const b=e.target.closest('button');if(b){index=+b.dataset.index;draw()}};
get('station').oninput=e=>{index=+e.target.value-1;draw()};
get('area').onpointerdown=e=>{
  const box=get('area').getBoundingClientRect();
  index=Math.max(0,Math.min(tract.rows.length-1,Math.floor((e.clientX-box.left-32)*tract.rows.length/(box.width-45))));
  draw();
};
get('tract').onpointerdown=e=>{
  const pt=new DOMPoint(e.clientX,e.clientY).matrixTransform(get('tract').getScreenCTM().inverse());
  let best=22,part='';
  for(const c of get('handles').children){
    const d=Math.hypot(pt.x-c.getAttribute('cx'),pt.y-c.getAttribute('cy'));
    if(c.style.display!=='none'&&d<best){best=d;part=c.dataset.part}
  }
  if(part&&e.isPrimary&&e.button===0){e.preventDefault();grab(part,e,[pt.x,pt.y]);return}
  best=Infinity;
  for(const r of tract.rows){
    const [x,y]=outer(r),[u,v]=inner(r);
    const d=Math.hypot(pt.x-(x+u)/2,pt.y-(y+v)/2);
    if(d<best){best=d;index=r.i}
  }
  draw();
};
window.onresize=()=>{if(word){editor.redraw();tracks();show(time)}else areaPlot()};
get('useScore').onclick=()=>{
  const score=ScoreEditor.blank(TractLink.toScore(TractWords.pie));
  start('New score',{...score,title:'New score',duration_ms:800,gestures:TractLink.pose(1,p,100,600)},350);
};
get('reset').onclick=()=>{hold();p={...initialPosture};sound.restore();update()};
function save(ext,data){
  const a=document.createElement('a');
  a.download='DANCE-GL04.'+ext;
  a.href=URL.createObjectURL(new Blob([data],{type:ext==='csv'?'text/csv':'application/json'}));
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),5000);
}
function moving(){
  const ids=word.score.articulators.map(a=>a.id), names=['pharynx','tongue_body','tongue_tip','lips'];
  return [['time_ms',...ids.map(i=>i+(/^S[01]_side$/.test(i)?'_open':/^S2_/.test(i)?'_reach':/^S[01]_/.test(i)?'_slit':i==='F0'?'_semitones':i==='CRK'?'_creak':'_mm')),'jaw_deg','mouth_pressure_cmH2O','voicing_possible',...names.flatMap(n=>[n+'_gap_mm',n+'_at_mm']),'f1_hz','f2_hz'],
    ...Array.from({length:word.last+1},(_,t)=>[t,word.frame(t)]).map(([t,f])=>[t,...word.q(t),word.posture(t).jaw,word.air.mouth[t].toFixed(4),+word.air.can[t],...f.minima.flatMap(m=>[m.raw,m.s]),
      ...(f.rows.some(r=>r.raw<.5)?['','']:resonances(f.areas,2))])].map(r=>r.join(',')).join('\n');
}
get('csv').onclick=()=>save('csv',word?moving():['section,region,distance_mm,wall_mm,outer_x_mm,outer_y_mm,inner_x_mm,inner_y_mm,signed_gap_mm,gap_mm,area_mm2,audio_area_mm2',
  ...tract.rows.map(r=>[r.i+1,r.region,r.s,r.wall,r.x,r.y,r.lx,r.ly,r.raw,r.gap,r.area,tract.areas[r.i]].join(','))].join('\n'));
get('save').onclick=()=>save('json',JSON.stringify(word?{model:MODEL,link:TractLink.MODEL,name:word.name,source:word.source,...(editor.edited()&&{original:word.from}),time_ms:time,section:index+1,audio:sound.settings()}:{model:MODEL,parameters:p,section:index+1,audio:sound.settings()},null,2));
get('open').onclick=()=>get('file').click();
get('file').onchange=async()=>{
  const file=get('file').files[0];
  if(!file)return;
  try{
    if(file.size>200000)throw Error();
    const data=JSON.parse(await file.text());
    if(data.link!==undefined||data.schema||/^GL-0[23]/.test(data.model))return openWord(data,file.name);
    const {model,parameters:q,section,audio}=data;
    const old=model==='GL-04/1';
    if(q.front===undefined)q.front=0; // Saved before the control existed.
    if(old)q.root=0;
    if(!old&&model!==MODEL||!Number.isInteger(section)||section<1)throw Error();
    const size=shape(q).rows.length;
    if(section>(old?44+q.extension:size))throw Error();
    p=Object.fromEntries(controls.map(([k])=>[k,q[k]]));
    index=Math.min(section,size)-1;hold();sound.restore(audio);update(old);
    if(old)get('status').textContent='Opened a GL-04/1 posture in the corrected geometry. Its gaps, areas and sound now differ.';
  }catch{get('status').textContent='Invalid vocal tract file. Nothing changed.'}
  finally{get('file').value=''}
};
// A saved word, or a coupling graph, score, GL-02 or GL-03 run.
function openWord(data,file){
  try{
    const saved=data.link!==undefined;
    if(saved&&(![TractLink.MODEL,...TractLink.OLD].includes(data.link)||data.model!==MODEL))throw RangeError('Unsupported model');
    const {section}=data;
    if(saved&&(!Number.isInteger(section)||section<1||section>60))throw RangeError('Invalid section');
    const title=saved&&typeof data.name==='string'&&data.name.trim();
    start(title||file.replace(/\.json$/i,''),saved?data.source:data,saved?data.time_ms:undefined,saved&&data.original?data.original:undefined);
    if(saved){index=Math.min(section,word.sections)-1;sound.restore(data.audio);draw()}
  }catch(err){get('status').textContent='Cannot run this file. '+err.message+'.'}
}
// Panels open as needed, and this browser remembers which.
{
  const key='dance-gl04-panels',panels=[...document.querySelectorAll('.panel')].map(e=>[e.id,e]).concat([['motion',Motion.panel]]);
  let kept={};
  try{kept=JSON.parse(localStorage.getItem(key))??{}}catch{}
  for(const [id,e] of panels){
    if(typeof kept[id]==='boolean')e.open=kept[id];
    e.addEventListener('toggle',()=>{
      if(e.open&&id==='plotPanel'&&word)tracks();
      if(e.open&&id==='areaPanel')areaPlot();
      try{localStorage.setItem(key,JSON.stringify(Object.fromEntries(panels.map(([k,p])=>[k,p.open]))))}catch{}
    });
  }
}
update();
const query=new URLSearchParams(location.search),asked=query.get('word');
// A link can name a language and a word in it. A language alone brings up its demo word.
if(query.get('say')||Object.hasOwn(languages,query.get('lang')??'')){const lang=query.get('lang');if(Object.hasOwn(languages,lang??''))get('language').value=lang;get('spelling').lang=get('language').value;showDemos();get('spelling').value=(query.get('say')||Demos[get('language').value][0][0]).slice(0,40);
  // A link from a report names the pronunciation too.
  const ipa=query.get('ipa')?.slice(0,80);say(false,ipa).then(()=>{if(ipa&&get('ipa').value!==ipa)return speak(ipa,get('spelling').value,'as in the link.',false)}).catch(e=>{get('status').textContent=e.message+'.'})}
// What a language user can judge: a word as the model made it, not an edited score.
get('feedback').append(Feedback.button(()=>{
  if(!spoken||!word)throw RangeError('Choose a language and a word first');
  if(editor.edited())throw RangeError('The score was edited. Restore the original to judge the model');
  const ipa=get('ipa').value,lang=spoken.lang;
  return {lang,name:languages[lang].name,page:'gl04',sound:sound.settings(),item:{word:word.name,ipa,blind:false,replay:'gl04/index.html?'+new URLSearchParams({lang,say:word.name,ipa})}};
}));
if(Object.hasOwn(TractWords,asked??''))start(asked,TractWords[asked]);
const vowel=Vowels.find(new URLSearchParams(location.search).get('vowel'));
if(vowel&&!word){p={...vowel.posture};update();get('status').textContent='Posture for /'+vowel.symbol+'/ from the vowel chart.'}
TractJobs.begin();

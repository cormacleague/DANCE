'use strict';
const get=id=>document.getElementById(id), esc=s=>s.replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';'), signed=v=>(v<-.05?'−':v>.05?'+':'')+Math.abs(v).toFixed(1);
const MARKS=['·','|','‖'], NAME={ko:'Korean',fr:'French',en:'English',es:'Spanish',el:'Greek',de:'German',ja:'Japanese',zh:'Chinese'};
const tuneOf=s=>Phrases.tuneOf(s.lang,s.prosody),smallOf=s=>Phrases.PROSODY[tuneOf(s)].small,kindOf=(s,n)=>['no boundary',smallOf(s),'intonational phrase'][n];
// What each prosodic model does, in short. Sources are in the table further down.
const ABOUT={
  en:'Stressed syllables are about one and a half times as long as the others, and pitch peaks on them. Focus raises the peak of its word, and pitch then stays low.',
  es:'Stressed syllables are only about a fifth longer than the others. Before the last stressed word, pitch peaks after the stressed syllable. In focus the peak moves into that syllable, and pitch then stays low.',
  de:'Stressed syllables are about a fifth longer than the same ones without stress, and the main one a third. Before the main stress, pitch peaks after the stressed syllable. Focus raises the peak of its word and lowers the peaks before it, and pitch then stays low. A yes-no question is low on the main stress and then goes high.',
  el:'Stressed syllables are about one and a half times as long as the others. Before the last stressed word, pitch peaks after the stressed syllable. Focus raises the peak of its word but does not make it longer, and pitch then stays low. A yes-no question is low on the word it asks about, and rises and falls at the end.',
  fr:'Words join into small phrases. Pitch rises at the end of each one, and its last syllable is longer. A focused word is higher and longer, and pitch then stays low.',
  ko:'Words join into small phrases that go low, high, low, high. Length changes only at a big boundary and in focus.',
  ja:'Every word has its own pitch: it falls after a certain beat, or not at all. Words with their particles form small phrases that start low. After a word that falls, the next ones are lower. Focus undoes that and raises the word.',
  zh:'Every syllable has its own tone. Focus stretches the tones, high ones higher and low ones lower, and makes the word longer. After it the high tones are lower.',
  even:'Every syllable lasts equally long. This is syllable timing in the strict sense, which measurements do not support.',
  beats:'Every stretch from one stressed syllable to the next lasts equally long. This is stress timing in the strict sense, which measurements do not support.'};
// How to type where the spelling alone is not enough.
const SPELLING={
  el:'Type Greek with its accents, as in <span lang="el">Πάμε σινεμά</span>, or in Latin letters, as in <i>Páme sinemá</i>. The accent shows which syllable is stressed.',
  de:'Type German in its usual spelling, as in <span lang="de">Der Lehrer wohnt in Berlin</span>. A dictionary gives the sounds. It has few names and no words of more than four syllables, and some words have several pronunciations, of which the lab takes the first that fits.',
  ja:'To type Japanese, put a space after each particle, as in <span lang="ja">姉が 水を 飲む</span>. Kanji are safer, since kana can stand for several words. Write verbs as in a dictionary, or in kana. If the dictionary does not know where the pitch falls, mark it with ↓, as in <span lang="ja">たべ↓た</span>. Without a mark it does not fall.',
  zh:'Type Chinese in characters, or in pinyin with a space between words, as in <span lang="zh">mā·ma hē chá</span>. Characters are cut into words by a dictionary. Spaces between words override that.'};
// The sentence as the person set it. The plan may add a boundary before the focus.
let state,shown,plain,cursor=0,ticket=0;
const sentences={}; // The last sentence of each language.
const pick=(lang,i)=>({lang,prosody:lang,...structuredClone(Phrases.EXAMPLES[lang][i]),example:i,focus:null,question:false,after:'join'});
function solve(s){
  const plan=Phrases.plan(s),run=TractLink.run(plan.graph,{longest:Phrases.LONGEST}),air=TractLink.breathe(run),tune=TractLink.melody(run);
  // What each syllable ends up with: its length and the range of its voiced pitch.
  const cells=plan.ipa.map((ipa,k)=>{
    const from=plan.starts[k],to=plan.starts[k+1],heard=[];
    for(let t=Math.round(from);t<to;t++)if(air.can[t])heard.push(tune[t]);
    return {ipa,from,to,low:Math.min(...heard),high:Math.max(...heard),voiced:heard.length>0,word:plan.owner[k]};
  });
  return {plan,run,air,tune,cells};
}
const sound=soundPanel({lab:'GL10',comparison:()=>!plain?'Flat pitch':state.focus!==null?'Without focus':NAME[state.lang]+' prosody',
  note:'<span id="judged"></span>',
  voices(other,hz){const {run,air,tune}=other&&plain?plain:shown;return TractVoice.moving({...run,air},other&&!plain?hz:tune.map(st=>hz*2**(st/12)))},
  flow:other=>(other&&plain?plain:shown).air.flow,frames:other=>(other&&plain?plain:shown).run.frames.map(f=>f.areas),
  melody:other=>other&&!plain?null:(other?plain:shown).tune,seek:t=>{cursor=t;needle()}});
const say=t=>{get('status').textContent=t};
// Work in steps, so the page can answer in between. A newer change replaces an older one.
const rest=()=>new Promise(done=>setTimeout(done,20));
async function update(next=state){
  const mine=++ticket;sound.stop();say('Working…');await rest();if(mine!==ticket)return;
  try{
    const now=solve(next);await rest();if(mine!==ticket)return;
    // Compare with the sentence without focus, or with the prosody of its own language.
    const bare=next.focus!==null?solve({...next,focus:null}):next.prosody!==next.lang?solve(shaped(next,next.lang)):null;if(mine!==ticket)return;
    state=next;shown=now;plain=bare;sentences[state.lang]=state;cursor=0;say('');sound.stop();
  }catch(e){if(mine!==ticket)return;say(e.message+'.');if(!shown)return}
  controls();draw();
}
function controls(){
  const {words}=state,{breaks,focus}=shown.plan,L=Phrases.EXAMPLES[state.lang];
  get('language').value=state.lang;
  get('prosody').replaceChildren(...[['Measured',k=>!Phrases.PROSODY[k].strict],['Strict timing',k=>Phrases.PROSODY[k].strict]].map(([label,test])=>{const g=document.createElement('optgroup');g.label=label;
    g.append(...Object.keys(Phrases.PROSODY).filter(test).map(k=>{const o=new Option(Phrases.PROSODY[k].name,k);if(!Phrases.allowed(state.lang,k)){o.disabled=true;o.text+=Phrases.PROSODY[k].stress?' (needs stress)':Phrases.PROSODY[k].pitch?' (needs word pitch)':' (would replace word pitch)'}return o}));return g}));
  get('prosody').value=state.prosody;const own=state.prosody===state.lang,strict=Phrases.PROSODY[state.prosody].strict;
  get('about').innerHTML=ABOUT[state.prosody]+(own?'':' <span class="mix"><b>A demonstration:</b> '+NAME[state.lang]+' words with '+(strict?'their own melody and strict timing.':Phrases.PROSODY[state.prosody].name+' prosody. It does not model an accent.')+'</span>');
  get('small').textContent=smallOf(state);get('small').parentElement.title=smallOf(state);
get('sentence').lang=state.lang;
  const heard=Feedback.judged(FeedbackLog,state.lang,['gl10']);get('judged').innerHTML=heard?heard+'. <a href="../feedback/index.html#log">Read them</a>.':'No language user or expert has judged this voice.';
  const hint=SPELLING[state.lang];get('spelling').hidden=!hint;get('spelling').innerHTML=hint??'';
  get('example').replaceChildren(...L.map((x,i)=>new Option(x.words.join(' '),i)),...(state.example===null?[new Option('Your sentence','own')]:[]));
  get('example').value=state.example??'own';get('kind').value=state.question?'1':'';get('after').value=state.after;
  get('afterRow').hidden=tuneOf(state)!=='ko';get('after').disabled=focus===null;
  const active=document.activeElement?.dataset.key,box=get('words');box.lang=state.lang;
  box.replaceChildren(...words.flatMap((w,i)=>{
    const b=document.createElement('button');b.type='button';b.className='word';b.textContent=w;b.dataset.key='w'+i;b.setAttribute('aria-pressed',focus===i);
    b.setAttribute('aria-label',w+(focus===i?', in focus. Select to remove the focus':'. Select to put it in focus'));
    b.onclick=()=>update({...state,focus:focus===i?null:i});
    if(i===words.length-1)return [b];
    const m=document.createElement('button'),own=state.breaks[i],real=breaks[i];m.type='button';m.className='mark';m.textContent=MARKS[real];m.dataset.key='m'+i;
    m.disabled=own!==real;m.title=own===real?kindOf(state,real)[0].toUpperCase()+kindOf(state,real).slice(1)+'. Select to change':'Set by the focus';
    m.setAttribute('aria-label','Between '+w+' and '+words[i+1]+': '+kindOf(state,real)+(own===real?'. Select to change':', set by the focus'));
    m.onclick=()=>update({...state,breaks:state.breaks.map((x,j)=>j===i?(x+1)%3:x)});
    return [b,m];
  }));
  if(active)[...box.children].find(x=>x.dataset.key===active)?.focus();
}
const box={left:44,right:12,top:14,plot:150,row:178};
let scale=t=>t;
function draw(){
  const svg=get('plot'),w=Math.max(620,get('plotBox').clientWidth),{cells,plan,tune,air}=shown,from=cells[0].from,to=cells.at(-1).to;
  const x=scale=t=>box.left+(t-from)*(w-box.left-box.right)/(to-from),seen=[...cells,...(plain?.cells??[])].filter(c=>c.voiced);
  const hi=Math.max(4,...seen.map(c=>c.high))+.6,lo=Math.min(-4,...seen.map(c=>c.low))-.6,y=v=>box.top+(hi-v)*box.plot/(hi-lo),floor=box.top+box.plot;
  svg.setAttribute('viewBox','0 0 '+w+' 272');svg.style.height='272px';
  let h='';
  for(const v of [-4,0,4,8])if(v<hi&&v>lo)h+='<path d="M'+box.left+' '+y(v)+'H'+(w-box.right)+'" stroke="var(--grid)"/><text x="'+(box.left-7)+'" y="'+(y(v)+4)+'" text-anchor="end">'+(v?signed(v).replace('.0',''):'0')+'</text>';
  const trace=(cellsOf,tuneOf,can,at)=>{let d='';cellsOf.forEach((c,k)=>{let pen=false;for(let t=Math.ceil(c.from);t<c.to;t+=4)if(can[t]){d+=(pen?'L':'M')+at(k,(t-c.from)/(c.to-c.from)).toFixed(1)+' '+y(tuneOf[t]).toFixed(1);pen=true}else pen=false;
    // Join voiced syllables that touch.
    const n=cellsOf[k+1];if(pen&&n&&can[Math.ceil(n.from)])d+='L'+at(k,1).toFixed(1)+' '+y(tuneOf[Math.ceil(n.from)]).toFixed(1)});return d};
  const at=(k,s)=>x(cells[k].from+s*(cells[k].to-cells[k].from));
  if(plan.focus!==null){const own=cells.filter(c=>c.word===plan.focus),a=x(own[0].from),b=x(own.at(-1).to);h+='<rect x="'+a+'" y="'+box.top+'" width="'+(b-a)+'" height="'+box.plot+'" fill="var(--hover)"/>'}
  h+='<text x="'+(box.left+4)+'" y="'+(box.top+2)+'">semitones</text>';
  if(plain)h+='<path d="'+trace(plain.cells,plain.tune,plain.air.can,at)+'" fill="none" stroke="var(--mute)" stroke-width="2" stroke-dasharray="6 4"/>';
  h+='<path d="'+trace(cells,tune,air.can,at)+'" fill="none" stroke="var(--accent)" stroke-width="3" stroke-linejoin="round"/>';
  cells.forEach((c,k)=>{
    const a=x(c.from),b=x(c.to),mid=(a+b)/2;
    h+='<rect x="'+(a+1)+'" y="'+box.row+'" width="'+(b-a-2)+'" height="26" rx="5" fill="var(--soft)" stroke="var(--grid)"/><text class="ipa" x="'+mid+'" y="'+(box.row+18)+'" text-anchor="middle">'+c.ipa+'</text>';
    if(b-a>24)h+='<text x="'+mid+'" y="'+(box.row+41)+'" text-anchor="middle">'+Math.round(c.to-c.from)+'</text>';
  });
  plan.words.forEach((word,i)=>{const own=cells.filter(c=>c.word===i);h+='<text class="word" lang="'+plan.lang+'" x="'+(x(own[0].from)+x(own.at(-1).to))/2+'" y="'+(box.row+84)+'" text-anchor="middle">'+esc(word)+'</text>'});
  plan.phrases.forEach(p=>{const a=x(cells[p.from].from)+3,b=x(cells[p.to].to)-3,v=box.row+62;h+='<path d="M'+a+' '+(v-6)+'V'+v+'H'+b+'V'+(v-6)+(p.end===2?'M'+(b-5)+' '+(v-12)+'V'+(v+5)+'M'+b+' '+(v-12)+'V'+(v+5):'')+'" fill="none" stroke="var(--mute)" stroke-width="1.6"/>'});
  svg.innerHTML=h+'<path id="needle" stroke="var(--gold)" stroke-width="2"/>';needle();
  svg.setAttribute('aria-label',cells.map(c=>c.ipa+' '+Math.round(c.to-c.from)+' ms').join(', '));
  const other=state.focus!==null?'without focus':'with '+NAME[state.lang]+' prosody';
  get('wasKey').hidden=!plain;get('wasKey').textContent='The same sentence '+other+', stretched to line up';get('wasHead').textContent=other[0].toUpperCase()+other.slice(1)+' (ms)';
  labels(w,x);get('said').innerHTML=summary();
  get('table').tBodies[0].innerHTML=cells.map((c,k)=>'<tr><td>'+c.ipa+'</td><td>'+Math.round(c.to-c.from)+'</td><td>'+(plain?Math.round(plain.cells[k].to-plain.cells[k].from):'–')+'</td><td>'+(c.voiced?signed(c.low)+' to '+signed(c.high):'no voice')+'</td></tr>').join('');
}
// The labels, in two rows that line up with the syllables. Select one to read what it means.
const sources=list=>'('+list.map(c=>'<a href="'+c.url+'">'+esc(c.text)+'</a>').join('; ')+')';
let chosen=null;
function labels(w,x){
  const {cells,plan}=shown,T=Tobi.label(plan,tuneOf(state)),S=T.system,host=get('tobi'),had=host.contains(document.activeElement);
  const edge=(t,c)=>t.edge==='start'?x(c.from):t.edge==='end'?x(c.to):(x(c.from)+x(c.to))/2;
  host.style.width=w+'px';
  const make=(kind,t,key,at,say)=>{const b=document.createElement('button');b.type='button';b.className=kind+' '+(t.edge??'end');b.textContent=t.label.replace(/-/g,'\u2011');b.dataset.key=key;b.setAttribute('aria-label',say);b.onclick=()=>selectLabel(key);
    host.append(b);const wide=b.offsetWidth,left=Math.max(0,Math.min(w-wide,t.edge==='start'?at:t.edge==='mid'?at-wide/2:at-wide));b.style.left=left+'px';return {b,left,right:left+wide}};
  const head=(text,top)=>{const s=document.createElement('span');s.textContent=text;s.style.top=top+'px';host.append(s)};
  const all=new Map(),show=key=>{const t=all.get(key);get('tobiWhy').innerHTML=t?'<b>'+esc(t.label)+'</b> '+t.where+'. '+esc(t.why)+' '+sources(t.cites):'Select a label to see what it means.'};
  const selectLabel=key=>{chosen=chosen===key?null:key;for(const b of host.querySelectorAll('button'))b.setAttribute('aria-pressed',b.dataset.key===chosen);show(chosen)};
  host.replaceChildren();
  // Labels that would touch go to a lower line.
  const lines=[],H=32;let n=0;
  T.tones.forEach((t,i)=>{
    const c=cells[t.syllable],where='on <span class="ipa">'+c.ipa+'</span>',key='t'+t.syllable+t.edge+t.label,m=make('tone',t,key,edge(t,c),t.label+' on '+c.ipa+', tone');
    let line=lines.findIndex(r=>r.every(o=>m.right+3<=o.left||m.left>=o.right+3));if(line<0){line=lines.length;lines.push([])}
    lines[line].push(m);m.b.style.top=line*H+'px';all.set(key,{...t,where});n=Math.max(n,line+1);
  });
  const low=n*H+6;
  T.breaks.forEach(t=>{const c=cells.findLast(c=>c.word===t.word),key='b'+t.word+t.label,word=plan.words[t.word],m=make('break',t,key,x(c.to),t.label+' after '+word+', break');m.b.style.top=low+'px';
    all.set(key,{...t,where:'after <span lang="'+plan.lang+'">'+esc(word)+'</span>'})});
  head('tones',5);head('breaks',low+5);host.style.height=low+H+'px';
  if(!all.has(chosen))chosen=null;
  for(const b of host.querySelectorAll('button'))b.setAttribute('aria-pressed',b.dataset.key===chosen);show(chosen);
  if(had)[...host.querySelectorAll('button')].find(b=>b.dataset.key===chosen)?.focus({preventScroll:true});
  const other=T.own!==plan.lang;
  get('tobiSystem').innerHTML='<b>'+S.name+'</b>, the ToBI system for '+S.of+' '+sources(S.cites)+'. '+S.note+(other?' The labels follow the '+S.of+' prosody, not the '+NAME[plan.lang]+' words.':'')+' The labels describe what the model was told to do, not a recording.';
}
get('guides').innerHTML=Object.values(Tobi.SYSTEMS).map(S=>'<li><b>'+S.of+':</b> '+S.name+' '+sources(S.cites)+'</li>').join('');
function needle(){const n=get('needle');if(n&&shown){const t=Math.max(shown.cells[0].from,Math.min(shown.cells.at(-1).to,cursor));n.setAttribute('d',cursor?'M'+scale(t)+' '+box.top+'V'+(box.top+box.plot):'')}}
// Whether the focused word and a later one both have a fall in pitch.
const falls=plan=>{const list=plan.tones.filter(t=>t.name==='L'&&t.lag).map(t=>plan.owner[t.syllable]);return list.includes(plan.focus)&&list.some(i=>i>plan.focus)};
function summary(){
  const {plan,cells}=shown,text=state.example===null?'':Phrases.EXAMPLES[state.lang][state.example].means,means=text?'It means “'+esc(text)+'.” ':'',count=n=>['no','one','two','three','four','five','six','seven'][n]??n;
  const small=plan.phrases.length,big=plan.phrases.filter(p=>p.end===2).length;
  let s=means+'The sentence has '+count(small)+' '+smallOf(state)+(small===1?'':'s')+(big>1?' in '+count(big)+' intonational phrases':'')+'. ';
  if(plan.focus===null){
    s+=tuneOf(state)==='zh'?plan.question?'As in a question without 吗, all the tones are higher.':'Each syllable has its own tone.':plan.question?tuneOf(state)==='el'?'Pitch is low on the last stressed word, and rises and falls at the end. This asks about that word. <b>For a neutral Greek question, put the verb in focus.</b>':'Pitch rises at the end, as in a question.':'Pitch falls at the end.';
    if(!plan.heavy.some(Boolean)||/ko|ja|zh/.test(plan.lang))return s;
    // How much longer the stressed syllables are, without the last syllable of the sentence.
    const ratio=x=>{const m=x.cells.length-1,mean=v=>{const l=x.cells.filter((c,k)=>k<m&&x.plan.heavy[k]===v).map(c=>c.to-c.from);return l.reduce((a,c)=>a+c,0)/l.length};return mean(true)/mean(false)},a=ratio(shown),b=plain&&ratio(plain);
    return Number.isFinite(a)?s+' Before the last syllable, stressed syllables, with the main one, are '+a.toFixed(2)+' times as long as the others on average'+(b?', and '+b.toFixed(2)+' times with '+NAME[plan.lang]+' prosody':'')+'.':s;
  }
  const mine=cells.map((c,k)=>k).filter(k=>cells[k].word===plan.focus),span=list=>list.reduce((a,c)=>a+c.to-c.from,0);
  // A Chinese word of low tones shows its focus at the bottom.
  const deep=/el|de/.test(tuneOf(state))&&plan.question||plan.lang==='zh'&&mine.every(k=>/^T21/.test(plan.tones[k].name)),top=x=>deep?Math.min(...mine.map(k=>x.cells[k].low)):Phrases.peak(x.plan,plan.focus,x.tune,x.air.can);
  const now=mine.map(k=>cells[k]),was=mine.map(k=>plain.cells[k]),grow=Math.round(100*(span(now)/span(was)-1)),lift=top(shown)-top(plain),name='<b lang="'+plan.lang+'">'+esc(plan.words[plan.focus])+'</b>';
  s+='In focus, '+name+' is '+(Math.abs(grow)<2?'about as long as before':grow+'% longer')+', and its '+(deep?'lowest':'highest')+' pitch is '+(Math.abs(lift)<.15?'about the same':Math.abs(lift).toFixed(1)+' semitones '+(lift<0?'lower':'higher'))+'. ';
  if(plan.focus<plan.words.length-1)s+=tuneOf(state)==='zh'?plan.question?'After it, the tones are smaller.':'After it, high tones are much lower.':tuneOf(state)==='ja'?'The words after it keep their own pitch'+(shown.plan.tones.length&&falls(plan)?', but lower.':'.'):tuneOf(state)==='ko'&&plan.after==='keep'?'The words after it keep their own rises.':plan.question&&tuneOf(state)==='el'?'After it, pitch stays low, and then rises and falls at the end.':plan.question&&/fr|en|de/.test(tuneOf(state))?'After it, pitch stays high and nearly flat.':'After it, pitch stays low and nearly flat.';
  return s;
}
get('language').onchange=()=>{const lang=get('language').value;get('sentence').value='';update(follow(sentences[lang]??pick(lang,0)))};
// The same sentence with another prosody. Boundaries start afresh where the models group words differently.
function shaped(s,prosody){
  const kind=p=>!!Phrases.PROSODY[Phrases.tuneOf(s.lang,p)].stress;if(kind(prosody)===kind(s.prosody))return {...s,prosody};
  return {...s,prosody,breaks:prosody===s.lang&&s.example!==null?[...Phrases.EXAMPLES[s.lang][s.example].breaks]:Phrases.guess(s.words,s.lang,prosody)};
}
// New words keep a prosody that was chosen apart from the old ones, if they can take it.
const follow=s=>{const p=state.prosody===state.lang||!Phrases.allowed(s.lang,state.prosody)?s.lang:state.prosody;return shaped(s,p)};
get('prosody').onchange=()=>update(shaped(state,get('prosody').value));
get('example').onchange=()=>{const v=get('example').value;if(v!=='own'){get('sentence').value='';update(shaped(pick(state.lang,+v),state.prosody))}};
get('kind').onchange=()=>update({...state,question:!!get('kind').value});
get('after').onchange=()=>update({...state,after:get('after').value});
get('plot').onclick=e=>{sound.stop();const r=get('plot').getBoundingClientRect(),c=shown.cells,w=+get('plot').getAttribute('viewBox').split(' ')[2],px=(e.clientX-r.left)*w/r.width;cursor=c[0].from+(px-box.left)*(c.at(-1).to-c[0].from)/(w-box.left-box.right);needle()};
const loaded={},BOOKS={fr:{file:'../text/lexique.js?v=auto',get:()=>typeof Lexique==='undefined'?null:Lexique},en:{file:'../text/cmudict.js?v=auto',get:()=>typeof CMUDict==='undefined'?null:CMUDict},
  de:{file:'../text/german.js?v=auto',get:()=>typeof GermanWords==='undefined'?null:GermanWords},
  ja:{file:'../text/japanese.js?v=auto',get:()=>typeof JapaneseWords==='undefined'?null:JapaneseWords},zh:{file:'../text/mandarin.js?v=auto',get:()=>typeof ChineseWords==='undefined'?null:ChineseWords}};
const load=lang=>loaded[lang]??=BOOKS[lang].get()?Promise.resolve():new Promise((done,fail)=>{
  const s=document.createElement('script');s.src=BOOKS[lang].file;s.onload=done;s.onerror=()=>{loaded[lang]=null;s.remove();fail(RangeError('The '+NAME[lang]+' dictionary did not load'))};document.head.append(s)});
get('typed').onsubmit=async e=>{
  e.preventDefault();const lang=get('language').value,text=get('sentence').value,typed=Phrases.split(text),{question}=typed;
  try{
    if(!typed.words.length)throw RangeError('Type a sentence first');
    if(BOOKS[lang]){say('Loading the '+NAME[lang]+' dictionary…');await load(lang);if(get('language').value!==lang||get('sentence').value!==text)return}
    const words=Phrases.divide(typed.words,lang,BOOKS[lang]?.get()),sounds=Phrases.sounds(words,lang,BOOKS[lang]?.get()),prosody=state.prosody;
    update({lang,prosody,words,sounds,breaks:Phrases.guess(words,lang,prosody),example:null,focus:null,question,after:'join'});
  }catch(e){say(e.message+'.')}
};
// What studies measured, and what the lab does.
const link=(url,text)=>'<a href="'+url+'">'+text+'</a>',FR=link('https://sunahjun.humspace.ucla.edu/pdf/Jun_Fougeron%20in%20Botinis.pdf','Jun and Fougeron, 2000'),DL=link('https://doi.org/10.21437/Interspeech.2004-296','Dohen and Lœvenbruck, 2004'),
  JL=link('https://www.isca-archive.org/icslp_1998/jun98_icslp.pdf','Jun and Lee, 1998'),JN=link('https://clok.uclan.ac.uk/15765/7/LP092_ms_revised6_upload.pdf','Jeon and Nolan, 2017'),KT=link('https://sunahjun.humspace.ucla.edu/ktobi/K-tobi.html','Jun, 2000');
const PR=link('https://doi.org/10.21437/SpeechProsody.2010-44','Prieto and others, 2010'),GS=link('https://doi.org/10.3389/fpsyg.2021.648478','Greif and Skopeteas, 2021'),AR=link('https://doi.org/10.1121/10.0003594','Arnhold, 2021'),GH=link('https://doi.org/10.5565/rev/isogloss.404','Gabriel and Heidinger, 2025'),
  FP=link('https://doi.org/10.5334/jpl.147','Face and Prieto, 2007'),RM=link('https://doi.org/10.1177/1367006912456103','van Rijswijk and Muntendam, 2014'),MU=link('https://doi.org/10.3390/languages4040084','Martínez García and Uth, 2019');
const STUDIES=[['Korean'],
  ['How does a phrase sound?','A small phrase goes low, high, low, high. It starts high after a tense or aspirated consonant, s, or h',KT,'The same pattern. Sizes are ours'],
  ['Is its end longer?','Only at a big boundary, where the last vowel lasts about twice as long',KT+'; '+link('https://linguistics.ucla.edu/people/jun/papers%20in%20pdf/JUN-JKL14-FINAL.pdf','Jun, 2014'),'Set to that'],
  ['What does focus do to pitch?','The peak rose in all five speakers, by 1.2 to 5.6 semitones and 3.9 on average (our reading of a figure)',JL,'3.8 higher in the first example. Set'],
  ['And to length?','First syllable 27% longer, inner ones 14%, last 25%. Four speakers. In another study not every speaker made focused words longer',JN+'; '+JL,'27, 14, and 25%. Set'],
  ['What happens after the focus?','Speakers differ. One always joined the following words to the phrase, and one almost never did. The words took 94% of their usual time on average, but another study found no shortening',JL+'; '+JN,'You choose. 94% of the time either way'],
  ['French'],
  ['How does a phrase sound?','Low, an optional early high, low, then a rise on the last full syllable',FR,'The same pattern. The early high appears in phrases of four or more syllables. Sizes are ours'],
  ['Is its end longer?','Ordinary syllables 150 ms, the last one of a small phrase 203, of a big one 312. Three speakers, our reading of a figure. In another study the big boundary added little more than the small one',FR+'; '+DL,'247, 333, and 514 ms. Slower, with the same proportions. Set'],
  ['What does focus do to pitch?','The peak is 20% higher, about 3.2 semitones. Peaks before it are 17% lower. One speaker. The peak falls on the first syllable of the word, the last, or both',DL+'; '+FR,'2.3 semitones higher in the first example, because the usual peak is already high there. Always on the first syllable, or the last in a question'],
  ['And to length?','The word is 34% longer, and the syllable before it 20%. One speaker',DL,'Set to that'],
  ['What happens after the focus?','Pitch stays low and flat, or high in a question. The words keep their length, and so do phrase ends',FR+'; '+DL,'The same']];
STUDIES.push(['English'],
  ['Are stressed syllables longer?','Stressed ones 1.55 times as long as unstressed ones, and the one with the main stress 1.92 times. Eight speakers of Southern British English, our reading of a figure',PR,'Set to that, on average in each sentence'],
  ['Is the end longer?','The last syllable of a small phrase 1.75 times as long as others, of a big one 1.93 times',PR,'Set to that. At the very end the main stress counts as ordinary stress (our choice)'],
  ['What does focus do to pitch?','Pitch rises more steeply in the stressed syllable, to a peak about 1.5 semitones higher in our reading of a figure. In another study the peak came earlier but was hardly higher',GS+'; '+AR,'1.5 semitones higher in the first two examples. Set. The peak does not move'],
  ['And to length?','A focused subject of three syllables was 6% longer. 28 Canadian speakers, our reading of a figure',AR,'<i>Melanie</i> is 6% longer. Set. Only the stressed syllable stretches'],
  ['What happens after the focus?','Pitch stays low and nearly flat, and words are 2 to 4% shorter',GS+'; '+AR,'Low and flat, 4% shorter'],
  ['Spanish'],
  ['Are stressed syllables longer?','Stressed ones 1.18 times as long, and the one with the main stress 1.54 times. Eight speakers from the Madrid area, our reading of a figure. Other work reports no reliable difference',PR+'; '+GH,'Set to the first study'],
  ['Is the end longer?','The last syllable of a small phrase 1.72 times as long as others, of a big one 1.54 times',PR,'Set to that'],
  ['Where is the peak?','In a neutral sentence, after the stressed syllable. In the last stressed word and in focus, inside it',FP+'; '+RM,'The same'],
  ['What does focus do to length?','Stressed syllables 6% longer (204 and 216 ms) in adjectives, in Cuzco. In Yucatán 4% longer, too little to be sure. Studies of Madrid and Mexico City that we know only from reviews found more',RM+'; '+MU,'6% longer. Set. Probably too little for Madrid'],
  ['What happens after the focus?','A smaller range of pitch, sometimes with no peaks',FP,'No peaks']);
const GB=link('https://ora.ox.ac.uk/objects/uuid:18ed537e-ffe8-4964-9146-8e3ed3ab86a3','Arvaniti and Baltazani, 2005'),BF=link('https://glossologia.phil.uoa.gr/documents/161/05_botinis.pdf','Botinis and others, 2001'),BN=link('https://doi.org/10.21437/SpeechProsody.2022-182','Baltazani and Nicolaidis, 2022'),BQ=link('https://doi.org/10.21437/Eurospeech.2003-58','Baltazani, 2003'),AK=link('https://doi.org/10.1353/lan.2024.a929737','Arvaniti, Katsika, and Hu, 2024'),KA=link('https://doi.org/10.1016/j.wocn.2021.101085','Katsika and Tsai, 2021');
const SA=link('https://doi.org/10.3389/fpsyg.2014.00500','Samlowski and others, 2014'),RO=link('https://doi.org/10.3389/frai.2022.842546','Roessig and others, 2022'),KG=link('https://doi.org/10.3389/fpsyg.2015.01254','Kügler and Gollrad, 2015'),YN=link('https://doi.org/10.5281/zenodo.13383799','Yuen and others, 2024'),G1=link('https://www.cs.columbia.edu/~julia/papers/baumannetal.pdf','Baumann and others, 2001');
STUDIES.push(['German'],
  ['Are stressed syllables longer?','The same prefix took 140 ms with stress and 117 without, or 1.20 times as long. 30 speakers',SA,'1.2 times as long as by their sounds alone. Set'],
  ['And the main stress?','Vowels were 10% longer with an accent than without one. 27 speakers',RO,'10% longer than other stressed syllables. Set'],
  ['Is the end longer?','Prefixes at the end of a sentence took 229 ms, against 140 inside. 30 speakers. In radio news the last syllable of a word was 10 to 20% longer at a big boundary than at a small one. 9 speakers',SA+'; '+YN,'63% longer at a big boundary. 40% at a small one, worked out from both studies'],
  ['How does a neutral sentence go?','The last peak was 1.9 semitones lower than the first. Eight women',KG,'Set to that'],
  ['What does focus do to pitch?','A contrast raised the peak by 1.5 semitones, measured from the low end of the sentence. The peak before it was 2 semitones lower than in a neutral sentence',RO+'; '+KG,'The targets are set to both. What you hear differs a little'],
  ['And to length?','The stressed syllable took 261 ms in a contrast and 247 in a neutral sentence, or 6% longer. Eight women',KG,'6% longer. Set'],
  ['What happens after the focus?','Without an accent, pitch was .1 to .8 semitones above its lowest level on average. Small peaks can remain',RO+'; '+link('https://doi.org/10.1177/0023830916647204','Kügler and Féry, 2017')+' (abstract)','It stays low, without peaks'],
  ['How does a yes-no question sound?','Low on the main stress, then high, and a steep rise at the very end',G1+'; '+link('https://doi.org/10.1177/0023830918816351','Braun and others, 2019')+' (abstract)','The same. Sizes are ours']);
STUDIES.push(['Greek'],
  ['Are stressed syllables longer?','242 ms with stress and 164 without, or 1.48 times as long. Four women from Athens, made-up words',BF,'Set to that, on average in each sentence. The main stress adds nothing more'],
  ['Is the end longer?','The last syllable of a phrase was 54 and 63% longer in two sets of sentences, and the stressed vowel before it 25%. Eight speakers, normal rate',BN,'The last syllable 58% longer, in small and big groups alike. The vowel before it does not change'],
  ['Where is the peak?','Before the last accent, in the syllable after the stressed one. In the last accent and in focus, inside it',GB,'The same'],
  ['What does focus do to pitch?','The peak is higher than in a neutral sentence, and pitch dips before it. 13 speakers. The study gives no size in semitones',AK,'The peak is higher. The size is our choice'],
  ['And to length?','Nothing reliable. Focused syllables took 96% of their usual time. Movements of the lips and tongue were not reliably longer under an accent either',BF+'; '+KA,'No change'],
  ['How does a yes-no question sound?','Low on the word asked about, which is the verb in a neutral question. A late peak on the last stressed syllable, or near the end if the last word is asked about, and then a fall',BQ+'; '+GB,'The same. You choose the word'],
  ['What happens after the focus?','No accents. Pitch stays low',GB+'; '+BQ,'The same']);
const LX=link('https://www.isca-archive.org/speechprosody_2012/lee12_speechprosody.html','Lee and Xu, 2012'),SD=link('https://doi.org/10.17632/ht52gbr4gk.1','data of Seo, Kim, and Cho, 2021'),WK=link('https://doi.org/10.3389/fpsyg.2022.884102','Wang, Kügler, and Genzel, 2022'),LW=link('https://doi.org/10.3389/fpsyg.2016.01058','Lee, Wang, and Liberman, 2016'),CH=link('https://www.isca-archive.org/eurospeech_2003/chen03b_eurospeech.html','Chen, 2003'),
  WQ=link('https://www.isca-archive.org/interspeech_2012/wang12b_interspeech.html','Wang, Li, and others, 2012'),XW=link('https://doi.org/10.1016/j.wocn.2009.08.003','Xu and Wang, 2009'),JB=link('https://www.internationalphoneticassociation.org/icphs-proceedings/ICPhS2023/full_papers/520.pdf','Juhász and Bartos, 2023'),YU=link('https://www.isca-archive.org/speechprosody_2002/yuan02_speechprosody.html','Yuan and others, 2002');
STUDIES.push(['Japanese'],
  ['Does one word lower the next?','A second word was 3.9 semitones lower after a word whose pitch falls, and 0.7 lower after one without a fall. Seven speakers, our reading of a figure',LX,'4 and 0.6 lower in the first two examples. Set'],
  ['What does focus do to pitch?','Words with a fall rose by 1.4 to 5.3 semitones, and words without one by 0.5 to 1.7. Our reading of a figure',LX,'1.4 to 5.7, and 0.8 to 1.2 in the first two examples. Set'],
  ['And to length?','Words were 10% longer, 14% in the first syllable and 5% in the last. 14 speakers, our means from their open data',SD,'The same. Inner syllables 10%, which is our choice'],
  ['What happens after the focus?','Later words that fall were 1 to 2 semitones lower. After a focused word without a fall, the later ones kept their height. Words were 2 to 4% shorter',LX,'The same. 3% shorter'],
  ['Is the end longer?','The last syllable of a big phrase was 69% longer, or 52% in words whose pitch falls. Ending in ん, 26 and 18%. 14 speakers, our means from their open data',SD,'Set to that'],
  ['Chinese'],
  ['What does focus do to pitch?','High tones rose by 2.1 to 3.3 semitones, and the low tone fell by 1.6. Five and eight speakers',LW+'; '+WK,'2.6 higher in the first example. Low tones 0.4 to 2.6 lower, depending on what comes before. Set'],
  ['And to length?','A single focused syllable was 20 to 40% longer. In a word of two syllables each was 15 to 21% longer, and in words of four 7 to 17%',LW+'; '+WK+'; '+CH,'40, 18, and 10%. Set'],
  ['What happens after the focus?','High tones were about 3.5 semitones lower in a sentence of high tones. Four speakers, our reading of a figure',WQ,'3.5 lower. Set'],
  ['Does one tone lower the next?','A high tone after a low one was about 2.8 semitones lower, and later ones came back slowly',WK,'3.9 lower, then 1.4. Partly set, partly because pitch is slow to climb back'],
  ['Is the end longer?','A syllable before a small boundary was 20 to 24 ms longer, about 13%. The last of a group of four was about 30% longer than the others',WK+'; '+XW,'Set to that'],
  ['How do questions sound?','Higher by 2.7 semitones on average. Falling tones still end low',JB+'; '+YU,'Set to that. A question with a focus is our guess']);
get('studies').innerHTML=STUDIES.map(([q,found,who,here])=>found?'<tr><td>'+q+'</td><td>'+found+'<small>'+who+'</small></td><td>'+here+'</td></tr>':'<tr class="lang"><td colspan="3">'+q+'</td></tr>').join('');
// --- Does speech keep a beat? ----------------------------------------------------------------------------------
const GROUPS=[1,3,2,4];
let beat={line:Rhythm.MEASURED.English,name:'English'};
const near=(a,b)=>Math.abs(a-b)<1e-9;
function choose(line,name){beat={line,name};stopClicks();timing()}
get('real').innerHTML=Object.keys(Rhythm.MEASURED).map(n=>'<button type="button" data-name="'+n+'">'+n+'</button>').join('');
for(const b of get('real').children)b.onclick=()=>choose(Rhythm.MEASURED[b.dataset.name],b.dataset.name);
get('strictSyllable').onclick=()=>choose(Rhythm.line(0),'syllable');get('strictStress').onclick=()=>choose(Rhythm.line(1),'stress');
get('lead').oninput=()=>{const v=get('lead').value/100;choose(Rhythm.line(v),v===0?'syllable':v===1?'stress':'')};
function timing(){
  const {line,name}=beat,lead=Rhythm.leadOf(line),lengths=GROUPS.map(n=>Rhythm.period(line,n)),all=lengths.reduce((a,b)=>a+b);
  get('lead').value=Math.round(100*lead);get('leadText').textContent=near(lead,0)?'Syllables only':near(lead,1)?'Stresses only':lead<.495?((1-lead)/lead).toFixed(1)+' to 1 for syllables':lead>.505?(lead/(1-lead)).toFixed(1)+' to 1 for stresses':'Equally strong';
  get('strictSyllable').setAttribute('aria-pressed',name==='syllable');get('strictStress').setAttribute('aria-pressed',name==='stress');
  for(const b of get('real').children)b.setAttribute('aria-pressed',b.dataset.name===name);
  // The groups, on one scale for every choice.
  let w=get('groups').clientWidth||700,h='',t=0;const x=v=>2+v*(w-4)/2300;
  GROUPS.forEach((n,g)=>{const L=lengths[g];for(let i=0;i<n;i++){const a=x(t+L*i/n),b=x(t+L*(i+1)/n);h+='<rect class="click" x="'+(a+1)+'" y="22" width="'+Math.max(1,b-a-2)+'" height="34" rx="5" fill="'+(i?'var(--soft)':'var(--accent)')+'" stroke="var(--accent)"/>'}
    h+='<text x="'+(x(t)+2)+'" y="14">'+n+(w<500?'':n===1?' syllable':' syllables')+'</text><text x="'+(x(t)+2)+'" y="74">'+Math.round(L)+(w<500?'':' ms')+'</text>';t+=L});
  get('groups').setAttribute('viewBox','0 0 '+w+' 80');get('groups').innerHTML=h;get('groups').setAttribute('aria-label',GROUPS.map((n,i)=>n+' syllables, '+Math.round(lengths[i])+' ms').join('; '));
  // Every language as a line.
  w=get('lines').clientWidth||420;const H=280,X=n=>46+(n-.7)*(w-46-74)/3.5,Y=v=>H-44-v*(H-70)/620;h='';
  for(const v of [0,200,400,600])h+='<path d="M46 '+Y(v)+'H'+(w-74)+'" stroke="var(--grid)"/><text x="40" y="'+(Y(v)+4)+'" text-anchor="end">'+v+'</text>';
  for(let n=1;n<5;n++)h+='<text x="'+X(n)+'" y="'+(H-26)+'" text-anchor="middle">'+n+'</text>';
  h+='<text x="'+(X(2.5))+'" y="'+(H-7)+'" text-anchor="middle">syllables in the group</text><text x="50" y="14">ms from stress to stress</text>';
  const path=l=>'M'+X(1)+' '+Y(Rhythm.period(l,1))+'L'+X(4)+' '+Y(Rhythm.period(l,4));
  for(const [k,l] of Object.entries(Rhythm.MEASURED))h+='<path d="'+path(l)+'" fill="none" stroke="var(--mute)" stroke-width="'+(k===name?0:1.6)+'"/>';
  // Labels sit at the right end, spread so they do not touch.
  const ends=Object.entries(Rhythm.MEASURED).map(([k,l])=>({k,y:Y(Rhythm.period(l,4))})).sort((a,b)=>a.y-b.y);ends.forEach((e,i)=>{if(i)e.y=Math.max(e.y,ends[i-1].y+15)});
  h+=ends.map(e=>'<text x="'+(X(4)+7)+'" y="'+(e.y+2)+'"'+(e.k===name?' class="word"':'')+'>'+e.k+'</text>').join('');
  h+='<path d="'+path(line)+'" fill="none" stroke="var(--accent)" stroke-width="3.5"/>'+[1,2,3,4].map(n=>'<circle cx="'+X(n)+'" cy="'+Y(Rhythm.period(line,n))+'" r="5" fill="var(--accent)"/>').join('');
  get('lines').setAttribute('viewBox','0 0 '+w+' '+H);get('lines').innerHTML=h;get('lines').setAttribute('aria-label','Time from stress to stress for groups of one to four syllables');
  const [a,b]=line.map(Math.round);
  get('reading').innerHTML=name==='syllable'?'<b>Every syllable is equal.</b> A group of four lasts four times as long as a group of one. No language here does this.':
    name==='stress'?'<b>Every stress group is equal.</b> Four syllables are squeezed into the time of one. No language here does this.':
    name?'<b>'+name+'</b>, measured: '+a+' ms, plus '+b+' for each syllable. Four syllables take '+(Rhythm.period(line,4)/Rhythm.period(line,1)).toFixed(1)+' times as long as one.':
    '<b>Your setting:</b> '+a+' ms, plus '+b+' for each syllable. Four syllables take '+(Rhythm.period(line,4)/Rhythm.period(line,1)).toFixed(1)+' times as long as one.';
}
let audio,clicks=null;
function stopClicks(){if(clicks){clicks.nodes.forEach(n=>{try{n.stop()}catch{}});clearTimeout(clicks.timer);clicks=null}get('click').textContent='▶ Play clicks'}
get('click').onclick=async()=>{
  if(clicks){stopClicks();return}
  sound.stop();audio??=new (window.AudioContext||window.webkitAudioContext)();const mine=clicks={nodes:[],timer:0};get('click').textContent='■ Stop';
  try{await audio.resume()}catch{stopClicks();return}if(clicks!==mine)return;
  const {beats,end}=Rhythm.beats(beat.line,[...GROUPS,...GROUPS]),start=audio.currentTime+.08,list=[...beats,{t:end,stress:true}];
  for(const {t,stress} of list){const o=audio.createOscillator(),g=audio.createGain(),at=start+t/1000;o.frequency.value=stress?1100:700;g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(stress?.35:.1,at+.002);g.gain.exponentialRampToValueAtTime(.0005,at+.06);o.connect(g).connect(audio.destination);o.start(at);o.stop(at+.08);mine.nodes.push(o)}
  mine.timer=setTimeout(stopClicks,end+250);
};
// Japanese words with four moras, planned as on the vocal tract page.
const MORAS=[{kana:'ながさき',means:'Nagasaki',syllables:4,parts:['な','が','さ','き']},{kana:'にっぽん',means:'Japan',syllables:2,parts:['に','っ','ぽ','ん']},{kana:'とうきょう',means:'Tokyo',syllables:2,parts:['と','う','きょ','う']}];
function moras(){
  for(const m of MORAS){
    const ipa=Pronounce.japanese(m.kana)[0],made=WordPlan.graph(Pronounce.read(ipa,'ja'),m.kana,'ja'),long=Math.round(made.starts.at(-1)-made.starts[0]);
    const row=document.createElement('div');row.className='mora';
    row.innerHTML='<div><b lang="ja">'+m.kana+'</b> '+m.means+'<small>4 moras, '+m.syllables+' syllables</small></div><div class="bar" style="width:'+Math.min(100,long/9)+'%" aria-hidden="true">'+m.parts.map(p=>'<span lang="ja" style="flex:1">'+p+'</span>').join('')+'</div><span>'+long+' ms</span>';
    get('moras').append(row);
  }
}
let wide=0;
addEventListener('resize',()=>{if(innerWidth!==wide){wide=innerWidth;if(shown)draw();timing()}});
// What a language user can judge, with an address that brings the sentence back as it was heard.
get('feedback').append(Feedback.button(()=>{
  if(!shown||get('status').textContent)throw RangeError('Wait until the sentence is ready');
  if(state.prosody!==state.lang)throw RangeError('This mixes two languages on purpose. Choose '+NAME[state.lang]+' prosody to judge the model');
  const {lang,words,breaks,focus,question,after}=state;
  return {lang,name:NAME[lang],page:'gl10',sound:sound.settings(),item:{word:words.map((w,i)=>i===focus?'*'+w+'*':w).join(' ')+(question?'?':''),blind:false,
    replay:'gl10/index.html?'+new URLSearchParams({say:JSON.stringify({lang,words,breaks,focus,question,after})})}};
}));
// The sentence that such an address asks for. Anything unusual in it is refused.
async function replay(text){
  const {lang,words,breaks,focus,question,after}=JSON.parse(text),whole=(x,top)=>Number.isInteger(x)&&x>=0&&x<=top;
  if(!Object.hasOwn(NAME,lang)||!Array.isArray(words)||!words.length||words.some(w=>typeof w!=='string'||!w)||words.join(' ').length>90||!Array.isArray(breaks)||breaks.length!==words.length-1||breaks.some(b=>!whole(b,2))
    ||focus!==null&&!whole(focus,words.length-1)||typeof question!=='boolean'||!['join','keep'].includes(after))throw RangeError('This link does not hold a sentence');
  const i=Phrases.EXAMPLES[lang].findIndex(x=>x.words.join(' ')===words.join(' '));
  if(i>=0)return {...pick(lang,i),breaks,focus,question,after};
  if(BOOKS[lang]){say('Loading the '+NAME[lang]+' dictionary…');await load(lang)}
  return {lang,prosody:lang,words,sounds:Phrases.sounds(words,lang,BOOKS[lang]?.get()),breaks,example:null,focus,question,after};
}
timing();moras();
{
  const asked=new URLSearchParams(location.search).get('say'),usual=why=>update(pick('ko',0)).then(()=>{if(why)say(why)});
  if(asked)replay(asked).then(update).catch(e=>usual(e instanceof RangeError?e.message+'.':'This link could not be read.'));else usual();
}

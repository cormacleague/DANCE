'use strict';
const get=id=>document.getElementById(id), esc=s=>s.replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';'), signed=v=>(v<-.05?'−':v>.05?'+':'')+Math.abs(v).toFixed(1);
const MARKS=['·','|','‖'], KINDS=['no boundary','accentual phrase','intonational phrase'];
// The sentence as the person set it. The plan may add a boundary before the focus.
let state,shown,plain,cursor=0,ticket=0;
const sentences={}; // The last sentence of each language.
const pick=(lang,i)=>({lang,...structuredClone(Phrases.EXAMPLES[lang][i]),example:i,focus:null,question:false,after:'join'});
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
const sound=soundPanel({lab:'GL10',comparison:()=>shown&&shown.plan.focus!==null?'Without focus':'Flat pitch',
  note:'No listener has judged this voice.',
  flow:other=>(other&&plain?plain:shown).air.flow,frames:other=>(other&&plain?plain:shown).run.frames.map(f=>f.areas),
  melody:other=>other&&!plain?null:(other?plain:shown).tune,seek:t=>{cursor=t;needle()}});
const say=t=>{get('status').textContent=t};
// Work in steps, so the page can answer in between. A newer change replaces an older one.
const rest=()=>new Promise(done=>setTimeout(done,20));
async function update(next=state){
  const mine=++ticket;sound.stop();say('Working…');await rest();if(mine!==ticket)return;
  try{
    const now=solve(next);await rest();if(mine!==ticket)return;
    const bare=next.focus===null?null:solve({...next,focus:null});if(mine!==ticket)return;
    state=next;shown=now;plain=bare;sentences[state.lang]=state;cursor=0;say('');sound.stop();
  }catch(e){if(mine!==ticket)return;say(e.message+'.');if(!shown)return}
  controls();draw();
}
function controls(){
  const {words}=state,{breaks,focus}=shown.plan,L=Phrases.EXAMPLES[state.lang];
  get('language').value=state.lang;get('sentence').lang=state.lang;
  get('example').replaceChildren(...L.map((x,i)=>new Option(x.words.join(' '),i)),...(state.example===null?[new Option('Your sentence','own')]:[]));
  get('example').value=state.example??'own';get('kind').value=state.question?'1':'';get('after').value=state.after;
  get('afterRow').hidden=state.lang!=='ko';get('after').disabled=focus===null;
  const active=document.activeElement?.dataset.key,box=get('words');box.lang=state.lang;
  box.replaceChildren(...words.flatMap((w,i)=>{
    const b=document.createElement('button');b.type='button';b.className='word';b.textContent=w;b.dataset.key='w'+i;b.setAttribute('aria-pressed',focus===i);
    b.setAttribute('aria-label',w+(focus===i?', in focus. Select to remove the focus':'. Select to put it in focus'));
    b.onclick=()=>update({...state,focus:focus===i?null:i});
    if(i===words.length-1)return [b];
    const m=document.createElement('button'),own=state.breaks[i],real=breaks[i];m.type='button';m.className='mark';m.textContent=MARKS[real];m.dataset.key='m'+i;
    m.disabled=own!==real;m.title=own===real?KINDS[real][0].toUpperCase()+KINDS[real].slice(1)+'. Select to change':'Set by the focus';
    m.setAttribute('aria-label','Between '+w+' and '+words[i+1]+': '+KINDS[real]+(own===real?'. Select to change':', set by the focus'));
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
  h+='<text x="'+(box.left+4)+'" y="'+(box.top+2)+'">semitones</text>';
  const trace=(cellsOf,tuneOf,can,at)=>{let d='';cellsOf.forEach((c,k)=>{let pen=false;for(let t=Math.ceil(c.from);t<c.to;t+=4)if(can[t]){d+=(pen?'L':'M')+at(k,(t-c.from)/(c.to-c.from)).toFixed(1)+' '+y(tuneOf[t]).toFixed(1);pen=true}else pen=false;
    // Join voiced syllables that touch.
    const n=cellsOf[k+1];if(pen&&n&&can[Math.ceil(n.from)])d+='L'+at(k,1).toFixed(1)+' '+y(tuneOf[Math.ceil(n.from)]).toFixed(1)});return d};
  const at=(k,s)=>x(cells[k].from+s*(cells[k].to-cells[k].from));
  if(plan.focus!==null){const own=cells.filter(c=>c.word===plan.focus),a=x(own[0].from),b=x(own.at(-1).to);h+='<rect x="'+a+'" y="'+box.top+'" width="'+(b-a)+'" height="'+box.plot+'" fill="var(--hover)"/>'}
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
  get('wasKey').hidden=!plain;
  get('said').innerHTML=summary();
  get('table').tBodies[0].innerHTML=cells.map((c,k)=>'<tr><td>'+c.ipa+'</td><td>'+Math.round(c.to-c.from)+'</td><td>'+(plain?Math.round(plain.cells[k].to-plain.cells[k].from):'–')+'</td><td>'+(c.voiced?signed(c.low)+' to '+signed(c.high):'no voice')+'</td></tr>').join('');
}
function needle(){const n=get('needle');if(n&&shown){const t=Math.max(shown.cells[0].from,Math.min(shown.cells.at(-1).to,cursor));n.setAttribute('d',cursor?'M'+scale(t)+' '+box.top+'V'+(box.top+box.plot):'')}}
function summary(){
  const {plan,cells}=shown,means=state.example===null?'':'It means “'+esc(Phrases.EXAMPLES[state.lang][state.example].means)+'.” ',count=n=>['no','one','two','three','four','five','six','seven'][n]??n;
  const small=plan.phrases.length,big=plan.phrases.filter(p=>p.end===2).length;
  let s=means+'The sentence has '+count(small)+' accentual phrase'+(small===1?'':'s')+(big>1?' in '+count(big)+' intonational phrases':'')+'. ';
  if(plan.focus===null)return s+(plan.question?'Pitch rises at the end, as in a question.':'Pitch falls at the end.');
  const mine=cells.map((c,k)=>k).filter(k=>cells[k].word===plan.focus),span=list=>list.reduce((a,c)=>a+c.to-c.from,0),top=x=>Phrases.peak(x.plan,plan.focus,x.tune,x.air.can);
  const now=mine.map(k=>cells[k]),was=mine.map(k=>plain.cells[k]),grow=Math.round(100*(span(now)/span(was)-1)),lift=top(shown)-top(plain),name='<b lang="'+plan.lang+'">'+esc(plan.words[plan.focus])+'</b>';
  s+='In focus, '+name+' is '+grow+'% longer, and its highest pitch is '+(Math.abs(lift)<.15?'about the same':Math.abs(lift).toFixed(1)+' semitones '+(lift<0?'lower':'higher'))+'. ';
  if(plan.focus<plan.words.length-1)s+=plan.lang==='ko'&&plan.after==='keep'?'The words after it keep their own rises.':plan.question&&plan.lang==='fr'?'After it, pitch stays high and nearly flat.':'After it, pitch stays low and nearly flat.';
  return s;
}
get('language').onchange=()=>{const lang=get('language').value;get('sentence').value='';update(sentences[lang]??pick(lang,0))};
get('example').onchange=()=>{const v=get('example').value;if(v!=='own'){get('sentence').value='';update(pick(state.lang,+v))}};
get('kind').onchange=()=>update({...state,question:!!get('kind').value});
get('after').onchange=()=>update({...state,after:get('after').value});
get('plot').onclick=e=>{sound.stop();const r=get('plot').getBoundingClientRect(),c=shown.cells,w=+get('plot').getAttribute('viewBox').split(' ')[2],px=(e.clientX-r.left)*w/r.width;cursor=c[0].from+(px-box.left)*(c.at(-1).to-c[0].from)/(w-box.left-box.right);needle()};
let dictionary;
const lexique=()=>dictionary??=typeof Lexique!=='undefined'?Promise.resolve():new Promise((done,fail)=>{
  const s=document.createElement('script');s.src='../text/lexique.js?v=1';s.onload=done;s.onerror=()=>{dictionary=null;s.remove();fail(RangeError('The French dictionary did not load'))};document.head.append(s)});
get('typed').onsubmit=async e=>{
  e.preventDefault();const lang=get('language').value,text=get('sentence').value,{words,question}=Phrases.split(text);
  try{
    if(!words.length)throw RangeError('Type a sentence first');
    let sounds;
    if(lang==='fr'){say('Loading the French dictionary…');await lexique();if(get('language').value!==lang||get('sentence').value!==text)return;sounds=Phrases.frenchSounds(words,Lexique)}
    update({lang,words,sounds,breaks:Phrases.guess(words,lang),example:null,focus:null,question,after:'join'});
  }catch(e){say(e.message+'.')}
};
// What studies measured, and what the lab does.
const link=(url,text)=>'<a href="'+url+'">'+text+'</a>',FR=link('https://sunahjun.humspace.ucla.edu/pdf/Jun_Fougeron%20in%20Botinis.pdf','Jun and Fougeron, 2000'),DL=link('https://doi.org/10.21437/Interspeech.2004-296','Dohen and Lœvenbruck, 2004'),
  JL=link('https://www.isca-archive.org/icslp_1998/jun98_icslp.pdf','Jun and Lee, 1998'),JN=link('https://clok.uclan.ac.uk/15765/7/LP092_ms_revised6_upload.pdf','Jeon and Nolan, 2017'),KT=link('https://linguistics.ucla.edu/people/jun/ktobi/k-tobi.html','Jun, 2000');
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
timing();moras();update(pick('ko',0));

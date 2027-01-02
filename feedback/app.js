'use strict';
// The feedback page: words to judge without seeing them first, the log, and the thanks. See docs/feedback.md.
(()=>{
  const $=id=>document.getElementById(id),{make}=Feedback,HZ=135,ENGINES={pt:'PT-oral/1',vtl:VtlAudio.MODEL,pavane:PavaneVoice.MODEL};
  let lang='',list=[],at=0,items=[],heard,voiced,ask,who,context,source=null,turn=0;
  const graphs=new Map();
  const graph=([word,ipa])=>{const key=lang+word+ipa;if(!graphs.has(key))graphs.set(key,WordPlan.graph(Pronounce.read(ipa,lang),word,lang).graph);return graphs.get(key)};
  // The button and its voice. A new choice of voice stops the sound.
  const voice=VoiceSwitch.wire($('player'),()=>stop());
  function stop(){turn++;if(source){source.onended=null;source.stop();source.disconnect();source=null}$('hear').textContent='▶ Play the word';$('soundStatus').textContent=''}
  async function play(){
    if(source){stop();return}
    stop();const mine=turn,by=voice.now(),g=graph(list[at]);
    try{
      context??=new (window.AudioContext||window.webkitAudioContext)();const awake=context.resume(); // Phones allow sound only from the tap itself.
      $('soundStatus').textContent='Making the sound…';
      await TractJobs.ready(g);const run=TractJobs.build(g),tune=()=>DanceFlow.pitch(HZ,run.tune,run.air.flow.creak);
      const pcm=await(by==='pt'?TractJobs.render(run,HZ,()=>[run.areas(),tune(),run.air.flow]):TractJobs.render(run,HZ,()=>TractVoice.moving(run,tune()),by));
      await awake;if(mine!==turn)return;
      const buffer=context.createBuffer(1,pcm.length,DanceAudio.rate);buffer.copyToChannel(pcm,0);
      source=context.createBufferSource();source.buffer=buffer;source.connect(context.destination);source.onended=()=>stop();source.start();
      voiced=by;$('hear').textContent='■ Stop';$('soundStatus').textContent='';
    }catch{if(mine===turn){stop();$('soundStatus').textContent='This browser could not play the sound.'}}
  }
  const shuffled=a=>{const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b};
  // One word, still hidden.
  function word(){
    stop();heard=voiced=undefined;$('trial').hidden=$('guess').hidden=false;$('judge').hidden=$('done').hidden=$('report').hidden=true;
    $('heard').value='';$('heard').lang=lang;$('place').textContent='Word '+(at+1)+' of '+list.length;
  }
  function choose(l){
    lang=l;items=[];at=0;list=l?shuffled(FeedbackWords[l].words):[];$('language').value=l;
    if(l)word();else{stop();$('trial').hidden=$('done').hidden=$('report').hidden=true;$('place').textContent=''}
  }
  function reveal(answer){
    if(!voiced){$('soundStatus').textContent='Play the word first.';$('hear').focus();return}
    heard=answer;const [w,ipa]=list[at],b=make('b',{textContent:w});b.lang=lang;
    $('answer').replaceChildren('The word is ',b,' ['+ipa+'].',...(answer?[make('br'),'You heard “'+answer+'”. If a sound was missing or different, say so below.']:[]));$('guess').hidden=true;$('judge').hidden=false;$('wrong').textContent='';
    ask=Feedback.questions($('questions'));$('next').hidden=at===list.length-1;$('finish').textContent=at===list.length-1?'Finish':'Finish with this word';
    $('answer').tabIndex=-1;$('answer').focus();
  }
  $('guess').onsubmit=e=>{e.preventDefault();const t=$('heard').value.trim();if(!t){$('soundStatus').textContent='Type what you heard, or choose “I could not tell”.';$('heard').focus();return}reveal(t)};
  $('nothing').onclick=()=>reveal();
  // Keeps the answers about this word. A voice changed after the guess would not be the one that was judged, so the last one played counts.
  function keep(){
    try{
      const [w,ipa]=list[at],q=new URLSearchParams({lang,say:w,ipa});
      items.push({word:w,ipa,blind:true,...(heard&&{heard}),...ask(),replay:'gl04/index.html?'+q,engine:ENGINES[voiced]});return true;
    }catch(e){$('wrong').textContent=e.message+'.';return false}
  }
  $('judge').onsubmit=e=>{e.preventDefault();if(at===list.length-1){finish();return}if(keep()){at++;word();$('hear').focus()}};
  function finish(){
    if(!keep())return;
    stop();$('trial').hidden=true;$('done').hidden=false;$('place').textContent=items.length+(items.length===1?' word':' words')+' judged';$('whoWrong').textContent='';
    who=Feedback.about($('who'),FeedbackWords[lang].name);$('doneTitle').focus();
  }
  $('finish').onclick=finish;
  $('done').onsubmit=e=>{
    e.preventDefault();let person;
    try{person=who()}catch(err){$('whoWrong').textContent=err.message+'.';return}
    // A report has one voice, so words heard in another one are in a report of their own.
    const box=$('report');box.replaceChildren();
    for(const engine of new Set(items.map(x=>x.engine))){
      const part=make('div');box.append(part);
      Feedback.send(part,Feedback.report({lang,name:FeedbackWords[lang].name,page:'feedback',person,sound:{engine,hz:HZ},items:items.filter(x=>x.engine===engine).map(({engine,...x})=>x)}));
    }
    const again=make('button',{type:'button',textContent:'Start again'});again.onclick=()=>choose('');box.append(again);
    $('done').hidden=true;box.hidden=false;box.querySelector('a,button').focus();
  };
  $('hear').onclick=play;
  $('language').append(...Object.entries(FeedbackWords).map(([l,{name}])=>new Option(name,l)));
  $('language').onchange=()=>choose($('language').value);
  addEventListener('pagehide',stop);
  $('many').textContent=Object.keys(FeedbackWords).length;

  // The log, newest first. All of it is text that others wrote, so it only ever becomes text.
  function log(){
    if(!FeedbackLog.length){$('log').append(make('p',{textContent:'There are no reports yet. Yours could be the first.'}));return}
    const body=make('tbody');
    for(const r of [...FeedbackLog].reverse())for(const x of r.items){
      const w=make('b',{textContent:x.word});w.lang=r.language;
      const first=make('td',{},w,make('br'),FeedbackWords[r.language].name),said=make('td',{},Feedback.NATURAL[x.natural-1]+' natural.'+(x.blind?x.heard?' Heard “'+x.heard+'”.':' Could not tell the word.':'')+(x.off.length?' Off: '+x.off.map(o=>Feedback.OFF[o].toLowerCase()).join(', ')+'.':'')+(x.note?' “'+x.note+'”':''));
      const came=make('td',{},make('b',{textContent:Feedback.STATUS[x.status]}),x.reply?'. '+x.reply+' ':'');
      if(x.link)came.append(make('a',{href:x.link,textContent:'See the change'}));
      const from=make('td',{},Feedback.SPEAKER[r.speaker].replace(/^I /,'').replace(/^./,c=>c.toUpperCase())+(r.dialect?' ('+r.dialect+')':'')+(r.author?', DANCE’s author':'')+', '+r.date);
      if(r.issue)from.append(make('br'),make('a',{href:'https://github.com/cormacleague/DANCE/issues/'+r.issue,textContent:'Report '+r.issue}));
      body.append(make('tr',{},first,said,came,from));
    }
    $('log').append(make('div',{className:'scroll',tabIndex:0},make('table',{},make('thead',{},make('tr',{},...['Word','What they said','What came of it','Who'].map(t=>make('th',{textContent:t})))),body)));
  }
  function thanks(){
    const people=new Map();
    for(const r of FeedbackLog)if(r.credit){if(!people.has(r.credit))people.set(r.credit,new Set());people.get(r.credit).add(FeedbackWords[r.language].name)}
    const quiet=FeedbackLog.filter(r=>!r.credit&&!r.author).length;
    $('thanks').append(make('p',{textContent:people.size?'These people listened and told us what they heard:':'Everyone who sends a report and wants to be named is thanked here.'}));
    if(people.size)$('thanks').append(make('ul',{},...[...people].sort((a,b)=>a[0].localeCompare(b[0])).map(([n,l])=>make('li',{},make('b',{textContent:n}),' for '+[...l].join(', ')))));
    if(quiet)$('thanks').append(make('p',{textContent:'We also thank the senders of '+(quiet===1?'one report':quiet+' reports')+' without a name.'}));
  }
  log();thanks();
  const asked=new URLSearchParams(location.search).get('lang');if(Object.hasOwn(FeedbackWords,asked??''))choose(asked);
})();

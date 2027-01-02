'use strict';
// Minimal Pair Bench: one word, two choices, and a score at the end. The next word is made while the listener thinks, so no voice gives itself away by being slow.
(()=>{
  const $=id=>document.getElementById(id),HZ=135,PAUSE=450,NAMES={pavane:'PAVANE',pt:'Pink Trombone',vtl:'VocalTractLab'},choices=[...document.querySelectorAll('.choice')];
  let context,source,lang,voice,pairs,trials,answers,at,since=0,turn=0;
  for(const [code,l] of Object.entries(MinimalPairs)){const o=document.createElement('option');o.value=code;o.textContent=l.name;$('language').append(o)}
  const random=()=>crypto.getRandomValues(new Uint32Array(1))[0]/2**32;
  const word=(p,side)=>({text:p[1+3*side],say:p[2+3*side],ipa:p[3+3*side]});
  const show=(box,w)=>{box.lang=lang;box.textContent=w.text;if(w.say){const s=document.createElement('small');s.textContent=w.say;box.append(s)}};
  // The loudest 40 ms is the same in every word and voice.
  function level(pcm){
    let top=0,peak=0;for(const v of pcm)peak=Math.max(peak,Math.abs(v));
    for(let i=0;i+1764<=pcm.length;i+=441){let x=0;for(let k=i;k<i+1764;k++)x+=pcm[k]**2;top=Math.max(top,x/1764)}
    if(!(peak>0))throw Error('Silent');
    return Math.min(.12/Math.sqrt(top),.95/peak);
  }
  async function make(ipa,l,v){
    const {graph}=WordPlan.graph(Pronounce.read(ipa,l),ipa,l);await TractJobs.ready(graph);
    const r=TractJobs.build(graph),tune=DanceFlow.pitch(HZ,r.tune,r.air.flow.creak);
    const pcm=v==='pt'?await TractJobs.render(r,HZ,()=>[r.areas(),tune,r.air.flow]):await VoiceSwitch.sing(v,TractVoice.moving(r,tune),HZ),gain=level(pcm);
    return pcm.map(x=>x*gain);
  }
  const made=new Map();
  function sound(ipa,l=lang,v=voice){
    const key=[l,v,ipa].join();
    if(!made.has(key)){const p=make(ipa,l,v);p.catch(()=>made.delete(key));made.set(key,p)}
    return made.get(key);
  }
  function quiet(){if(source){source.onended=null;source.stop();source=null}}
  async function play(pcm){
    quiet();context??=new AudioContext();await context.resume();
    const buffer=context.createBuffer(1,pcm.length,DanceAudio.rate);buffer.copyToChannel(pcm,0);
    source=context.createBufferSource();source.buffer=buffer;source.connect(context.destination);source.start();
  }
  const view=name=>{for(const id of ['setup','trial','result'])$(id).hidden=id!==name};
  const length=()=>{const n=2*MinimalPairs[$('language').value].pairs.length;$('length').textContent=n+' words, about '+Math.max(1,Math.round(n*4.5/60))+' minute'+(n*4.5/60<1.5?'':'s')};
  const wake=()=>{context??=new AudioContext();return context.resume()}; // Browsers ask for a click before the first sound.

  function start(){
    turn++;quiet();wake();made.clear();
    lang=$('language').value;pairs=MinimalPairs[lang].pairs;voice=$('voice').value||Object.keys(NAMES)[Math.floor(random()*3)];
    trials=PairBench.order(pairs,random);answers=[];at=0;view('trial');$('ask').focus();next();
  }
  async function next(){
    const mine=++turn,t=trials[at],p=pairs[t.pair];
    $('count').textContent='Word '+(at+1)+' of '+trials.length;$('progress').max=trials.length;$('progress').value=at;
    $('status').textContent='';$('again').hidden=true;
    choices.forEach((b,i)=>{b.disabled=true;b.classList.remove('picked');b.side=t.flip?1-i:i;show(b,word(p,b.side))});
    const slow=setTimeout(()=>{if(mine===turn)$('status').textContent='Making the sound…'},600);
    try{
      const [pcm]=await Promise.all([sound(word(p,t.side).ipa),new Promise(r=>setTimeout(r,PAUSE))]);if(mine!==turn)return;
      await play(pcm);if(mine!==turn)return;
      $('status').textContent='';since=performance.now();for(const b of choices)b.disabled=false;
      const later=trials[at+1];if(later)sound(word(pairs[later.pair],later.side).ipa).catch(()=>{});
    }catch{if(mine===turn){$('status').textContent='This sound could not be made.';$('again').hidden=false}}
    finally{clearTimeout(slow)}
  }
  function answer(b){
    if(b.disabled||$('trial').hidden)return;
    const t=trials[at];answers.push({...t,chosen:b.side,ms:Math.round(performance.now()-since)});
    for(const c of choices)c.disabled=true;b.classList.add('picked');
    const mine=++turn;at++;
    setTimeout(()=>{if(mine===turn)at<trials.length?next():finish()},250);
  }
  const signed=n=>n===null?'–':String(n).replace('-','−');
  function finish(){
    turn++;quiet();view('result');
    const s=PairBench.score(pairs,answers),whole=answers.length===trials.length;
    $('resultTitle').textContent=MinimalPairs[lang].name+', '+NAMES[voice];
    $('score').textContent=signed(s.score);$('right').textContent=answers.length?(s.total?s.right+' of '+s.total+' right':'No answers that count in the score')+(whole?'':'. You stopped after '+answers.length+' of '+trials.length+' words'):'No answers yet';
    $('rows').replaceChildren(...s.rows.map(r=>{const tr=document.createElement('tr');[r.name+(r.apart?'*':''),r.right+' of '+r.total,signed(r.score)].forEach((x,i)=>{const c=document.createElement(i?'td':'th');if(!i)c.scope='row';c.textContent=x;tr.append(c)});return tr}));
    $('apart').hidden=!s.rows.some(r=>r.apart);$('missedBox').hidden=!s.missed.length;$('save').disabled=!answers.length;$('resultStatus').textContent='';
    $('missed').replaceChildren(...s.missed.map(a=>{
      const li=document.createElement('li'),say=t=>{const x=document.createElement('span');x.textContent=t;return x};
      const button=side=>{const w=word(pairs[a.pair],side),b=document.createElement('button');b.type='button';b.append('▶ ');const x=document.createElement('b');x.lang=lang;x.textContent=w.text;b.append(x,' ['+w.ipa+']');
        b.onclick=async()=>{const mine=++turn;try{const pcm=await sound(w.ipa);if(mine===turn)await play(pcm)}catch{$('resultStatus').textContent='This sound could not be made.'}};return b};
      li.append(button(a.side),say('heard as'),button(a.chosen));return li;
    }));
    $('resultTitle').focus();
  }
  function save(){
    const head=['n','language','voice','differs','played','ipa_played','other','ipa_other','chosen','right','ms'];
    const rows=answers.map((a,i)=>{const p=pairs[a.pair],w=word(p,a.side),o=word(p,1-a.side);return [i+1,lang,voice,p[0],w.text,w.ipa,o.text,o.ipa,word(p,a.chosen).text,+(a.chosen===a.side),a.ms]});
    const url=URL.createObjectURL(new Blob([[head,...rows].map(r=>r.join('\t')).join('\n')+'\n'],{type:'text/tab-separated-values'})),link=document.createElement('a');
    link.href=url;link.download=['minimal-pairs',lang,voice].join('-')+'.tsv';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  $('language').onchange=length;$('start').onclick=start;$('stop').onclick=finish;$('save').onclick=save;$('again').onclick=next;
  $('restart').onclick=()=>{turn++;quiet();view('setup');$('start').focus()};
  // Always the same voice, so that it does not tell which one was drawn.
  $('try').onclick=async()=>{const mine=++turn;wake();$('setupStatus').textContent='';try{const pcm=await sound('ma.ma','en','pt');if(mine===turn)await play(pcm)}catch{$('setupStatus').textContent='This sound could not be made.'}};
  for(const b of choices)b.onclick=()=>answer(b);
  addEventListener('keydown',e=>{if($('trial').hidden||e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;const i=['1','2'].indexOf(e.key);if(i>=0){e.preventDefault();answer(choices[i])}});
  addEventListener('pagehide',()=>{turn++;quiet()});length();
})();

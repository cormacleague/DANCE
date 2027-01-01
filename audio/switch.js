'use strict';
// The choice between the three voices, wherever there is a player. PAVANE, DANCE's own, is first in the list. Pink Trombone is the default, because it is the fastest.
// A voice that someone picks is remembered in the browser, and the other pages start with it.
// The switch is a small button at the right end of the navigation bar. It has the color and the name of the voice, and opens the list.
// Once the bar has scrolled away, a shorter one stays in the corner of the window, so the voice is always in sight and in reach.
// `host` holds the Play button. The data-voice of both sets their colors (audio/switch.css).
const VoiceSwitch=(()=>{
  const DEFAULT='pt',KEY='dance-voice';
  const NAMES={pavane:['PAVANE','PAVANE'],pt:['Pink Trombone','PT'],vtl:['VocalTractLab','VTL']};
  const html=`<button type="button" class="voice-now" aria-expanded="false" aria-controls="voiceList"><span class="voice-name"></span><span class="voice-short"></span></button>
    <div id="voiceList" hidden><fieldset class="voices"><legend>Voice</legend>
    ${Object.entries(NAMES).map(([v,[name]])=>`<label><input type="radio" name="voice" value="${v}"><span>${name}${v==='pavane'?' <small>in development</small>':''}</span></label>`).join('')}</fieldset>
    <a href="../voices/index.html">About the voices</a></div>`;
  // The voice to start with. Storage can be blocked, and then every page starts with the default.
  function usual(){
    try{const v=localStorage.getItem(KEY);if(['pavane','pt','vtl'].includes(v))return v}catch{}
    return DEFAULT;
  }
  // The button and its list, in the navigation bar.
  function corner(){
    const bar=document.querySelector('.lab-bar'),box=document.createElement('div');
    box.className='voice-corner';box.innerHTML=html;
    const symbol=bar.querySelector('.signature');if(symbol)symbol.before(box);else bar.append(box);
    const button=box.querySelector('.voice-now'),list=box.querySelector('#voiceList'),opened=()=>!list.hidden;
    const open=yes=>{list.hidden=!yes;button.setAttribute('aria-expanded',yes)};
    const close=()=>{open(false);button.focus({preventScroll:true})};
    button.onclick=()=>{
      open(!opened());
      if(opened())box.querySelector(':checked')?.focus({preventScroll:true});
    };
    // A click on a name closes the list. The arrow keys move through it, so they leave it open.
    list.addEventListener('click',e=>{if(e.detail&&e.target.closest('label'))setTimeout(close)});
    box.addEventListener('keydown',e=>{if(opened()&&(e.key==='Escape'||e.key==='Enter'&&e.target.matches('input'))){e.preventDefault();e.stopPropagation();close()}});
    for(const event of ['pointerdown','focusin'])document.addEventListener(event,e=>{if(!box.contains(e.target))open(false)});
    new IntersectionObserver(([e])=>{box.classList.toggle('away',!e.isIntersecting)}).observe(bar);
    return box;
  }
  function wire(host,change){
    const box=corner(),choice=box.querySelector('.voices'),now=()=>host.dataset.voice;
    const set=v=>{
      const [name,short]=NAMES[v];
      host.dataset.voice=box.dataset.voice=v;choice.querySelector('[value='+v+']').checked=true;
      box.querySelector('.voice-name').textContent=name;box.querySelector('.voice-short').textContent=short;
      box.querySelector('.voice-now').setAttribute('aria-label','Voice: '+name);
    };
    choice.onchange=e=>{set(e.target.value);try{localStorage.setItem(KEY,e.target.value)}catch{}change?.()};
    set(usual());
    return {now,set};
  }
  // The sound of `input` (gl04/voice.js) in a voice other than Pink Trombone, which the pages make themselves.
  // `base` is the pitch chosen on the page, before any tune. PAVANE picks its voice by it.
  const sing=(voice,input,base)=>(voice==='pavane'?PavaneVoice:VtlAudio).sing(input,base);
  return {wire,sing,usual};
})();

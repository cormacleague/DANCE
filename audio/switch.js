'use strict';
// The choice between the three voices, wherever there is a player. PAVANE, DANCE's own, is first in the list. Pink Trombone is the default, because it is the fastest.
// A voice that someone picks is remembered in the browser, and the other pages start with it.
// The switch is a small button at the right end of the navigation bar, as large as the symbol beside it. It shows the logo of the voice and opens the list.
// Once the bar has scrolled away, the button stays in the corner of the window, so the voice is always in sight and in reach.
// `host` holds the Play button. The data-voice of both sets their colors (audio/switch.css).
const VoiceSwitch=(()=>{
  const DEFAULT='pt',KEY='dance-voice';
  const NAMES={pavane:'PAVANE',pt:'Pink Trombone',vtl:'VocalTractLab'};
  // Drawn by brand/make.cjs.
  const marks=/*marks*/{spindle:'<svg class="symbol" viewBox="0 0 113 100" aria-hidden="true"><g fill="none" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="56" cy="78" rx="22.44" ry="6.06" stroke="var(--logo-dot)" stroke-width="2.6"/><ellipse cx="56" cy="64" rx="35.33" ry="9.54" stroke="var(--logo-dot)" stroke-width="2.6"/><ellipse cx="56" cy="36" rx="35.33" ry="9.54" stroke="var(--logo-dot)" stroke-width="2.6"/><ellipse cx="56" cy="22" rx="22.44" ry="6.06" stroke="var(--logo-dot)" stroke-width="2.6"/><path d="M44 92H68M44 8H68" stroke="var(--logo-wall)" stroke-width="9"/><ellipse cx="56" cy="50" rx="44" ry="11.88" stroke="var(--logo-tongue)" stroke-width="8"/></g></svg>',
    pavane:'<svg class="symbol" viewBox="0 0 113 100" aria-hidden="true"><g fill="none" stroke-linecap="round" stroke-linejoin="round"><path stroke="var(--logo-ring)" d="M43 92C43 90.06 48.82 88.49 56 88.49 63.18 88.49 69 90.06 69 92" stroke-width="2.2"/><path stroke="var(--logo-ring)" stroke-width="2.2" d="M33.56 78C33.56 74.65 43.61 71.94 56 71.94 68.39 71.94 78.44 74.65 78.44 78"/><path stroke="var(--logo-ring)" stroke-width="2.2" d="M20.67 64C20.67 58.73 36.48 54.46 56 54.46 75.52 54.46 91.33 58.73 91.33 64"/><path stroke="var(--logo-ring)" stroke-width="2.2" d="M20.67 36C20.67 30.73 36.48 26.46 56 26.46 75.52 26.46 91.33 30.73 91.33 36"/><path stroke="var(--logo-ring)" stroke-width="2.2" d="M33.56 22C33.56 18.65 43.61 15.94 56 15.94 68.39 15.94 78.44 18.65 78.44 22"/><path stroke="var(--logo-ring)" d="M43 8C43 6.06 48.82 4.49 56 4.49 63.18 4.49 69 6.06 69 8" stroke-width="2.2"/><path stroke="var(--logo-tongue)" stroke-width="6" d="M12 50C12 43.44 31.7 38.12 56 38.12 80.3 38.12 100 43.44 100 50"/><path d="M45 80L45 25.5M45 25.5C45 25.5 52.5 25.5 52.5 25.5 59.96 25.5 66 31.54 66 39 66 46.46 59.96 52.5 52.5 52.5 52.5 52.5 45 52.5 45 52.5" stroke="var(--logo-paper)" stroke-width="17.5"/><path d="M45 25.5C45 25.5 52.5 25.5 52.5 25.5 59.96 25.5 66 31.54 66 39 66 46.46 59.96 52.5 52.5 52.5 52.5 52.5 45 52.5 45 52.5" stroke="var(--logo-wall)" stroke-width="9.5"/><path stroke="var(--logo-wall)" d="M45 25.5L45 80" stroke-width="13.5"/><path stroke="var(--logo-ring)" d="M43 92C43 93.94 48.82 95.51 56 95.51 63.18 95.51 69 93.94 69 92" stroke-width="2.2"/><path stroke="var(--logo-ring)" stroke-width="2.2" d="M33.56 78C33.56 81.35 43.61 84.06 56 84.06 68.39 84.06 78.44 81.35 78.44 78"/><path stroke="var(--logo-ring)" stroke-width="2.2" d="M20.67 64C20.67 69.27 36.48 73.54 56 73.54 75.52 73.54 91.33 69.27 91.33 64"/><path stroke="var(--logo-ring)" stroke-width="2.2" d="M20.67 36C20.67 41.27 36.48 45.54 56 45.54 75.52 45.54 91.33 41.27 91.33 36"/><path stroke="var(--logo-ring)" stroke-width="2.2" d="M33.56 22C33.56 25.35 43.61 28.06 56 28.06 68.39 28.06 78.44 25.35 78.44 22"/><path stroke="var(--logo-ring)" d="M43 8C43 9.94 48.82 11.51 56 11.51 63.18 11.51 69 9.94 69 8" stroke-width="2.2"/><path stroke="var(--logo-tongue)" stroke-width="6" d="M12 50C12 56.56 31.7 61.88 56 61.88 80.3 61.88 100 56.56 100 50"/></g><circle cx="62.65" cy="30.1" r="10.1" fill="var(--logo-paper)"/><circle cx="62.65" cy="30.1" r="7.5" fill="var(--logo-dot)"/></svg>'}/*end*/;
  const html=`<button type="button" class="voice-now" aria-expanded="false" aria-controls="voiceList"></button>
    <div id="voiceList" hidden><fieldset class="voices"><legend>Voice</legend>
    ${Object.entries(NAMES).map(([v,name])=>`<label><input type="radio" name="voice" value="${v}"><span>${name}${v==='pavane'?' <small>in development</small>':''}</span></label>`).join('')}</fieldset>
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
      const label='Voice: '+NAMES[v],button=box.querySelector('.voice-now');
      host.dataset.voice=box.dataset.voice=v;choice.querySelector('[value='+v+']').checked=true;
      button.innerHTML=marks[v]??marks.spindle;button.title=label;button.setAttribute('aria-label',label);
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

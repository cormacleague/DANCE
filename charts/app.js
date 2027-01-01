'use strict';
// One language at a time: its vowels, consonants and tones, from charts/data.js. The address keeps the choice, as in #fi.
(()=>{
  const $=id=>document.getElementById(id),K=ChartSounds,el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e};
  const sentence=s=>s[0].toUpperCase()+s.slice(1);
  let lang='en',now=null; // The sound shown: {kind, base, items, item}. `items` are its lengths, each [sound, word, IPA].
  const runs=new Map(),made=new Map();
  function run(of){ // The finished run of the sound itself, or of its word.
    const key=lang+of+now.kind+now.item[0];if(runs.has(key))return runs.get(key);
    const [sound,word,ipa,ends]=now.item,list=of==='word'?Pronounce.read(ipa,lang):K.show(lang,LanguageSounds[lang],now.kind,sound,ends),graph=K.graph(lang,list,of==='word'?word:sound);
    const r=TractRun.open(TractRun.pack(TractRun.build(graph)),graph);runs.set(key,r);if(runs.size>12)runs.delete(runs.keys().next().value);return r;
  }
  const sound=soundPanel({lab:'charts',comparison:()=>now?'In “'+now.item[1]+'”':'In a word',note:'Voicing and noise follow estimated air pressure. No language user or expert has judged the sounds.',
    voices(other,hz){const r=run(other?'word':'sound');return TractVoice.moving(r,DanceFlow.pitch(hz,r.tune,r.air.flow.creak))},
    render(other,hz){const r=run(other?'word':'sound');return DanceAudio.render(r.areas(),DanceFlow.pitch(hz,r.tune,r.air.flow.creak),r.air.flow)}});
  const mark=()=>{for(const b of document.querySelectorAll('[data-sound]'))b.setAttribute('aria-pressed',!!now&&b.dataset.sound===now.kind+now.base)};
  const buttons=new Map();
  function button(kind,base,items,label,name){
    const b=el('button',label);b.type='button';b.title=sentence(name);b.setAttribute('aria-label',label+', '+name);b.dataset.sound=kind+base;
    const what={kind,base,items,item:items[0],name};buttons.set(kind+base,what);
    b.onclick=()=>{choose({...what});$('hear').click()};return b;
  }
  function choose(what){
    now=what;sound.stop();mark();
    const [s,word,ipa]=now.item,{kind}=now;
    $('symbol').textContent=kind==='t'?K.tone(s).mark:shown(s);$('name').textContent=sentence(now.name);
    $('lengths').replaceChildren(...(now.items.length>1?now.items:[]).map(item=>{const b=el('button',K.LENGTHS[K.vowel(item[0]).long]);b.type='button';b.setAttribute('aria-pressed',item===now.item);b.onclick=()=>{choose({...now,item});$('lengths').querySelector('[aria-pressed=true]').focus();$('hear').click()};return b}));
    const w=el('b',word),a=el('a','Open in Vocal Tract →');w.lang=lang;a.href='../gl04/index.html?lang='+lang+'&say='+encodeURIComponent(word);
    $('word').replaceChildren('As in ',w,' ',el('span','['+ipa+']'),' · ',a);
    $('origin').replaceChildren(...origin());picture();
  }
  function origin(){
    const s=now.item[0];if(now.kind==='t')return ['On a long vowel.'];if(now.kind==='g')return ['The tongue and lips move from the first vowel to the second.'];
    if(now.kind==='c')return ['Shape from the ',link('consonant chart','../gl09/index.html'),'.'+(now.item[3]?' It only ends syllables here.':'')];
    const v=K.vowel(s);if(v.kind==='syllabic')return ['A consonant that makes a syllable without a vowel.'+(lang==='shi'?' It is played after another consonant, between two [a].':'')];
    const o=K.origin(lang,v.symbol,v.long),hz=o.reference?'F1 '+Math.round(o.reference[0])+' Hz, F2 '+Math.round(o.reference[1])+' Hz':'';
    const quiet=v.kind==='whispered'?' Whispered between voiceless consonants, so it is played in [k'+s+'ta].':'';
    return o.own&&/^our value$/.test(o.source)?['Our own value for this language, not from measurements: '+hz+'.'+quiet]:o.own?['Fitted to speakers of the language: '+hz+' ('+o.source+').'+quiet]:['Not fitted to this language. The posture is from the ',link('general vowel chart','../gl08/index.html'),hz?', set from '+hz+(o.source?' ('+o.source+').':'.'):'.'];
  }
  const shown=s=>s.replace(' ','').replace(/([ʷˤ])\u0329/,'\u0329$1'); // The mark goes under the letter.
  const link=(text,href)=>{const a=el('a',text);a.href=href;return a};
  function picture(){
    const s=now.item[0],v=now.kind==='v'&&K.vowel(s);
    if(v&&v.kind!=='syllabic'){const {posture}=K.origin(lang,v.symbol,v.long);tractView($('tract'),Geometry.shape(posture),posture,undefined,undefined,{nose:v.kind==='nasal'?1:0});return}
    const r=run('sound'),t=now.kind==='c'||v?r.tight:Math.round(r.last/2);
    tractView($('tract'),r.frame(t),r.posture(t),r.frame(0),now.kind==='c'?'Dashed: the vowel':'Dashed: the start');
  }
  // --- Vowels ---
  const heights={'close':9,'near-close':22.5,'close-mid':36,'mid':49.5,'open-mid':63,'near-open':76.5,'open':90},places={front:0,'near-front':.22,central:.5,'near-back':.8,back:1};
  const left=y=>27+25*(y-9)/81,RIGHT=86,across=(y,u)=>left(y)+u*(RIGHT-left(y));
  function vowels(list){
    const groups=new Map();for(const item of list){const b=K.vowel(item[0]).symbol;if(!groups.has(b))groups.set(b,[]);groups.get(b).push(item)}
    for(const g of groups.values())g.sort((a,b)=>K.vowel(a[0]).long-K.vowel(b[0]).long);
    const box=$('chart');let html='<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><g fill="none" stroke="var(--grid)" stroke-width="1.5">';
    for(const h of ['close','close-mid','open-mid','open']){const y=heights[h];html+='<path vector-effect="non-scaling-stroke" d="M'+left(y)+' '+y+'H'+RIGHT+'"/>'}
    for(const u of [0,.5,1])html+='<path vector-effect="non-scaling-stroke" d="M'+across(9,u)+' 9L'+across(90,u)+' 90"/>';
    box.innerHTML=html+'</g></svg>'+[['close','Close'],['close-mid','Close-mid'],['open-mid','Open-mid'],['open','Open']].map(([h,t])=>'<i style="left:0;top:'+heights[h]+'%">'+t+'</i>').join('');
    const rest={nasal:[],whispered:[],breathy:[],tip:[],syllabic:[]},plain=[...groups].filter(([b])=>K.vowel(b).kind==='plain');
    for(const [b,items] of groups){
      const v=K.vowel(b),x=button('v',b,items,shown(items.length>1||!v.at?b:items[0][0]),v.name);if(v.kind!=='plain'){rest[v.kind].push(x);continue}
      const y=heights[v.at.height],mate=plain.find(([o])=>o!==b&&K.vowel(o).at.height===v.at.height&&K.vowel(o).at.back===v.at.back);
      x.style.left='calc('+across(y,places[v.at.back])+'% '+(mate?v.at.rounded?'+ var(--pair)':'- var(--pair)':'+ 0px')+')';x.style.top=y+'%';box.append(x);
    }
    return rest;
  }
  // --- Consonants ---
  function consonants(list){
    const all=list.map(item=>({item,...K.consonant(item[0])})),cols=K.PLACES.filter(p=>all.some(c=>c.place===p)),t=$('table'),head=el('tr');
    const voiced=c=>/voiced/.test(c.name)&&!/^voiceless/.test(c.name)&&!/voiceless/.test(c.name)?1:0,marks=c=>c.symbol.replace(/\u0361.|[\u032a]/g,'').length;
    head.append(el('th'),...cols.map(p=>{const h=el('th',sentence(p));h.scope='col';return h}));
    const body=el('tbody'),top=el('thead');top.append(head);
    for(const m of K.MANNERS){const own=all.filter(c=>c.manner===m);if(!own.length)continue;
      const tr=el('tr'),h=el('th',m==='tap or flap'?'Tap':m==='lateral approximant'?'Lateral':sentence(m));h.scope='row';tr.append(h);
      for(const p of cols){const td=el('td'),d=el('div');d.append(...own.filter(c=>c.place===p).sort((a,b)=>voiced(a)-voiced(b)||marks(a)-marks(b)).map(c=>button('c',c.symbol,[c.item],c.symbol,c.name)));td.append(d);tr.append(td)}
      body.append(tr);
    }
    t.replaceChildren(top,body);
  }
  // --- Symmetry, by phonemes. The ranking is made once, when it is first needed ---
  let ranks=null;
  function symmetry(id,name){
    ranks??=SymmetryView.ranking();const x=ranks.find(y=>y.id===id),p=SymmetryView.points;
    $('evenTitle').textContent='How symmetrical the sounds of '+name+' are: '+p(x.value)+' of 100';
    $('even').textContent='Rank '+x.rank+' of '+ranks.length+' languages, where 1 is the most symmetrical. This counts phonemes, the sounds that tell words apart. With every sound on the chart, the score is '+p(x.phones.score)+'.';
    $('grids').replaceChildren(...SymmetryView.grids(x.phonemes));$('ranked').href='../gl12/index.html#'+id;$('folded').href='../gl11/index.html#'+id;
  }
  // *Italics* and [text](address) are the only marks in text/sources.js.
  function rich(text){
    const out=el('dd');
    for(const part of text.split(/(\[[^\]]+\]\([^)\s]+\)|\*[^*]+\*)/)){const a=/^\[([^\]]+)\]\((\S+)\)$/.exec(part),i=/^\*(.+)\*$/.exec(part);out.append(a?link(a[1],a[2]):i?el('i',i[1]):part)}
    return out;
  }
  function open(id,note){
    lang=id;const S=LanguageSounds[id],about=LanguageSources[id];buttons.clear();$('language').value=id;$('voice').textContent=about.voice;
    const rest=vowels(S.v),more=[['Gliding',S.g.map(x=>button('g',x[0],[x],x[0].replace(' ',''),'gliding vowel'))],['Nasal',rest.nasal],['Whispered',rest.whispered],['Breathy',rest.breathy],['Tongue tip',rest.tip],['Syllables',rest.syllabic],
      ['Tones',S.t.map(x=>{const t=K.tone(x[0]);return button('t',x[0],[x],t.mark+' '+t.name.replace(' tone',''),t.name)})]];
    $('more').replaceChildren(...more.filter(([,b])=>b.length).map(([name,b])=>{const d=el('div');d.setAttribute('role','group');d.setAttribute('aria-label',name);d.append(el('span',name),...b);return d}));
    consonants(S.c);symmetry(id,S.name);
    $('basisTitle').textContent='What the '+S.name+' model is based on';
    $('basis').replaceChildren(...[...about.rows,['Our own choices',about.ours]].flatMap(([t,d])=>[el('dt',t),rich(d)]));
    const first=buttons.get('v'+K.vowel(S.v[0][0]).symbol);choose({...first});
    if(note)history.replaceState(null,'','#'+id);
  }
  const plain=x=>x[1].name.replace(/’/g,''); // K’iche’ sorts as Kiche
  for(const [id,{name}] of Object.entries(LanguageSounds).sort((a,b)=>plain(a).localeCompare(plain(b),'en')))$('language').add(new Option(name,id));
  $('language').onchange=()=>open($('language').value,true);
  const fromAddress=()=>{const h=location.hash.slice(1);open(Object.hasOwn(LanguageSounds,h)?h:'en')};
  addEventListener('hashchange',fromAddress);fromAddress();
})();

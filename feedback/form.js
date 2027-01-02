'use strict';
// Questions for people who know a language, and the report that their answers make. The feedback page, the vocal tract page, and
// Prosody Studio share them. Nothing is sent from here: the report opens as a GitHub issue, which the person reads and sends.
// See docs/feedback.md.
const Feedback=(()=>{
  const FORMAT='DANCE-feedback/1',NEW='https://github.com/cormacleague/DANCE/issues/new',LONGEST=6000; // GitHub refuses very long addresses.
  const SPEAKER={native:'I grew up with it',learner:'I learned it later',expert:'I study or teach it'};
  const OFF={vowel:'A vowel',consonant:'A consonant',stress:'The stress',pitch:'The tone or melody',length:'The length or rhythm',other:'Something else'};
  const NATURAL=['Not at all','A little','Somewhat','Mostly','Very'];
  const STATUS={new:'New',confirmed:'Confirmed by a second person',changed:'Changed',kept:'Not changed'};
  const MAX={word:90,ipa:200,heard:90,note:500,dialect:80,credit:80,replay:1500};
  let count=0;
  const make=(tag,props={},...inside)=>{const e=Object.assign(document.createElement(tag),props);e.append(...inside);return e};
  const choices=(name,type,all)=>Object.entries(all).map(([value,text])=>make('label',{},make('input',{type,name,value}),' '+text));
  const group=(legend,...inside)=>make('fieldset',{},make('legend',{textContent:legend}),...inside);

  // How one word or sentence sounds.
  function questions(host){
    const id='fq'+ ++count,note=make('textarea',{rows:2,maxLength:MAX.note}),first=group('How natural does it sound?',make('div',{className:'scale'},...choices(id+'n','radio',Object.fromEntries(NATURAL.map((t,i)=>[i+1,t])))));
    host.replaceChildren(first,group('What is off? Leave it empty if nothing is.',make('div',{className:'scale'},...choices(id+'o','checkbox',OFF))),
      make('label',{className:'tall'},'What would make it better? (optional, in any language)',note));
    return ()=>{
      const natural=+host.querySelector('[name='+id+'n]:checked')?.value;
      if(!natural){first.querySelector('input').focus();throw RangeError('Choose how natural it sounds')}
      return {natural,off:[...host.querySelectorAll('[name='+id+'o]:checked')].map(x=>x.value),...(note.value.trim()&&{note:note.value.trim()})};
    };
  }
  // Who is answering. None of it says who the person is, unless they want to be thanked by name.
  function about(host,language){
    const id='fa'+ ++count,dialect=make('input',{maxLength:MAX.dialect,autocomplete:'off'}),credit=make('input',{maxLength:MAX.credit,autocomplete:'off'}),
      off=make('input',{type:'checkbox',name:id+'u'}),thanked=make('label',{className:'tall'},'Your name, if you want to be thanked on the site (optional)',credit),
      know=group('How do you know '+language+'?',make('div',{className:'scale'},...choices(id,'radio',SPEAKER)));
    host.replaceChildren(know,make('label',{className:'tall'},'Your dialect or region (optional)',dialect),
      thanked,make('div',{className:'scale'},make('label',{},off,' Keep my report off the DANCE website')),make('p',{className:'hint',textContent:'It will still be public on GitHub, with your GitHub name.'}));
    off.onchange=()=>{thanked.hidden=off.checked}; // The thanks are on the site, so a report that stays off it takes no name.
    return ()=>{
      const speaker=host.querySelector('[name='+id+']:checked')?.value;
      if(!speaker){know.querySelector('input').focus();throw RangeError('Say how you know '+language)}
      return {speaker,...(dialect.value.trim()&&{dialect:dialect.value.trim()}),...(off.checked?{unlisted:true}:credit.value.trim()&&{credit:credit.value.trim()})};
    };
  }
  const site=()=>(typeof DANCE_COMMIT==='string'&&DANCE_COMMIT)||'unpublished copy';
  const report=({lang,name,page,person,sound,items})=>({format:FORMAT,language:lang,name,page,site:site(),sound,...person,items});
  const write=r=>JSON.stringify(r,null,1);
  function address(r){
    const u=new URL(NEW),q=u.searchParams;q.set('template','speaker-feedback.yml');q.set('title','Speaker feedback: '+r.name);
    const empty=u.href;q.set('report',write(r));
    return u.href.length>LONGEST?{href:empty,full:false}:{href:u.href,full:true};
  }
  // The two ways to hand in a report.
  function send(host,r){
    const {href,full}=address(r),said=make('p',{}),go=make('a',{className:'go',href,target:'_blank',rel:'noopener',textContent:'Open GitHub to send it ↗'}),
      copy=make('button',{type:'button',textContent:'Copy the report'}),text=make('textarea',{readOnly:true,rows:6,value:write(r)});
    said.setAttribute('role','status');text.setAttribute('aria-label','The report');
    copy.onclick=async()=>{try{await navigator.clipboard.writeText(text.value);said.textContent='Copied.'}catch{text.closest('details').open=true;text.select();said.textContent='Select the text below and copy it.'}};
    const steps=full?['Open the report on GitHub. It is filled in already.','Tick the box at the end of the form.','Press “Create” there. Only then is your report sent.']
      :['Copy the report. It is too long to fill in by itself.','Open GitHub, and paste it into the box called Report.','Tick the box at the end of the form, and press “Create”. Only then is your report sent.'];
    host.replaceChildren(make('p',{className:'unsent'},make('b',{textContent:'Not sent yet.'}),' You finish on GitHub:'),make('ol',{},...steps.map(t=>make('li',{textContent:t}))),
      make('div',{className:'row'},...(full?[go,copy]:[copy,go])),make('p',{className:'hint',textContent:'You need a free GitHub account. The report and your GitHub name are public. No account? Copy the report and send it to the person who asked you to listen.'}),said,
      make('details',{},make('summary',{textContent:'See the report'}),text));
  }
  // A button under a player. `now()` gives what is on show: {lang, name, page, sound, item}, or says why it cannot be judged.
  function button(now){
    const open=make('button',{type:'button',className:'feedback-open',textContent:'Do you know this language? Tell us how it sounds'}),
      box=make('dialog',{className:'feedback'}),title=make('h2',{id:'feedbackTitle'}),body=make('form',{}),close=make('button',{type:'button',textContent:'Close'});
    box.setAttribute('aria-labelledby','feedbackTitle');box.append(title,body,close);close.onclick=()=>box.close();
    const said=make('p',{className:'hint'});said.setAttribute('role','status');
    open.onclick=()=>{
      let x;said.textContent='';
      try{x=now()}catch(e){said.textContent=e.message+'.';return}
      const q=make('div'),a=make('div'),wrong=make('p'),word=make('b',{textContent:x.item.word});word.lang=x.lang;wrong.setAttribute('role','alert');
      title.textContent='How does this sound in '+x.name+'?';
      const ask=questions(q),who=about(a,x.name);
      body.replaceChildren(make('p',{},word,x.item.ipa?' ['+x.item.ipa+']':''),q,a,wrong,make('button',{className:'primary',textContent:'Next: send it on GitHub'}));
      body.onsubmit=e=>{
        e.preventDefault();
        try{send(body,report({...x,person:who(),items:[{...x.item,...ask()}]}));title.textContent='Send your report'}catch(err){wrong.textContent=err.message+'.'}
      };
      box.showModal();
    };
    const host=make('div',{className:'feedback-row'},open,make('a',{href:'../feedback/index.html',textContent:'How feedback is used'}),said);
    document.body.append(box);
    return host;
  }

  // Reads a report again, from a GitHub issue or as pasted text. Anyone can write one, so only known fields of a known kind get through.
  function read(text,languages){
    const from=text.indexOf('{'),to=text.lastIndexOf('}');let r;
    // An answer further down may hold braces too, so try each closing one.
    for(let end=to;end>from&&from>=0&&!r;end=text.lastIndexOf('}',end-1))try{r=JSON.parse(text.slice(from,end+1))}catch{}
    if(r?.format!==FORMAT)throw RangeError('No DANCE feedback report found');
    const line=(x,name,need)=>{
      if(x===undefined&&!need)return;
      if(typeof x!=='string'||!x.trim()||x.length>MAX[name])throw RangeError('Invalid '+name);
      return x.replace(/[\u0000-\u001f\u007f\u2028\u2029\u202a-\u202e\u2066-\u2069]+/g,' ').trim();
    };
    const one=(x,all,name)=>{if(typeof x!=='string'||!Object.hasOwn(all,x))throw RangeError('Invalid '+name);return x};
    const clean=o=>Object.fromEntries(Object.entries(o).filter(([,v])=>v!==undefined));
    one(r.language,languages,'language');one(r.speaker,SPEAKER,'speaker');one(r.page,{feedback:1,gl04:1,gl10:1},'page');
    if(!/^([0-9a-f]{7,40}|unpublished copy)$/.test(r.site))throw RangeError('Invalid site');
    if(!/^(PT|VTL|PAVANE)[\w./-]{0,40}$/.test(r.sound?.engine)||![100,135,200].includes(r.sound.hz))throw RangeError('Invalid sound');
    if(!Array.isArray(r.items)||!r.items.length||r.items.length>20)throw RangeError('Invalid items');
    if(r.unlisted!==undefined&&r.unlisted!==true)throw RangeError('Invalid unlisted');
    return clean({unlisted:r.unlisted,language:r.language,page:r.page,site:r.site,sound:{engine:r.sound.engine,hz:r.sound.hz},speaker:r.speaker,dialect:line(r.dialect,'dialect'),credit:line(r.credit,'credit'),
      items:r.items.map(x=>{
        if(!Number.isInteger(x?.natural)||x.natural<1||x.natural>5)throw RangeError('Invalid natural');
        if(!Array.isArray(x.off)||new Set(x.off).size!==x.off.length)throw RangeError('Invalid off');
        if(typeof x.blind!=='boolean')throw RangeError('Invalid blind');
        if(x.replay!==undefined&&(typeof x.replay!=='string'||!/^gl(04|10)\/index\.html\?[\w%&=.~!*'()+-]+$/.test(x.replay)||x.replay.length>MAX.replay))throw RangeError('Invalid replay');
        return clean({word:line(x.word,'word',true),ipa:line(x.ipa,'ipa'),blind:x.blind,heard:line(x.heard,'heard'),natural:x.natural,off:x.off.map(o=>one(o,OFF,'off')),note:line(x.note,'note'),replay:x.replay,status:'new'});
      })});
  }
  // How many reports there are on a language, without those of DANCE's author, as a sentence, and nothing if there are none.
  function judged(log,lang,pages){
    const n=log.filter(r=>!r.author&&r.language===lang&&pages.includes(r.page)).length;
    return n?(n===1?'One report':n+' reports')+' from language users so far':'';
  }
  return {FORMAT,SPEAKER,OFF,NATURAL,STATUS,MAX,questions,about,report,address,send,button,read,judged,make};
})();
if(typeof module!=='undefined')module.exports=Feedback;

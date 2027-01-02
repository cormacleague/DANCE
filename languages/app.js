'use strict';
// The globe, the tree and the card share one choice: a language or a family. The address keeps it, as in #hi or #Uralic.
(()=>{
  const $=id=>document.getElementById(id),{languages,world}=LanguageMap,el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e};
  const find=id=>languages.find(l=>l.id===id),members=f=>languages.filter(l=>l.family===f),families=[...new Set(languages.map(l=>l.family))].sort((a,b)=>members(b).length-members(a).length||(a<b?-1:1));
  const AREAS={Papunesia:'Papunesia and the Pacific'},areaName=a=>AREAS[a]??a;
  let chosen=null; // {language} or {family}
  const isChosen=l=>chosen?.language===l,isKin=l=>chosen&&!isChosen(l)&&l.family===(chosen.family??chosen.language.family);
  $('many').textContent=languages.length;

  // --- Tree ---
  const list=(items,make)=>{const ul=el('ul');for(const x of items){const li=el('li');li.append(...[make(x)].flat());ul.append(li)}return ul};
  const tongue=l=>{const b=el('button','tongue',l.name);b.type='button';b.dataset.id=l.id;b.onclick=()=>{choose({language:l});show()};return b};
  $('tree').append(list(families,f=>{
    const own=members(f),b=el('button','family',f);b.type='button';b.dataset.family=f;b.onclick=()=>{choose({family:f});show()};
    const branches=[...new Set(own.map(l=>l.branch))].sort((x,y)=>own.filter(l=>l.branch===y).length-own.filter(l=>l.branch===x).length||(x<y?-1:1));
    return [b,branches[0]===null?list(own,tongue):list(branches,n=>[el('span','branch',n),list(own.filter(l=>l.branch===n),tongue)])];
  }));

  // --- Card ---
  // On a narrow screen the card is above the tree, so a choice in the tree scrolls up to it.
  const still=matchMedia('(prefers-reduced-motion:reduce)');
  const show=()=>{const box=$('card');if(chosen&&$('tree').getBoundingClientRect().left<box.getBoundingClientRect().right)$('globe').scrollIntoView({block:'start',behavior:still.matches?'auto':'smooth'})};
  function card(){
    const box=$('card');box.replaceChildren();
    if(!chosen){box.append(el('p','','Choose a language, or a family to see all its languages here.'));return}
    if(chosen.family){
      const own=members(chosen.family);
      box.append(el('h2','',chosen.family),el('p','',own.length===1?'One language here: '+own[0].name+'.':own.length+' languages here: '+own.map(l=>l.name).join(', ')+'.'));
      return;
    }
    const l=chosen.language,p=el('p','links'),open=el('a','open','Hear it in Vocal Tract →'),chart=el('a','chart','IPA chart →'),more=el('a','','Glottolog ↗');
    open.href='../gl04/index.html?lang='+l.id;chart.href='../charts/index.html#'+l.id;more.href='https://glottolog.org/resource/languoid/id/'+l.code;p.append(open,chart,more);
    const kin=members(l.family).filter(x=>x!==l);
    box.append(el('h2','',l.name),el('p','path',l.line.join(' › ')),el('p','','Model: '+LanguageSources[l.id].voice+' '+(kin.length?'Related here: '+kin.map(x=>x.name).join(', ')+'.':l.line[0].endsWith('(isolate)')?'It has no known relatives anywhere.':'It has no relatives here.')+(l.moved?' We placed its dot in '+l.moved+'. It is not Glottolog’s point.':'')),p);
  }

  // --- How the sample leans ---
  const share=(n,all)=>Math.round(100*n/all)+'%';
  function bars(table,rows){
    const top=Math.max(...rows.flatMap(r=>[r[1]/languages.length,r[2]/world.languages])),body=el('tbody');
    for(const [name,here,all] of rows){
      const tr=el('tr'),td=el('td'),th=el('th','',name);th.scope='row';
      for(const [cls,n,of,who] of [['',here,languages.length,'These languages: '],['world',all,world.languages,'All languages: ']]){
        const b=el('div','bar '+cls),i=el('i');i.style.width=78*n/of/top+'%';b.title=who+n.toLocaleString('en')+' of '+of.toLocaleString('en');
        b.append(el('span','hidden',who),...(n?[i]:[]),el('span','',n?n/of<.005?'<1%':share(n,of):'0'));td.append(b);
      }
      tr.append(th,td);body.append(tr);
    }
    table.append(body);
  }
  const inArea=a=>languages.filter(l=>l.area===a).length,big=Object.entries(world.largest),rest=languages.length-big.reduce((t,[f])=>t+members(f).length,0);
  bars($('areas'),Object.entries(world.areas).map(([a,n])=>[areaName(a),inArea(a),n]));
  bars($('families'),[...big.map(([f,n])=>[f,members(f).length,n]),['All '+(world.families-big.length)+' others',rest,world.languages-big.reduce((t,[,n])=>t+n,0)]]);
  const indo=members('Indo-European').length,none=Object.keys(world.areas).filter(a=>!inArea(a)).map(areaName);
  $('lean').textContent='Toward Eurasia, and toward one family. '+indo+' of the '+languages.length+' languages are Indo-European, or '+share(indo,languages.length)+'. In the world that family has '+share(world.largest['Indo-European'],world.languages)+' of the languages. '+
    'Languages with many published measurements are the easiest to model, and that is where the sample comes from. '+(none.length?'It has no language from '+none.join(' or ')+' yet.':'');
  $('counted').textContent='Out of '+world.languages.toLocaleString('en')+' languages in '+world.families+' families, where a language without relatives counts as a family. The bars show shares of each total, and the largest six families of the world come first.';

  // --- Globe ---
  const {go,redraw}=globeView($('globe'),{...LanguageMap,isChosen,isKin,pick:l=>choose({language:l},{turn:false}),closer:$('closer'),further:$('further')});
  function choose(what,{turn=true,note=true}={}){
    // A second click takes the choice back.
    chosen=what&&chosen&&note&&chosen.language===what.language&&chosen.family===what.family?null:what;
    for(const b of $('tree').querySelectorAll('button')){const l=find(b.dataset.id);b.setAttribute('aria-pressed',l?isChosen(l):chosen?.family===b.dataset.family);b.classList.toggle('kin',!!l&&!!isKin(l))}
    card();
    if(chosen&&turn){const own=chosen.language?[chosen.language]:members(chosen.family),m=own.map(l=>Globe.ball(...l.at)).reduce((a,b)=>a.map((x,i)=>x+b[i]),[0,0,0]);go(Math.atan2(m[0],m[2])*180/Math.PI,Math.atan2(-m[1],Math.hypot(m[0],m[2]))*180/Math.PI)}
    if(note)history.replaceState(null,'',chosen?'#'+encodeURIComponent(chosen.language?.id??chosen.family):location.pathname+location.search);
    redraw();
  }
  function fromAddress(){let h='';try{h=decodeURIComponent(location.hash.slice(1))}catch{}const l=find(h);choose(l?{language:l}:families.includes(h)?{family:h}:null,{note:false})}
  addEventListener('hashchange',fromAddress);fromAddress();
})();

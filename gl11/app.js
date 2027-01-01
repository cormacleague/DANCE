'use strict';
// Phonemes against phones in every language, from charts/data.js and charts/phonemes.js. The address keeps the language, as in #fi.
(()=>{
  const $=id=>document.getElementById(id),el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e};
  const all=Object.entries(LanguageSounds).map(([id,d])=>{const p=Phonemes.phonemes(d,id);return {id,name:d.name,data:d,c:[p.c.length,d.c.length],v:[p.v.length,d.v.length]}});
  let lang=null;
  const counts=x=>{const k=$('kind').value;return k==='both'?[x.c[0]+x.v[0],x.c[1]+x.v[1]]:x[k]};
  function list(){
    const by=$('by').value,rows=all.map(x=>{const [phonemes,phones]=counts(x);return {...x,phonemes,phones,ratio:phones/phonemes}}),top=Math.max(...rows.map(x=>Math.max(x.phones,x.phonemes)));
    rows.sort((a,b)=>(by==='name'?0:b[by]-a[by])||a.name.localeCompare(b.name,'en'));
    $('list').replaceChildren(...rows.map((x,i)=>{
      const li=el('li'),b=el('button'),t=el('span',null,'track'),at=n=>100*n/top+'%',put=(cls,left,width)=>{const e=el('i',null,cls);e.style.left=left;if(width)e.style.width=width;t.append(e)};
      put('line',at(Math.min(x.phonemes,x.phones)),at(Math.abs(x.phones-x.phonemes)));put('dot open',at(x.phones));put('dot',at(x.phonemes));
      b.type='button';b.dataset.lang=x.id;b.title=x.name+': '+x.phonemes+' phonemes, '+x.phones+' phones, '+x.ratio.toFixed(2)+' phones for each phoneme';b.setAttribute('aria-label',b.title);b.setAttribute('aria-pressed',x.id===lang);
      b.append(el('span',by==='name'?'':i+1),el('span',x.name),t,el('span',x.phonemes+' → '+x.phones));b.onclick=()=>open(x.id,true);li.append(b);return li}));
  }
  function table(title,groups){
    const t=el('table',null,'sets'),body=el('tbody'),h=el('tr');h.append(el('th','Phoneme'),el('th','Said as'));const top=el('thead');top.append(h);
    const many=[...groups].filter(([p,v])=>v.length>1||v[0]!==p),one=[...groups].filter(([p,v])=>v.length===1&&v[0]===p).map(([p])=>p);
    for(const [p,v] of many){const r=el('tr');r.append(el('td','/'+p+'/'),el('td','['+v.join('] [')+']'));body.append(r)}
    t.append(top,body);const out=[el('h3',title)];if(many.length)out.push(t);
    if(one.length){const p=el('p',many.length?'With one phone each: ':'Each has one phone: ');p.append(el('span',one.join(' '),'ipa'));out.push(p)}
    return out;
  }
  function open(id,note){
    lang=id;const x=all.find(y=>y.id===id),g=Phonemes.groups(x.data,id),link=el('a','Hear them on the chart →');link.href='../charts/index.html#'+id;
    const pairs=[...x.data.c,...x.data.v].map(([s])=>[s,Phonemes.phoneme(s,id)]),two=pairs.filter(([,p])=>p.includes('+')),none=pairs.filter(([,p])=>!p),extra=[];
    if(two.length)extra.push(el('h3','Two phonemes in one sound'),el('p',two.map(([s,p])=>'['+s+'] is /'+p.split('+').join('/ and /')+'/').join(', ')+'.'));
    if(none.length)extra.push(el('h3','Tells no words apart'),el('p',none.map(([s])=>'['+s+']').join(', ')));
    $('name').textContent=x.name;$('body').replaceChildren(el('p',(x.c[0]+x.v[0])+' phonemes, '+(x.c[1]+x.v[1])+' phones.'),...table('Consonants',g.c),...table('Vowels',g.v),...extra,link);
    for(const b of document.querySelectorAll('[data-lang]'))b.setAttribute('aria-pressed',b.dataset.lang===id);
    if(note)history.replaceState(null,'','#'+id);
  }
  $('kind').onchange=$('by').onchange=list;
  const address=()=>{const h=location.hash.slice(1);open(Object.hasOwn(LanguageSounds,h)?h:'en')};
  list();address();addEventListener('hashchange',address);
})();

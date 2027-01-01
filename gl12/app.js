'use strict';
// Every language ranked by how symmetrical its sounds are. The measure is charts/symmetry.js. The address keeps the language, as in #fi.
(()=>{
  const $=id=>document.getElementById(id),{ranking,grids,points,el}=SymmetryView;let lang=null;
  function list(){
    $('list').replaceChildren(...ranking($('count').value,$('by').value).map(x=>{
      const li=el('li'),b=el('button'),t=el('span',null,'track'),bar=el('i');bar.style.width=100*x.value+'%';t.append(bar);const r=x[$('count').value];
      b.type='button';b.dataset.lang=x.id;b.title=x.name+': consonants '+points(r.consonants)+', vowels '+points(r.vowels);b.setAttribute('aria-label',x.rank+', '+x.name+', '+points(x.value)+' of 100');b.setAttribute('aria-pressed',x.id===lang);
      b.append(el('span',x.rank),el('span',x.name),t,el('span',points(x.value)));b.onclick=()=>open(x.id,true);li.append(b);return li}));
    if(lang)open(lang);
  }
  function open(id,note){
    lang=id;const count=$('count').value,x=ranking(count).find(y=>y.id===id),other=count==='phonemes'?'phones':'phonemes',link=el('a','Hear the sounds on the chart →');link.href='../charts/index.html#'+id;
    $('name').textContent=x.name;
    $('body').replaceChildren(el('p',points(x[count].score)+' of 100 by '+count+', and '+points(x[other].score)+' by '+other+'.'),...grids(x[count]),link);
    for(const b of document.querySelectorAll('[data-lang]'))b.setAttribute('aria-pressed',b.dataset.lang===id);
    if(note)history.replaceState(null,'','#'+id);
  }
  const all=ranking(),mean=k=>points(all.reduce((n,x)=>n+x.phonemes[k],0)/all.length);
  $('means').textContent=mean('vowels')+' against '+mean('consonants')+' of 100';
  $('count').onchange=$('by').onchange=list;
  const address=()=>{const h=location.hash.slice(1);open(Object.hasOwn(LanguageSounds,h)?h:all[0].id)};
  list();address();addEventListener('hashchange',address);
})();

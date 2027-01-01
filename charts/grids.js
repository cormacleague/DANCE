'use strict';
// Draws the grids behind a symmetry score. Shared by the charts by language and the ranking (GL-12).
const SymmetryView=(()=>{
  const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e};
  const sentence=s=>s[0].toUpperCase()+s.slice(1),points=x=>x===null?'–':String(Math.round(x*100));
  const order=()=>Object.entries(LanguageSounds).map(([id,d])=>({id,name:d.name,...Symmetry.of(d,id)}));
  // Languages from most to least symmetrical. Equal scores share a rank.
  function ranking(count='phonemes',by='score'){
    const list=order().filter(x=>x[count][by]!==null).map(x=>({...x,value:x[count][by]})).sort((a,b)=>b.value-a.value||a.name.localeCompare(b.name,'en'));
    for(const x of list)x.rank=1+list.filter(y=>y.value>x.value+1e-9).length;
    return list;
  }
  function table(g){
    const t=el('table',null,'grid-table'),head=el('tr'),body=el('tbody'),top=el('thead');head.append(el('td'),...g.columns.map(c=>{const h=el('th',sentence(c));h.scope='col';return h}));top.append(head);
    for(const r of g.table){const tr=el('tr'),h=el('th',sentence(r.row));h.scope='row';tr.append(h,...r.cells.map(c=>c.length?el('td',c.join(' ')):el('td','gap','gap')));body.append(tr)}
    const box=el('div',null,'scroll');t.append(top,body);box.append(t);return box;
  }
  function grids(result){
    return [['Consonants','consonants'],['Vowels','vowels']].flatMap(([title,k])=>[el('h3',title+': '+points(result[k])),
      ...(result.grids[k].length?result.grids[k].flatMap(g=>[el('p',g.title+': '+g.have+' of '+g.room+' possible partners','grid-name'),table(g)]):[el('p','No grid to compare.')])]);
  }
  return {ranking,grids,points,el,sentence};
})();

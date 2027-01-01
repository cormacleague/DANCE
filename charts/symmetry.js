'use strict';
// How evenly the sounds of a language line up, from the lists in charts/data.js. The measure is ours. See docs/symmetry.md.
// Sounds stand in grids. Each column is a place, each row a way of saying it, such as voiceless and voiced. Every column has one sound
// at least, so the score of a grid is the share of its other boxes that are filled: 0 when no sound has a partner, 1 when there is no gap.
const Symmetry=(()=>{
  const S=typeof module!=='undefined'?require('./sounds.js'):ChartSounds,P=typeof module!=='undefined'?require('./phonemes.js'):Phonemes;
  const SECOND={'ʷ':'rounded','ʲ':'soft','ˤ':'emphatic'},SMOOTH={dental:'alveolar',labiodental:'bilabial'},JOINED={alveolar:'dental or alveolar',bilabial:'labial'};
  const LARYNX=['voiceless','voiced','aspirated','breathy','ejective','implosive','tense','glottalized'];
  // What a consonant does in the larynx, and in time.
  function series(s,name){
    const how=/ʼ/.test(s)?'ejective':/ʱ/.test(s)?'breathy':/ʰ|^tˢ$/.test(s)?'aspirated':/\u0348/.test(s)?'tense':/ˀ/.test(s)?'glottalized':/[ɓɗʄɠʛ]/.test(s)?'implosive':/voiceless|plain/.test(name)?'voiceless':'voiced';
    return (/^[ᵐⁿᶮᵑᶬ]/.test(s)?'prenasalized ':'')+how+(/ː/.test(s)?' long':'');
  }
  const order=r=>(/long/.test(r)?100:0)+(/prenas/.test(r)?50:0)+LARYNX.indexOf(r.replace(/prenasalized | long/g,''));
  function grid(title,cells,rows){
    const columns=[...new Set(cells.map(c=>c.column))],used=rows?rows.filter(r=>cells.some(c=>c.row===r)):[...new Set(cells.map(c=>c.row))].sort((a,b)=>order(a)-order(b));
    if(used.length<2||!columns.length)return null;
    const at=(r,c)=>cells.filter(x=>x.row===r&&x.column===c).map(x=>x.s),table=used.map(r=>({row:r,cells:columns.map(c=>at(r,c))}));
    const filled=table.flatMap(r=>r.cells).filter(x=>x.length).length,room=used.length*columns.length-columns.length;
    return {title,columns,table,have:filled-columns.length,room,score:(filled-columns.length)/room};
  }
  // Two near places count as one, unless the language uses both in the same row: [t̪] and [n] line up in Hindi, but [t̪] and [t] stay apart in Dinka.
  function merge(cells){
    const names={};
    for(const [from,to] of Object.entries(SMOOTH)){
      const clash=cells.some(a=>a.place===from&&cells.some(b=>b.place===to&&b.row===a.row&&b.kind===a.kind&&b.second===a.second));
      if(!clash&&cells.some(c=>c.place===from)){names[to]=JOINED[to];for(const c of cells)if(c.place===from)c.place=to}
    }
    for(const c of cells)c.column=[c.second,names[c.place]??c.place,c.kind].filter(Boolean).join(' ');
    const rank=c=>S.PLACES.indexOf(c.place);
    return cells.sort((a,b)=>rank(a)-rank(b));
  }
  function consonants(list){
    const all=list.map(x=>x[0]).filter(s=>!/\u031a/.test(s)&&!/\u0329/.test(s)).map(s=>{
      const c=S.consonant(s),second=Object.keys(SECOND).filter(k=>s.includes(k)).map(k=>SECOND[k]).join(' ');
      return {s,place:c.place,manner:s==='tˢ'?'plosive':c.manner,row:series(s,c.name),second,kind:''};
    }).filter(c=>c.place!=='glottal');
    const pick=(test,make=c=>({...c}))=>merge(all.filter(test).map(make));
    const clicks=pick(c=>c.manner==='click');for(const c of clicks)c.row=S.consonant(c.s).name.replace(/ (dental click|click behind the teeth ridge|side click)$/,'');
    const clickRows=[...new Set(clicks.map(c=>c.row))];
    return [
      grid('Stops',pick(c=>/^(plosive|affricate)$/.test(c.manner),c=>({...c,kind:c.manner==='affricate'?'affricate':''}))),
      grid('Fricatives',pick(c=>/fricative$/.test(c.manner),c=>({...c,kind:/^lateral/.test(c.manner)?'lateral':''}))),
      grid('Stops and nasals',pick(c=>/^(plosive|nasal)$/.test(c.manner),c=>({...c,row:c.manner==='nasal'?'nasal':'stop'})),['stop','nasal']),
      grid('Clicks',clicks,clickRows)
    ].filter(Boolean);
  }
  function vowels(list){
    const all=list.map(x=>S.vowel(x[0])).filter(v=>v.at&&v.kind!=='whispered');
    // Front against back, at each height. Open vowels and central ones need no partner.
    const sides=all.filter(v=>!/open$/.test(v.at.height)||/mid/.test(v.at.height)).filter(v=>/front|back/.test(v.at.back)).map(v=>({s:v.symbol.normalize('NFD').replace(/[\u0303\u0324\u0325]/g,''),column:v.at.height,row:(/front/.test(v.at.back)?'front':'back')+(v.at.rounded?' rounded':' unrounded')}));
    const seen=new Set(),once=sides.filter(c=>!seen.has(c.s)&&seen.add(c.s)),SIDES=['front unrounded','front rounded','back unrounded','back rounded'];
    const sets=all.map(v=>({s:v.symbol+'ː'.repeat(v.long),column:v.symbol.normalize('NFD').replace(/[\u0303\u0324\u0325]/g,''),row:(v.kind==='plain'?'':v.kind+' ')+['short','long','overlong'][v.long]}));
    const names=[...new Set(sets.map(c=>c.row))].sort((a,b)=>(/ /.test(a)-/ /.test(b))||['short','long','overlong'].indexOf(a.split(' ').at(-1))-['short','long','overlong'].indexOf(b.split(' ').at(-1)));
    // With one length only, the row needs no word for it.
    const plain=sets.every(c=>!/long/.test(c.row));
    const g=grid('Vowel sets',sets,names);if(g&&plain)for(const r of g.table)r.row=r.row==='short'?'oral':r.row.replace(' short','');
    return [grid('Front and back vowels',once,SIDES),g].filter(Boolean);
  }
  const pool=grids=>grids.length?grids.reduce((n,g)=>n+g.have,0)/grids.reduce((n,g)=>n+g.room,0):null;
  function score(data){
    const c=consonants(data.c),v=vowels(data.v),a=pool(c),b=pool(v);
    return {consonants:a,vowels:b,score:a===null?b:b===null?a:(a+b)/2,grids:{consonants:c,vowels:v}};
  }
  // The same measure twice: on the phonemes, and on every sound the chart lists.
  const of=(data,lang)=>({phonemes:score(P.phonemes(data,lang)),phones:score(data)});
  return {of,score,consonants,vowels,pool};
})();
if(typeof module!=='undefined')module.exports=Symmetry;

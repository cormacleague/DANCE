'use strict';
// The order of a Minimal Pair Bench run, and its score. No page and no sound here. Method: experiments/minimal-pairs/README.md
const PairBench=(()=>{
  // DANCE is known to be weak at these, so they have scores of their own and stay out of the total.
  const APART=['After a nasal','Hiss by [u]'];
  // Every word once, and never both words of a pair in a row. `flip` puts the second word on the left.
  function order(pairs,random){
    for(;;){
      const list=pairs.flatMap((_,pair)=>[0,1].map(side=>({pair,side,flip:random()<.5})));
      for(let i=list.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[list[i],list[j]]=[list[j],list[i]]}
      // A neighbor that matches trades places with a later word. Where none is left, start over.
      for(let i=1;i<list.length;i++)if(list[i].pair===list[i-1].pair){const j=list.findIndex((x,k)=>k>i&&x.pair!==list[i].pair);if(j>0)[list[i],list[j]]=[list[j],list[i]]}
      if(list.every((x,i)=>!i||x.pair!==list[i-1].pair))return list;
    }
  }
  // (right − wrong) ÷ all × 100, so guessing gives 0.
  const share=list=>list.length?Math.round(100*(2*list.filter(a=>a.chosen===a.side).length-list.length)/list.length):null;
  const sum=list=>({score:share(list),right:list.filter(a=>a.chosen===a.side).length,total:list.length});
  function score(pairs,answers){
    const names=[...new Set(pairs.map(p=>p[0]))],of=name=>answers.filter(a=>pairs[a.pair][0]===name);
    return {...sum(answers.filter(a=>!APART.includes(pairs[a.pair][0]))),
      rows:names.map(name=>({name,apart:APART.includes(name),...sum(of(name))})).filter(r=>r.total),
      missed:answers.filter(a=>a.chosen!==a.side)};
  }
  return {order,score};
})();
if(typeof module!=='undefined')module.exports=PairBench;

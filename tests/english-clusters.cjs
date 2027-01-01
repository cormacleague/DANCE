// The mouth must not open between two consonants after a vowel in English, as it did in *strengths* (report 83). Docs: docs/text.md.
const assert=require('node:assert/strict'),P=require('../text/pronounce.js'),W=require('../text/plan.js'),T=require('../gl04/run.js');
const WORDS={strengths:'stɹɛŋkθs',thanks:'θæŋks',sixth:'sɪksθ',texts:'tʰɛksts',next:'nɛkst',asked:'æskt',act:'ækt',accept:'ækˈsɛpt',months:'mʌnθs',lamp:'læmp',empty:'ˈɛmp.ti',cups:'kʰʌps',desks:'dɛsks',lift:'lɪft'};
const TOUCH=25, GAP=10; // Open: nowhere narrower than 25 mm². Up to 10 ms of that is let pass, which *cups* needs.
for(const [word,ipa] of Object.entries(WORDS)){
  const m=W.graph(P.read(ipa,'en'),word,'en'),r=T.build(m.graph),frames=typeof r.frames==='function'?r.frames():r.frames,cs=m.nodes.filter(n=>n.id[0]==='C');
  const codas=cs.filter(c=>c.role==='coda');
  // From the first constriction after the vowel to the start of the last consonant.
  for(let i=1;i<codas.length;i++){const a=codas[i-1],b=codas[i];if(a.syllable!==b.syllable)continue;
    let open=0,t=Math.round(a.on);while(t<b.on+b.long&&Math.min(...frames[t].areas)>=TOUCH)t++;
    for(;t<b.on+Math.min(100,b.long);t++)open+=Math.min(...frames[t].areas)>=TOUCH;
    assert(open<=GAP,word+': open for '+open+' ms between '+a.sound+' and '+b.sound)}
}
// Between two closures the first is not let go: one closure from k to t in *act*, and from ŋ to k in *thanks*.
const one=(ipa,a,b)=>{const m=W.graph(P.read(ipa,'en'),'x','en'),r=T.build(m.graph),frames=typeof r.frames==='function'?r.frames():r.frames,x=m.nodes.findLast(n=>n.sound===a),y=m.nodes.findLast(n=>n.sound===b);
  const shut=t=>Math.min(...frames[t].minima.map(q=>q.gap))<=0;let t=Math.round(x.on);while(t<y.on&&!shut(t))t++;
  assert(t<y.on,ipa+' never shuts');for(;t<y.on+y.long-5;t++)assert(shut(t),ipa+' opens at '+t)};
one('ækt','k','t');one('θæŋks','ŋ','k');
console.log('PASS English clusters: '+Object.keys(WORDS).length+' words without a gap');

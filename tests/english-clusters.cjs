// Groups of consonants in English and other languages, and the folds in plain p t k. Docs: docs/text.md.
// The mouth must not open between two consonants after a vowel, as it did in *strengths* (report 83), nor before l ɹ w j, as it did in *dry*.
const {assert,P,W,make}=require('./spoken.cjs');
const CODA={strengths:'stɹɛŋkθs',thanks:'θæŋks',sixth:'sɪksθ',sixths:'sɪksθs',texts:'tʰɛksts',next:'nɛkst',asked:'æskt',act:'ækt',accept:'ækˈsɛpt',months:'mʌnθs',lamp:'læmp',empty:'ˈɛmp.ti',cups:'kʰʌps',desks:'dɛsks',lift:'lɪft',
  else:'ɛls',bulbs:'bʌlbz',twelfths:'tʰwɛlfθs',elves:'ɛlvz',first:'fɜɹst',worlds:'wɜɹldz',warmth:'wɔɹmθ',fifths:'fɪfθs',widths:'wɪdθs',baths:'bæθs',glimpsed:'ɡlɪmpst'};
const ONSET={en:{dry:'dɹaɪ',try:'tʰɹaɪ',cry:'kʰɹaɪ',grow:'ɡɹoʊ',pray:'pʰɹeɪ',bring:'bɹɪŋ',blue:'blu',play:'pʰleɪ',clean:'kʰlin',glad:'ɡlæd',slow:'sloʊ',fly:'flaɪ',free:'fɹi',three:'θɹi',twin:'tʰwɪn',quick:'kʰwɪk',dwell:'dwɛl',swim:'swɪm',music:'ˈmju.zɪk',beauty:'ˈbju.ɾi',pure:'pʰjʊɹ',few:'fju',cute:'kʰjut',view:'vju',street:'stɹit',spring:'spɹɪŋ',splash:'splæʃ',screen:'skɹin',square:'skwɛɹ'},
  de:{blau:'blaʊ',drei:'dʁaɪ'},fr:{bien:'bjɛ̃',bleu:'blø',pied:'pje'},es:{miedo:'ˈmje.ðo',pie:'pje',plan:'plan'}};
const TOUCH=25, WIDE=65, GAP=10; // A stop or hiss: nowhere narrower than 25 mm² (40 after f v θ ð, which hiss wider, and 50 from t d to θ). l ɹ w j: 65. Up to 10 ms of that is let pass, which *cups* needs.
const least=(f,from=0)=>Math.min(...f.areas.slice(from)), ends=[];
// How long the mouth is more open than `area`, from the time `a` first touches (below 50 mm²) to when `b` is in place.
const wide=(frames,a,b,area,settle)=>{let t=Math.round(a.on)+30,n=0;while(t<b.on+40&&least(frames[t],6)>=50)t++;for(;t<b.on+Math.min(settle,b.long);t++)n+=least(frames[t],6)>=area;return n};
for(const [word,ipa] of Object.entries(CODA)){
  const {run:{frames},nodes}=make(ipa,'en'),codas=nodes.filter(n=>n.id[0]==='C'&&n.role==='coda');
  for(let i=1;i<codas.length;i++){const a=codas[i-1],b=codas[i];if(a.syllable!==b.syllable)continue;const soft=/^[lɹ]$/.test(a.sound);
    if(soft){const n=wide(frames,a,b,WIDE,85);assert(n<=GAP,word+': open for '+n+' ms between '+a.sound+' and '+b.sound);continue}
    // From the first constriction after the vowel to the start of the last consonant.
    const area=/^[fvθð]/.test(a.sound)?40:/^[td]$/.test(a.sound)&&b.sound==='θ'?50:TOUCH;let open=0,t=Math.round(a.on)+(/^[lɹ]$/.test(codas[i-2]?.sound)?60:0);while(t<b.on+b.long&&least(frames[t])>=area)t++;
    for(;t<b.on+Math.min(100,b.long);t++)open+=least(frames[t])>=area;
    assert(open<=GAP,word+': open for '+open+' ms between '+a.sound+' and '+b.sound)}
}
let onsets=0;
for(const [lang,list] of Object.entries(ONSET))for(const [word,ipa] of Object.entries(list)){
  const {run:{frames},nodes,air}=make(ipa,lang),cs=nodes.filter(n=>n.id[0]==='C'&&n.role==='onset'&&n.syllable===0);onsets++;
  assert(cs.length>1,word+' begins with a group');
  for(let i=1;i<cs.length;i++){const n=wide(frames,cs[i-1],cs[i],WIDE,85);assert(n<=GAP,word+': open for '+n+' ms between '+cs[i-1].sound+' and '+cs[i].sound)}
  const c=cs.find(c=>/^[pbtdkɡm]ʰ?$/.test(c.sound));if(c)assert(air.spans.some(([a,b])=>a<c.on+c.long&&b>c.on),word+': '+c.sound+' still closes');
}
// Between two closures the first is not let go: one closure from k to t in *act*, and from ŋ to k in *thanks*.
const one=(ipa,a,b)=>{const {run:{frames},nodes}=make(ipa,'en'),x=nodes.findLast(n=>n.sound===a),y=nodes.findLast(n=>n.sound===b);
  const shut=t=>Math.min(...frames[t].minima.map(q=>q.gap))<=0;let t=Math.round(x.on);while(t<y.on&&!shut(t))t++;
  assert(t<y.on,ipa+' never shuts');for(;t<y.on+y.long-5;t++)assert(shut(t),ipa+' opens at '+t)};
one('ækt','k','t');one('θæŋks','ŋ','k');
// Plain p t k after a vowel: voice runs 5 to 25 ms into the closure, the folds are widest 30 to 60% of the way through it, and voice is back within 20 ms.
for(const lang of ['es','fr','it','fi','pt'])for(const c of ['p','t','k']){
  const {air}=make('a.'+c+'a',lang),[a,b]=air.spans[0],g=air.drive.glottis;let off=a,on=b,top=a;
  while(air.can[off])off++;while(!air.can[on])on++;for(let t=a;t<b;t++)if(g[t]>g[top])top=t;
  const at=(top-a)/(b-a);ends.push(off-a);assert(off-a>=5&&off-a<=25&&on-b<=20,`${lang} ${c}: voice stops ${off-a} ms after the closure and is back ${on-b} after the release`);assert(at>.3&&at<.6,`${lang} ${c}: widest at ${at.toFixed(2)}`);
}
console.log(`PASS groups of consonants: ${Object.keys(CODA).length} at the end and ${onsets} at the start without a gap; voice runs ${Math.min(...ends)} to ${Math.max(...ends)} ms into plain p t k`);

'use strict';
// Names a sound, finds its place on a chart, and plays it as one language says it. charts/data.js lists the sounds of each language.
const ChartSounds=(()=>{
  const node=typeof module!=='undefined',V=node?require('../gl08/model.js'):Vowels,C=node?require('../gl09/model.js'):Consonants,W=node?require('../text/plan.js'):typeof WordPlan==='undefined'?null:WordPlan; // A page that only names sounds needs no WordPlan.
  const PLACES=['bilabial','labiodental','dental','alveolar','postalveolar','alveolo-palatal','retroflex','palatal','labial-palatal','velar','labial-velar','uvular','pharyngeal','glottal'];
  const MANNERS=['plosive','affricate','click','nasal','trill','tap or flap','fricative','lateral fricative','approximant','lateral approximant'];
  const CLICKS={'ǀ':['dental','dental click'],'ǃ':['postalveolar','click behind the teeth ridge'],'ǁ':['alveolar','side click']};
  // Signs that change a consonant of the main chart, and how to say them.
  const SIGNS=[['ʰ','aspirated'],['ʼ','ejective'],['ʱ','breathy'],['ʲ','soft'],['ˤ','emphatic'],['ʷ','rounded'],['\u0348','tense'],['\u031a','unreleased'],['\u02d0','long'],['\u032a','dental'],['\u033a','tongue-tip']];
  function consonant(s){
    const click=/[ǀǃǁ]/.exec(s)?.[0];
    if(click){
      const nasal=/^ŋ/.test(s),pre=/^ᵑ/.test(s),how=[pre&&'prenasalized',/ʼ/.test(s)&&'ejective',/ʰ/.test(s)&&'aspirated',/ʱ/.test(s)&&'breathy',/ˀ/.test(s)&&'voiceless glottalized',nasal?'nasal':/^ɡ/.test(s)?'voiced':!pre&&!/ʰ/.test(s)&&'plain'].filter(Boolean);
      return {symbol:s,place:CLICKS[click][0],manner:'click',name:how.join(' ')+' '+CLICKS[click][1]};
    }
    if(s==='ɫ')return {symbol:s,place:'alveolar',manner:'lateral approximant',name:'l with the back of the tongue raised'};
    if(s==='ɰ\u0303')return {symbol:s,place:'velar',manner:'approximant',name:'nasal velar approximant'};
    const open={'β\u031e':['bilabial','β'],'ð\u031e':['dental','ð'],'ɣ\u031e':['velar','ɣ']}[s];
    if(open)return {symbol:s,place:open[0],manner:'approximant',name:'voiced '+open[0]+' approximant'};
    // Vietnamese: a velar made further forward, and one closed at the lips as well.
    if(/^[kŋ]\u031f/.test(s))return {symbol:s,place:'velar',manner:s[0]==='k'?'plosive':'nasal',name:s[0]==='k'?'unreleased voiceless velar plosive, further forward':'voiced velar nasal, further forward'};
    // Danish: b d ɡ without voice, and a t that ends in a hiss.
    const lenis={'b\u0325':'bilabial','d\u0325':'alveolar','ɡ\u030a':'velar'}[s.normalize('NFD')];
    if(lenis)return {symbol:s,place:lenis,manner:'plosive',name:'voiceless '+lenis+' plosive without breath'};
    if(s==='tˢ')return {symbol:s,place:'alveolar',manner:'affricate',name:'voiceless alveolar plosive that ends in a hiss'};
    if(s==='ŋ͡m')return {symbol:s,place:'labial-velar',manner:'nasal',name:'voiced labial-velar nasal'};
    let base=s,pre='';const how=[];
    if(C.find(s)&&!/[ʰʼʱ]/.test(s)&&!/^[ᵐⁿᵑᶮ]/.test(s)){const c=C.find(s);return {symbol:s,place:c.place,manner:kind(c),name:c.name}}
    if(base[0]==='ˀ'){base=base.slice(1);how.push('glottalized')}
    if(/^[ᵐⁿᵑᶬᶮ]/.test(base)){pre='prenasalized ';base=base.slice(1)}
    for(const [sign,word] of SIGNS)if(base.includes(sign)){base=base.replace(sign,'');how.push(word)}
    const c=C.find(base);if(!c)throw RangeError('No place on the chart for '+s);
    const dental=how.includes('dental');
    return {symbol:s,place:dental?'dental':c.place,manner:kind(c),name:pre+how.filter(w=>w!=='dental').map(w=>w+' ').join('')+(dental?c.name.replace(/alveolar/,'dental'):c.name)};
  }
  const kind=c=>c.manner.endsWith('affricate')?'affricate':c.manner;
  // A vowel without its signs, with what they say.
  function vowel(s){
    const long=/ː+$/.exec(s)?.[0].length??0,symbol=s.replace(/ː+$/,'');
    if(/\u0329/.test(symbol))return {symbol,long,kind:/^[ɹɻ]/.test(symbol)?'tip':'syllabic',name:!/^[ɹɻ]/.test(symbol)?consonant(symbol.replace('\u0329','')).name+', as a syllable':symbol[0]==='ɹ'?'vowel made with the tongue tip':'vowel made with the tongue tip further back'};
    const nasal=symbol.includes('\u0303'),quiet=symbol.includes('\u0325'),soft=symbol.includes('\u0324'),v=V.find(symbol.replace(/[\u0303\u0324\u0325]/g,''));
    if(!v)throw RangeError('No place on the chart for '+s);
    return {symbol,long,at:v,kind:nasal?'nasal':quiet?'whispered':soft?'breathy':'plain',name:(nasal?'nasal ':quiet?'whispered ':soft?'breathy ':'')+v.name[0].toLowerCase()+v.name.slice(1)};
  }
  const LENGTHS=['Short','Long','Overlong'];
  // The open vowel of a language, to stand around its consonants, and the tone it has there.
  const around=sounds=>['a','ɑ','aː','ɑː','ɐ'].map(s=>sounds.v.find(x=>x[0]===s)).find(Boolean)[0].replace('ː','');
  const LEVEL={trq:[3],zh:[3,3],th:[3],vi:[3],yo:'M',nv:'L',din:'L'};
  const syllable=(lang,onset,nucleus,coda,more)=>({onset,nucleus,coda,stress:0,...(LEVEL[lang]&&{tone:LEVEL[lang]}),...more});
  // The syllables that show one sound: a vowel alone, a consonant between two vowels or after one, a tone on a long vowel.
  function show(lang,sounds,kind,sound,ends){
    if(kind==='t')return lang==='trq'?[syllable(lang,[],[around(sounds)],/^(35|13)$/.test(sound)?['h']:[],{tone:[...sound].map(Number)})]:[syllable(lang,[],[around(sounds)],[],{long:true,stress:1,...(sound.includes('ˀ')&&{creak:sound.indexOf('ˀ')}),tone:/\d/.test(sound)?[...sound.replace('ˀ','')].map(Number):sound})];
    // A whispered vowel exists only between voiceless consonants.
    if(kind==='v'&&/\u0325/.test(sound))return [syllable(lang,['k'],[sound],[]),syllable(lang,['t'],[around(sounds)],[],{stress:1})];
    // In Tashlhiyt a consonant that fills a syllable follows another one, and here [a] stands on both sides.
    if(lang==='shi'&&/\u0329/.test(sound)){const by=/^[kɡqχʁ]/.test(sound)?'t':'k';return [syllable(lang,[],['a'],[]),syllable(lang,[by],[sound],[]),syllable(lang,[by],['a'],[])]}
    if(kind==='v'||kind==='g'){
      const long=/ː+$/.exec(sound)?.[0].length??0;
      return [syllable(lang,[],sound.replace(/ː+$/,'').split(' '),[],{stress:1,...(long&&{long:true}),...(long>1&&{over:true})})];
    }
    const a=around(sounds);
    return ends?[syllable(lang,[],[a],[sound],{stress:1})]:[syllable(lang,[],[a],[],{}),syllable(lang,[sound],[a],[],{stress:1})];
  }
  const graph=(lang,list,name)=>W.graph(list,name,lang).graph;
  // Where a vowel's posture comes from: a set fitted for the language, or the general vowel chart.
  function origin(lang,symbol,long){
    const {posture}=W.vowelFor(symbol,lang,long>0,false,null);
    for(const [set,list] of Object.entries(V))if(Array.isArray(list))for(const v of list)if(v?.posture===posture)return {own:set!=='list'&&set!=='nasals',reference:v.reference,source:v.source,posture};
    return {posture};
  }
  const TONES={H:'High',M:'Mid',L:'Low',HL:'Falling',LH:'Rising'};
  function tone(t){
    if(TONES[t])return {mark:{H:'˥',M:'˧',L:'˩',HL:'˥˩',LH:'˩˥'}[t],name:TONES[t]+' tone'};
    const creak=t.indexOf('ˀ'),l=[...t.replace('ˀ','')].map(Number),[a,b]=[l[0],l.at(-1)],low=Math.min(...l);
    return {mark:l.map((x,i)=>'˩˨˧˦˥'[x-1]+(creak===i+1?'ˀ':'')).join(''),name:(a<3&&b<3?'Low':new Set(l).size===1?(a>3?'High':a<3?'Low':'Mid'):low<a?low<b?'Dipping':'Falling':a>3?'High rising':'Rising')+' tone'+(creak<0?'':', creaky')};
  }
  return {PLACES,MANNERS,LENGTHS,consonant,vowel,show,graph,origin,tone,around};
})();
if(typeof module!=='undefined')module.exports=ChartSounds;

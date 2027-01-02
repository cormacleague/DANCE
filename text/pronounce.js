'use strict';
// From spelling to IPA with syllables, for one word. Rules, sources and limits: docs/text.md
// General American English comes from the CMU dictionary, French from Lexique, German from Wiktionary, and Danish from the lexicon of NST. Spanish, Greek, Japanese kana, Chinese pinyin, Korean Hangul, Brazilian Portuguese, Italian, Polish, Georgian, Armenian, Kabardian, Kazakh, Pitjantjatjara, Hadza, Turkish, Finnish, Navajo, Quechua, Māori, Balsas Nahuatl, Hawaiian, Hindi, Vietnamese, Tagalog, Nungon, Greenlandic, Yoruba, Tashlhiyt, Swahili and Xhosa come from spelling rules, with word lists for what spelling hides.
const Pronounce=(()=>{
  const fail=m=>{throw new RangeError(m)};
  const vowels=[...'iyɯueøɤoɛœʌɔaɶɑɒɪʏʊæɨʉəɜɐɘɵɞ'];
  // Prenasalized stops, stops with slack voice, implosives and clicks. ᵐb is one closure whose first part is nasal.
  const clicks=['ǀ','ǃ','ǁ'].flatMap(c=>['ŋ\u030a͡'+c+'ˀ','ᵑk͡'+c+'ʼ','k͡'+c+'ʰ','k͡'+c,'ɡ͡'+c+'ʱ','ŋ͡'+c+'ʱ','ŋ͡'+c,c]);
  const consonants=[...clicks,'t͡s̺','s̺','z̺','n̪','l̪','ɕː','ɫ','kʲʼ','qʷʰ','qʷʼ','ʔʷ','fʼ','ʃʼ','ɬʼ','xʷ','ɣʷ','kʷʰ','kʷʼ','ᵑɡʷ','ŋʷ','ᵐpʰ','ⁿtʰ','ᵑkʰ','ⁿt͡sʰ','ⁿt͡ʃʰ','ⁿd͡z','kʷ','ɡʷ','qʷ','χʷ','ʁʷ','zˤ','ʒˤ','ɾˤ','rˤ','ɾʲ',...['p','b','t','d','k','ɡ','m','n','f','v','s','z','x','ɣ','l','r'].map(c=>c+'ʲ'),'ᵐpʼ','ᵐb','ⁿt͡sʼ','ⁿt͡ʃʼ','ⁿt͡ɬʼ','ⁿtʼ','ⁿd͡ʒ','ⁿd͡ɮ','ⁿd','ⁿz','ᶮcʼ','ᶮɟ','ᵑkʼ','ᵑɡ','ᶬv','d͡ʒʱ','bʱ','dʱ','ɡʱ','ɟʱ','qʰ','p͡f','k͡p','ɡ͡b','t͡sʼ','t͡ʃʼ','t͡ɬʼ','pʼ','tʼ','kʼ','qʼ','cʼ','t͡ɬʰ','t͡ɬ','d͡ɮ','β̞','ð̞','ɣ̞','ɰ̃','t͡ʃʰ','t͡sʰ','ʈ͡ʂʰ','t͡ɕʰ','tˤ','dˤ','sˤ','ðˤ','lˤ','t͡s','d͡z','t͡ʃ','d͡ʒ','ʈ͡ʂ','ɖ͡ʐ','t͡ɕ','d͡ʑ','t̪ʰ','d̪ʱ','ʈʰ','ɖʱ','ɽʱ','t̪','d̪','ʈ','ɖ','ɳ','ɽ','ɭ','ɻ','pʰ','tʰ','kʰ','cʰ',...'ɓɗʄɠpbmtdnkɡŋɲɾrlʎɹjwɥɸβfvθðszʃʒʂʐçʝxɣχʁħʕhɦcɟɕʑɴʔʋqɢɬɮ'];
  // Written without a mark, these count as one vowel that glides. Any vowel can also carry the mark ̯ on its second part.
  const pairs=['aɪ','aʊ','ɔɪ','eɪ','oʊ'], GLIDE='\u032f', NASAL='\u0303', QUIET='\u0325', LONG='ː', DROP='ꜜ';
  // Tense and unreleased consonants, and consonants that serve as a vowel. Tone letters run from 1, low, to 5, high.
  const SYLLABIC='\u0329', TENSE='\u0348', HELD='\u031a', hums=['ɹ\u0329','ɻ\u0329'], LETTERS='˩˨˧˦˥', CREAKY='ˀ';
  const seoul=[...['t͡ɕ','p','t','k','s','ɕ'].map(s=>s+TENSE),...['p','t','k'].map(s=>s+HELD)];
  // Danish b d g have no voice, and its t has a hiss. Plain letters are read as these.
  const DANES={b:'b\u0325',d:'d\u0325','ɡ':'ɡ\u030a',p:'pʰ',t:'tˢ',k:'kʰ'}, danes=[...Object.values(DANES),'ð\u031e',...Object.keys(DANES)];
  const siam=['p','t','k'].map(s=>s+HELD), java=['p','t̪','k'].map(s=>s+HELD);
  // Vietnamese: k and ŋ made further forward after i e ɛ, and together with the lips after u o ɔ.
  const FRONTED='\u031f', viet=['k͡p'+HELD,'ŋ͡m','k'+FRONTED+HELD,'ŋ'+FRONTED,...siam];
  const isVowel=s=>s==='ɚ'||/^[mnŋɲ]\u0329$/.test(s)||s.length>1&&s.endsWith(SYLLABIC)||hums.includes(s)||vowels.includes(s.replace(/[\u0303\u0324\u0325]/,'')), soft={b:'β̞',d:'ð̞','ɡ':'ɣ̞'},
    bare=s=>Object.keys(soft).find(k=>soft[k]===s)??s.replace(/[ʰʼʱ]/,'').replace(/^[ᵐⁿᶮᵑᶬ]/,'');
  // Consonants that may begin a syllable. A longer legal beginning wins.
  const set=text=>new Set(text.split(' '));
  const onsets={
    en:set('pl bl kl ɡl fl sl pɹ bɹ tɹ dɹ kɹ ɡɹ fɹ θɹ ʃɹ tw dw kw ɡw sw θw hw sp st sk sm sn sf pj bj kj fj vj mj hj spl spɹ stɹ skɹ skw spj skj'),
    es:set('pl bl kl ɡl fl pɾ bɾ tɾ dɾ kɾ ɡɾ fɾ'),
    // /s/ and a stop after a vowel are split, as in *rester*. At the start of a word anything goes.
    pt:set('pl bl kl ɡl fl pɾ bɾ tɾ dɾ kɾ ɡɾ fɾ vɾ'),
    fr:set('pl bl kl ɡl fl vl pʁ bʁ tʁ dʁ kʁ ɡʁ fʁ vʁ'),
    // Pairs that begin Greek words, after palatals are read as velars.
    el:set('pl pɾ tɾ kl kɾ bl bɾ dɾ ɡl ɡɾ fl fɾ vl vɾ θl θɾ ðɾ ɣl ɣɾ xl xɾ pt kt ft xt fθ xθ sp st sk sf sx sθ sv sɣ sm sn sl sb sd sɡ ks ps pn kn mn ɣn vɣ vð ɣð θn xn tm spl spɾ stɾ skɾ skl sfɾ'),
    // As in French, /s/ and a stop are split after a vowel, as in *Kiste*.
    de:set('pl pʁ bl bʁ tʁ dʁ kl kʁ kn kv ɡl ɡʁ ɡn fl fʁ vʁ ʃl ʃʁ ʃm ʃn ʃv ʃp ʃt ʃpl ʃpʁ ʃtʁ t͡sv p͡fl p͡fʁ tw kw sw')
  };
  // Turkish and Finnish words keep one consonant for the next syllable. Longer beginnings come from loans, after another consonant.
  onsets.it=set('pl pr tr kl kr bl br dr ɡl ɡr fl fr vr'); // As in Spanish, /s/ and a stop are split after a vowel, as in *pasta*.
  onsets.nv=set('kw hw xw t͡ʃx t͡sx tx kx sx');onsets.ar=onsets.mi=onsets.haw=onsets.yo=new Set;onsets.sw=onsets.xh=null;onsets.ka=null;onsets.quc=new Set;onsets.moh=onsets.id=onsets.tl=null;onsets.qu=set('pɾ tɾ kɾ bɾ dɾ ɡɾ fɾ pl kl bl ɡl fl');
  // Inside a Polish word, a stop or fricative with l r w j v, or with [ʐ ʂ] from rz, stays together. Other groups are split (ours).
  onsets.pl=new Set([...['p','b','t','d','k','ɡ','f','v','x','s','z','ʂ','ʐ','ɕ','ʑ','m','ʈ͡ʂ','t͡s'].flatMap(a=>['l','r','w','j'].map(b=>a+b)),...'pf tf kf dv ɡv sf zv xf pʂ bʐ tʂ dʐ kʂ ɡʐ'.split(' ')]);onsets.tr=set('pl pɾ tɾ kl kɾ bl bɾ dɾ ɡl ɡɾ fl fɾ');onsets.fi=set('pl pr tr kl kr bl br dr ɡl ɡr fl fr');onsets.et=onsets.fi;
  const velar={c:'k','ɟ':'ɡ','ç':'x','ʝ':'ɣ','ʎ':'l','ɲ':'n',z:'s'};
  const legal=(list,lang,more=false)=>{
    // A Japanese beat starts with one consonant, or a consonant and j. What is left over closes the syllable before.
    if(lang==='ja')return !list.length||!/^(ŋ|ɴ|ɰ̃)$/.test(list[0].normalize('NFC'))&&(list.length===1||list.length===2&&list[1]==='j');
    if(lang==='zh'||lang==='ko')return !list.length||!/^ŋ|\u031a/.test(list[0].normalize('NFD'))&&(list.length===1||list.length===2&&/^[jwɥ]$/.test(list[1])&&!/^[jwɥ]$/.test(list[0]));
    // A Thai syllable begins with one consonant, or a stop or f with l, ɾ or w after it.
    if(lang==='th')return !list.length||!list[0].endsWith(HELD)&&(list.length===1||list.length===2&&/^[lɾw]$/.test(list[1])&&/^([ptk]ʰ?|[bdf])$/.test(list[0]));
    // A Vietnamese syllable begins with one consonant, or a consonant and w.
    if(lang==='vi')return !list.length||!/[\u031a\u031f]|͡m/.test(list[0].normalize('NFD'))&&(list.length===1||list.length===2&&list[1]==='w'&&list[0]!=='w');
    // A Mongolian syllable begins with one consonant, or a consonant and j.
    if(lang==='eve')return list.length<2;
    if(lang==='mn')return list.length<2||list.length===2&&list[1]==='j'&&list[0]!=='j';
    let s=list.map(bare);
    // In Swahili and Xhosa a syllable begins with one consonant, or a consonant and w or j. Swahili loans can add l, r or a stop after s.
    if(lang==='sw'||lang==='xh')return !s.length||s.length===1||s.length===2&&(/^[wj]$/.test(s[1])||s[0]==='s'&&s[1]==='t'||lang==='sw'&&(/^[lɾ]$/.test(s[1])&&/^([ptkɓɗɠfs]|[bdɡ])$/.test(s[0])||s[0]==='s'&&/^[ptkm]$/.test(s[1])));
    // Any group can begin a Georgian word. Inside a word we keep together a consonant with v r l after it, and a stop with a velar or
    // uvular of its own kind, as in *tʼqʼ* (ours). Other groups are split before their last such pair.
    if(lang==='ka'){const pair=(a,b,x,y)=>/^[lɾvf]$/.test(b)&&!/^[lɾvfmn]$/.test(a)||/^([ptbd]|[td]͡.)$/.test(a)&&/^[kɡqxɣ]$/.test(b)&&(/ʼ$/.test(x)?/ʼ$/.test(y):/^[bd]/.test(a)?/^[ɡɣ]$/.test(b):!/ʼ$/.test(y)&&!/^[ɡɣ]$/.test(b));
      return s.slice(1).every((b,i)=>pair(s[i],b,list[i],list[i+1]))}
    // Russian syllables prefer to be open. A pair inside a word stays together if it grows more open, or begins with s, z or their like (ours).
    if(lang==='ru'){const open=c=>/^j/.test(c)?4:/^[lɫr]/.test(c)?3:/^[mn]/.test(c)?2:/^v/.test(c)?1.5:1;
      return s.length<3&&s.every((c,i)=>!i||c!==s[i-1]&&!(s[i-1]==='t'&&/^t͡/.test(c))&&(open(c)>open(s[i-1])||open(c)===1&&/^[szʂʐɕfx]/.test(s[i-1])&&open(s[i-1])===1))}
    // Hindi: two consonants between vowels are split, and of three the last two stay together if the second is a glide, ɾ or l (ours, after Ohala 1999).
    if(lang==='hi')return s.length<2||s.length===2&&/^[jʋɾl]$/.test(s[1])&&s[0]!==s[1]&&!!more;
    // Indonesian: a stop or fricative with r, l or a glide after it stays together, and so does s with a stop at the start of a word or after a consonant.
    // Tagalog: between vowels only a stop or f with ɾ stays together. After a consonant or at the start, a group that ends in l, ɾ or a glide can begin a syllable.
    if(lang==='tl')return s.length<2||/^[lɾwj]$/.test(s.at(-1))&&!/^[ŋʔɾjwl]$/.test(s[0])&&(!!more||s.length===2&&s[1]==='ɾ'&&/^([pkbɡf]|[td]̪)$/.test(s[0]));
    if(lang==='id')return s.length<2||s.slice(0,-1).every(c=>/^([ptkbdɡfs]|t̪)$/.test(c))&&/^[lrɾwj]$/.test(s.at(-1))&&(s.length===2||s[0]==='s');
    // Mohawk: inside a word two consonants are split, unless the second is a glide or they are n with h or ɾ. See docs/text.md.
    if(lang==='moh')return s.length<2||/^[hʔ]$/.test(s[0])===false&&(s.length===2&&/^[jw]$/.test(s[1])||s[0]==='n'&&/^(h|ɾ|hɾ)$/.test(s.slice(1).join('')));
    // Danish: one consonant, or s, a stop and a glide or l or ʁ, in any part. Not ð ŋ, nor anything with stød.
    if(lang==='da')return !list.length||/^(s|ɕ|[bd]\u0325|ɡ\u030a|[pk]ʰ|tˢ|[fvhmnljʁwtɡkbdp])?([bd]\u0325|ɡ\u030a|[mnv])?[lʁjvn]?$/.test(list.join('').normalize('NFD'))&&list.join('')!=='ŋ'&&(list.length<2||!/^[lʁjw]/.test(list[0]))&&list.every((c,i)=>!i||c!==list[i-1]);
    // Nungon: one consonant. Only words that imitate a sound begin with k or b and ɾ.
    // Guaraní: one consonant, or h and w.
    // Basque: one consonant, or a stop or f with ɾ or l.
    if(lang==='eu')return s.length<2||s.length===2&&/^[lɾ]$/.test(s[1])&&/^[ptkbdɡfβðɣ]/.test(s[0])&&!/^[td]$/.test(s[0]+(s[1]==='l'?'':'.'));
    if(lang==='ngu')return s.length<2; // Balsas Nahuatl: one consonant.
    if(lang==='ta')return s.length<2||s.length===2&&/^[ɾl]$/.test(s[1])&&/^([ptkbdɡfs]|[td]̪|ʈ|ɖ)$/.test(s[0])&&!!more; // Tamil: one consonant, or after another consonant a stop with ɾ or l (ours).
    // Tok Pisin: one consonant, or one with l, ɾ or a glide after it. Words can also begin with s and a consonant. Between vowels a stop and l are split (ours).
    if(lang==='ga')return s.length<2||/^(ɫ|lʲ|ɾ|ɾʲ)$/.test(list.at(-1))&&/^([pbkɡfcɟxçvw]|t̪|d̪)$|^[ptkbdɡfv]ʲ$/.test(list.at(-2))&&(s.length===2||s.length===3&&!!more&&/^[sʃ]$/.test(list[0]))||!!more&&/^[sʃ]$/.test(list[0])&&s.length===2;
    if(lang==='tpi')return s.length<2||!!more&&s[0]==='s'&&legal(s.slice(1),lang,more)||/^[lɾjw]$/.test(s.at(-1))&&/^([ptkbdɡfvsmnh]|d͡ʒ)$/.test(s.at(-2))&&(s.length===2&&(!!more||s[1]!=='l')||s.length===3&&s[0]==='s'&&!!more);
    if(lang==='ht')return s.length<2||/^[lɣjwɥ]$/.test(s.at(-1))&&!/^[lɣjwɥŋ]$/.test(s.at(-2))&&(s.length===2||s.length===3&&(/^[jwɥ]$/.test(s[2])&&/^[lɣ]$/.test(s[1])||s[0]==='s'))||!more&&s[0]==='s'&&s.length===2&&/^[ptkmn]$/.test(s[1]); // Haitian Creole: one consonant, or one with l, ɣ or a glide after it.
    if(lang==='gn')return s.length<2||s.join('')==='hw';
    if(lang==='yuw')return s.length<2||s.length===2&&!more&&/^(kʰ|b)$/.test(list[0])&&s[1]==='ɾ';
    if(lang==='trq')return s.length<2||s.length===2&&/^[sʃɾ]$/.test(s[0])&&!/^[jsʃɾ]$/.test(s[1])||s.length===2&&s[1]==='j';
    if(lang==='din')return s.length<2||/^[^jw]?w?j?$/.test(list.map(c=>c.normalize('NFD')[0]).join(''));
    if(lang==='arn'||lang==='kk'||lang==='pjt'||lang==='hts'||lang==='kbd')return s.length<2; // In Kabardian longer groups begin only words (ours).
    if(lang==='hy')return s.length<2||s.length===2&&s[1]==='j';
    if(lang==='fr')s=s.map(c=>c==='χ'?'ʁ':c);
    if(lang==='el'&&s.length>1){
      // A palatal that comes from i, as in [matça], can follow any beginning.
      if(/^[çʝ]$/.test(s.at(-1))&&!/[ŋɲ]/.test(s.at(-2))||s.at(-1)==='ɲ'&&s.at(-2)==='m')return legal(s.slice(0,-1),lang);
      s=s.map(c=>velar[c]??c);
    }
    if(!s.length)return true;
    if(s.length===1)return (s[0]!=='ŋ'||lang==='mi')&&s[0]!=='ɴ'&&!(lang==='de'&&s[0]==='x')&&!(lang==='en'&&s[0]==='ʒ');
    // In Romance languages and German a glide can follow any beginning.
    if(['es','pt','it','fr','de'].includes(lang)&&/^[jwɥ]$/.test(s.at(-1)))return legal(s.slice(0,-1),lang)&&!/^[jwɥ]$/.test(s.at(-2));
    return onsets[lang].has(s.join(''));
  };
  // Tokens: {s} for a consonant, {s, glide, stress} for a vowel. Fills syllables around each vowel.
  function syllables(tokens,lang){
    const out=[];let waiting=[];
    for(const t of tokens){
      if(!isVowel(t.s)){waiting.push(t.s);continue}
      let cut=0;
      if(out.length){while(!legal(waiting.slice(cut),lang,cut>0))cut++;out.at(-1).coda.push(...waiting.slice(0,cut))}
      out.push({onset:waiting.slice(cut),nucleus:t.glide?[t.s,t.glide]:[t.s],coda:[],stress:t.stress??0,...(t.long&&{long:true}),...(t.stod&&{stod:true}),...(t.over&&{over:t.over}),...(t.drop&&{drop:true}),...(t.tone&&{tone:t.tone})});waiting=[];
    }
    if(!out.length)fail('A word needs a vowel');
    out.at(-1).coda.push(...waiting);
    return out;
  }
  const mark=['','ˈ','ˌ'];
  // Navajo tones: high, low, falling and rising, written over the vowel. Yoruba has high, mid and low.
  const TONED={H:'\u0301',L:'\u0300',M:'\u0304',HL:'\u0302',LH:'\u030c'}, toneMark=y=>typeof y.tone==='string'?TONED[y.tone]:'';
  const write=list=>list.map((y,i)=>(list.length>1&&mark[y.stress]||(i?'.':''))+y.onset.join('')+
    y.nucleus[0]+toneMark(y)+(y.drop?DROP:'')+(y.long?LONG:'')+(y.over===1&&!y.nucleus[1]?LONG:'')+(y.nucleus[1]?(y.nucleus[1].endsWith(NASAL)?y.nucleus[1][0]+GLIDE+NASAL:y.nucleus[1]+(!y.long&&pairs.includes(y.nucleus.join(''))?'':GLIDE)):'')+(y.over===1&&y.nucleus[1]?LONG:'')+(y.stod?CREAKY:'')+y.coda.join('')+(y.over===2?LONG:'')+(Array.isArray(y.tone)?y.tone:[]).map((l,i)=>LETTERS[l-1]+(y.creak===i+1?CREAKY:'')).join('')).join('').replace(/([ʷˤ])\u0329/g,SYLLABIC+'$1');
  // Read IPA. Dots and stress marks set the syllables. Without them the rules above do.
  const hummed=s=>/^[mnŋɲ]\u0329/.exec(s)?.[0];
  function read(text,lang='en'){
    let s=text.normalize('NFD').trim().replace(/^[[/]|[\]/]$/g,'').replace(/g/g,'ɡ').replace(/['’]/g,'ˈ').replace(/↓/g,DROP)
      .replace(/ʧ/g,'t͡ʃ').replace(/ʤ/g,'d͡ʒ').replace(/tʃ/g,'t͡ʃ').replace(/dʒ/g,'d͡ʒ');
    if(!s)fail('Type a word or its IPA');
    if(/\s/.test(s))fail('One word at a time');
    if(lang==='shi')return readBerber(s);
    if(lang==='th')s=s.replace(/r/g,'ɾ'); // Thai /r/ is most often a tap (Tingsabadh & Abramson 1993).
    const pieces=[[]],stress=[0],tones=[],creaks=[],asian=/^(zh|ko|th|vi)$/.test(lang);
    while(s){
      const creaky=lang==='trq'&&s[0]===CREAKY;if(creaky){s=s.slice(1);if(!/^([mnljβ]|ⁿd|ᵑɡ)/.test(s))fail('In Triqui ˀ goes before m n l j β, ⁿd or ᵑɡ')}
      const m='ˈˌ'.indexOf(s[0]);
      if(m>=0||s[0]==='.'){if(pieces.at(-1).length){pieces.push([]);stress.push(0)}if(m>=0)stress[stress.length-1]=m+1;s=s.slice(1);continue}
      if(LETTERS.includes(s[0])){
        if(!/^(zh|th|vi|trq)$/.test(lang))fail('Tone letters work only in Chinese, Thai, Triqui and Vietnamese for now');
        const [all]=(lang==='vi'?/^[˩˨˧˦˥ˀ]+/:/^[˩˨˧˦˥]+/).exec(s),run=all.replace(/ˀ/g,'');if(all!==run)creaks[pieces.length-1]=all.indexOf(CREAKY);if(!pieces.at(-1).length)fail('Tone letters go after a syllable');
        if(run.length>3)fail('A tone has at most three letters');
        tones[pieces.length-1]=[...run].map(l=>LETTERS.indexOf(l)+1);s=s.slice(all.length);if(s&&s[0]!=='.'){pieces.push([]);stress.push(0)}continue;
      }
      const own=(lang==='zh'?[...hums,'ɚ']:lang==='ko'?seoul:lang==='th'||lang==='yuw'?siam:lang==='vi'?viet:lang==='id'||lang==='tl'?java:lang==='da'?danes:[]).find(c=>s.startsWith(c.normalize('NFD')));
      const c=own??hummed(s)??consonants.find(c=>s.startsWith(c.normalize('NFD')))??vowels.find(v=>s.startsWith(v));
      if(!c&&(s[0]===LONG||s[0]===DROP))fail(lang==='ja'?'The marks ː and ꜜ go after a vowel':s[0]===LONG&&/^(de|da|tr|fi|ar|it|nv|mi|haw|hi|xh|th|vi|moh|kl|pjt|hts|yuw|kbd|din|mn|ngu|ta|ga|eve)$/.test(lang)?'The mark ː goes after a vowel':lang==='trq'?'The mark ː goes after a consonant in Triqui, whose vowels have no long and short kinds':lang==='ru'?'Russian has one long consonant, ɕː. Write others twice':'Length marks work only in Arabic, Danish, Dinka, Even, German, Greenlandic, Hadza, Irish, Italian, Hawaiian, Hindi, Kabardian, Māori, Mohawk, Mongolian, Navajo, Nungon, Turkish, Finnish, Estonian, Thai, Vietnamese, Xhosa, and Japanese for now, and pitch marks only in Japanese');
      if(c==='ɰ̃'.normalize('NFC')&&lang!=='ja')fail('No gestures yet for “ɰ̃” outside Japanese');
      if(!c)fail('No gestures yet for “'+s.match(/^.\p{M}*/u)[0]+'”');
      s=s.slice(c.normalize('NFD').length);
      if(lang==='da'&&!isVowel(c)){
        // Stød sits on a long vowel, a glide, or the voiced consonant after a short vowel.
        let d=DANES[c]??c;if(s[0]===CREAKY){if(!/^([mnŋlʁjwv]|ð\u031e)$/.test(c)||!isVowel(pieces.at(-1).at(-1)?.s??''))fail('Stød, ˀ, goes after a long vowel, a glide, or a voiced consonant that follows its vowel');d+=CREAKY;s=s.slice(1)}
        pieces.at(-1).push({s:d});continue;
      }
      if(s[0]===TENSE||s[0]===HELD)fail(lang==='ko'?'“'+c+s[0]+'” is not a Korean sound':'Tense consonants work only in Korean for now, and unreleased ones only in Korean, Thai, Vietnamese, Indonesian, Tagalog, and Nungon');
      // In Estonian ː after a consonant makes it long between vowels, and ːː overlong. Before a dot, a consonant or the end, ː means overlong.
      if(lang==='et'&&!isVowel(c)&&s[0]===LONG){
        const n=/^ː+/.exec(s)[0].length,last=pieces.at(-1).findLast(t=>isVowel(t.s));s=s.slice(n);
        if(n>2||!last)fail('A sound is short, long ː, or overlong ːː, and only after a vowel');
        const between=isVowel(s[0]??'');if(between)pieces.at(-1).push({s:c});if(!between||n===2)last.over=2;
        pieces.at(-1).push({s:c});continue;
      }
      const t={s:(creaky?CREAKY:'')+c};if(isVowel(c)&&s[0]===NASAL){t.s+=NASAL;s=s.slice(1)}
      // Triqui: a long consonant begins a word of one syllable.
      if(lang==='trq'&&!isVowel(c)&&s[0]===LONG){t.s+=LONG;s=s.slice(1)}
      if((lang==='nv'||lang==='yo'||lang==='hts')&&isVowel(c)){
        const m=/^[\u0300-\u0304\u030c]*/.exec(s)[0],k=Object.keys(TONED).find(k=>m.includes(TONED[k]));
        if(!t.s.endsWith(NASAL)&&m.includes(NASAL))t.s+=NASAL;
        t.tone=k??(lang==='yo'?'M':'L');s=s.slice(m.length);
        if(lang==='yo'?t.tone.length>1:t.tone==='M')fail(lang==='yo'?'A Yoruba vowel is high, mid, or low':'A '+(lang==='hts'?'Hadza':'Navajo')+' vowel is high or low');
        if(s[0]===LONG){t.long=true;s=s.slice(1)}
        if(!t.long&&t.tone.length>1&&s[1]!==GLIDE)fail('Only a long vowel can rise or fall in '+(lang==='hts'?'Hadza':'Navajo'));
      }
      // Xhosa tones are optional, because its spelling leaves them out.
      if(lang==='xh'&&isVowel(c)){
        const k=Object.keys(TONED).find(k=>s.startsWith(TONED[k]));
        if(k){if(k==='M')fail('A Xhosa vowel is high, low, falling, or rising');t.tone=k;s=s.slice(1)}
      }
      // Dinka: breathy voice, then a tone, on any vowel. Length follows below.
      if(lang==='din'&&isVowel(c)){
        const m=/^[\u0300-\u0324]*/.exec(s)[0],k=Object.keys(TONED).find(k=>m.includes(TONED[k]));s=s.slice(m.length);
        if(m.includes(BREATHY))t.s+=BREATHY;
        if(k==='M')fail('A Dinka syllable is low, high, rising or falling');if(k)t.tone=k;
      }
      // Balsas Nahuatl: some vowels have a high tone, and the others have none.
      if(lang==='ngu'&&isVowel(c)&&s[0]===TONED.H){t.tone='H';s=s.slice(1)}
      // Mohawk: the stressed vowel is high if short, and rises or falls if long.
      if(lang==='moh'&&isVowel(c)){
        const k=Object.keys(TONED).find(k=>s.startsWith(TONED[k]));if(k){t.tone=k;s=s.slice(1)}
        if(s[0]===LONG){t.long=true;s=s.slice(1)}
        if(k&&(t.long?!/^(LH|HL)$/.test(k):k!=='H')||t.long&&!k)fail('A stressed Mohawk vowel is short and high, or long and rising or falling');
      }
      // In Japanese a vowel can be voiceless or long, and pitch can fall after its first beat.
      if(lang==='ja'&&isVowel(c)){
        if(s[0]===QUIET){t.s+=QUIET;s=s.slice(1)}
        for(;s[0]===LONG||s[0]===DROP;s=s.slice(1))t[s[0]===LONG?'long':'drop']=true;
      }
      if(/^(de|da|tr|fi|et|ar|it|mi|haw|hi|xh|th|vi|kl|pjt|yuw|kbd|din|mn|ngu|ta|ga|eve)$/.test(lang)&&isVowel(c)&&s[0]===LONG){t.long=true;s=s.slice(1);if(/^(et|din)$/.test(lang)&&s[0]===LONG){t.over=1;s=s.slice(1)}}
      const next=s[0],wavy=isVowel(next??'')&&s[1]===GLIDE&&s[2]===NASAL; // A nasal glide, as in *ão*.
      if(wavy&&isVowel(c)){t.glide=next+NASAL;s=s.slice(3)}
      else if(isVowel(c)&&next&&isVowel(next)&&(!hums.includes(s.slice(0,2)))&&(s[1]===GLIDE||!t.long&&pairs.includes(c+next))){t.glide=next;s=s.slice(s[1]===GLIDE?2:1);if(lang==='et'&&s[0]===LONG){t.over=1;s=s.slice(1)}}
      if(lang==='da'&&isVowel(c)&&s[0]===CREAKY){if(!t.long&&!t.glide)fail('Stød, ˀ, needs a long vowel, a glide, or a voiced consonant');t.stod=true;s=s.slice(1)}
      pieces.at(-1).push(t);
    }
    const out=pieces.filter(p=>p.length).flatMap((p,i)=>{const y=syllables(p,lang);y[0].stress=stress[i];if(tones[i]){if(y.length>1)fail('Put a dot between syllables. Each has its own tone');y[0].tone=tones[i];if(creaks[i])y[0].creak=creaks[i]}return y});
    if(lang==='xh'&&out.some(y=>y.tone))for(const y of out)y.tone??='L';
    if(lang==='th')siamese(out);
    if(lang==='vi')hanoi(out);
    if(lang==='trq')itunyoso(out);
    if(lang==='din')luanyjang(out);
    if(asian&&out.some(y=>y.stress))fail(lang==='ko'?'Korean has no stress marks':({zh:'Chinese',th:'Thai',vi:'Vietnamese'})[lang]+' words here have tones, not stress marks');
    return out;
  }
  // --- English -------------------------------------------------------------------------------------------------
  const arpa={AA:'ɑ',AE:'æ',AH:'ʌ',AO:'ɔ',AW:'aʊ',AY:'aɪ',EH:'ɛ',ER:'ɜ',EY:'eɪ',IH:'ɪ',IY:'i',OW:'oʊ',OY:'ɔɪ',UH:'ʊ',UW:'u',
    B:'b',CH:'t͡ʃ',D:'d',DH:'ð',F:'f',G:'ɡ',HH:'h',JH:'d͡ʒ',K:'k',L:'l',M:'m',N:'n',NG:'ŋ',P:'p',R:'ɹ',S:'s',SH:'ʃ',T:'t',TH:'θ',V:'v',W:'w',Y:'j',Z:'z',ZH:'ʒ'};
  function fromArpa(line){
    const tokens=line.split(' ').flatMap(p=>{
      const [,name,digit]=/^([A-Z]+)(\d?)$/.exec(p)??fail('Unknown sound '+p),s=arpa[name]??fail('Unknown sound '+p),stress=+digit;
      if(!digit)return [{s}];
      const [v,glide]=!stress&&(name==='AH'||name==='ER')?['ə']:[...s];
      return [{s:v,...(glide&&{glide}),stress},...(name==='ER'?[{s:'ɹ'}]:[])];
    });
    const list=syllables(tokens,'en');
    // Breath after /p t k/ that begin a word or a stressed syllable. A tap for /t d/ between vowels before an unstressed one.
    // The dictionary gives the last vowel of *tomato* and *photo* a second stress. It is treated as unstressed here.
    const tail=list.at(-1);if(list.length>1&&tail.stress===2&&!tail.coda.length&&tail.nucleus[0]==='o')tail.stress=0;
    list.forEach((y,i)=>{
      const [c]=y.onset,before=list[i-1];
      if('ptk'.includes(c??'-')&&(!i||y.stress))y.onset[0]=c+'ʰ';
      else if('td'.includes(c??'-')&&y.onset.length===1&&i&&!y.stress&&(!before.coda.length||before.coda.at(-1)==='ɹ')&&!(y.nucleus[0]==='ə'&&y.coda[0]==='n'))y.onset[0]='ɾ';
    });
    return write(list);
  }
  // The dictionary is one long string, a word and its sounds on each line. See text/build.cjs.
  function english(word,dictionary){
    const w=word.toLowerCase().replace(/’/g,"'"),at=dictionary.text.indexOf('\n'+w+' ');
    if(at<0)return [];
    const end=dictionary.text.indexOf('\n',at+1),codes=dictionary.text.slice(at+w.length+2,end).split(' ');
    return [...new Set(codes.map(c=>fromArpa([...c].map(x=>dictionary.sounds[x.charCodeAt(0)-dictionary.first]).join(' '))))];
  }
  // --- Danish --------------------------------------------------------------------------------------------------
  // One pronunciation in the letters of NST, as in text/danish.js. 6 is three sounds: [ɐ] in a weak open syllable, [ɐ̯] after a vowel, and [ʌ] elsewhere.
  const NST={b:'b\u0325',d:'d\u0325',g:'ɡ\u030a',p:'pʰ',t:'tˢ',k:'kʰ',m:'m',n:'n',N:'ŋ',f:'f',v:'v',s:'s',S:'ɕ',h:'h',j:'j',w:'w',l:'l',R:'ʁ',D:'ð\u031e',
    i:'i',e:'e',E:'ɛ',a:'a',A:'ɑ',y:'y',2:'ø',9:'œ',u:'u',o:'o',O:'ɔ',Q:'ɒ','@':'ə'};
  function fromNst(code){
    return write(code.split('$').map(part=>{
      const m=/^([!%]?)([bdgptkmnNfvsShjwlRD]*)([ieEaAy29uoOQ6@])(:?)(\??)([jw6]?)(\??)((?:[bdgptkmnNfvsSlRDjw]\??)*)$/.exec(part)??fail('Not a Danish syllable: '+part),[,mark,before,v,long,cut,glide,cut2,rest]=m;
      const stress=mark==='!'?1:mark?2:0,coda=rest.match(/.\??/g)??[],stod=!!(cut||cut2);
      if(stod&&!long&&!glide)fail('Stød on a short vowel: '+part);
      return {onset:[...before].map(c=>NST[c]),nucleus:[v==='6'?!stress&&!coda.length&&!glide?'ɐ':'ʌ':v==='a'&&long?'æ':NST[v],...(glide?[{j:'i',w:'u',6:'ɐ'}[glide]]:[])],coda:coda.map(c=>NST[c[0]]+(c[1]?CREAKY:'')),stress,...(long&&{long:true}),...(stod&&{stod:true})};
    }));
  }
  function danish(word,dictionary){
    const w=word.toLowerCase().normalize('NFC').replace(/aa/g,a=>dictionary.text.includes('\n'+word.toLowerCase().normalize('NFC')+' ')?a:'å'),at=dictionary.text.indexOf('\n'+w+' ');
    return at<0?[]:[...new Set(dictionary.text.slice(at+w.length+2,dictionary.text.indexOf('\n',at+1)).split(' ').map(fromNst))];
  }
  // --- Spanish -------------------------------------------------------------------------------------------------
  // Words where x is pronounced like j. The spelling does not show it.
  const jota=/^(m[eé]xico|mexican[oa]s?|oaxaca|oaxaqueñ[oa]s?|texas|texan[oa]s?|ximena)$/;
  function spanish(word){
    let w=word.toLowerCase().normalize('NFC');
    if(!/^[a-zñáéíóúü]+$/.test(w))fail('Use Spanish letters only');
    if(jota.test(w))w=w.replace('x','j');
    // Silent letters and letter pairs. Capitals stand for sounds that a single letter does not show.
    w=w.replace(/^ps(?=[ií])/,'s').replace(/ch/g,'C').replace(/^h?i(?=[aeoáéó])/,'Y').replace(/^hu(?=[aeoáéó])/,'W').replace(/([aeiouáéíóú])hu(?=[aeoáéó])/g,'$1W').replace(/h/g,'')
      .replace(/ll/g,'Y').replace(/rr/g,'R').replace(/^r|(?<=[lns])r/g,'R').replace(/qu(?=[eiéí])/g,'k').replace(/q/g,'k')
      .replace(/gu(?=[eiéí])/g,'G').replace(/ü/g,'u').replace(/g(?=[eiéí])/g,'x!').replace(/j/g,'x!').replace(/sc(?=[eiéí])/g,'s').replace(/c(?=[eiéí])/g,'s').replace(/[cq]/g,'k').replace(/z/g,'s')
      .replace(/^x(?!!)/,'s').replace(/x(?!!)/g,'ks').replace(/x!/g,'X').replace(/y$/,'I').replace(/^y$/,'i').replace(/y(?![aeiouáéíóú])/g,'i').replace(/y/g,'Y').replace(/w/g,'W').replace(/v/g,'b').replace(/([^aeiouáéíóú])\1/g,'$1');
    const plain={'á':'a','é':'e','í':'i','ó':'o','ú':'u'},single={C:'t͡ʃ',Y:'ʝ',R:'r',G:'ɡ',g:'ɡ',X:'x','ñ':'ɲ',W:'w',r:'ɾ'};
    const chars=[...w],strong=c=>/[aeoáéóíú]/.test(c??''),tokens=[];
    const stressAt=chars.findIndex(c=>c in plain);
    let accent=-1;
    for(let i=0;i<chars.length;i++){
      const c=chars[i],next=chars[i+1];
      // An unaccented i or u beside another vowel is a glide: before it, a consonant; after it, part of the same vowel.
      if(/[iu]/.test(c)&&(strong(next)||/[iu]/.test(next??'')&&next!==c)){tokens.push({s:c==='i'?'j':'w'});continue}
      if(/[aeiouáéíóú]/.test(c)){
        const t={s:plain[c]??c};
        if((next==='I'||/[iu]/.test(next??'')&&next!==c&&!strong(chars[i+2]))){t.glide=next==='u'?'u':'i';i++}
        if(chars.indexOf(c,stressAt)===stressAt&&stressAt===i-(t.glide?1:0))accent=tokens.length;
        tokens.push(t);
      }else if(c==='I')tokens.push({s:'i'});
      else tokens.push({s:c==='n'&&/[kgGXW]/.test(next??'')?'ŋ':c==='n'&&/[bpm]/.test(next??'')?'m':single[c]??c});
    }
    if(accent>=0)tokens[accent].accent=true;
    const list=syllables(tokens,'es'),nuclei=tokens.filter(t=>isVowel(t.s)),given=nuclei.findIndex(t=>t.accent);
    // Written accent, else next to last after a vowel, n or s, else last.
    const n=list.length,open=/[aeiouns]$/.test(w);
    list[given>=0?given:n>1&&open?n-2:n-1].stress=1;
    // b d g soften unless they start the word or follow a nasal. After l, only d stays a stop.
    let last='';
    for(const y of list)for(const part of [y.onset,y.nucleus,y.coda])part.forEach((s,i)=>{
      if(s in soft&&last&&!'mnŋɲ'.includes(last)&&!(s==='d'&&last==='l'))part[i]=soft[s];
      last=s;
    });
    return [write(list)];
  }
  // --- Turkish and Finnish -------------------------------------------------------------------------------------
  // One consonant begins the next syllable, or a stop or f with r or l after another consonant, as in *kontrol*.
  function divide(tokens,lang){
    const out=[];let waiting=[];
    for(const t of tokens){
      if(!isVowel(t.s)){waiting.push(t.s);continue}
      const n=waiting.length,keep=!out.length?n:n>2&&onsets[lang].has(waiting.slice(-2).map(bare).join(''))?2:Math.min(n,1);
      if(out.length)out.at(-1).coda.push(...waiting.slice(0,n-keep));
      out.push({onset:waiting.slice(n-keep),nucleus:t.glide?[t.s,t.glide]:[t.s],coda:[],stress:0,...(t.long&&{long:true})});waiting=[];
    }
    if(!out.length)fail('A word needs a vowel');
    out.at(-1).coda.push(...waiting);
    return out;
  }
  // Turkish words whose stress is not on the last syllable, and the syllable that has it. A short list by hand (ours).
  const early={nasıl:1,hangi:1,şimdi:1,sonra:1,belki:1,ancak:1,yalnız:1,anne:1,abla:1,teyze:1,banka:1,radyo:1,merhaba:1,gazete:2,lokanta:2};
  function turkish(word){
    const name=/^\p{Lu}\p{Ll}/u.test(word.normalize('NFC')),w=word.normalize('NFC').replace(/I/g,'ı').replace(/İ/g,'i').toLowerCase().normalize('NFC');
    if(!/^[abcçdefgğhıijklmnoöprsştuüvyzâîû]+$/.test(w))fail('Use Turkish letters only');
    const V={a:'a',e:'e','ı':'ɯ',i:'i',o:'o','ö':'ø',u:'u','ü':'y','â':'a','î':'i','û':'u'},C={c:'d͡ʒ','ç':'t͡ʃ',j:'ʒ','ş':'ʃ',y:'j',r:'ɾ'},ch=[...w],tokens=[];
    // k and g are made further forward next to a front vowel, or before â and û.
    const front=i=>{let j=i+1;if(/[lr]/.test(ch[j]??'')&&V[ch[j+1]])j++;if(V[ch[j]])return /[eiöüâîû]/.test(ch[j]);for(j=i-1;j>=0;j--)if(V[ch[j]])return /[eiöüî]/.test(ch[j]);return false};
    for(let i=0;i<ch.length;i++){
      const c=ch[i],next=ch[i+1];
      if(V[c]){tokens.push({s:V[c],...(/[âîû]/.test(c)&&{long:true})});continue}
      if(c==='ğ'){
        // Silent. It lengthens the vowel before it, joins two equal vowels into a long one, and between e and i it is a glide.
        const last=tokens.at(-1);if(!last||!isVowel(last.s))fail('ğ follows a vowel');
        if(!V[next])last.long=true;
        else if(/[ei]/.test(last.s)&&/[ei]/.test(next))tokens.push({s:'j'});
        else if(V[next]===last.s){last.long=true;i++}
        continue;
      }
      if(c==='k'||c==='g'){tokens.push({s:front(next===c?i+1:i)?c==='k'?'c':'ɟ':c==='k'?'k':'ɡ'});continue}
      if(c==='n'&&/[kg]/.test(next??'')){tokens.push({s:front(i+1)?'ɲ':'ŋ'});continue}
      tokens.push({s:C[c]??c});
    }
    const list=divide(tokens,'tr');
    // Breath after p t k before a vowel.
    list.forEach(y=>{const [c]=y.onset;if(y.onset.length===1&&/^[ptkc]$/.test(c))y.onset[0]=c+'ʰ'});
    const n=list.length,heavy=y=>!!(y.long||y.coda.length),at=k=>write(list.map((y,i)=>({...y,stress:+(i===k)})));
    const yor=/[ıiuü]yor(um|sun|uz|sunuz|lar)?$/.exec(w);let main=n-1;
    if(early[w])main=early[w]-1;
    else if(yor)main=n-1-{'':1,um:2,sun:2,uz:2,sunuz:3,lar:2}[yor[1]??''];
    // Names of places are stressed earlier: third from the end if that syllable is heavy and the next one light, else second (Sezer 1983).
    else if(name&&n>1)return [...new Set([at(n>2&&heavy(list[n-3])&&!heavy(list[n-2])?n-3:n-2),at(n-1)])];
    return [at(main)];
  }
  // --- Maori and Yoruba ----------------------------------------------------------------------------------------
  // Every syllable ends in a vowel. Two vowels share a syllable if the second is higher in the mouth (ours, see docs/text.md).
  // --- Polish --------------------------------------------------------------------------------------------------
  // Voiced and voiceless partners. In a run of these the last one decides, except w and rz, which follow what is before them.
  const POLISH_PAIRS=[['b','p'],['d','t'],['ɡ','k'],['ɟ','c'],['v','f'],['z','s'],['ʐ','ʂ'],['ʑ','ɕ'],['ɣ','x'],['d͡z','t͡s'],['ɖ͡ʐ','ʈ͡ʂ'],['d͡ʑ','t͡ɕ']],
    dull=s=>POLISH_PAIRS.find(p=>p[0]===s)?.[1]??s,bright=s=>POLISH_PAIRS.find(p=>p[1]===s)?.[0]??s,noisyPl=s=>s==='ç'||POLISH_PAIRS.some(p=>p.includes(s));
  // Words from Greek and Latin with stress one syllable earlier, by their beginnings. Not complete.
  const EARLIER=/^(muzy|fizy|polity|matematy|gramaty|fabry|amery|afry|techni|grafi|logi|klini|publi|poety|chemi|botani|mechani|krony|taktyk|ryzyk|repliki)k|^(opera|prezydent|uniwersytet|republik|rzeczpospolit)/;
  function polish(word){
    const w=word.toLowerCase().normalize('NFC').replace(/-/g,'');
    if(!w)fail('Type a word');
    const bad=/[^aąbcćdeęfghijklłmnńoóprsśtuwyzźżvxq]/.exec(w);if(bad)fail('“'+bad[0]+'” is not a Polish letter');
    if(/[vxq]/.test(w))fail('Polish spelling does not use v, x, or q. Spell the word by its sound');
    const letters={a:'a',e:'ɛ',i:'i',o:'ɔ','ó':'u',u:'u',y:'ɨ','ą':'ą','ę':'ę',b:'b',c:'t͡s','ć':'t͡ɕ',d:'d',f:'f',g:'ɡ',h:'x',j:'j',k:'k',l:'l','ł':'w',m:'m',n:'n','ń':'ɲ',p:'p',r:'r',s:'s','ś':'ɕ',t:'t',w:'v',z:'z','ź':'ʑ','ż':'ʐ',
      ch:'x',cz:'ʈ͡ʂ',dz:'d͡z','dź':'d͡ʑ','dż':'ɖ͡ʐ',rz:'ʐ',sz:'ʂ'}, softened={'t͡s':'t͡ɕ','d͡z':'d͡ʑ',s:'ɕ',z:'ʑ',n:'ɲ',k:'c','ɡ':'ɟ',x:'ç'};
    const apart=/mar(?=z[nłl])|(?<=za)mar(?=z[aną])|^tar(?=zan)|^mur(?=za)/.exec(w), cut=apart?apart.index+apart[0].length-1:-1; // r and z are two sounds here.
    const list=[];
    for(let i=0;i<w.length;){
      let k=w.slice(i,i+2);if(!letters[k]||k.length<2||i===cut||k==='dz'&&/^(od|nad|pod|przed)$/.test(w.slice(0,i+1))&&/^[aeou]?[^aeiouyąę]/.test(w.slice(i+2)))k=w[i];
      const s=letters[k],after=w[i+k.length],vowelAfter=/[aąeęoóuy]/.test(w[i+k.length+1]??'');
      i+=k.length;
      if(after==='i'&&!'aeiouyąęóćńśźj'.includes(k)&&!/^(cz|sz|ż|rz|dż)$/.test(k)){
        // An i after a consonant softens it. Before another vowel that is all it does, except after lips, l, t, d and r, where it is [j].
        list.push({s:softened[s]??s,...(k==='rz'&&{follows:true}),...(k==='w'&&{follows:true})});
        if(vowelAfter){if(!softened[s])list.push({s:'j'});i++}
        else if(w.slice(i)==='ii'){list.push({s:'j'});i++} // As in *unii*.
        continue;
      }
      if((k==='u')&&/[ae]$/.test(w.slice(0,i-1))&&!(/^(na|za|nie|prze)$/.test(w.slice(0,i-1))&&!/^zauto/.test(w))&&/[^aeiouyąęó]/.test(after??'x')){list.push({s:'w'});continue}
      list.push({s,...((k==='rz'||k==='w')&&{follows:true})});
    }
    // ł between two consonants, or last after a stop, is silent, as in *jabłko* and *mógł*.
    for(let i=list.length-1;i>0;i--)if(list[i].s==='w'&&noisyPl(list[i-1].s)&&(i<list.length-1?noisyPl(list[i+1].s):/^[pbtdkɡ]$/.test(list[i-1].s)))list.splice(i,1);
    // Nasal letters.
    const out=[];
    list.forEach((t,i)=>{
      if(t.s!=='ą'&&t.s!=='ę'){out.push(t);return}
      const v=t.s==='ą'?'ɔ':'ɛ',n=list[i+1]?.s;
      const like=/^[pb]$/.test(n)?'m':/^(t|d|t͡s|d͡z|ʈ͡ʂ|ɖ͡ʐ)$/.test(n)?'n':/^(t͡ɕ|d͡ʑ)$/.test(n)?'ɲ':/^[kɡcɟ]$/.test(n)?'ŋ':'';
      if(like)out.push({s:v},{s:like});
      else if(n==='l'||n==='w'||!n&&v==='ɛ')out.push({s:v});
      else out.push({s:v,glide:(/^[ɕʑ]$/.test(n)?'i':'u')+NASAL});
    });
    for(let i=0;i<out.length-1;i++){
      if(out[i].s==='n'&&/^[kɡcɟ]$/.test(out[i+1].s))out[i].s='ŋ';
      if(/^[sz]$/.test(out[i].s)&&/^(t͡ɕ|d͡ʑ)$/.test(out[i+1].s))out[i].s=out[i].s==='s'?'ɕ':'ʑ';
      if(out[i].s==='n'&&/^(t͡ɕ|d͡ʑ)$/.test(out[i+1].s))out[i].s='ɲ';
    }
    // Voicing of runs of stops and fricatives.
    for(let i=0;i<out.length;i++){
      if(!noisyPl(out[i].s))continue;
      let j=i;while(noisyPl(out[j+1]?.s??''))j++;
      // A w after r also follows what is before the r, as in *trwać*.
      if(i>1&&out[i].follows&&out[i].s==='v'&&out[i-1].s==='r'&&noisyPl(out[i-2].s)&&out[i-2].s===dull(out[i-2].s)){out[i].s='f';continue}
      const run=out.slice(i,j+1),last=run.findLastIndex(t=>!t.follows),own=last<0?true:run[last].s!==dull(run[last].s),voice=j<out.length-1&&own;
      for(const t of run)t.s=voice?bright(t.s):dull(t.s);
      i=j;
    }
    const all=syllables(out.map(({s,glide})=>({s,...(glide&&{glide})})),'pl'),n=all.length;
    const back=/(li|ły)(śmy|ście)$|[łl][aoiy]?by[mś]?$/.test(w)?/by(śmy|ście)$/.test(w)?4:3:/(li|ły)by(śmy|ście)$/.test(w)?4:EARLIER.test(w)&&n>2&&/(k[aąęio]|ce|kom|kach|opera|opery|operę|prezydent|uniwersytet)$/.test(w)?3:2;
    const main=Math.max(0,n-back);all[main].stress=1;
    if(main>1)all[0].stress=2; // A weaker stress on the first syllable of longer words.
    return [write(all)];
  }
  // --- Swahili and Xhosa -----------------------------------------------------------------------------------------
  const HUM='\u0329', hum=s=>/^[mnŋɲ]\u0329$/.test(s);
  function swahili(word){
    const w=word.toLowerCase().normalize('NFC').replace(/[’ʼ‘`]/g,"'").replace(/-/g,'');
    if(!w)fail('Type a word');
    const bad=/[^abcdefghijklmnoprstuvwyz']/.exec(w)??/c(?!h)|(?<!ng)'/.exec(w);if(bad)fail('“'+bad[0]+'” is not used this way in Swahili spelling');
    const table={"ng'":'ŋ',ch:'t͡ʃ',sh:'ʃ',th:'θ',dh:'ð',gh:'ɣ',kh:'x',ny:'ɲ',mb:'ᵐb',nd:'ⁿd',nj:'ⁿd͡ʒ',ng:'ᵑɡ',nz:'ⁿz',mv:'ᶬv',a:'a',e:'ɛ',i:'i',o:'ɔ',u:'u',b:'ɓ',d:'ɗ',j:'ʄ',g:'ɠ',f:'f',h:'h',k:'k',l:'l',m:'m',n:'n',p:'p',r:'ɾ',s:'s',t:'t',v:'v',w:'w',y:'j',z:'z'};
    const out=[];const vowelsLeft=t=>(t.match(/[aeiou]/g)??[]).length;
    for(let i=0;i<w.length;){
      const rest=w.slice(i),k=[3,2,1].map(n=>rest.slice(0,n)).find(k=>table[k]),next=rest[1]??'';
      if(!k)fail('“'+rest[0]+'” is not used this way in Swahili spelling');
      // A nasal is a syllable of its own when nothing else could carry the stress, as in *mbwa*, or before most other consonants.
      const alone=i===0&&vowelsLeft(rest)===1&&/^(m[bv]|n[djgz])/.test(rest)&&k!=="ng'";
      const m=rest[0]==='m'&&/[^aeiouwybv]/.test(next)&&(i===0||!/[pf]/.test(next)),n=i===0&&rest[0]==='n'&&/[^aeiouwydjgz]/.test(next);
      if(alone||m||n){
        out.push({s:(rest[0]==='m'?'m':/^ng/.test(rest)?'ŋ':/^n(j|ch|y)/.test(rest)?'ɲ':'n')+HUM});i++;
        if(alone){const c=[2,1].map(n=>w.slice(i,i+n)).find(k=>table[k]);out.push({s:{b:'b',d:'d',g:'ɡ',j:'d͡ʒ'}[c]??table[c]});i+=c.length}
        continue;
      }
      out.push({s:table[k]});i+=k.length;
    }
    const all=syllables(out,'sw'),flat={'ɓ':'b','ɗ':'d','ʄ':'d͡ʒ','ɠ':'ɡ'};for(const y of all)y.coda=y.coda.map(s=>flat[s]??s);
    all[Math.max(0,all.length-2)].stress=1;
    return [write(all)];
  }
  const XHOSA=(()=>{
    const t={a:'a',e:'ɛ',i:'i',o:'ɔ',u:'u',ph:'pʰ',p:'pʼ',bh:'bʱ',b:'ɓ',th:'tʰ',t:'tʼ',d:'dʱ',kh:'kʰ',k:'kʼ',g:'ɡʱ',tyh:'cʰ',ty:'cʼ',dy:'ɟʱ',tsh:'t͡ʃʼ',thsh:'t͡ʃʰ',ths:'t͡sʰ',ts:'t͡sʼ',j:'d͡ʒʱ',dz:'d͡z',
      f:'f',v:'v',s:'s',z:'z',sh:'ʃ',hl:'ɬ',dl:'ɮ',rh:'x',gr:'ɣ',h:'ɦ',hh:'ɦ',m:'m',n:'n',ny:'ɲ',nyh:'ɲ',"ng'":'ŋ',l:'l',r:'r',w:'w',y:'j',mh:'m',nh:'n',
      mp:'ᵐpʼ',mb:'ᵐb',nt:'ⁿtʼ',nd:'ⁿd',nk:'ᵑkʼ',ng:'ᵑɡ',nts:'ⁿt͡sʼ',ntsh:'ⁿt͡ʃʼ',nj:'ⁿd͡ʒ',nz:'ⁿz',ntl:'ⁿt͡ɬʼ',ndl:'ⁿd͡ɮ',mv:'ᶬv',nty:'ᶮcʼ',ndy:'ᶮɟ'};
    for(const [c,s] of [['c','ǀ'],['q','ǃ'],['x','ǁ']])Object.assign(t,{[c]:'k͡'+s,[c+'h']:'k͡'+s+'ʰ',['g'+c]:'ɡ͡'+s+'ʱ',['n'+c]:'ŋ͡'+s,['ng'+c]:'ŋ͡'+s+'ʱ',['nk'+c]:'ᵑk͡'+s+'ʼ'});
    return t;
  })();
  function xhosa(word){
    const w=word.toLowerCase().normalize('NFD').replace(/[’ʼ‘`]/g,"'").replace(/-/g,'');
    if(!w)fail('Type a word');
    const tones={'\u0301':'H','\u0300':'L','\u0302':'HL','\u030c':'LH','\u0308':'LH'},out=[];
    for(let i=0;i<w.length;){
      if(w.startsWith('kr',i))fail('No gestures yet for Xhosa kr');
      const rest=w.slice(i),k=[4,3,2,1].map(n=>rest.slice(0,n)).find(k=>XHOSA[k]);
      if(!k)fail('“'+rest.match(/^.\p{M}*/u)[0].normalize('NFC')+'” is not used this way in Xhosa spelling');
      i+=k.length;
      if(/^[aeiou]$/.test(k)){
        const tone=tones[w[i]];if(tone)i++;if(/^\p{M}/u.test(w.slice(i)))fail('A Xhosa vowel has one tone mark');
        out.push({s:XHOSA[k],...(tone&&{tone})});continue;
      }
      // m before a consonant is a syllable of its own, as in *amkela*. Before b p v h it is only after the u- that begins many nouns.
      if(/^m([^aeiouwyh]|h)/.test(rest)&&(!/^m([bpv]|h(?!l))/.test(rest)||out.length===1&&out[0].s==='u')){out.push({s:'m'+HUM});i+=1-k.length;continue}
      out.push({s:XHOSA[k]});
    }
    const all=syllables(out,'xh');
    if(all.some(y=>y.coda.length))fail('Every Xhosa syllable ends in a vowel, or is an m');
    // The last syllable but one is long when a word is said alone.
    const y=all.at(-2);if(y&&!hum(y.nucleus[0]))y.long=true;
    if(all.some(y=>y.tone))for(const y of all)y.tone??='L';
    // tsh is spelled the same with a puff of breath and as an ejective. Breath comes first, as in most words of Wiktionary.
    const ipa=write(all);return /(?<!ⁿ)t͡ʃʼ/.test(ipa)?[ipa.replace(/(?<!ⁿ)t͡ʃʼ/g,'t͡ʃʰ'),ipa]:[ipa];
  }
  // --- Georgian -------------------------------------------------------------------------------------------------
  const MKHEDRULI={'ა':'ɑ','ბ':'b','გ':'ɡ','დ':'d','ე':'ɛ','ვ':'v','ზ':'z','თ':'tʰ','ი':'i','კ':'kʼ','ლ':'l','მ':'m','ნ':'n','ო':'ɔ','პ':'pʼ','ჟ':'ʒ','რ':'ɾ','ს':'s','ტ':'tʼ','უ':'u','ფ':'pʰ','ქ':'kʰ','ღ':'ɣ','ყ':'qʼ','შ':'ʃ','ჩ':'t͡ʃʰ','ც':'t͡sʰ','ძ':'d͡z','წ':'t͡sʼ','ჭ':'t͡ʃʼ','ხ':'x','ჯ':'d͡ʒ','ჰ':'h'};
  // The national romanization. An apostrophe marks an ejective.
  const LATIN_KA={a:'ა',b:'ბ',g:'გ',d:'დ',e:'ე',v:'ვ',z:'ზ',t:'თ',i:'ი',"k'":'კ',l:'ლ',m:'მ',n:'ნ',o:'ო',"p'":'პ',zh:'ჟ',r:'რ',s:'ს',"t'":'ტ',u:'უ',p:'ფ',k:'ქ',gh:'ღ',"q'":'ყ',sh:'შ',ch:'ჩ',ts:'ც',dz:'ძ',"ts'":'წ',"ch'":'ჭ',kh:'ხ',j:'ჯ',h:'ჰ'};
  function georgian(word){
    let w=word.toLowerCase().normalize('NFC').replace(/[’ʼ‘`]/g,"'").replace(/-/g,'');
    if(!w)fail('Type a word');
    const out=[];
    if(/[a-z]/.test(w)&&/\p{Script=Georgian}/u.test(w))fail('Use Georgian letters or Latin letters, not both');
    while(w){
      const k=MKHEDRULI[w[0]]?w[0]:[3,2,1].map(n=>w.slice(0,n)).find(k=>Object.hasOwn(LATIN_KA,k));
      if(!k)fail(w[0]==='q'?'Write ყ as q\'':'“'+w.match(/^.\p{M}*/u)[0]+'” is not a letter of Georgian spelling');
      out.push({s:MKHEDRULI[LATIN_KA[k]??k]});w=w.slice(k.length);
    }
    // v loses its voice next to a voiceless consonant.
    const quiet=s=>/^(.*[ʰʼ]|[sʃxhf])$/.test(s??'');
    out.forEach((t,i)=>{if(t.s==='v'&&(quiet(out[i-1]?.s)||quiet(out[i+1]?.s)))t.s='f'});
    // b d g at the end of a word are voiceless, with a puff of breath.
    const last=out.at(-1);last.s={b:'pʰ',d:'tʰ','ɡ':'kʰ'}[last.s]??last.s;
    const all=syllables(out,'ka');all[0].stress=1;
    return [write(all)];
  }
  // --- Quechua -------------------------------------------------------------------------------------------------
  function quechua(word){
    let w=word.toLowerCase().normalize('NFD').replace(/n\u0303/g,'ñ').replace(/[’ʼ‘`]/g,"'").replace(/-/g,'');
    if(!w)fail('Type a word');
    const table={ch:'t͡ʃ',chh:'t͡ʃʰ',"ch'":'t͡ʃʼ',ll:'ʎ',sh:'ʃ',rr:'r','ñ':'ɲ',b:'b',d:'d',g:'ɡ',f:'f',h:'h',j:'h',l:'l',m:'m',n:'n',r:'ɾ',s:'s',w:'w',y:'j',x:'χ'};
    for(const c of 'ptkq')Object.assign(table,{[c]:c,[c+'h']:c+'ʰ',[c+"'"]:c+'ʼ'});
    const out=[];let accent=-1,count=0;
    while(w){
      const v=/^([aeiou])(\u0301?)/.exec(w);
      if(v){if(v[2])accent=count;count++;out.push({s:v[1]});w=w.slice(v[0].length);continue}
      const k=[3,2,1].map(n=>w.slice(0,n)).find(k=>table[k]);
      if(!k)fail('“'+w.match(/^.\p{M}*/u)[0].normalize('NFC')+'” is not a letter of Quechua spelling');
      out.push({s:table[k]});w=w.slice(k.length);
    }
    const uvular=s=>/^[qχʁɴ]/.test(s??''),glide=s=>/^[aeiou]$/.test(s??'');
    // A stop, h or j that closes a syllable is a fricative.
    out.forEach((t,i)=>{if(/^[ptkhq]/.test(t.s)&&!t.s.includes('͡')&&!glide(out[i+1]?.s)&&!(/^[ptk]$/.test(t.s)&&/^[ɾl]$/.test(out[i+1]?.s))){if(/[ʰʼ]/.test(t.s))fail('Breathy and ejective consonants go before a vowel');t.s=t.s==='q'||uvular(out[i+1]?.s)?'χ':'x'}});
    out.forEach((t,i)=>{if(t.s==='t͡ʃ'&&!glide(out[i+1]?.s))t.s='ʃ'}); // As in *qhichwa*.
    // i and u next to a uvular are lowered, also when n, r, l, y or a fricative stands between them.
    out.forEach((t,i)=>{if(/^[iu]$/.test(t.s)&&(uvular(out[i-1]?.s)||uvular(out[i+1]?.s)||/^[nɾljsx]$/.test(out[i+1]?.s)&&uvular(out[i+2]?.s)))t.s=t.s==='i'?'e':'o'});
    out.forEach((t,i)=>{
      if(t.s==='n'&&/^q/.test(out[i+1]?.s??''))t.s='ɴ';else if(t.s==='n'&&/^k/.test(out[i+1]?.s??''))t.s='ŋ';
    });
    // Plain q is mostly a voiced [ʁ] after a vowel, r, l or y.
    out.forEach((t,i)=>{if(t.s==='q'&&(glide(out[i-1]?.s)||/^[ɾljʎw]$/.test(out[i-1]?.s)))t.s='ʁ'});
    const all=syllables(out,'qu');all[accent>=0?accent:Math.max(0,all.length-2)].stress=1;
    return [write(all)];
  }
  // --- K'iche' ---------------------------------------------------------------------------------------------------
  // The dialect of Chichicastenango (Wood 2020, 2025). Two dots mark a lax vowel.
  const LAX={'ï':'ɪ','ë':'ɛ','ä':'ə','ö':'ɔ','ü':'ʊ'}, isLax=s=>/^[ɪɛəɔʊ]$/.test(s);
  // Words whose ï Wood (2025) heard otherwise than the rule below gives.
  const HEARD={"tz'ï'":'ɛ',"sqï'n":'ɛ',"tï't":'i',"kïk'":'i'};
  function kiche(word){
    const whole=word.toLowerCase().normalize('NFC').replace(/[’ʼ‘`]/g,"'").replace(/-/g,'');let w=whole;
    if(!w)fail('Type a word');
    const table={tz:'t͡s',"tz'":'t͡sʼ',ch:'t͡ʃ',"ch'":'t͡ʃʼ',"b'":'ɓ',b:'b',d:'d',g:'ɡ',f:'f',h:'h',j:'χ',l:'l',m:'m',n:'n',r:'ɾ',s:'s',w:'w',x:'ʃ',y:'j',"'":'ʔ'};
    for(const c of 'ptkq')Object.assign(table,{[c]:c,...(c!=='p'&&{[c+"'"]:c+'ʼ'})});
    let out=[];
    while(w){
      const v=/^([aeiou])\1?|^[ïëäöü]/.exec(w);
      if(v){out.push({s:LAX[v[0]]??v[0][0]});w=w.slice(v[0].length);continue}
      const k=[3,2,1].map(n=>w.slice(0,n)).find(k=>Object.hasOwn(table,k));
      if(!k)fail('“'+w.match(/^.\p{M}*/u)[0].normalize('NFC')+'” is not a letter of K’iche’ spelling');
      out.push({s:table[k]});w=w.slice(k.length);
    }
    // Stress is on the last syllable, but not on -läj or -äläj, nor on a lax vowel that ends the word, which is a suffix of verbs.
    let centers=out.filter(t=>isVowel(t.s));if(!centers.length)fail('A word needs a vowel');
    const main=centers.at(Math.max(-centers.length,/äläj$/.test(whole)?-3:/läj$/.test(whole)||isLax(out.at(-1).s)?-2:-1));main.stress=1;
    // A lax vowel in an open syllable right beside the stress is dropped, if a consonant comes before it and it does not end the word.
    const at=centers.indexOf(main);
    for(const v of [centers[at-1],centers[at+1]]){
      if(!v||!isLax(v.s))continue;const i=out.indexOf(v);
      if(i>0&&!isVowel(out[i-1].s)&&out[i+1]&&!isVowel(out[i+1].s)&&out[i+2]&&isVowel(out[i+2].s))out=out.filter(t=>t!==v);
    }
    // ï sounds like [e] before a glottal stop and like [ə] beside a nasal. ä is [a] before a glottal stop.
    out.forEach((t,i)=>{const next=out[i+1]?.s;
      if(t.s==='ɪ')t.s=HEARD[whole]??(next==='ʔ'?'e':/^[mn]$/.test(next??'')||/^[mn]$/.test(out[i-1]?.s??'')?'ə':'ɪ');
      else if(t.s==='ə'&&next==='ʔ')t.s='a'});
    // A stressed vowel that starts the word gets a glottal stop.
    if(out[0]===main)out.unshift({s:'ʔ'});
    return [write(syllables(out,'quc'))];
  }
  // --- Indonesian -----------------------------------------------------------------------------------------------
  // e is [ə], unless the word is listed in text/indonesian.js or typed with é. There ï marks a last ai whose vowels are apart, and ü a last au.
  const LOWER={i:'ɪ',e:'ɛ',o:'ɔ',u:'ʊ'}, INDO={ng:'ŋ',ny:'ɲ',sy:'ʃ',kh:'x',c:'t͡ʃ',j:'d͡ʒ',y:'j',v:'f',q:'k',p:'p',t:'t̪',k:'k',b:'b',d:'d',g:'ɡ',f:'f',s:'s',z:'z',h:'h',m:'m',n:'n',l:'l',r:'r',w:'w',"'":'ʔ'};
  function indonesian(word,dictionary){
    const w=word.toLowerCase().normalize('NFC').replace(/[’ʼ‘`]/g,"'").replace(/[èê]/g,'e');
    if(!w)fail('Type a word');
    // A word said twice, such as sepoi-sepoi, has its main stress the second time.
    const parts=w.split('-').filter(Boolean).map(p=>{const at=p.includes('é')||!dictionary?-1:dictionary.text.indexOf('\n'+p+' ');
      return (at<0?[p]:dictionary.text.slice(at+p.length+2,dictionary.text.indexOf('\n',at+1)).split(' ')).map(indonesianIpa)});
    if(!parts.length)fail('Type a word');
    if(parts.length===1)return [...new Set(parts[0])];
    return [...new Set(parts[0].map((_,k)=>parts.map((p,i)=>{const s=p[k]??p[0],own=/ˈ/.test(s)?s:'ˈ'+s,whole=i&&/^ˈ?[aeiouɪɛɔʊə]/.test(own)?own.replace(/^ˈ?/,m=>m+'ʔ'):own;return i<parts.length-1?whole.replace('ˈ','ˌ'):whole}).join('.').replace(/\.(?=[ˈˌ])/g,'')))];
  }
  function indonesianIpa(w){
    const V=c=>/[aeéiouïü]/.test(c??''),count=[...w].filter(V).length,out=[];
    // A prefix that ends in a vowel keeps a glottal stop before the vowel of its stem, and so do two a in a row.
    const prefix=/^[ks]e(?=[aeéiou])/.test(w)&&count>2?2:0;
    for(let i=0;i<w.length;){
      const c=w[i],next=w[i+1];
      if(V(c)){
        if(i===prefix&&prefix||c==='a'&&w[i-1]==='a')out.push({s:'ʔ'});
        const t={s:{e:'ə','é':'e','ï':'i','ü':'u'}[c]??c};i++;
        if(/[aeéo]/.test(c)&&/[iu]/.test(next??'')&&i===w.length-1&&count>2&&c+next!=='ou'){t.glide=next;i++}
        out.push(t);continue;
      }
      if(c==='x'){out.push({s:'k'},{s:'s'});i++;continue}
      const k=INDO[c+next]?c+next:c,s=INDO[k];if(!s||/[a-z]/.test(c)===false&&c!=="'")fail('“'+w.slice(i).match(/^.\p{M}*/u)[0]+'” is not a letter of Indonesian spelling');
      const then=w[i+k.length],rest=w.slice(i+1);
      // A last k is a glottal stop, also before -nya and -lah. r is a tap between vowels and after a consonant, and a trill elsewhere.
      out.push({s:k==='k'&&V(w[i-1])&&/^(nya|lah|kah)?$/.test(rest)?'ʔ':k==='r'&&i&&V(then)?'ɾ':s});i+=k.length;
    }
    const list=syllables(out,'id'),n=list.length;
    // Stops that close a syllable have no voice and no release.
    for(const y of list)y.coda=y.coda.map(c=>{const s={b:'p',d:'t̪','ɡ':'k'}[c]??c;return /^(p|t̪|k)$/.test(s)?s+HELD:s});
    // i e o u open in a last closed syllable, and before it if both vowels are high or both are mid.
    const last=list.at(-1),pen=list.at(-2),high=v=>/^[iu]$/.test(v)?2:/^[eo]$/.test(v)?1:0;
    if(last.coda.length&&!last.nucleus[1]){const h=high(last.nucleus[0]);if(h&&pen&&!pen.nucleus[1]&&high(pen.nucleus[0])===h)pen.nucleus[0]=LOWER[pen.nucleus[0]];last.nucleus[0]=LOWER[last.nucleus[0]]??last.nucleus[0]}
    (n===1?last:pen.nucleus[0]==='ə'?last:pen).stress=1;
    return write(list);
  }
  // --- Tagalog --------------------------------------------------------------------------------------------------
  // Everyday spelling leaves out the stress and a last glottal stop. Words are looked up in text/tagalog.js, or typed with the accents of dictionaries:
  // á stress, à a last glottal stop, â both on the last vowel. See docs/text.md.
  const TAGS={ng:'ŋ',ts:'t͡ʃ',ch:'t͡ʃ',dy:'d͡ʒ',sy:'ʃ',ty:'t͡ʃ',ny:'ɲ',p:'p',t:'t̪',k:'k',b:'b',d:'d̪',g:'ɡ',m:'m',n:'n',s:'s',h:'h',l:'l',r:'ɾ',w:'w',y:'j',f:'f',v:'v',z:'z',j:'d͡ʒ',q:'k',"'":'ʔ','-':'ʔ'};
  function tagalog(word,dictionary){
    const w=word.toLowerCase().normalize('NFC').replace(/[’ʼ‘`]/g,"'");
    if(!w)fail('Type a word');
    const at=/[áàâéèêíìîóòôúùû]/.test(w)||!dictionary?-1:dictionary.text.indexOf('\n'+w+' ');
    return [...new Set((at<0?[{ng:'nang',mga:'mangá'}[w]??w]:dictionary.text.slice(at+w.length+2,dictionary.text.indexOf('\n',at+1)).split(' ')).map(tagalogIpa))];
  }
  function tagalogIpa(text){
    const w=[...text.normalize('NFD')].join('').replace(/n\u0303/g,'ny').replace(/ll(?=[aeiou])/g,'ly').replace(/qu(?=[ei])/g,'k').replace(/c(?=[ei])/g,'s').replace(/c(?!h)/g,'k').replace(/x/g,'ks').normalize('NFC');
    const plain=c=>c.normalize('NFD')[0],V=c=>!!c&&/[aeiou]/.test(plain(c)),marks=c=>c.normalize('NFD').slice(1),out=[];let shut=false;
    const end=w.search(/[aeiouáàâéèêíìîóòôúùû][^aeiouáàâéèêíìîóòôúùû]*$/);
    for(let i=0;i<w.length;){
      const c=w[i],next=w[i+1],pair=c+next,before=out.at(-1);
      if(V(c)){
        const m=marks(c);if(m&&!/^[\u0300-\u0302]$/.test(m)||m&&m!=='\u0301'&&i<w.length-1)fail('À and â stand for a glottal stop, and go on a last vowel');
        // i before y and u before w, after a consonant and without stress, are only the glide, as in *tiyan* and *puwede*.
        if((pair==='iy'||pair==='uw')&&!m&&V(w[i+2])&&before&&!isVowel(before.s)&&!/^[ʔjw]$/.test(before.s)&&tagStress(w)!==i){i++;continue}
        // So are i and u before another vowel in loans, as in *merienda*.
        if(!m&&before&&!isVowel(before.s)&&!/^[ʔjw]$/.test(before.s)&&/^(i[aeo]|u[ae])$/.test(c+(next?plain(next):''))){out.push({s:c==='i'?'j':'w'});i++;continue}
        if(!before||isVowel(before.s))out.push({s:'ʔ'}); // No syllable begins with a vowel.
        const t={s:{e:'ɛ',o:i===end?'o':'ɔ'}[plain(c)]??plain(c)};if(/[\u0301\u0302]/.test(m))t.stress=1;if(m&&m!=='\u0301')shut=true;i++;
        if(/^[wy]$/.test(w[i]??'')&&!V(w[i+1])){const g=w[i]==='y'?'i':'u';if(g!==plain(c)){t.glide=g;i++}}
        out.push(t);continue;
      }
      // A glide after ts, dy, sy, ty or ny, or a letter pair at the end of a word, is read letter by letter.
      const k=TAGS[pair]&&(pair==='ng'||/^(ts|ch)$/.test(pair)||V(w[i+2]))?pair:c,s=TAGS[k];
      if(!s)fail('“'+w.slice(i).match(/^.\p{M}*/u)[0]+'” is not a letter of Tagalog spelling');
      i+=k.length;
      if(c==='-'){if(V(w[i])&&before)out.push({s});continue} // A hyphen before a vowel is a glottal stop, as in *mag-aral*.
      if(c==="'"&&!before)continue;
      out.push({s});
    }
    if(shut)out.push({s:'ʔ'});
    const strong=out.filter(t=>t.stress);strong.slice(0,-1).forEach(t=>t.stress=2); // Of several accents the last is the main stress.
    const list=syllables(out,'tl');
    for(const y of list)y.coda=y.coda.map(c=>/^(p|t̪|k)$/.test(c)?c+HELD:c); // p t k that close a syllable are not released.
    // Without accents the stress is on the syllable before the last if that is open, and otherwise on the last.
    if(!list.some(y=>y.stress===1))list.at(list.length>1&&(shut||!list.at(-2).coda.length&&!list.at(-2).nucleus[1])?-2:-1).stress=1;
    return write(list);
  }
  // Where a word without accents has its stress, as a place in the spelling: only for the vowel letters of *iy* and *uw*.
  function tagStress(w){
    const v=[...w.matchAll(/[aeiouáàâéèêíìîóòôúùû]/g)].map(m=>m.index),n=v.length;
    if(n<2||/[áâéêíîóôúû]/.test(w))return -1;
    return /^(iy|uw)/.test(w.slice(v[n-2]))&&/[àèìòù]$/.test(w)?v[n-2]:-1;
  }
  // --- Mohawk ---------------------------------------------------------------------------------------------------
  // The spelling of 1993 (Lazore), with y as in the west or i as in the east. Accents show the stressed vowel: é high, é: rising, è: falling.
  function mohawk(word){
    const w=word.toLowerCase().replace(/[’ʼ‘`ʔ]/g,"'").replace(/[꞉ː]/g,':').replace(/-/g,'').normalize('NFC');
    if(!w)fail('Type a word');
    const plain={'á':'a','é':'e','í':'i','ó':'o','ú':'u','à':'a','è':'e','ì':'i','ò':'o','ù':'u'},V=c=>!!c&&/[aeiouáéíóúàèìòù]/.test(c),western=w.includes('y');
    // i before another vowel is the glide [j], unless the word writes y for it.
    const glide=i=>w[i]==='y'||!western&&w[i]==='i'&&V(w[i+1])&&!/[iíì]/.test(w[i+1]),vowel=i=>V(w[i])&&!glide(i);
    const out=[];let i=0;
    while(i<w.length){
      const c=w[i],next=w[i+1];
      if(vowel(i)){
        const a=plain[c]??c,nose=/[eo]/.test(a)&&next==='n'&&(w[i+2]===':'||!vowel(i+2)&&!glide(i+2));i+=nose?2:1;
        const long=w[i]===':';if(long)i++;const t={s:nose?(a==='e'?'ʌ':'u')+NASAL:a};
        if(c in plain){t.stress=1;t.long=long||/[àèìòù]/.test(c);t.tone=/[àèìòù]/.test(c)?'HL':long?'LH':'H';if(!t.long)delete t.long}
        else if(long)fail('A long vowel needs an accent, as in á: or à:');
        out.push(t);continue;
      }
      if(glide(i)){out.push({s:'j'});i++;continue}
      const before=out.at(-1),open=vowel(i+1),pre=open||glide(i+1); // Before a vowel or [j], t and k are [d ɡ].
      if(c==='t'&&next==='s'&&(/[iíìy]/.test(w[i+2]??''))){out.push({s:'d͡ʒ'});i+=glide(i+2)?3:2;continue}
      if(c==='t'&&next==='s'&&vowel(i+2)){out.push({s:'d͡z'});i+=2;continue}
      if(c==='t'&&glide(i+1)){out.push({s:'d͡ʒ'});i++;continue}
      if((c==='t'||c==='k')&&next==='h'&&vowel(i+2)){out.push({s:c+'ʰ'});i+=2;continue}
      if(c==='k'&&next==='w'&&vowel(i+2)){out.push({s:'ɡʷ'});i+=2;continue}
      if(c==='n'&&glide(i+1)){out.push({s:'ɲ'});i+=2;continue}
      const s={t:pre?'d':'t',k:pre?'ɡ':'k',s:glide(i+1)?'ʃ':open&&(!before||isVowel(before.s))?'z':'s',h:open&&before&&isVowel(before.s)?'ɦ':'h',"'":'ʔ',n:'n',r:'ɾ',l:'l',w:'w',m:'m',b:'b'}[c];
      if(!s)fail('“'+w.slice(i).match(/^.\p{M}*/u)[0]+'” is not a letter of Mohawk spelling');
      out.push({s});i++;
    }
    const centers=out.filter(t=>isVowel(t.s)),marked=centers.filter(t=>t.stress);
    if(!centers.length)fail('A word needs a vowel');
    if(marked.length>1)fail('A word has one accent');
    // Some speakers no longer say a glottal stop that ends a longer word, so such a word has two readings, and the one as written comes first.
    const quiet=centers.length>1&&out.at(-1).s==='ʔ';
    // Without an accent mark, the vowel before the last is stressed: high before two consonants or h, and otherwise rising (ours for such input).
    if(!marked.length&&centers.length>1){const v=centers.at(-2),at=out.indexOf(v),rest=out.slice(at+1,out.indexOf(centers.at(-1))).map(t=>t.s);v.stress=1;
      if(rest.length>1||rest[0]==='ɦ')v.tone='H';else{v.tone='LH';v.long=true}}
    else if(centers.length===1)centers[0].stress=1;
    return (quiet?[out,out.slice(0,-1)]:[out]).map(x=>write(syllables(x.map(t=>({...t})),'moh')));
  }
  function maori(word){
    const w=word.toLowerCase().normalize('NFC').replace(/-/g,'').replace(/([aeiou])\1/g,(m,v)=>'āēīōū'['aeiou'.indexOf(v)]);
    if(!w)fail('Type a word');
    const bad=/[^aeiouāēīōūghkmnprtw]/.exec(w)??/(?<!n)g|(?<!w)h(?![aeiouāēīōū])/.exec(w);
    if(bad)fail('“'+bad[0]+'” is not used this way in Māori spelling');
    const out=[],names={wh:'f',ng:'ŋ',r:'ɾ'},rest=w.replace(/(wh|ng|[hkmnprtw])?(ai|ae|ao|au|ei|eu|oi|ou|āi|āe|āo|āu|ēi|ōi|ōu|[aeiouāēīōū])/g,(m,c,v)=>{
      const [a,b]=v.normalize('NFD').replace('\u0304','');
      out.push({onset:c?[names[c]??c]:[],nucleus:b?[a,b]:[a],coda:[],stress:0,...(v[0]!==a&&{long:true})});return '';
    });
    if(rest)fail('Every Māori syllable ends in a vowel');
    // Stress falls on the first long vowel within the last four beats, or else the first vowel that glides, or else the first
    // short one. A long vowel and one that glides have two beats. The prefix whaka- is not stressed.
    const beats=y=>y.long||y.nucleus[1]?2:1,rank=y=>y.long?2:y.nucleus[1]?1:0,skip=/^whaka(?=[^aeiouāēīōū].*[aeiouāēīōū].*[aeiouāēīōū]|[^aeiouāēīōū]+[āēīōū])/.test(w)?2:0;
    let from=out.length,sum=0;while(from>skip&&sum+(beats(out[from-1])>1?1:beats(out[from-1]))<=4&&sum<4){from--;sum+=beats(out[from])}
    const near=out.slice(from),top=Math.max(...near.map(rank));near.find(y=>rank(y)===top).stress=1;
    return [write(out)];
  }
  // --- Hawaiian ----------------------------------------------------------------------------------------------------
  // Every syllable is open, and w is [v] but for after o and u (Parker Jones 2018, whose speaker had [v]; the exception is Elbert & Pukui's, in general use).
  function hawaiian(word){
    const w=word.toLowerCase().normalize('NFC').replace(/[ʻʼ‘’'`]/g,'ʻ').replace(/-/g,'');
    if(!w)fail('Type a word');
    const bad=/[^aeiouāēīōūhklmnpwtʻ]/.exec(w);if(bad)fail('“'+bad[0]+'” is not a Hawaiian letter');
    const out=[],rest=w.replace(/([hklmnpwtʻ])?(ai|ae|ao|au|ei|eu|iu|oi|ou|āi|āe|āo|āu|ēi|ōu|[aeiouāēīōū])/g,(m,c,v,at)=>{
      const [a,b]=v.normalize('NFD').replace('\u0304',''),last=out.at(-1)?.nucleus.at(-1);
      out.push({onset:c?[c==='ʻ'?'ʔ':c==='w'?/[ou]/.test(last??'')?'w':'v':c]:[],nucleus:b?[a,b]:[a],coda:[],stress:0,...(v[0]!==a&&{long:true})});return '';
    });
    if(rest)fail('Every Hawaiian syllable ends in a vowel');
    // The main stress falls on the syllable that holds the second beat from the end. Other long or gliding syllables have a weaker one, and so do
    // the first of two short ones right before a stress when nothing else comes before them. In longer words spelling does not show it (same source).
    const heavy=y=>y.long||y.nucleus[1],n=out.length,main=heavy(out[n-1])||n===1?n-1:n-2;
    out.forEach((y,k)=>{y.stress=k===main?1:heavy(y)&&k<main?2:0});
    const first=out.findIndex(y=>y.stress);if(first===2&&!out[0].stress)out[0].stress=2;
    return [write(out)];
  }
  // --- Greenlandic -------------------------------------------------------------------------------------------------
  // West Greenlandic spelling. The rules are those of Wikipedia's *Greenlandic phonology* and *Inuit phonology*, after Fortescue, Rischel and others. See docs/text.md.
  // Two consonants are one long one, and r before another consonant shows only in the vowel before it. Long v, l, g and r have no voice.
  const LONGER={v:'f',l:'ɬ','ɣ':'x','ʁ':'χ'};
  // --- Pitjantjatjara ----------------------------------------------------------------------------------------
  // From its spelling. Sounds after Tabain & Butcher 2014. A line under a letter means that the tip of the tongue is curled back. See docs/text.md.
  const DESERT={p:'p',t:'t','ṯ':'ʈ',tj:'c',k:'k',m:'m',n:'n','ṉ':'ɳ',ny:'ɲ',ng:'ŋ',l:'l','ḻ':'ɭ',ly:'ʎ',r:'ɾ','ṟ':'ɻ',w:'w',y:'j'}, NAMED={pitjantjatjara:'ˈpi.caɲ.ca.ɾa'};
  function pitjantjatjara(word){
    const w=word.trim().toLowerCase().normalize('NFD').replace(/[\u0332\u0320]/g,'\u0331').normalize('NFC').replace(/-/g,'');
    if(!w)fail('Type a word');
    if(NAMED[w])return [NAMED[w]];
    const bad=/[^aiuptkmnlrwyjgṯṉḻṟ]/.exec(w);if(bad)fail('“'+bad[0]+'” is not a letter of Pitjantjatjara spelling');
    const parts=[];for(let s=w;s;){const m=/^(aa|ii|uu|[aiu]|tj|ng|ny|ly|[ptkmnlrwyṯṉḻṟ])/.exec(s);if(!m)fail('“'+s[0]+'” is written only in '+(s[0]==='j'?'tj':'ng')+' here');parts.push(m[0]);s=s.slice(m[0].length)}
    const V=p=>/^[aiu]/.test(p??''),out=[];
    parts.forEach((p,i)=>{
      const next=parts[i+1],was=parts[i-1];
      if(V(p)){
        // *ai* and *au* are one syllable that glides.
        if(was==='a'&&/^[iu]$/.test(p)){out.at(-1).glide=p;return}
        out.push({s:p[0],...(p[1]&&{long:true})});return;
      }
      if(!V(next)&&!/^([mnlrṉḻ]|ng|ny|ly)$/.test(p))fail('“'+p+'” needs a vowel after it');
      // At the start of a word *t n l* are not told apart from their curled partners, and r is always [ɻ]. Inside, a curled n or l takes t along, and t takes n and l.
      let s=DESERT[p];
      if(!i)s={'ʈ':'t','ɳ':'n','ɭ':'l','ɾ':'ɻ'}[s]??s;
      else if(p==='t'&&/^[ṉḻ]$/.test(was))s='ʈ';else if(next==='ṯ')s={n:'ɳ',l:'ɭ'}[s]??s;
      out.push({s});
    });
    const list=syllables(out,'pjt');list[0].stress=1;return [write(list)];
  }
  // --- Armenian -------------------------------------------------------------------------------------------------
  // Eastern Armenian as in Yerevan, from the reformed spelling (Seyfarth and others 2024). See docs/text.md.
  const ARMENIAN={'ա':'ɑ','բ':'b','գ':'ɡ','դ':'d','ե':'e','զ':'z','է':'e','ը':'ə','թ':'tʰ','ժ':'ʒ','ի':'i','լ':'l','խ':'χ','ծ':'t͡s','կ':'k','հ':'h','ձ':'d͡z','ղ':'ʁ','ճ':'t͡ʃ','մ':'m','յ':'j','ն':'n','շ':'ʃ','ո':'o','չ':'t͡ʃʰ','պ':'p','ջ':'d͡ʒ',
    'ռ':'r','ս':'s','վ':'v','տ':'t','ր':'ɾ','ց':'t͡sʰ','փ':'pʰ','ք':'kʰ','օ':'o','ֆ':'f','ւ':'v'},PUFFED={b:'pʰ','ɡ':'kʰ',d:'tʰ','d͡z':'t͡sʰ','d͡ʒ':'t͡ʃʰ'},MUTED={'ʁ':'χ',z:'s','ʒ':'ʃ',v:'f'};
  // Sounds from the spelling alone, as a list, with the place of the stress. text/build-hy.cjs uses it to find the words it gets wrong.
  function armenianSounds(word){
    const w=word.replace(/ու/g,'U'),V=s=>/^[ɑeəiou]/.test(s??''),breathy=s=>/^([ptk]ʰ?|t͡[sʃ]ʰ?|[fsʃχh])$/.test(s??'');
    let out=[];
    for(let i=0;i<w.length;i++){
      const c=w[i],was=out.at(-1),first=!was||V(was);
      if(c==='U'){out.push('u');continue}
      if(c==='և'){out.push(...(first?['j']:[]),'e','v');continue}
      if(!ARMENIAN[c])fail('“'+w.slice(i).match(/^.\p{M}*/u)[0]+'” is not a letter of Armenian spelling');
      if(c==='ե'&&first&&was!=='i')out.push('j');
      if(c==='ո'&&!was&&w[1]!=='վ')out.push('v');
      // After a consonant well inside a word, ի before ա ո ու is only the glide, as in most loans. Elsewhere a [j] comes between them.
      if(was==='i'&&/[աոօU]/.test(c)){if(out.length>2&&!V(out.at(-2))&&out.at(-2)!=='j'&&w.length>4)out[out.length-1]='j';else out.push('j')}
      // հ after ր is silent, as in *աշխարհ*.
      if(c==='հ'&&was==='ɾ')continue;
      out.push(ARMENIAN[c]);
    }
    // բ գ դ ձ ջ after ր have a puff of breath in most words, and so has թ with the hiss of ց before [j].
    out=out.map((s,i)=>out[i-1]==='ɾ'?PUFFED[s]??s:s==='tʰ'&&out[i+1]==='j'&&V(out[i+2])?'t͡sʰ':s);
    // Vowels that are not written: [ə] between consonants that cannot stand together.
    const all=[];
    for(let i=0,j;i<out.length;i=j){
      for(j=i;j<out.length&&!V(out[j]);)j++;
      if(j>i)all.push(...(!i?opening:j===out.length?ending:between)(out.slice(i,j)));
      if(j<out.length)all.push(out[j++]);
    }
    out=all.map((s,i)=>s==='n'&&/^[kɡ]/.test(all[i+1]??'')?'ŋ':breathy(all[i+1])&&!(s==='v'&&all[i+1]==='h')?PUFFED[s]??MUTED[s]??s:s);
    // Stress is on the last vowel that is not [ə].
    const places=out.map((s,i)=>V(s)?i:-1).filter(i=>i>=0),full=places.filter(i=>out[i]!=='ə');
    return {sounds:out,stress:(full.length?full:places).at(-1)};
  }
  const ranks=[/^[ptkbdɡ]|͡/,/^[fsʃχh]$/,/^[vzʒʁ]$/,/^[mnŋ]$/,/^l$/,/^[rɾ]$/,/^j$/],rank=s=>ranks.findIndex(r=>r.test(s)),sharp=s=>/^[sʃzʒ]$/.test(s),hardStop=s=>/^[ptk]ʰ?$/.test(s);
  // Two consonants that can end a syllable together.
  const closes=(a,b)=>!(a==='r'&&b==='n')&&a!==b&&(rank(a)>rank(b)||sharp(a)&&hardStop(b)||/^[χs]$/.test(b)&&rank(a)<2||b==='m'&&/^[zʁsʃ]$/.test(a));
  const between=g=>g.length<3||g.length===3&&g[2]==='j'?g:closes(g[0],g[1])?[g[0],g[1],...between(g.slice(2))]:[g[0],'ə',...between(g.slice(1))];
  const opening=g=>g.length<2||g.length===2&&g[1]==='j'||(sharp(g[0])&&hardStop(g[1])||g[0]==='ʃ'&&g[1]==='n')&&(g.length===2||g[2]==='j')?g:sharp(g[0])&&hardStop(g[1])?[g[0],g[1],'ə',...between(g.slice(2))]:[g[0],'ə',...between(g.slice(1))];
  function ending(g){
    const plural=g.length>1&&g.at(-1)==='kʰ',n=plural?g.slice(0,-1):g,t=plural?['kʰ']:[];
    if(n.length<2||n.length===2&&closes(...n))return g;
    return closes(n[0],n[1])?[n[0],n[1],'ə',...n.slice(2),...t]:[n[0],'ə',...n.slice(1),...t];
  }
  function armenian(word,dictionary){
    const all=word.trim().toLowerCase().normalize('NFC').replace(/[-՞՜]/g,''),w=all.replace(/[\u0301՛]/g,'');
    if(!w)fail('Type a word');
    const at=dictionary?dictionary.text.indexOf('\n'+w+' '):-1;
    const found=at<0?[armenianSounds(w)]:dictionary.text.slice(at+w.length+2,dictionary.text.indexOf('\n',at+1)).split(' ').map(t=>{
      const sounds=[];let stress=-1;
      for(let r=t;r;){const s=ARMENIAN_SOUNDS.find(s=>r.startsWith(s));if(!s)throw RangeError('Armenian list: '+t);sounds.push(s);r=r.slice(s.length);if(r[0]==='\u0301'){stress=sounds.length-1;r=r.slice(1)}}
      const v=sounds.map((s,i)=>/^[ɑeəiou]/.test(s)?i:-1).filter(i=>i>=0);return {sounds,stress:stress<0?v.at(-1):stress};
    });
    // A typed mark moves the stress. It counts the written vowels.
    const mark=all.search(/[\u0301՛]/);
    return [...new Set(found.map(({sounds,stress})=>{
      if(mark>=0){const n=(all.slice(0,mark).replace(/ու/g,'U').match(/[աեէիոօUև]/g)??[]).length,full=sounds.map((s,i)=>/^[ɑeiou]/.test(s)?i:-1).filter(i=>i>=0);if(!n)fail('The mark of stress goes after a vowel');stress=full[Math.min(n,full.length)-1]}
      if(stress===undefined)fail('This word has no vowel');
      return write(syllables(sounds.map((s,i)=>({s,...(i===stress&&{stress:1})})),'hy'));
    }))];
  }
  const ARMENIAN_SOUNDS=[...new Set([...Object.values(ARMENIAN),'u','ŋ'])].sort((a,b)=>b.length-a.length);
  // --- Kabardian ------------------------------------------------------------------------------------------------
  // Standard Cyrillic spelling, read with the sounds of Kabardian in Turkey (Gordon & Applebaum 2006). See docs/text.md.
  const CIRCASSIAN={'кхъу':'qʷʰ','кхъ':'qʰ','къу':'qʷʼ','къ':'qʼ','кӏу':'kʷʼ','кӏ':'kʲʼ','ку':'kʷʰ','к':'kʰ','гъу':'ʁʷ','гъ':'ʁ','гу':'ɣʷ','г':'ʝ','хъу':'χʷ','хъ':'χ','хь':'ħ','ху':'xʷ','х':'ç','лъ':'ɬ','лӏ':'ɬʼ','л':'l',
    'дж':'ɡʲ','дз':'d͡z','д':'d','жь':'ʒ','ж':'ʒ','щӏ':'ʃʼ','щ':'ʃ','ш':'ʃ','цӏ':'t͡sʼ','ц':'t͡s','ч':'t͡ʃʰ','пӏ':'pʼ','п':'pʰ','тӏ':'tʼ','т':'tʰ','фӏ':'fʼ','ф':'f','ӏу':'ʔʷ','ӏ':'ʔ','б':'b','в':'v','з':'z','с':'s','м':'m','н':'n','р':'ɾ','й':'j','у':'w'};
  function kabardian(word){
    // The letter ӏ is often typed as I, 1 or |.
    const all=word.trim().toLowerCase().normalize('NFC').replace(/[!?.]$/,'').replace(/[i1|ӏ]/g,'ӏ');
    if(!all.replace(/-/g,''))fail('Type a word');
    const out=[],SOUND={'а':'a','э':'ɐ','ы':'ə','о':'o','е':'e','и':'i'};let ending=-1;
    const vowel=(s,loud)=>out.push({s,...(/[aeiou]/.test(s)&&{long:true}),...(loud&&{stress:1})});
    for(let w=all;w;){
      // A hyphen sets off endings that leave the stress where it was, as in *лӏы-р*.
      if(w[0]==='-'){if(ending<0)ending=out.length;w=w.slice(1);continue}
      const v=/^([аэыоеияюё])(\u0301?)/.exec(w),was=out.at(-1),after=was&&!isVowel(was.s);
      if(v){
        const c=v[1],loud=!!v[2];w=w.slice(v[0].length);
        // At the start of a word and after a vowel, е и stand for й and a vowel. я ю ё always do.
        if(/[яюё]/.test(c)){out.push({s:'j'});vowel({'я':'a','ю':'u','ё':'o'}[c],loud)}
        else if(c==='е'&&!after){out.push({s:'j'});vowel('ɐ',loud)}
        else{if(c==='и'&&!after)out.push({s:'j'});vowel(SOUND[c],loud)}
        continue;
      }
      const k=[4,3,2,1].map(n=>w.slice(0,n)).find(k=>Object.hasOwn(CIRCASSIAN,k));
      if(!k)fail('“'+w.match(/^.\p{M}*/u)[0]+'” is not a letter of Kabardian spelling');
      const rest=w.slice(k.length).replace(/^-/,''),open=/^[аэыоеияюё]/.test(rest),s=CIRCASSIAN[k],loud=rest[0]==='\u0301';w=w.slice(k.length+(loud?1:0));
      if((k==='у'||k==='й')&&!open){
        // After э and ы, у and й melt into a long vowel. After another vowel they close the syllable. у after a consonant is that long vowel, and at the start of a word [wə].
        const to={'ɐу':'o','əу':'u','ɐй':'e','əй':'i'}[was?.s+k];
        if(to){was.s=to;was.long=true}
        else if(was&&!after){if(!(k==='й'&&/[ei]/.test(was.s)))out.push({s})}
        else if(k==='у'&&was)vowel('u',loud);
        else if(k==='у'){out.push({s});vowel('ə',loud)}
        else fail('“й” needs a vowel beside it');
        continue;
      }
      out.push({s:s==='ɣʷ'&&(!was||after)?'ɡʷ':s});
      // A rounded consonant without a vowel letter after it has [ə], as in *гу*, heart.
      if(k.length>1&&k.endsWith('у')&&!open)vowel('ə',loud);
    }
    // Before a consonant made with noise, and at the end of a word, p t k q lose their breath.
    const noisy=s=>s&&!isVowel(s)&&!/^[mnlɾjwv]$/.test(s);
    out.forEach((t,i)=>{if(/ʰ$/.test(t.s)&&(i===out.length-1||noisy(out[i+1].s)))t.s=t.s.slice(0,-1)});
    const list=syllables(out,'kbd');
    if(!list.some(y=>y.stress)){
      // The last syllable if it is heavy, and otherwise the one before it (Applebaum & Gordon 2007).
      const stem=ending>0&&out.slice(0,ending).some(t=>isVowel(t.s))?syllables(out.slice(0,ending),'kbd'):list,last=stem.at(-1);
      list[last.long||last.coda.length?stem.length-1:Math.max(0,stem.length-2)].stress=1;
    }
    return [write(list)];
  }
  // --- Dinka ---------------------------------------------------------------------------------------------------
  // Luanyjang Dinka, in the letters of Dinka spelling with the tones and three vowel lengths of Remijsen & Manyang (2009). See docs/text.md.
  // Two dots over a vowel mark breathy voice, and u always has it. Accents mark the tone, which the usual spelling leaves out.
  const DINKA={th:'t̪',dh:'d̪',nh:'n̪',ny:'ɲ',ng:'ŋ','ŋ':'ŋ',p:'p',b:'b',t:'t',d:'d',c:'c',j:'ɟ',k:'k',g:'ɡ',m:'m',n:'n',r:'r',l:'l',w:'w',y:'j','ɣ':'ɣ'}, BREATHY='\u0324';
  // What a syllable can be, for spelling and for IPA.
  function luanyjang(list){
    list.forEach((y,k)=>{
      const last=k===list.length-1,v=y.nucleus[0];
      if(!/^[^jw]?w?j?$/.test(y.onset.map(c=>c.normalize('NFD')[0]).join(''))&&y.onset.join('')!=='ww')fail('A Dinka syllable begins with one consonant, and then w or y can follow');
      if(k&&!y.onset.length)fail('Two Dinka vowels never stand side by side, and a vowel has at most three letters');
      if(y.nucleus[1])fail('A glide in Dinka is the consonant j or w');
      if(y.coda.length>1||/^([bdɡɟ]|d̪|ɣ̞|ɦ)$/.test(y.coda[0]??''))fail('A Dinka syllable ends in at most one consonant, and p t̪ t c k there have no voice');
      if(v==='ɛ'&&!y.long||v==='ɛ'+BREATHY&&!y.long)fail('[ɛ] is never short in Dinka');
      if(v==='u')y.nucleus[0]='u'+BREATHY;
      if(last&&!y.tone)fail('The last syllable needs a tone: à low, á high, ǎ rising, or â falling');
    });
    return list;
  }
  function dinka(word){
    const w=word.trim().toLowerCase().normalize('NFD').replace(/[-.!?]/g,'').replace(/ɡ/g,'g'),out=[];
    for(let s=w;s;){
      const v=/^([aeɛioɔu])([\u0300-\u030c]*)((?:\1\u0308?){0,2})/.exec(s),c=v?null:/^(?:[td]h|n[hyg]|[pbtdcjkgmnŋrlwyɣ])/.exec(s);
      if(!v&&!c)fail('“'+s.match(/^.\p{M}*/u)[0]+'” does not fit Dinka spelling here');
      s=s.slice((v??c)[0].length);
      if(!v){out.push({s:DINKA[c[0]]});continue}
      const n=v[3].replace(/\u0308/g,'').length,k=Object.keys(TONED).find(k=>v[2].includes(TONED[k]));
      if(/[^\u0300-\u0302\u0308\u030c]/.test(v[2]))fail('Tones are à low, á high, ǎ rising, and â falling');
      out.push({s:v[1]+(v[2].includes('\u0308')||v[1]==='u'?BREATHY:''),...(n&&{long:true}),...(n>1&&{over:1}),...(k&&{tone:k})});
    }
    // ɣ is [ɦ] before a front vowel, and elsewhere the back of the tongue only nears the soft palate.
    out.forEach((t,i)=>{if(t.s==='ɣ')t.s=/^[ieɛ]/.test(out[i+1]?.s??'')?'ɦ':'ɣ̞'});
    const list=syllables(out,'din'),last=list.at(-1);
    if(last.tone)return [write(luanyjang(list))];
    return [['L','Low'],['H','High'],['LH','Rising'],['HL','Falling']].map(([tone,label])=>({ipa:write(luanyjang([...list.slice(0,-1),{...last,tone}])),label}));
  }
  // --- Mapudungun ----------------------------------------------------------------------------------------------
  // The spelling of Zúñiga (2001), with sh, as in Sadowsky and others (2013). Stress: on a last closed syllable, else on the one before. See docs/text.md.
  const MAPU={tr:'ʈ͡ʂ',ch:'t͡ʃ',sh:'ʃ',ng:'ŋ',lh:'ʎ',"t'":'t̪',"n'":'n̪',"l'":'l̪',p:'p',t:'t',k:'k',m:'m',n:'n','ñ':'ɲ',f:'f',d:'θ',s:'s',r:'ʐ',g:'ɣ',l:'l',y:'j',w:'w'},
    MAPU_VOWELS={i:'ɪ',e:'e',a:'ɐ',o:'o',u:'ʊ','ü':'ɘ'};
  function mapudungun(word){
    const w=word.trim().toLowerCase().normalize('NFD').replace(/[’‘ʼ`´]/g,"'").replace(/n\u0303/g,'ñ').replace(/u(\u0301?)\u0308(\u0301?)/g,'ü$1$2').replace(/[-!?.]/g,''),out=[];
    for(let s=w;s;){
      const m=/^(?:([aeiouü])(\u0301?)|tr|ch|sh|ng|lh|[tnl]'|[ptkmnñfdsrglyw])/.exec(s);
      if(!m)fail('“'+s.match(/^.\p{M}*/u)[0]+'” does not fit Mapudungun spelling here');
      out.push(m[1]?{s:MAPU_VOWELS[m[1]],...(m[2]&&{stress:1})}:{s:MAPU[m[0]]});s=s.slice(m[0].length);
    }
    const list=syllables(out,'arn'),n=list.length;
    if(list.some((y,k)=>y.onset.length>1||y.coda.length>1||/^(p|t̪?|k|t͡ʃ|ʈ͡ʂ)$/.test(y.coda[0]??'')))fail('A Mapudungun syllable has at most one consonant before its vowel and one after it, and p t k ch tr only before');
    if(n===1||list.some(y=>y.stress))return [write(list)];
    const at=k=>write(list.map((y,j)=>({...y,stress:+(j===k)})));
    return list[n-1].coda.length?[at(n-1)]:n===2?[at(0),at(1)]:[at(n-2)];
  }
  // --- Triqui --------------------------------------------------------------------------------------------------
  // Itunyoso Triqui, in the spelling of DiCanio & Cruz Martínez, as shown in DiCanio (2010). See docs/text.md.
  // Tones by the accents on the last vowel or pair of vowels. A grave accent alone stands for two tones, so a word can have more than one reading.
  const TRIQUI={cchr:'ʈ͡ʂː',chr:'ʈ͡ʂ',cch:'t͡ʃː',ch:'t͡ʃ',ts:'t͡s',kkw:'kʷː',kw:'kʷ',kk:'kː',k:'k',tt:'tː',t:'t',p:'p',ngw:'ᵑɡʷ',ng:'ᵑɡ',nd:'ⁿd',mm:'mː',m:'m',nn:'nː',n:'n',bb:'βː',b:'β',yy:'jː',y:'j',ll:'lː',l:'l',r:'ɾ',s:'s',x:'ʃ'},
    TRIQUI_TONES={'':['3'],A:['4'],G:['2','1'],'-':['32'],'A-':['43'],'-G':['31'],'-A':['35'],'G-':['13']}, FINALS=/^([1-4]|43|32|31|35|13)$/;
  function itunyoso(list){
    list.forEach((y,k)=>{
      const last=k===list.length-1,tone=y.tone?.join('')??'',[tail,more]=y.coda;
      if(!tone)fail('Every Triqui syllable ends in a tone, as in nːe˧˨. Put a dot between syllables');
      if(!FINALS.test(tone)||!last&&!/^[1-4]$/.test(tone))fail('A Triqui syllable has the tone ˩ ˨ ˧ or ˦, and the last one can also have ˦˧ ˧˨ ˧˩ ˧˥ or ˩˧');
      if(tail&&(!last||more||!/^[ʔh]$/.test(tail)))fail('A Triqui word ends in a vowel, ʔ or h, and its other syllables in a vowel');
      if(tone==='35'&&tail!=='h')fail('The tone ˧˥ needs h after the vowel');
      if(tail==='ʔ'&&tone.length>1)fail('Before ʔ a Triqui tone is level');
      if(y.onset.some(s=>s.endsWith(LONG))&&(list.length>1||y.onset.length>1))fail('A long consonant begins only Triqui words of one syllable');
      if(y.onset.length>2||y.nucleus.length>1)fail('A Triqui syllable has one vowel, with at most two consonants before it');
    });
  }
  function triqui(word){
    const w=word.trim().toLowerCase().normalize('NFD').replace(/[-’']/g,'').replace(/\u0131/g,'i');
    if(!/^[abcdeghijklmnoprstuwxy\u0300\u0301]+$/.test(w))fail('Use Triqui letters only, with á and à for tones');
    let s=w;const out=[];
    while(s){
      const y={onset:[],coda:[],nucleus:[],stress:0};
      for(;;){
        const c=/^(cchr|chr|cch|ch|ts|kkw|kw|kk|k|tt|t|p|ngw|ng|nd|mm|m|nn|n|bb|b|yy|y|ll|l|r|s|x)/.exec(s)?.[0],h=s[0]==='h';
        if(h){
          const d=/^h(ngw|ng|nd|m|n|b|y|l)/.exec(s)?.[1];
          if(d){y.onset.push(CREAKY+TRIQUI[d]);s=s.slice(1+d.length)}else if(/^h[aeiou]/.test(s)&&out.length){y.onset.push('ʔ');s=s.slice(1)}else fail('In Triqui h stands between vowels, before m n b y l, or at the end');
        }else if(c){y.onset.push(TRIQUI[c]);s=s.slice(c.length)}
        else break;
      }
      const m=/^([aeiou])([\u0300\u0301]?)(?:(\1)([\u0300\u0301]?))?/.exec(s);
      if(!m)fail(s?'The letters “'+s+'” do not fit Triqui spelling':'A word needs a vowel');
      s=s.slice(m[0].length);
      const sign=x=>({'\u0301':'A','\u0300':'G'})[x]??'',key=m[3]?sign(m[2])+'-'+sign(m[4]):sign(m[2]),tail=/^(n?)([jh]?)$/.exec(s);
      y.tones=TRIQUI_TONES[key];if(!y.tones)fail('No Triqui tone is written with these accents');
      y.nucleus=[m[1]];
      if(tail){if(tail[1])y.nucleus=[m[1]==='a'?'ə\u0303':m[1]+NASAL];if(tail[2])y.coda=[tail[2]==='j'?'h':'ʔ'];s=''}
      if(/^[eo]\u0303$/.test(y.nucleus[0]))fail('Only a, i and u have a nasal form in Triqui');
      out.push(y);
    }
    // In the last syllable i and u turn nasal after a nasal. A nasal vowel also makes those before it nasal, across nothing, ʔ, β or j.
    const end=out.at(-1);if(/^[iu]$/.test(end.nucleus[0])&&/^ˀ?[mn]ː?$/.test(end.onset.at(-1)??''))end.nucleus[0]+=NASAL;
    for(let k=out.length-1;k>0&&out[k].nucleus[0].endsWith(NASAL);k--){const v=out[k-1].nucleus[0];if(!out[k].onset.every(c=>/^(ʔ|ˀ?[βj])$/.test(c))||!/^[aiu]$/.test(v))break;out[k-1].nucleus[0]=v==='a'?'ə\u0303':v+NASAL}
    let all=[[]];for(const y of out)all=all.flatMap(a=>y.tones.map(t=>[...a,{...y,tone:[...t].map(Number)}]));
    return [...new Set(all.slice(0,8).map(a=>{itunyoso(a);return write(a)}))];
  }
  // --- Nungon ---------------------------------------------------------------------------------------------------
  // The spelling and sounds of Towet village, after Sarvasy 2014. Spelling leaves out the stress, which an accent can show: *óbu*. See docs/text.md.
  const TOWET={ngg:'ᵑɡ',mb:'ᵐb',nd:'ⁿd',ng:'ŋ',p:'pʰ',t:'tʰ',k:'kʰ',b:'b',d:'d',g:'ɡ',m:'m',n:'n',f:'f',s:'s',h:'h',w:'β',y:'j',r:'ɾ',l:'l'},
    // Words whose stress the rules would misplace, with the syllable that has it. All are printed with stress in the thesis.
    LOUD=new Map(Object.entries({ketket:2,akka:2,dogu:2,imu:2,ittu:2,muyu:2,ewek:1,emok:1,omok:1,towet:1,worin:1,yawan:1,nungon:1,inggun:1,gamop:1,hinom:1,yangam:1,awang:1,bangan:1,taman:1,tanman:1,bongon:1,bising:1,ubit:1,'yöröm':1,nogon:1,
      kondong:2,indin:2,kondok:2,undip:2,onding:2,'imöndim':2,hanggamba:2,hambambi:2,imbange:2,imbogo:2,isuna:2,isunon:3,'orongmök':2,pahamit:2,apmano:2,uyego:2,moano:2,udoni:2,somokoyo:3,sowewerang:4,'yembönggire':2,'söndanggie':2,hesienare:4,dirienare:4,'kurawiöng':4,ibason:3,balus:1,balusi:1,hagimo:1,awango:2,omese:2,oesit:2,oeamna:2,tanmano:1,'sisiyö':3}));
  function nungon(word){
    const w=word.trim().toLowerCase().replace(/[!?.]$/,'').normalize('NFD').replace(/o\u0301?\u0308\u0301?/g,m=>m.includes('\u0301')?'ö\u0301':'ö').replace(/=/g,'-').replace(/^-+|-+$/g,'');
    if(!w)fail('Type a word');
    const bare=w.replace(/[-\u0301]/g,''),bad=/[^aeioöumnptkbdgfshwyrl]/.exec(bare);if(bad)fail('“'+bad[0]+'” is not a letter of Nungon spelling');
    // A hyphen before -na, -ya, -no, -o, -ni or -mo marks an ending that draws the stress to the syllable before it.
    const ending=/^[^-]+-(na|ya|no|o|ni|mo)$/.exec(w.replace(/\u0301/g,'')),V=c=>/^[aeioöu]/.test(c??''),parts=[];
    // Between the halves of a doubled word a nasal and a stop stay apart, as in *bumbum-ni*.
    for(let s=w.replace(/^(.{2,}[mn])(?=\1)/,'$1-');s;){
      if(s[0]==='-'){s=s.slice(1);continue}
      const m=/^(?:ngg(?=[aeioöu])|mb(?=[aeioöu])|nd(?=[aeioöu])|ng|([aeioöu])(\u0301?)\1?(\u0301?)|[pbtdkgmnfshwyrl])/.exec(s);
      parts.push({c:m[1]??m[0],...(m[1]&&{v:true,long:m[0].replace(/\u0301/g,'').length>1,...((m[2]||m[3])&&{loud:true})})});s=s.slice(m[0].length);
    }
    const out=[],SOUND={e:'ɛ',o:'ɔ','ö':'o'};
    for(let i=0;i<parts.length;i++){
      const p=parts[i],was=parts[i-1],next=parts[i+1],t=out.at(-1);
      if(p.v){
        if(was?.v){
          // i after another vowel, and u or ö after a or o, belong to the same syllable. Between any other two vowels a glide is heard, which spelling leaves out.
          if(!p.long&&!t.glide&&(p.c==='i'||/^[ao]$/.test(was.c)&&/^[uö]$/.test(p.c))){t.glide=SOUND[p.c]??p.c;delete t.long;if(p.loud)t.stress=1;continue}
          // The word *oe*, woman, is one syllable at the start of a longer word, as in *oesit*, girl.
          if(i===1&&was.c==='o'&&p.c==='e'&&!p.long&&next){t.glide='i';continue}
          if(!t.glide)out.push({s:/^[ei]$/.test(was.c)?'j':'w'});
        }
        out.push({s:SOUND[p.c]??p.c,...(p.long&&{long:true}),...(p.loud&&{stress:1})});continue;
      }
      let s=TOWET[p.c];
      if(!next?.v){
        // At the end of a syllable: p t k without a release, or a nasal. Loans can end in s.
        if(/^[ptk]$/.test(p.c))s=p.c==='k'&&!was&&next?.c==='r'?'kʰ':p.c+HELD;
        else if(!/^(m|n|ng)$/.test(p.c)&&!(p.c==='s'&&!next)&&!(p.c==='b'&&!was&&next?.c==='r'))fail('“'+p.c+'” needs a vowel after it');
      }else if(was?.v){
        // Between vowels g is soft, except beside i.
        if(p.c==='g'&&was.c!=='i'&&next.c!=='i')s='ɣ';
      }else if(!was&&p.c==='y'&&next.c==='i')s='ʑ';
      out.push({s});
    }
    const list=syllables(out,'yuw'),n=list.length,big=y=>!!(y.long||y.nucleus[1]);
    if(list.some(y=>y.stress))return [write(list)];
    const known=LOUD.get(bare),two=n===2&&list[1].coda.length>0,twin=w.length%2===0&&w.slice(0,w.length/2)===w.slice(w.length/2);
    // Long vowels and glides draw the stress. Then come the endings above, and other words with hyphens, which are mostly verbs, have it first.
    const still=/^[^aeioöu]?a(ng|[^aeioöu])?a[^aeioöu]*-/.test(w),late=n===2&&/[aeioöu]-(gu-?ng|nung)$/.test(w);
    const k=known?known-1:list.some(big)?list.findIndex(big):ending&&n>1?still?0:n-2:late?1:!w.includes('-')&&two&&!twin&&!/^[ᵐⁿ]/.test(list[1].onset[0]??'')?1:0;
    list[k].stress=1;return [write(list)];
  }
  // --- Hadza ----------------------------------------------------------------------------------------------------
  // Hadza has no agreed spelling. These Latin letters are ours, with c q x for the clicks as in Xhosa. The click letters of the IPA work too.
  const HADZA=(()=>{
    const t={p:'p',ph:'pʰ',b:'b',t:'t',th:'tʰ',d:'d',k:'k',kh:'kʰ',g:'ɡ',kw:'kʷ',khw:'kʷʰ',kwh:'kʷʰ',gw:'ɡʷ',"p'":'pʼ',"k'":'kʼ',"kw'":'kʷʼ',"k'w":'kʷʼ',mph:'ᵐpʰ',mb:'ᵐb',nth:'ⁿtʰ',nd:'ⁿd',nkh:'ᵑkʰ',ng:'ᵑɡ',ngw:'ᵑɡʷ',
      m:'m',n:'n',ny:'ɲ',"ng'":'ŋ',"ng'w":'ŋʷ',ts:'t͡s',tsh:'t͡sʰ',"ts'":'t͡sʼ',dz:'d͡z',tc:'t͡ʃ',tch:'t͡ʃʰ',"tc'":'t͡ʃʼ',j:'d͡ʒ',tl:'t͡ɬ',tlh:'t͡ɬʰ',"tl'":'t͡ɬʼ',ntsh:'ⁿt͡sʰ',ndz:'ⁿd͡z',ntch:'ⁿt͡ʃʰ',nj:'ⁿd͡ʒ',
      f:'f',s:'s',sh:'ʃ',hl:'ɬ',h:'ɦ',l:'l',r:'ɾ',w:'w',y:'j',"'":'ʔ'};
    for(const [c,s] of [['c','ǀ'],['q','ǃ'],['x','ǁ'],['ǀ','ǀ'],['ǃ','ǃ'],['ǁ','ǁ']])Object.assign(t,{[c]:'k͡'+s,[c+'h']:'k͡'+s+'ʰ',['n'+c]:'ŋ͡'+s,[c+"'"]:'ŋ\u030a͡'+s+'ˀ'});
    return t;
  })();
  // Words whose tones are printed in Harvey, Griscom & Coburn (2026) or Coburn (2024), so that they can be typed without marks.
  const TUNED=new Map(`hàdzà hàdzàné hàdzàbé'é bàáwà 'áyàkó 'òlà wá'à 'òóbà 'ákwhákó 'úkwhákó 'úphúkwà 'ínthàwè 'áhà 'áhù hátl'èbé'é nkhòlòkó pápàsà kwátlákó tlhákwákó tl'òdzò 'ìdíígá
    xhá'ànò kàxhà ché'áá qhákùù céléé púché tsìpìtí tcàtcà wèts'á'íkó ts'òkwànà dóngókó tc'ábákó yàmù'á nqánà nxá'à nxú'ù tác'è x'ò'ó q'òyé háq'ákó sémé mànàkó bà'àlákó tìítì séétá ntshàkó ts'ìfí 'átí khélá kámú
    bòné sàmàkà píyè 'ítchààmè bòthánó 'ònó 'ònókó té tékó bámí bóókó 'ùníbì'ì 'ònébè'è 'ùúbì'ì 'òóbè'è kwétl'è ngàthá mbàlàtàkó bísòkò pákápá'á k'ùmí hàká kháhá máthé khò'ò 'áthò ts'àkè`
    .split(/\s+/).map(w=>[w.normalize('NFD').replace(/[\u0300\u0301]/g,'').replace(/^'/,''),w]));
  function hadza(word){
    let w=word.trim().toLowerCase().normalize('NFD').replace(/[’ʼ‘`ʔˀ]/g,"'").replace(/ɡ/g,'g').replace(/ɬ/g,'hl').replace(/ʃ/g,'sh').replace(/ɦ/g,'h').replace(/\|\|/g,'ǁ').replace(/\|/g,'ǀ').replace(/!/g,'ǃ').replace(/-/g,'');
    if(!w)fail('Type a word');
    if(!/[\u0300\u0301]/.test(w))w=(TUNED.get(w.replace(/^'/,''))??w).normalize('NFD');
    if(/^[aeiou]/.test(w))w="'"+w; // Every syllable begins with a consonant, if only a glottal stop.
    const out=[];
    while(w){
      const v=/^([aeiou])([\u0300\u0301\u0303]*)(?:\1([\u0300\u0301\u0303]*))?/.exec(w);
      if(v){
        const tone=m=>m.includes('\u0301')?'H':'L',a=tone(v[2]),b=v[3]==null?a:tone(v[3]);
        if(out.length&&isVowel(out.at(-1).s))fail('Two vowels in a row need a consonant between them, such as \' y or w');
        out.push({s:v[1]+((v[2]+(v[3]??'')).includes(NASAL)?NASAL:''),tone:a===b?a:a+b,...(v[3]!=null&&{long:true})});w=w.slice(v[0].length);continue;
      }
      const k=[4,3,2,1].map(n=>w.slice(0,n)).find(k=>Object.hasOwn(HADZA,k));
      if(!k)fail('“'+w.match(/^.\p{M}*/u)[0].normalize('NFC')+'” is not used here for Hadza');
      if(out.length&&!isVowel(out.at(-1).s))fail('In Hadza every consonant needs a vowel after it');
      out.push({s:HADZA[k]});w=w.slice(k.length);
    }
    const list=syllables(out,'hts');if(list.at(-1).coda.length)fail('Every Hadza syllable ends in a vowel');
    return [write(list)];
  }
  // --- Kazakh ------------------------------------------------------------------------------------------------
  // From its spelling, in Cyrillic or in the Latin letters of 2021. Sounds after McCollum & Chen 2021. See docs/text.md.
  const STEPPE={'а':'ɑ','ә':'æ','о':'o','ө':'ɵ','ұ':'ʊ','ү':'ʏ','ы':'ə','і':'ɪ','э':'e','б':'b','в':'v','г':'ɡ','ғ':'ʁ','д':'d̪','ж':'ʒ','з':'z','й':'j','к':'k','қ':'q','л':'l','м':'m','н':'n','ң':'ŋ','п':'p','р':'r','с':'s','т':'t̪','ф':'f','х':'χ','һ':'h','ц':'t͡s','ч':'t͡ʃ','ш':'ʃ'},
    LATIN={a:'а','ä':'ә',b:'б',d:'д',e:'е',f:'ф',g:'г','ğ':'ғ',h:'х','ı':'і',j:'ж',k:'к',l:'л',m:'м',n:'н','ñ':'ң',o:'о','ö':'ө',p:'п',q:'қ',r:'р',s:'с','ş':'ш',t:'т',u:'у','ū':'ұ','ü':'ү',v:'в',y:'ы',z:'з'},
    VOICES={p:'b','t̪':'d̪',k:'ɡ',q:'ʁ',s:'z','ʃ':'ʒ'},MUTES=Object.fromEntries(Object.entries(VOICES).map(([a,b])=>[b,a]));
  function kazakh(word){
    let w=word.trim().replace(/İ/g,'i').replace(/I/g,'ı').toLowerCase().normalize('NFC').replace(/-/g,'');
    if(!w)fail('Type a word');
    if(/[a-zäğıñöşūü]/.test(w)){
      if(/[а-яё]/.test(w))fail('Use Cyrillic or Latin letters, not both');
      w=w.replace(/i/g,(c,i)=>/[aäeıoöuūüyi]/.test(w[i-1]??'')?'й':'и').replace(/[^ий]/g,c=>LATIN[c]??c);
    }
    const bad=/[^абвгдеёжзийклмнопрстуфхцчшщъыьэюяәғқңөұүһі]/.exec(w);if(bad)fail('“'+bad[0]+'” is not a letter of Kazakh spelling');
    const open=c=>/[аәоөұүыіэеёюяиу]/.test(c??''),front=/[әөүікге]/.test(w)&&!/[аоұықғ]/.test(w),out=[];
    for(let i=0;i<w.length;i++){
      const c=w[i],next=w[i+1],was=w[i-1],glide=was==='у'&&out.at(-1)==='w',after=open(was)&&!glide;
      if(c==='ъ'||c==='ь')continue;
      if(c==='щ'){out.push('ʃ','ʃ');continue}
      // *у* is [w] beside a vowel, and [u] between consonants. Before a vowel, after a consonant, it is both, and so is *и* with [j].
      if(c==='у'){if(after||!i&&open(next))out.push('w');else{out.push('u');if(open(next)&&next!=='у')out.push('w')}continue}
      if(c==='и'){out.push('i');if(open(next)&&!/[уеюяё]/.test(next))out.push('j');continue}
      if(c==='е'){if(!i||open(was)&&!glide||was==='ь'||was==='ъ')out.push('j');out.push('e');continue}
      if('ёюя'.includes(c)){out.push('j',c==='ё'?'o':c==='ю'?'u':front?'æ':'ɑ');continue}
      out.push(STEPPE[c]);
    }
    // Neighbors inside a word: from right to left, since each follows the next.
    const noise=s=>s in VOICES||s in MUTES||/^(f|χ|h|t͡s|t͡ʃ)$/.test(s??''),loud=s=>s in MUTES;
    for(let i=out.length-2;i>=0;i--){
      const a=out[i],b=out[i+1];
      if(a==='n'){if(/^[kɡqʁ]$/.test(b))out[i]='ŋ';else if(/^[pbm]$/.test(b))out[i]='m';continue}
      if(!noise(a)||!noise(b))continue;
      if(/^[sz]$/.test(a)&&/^[ʃʒ]$/.test(b)){out[i]=a==='s'?'ʃ':b;if(a==='s')out[i+1]='ʃ';continue}
      out[i]=loud(b)?/^[sʃ]$/.test(a)?a:VOICES[a]??a:MUTES[a]??a;
    }
    if(/^(b|d̪|ɡ|ʁ)$/.test(out.at(-1)))out[out.length-1]=MUTES[out.at(-1)];
    // *л* is dark beside a back vowel: the next one, or else the one before.
    const back=s=>/^[ɑoəʊ]$/.test(s)||/^[iu]$/.test(s)&&!front;
    return [write(syllables(out.map((s,i)=>({s:s==='l'&&back(isVowel(out[i+1]??'')?out[i+1]:out.slice(0,i).findLast(isVowel)??out.slice(i).find(isVowel)??'')?'ɫ':s})),'kk'))];
  }
  // --- Basque ------------------------------------------------------------------------------------------------
  // Mixean, an eastern variety, from standard spelling and the eastern letters *ü ph th kh*. An accent can show a stress on another syllable. See docs/text.md.
  const BASQUE={tts:null,ph:'pʰ',th:'tʰ',kh:'kʰ',tx:'t͡ʃ',tz:'t͡s',ts:'t͡s̺',tt:'c',dd:'ɟ',ll:'ʎ',rr:'r',p:'p',t:'t',k:'k',b:'b',v:'b',d:'d',g:'ɡ',f:'f',s:'s̺',z:'s',x:'ʃ',j:'ʒ',h:'h',m:'m',n:'n','ñ':'ɲ',l:'l',r:'ɾ'},
    HUMMED={s:'z','s̺':'z̺','ʃ':'ʒ'};
  function basque(word){
    let w=word.trim().toLowerCase().normalize('NFC').replace(/-/g,'');
    if(!w)fail('Type a word');
    const bad=/[^abdefghijklmnñoprstuüvxzáéíóú]/.exec(w);if(bad)fail('“'+bad[0]+'” is not a letter of Basque spelling');
    const plain={'á':'a','é':'e','í':'i','ó':'o','ú':'u','ü':'y'},isV=c=>/[aeiouüáéíóú]/.test(c??''),tokens=[];let main=-1,seen=0;
    while(w){
      if(isV(w[0])){
        const loud=/[áéíóú]/.test(w[0]),s=plain[w[0]]??w[0],t={s};if(loud)main=seen;seen++;
        // *i* and *u* after *a e o*, and *i* after *u ü*, end the syllable.
        if(/[aeo]/.test(s)&&/[iu]/.test(w[1]??'')||/[uy]/.test(s)&&w[1]==='i'){t.glide=w[1];w=w.slice(1)}
        tokens.push(t);w=w.slice(1);continue;
      }
      const c=/^(ph|th|kh|tx|tz|ts|tt|dd|ll|rr|.)/.exec(w)[0],rest=w.slice(c.length);let s=BASQUE[c];
      if(/^[ptk]h$/.test(c)&&!isV(rest[0]))fail('In Basque *'+c+'* stands before a vowel');
      if(c==='h'&&!isV(rest[0]))fail('In Basque *h* stands before a vowel');
      if(c==='n')s=/^[kg]/.test(rest)?'ŋ':/^[pbm]/.test(rest)?'m':'n';
      if(c==='r'&&!tokens.length)s='r';
      tokens.push({s});w=rest;
    }
    if(!seen)fail('A word needs a vowel');
    // [s s̺ ʃ] have voice before a voiced consonant. b d g soften after a vowel, r, s or l, but d stays a stop after l.
    tokens.forEach((t,i)=>{
      const next=tokens[i+1]?.s,last=tokens[i-1];
      if(t.s in HUMMED&&next&&/^[bdɡmnɲlʎ]/.test(next))t.s=HUMMED[t.s];
      if(t.s in soft&&last&&!/^[mnŋɲ]$/.test(last.s)&&!(t.s==='d'&&last.s==='l'))t.s=soft[t.s];
    });
    const list=syllables(tokens,'eu');list[main<0?Math.max(0,list.length-2):main].stress=1;
    if(list.slice(0,-1).some(y=>y.onset.length>2)||list.some(y=>y.onset.length>2||y.coda.length>3))fail('Too many consonants together for Basque');
    return [write(list)];
  }
  // --- Irish --------------------------------------------------------------------------------------------------
  // Even (docs/text.md): the standard spelling in Cyrillic, which leaves out length and, for *и ы у*, the set of the word.
  // EVEN gives both for words of Aralova's thesis (2015): a macron marks a long vowel, and a star marks a word of set 2 that its letters do not show.
  const EVEN=Object.fromEntries(('га̄д мо̄ мө̄ *дю̄ ӈа̄л ӣт бӣ хӣ бӯ төӈэ̄р ока̄т ора̄т ма̄вут *гӯд ха̄тар икэ̄ли но̄д хо̄я хӯрэ *чӯрит кө̄е бэбэ̄ тэ̄лэӈ ба̄н ха̄нин тӣнив пэктэрэ̄вун дӫ̄р хэ̄де *дыл *гид *хиги *ӈин *хӣлус ө̄с ӈэ̄луки ньӯрма кө̄рбэ мө̄лэ мо̄ла *дю̄ла о̄кай хола̄кы тө̄р тө̄рлэ нө̄ ньо̄г но̄г').normalize('NFC').split(' ').map(x=>{const t=x.replace('*','');return [t.normalize('NFD').replace(/\u0304/g,'').normalize('NFC'),{w:t,low:x[0]==='*'}]}));
  const EVENC={'б':'b','в':'w','г':'ɡ','д':'d','к':'k','л':'l','м':'m','н':'n','ӈ':'ŋ','п':'p','р':'r','с':'s','т':'t','х':'ħ','ч':'t͡ʃ','й':'j'};
  function even(word){
    let w=word.trim().toLowerCase().normalize('NFC').replace(/[ҥң]/g,'ӈ');
    if(!w)fail('Type a word');
    const bad=/[^бвгдклмнӈпрстхчйаэиыоөӫуеяёюьӣӯ\u0304]/.exec(w);
    if(bad)fail(/[жзфцшщъ]/.test(bad[0])?'“'+bad[0]+'” stands only in loanwords, which we have no rules for':'“'+bad[0]+'” is not a letter of Even spelling');
    const known=EVEN[w];if(known)w=known.w;
    // The vowels of a word are all of set 1 (*э ө е ӫ*) or all of set 2 (*а о я ё*). A word with *и ы у* alone is read as set 1 unless the list says otherwise (ours).
    const two=/[аояё]/.test(w),one=/[эөеӫ]/.test(w);if(two&&one)fail('Even has *а о я ё* in some words and *э ө е* in others. This word has both');
    const low=two||!!known?.low,V={'а':'a','э':'e','и':low?'ɪ':'i','ы':low?'ɪ':'i','о':'ɔ','ө':'o','ӫ':'o','у':low?'ʊ':'u','е':'e','я':'a','ё':'ɔ','ю':low?'ʊ':'u'},tokens=[];
    const letters=[...w.normalize('NFD').replace(/и\u0306/g,'й').replace(/е\u0308/g,'ё').replace(/ө\u0308/g,'ӫ')];
    while(letters.length){
      const c=letters.shift();
      if(c==='ь'){const t=tokens.at(-1);if(!t||!/^[dn]$/.test(t.s))fail('The soft sign stands after *д* or *н*');t.s=t.s==='d'?'d͡ʒ':'ɲ';continue}
      if(c==='\u0304')fail('A macron goes on a vowel');
      if(EVENC[c]){tokens.push({s:EVENC[c]});continue}
      const t={s:V[c]},long=letters[0]==='\u0304',last=tokens.at(-1);if(long)letters.shift();
      const soft=/[иеяёюӫ]/.test(c),eats=soft&&last&&/^[dn]$/.test(last.s);
      if(eats)last.s=last.s==='d'?'d͡ʒ':'ɲ';
      else if(/[яёюе]/.test(c)){
        // *е* and *я* are gliding vowels after a consonant and at the start of a word. After a vowel the letters begin with [j].
        const open=!last||vowelLike(last.s);
        if(/[ея]/.test(c)&&(!last||!open)){t.s=low?'ɪ':'i';t.glide=low?'a':'e'}
        else if(open)tokens.push({s:'j'});
      }
      if(long&&!t.glide)t.long=true;
      tokens.push(t);
    }
    if(!tokens.some(t=>vowelLike(t.s)))fail('A word needs a vowel');
    tokens.forEach((t,i)=>{
      const next=tokens[i+1]?.s??'',prev=tokens[i-1]?.s??'';
      if(t.s==='k'&&low&&!/^ɪ/.test(next))t.s='q';
      if(t.s==='ɡ'&&vowelLike(prev)&&next!=='d͡ʒ')t.s='ɣ';
      if(t.s==='l')t.s=/^(t͡ʃ|d͡ʒ|ɲ)$/.test(next)?'lʲ':low?'ɫ':'l';
    });
    // Short *э* and *а* are weak after the first syllable.
    let seen=0;for(const t of tokens)if(vowelLike(t.s)&&seen++&&!t.glide&&!t.long)t.s=({e:'ə',a:'ɐ'})[t.s]??t.s;
    const list=syllables(tokens,'eve');if(list.length>1)list[0].stress=1;
    if(list.some(y=>y.onset.length>1||y.coda.length>1))fail('An Even syllable begins and ends with one consonant at most');
    return [write(list)];
  }
  const vowelLike=s=>/^[aeiouɔɪʊəɐ]/.test(s);
  // The Connacht column of the spelling tables. *Slender* consonants stand beside e or i, *broad* ones beside a, o or u. See docs/text.md.
  const IRISH={
    broad:{p:'p',b:'b',t:'t̪',d:'d̪',c:'k',k:'k',g:'ɡ',f:'f',s:'s',ch:'x',dh:'ɣ',gh:'ɣ',bh:'w',mh:'w',v:'w',m:'m',n:'n',l:'ɫ',r:'ɾ',ng:'ŋ',ph:'f',h:'h',th:'h',sh:'h',j:'d͡ʒ',z:'z'},
    slender:{p:'pʲ',b:'bʲ',t:'tʲ',d:'dʲ',c:'c',k:'c',g:'ɟ',f:'fʲ',s:'ʃ',ch:'ç',dh:'j',gh:'j',bh:'vʲ',mh:'vʲ',v:'vʲ',m:'mʲ',n:'nʲ',l:'lʲ',r:'ɾʲ',ng:'ɲ',ph:'fʲ',h:'h',th:'h',sh:'h',j:'d͡ʒ',z:'ʒ'},
    start:{bhf:'bh',mb:'m',bp:'b',gc:'g',nd:'n',dt:'d',ts:'t'},
    long:{'á':'ɑ','ái':'ɑ','eá':'ɑ','eái':'ɑ','é':'e','éa':'e','éi':'e','éai':'e',ae:'e',aei:'e','í':'i','ío':'i','aí':'i','aío':'i','oí':'i','oío':'i','uí':'i','uío':'i',ao:'i',aoi:'i','ó':'o','ói':'o',eo:'o',eoi:'o','ú':'u','úi':'u','iú':'u','iúi':'u'},
    two:{'iá':'iɑ','iái':'iɑ','ió':'io','iói':'io','uá':'uɑ','uái':'uɑ','uó':'uo','uói':'uo'},
    group:/^(uái?|uói?|iái?|iói?|eái?|aío?|oío?|uío?|iúi?|éai?|éi?|ái?|ío?|ói?|úi?|eoi?|aei?|aoi?|iai?|uai?|eai?|io|iu|ai|oi|ui|ei|a|e|i|o|u)/,
    // Words with stress on the second syllable. Each is written with a vowel first that has none.
    late:/^(ans(eo|in|iúd)|aniar|anoir|anocht|anois|inniu|inné|anuas|aníos|anall|anonn|amach|amuigh|isteach|istigh|amháin|arís|aréir|amárach|abhaile|abhus|atá|tobac|araon|ariamh|aneas|aduaidh|anuraidh)$/
  };
  function irishTokens(w){
    const late=IRISH.late.test(w),out=[];let i=0,count=0;
    const isV=c=>/[aeiouáéíóú]/.test(c??'');
    const main=late?1:0,groups=(w.match(/[aeiouáéíóú]+/g)??[]).length;
    let run='',left=null; // Consonant letters waiting, and the side of the vowel before them.
    const spell=(cons,slender,start,end)=>{ // Consonant letters to sounds.
      let s=cons,first=start;
      while(s){
        const m=(first&&/^(bhf|mb|bp|gc|nd|dt|ts)/.exec(s)||/^(ng|ch|dh|gh|bh|mh|ph|th|sh|fh|ll|nn|rr|dt|.)/.exec(s))[0],rest=s.slice(m.length);
        let c=first&&IRISH.start[m]||m;s=rest;
        const q=slender?'slender':'broad',put=(x,o)=>out.push({s:x,...o});
        if(c==='fh'){first=false;continue}
        if(c==='ll'||c==='nn'||c==='rr')put(IRISH[q][c[0]],{strong:true});
        else if(c==='dt')put(IRISH[q].t);
        else if(c==='x')put(IRISH.broad.c),put('s');
        else if(c==='ng'){put(IRISH[q].ng);if(!first)put(IRISH[q].g)}
        else if(c==='n'&&/^(c(?!h)|k)/.test(rest))put(IRISH[q].ng);
        else if(c==='n'&&first===false&&start&&out.length===1&&!/^[sʃh]$/.test(out[0].s))put(IRISH[q].r);
        else if(c==='s'&&slender&&first&&/^[fmpr]/.test(rest))put('s');
        else if(c==='r'&&(first||/^(d(?!h)|l|n|s|t|r)/.test(rest)||out.length===1&&out[0].s==='s'&&start))put('ɾ');
        else if(c==='ch'&&/^t/.test(rest))put('x');
        else if(/^(dh|gh)$/.test(c)&&!first){}
        else if(/^(bh|mh)$/.test(c)&&!slender&&!(first&&!rest))put('v');
        else if(c==='th'&&!rest&&end){}
        else if(IRISH[q][c])put(IRISH[q][c],{letter:c});
        else fail('“'+c+'” is not a letter of Irish spelling');
        first=false;
      }
    };
    while(i<w.length){
      if(!isV(w[i])){run+=w[i++];continue}
      let v='';while(isV(w[i]))v+=w[i++];
      const slender=/^[eéií]/.test(v);spell(run,slender,!out.length,false);run='';
      while(v){
        const g=IRISH.group.exec(v)[0];v=v.slice(g.length);
        const stressed=count===main,stress=stressed?1:0;let c='';
        if(!v){const m=/^[^aeiouáéíóú]+/.exec(w.slice(i));c=m?m[0]:''}
        const put=(s,o={})=>out.push({v:true,s,stress,letters:g,...o});
        if(/^g?ch?noc$/.test(w))put('ʊ');
      else if(/^h?aon$/.test(w))put('e',{long:true});
      else if(g==='eo'&&/^((an)?seo|deoch|eochair)$/.test(w))put('ɔ');
        else if(/^bh?(eadh|eidh)$/.test(w)){put('ɛ');out.push({s:g==='ea'?'x':'j'});i=w.length}
        else if(IRISH.long[g])put(IRISH.long[g],{long:true});
        else if(IRISH.two[g]){put('i'===IRISH.two[g][0]?'i':'u',{long:true});out.push({v:true,s:IRISH.two[g][1],long:true,stress:0});count++}
        else if(/^iai?$/.test(g))put('i',{glide:'ə'});
        else if(/^uai?$/.test(g))put('u',{glide:'ə'});
        else{
          const f=!v&&/^[bdgm]h/.exec(c)?.[0],soft=/i$|^e$/.test(g);let done=false;
          if(f){
            const k=/[dg]/.test(f[0]),b=g.replace(/^e(?=a)/,'');let r=null;
            if(stressed){
              if(k)r=/^ai?$|^ei$|^oi$|^e$/.test(b)?'əi':/^(i|ui|io)$/.test(b)?'i':/^o$/.test(b)?'əu':'u';
              else if(!soft)r=b==='a'?'əu':b==='o'?(f==='bh'?'əu':'o'):/^i?u$/.test(b)&&f==='mh'?'u':null;
            }else if(k)r='ə';
            if(r){
              i+=2;let rest=w.slice(i);const n=/^[aeiouáéíóú]+/.exec(rest)?.[0];
              if(stressed&&n&&/^(ai?|ea?|eai|ei|i|io)$/.test(n)){i+=n.length;c='';left=n}
              else if(n)v=n,i+=n.length;
              put(r[0],r==='ə'?{}:r.length>1?{glide:r[1]}:{long:true});done=true;
              if(stressed&&left){count++;v='';left=null;run='';const end=/[eéií]$/.test(n);
                const m=/^[^aeiouáéíóú]+$/.exec(w.slice(i));if(m){spell(m[0],end,false,true);i=w.length}count--}
            }
          }
          if(!done){
            const shut=x=>new RegExp('^('+x+')([^aeiouáéíóú]|$)').test(c)&&(c.length===w.length-i||!/^(ll|nn)$/.test(c)||i+c.length===w.length),
              rr=/^r[dln]/.test(c)&&!/^rdh/.test(c)||shut('rr')&&(c!=='rr'||i+2===w.length),final=c==='m'&&i+1===w.length,LL=/^ll/.test(c)&&(c!=='ll'||i+2===w.length),NN=/^nn/.test(c)&&(c!=='nn'||i+2===w.length),NG=c==='ng'&&i+2===w.length;
            const before=out.at(-1)?.s??'',nasal=/^[mnh]/.test(c)&&c[0]!=='h'||/^[mn]/.test(before);
            if(!stressed)put('ə');
            else if(/^e?ai?$/.test(g))rr||LL||NN||final?put('ɑ',{long:true}):put('a');
            else if(/^ei?$/.test(g))rr?put('e',{long:true}):NN||final?put('i',{long:true}):put(/^[mn]/.test(c)?'ɪ':'ɛ');
            else if(g==='i')LL||NN||final?put('i',{long:true}):put('ɪ');
            else if(g==='io')put(/^([dlnrst]|$)/.test(c)&&!NN?'ɪ':'ʊ');
            else if(g==='iu')put('ʊ');
            else if(g==='o')rr?put('o',{long:true}):NN||final||NG?put('u',{long:true}):LL?put('ə',{glide:'u'}):put(/^[mn]/.test(c)?'ʊ':'ɔ');
            else if(g==='oi')rr?put('o',{long:true}):LL?put('ə',{glide:'i'}):NN||final?put('i',{long:true}):put(nasal?'ɪ':/^(rth|rs|rt|s|cht)/.test(c)?'ɔ':'ɛ');
            else if(g==='u')/^r[dln]/.test(c)?put('u',{long:true}):put('ʊ');
            else if(g==='ui')/^r[dln]/.test(c)?put('u',{long:true}):LL||NN||final?put('i',{long:true}):put('ɪ');
          }
        }
        count++;
        if(!v){ // The side of the consonants after this vowel, used when no vowel follows.
          const end=/[eéií]$/.test(g)&&g!=='ae';
          const m=/^[^aeiouáéíóú]+$/.exec(w.slice(i));if(m){spell(m[0],end,false,true);i=w.length}
        }
      }
    }
    if(run)spell(run,false,true,true);
    // A short vowel, l n r, and a labial or velar get [ə] between them in words of one or two syllables.
    const vs=out.filter(t=>t.v).length;
    if(vs<3)for(let k=1;k<out.length-1;k++){
      const a=out[k-1],b=out[k],c=out[k+1];
      if(a.v&&a.stress&&!a.long&&!a.glide&&/^(n|nʲ|ɫ|lʲ|ɾ|ɾʲ)$/.test(b.s)&&!b.strong&&/^(bʲ?|vʲ?|w|x|ç|fʲ?|ɡ|ɟ|mʲ?)$/.test(c.s)){out.splice(k+1,0,{v:true,s:'ə',stress:0,extra:true});break}
    }
    // f in the endings of verbs is [h], and [h] takes the voice of a stop before it.
    const end=/f(aidh|idh|ar|ear|adh|eadh|aí|í|imid|aimid|ainn|inn|á|eá|aidís|idís)$/.exec(w);
    if(end&&end.index>1){const k=out.findLastIndex((t,n)=>/^fʲ?$/.test(t.s)&&n>1);if(k>0)out[k]={s:'h'}}
    for(let k=1;k<out.length;k++)if(out[k].s==='h'&&/^(b|bʲ|d̪|dʲ|ɡ|ɟ|p|pʲ|t̪|tʲ|k|c|s|ʃ|f|fʲ|x|v|vʲ)$/.test(out[k-1].s)){out[k-1].s={b:'p','bʲ':'pʲ','d̪':'t̪','dʲ':'tʲ','ɡ':'k','ɟ':'c',v:'f','vʲ':'fʲ'}[out[k-1].s]??out[k-1].s;out.splice(k--,1)}
    return out;
  }
  function irish(word){
    const text=word.trim().toLowerCase().normalize('NFC').replace(/’/g,"'");
    if(!text)fail('Type a word');
    const bad=/[^a-záéíóú'-]/.exec(text);if(bad)fail('“'+bad[0]+'” is not a letter of Irish spelling');
    if(/[wy]/.test(text))fail('Irish spelling has no *w* or *y*');
    // *t-* and *n-*, and *d'* and *b'* and *m'*, belong to the word after them. Any other part keeps its own stress, the first one the strongest.
    const parts=text.replace(/^([tnh])-/,'$1').replace(/^([dbm])'(fh)?/,'$1').split('-'),list=[];
    for(const p of parts){
      if(!/[aeiouáéíóú]/.test(p))fail('A word needs a vowel');
      const tokens=irishTokens(p).map(t=>({s:t.s,...(t.long&&{long:true}),...(t.glide&&{glide:t.glide}),stress:t.stress?(list.length?2:1):0}));
      const more=syllables(tokens,'ga');
      if(more[0].onset.length>3||more.some(y=>y.coda.length>3))fail('Too many consonants together for Irish');
      list.push(...more);
    }
    return [write(list)];
  }
  // --- Tok Pisin ---------------------------------------------------------------------------------------------
  // From its usual spelling. An accent can show a stress after the first syllable, as in *natíng*. See docs/text.md.
  const PISIN={ng:'ŋ',j:'d͡ʒ',r:'ɾ',g:'ɡ',y:'j',...Object.fromEntries([...'bdfhklmnpstvw'].map(c=>[c,c]))},HUSHED={b:'p',d:'t','ɡ':'k'};
  function tokPisin(word){
    let w=word.trim().toLowerCase().normalize('NFC').replace(/-/g,'');
    if(!w)fail('Type a word');
    const bad=/[^abdefghijklmnoprstuvwyáéíóú]/.exec(w);if(bad)fail('“'+bad[0]+'” is not a letter of Tok Pisin spelling');
    const plain={'á':'a','é':'e','í':'i','ó':'o','ú':'u'},tokens=[];let main=0,seen=0;
    while(w){
      if(/^[aeiouáéíóú]/.test(w)){
        const t={s:plain[w[0]]??w[0]};if(plain[w[0]])main=seen;seen++;
        // *i* and *u* after *a e o* end the syllable, as in *kaikai* and *haus*.
        if(/[aeo]/.test(t.s)&&/[iu]/.test(w[1]??'')){t.glide=w[1];w=w.slice(1)}
        tokens.push(t);w=w.slice(1);continue;
      }
      const c=/^(ng|.)/.exec(w)[0],rest=w.slice(c.length);
      if(c==='h'&&!/^[aeiouáéíóú]/.test(rest))fail('In Tok Pisin *h* stands before a vowel');
      tokens.push({s:c==='n'&&/^[kg]/.test(rest)?'ŋ':PISIN[c]});w=rest;
      if(c==='ng'&&/^[rl]/.test(rest))tokens.push({s:'ɡ'}); // As in *hangre*, “hungry” (ours).
    }
    if(!seen)fail('A word needs a vowel');
    // A voiced stop loses its voice at the end of a word. The spelling often shows it, as in *pik*.
    if(HUSHED[tokens.at(-1).s])tokens.at(-1).s=HUSHED[tokens.at(-1).s];
    const list=syllables(tokens,'tpi');list[main].stress=1;
    if(list.some(y=>y.onset.length>3||y.coda.length>2)||!legal(list[0].onset,'tpi',true))fail('Too many consonants together for Tok Pisin');
    return [write(list)];
  }
  // --- Haitian Creole ------------------------------------------------------------------------------------------
  // From its official spelling. See docs/text.md.
  const KREYOL={tch:'t͡ʃ',dj:'d͡ʒ',ch:'ʃ',ng:'ŋ',j:'ʒ',r:'ɣ',g:'ɡ',y:'j',...Object.fromEntries([...'bdfhklmnpstvwz'].map(c=>[c,c]))};
  function haitian(word){
    let w=word.trim().toLowerCase().normalize('NFC').replace(/-/g,'').replace(/[’‘`´]/g,"'").replace(/é/g,'e').replace(/'/g,'');
    if(!w)fail('Type a word');
    const bad=/[^abcdefghijklmnoprstuvwxyzàèò]|c(?!h)/.exec(w);if(bad)fail('“'+bad[0]+'” is not a letter of Haitian Creole spelling');
    const tokens=[],isV=c=>/[aeiouàèò]/.test(c??'');
    while(w){
      let m;
      if(m=/^ui/.exec(w)){tokens.push({s:'ɥ'},{s:'i'});w=w.slice(2);continue}
      // *an en on oun* before a consonant or at the end are vowels through the nose. Before a vowel they are a vowel and *n*. *oun* keeps its *n* at the end of a word.
      if(m=/^(an|en|on|oun(?=.))(?![aeiouàèò])/.exec(w)){
        tokens.push({s:{an:'a',en:'ɛ',on:'ɔ',oun:'u'}[m[1]]+NASAL});w=w.slice(m[1].length);
        // *ng* after them is one sound at the end of a word.
        if(w==='g'){tokens.push({s:'ŋ'});w=''}
        continue;
      }
      if(m=/^(ou|[aeioàèò])/.exec(w)){tokens.push({s:{ou:'u','à':'a','è':'ɛ','ò':'ɔ'}[m[0]]??m[0]});w=w.slice(m[0].length);continue}
      if(w[0]==='u')fail('In Haitian Creole *u* stands only in *ou* and *ui*');
      if(w[0]==='x'){tokens.push({s:'k'},{s:'s'});w=w.slice(1);continue}
      m=/^(tch|dj|ch|ng(?![aeiouàèòlrwy])|.)/.exec(w)[0];
      if(m==='h'&&!isV(w[1]))fail('In Haitian Creole *h* stands before a vowel');
      tokens.push({s:KREYOL[m]});w=w.slice(m.length);
    }
    if(!tokens.some(t=>isVowel(t.s)))fail('A word needs a vowel');
    const list=syllables(tokens,'ht');list.at(-1).stress=1;
    if(list.some(y=>y.onset.length>3||y.coda.length>3)||!legal(list[0].onset,'ht'))fail('Too many consonants together for Haitian Creole');
    return [write(list)];
  }
  // --- Balsas Nahuatl ----------------------------------------------------------------------------------------
  // San Agustín Oapan, Guerrero. The spelling keeps the h that other villages say at the end of a syllable. Here it is lost, and left a high tone.
  // Rules after Guion, Amith, Doty & Shport (2010) and Amith's handout on reduplication. See docs/text.md.
  const BALSAS={kw:'kʷ',tl:'t͡ɬ',ts:'t͡s',tz:'t͡s',ch:'t͡ʃ',x:'ʃ',k:'k',p:'p',t:'t',s:'s',h:'h',m:'m',n:'n',l:'l',w:'w',y:'j'};
  function nahuatl(word){
    let w=word.trim().toLowerCase().normalize('NFD').replace(/:/g,'\u0304').replace(/-/g,'');
    if(!w)fail('Type a word');
    // The older spelling, as in *nahuatl*: hu and uh are w, cu and uc are kw, qu is k, c is s before e i and k elsewhere, z is s, and j is h.
    w=w.replace(/hu(?=[aeio])/g,'w').replace(/uh(?![aeio])/g,'w').replace(/cu(?=[aeio])|uc(?![haeio])/g,'kw').replace(/qu(?=[ei])/g,'k').replace(/c(?=[ei])/g,'s').replace(/c(?!h)/g,'k').replace(/(?<!t)z/g,'s').replace(/j/g,'h');
    const tokens=[];
    while(w){
      const v=/^([aeio])([\u0301\u0304]*)/.exec(w);
      if(v){tokens.push({s:v[1],...(v[2].includes('\u0304')&&{long:true}),...(v[2].includes('\u0301')&&{tone:'H'})});w=w.slice(v[0].length);continue}
      const c=/^(kw|tl|ts|tz|ch|.\p{M}*)/u.exec(w)[0];
      tokens.push({s:BALSAS[c]??fail('“'+c.normalize('NFC')+'” is not a letter of the Nahuatl spelling used here')});w=w.slice(c.length);
    }
    const list=syllables(tokens,'ngu'),n=list.length,marked=list.some(y=>y.tone);
    if(list.some(y=>y.coda.length>1||y.onset.length>1))fail('A Nahuatl syllable begins and ends with one consonant at most');
    // The high tone is on the syllable before the one that had h, or on that one if it is the first. H stays at the end of a word.
    const lost=list.findIndex((y,k)=>k<n-1&&y.coda[0]==='h');
    if(lost>=0&&!marked)list[Math.max(0,lost-1)].tone='H';
    list.forEach((y,k)=>{
      const c=y.coda[0],next=list[k+1]?.onset[0];if(!c)return;
      if(k===n-1)y.coda=[{l:'ɬ',w:/[ei]/.test(y.nucleus[0])?'ç':'h','kʷ':'k'}[c]??c];
      else if(c==='h')y.coda=[];
      else y.coda=[/^[kw]/.test(c)?'h':c==='l'?'ɬ':c==='n'&&/^k/.test(next)?'ŋ':c==='n'&&next==='p'?'m':/^[mnwjl]$/.test(next)?c:{'t͡s':'s','t͡ʃ':'ʃ'}[c]??c];
    });
    // Stress is on the second-to-last syllable. A high tone just before it, or on it, moves it to the last. A long vowel keeps it against a tone before it.
    const main=Math.max(0,n-2);
    list[n>1&&(list[main].tone||list[main-1]?.tone&&!list[main].long)?n-1:main].stress=1;
    return [write(list)];
  }
  // --- Tamil -------------------------------------------------------------------------------------------------
  // Spoken Tamil as T. Balasubramanian (1972) described it in his own speech, from Tamil letters or Latin ones. See docs/text.md.
  // Letters stand for themselves here, but for T ʈ, N ɳ, L ɭ, Z ɻ, R the letter ற, c ச, S ஷ and G ங. A capital vowel is long, and Y and W are ai and au.
  const TAMIL=Object.fromEntries('க k ங G ச c ஞ ñ ட T ண N த t ந n ப p ம m ய y ர r ல l வ v ழ Z ள L ற R ன n ஜ j ஷ S ஸ s ஹ h ஶ c அ a ஆ A இ i ஈ I உ u ஊ U எ e ஏ E ஐ Y ஒ o ஓ O ஔ W'.split(' ').reduce((a,x,i,l)=>i%2?a:[...a,[x,l[i+1]]],[])),
    TAMIL_SIGNS={'ா':'A','ி':'i','ீ':'I','ு':'u','ூ':'U','ெ':'e','ே':'E','ை':'Y','ொ':'o','ோ':'O','ௌ':'W'},
    TAMIL_LATIN=[['aa|ā|a:','A'],['ii|ī|i:','I'],['uu|ū|u:','U'],['ee|ē|e:','E'],['oo|ō|o:','O'],['ai','Y'],['au','W'],['ksh|kṣ','kS'],['sh|ṣ','S'],['zh|ḻ|ẓ','Z'],['th','t'],['dh','d'],['ch','c'],['ng(?![aeiouAEIOUYW])','Gk'],['ng','Gk'],['ṅ','G'],['ṭ','T'],['ḍ','D'],['ṇ','N'],['ḷ','L'],['ṟ','R'],['w','v']],
    TAMIL_SAID={i:['ɪ'],I:['i',1],u:['ʊ'],U:['u',1],e:['ɛ'],E:['e',1],o:['o'],O:['o',1],a:['a'],A:['a',1],Y:['a',0,'ɪ'],W:['a',0,'ʊ']},
    TAMIL_STOPS={p:['p','b','β'],t:['t̪','d̪','ð'],T:['ʈ','ɖ','ɽ'],k:['k','ɡ','ɦ'],c:['ɕ','d͡ʒ','ɕ']};
  function tamil(word){
    let w=word.trim().normalize('NFC').replace(/[\u200b-\u200d]/g,'');if(!w)fail('Type a word');
    if(/\s/.test(w))fail('One word at a time');
    if(/[\u0b80-\u0bff]/.test(w)){
      let s='';const l=[...w.replace(/ஃ[பப]/g,'F')];
      for(let i=0;i<l.length;i++){
        if(l[i]==='F')s+='f';else s+=TAMIL[l[i]]??fail('“'+l[i]+'” is not a Tamil letter used here');
        if(/[aAiIuUeEoOYW]/.test(s.at(-1)))continue;
        const next=l[i+1];if(next==='்')i++;else if(TAMIL_SIGNS[next]){s+=TAMIL_SIGNS[next];i++}else s+='a';
      }
      w=s;
    }else{
      w=w.replace(/^\p{Lu}/u,c=>c.toLowerCase());
      for(const [a,b] of TAMIL_LATIN)w=w.replace(RegExp(a,'g'),b);
      w=w.replace(/n(?=[kg])/g,'G').replace(/n(?=[TD])/g,'N').replace(/n(?=[cj])/g,'ñ');
      const odd=/[^aAiIuUeEoOYWptTkcmnNñGlLZrRvyjsShfbdDg]/.exec(w);if(odd)fail('“'+odd[0]+'” is not a letter of the Latin spelling used here');
      // After a vowel or a nasal, b d g say the same as p t k.
      w=w.replace(/(?<=[aAiIuUeEoOYWmnNGlLZrRvy])([bdDg])(?!h|\1)/g,c=>({b:'p',d:'t',D:'T',g:'k'})[c]);
    }
    const V=c=>/^[aAiIuUeEoOYW]$/.test(c??'');if(![...w].some(V))fail('A word needs a vowel');
    // A few words that the rules would miss: I, self, why. Their last nasal is lost though they are short.
    const lone={nAn:['n','a'],tAn:['t̪','a'],En:['j','e']}[w];if(lone)return [write(syllables([{s:lone[0]},{s:lone[1]+NASAL,long:true}],'ta'))];
    w={Yntu:'añcu',mUnRu:'mUNu'}[w]??w; // Spoken forms of five and three.
    // The plural -kaL and the words for she end in a vowel. r is lost before tt.
    w=w.replace(/(?<=[aAiIuUeEoOYG])kaL$/,'ka').replace(/^([aie]va)L$/,'$1').replace(/[rR]tt/g,'tt').replace(/RR/g,'tt').replace(/nRu$/,'nnu').replace(/nR/g,'ndr').replace(/(?<=[rRZy])([ptTkc])\1/g,c=>'12345'['ptTkc'.indexOf(c[0])]);
    // A word of one syllable that begins with a vowel and ends in a consonant gets a vowel at the end.
    if(/^[aAiIuUeEoO][^aAiIuUeEoOYW]$/.test(w))w+=/[iIeE]/.test(w[0])&&!/[NLZ]$/.test(w)?'i':'u';
    const l=[...w],first=l.findIndex(V),count=l.filter(V).length;
    // In the first syllable short i and u open to e and o before one consonant and a or ai, as in *kudai*, umbrella. Not in the words for this one.
    if(/^[iu]$/.test(l[first])&&l[first+1]&&!V(l[first+1])&&/^[aY]$/.test(l[first+2]??'')&&!/^iva/.test(w))l[first]=l[first]==='i'?'e':'o';
    const out=[];let round=false,seen=0;
    l.forEach((c,i)=>{
      const before=l[i-1],after=l[i+1],end=i===l.length-1;
      if(V(c)){
        let [s,long,glide]=TAMIL_SAID[c];const start=i===first,back=/^[TNLZSD]$/.test(after??'');
        // Before a consonant with the tip curled back, i and e of the first syllable are central.
        if(start&&back&&/^[iIeE]$/.test(c))s=/[iI]/.test(c)?'ɨ':'ə';
        else if(!i&&/^[eE]$/.test(c))out.push({s:'j'});
        if(!i&&/^[oO]$/.test(c))out.push({s:'w'});
        if(!start){if(c==='u'&&!round)s='ɨ';if(c==='Y'){s='ɛ';glide=0}if(c==='a'&&(end||seen<count-1&&after!=='Z'&&l[i+1]+l[i+2]!=='tt'))s='ə';if(c==='E'&&end){s='ɛ';long=0}}
        round=/[uUoOW]/.test(c)&&s!=='ɨ';
        // At the end of a longer word m and n are lost, and their vowel is nasal.
        if(count>1&&i===l.length-2&&/^[mn]$/.test(after)&&!/^[iIYWU]$/.test(c)){s={a:'ʌ',A:'a',e:'ɛ',E:'ɛ',u:round?'ʊ':'ɯ',o:'o',O:'o'}[c]+NASAL;long=/^[AO]$/.test(c);l.length=i+1}
        out.push({s,...(long&&{long:true}),...(glide&&{glide})});seen++;return;
      }
      if(i>=l.length)return;
      const stop=TAMIL_STOPS[c];
      if(stop){
        const twin=before===c||after===c,nose=/^[mnNñG]$/.test(before??'');
        if(twin)out.push({s:c==='c'?'t͡ʃ':stop[0]});
        else if(!i)out.push({s:stop[0]});
        else if(nose)out.push({s:stop[1]});
        else if(after!==undefined&&!V(after)||end||/^[ptTkcsSR]$/.test(before))out.push({s:c==='c'?'t͡ʃ':stop[0]});
        else out.push({s:c==='k'&&after==='i'?'j':stop[2]});
        return;
      }
      if(/\d/.test(c))return out.push({s:['p','t̪','ʈ','k','t͡ʃ'][c-1]});
      if(c==='n'&&after==='t')return out.push({s:'n̪'});
      if(c==='h')return out.push({s:!i?'h':'ɦ'});
      if(/^[rR]$/.test(c))return out.push({s:i?'ɾ':'r'});
      out.push({s:{b:'b',d:before==='n'?'d':'d̪',D:'ɖ',g:'ɡ',j:'d͡ʒ',m:'m',n:'n',N:'ɳ','ñ':'ɲ',G:'ŋ',l:'l',L:'ɭ',Z:'ɻ',v:'ʋ',y:'j',s:'s',S:'ʂ',f:'f'}[c]});
    });
    return [write(syllables(out,'ta'))];
  }
  // --- Guaraní -----------------------------------------------------------------------------------------------
  // Paraguayan Guaraní, from its standard spelling. Nasal vowels, and the sounds that cause them, turn the vowels before them nasal. See docs/text.md.
  const GUARANI={ngu:'ᵑɡʷ',ng:'ᵑɡ',mb:'ᵐb',nd:'ⁿd',ch:'ʃ',rr:'r',gu:'ɣʷ','ĝu':'ŋʷ','ĝ':'ŋ',ku:'kʷ',hu:'hw',g:'ɣ̞',h:'h',j:'d͡ʒ',k:'k',l:'l',m:'m',n:'n','ñ':'ɲ',p:'p',r:'ɾ',s:'s',t:'t',v:'ʋ',"'":'ʔ',f:'f',b:'b',d:'d'};
  function guarani(word){
    let w=word.trim().toLowerCase().normalize('NFD').replace(/n\u0303/g,'ñ').replace(/g\u0303/g,'ĝ').replace(/[’‘ʼ`´]/g,"'").replace(/-/g,'');
    if(!w)fail('Type a word');
    const bad=/[^abdefghijklmnñoprstuvyĝc'\u0303\u0301]|c(?!h)/.exec(w);if(bad)fail('“'+bad[0]+'” is not a letter of Guaraní spelling');
    const out=[];let onset=[];
    while(w){
      const v=/^([aeiouy])([\u0303\u0301]*)/.exec(w);
      if(v){
        w=w.slice(v[0].length);const nose=v[2].includes('\u0303'),last=out.at(-1);
        // After a vowel with an accent, i and u only end its syllable.
        if(!onset.length&&/^[iu]$/.test(v[0])&&last?.loud&&!last.nucleus[1]){last.nucleus.push(v[1]);continue}
        out.push({onset,nucleus:[v[1]==='y'?'ɨ':v[1]],coda:[],stress:0,nose,loud:v[2].includes('\u0301')});onset=[];continue;
      }
      if(onset.length)fail('A Guaraní syllable begins with one consonant');
      if(/^nt/.test(w)&&out.length){out.at(-1).coda.push('n');w=w.slice(1);continue}
      const c=(/^(ngu|gu|ĝu|ku|hu)(?=[aeiouy])/.exec(w)??/^(ng|mb|nd|ch|rr|.)/.exec(w))[0];
      onset=c==='hu'?['h','w']:[GUARANI[c]??fail('“'+c+'” is not a letter of Guaraní spelling')];w=w.slice(c.length);
    }
    if(!out.length)fail('A word needs a vowel');
    if(onset.length)fail('A Guaraní word ends in a vowel');
    // Stress is on the vowel with an accent, or else on the last one with a tilde, or else on the last vowel.
    let main=out.findIndex(y=>y.loud);if(main<0)main=out.findLastIndex(y=>y.nose);if(main<0)main=out.length-1;out[main].stress=1;
    out.forEach((y,k)=>{if(/^[mnɲŋ]ʷ?$/.test(y.onset.at(-1)??''))y.nose=true;if(y.coda.length&&k!==main)y.nose=true});
    for(let k=out.length-1;k>0;k--)if((out[k].nose||/^[mnɲŋᵐⁿᵑ]/.test(out[k].onset[0]??''))&&(k-1!==main||/^[mnɲŋ]/.test(out[k].onset[0]??'')))out[k-1].nose=true;
    for(let k=main+1;k<out.length&&out[k-1].nose&&!/^[ᵐⁿᵑ]/.test(out[k].onset[0]??'');k++)out[k].nose=true;
    for(const y of out)if(y.nose)y.nucleus=y.nucleus.map(v=>v+NASAL);
    return [write(out)];
  }
  // --- Mongolian ---------------------------------------------------------------------------------------------
  // Halh, from its Cyrillic spelling, or from the Latin letters often used for it. See docs/text.md.
  const HALH={'а':'a','э':'e','о':'ɔ','ө':'ɵ','у':'ʊ','ү':'u','и':'i','м':'m','р':'r','с':'s','ш':'ʃ','х':'x','д':'t','т':'tʰ','з':'t͡s','ц':'t͡sʰ','ж':'t͡ʃ','ч':'t͡ʃʰ','п':'pʰ','к':'kʰ','ф':'f','в':'w','й':'j'},
    HALH_LATIN=[['shch','щ'],['kh','х'],['ts','ц'],['ch','ч'],['sh','ш'],['ye','е'],['yo','ё'],['yu','ю'],['yü','юү'],['ya','я'],['ii','ий'],...Object.entries({a:'а',b:'б',v:'в',w:'в',g:'г',d:'д',e:'э',j:'ж',z:'з',i:'и',k:'к',l:'л',m:'м',n:'н',o:'о','ö':'ө',p:'п',r:'р',s:'с',t:'т',u:'у','ü':'ү',f:'ф',h:'х',y:'й',"'":'ь'})];
  function mongolian(word){
    let w=word.trim().toLowerCase().normalize('NFC').replace(/-/g,'').replace(/’/g,"'");
    if(!w)fail('Type a word');
    if(/[a-zöü]/.test(w)){
      if(/[а-яё]/.test(w))fail('Use Cyrillic or Latin letters, not both');
      let out='';while(w){const [a,b]=HALH_LATIN.find(([a])=>w.startsWith(a))??fail('“'+w[0]+'” is not a letter of Mongolian spelling');w=w.slice(a.length);out+=b==='и'&&/[аэоөуү]$/.test(out)?'й':b}
      w=out;
    }
    const bad=/[^абвгдеёжзийклмноөпрстуүфхцчшщъыьэюя]/.exec(w);if(bad)fail('“'+bad[0]+'” is not a letter of Mongolian spelling');
    // A word has the open vowels *a o u* or the close ones *э ө ү*. The uvular stop goes with the first kind, and so do soft consonants.
    const low=/[аоуяёы]/.test(w),V=/[аэоөуүиыеёюя]/,SAME={'а':'а','э':'э','о':'о','ө':'ө','у':'у','ү':'ү','я':'а','ё':'о','ю':low?'у':'ү','е':'э'},out=[];let seen=0;
    const soften=()=>{const c=out.at(-1)?.s;if(/^[nrmx]$/.test(c))out.at(-1).s+='ʲ';else if(c==='ɮ')out.at(-1).s='lʲ';else return false;return true};
    for(let i=0;i<w.length;i++){
      let c=w[i];const was=w[i-1],plainVowel=V.test(c);
      if(c==='ъ')continue;
      if(c==='ь'){soften();continue}
      if(!plainVowel){
        const next=w[i+1];
        if(c==='н')out.push({s:/[гкх]/.test(next??'')||i===w.length-1?'ŋ':'n'});
        else if(c==='г'){if(was==='н'&&i===w.length-1)continue;out.push({s:low&&/[аоуяёы]/.test(next??'')?'ɢ':'ɡ'})}
        else if(c==='б')out.push({s:i?'b':'p'});
        else if(c==='л')out.push({s:/[тпкцчсшх]/.test(next??'')?'ɬ':'ɮ'});
        else if(c==='щ')out.push({s:'ʃ'},{s:'t͡ʃʰ'});
        else out.push({s:HALH[c]});
        continue;
      }
      // *я ё ю е* are [j] and a vowel, or soften the consonant before them.
      if('яёюе'.includes(c)){if(!(c==='е'&&was&&!V.test(was)&&was!=='ь'&&was!=='ъ')&&!(was&&!V.test(was)&&!'ьъ'.includes(was)&&soften()))out.push({s:'j'});
        c=c==='е'&&/ө/.test(w)&&out.at(-1)?.s==='j'?'ө':SAME[c]}
      let next=w[i+1];
      // *иа ио иу* after a consonant are a soft consonant and a long vowel.
      if(c==='и'&&/[аоуэөү]/.test(next??'')){if(!soften())out.push({s:'j'});out.push({s:next==='ө'?'o':HALH[next],long:true});seen++;i+=w[i+2]===next?2:1;continue}
      if(c==='ы'){out.push({s:'i',long:true});seen++;if(next==='й')i++;continue}
      if(next===c||c==='э'&&next==='е'){out.push({s:c==='ө'?'o':HALH[c],long:true});seen++;i++;continue}
      if(next==='й'&&!V.test(w[i+2]??'')){i++;seen++;
        out.push(c==='а'?{s:'æ',long:true}:c==='э'||c==='и'?{s:HALH[c],long:true}:{s:c==='ө'?'u':HALH[c],glide:'i'});continue}
      if(!seen){out.push({s:HALH[c]});seen++;continue}
      // Later short vowels are weak. At the end of a word they are not said.
      if(c==='и'&&low)soften();
      if(i===w.length-1&&!V.test(was))continue;
      out.push({s:'ə'});seen++;
    }
    if(!seen)fail('A word needs a vowel');
    return [write(syllables(out,'mn'))];
  }
  function greenlandic(word){
    let w=word.toLowerCase().normalize('NFC').replace(/-/g,'');
    if(!w)fail('Type a word');
    const bad=/[^abdefghijklmnopqrstuv]/.exec(w);if(bad)fail('“'+bad[0]+'” is not a letter of Greenlandic spelling');
    if(/([aeiou])\1\1/.test(w))fail('A Greenlandic vowel has one letter or two');
    // b and d, in words from Danish, are [p] and [t], and so is g a [k] where a word starts with it.
    w=w.replace(/^g/,'k').replace(/b/g,'p').replace(/d/g,'t');
    const out=[];
    while(w){
      const v=/^(aa|ee|ii|oo|uu|[aeiou])/.exec(w);
      if(v){
        w=w.slice(v[0].length);const deep=/^[qr]/.test(w),s={a:['a','ɑ'],e:['i','ə'],i:['i','ə'],o:['u','o'],u:['u','o']}[v[0][0]][+deep];
        if(w==='i'&&s==='a'){out.push({s,long:v[0].length>1,glide:'i'});w='';continue} // The one pair that glides, at the end of a word.
        out.push({s,long:v[0].length>1});continue;
      }
      // r before a consonant gives way to it. It has done its work on the vowel.
      let k=/^r(?=[^aeiour])/.test(w)&&out.length?1:0;const own=k;w=w.slice(k);
      const m=/^(nng|ng|ts|(.)\2|.)/.exec(w)[0];w=w.slice(m.length);
      const one={nng:'ŋ',ng:'ŋ',ts:'t͡s',g:'ɣ',r:'ʁ'}[m]??{g:'ɣ',r:'ʁ'}[m[0]]??m[0],twin=own||m==='nng'||m==='ts'&&out.length>0||m[1]===m[0];
      const s=one==='t'&&/^[ie]/.test(w)?'t͡s':one; // t is [t͡s] before i.
      if(!twin){out.push({s});continue}
      const z=LONGER[s]??s;out.push({s:z==='t͡s'?'t':z,half:true},{s:z});
    }
    // A long consonant is shared by two syllables.
    const list=[];let wait=[];
    for(const t of out){if(!isVowel(t.s)){wait.push(t);continue}
      if(list.length){const cut=Math.max(0,wait.length-1);list.at(-1).coda.push(...wait.slice(0,cut).map(x=>x.s));wait=wait.slice(cut)}
      else if(wait.some(x=>x.half))fail('A word cannot start with a long consonant');
      list.push({onset:wait.map(x=>x.s),nucleus:t.glide?[t.s,t.glide]:[t.s],coda:[],stress:0,...(t.long&&{long:true})});wait=[];
    }
    if(!list.length)fail('A word needs a vowel');
    if(wait.some(x=>x.half))fail('A word cannot end in a long consonant');
    list.at(-1).coda.push(...wait.map(x=>x.s));
    if(list[0].onset.length>3||list.some(y=>y.coda.length>3))fail('Too many consonants in a row');
    return [write(list)];
  }
  // --- Tashlhiyt Berber --------------------------------------------------------------------------------------------
  // Any consonant can be the center of a syllable. A syllable begins with at most one consonant and ends in at most one, only the first can begin
  // without one (Ridouane 2014), and the most open sounds make the centers (Dell & Elmedlaoui 1985, as told by Ridouane 2008). How we weigh one
  // division against another is ours, set to give Ridouane's own divisions. See docs/text.md.
  const openness=s=>/^[aiu]/.test(s)?7:/^[lrɾ]/.test(s)?6:/^[mn]/.test(s)?5:/^[zʒʁʕɦ]/.test(s)?4:/^[fsʃχħ]/.test(s)?3:/^[bdɡ]/.test(s)?2:1;
  // `slots` holds single sounds. A long consonant is two of the same.
  // `loose` lets the halves of a long consonant share a syllable, only when nothing else fits.
  function center(slots,loose=false){
    const n=slots.length,vowel=i=>/^[aiu]/.test(slots[i]),glide=i=>/^[jw]/.test(slots[i]),twin=i=>i>=0&&i+1<n&&slots[i]===slots[i+1],memo=new Map;
    // The most open center counts first. If two divisions tie on it, one that begins with a bare stop loses. Then the other centers are compared, from the most open down. Then one more center is better if it is at least a fricative. Then fewer endings, then more open centers early.
    const better=(a,b)=>{
      if(!b)return true;const x=[...a.tops].sort((p,q)=>q-p),y=[...b.tops].sort((p,q)=>q-p),k=Math.min(x.length,y.length);
      for(let i=0;i<k;i++){if(x[i]!==y[i])return x[i]>y[i];if(!i&&a.bare!==b.bare)return b.bare}
      if(x.length!==y.length)return x.length>y.length===(x.length>y.length?x:y)[k]>2;
      if(a.ends!==b.ends)return a.ends<b.ends;
      for(let i=0;i<k;i++)if(a.tops[i]!==b.tops[i])return a.tops[i]>b.tops[i];
      return false;
    };
    const from=at=>{
      if(at===n)return {bare:false,tops:[],ends:0,list:[]};if(memo.has(at))return memo.get(at);let best=null;
      // Beginnings: none or a long consonant at the start of the word, one consonant elsewhere.
      for(const o of at?[1]:[0,1,...(twin(0)?[2]:[])]){
        const c=at+o;if(c>=n||glide(c)||[...slots.slice(at,c)].some((_,i)=>vowel(at+i)))continue;
        if(!loose&&o===1&&slots[at]===slots[c])continue; // Both halves of a long consonant cannot begin and fill one syllable.
                for(const e of [0,1,...(c+3===n&&twin(c+1)?[2]:[])]){
          const end=c+1+e;if(end>n||[...slots.slice(c+1,end)].some((_,i)=>vowel(c+1+i)))continue;
          if(!loose&&e&&twin(c)&&!vowel(c))continue; // Nor can they fill and end one.
          const rest=from(end);if(!rest)continue;
          const own={bare:!o&&!vowel(c)&&openness(slots[c])<3,tops:[openness(slots[c]),...rest.tops],ends:rest.ends+(+!!e),list:[[slots.slice(at,c),slots[c],slots.slice(c+1,end)],...rest.list]};
          if(better(own,best))best=own;
        }
      }
      memo.set(at,best);return best;
    };
    const found=from(0);if(!found&&!loose)return center(slots,true);if(!found)fail('This word has no division into Tashlhiyt syllables that we know');
    const long=a=>a.length===2&&a[0]===a[1]?[a[0]+LONG]:a;
    return trill(found.list.map(([o,c,e])=>({onset:long(o),nucleus:[/^[aiu]/.test(c)?c:c+SYLLABIC],coda:long(e),stress:0})));
  }
  // A short r is most often a tap and a long one a trill (Ridouane 2014). One at the center of a syllable is a short trill (ours).
  function trill(list){
    const all=list.flatMap(y=>[...y.onset,...y.nucleus,...y.coda]),out=all.map((s,i)=>/^[rɾ]/.test(s)?(s.includes(LONG)||s.includes(SYLLABIC)||[all[i-1],all[i+1]].some(t=>t&&/^[rɾ]/.test(t))?'r':'ɾ')+s.slice(1):s);let i=0;
    return list.map(y=>({...y,onset:y.onset.map(()=>out[i++]),nucleus:y.nucleus.map(()=>out[i++]),coda:y.coda.map(()=>out[i++])}));
  }
  const BERBER=new Set('b t tˤ d dˤ k ɡ kʷ ɡʷ q qʷ f s sˤ z zˤ ʃ ʒ ʒˤ χ ʁ χʷ ʁʷ ħ ʕ ɦ m n r ɾ rˤ ɾˤ l lˤ j w p a i u'.split(' '));
  // Read IPA. Dots and the mark ̩ under a center set the syllables. Without them the rule above does.
  function readBerber(text){
    let s=text.replace(/(\u0329)([ʷˤ])/g,'$2$1').replace(/\u0361/g,'').replace(/χ|x/g,'χ').replace(/ɣ/g,'ʁ');const marked=/[.\u0329]/.test(s),pieces=[[]];
    while(s){
      if(s[0]==='.'){pieces.push([]);s=s.slice(1);continue}
      if('ˈˌ'.includes(s[0]))fail('Tashlhiyt words have no stress');
      const c=consonants.find(c=>s.startsWith(c))??s[0];if(!BERBER.has(c))fail('“'+c+'” is not a Tashlhiyt sound here');
      s=s.slice(c.length);const m=/^[\u0329ː]*/.exec(s)[0];s=s.slice(m.length);
      if(/^[aiu]/.test(c)&&m)fail('Tashlhiyt vowels are all short');
      if(m.length>1)fail('The center of a syllable cannot be a long consonant. Write the sound twice, as in tk̩.kst');
      pieces.at(-1).push(c+m);
    }
    if(!marked)return center(pieces[0].flatMap(c=>c.endsWith(LONG)?[c.slice(0,-1),c.slice(0,-1)]:[c]).map(c=>c.replace('ɾ','r')));
    return trill(pieces.map((p,k)=>{
      const tops=p.filter(isVowel);if(tops.length!==1)fail(tops.length?'Put a dot between syllables':'Mark the center of each syllable that has no vowel, as in tf̩.tk̩t, or leave out all dots and marks');
      const at=p.findIndex(isVowel),y={onset:p.slice(0,at),nucleus:[p[at]],coda:p.slice(at+1),stress:0};
      if(y.onset.length>1||y.coda.length>1)fail('A Tashlhiyt syllable begins and ends with at most one consonant');
      if(k&&!y.onset.length)fail('Only the first syllable can begin without a consonant');
      return y;
    }));
  }
  const AMAZIGH={ḍ:'dˤ',ṭ:'tˤ',ṣ:'sˤ',ẓ:'zˤ',ṛ:'rˤ',ḷ:'lˤ',ḥ:'ħ',ɛ:'ʕ','ε':'ʕ','ʕ':'ʕ',ɣ:'ʁ','γ':'ʁ',x:'χ',c:'ʃ',š:'ʃ',j:'ʒ',ž:'ʒ',g:'ɡ',h:'ɦ',y:'j',...Object.fromEntries([...'abdfiklmnpqrstuwz'].map(c=>[c,c]))},
    TIFINAGH={'ⴰ':'a','ⴱ':'b','ⴳ':'g','ⴷ':'d','ⴹ':'ḍ','ⴻ':'e','ⴼ':'f','ⴽ':'k','ⵀ':'h','ⵃ':'ḥ','ⵄ':'ɛ','ⵅ':'x','ⵇ':'q','ⵉ':'i','ⵊ':'j','ⵍ':'l','ⵎ':'m','ⵏ':'n','ⵓ':'u','ⵔ':'r','ⵕ':'ṛ','ⵖ':'ɣ','ⵙ':'s','ⵚ':'ṣ','ⵛ':'c','ⵜ':'t','ⵟ':'ṭ','ⵡ':'w','ⵢ':'y','ⵣ':'z','ⵥ':'ẓ','ⵯ':'ʷ'};
  // Latin letters as in most work on Berber, or Tifinagh. A letter written twice is a long consonant. The letter e stands for no sound of its own.
  function tashlhiyt(word){
    const w=[...word.toLowerCase().normalize('NFC')].map(c=>TIFINAGH[c]??c).join('').replace(/[-=]/g,'').replace(/gh/g,'ɣ').replace(/kh/g,'x').replace(/e/g,'').replace(/ʷʷ/g,'ʷ').replace(/([kgqxɣ])\1ʷ/g,'$1ʷ$1ʷ').replace(/([kgqxɣ])ʷ\1(?!ʷ)/g,'$1ʷ$1ʷ');
    if(!w)fail('Type a word');
    const list=[];
    for(const c of w){
      if(c==='ʷ'){if(!/^[kɡqχʁ]$/.test(list.at(-1)??''))fail('Only k g q x ɣ can be rounded');list.push(list.pop()+c);continue}
      if(!AMAZIGH[c])fail('“'+c+'” is not a Tashlhiyt letter');list.push(AMAZIGH[c]);
    }
    // Two vowels never meet: i and u next to another vowel become [j] and [w].
    for(let i=1;i<list.length;i++)if(/^[aiu]$/.test(list[i])&&/^[aiu]$/.test(list[i-1])){const k=list[i]==='a'?i-1:i;if(list[k]==='a')fail('Two vowels cannot meet in a Tashlhiyt word');list[k]={i:'j',u:'w'}[list[k]]}
    const out=center(list),flat=out.flatMap((y,k)=>['onset','nucleus','coda'].flatMap(part=>y[part].map((s,i)=>({y,part,i,s})))),mute={b:'p',d:'t','ɡ':'k',z:'s','ʒ':'ʃ','ʁ':'χ',dˤ:'tˤ',zˤ:'sˤ','ɡʷ':'kʷ','ʁʷ':'χʷ'};
    // A voiced stop or fricative loses its voice right before a voiceless one (Ridouane 2014). Not at the center of a syllable (ours), nor if long.
    flat.forEach((x,k)=>{const next=flat[k+1]?.s;if(x.part!=='nucleus'&&mute[x.s]&&next&&/^(tˤ?|kʷ?|qʷ?|f|sˤ?|ʃ|χʷ?|ħ)[\u0329ː]?$/.test(next)&&flat[k-1]?.s.replace(SYLLABIC,'')!==x.s)x.y[x.part][x.i]=mute[x.s]});
    return [write(out)];
  }
  // --- Hindi -------------------------------------------------------------------------------------------------------
  // Devanagari. Sounds after Ohala (1994). Which short a is silent: Ohala's rule from right to left, and patterns of our own. See docs/text.md.
  const HINDI=Object.fromEntries('क k ख kʰ ग ɡ घ ɡʱ ङ ŋ च t͡ʃ छ t͡ʃʰ ज d͡ʒ झ d͡ʒʱ ञ n ट ʈ ठ ʈʰ ड ɖ ढ ɖʱ ण ɳ त t̪ थ t̪ʰ द d̪ ध d̪ʱ न n प p फ pʰ ब b भ bʱ म m य j र ɾ ल l ळ l व ʋ श ʃ ष ʃ स s ह ɦ'.split(' ').reduce((l,x,i,all)=>i%2?l:[...l,[x,all[i+1]]],[])),
    DOTTED={'ज':'z','झ':'z','फ':'f','ड':'ɽ','ढ':'ɽʱ'}, LETTERED={'अ':'ə','आ':'aː','इ':'ɪ','ई':'iː','उ':'ʊ','ऊ':'uː','ए':'eː','ऐ':'ɛː','ओ':'oː','औ':'ɔː','ऑ':'ɔː','ऍ':'ɛː','ऋ':'ɾɪ'},
    SIGNED={'ा':'aː','ि':'ɪ','ी':'iː','ु':'ʊ','ू':'uː','े':'eː','ै':'ɛː','ो':'oː','ौ':'ɔː','ॉ':'ɔː','ॅ':'ɛː','ृ':'ɾɪ'};
  function hindiSounds(word){
    let s=word.normalize('NFD').replace(/[\u200c\u200d-]/g,'');const t=[];
    const vowel=v=>{if(v==='ɾɪ')t.push({s:'ɾ'});t.push({s:v.replace('ɾ',''),v:1})},odd=()=>fail('Use Devanagari letters only');
    while(s){
      const c=s[0];s=s.slice(1);
      if(LETTERED[c])vowel(LETTERED[c]);
      else if(HINDI[c]){
        let own=HINDI[c];if(s[0]==='\u093c'){own=DOTTED[c]??own;s=s.slice(1)}
        if(c==='ज'&&s.startsWith('्ञ')){t.push({s:'ɡ'});own='j';s=s.slice(2)}
        t.push({s:own});
        if(s[0]==='्')s=s.slice(1);else if(SIGNED[s[0]]){vowel(SIGNED[s[0]]);s=s.slice(1)}else t.push({s:'ə',v:1,weak:1});
      }else if('ँंः'.includes(c)&&t.at(-1)?.v){t.at(-1).weak=0;if(c==='ः')t.push({s:'ɦ',kept:1});else t.at(-1)[c==='ँ'?'moon':'dot']=1}
      else odd();
    }
    return t;
  }
  function hindiIpa(word){
    const t=hindiSounds(word),V=i=>!!t[i]?.v,like=s=>/^[kɡ]/.test(s)?'ŋ':/^[ʈɖ]/.test(s)?'ɳ':/^[pbm]/.test(s)?'m':/^[tdnl]/.test(s)?'n':null;
    if(!t.some(x=>x.v))fail('A word needs a vowel');
    // A dot is a nasal consonant like the next one, or else makes the vowel nasal. The moon sign is the other way about.
    for(let i=0;i<t.length;i++){
      const x=t[i];if(!x.dot&&!x.moon)continue;
      const next=t[i+1]?.s??'',m=/^[kɡpbtdʈɖmn]/.test(next)&&like(next),wavy=()=>{x.s=x.s.replace(/^./,'$&'+NASAL)},add=(...l)=>t.splice(i+1,0,...l.map(s=>({s})));
      if(x.moon)m&&/^[bdɡɖ]/.test(next)?add(m):wavy();
      else if(/^[ieoɛɔ]/.test(x.s)&&/^[ptkʈ]/.test(next))wavy();
      else if(m)add(m);else if(/^[əaɪʊ]/.test(x.s)&&/^[szʃ]/.test(next))add('n');else if(next==='ʋ')add('m');
      else if(next==='ɦ'){t.splice(i+1,1);add('ŋ','ɡʱ')}else wavy();
    }
    // The last short a is silent, except after a group that ends in a glide, r, l or a nasal, and after iy.
    if(t.at(-1).weak&&t.filter(x=>x.v).length>1){
      const a=t.at(-2).s,b=t.at(-3);
      if(!(a==='j'&&b?.v&&/^[ɪi]/.test(b.s)||b&&!b.v&&/^[jʋɾlmn]$/.test(a)&&!(/^[ɾl]$/.test(b.s)&&/^[mnʋ]$/.test(a))&&b.s!==a))t.pop();
    }
    // Doubled roots, as in *khatkhatana*, lose the one in the middle, and -karan keeps both of its own.
    for(let i=0;i+7<t.length;i++)if(!V(i)&&t[i].s===t[i+4].s&&t[i+1].weak&&t[i+3].weak&&t[i+5].weak&&!V(i+2)&&t[i+2].s===t[i+6].s&&V(i+7)&&!t[i+7].weak){t[i+5].weak=0;t.splice(i+3,1)}
    for(let i=1;i+4<t.length;i++)if(t[i-1].s==='iː'&&t[i].s==='k'&&t[i+1].weak&&t[i+2].s==='ɾ'&&t[i+3].weak&&t[i+4].s==='ɳ')t[i+1].weak=t[i+3].weak=0;
    // Inside a word, from the end: silent between one consonant and another with a vowel on both sides. A nasal and its stop count as one before l, r, n and t.
    const last=t.length-1,learned=V(last)&&/^[ɪʊ]$/.test(t[last].s);
    for(let i=t.length-3;i>1;i--)if(t[i].weak&&!V(i-1)&&!V(i+1)&&V(i+2)&&!(learned&&i===last-2)&&
      (V(i-2)?!(t[i-1].s==='j'&&/^[ɪi]/.test(t[i-2].s)):/^[mnɳŋ]$/.test(t[i-2].s)&&V(i-3)&&/^[ptkbdɡʈɖ]/.test(t[i-1].s)&&/^[lɾɽnt]/.test(t[i+1].s)))t.splice(i,1);
    if(learned&&t.filter(x=>x.v).length>1)t.at(-1).s=t.at(-1).s==='ɪ'?'iː':'uː'; // Short i and u are long at the end of a word.
    return hindiWrite(t);
  }
  // Short a is [ɛ] beside [ɦ], as in *pahla*.
  function hindiWrite(t){
    const V=i=>!!t[i]?.v;
    t.forEach((x,i)=>{if(x.s==='ə'&&t[i+1]?.s==='ɦ'&&!t[i+1].kept&&(!V(i+2)||t[i+2].s==='ə')){x.s='ɛ';if(V(i+2)&&t[i+3])t[i+2].s='ɛ'}});
    return write(syllables(t.map(x=>x.v?{s:x.s.replace(LONG,''),...(x.s.endsWith(LONG)&&{long:true})}:{s:x.s}),'hi'));
  }
  // The list holds only words that the rules get wrong: lines of a word and its readings.
  let hindiList=null,hindiFrom=null;
  function hindi(word,dictionary){
    const w=word.normalize('NFD').replace(/[\u200c\u200d]/g,'');if(!w)fail('Type a word');
    if(/\s/.test(w))fail('One word at a time');
    const rule=hindiIpa(w);
    if(dictionary&&hindiFrom!==dictionary){hindiFrom=dictionary;hindiList=new Map(dictionary.text.trim().split('\n').map(l=>{const [k,...v]=l.split(' ');return [k.normalize('NFD'),v]}))}
    return dictionary?hindiList.get(w)??[rule]:[rule];
  }
  const YORUBA={gb:'ɡ͡b',p:'k͡p',j:'d͡ʒ',y:'j','s\u0323':'ʃ',r:'ɾ',g:'ɡ',...Object.fromEntries([...'bdfhklmnstw'].map(c=>[c,c]))};
  function yoruba(word){
    let s=word.toLowerCase().normalize('NFD').replace(/\u0329/g,'\u0323').replace(/-/g,'');const out=[];
    if(!s)fail('Type a word');
    const open={'e\u0323':'ɛ','o\u0323':'ɔ'};
    while(s){
      const v=/^([aeiou]\u0323?)([\u0300\u0301\u0304]?)/.exec(s);
      if(v){
        s=s.slice(v[0].length);let q=open[v[1]]??v[1];
        if(/\u0323/.test(q)||/^\p{M}/u.test(s))fail('“'+(v[0]+(/^\p{M}+/u.exec(s)?.[0]??'')).normalize('NFC')+'” is not a Yoruba letter');
        // An n that closes the syllable makes the vowel nasal. So does an m or n before the vowel, except before e and o.
        const n=/^n(?![aeiou\u0300\u0301\u0304])/.test(s);
        if(n){if(/[eo]/.test(q))fail('Before a silent n, write ẹ or ọ');s=s.slice(1)}
        out.push({s:q+(n||/^[mn]$/.test(out.at(-1)?.s??'')&&!/[eo]/.test(q)?NASAL:''),tone:{'\u0301':'H','\u0300':'L'}[v[2]]??'M'});continue;
      }
      if(/^[mn][\u0300\u0301\u0304]/.test(s)||/^[mn](?![aeiou])/.test(s))fail('No gestures yet for an n or m that is its own syllable');
      const k=['gb','s\u0323',s[0]].find(k=>YORUBA[k]&&s.startsWith(k));
      if(!k||/^\p{M}/u.test(s.slice(k.length)))fail('“'+s.match(/^.\p{M}*/u)[0].normalize('NFC')+'” is not a Yoruba letter');
      if(!/^[aeiou]/.test(s.slice(k.length)))fail('Every Yoruba syllable ends in a vowel, or in an n that makes it nasal');
      out.push({s:YORUBA[k]});s=s.slice(k.length);
    }
    return [write(syllables(out,'yo'))];
  }
  function finnish(word){
    const w=word.toLowerCase().normalize('NFC');
    if(!/^[a-zåäöšž]+(-[a-zåäöšž]+)*$/.test(w))fail('Use Finnish letters only');
    const V={a:'ɑ',e:'e',i:'i',o:'o',u:'u',y:'y','ä':'æ','ö':'ø','å':'o'},C={v:'ʋ',w:'ʋ',c:'k',q:'k','š':'ʃ','ž':'ʒ',g:'ɡ'};
    // A hyphen joins two words, and each keeps its own stress.
    const parts=w.split('-').map(part=>{
      const ch=[...part.replace(/x/g,'ks').replace(/z/g,'ts')],tokens=[];let n=0;
      for(let i=0;i<ch.length;i++){
        const c=ch[i],next=ch[i+1];
        if(V[c]){
          const t={s:V[c]};tokens.push(t);
          if(next===c||c==='å'){t.long=true;if(next===c)i++}
          // Vowels that glide into i do so anywhere, the other pairs only in the first syllable.
          else if(next&&(/^[aeouyäö]i$/.test(c+next)||!n&&/^([aeio]u|[eiäö]y|ie|uo|yö)$/.test(c+next))){t.glide=V[next];i++}
          n++;continue;
        }
        // Before a consonant h takes the place of the vowel before it.
        if(c==='h'&&next&&!V[next]&&V[ch[i-1]]){tokens.push({s:/[iy]/.test(ch[i-1])?'ç':/[aou]/.test(ch[i-1])?'x':'h'});continue}
        if(c==='n'&&next==='k'){tokens.push({s:'ŋ'});continue}
        if(c==='n'&&next==='g'){tokens.push({s:'ŋ'},{s:'ŋ'});i++;continue}
        if(c==='n'&&/[pbm]/.test(next??'')){tokens.push({s:'m'});continue}
        tokens.push({s:C[c]??c});
      }
      const list=divide(tokens,'fi'),light=y=>!y.long&&!y.nucleus[1]&&!y.coda.length;
      // The first syllable has the stress. A weaker one falls on every second syllable after it, but not on the last, and moves
      // one further if the syllable is light and the next one is not (Suomi and others 2008).
      list[0].stress=1;
      for(let k=2;k<list.length-1;k+=2){if(light(list[k])&&!light(list[k+1])&&k+1<list.length-1)k++;if(k<list.length-1)list[k].stress=2}
      return list;
    });
    parts.slice(1).forEach(p=>{p[0].stress=2});
    return [write(parts.flat())];
  }
  // --- Estonian ------------------------------------------------------------------------------------------------
  // A stressed syllable is short, long or overlong. Spelling shows which only around p t k, so other words get two readings. A grave
  // accent before the word, as in Estonian dictionaries, asks for the overlong one.
  function estonian(word){
    const w=word.toLowerCase().normalize('NFC').replace(/[ˋ´]/g,'`'),marked=w[0]==='`',text=w.replace('`','');
    if(!/^[a-zõäöüšž]+(-[a-zõäöüšž]+)*$/.test(text))fail('Use Estonian letters only, with ` in front for an overlong syllable');
    const V={a:'ɑ',e:'e',i:'i',o:'o',u:'u',y:'y','ü':'y','õ':'ɤ','ä':'æ','ö':'ø'},C={b:'p',d:'t',g:'k',c:'k',q:'k',w:'v',z:'s','ž':'ʃ','š':'ʃ','Č':'t͡ʃ'},hard=/^[ptkcq]$/;
    let choice=false;
    const parts=text.split('-').map((part,p)=>{
      const ch=[...part.replace(/x/g,'ks').replace(/tš|dž/g,'Č')],vowel=c=>!!V[c],tokens=[];
      // The vowels first, because what follows a stressed one counts.
      for(let i=0;i<ch.length;i++){
        const c=ch[i],next=ch[i+1];
        if(!vowel(c)){tokens.push({c});continue}
        const t={c,s:V[c]};tokens.push(t);
        if(next===c){t.long=true;i++}
        else if(next&&/^(a[eiou]|e[aiou]|iu|o[aeiu]|ui|õ[aeiou]|ä[eiou]|ö[aei]|[üy]i)$/.test(c+next)&&ch[i+2]!==next&&(!tokens.some(x=>x!==t&&x.s)||/[iu]/.test(next)&&!/^(eu|iu)$/.test(c+next))){t.glide=V[next];i++}
      }
      const vs=tokens.filter(t=>t.s),n=vs.length;if(!n)fail('A word needs a vowel');
      // A long vowel after the first syllable marks a loan, stressed there, as in *Ameerika*, or the second half of a compound, as in
      // *välismaa* and *jõusaal*. A compound begins with a heavy vowel, has õ ä ö ü
      // before its second half, or ends in a long vowel other than ee (ours).
      const far=vs.findIndex((t,i)=>i&&t.long),joined=far>0&&(vs[0].long||vs[0].glide||vs.slice(0,far).some(t=>/[õäöü]/.test(t.c))||tokens.at(-1)===vs[far]&&vs[far].c!=='e'),main=part==='aitäh'?1:far>0&&!joined?far:0;
      vs[main].stress=1;
      if(joined)vs[far].stress=2;
      if(main>1)vs[0].stress=2;
      // A weaker stress falls on every second syllable after that, but not on the last (Lippus and others 2014).
      for(let k=main+2;k<n-1;k+=2)if(!vs[k-1].stress&&!vs[k+1].stress)vs[k].stress??=2;
      // Consonants. After a stressed vowel p t k are long between vowels, and pp tt kk overlong. b d g are short, and have no voice.
      const out=[];let last=null;
      for(let i=0;i<tokens.length;i++){
        const t=tokens[i],{c}=t,next=tokens[i+1];
        if(!t.s&&last)last.tail??=c;
        if(t.s){out.push(t);last=t;continue}
        const s=c==='n'&&/^[kgcq]$/.test(next?.c??'')?'ŋ':C[c]??c;out.push({s});
        if(next?.c===c){i++;if(tokens[i+1]?.s){out.push({s});if(hard.test(c)&&last?.stress&&!last.long&&!last.glide)last.over=2}continue}
        if(hard.test(c)&&last?.stress&&tokens[i-1]===last&&next?.s)out.push({s});
      }
      const list=divide(out,'et');
      list.forEach((y,k)=>{y.stress=vs[k].stress??0;if(vs[k].over)y.over=vs[k].over});
      list.forEach((y,k)=>{
        if(!y.stress)return;
        const heavy=y.long||y.nucleus[1]||y.coda.length,own=k===n-1||list[k+1].stress,full=y.long||y.nucleus[1],stop=hard.test(vs[k].tail??'')&&y.coda.length,kind=stop||!full?2:1;
        // A stressed syllable that no weak one follows is always overlong.
        if(own&&!y.over&&heavy)y.over=kind;
        else if(!p&&k===main&&heavy&&!y.over&&!(stop&&!full&&y.coda.length===1&&list[k+1].onset[0]===y.coda[0])){choice=true;y.maybe=kind}
      });
      return list;
    });
    parts.slice(1).forEach(l=>l.forEach(y=>{if(y.stress===1)y.stress=2}));
    const list=parts.flat(),long=write(list);if(!choice)return [long];
    const over=write(list.map(y=>y.maybe?{...y,over:y.maybe}:y));
    return marked?[over]:[{ipa:long,label:'Long'},{ipa:over,label:'Overlong'}];
  }
  // --- Arabic --------------------------------------------------------------------------------------------------
  // Standard Arabic. Everyday spelling leaves out short vowels, so words without them come from the dictionary.
  const abjad={'ب':'b','ت':'t','ث':'θ','ج':'d͡ʒ','ح':'ħ','خ':'x','د':'d','ذ':'ð','ر':'r','ز':'z','س':'s','ش':'ʃ','ص':'sˤ','ض':'dˤ','ط':'tˤ','ظ':'ðˤ','ع':'ʕ','غ':'ɣ','ف':'f','ق':'q','ك':'k','ل':'l','م':'m','ن':'n','ه':'h','و':'w','ي':'j','ء':'ʔ','أ':'ʔ','إ':'ʔ','ؤ':'ʔ','ئ':'ʔ'};
  const FATHA='\u064e',DAMMA='\u064f',KASRA='\u0650',SHADDA='\u0651',SUKUN='\u0652',tanwin={'\u064b':'a','\u064c':'u','\u064d':'i'},short={[FATHA]:'a',[DAMMA]:'u',[KASRA]:'i'},MARKS=/[\u064b-\u0652\u0670]/g;
  const sunny=/^([tdsðzrnlθʃ]|[tdsð]ˤ)$/;
  // Stress on a last syllable with a long vowel and a consonant, or two consonants. Otherwise on the one before it if that is
  // heavy, or else on the third from the end. In Cairo some words differ.
  function arabicWrite(tokens){
    const list=divide(tokens,'ar'),n=list.length,weight=y=>(y.long?1:0)+y.coda.length;
    list[n===1||weight(list[n-1])>1?n-1:n===2||weight(list[n-2])?n-2:n-3].stress=1;
    if(list[0].onset.length>1)fail('No Arabic syllable starts with two consonants');
    // Breath after t and k before a vowel.
    list.forEach(y=>{if(/^[tk]$/.test(y.onset[0]??''))y.onset[0]+='ʰ'});
    return write(list);
  }
  // Reads spelling with its vowel marks. Returns null if a vowel is missing somewhere.
  function pointed(w){
    const s=w.normalize('NFC').replace(/\u0640/g,'').replace(/\u0622/g,'أ\u064eا').replace(new RegExp('(['+Object.keys(tanwin).join('')+FATHA+DAMMA+KASRA+'])'+SHADDA,'g'),SHADDA+'$1');
    const out=[];let i=0;const mark=()=>/[\u064b-\u0652\u0670]/.test(s[i]??'')?s[i++]:'';
    const article=/^ا\u064e?ل\u0652?(?=.)/.exec(s);
    if(article&&!short[s[article[0].length]]){
      i=article[0].length;const next=abjad[s[i]];out.push({s:'ʔ'},{s:'a'});
      if(sunny.test(next??'')){if(s[i+1]!==SHADDA)out.push({s:next})}else out.push({s:'l'});
    }else if(s[0]==='ا'){i=1;const v=short[mark()];if(!v)return null;out.push({s:'ʔ'},{s:v})}
    while(i<s.length){
      const c=s[i++],before=out.at(-1);
      if(c==='ا'||c==='ى'){
        if(before?.s==='a'){if(!before.nun)before.long=true}else if(before&&!isVowel(before.s))out.push({s:'a',long:true});else return null;
        if(tanwin[s[i]]){delete before.long;i++;out.push({s:'n'})}
        continue;
      }
      if(c==='ة'){if(before?.s!=='a')out.push({s:'a'});const m=mark();if(short[m])out.push({s:'t'},{s:short[m]});else if(tanwin[m])out.push({s:'t'},{s:tanwin[m]},{s:'n'});continue}
      const sound=abjad[c];if(!sound)fail('“'+c+'” is not an Arabic letter');
      let m=mark(),twice=false;if(m===SHADDA){twice=true;m=mark()}
      // و and ي are long vowels after their own short vowel, unless they carry one themselves.
      if((c==='و'&&before?.s==='u'||c==='ي'&&before?.s==='i')&&!twice&&!short[m]&&!tanwin[m]&&s[i]!=='ا'){before.long=true;continue}
      out.push({s:sound});if(twice)out.push({s:sound});
      if(short[m])out.push({s:short[m]});
      else if(tanwin[m]){out.push({s:tanwin[m]},{s:'n'});if(s[i]==='ا'||s[i]==='ى')i++}
      else if(m==='\u0670')out.push({s:'a',long:true});
      else if(m!==SUKUN&&i<s.length&&s[i]!=='ا'&&s[i]!=='ى'&&s[i]!=='ة')return null;
      if(short[m]==='a'&&s[i]==='\u0670'){out.at(-1).long=true;i++}
    }
    return out;
  }
  // Latin letters, as in *madīna*, *ṣabāḥ* or *ʿarabī*. A doubled vowel is long. 3 and 7 can stand for ʿ and ḥ.
  const latin={th:'θ',dh:'ð',kh:'x',gh:'ɣ',sh:'ʃ','ṭ':'tˤ','ḍ':'dˤ','ṣ':'sˤ','ẓ':'ðˤ','ḥ':'ħ','7':'ħ','ʿ':'ʕ','ʕ':'ʕ','‘':'ʕ','`':'ʕ','3':'ʕ','ʾ':'ʔ','’':'ʔ',"'":'ʔ','ʔ':'ʔ','2':'ʔ',j:'d͡ʒ',y:'j',b:'b',t:'t',d:'d',r:'r',z:'z',s:'s',f:'f',q:'q',k:'k',l:'l',m:'m',n:'n',h:'h',w:'w','š':'ʃ','ġ':'ɣ','ḫ':'x','ḏ':'ð','ṯ':'θ','ǧ':'d͡ʒ'};
  function roman(word){
    let s=word.toLowerCase().normalize('NFC');const out=[],article=/^al-(.+)/.exec(s);
    const next=()=>{const v=/^(aa|ii|uu|[aiuāīūâîû])/.exec(s);
      if(v){s=s.slice(v[0].length);const b=v[0].normalize('NFD')[0];return {s:b,...((v[0].length>1||!'aiu'.includes(v[0]))&&{long:true})}}
      const k=[s.slice(0,2),s[0]].find(k=>Object.hasOwn(latin,k));if(!k)fail('“'+s[0]+'” is not used in Arabic in Latin letters');
      s=s.slice(k.length);return {s:latin[k]}};
    if(article)s=article[1];
    while(s){const t=next();if(isVowel(t.s)&&(!out.length||isVowel(out.at(-1).s))){if(out.length)fail('Put a consonant between two vowels');out.push({s:'ʔ'})}out.push(t)}
    if(article)out.unshift({s:'ʔ'},{s:'a'},{s:sunny.test(out[0].s)?out[0].s:'l'});
    return out;
  }
  // The consonants that a spelling shows, for checking the dictionary against it. Long vowels and glides are left out.
  const arabicBones=(w,code=s=>s)=>[...w.replace(MARKS,'')].map(c=>/[اىويآة]/.test(c)?'':abjad[c]?code(abjad[c]):'?').join('');
  function arabicWord(tokens){if(isVowel(tokens[0].s))tokens=[{s:'ʔ'},...tokens];return arabicWrite(tokens)}
  function arabic(word,dictionary){
    const w=word.normalize('NFC').replace(/\u0640/g,'');
    if(!/\p{Script=Arabic}/u.test(w))return [arabicWord(roman(w))];
    if(/[^\u0621-\u0652\u0670]/.test(w))fail('Use Arabic letters only, or only Latin ones');
    if(MARKS.test(w)){MARKS.lastIndex=0;const t=pointed(w);if(t)return [arabicWord(t)]}
    MARKS.lastIndex=0;
    const bare=w.replace(MARKS,'');
    if(!dictionary)fail('The Arabic dictionary did not load. Type the word with its vowel marks, or in Latin letters');
    const look=w=>{const at=dictionary.text.indexOf('\n'+w+' ');return at<0?null:dictionary.text.slice(at+w.length+2,dictionary.text.indexOf('\n',at+1)).split(' ').map(c=>[...c].map(x=>dictionary.sounds[x]).map(s=>({s})).reduce((a,t)=>{if(t.s==='ː')a.at(-1).long=true;else a.push({...t});return a},[]))};
    // Names of letters with and without hamza are often mixed at the start of a word.
    const all=w=>look(w)??(/^[اأإ]/.test(w)?['ا','أ','إ'].map(a=>look(a+w.slice(1))).find(Boolean):null);
    let found=all(bare);
    if(!found&&/^ال.{2}/.test(bare))found=all(bare.slice(2))?.map(t=>{const first=isVowel(t[0].s)?'ʔ':t[0].s;return [{s:'ʔ'},{s:'a'},{s:sunny.test(first)?first:'l'},...(isVowel(t[0].s)?[{s:'ʔ'}]:[]),...t]});
    return [...new Set((found??[]).map(arabicWord))];
  }
  // --- Brazilian Portuguese ------------------------------------------------------------------------------------
  // São Paulo: a tap at the end of a syllable, [h] for rr. Letters whose sound the spelling hides are listed by hand.
  const xks=/^(t[áa]xis?|fixar?|fix[oa]s?|sexo|sexual|sexy|an[ée]xo|anexar|nexo|reflexo|complexo|conex[ãa]o|conexões|t[óo]xic[oa]s?|oxig[êe]nio|flex[íi]vel|t[óo]rax|l[áa]tex|boxe|ox[íi]toc?n?a?|sax|sex)$/,xs=/^(pr[óo]xim[oa]s?|aproximar|m[áa]xim[oa]s?|trouxe|trouxeram|aux[íi]lio|auxiliar|sintaxe)$/,
    // Here u is heard after q or g. The spelling showed it with ü until 2009.
    heard=/^(cinquenta|frequen\S*|sequ[eê]n\S*|sequest\S*|tranquil\S*|consequ\S*|delinqu\S*|eloqu\S*|lingui[çs]\S*|pinguim|pinguins|aguent\S*|bilíngue|equestre)$/;
  // The rule of the longest ending that has one: `o` for open, `c` for closed. Each is an ending and its letter, as in `osa:o`.
  function endingRule(w,rules){for(let i=0;i<w.length;i++){const x=rules[w.slice(i)];if(x)return x}return rules['']??'c'}
  // With `probe` it only says which vowel is in doubt, for text/build-pt.cjs.
  function portuguese(word,dictionary,probe){
    let w=word.toLowerCase().normalize('NFC');
    if(!/^[a-zàáâãçéêíóôõúü]+$/.test(w))fail('Use Portuguese letters only');
    if(heard.test(w))w=w.replace(/([qg])u(?=[eiéêí])/,'$1ü');
    const soft=w;
    const V='aeiouáâãéêíóôõú',before=c=>new RegExp(c+'(?=[eiéêí])','g');
    if(!new RegExp('['+V+'y]').test(w))fail('A word needs a vowel');
    // Capitals stand for sounds that a single letter does not show: S ʃ, J ʒ, N ɲ, L ʎ, H [h], Z z, K ks.
    w=w.replace(/à/g,'a').replace(/^x/,'S').replace(/x/g,xks.test(w)?'K':xs.test(w)?'s!':'x');
    w=w.replace(new RegExp('^((?:in)?[eê])x(?=['+V+'])'),'$1Z').replace(/^([eê])xc(?=[eiéêí])/,'$1s!').replace(/ex(?=[pctq])/g,'es').replace(/x/g,'S')
      .replace(/ch/g,'S').replace(/nh/g,'N').replace(/lh/g,'L').replace(/ph/g,'f').replace(/th/g,'t').replace(/h/g,'').replace(/y/g,'i')
      .replace(/rr/g,'H').replace(/^r|(?<=[nls])r/g,'H').replace(/ss/g,'s!').replace(/s?ç/g,'s!').replace(before('sc'),'s!').replace(before('c'),'s!')
      .replace(before('qu'),'k').replace(/q(?=u)/g,'k').replace(/[cq]/g,'k').replace(before('gu'),'g').replace(/ü/g,'w');
    // g before e and i, but not the one that came from gu.
    {let i=0;const hard=[];for(const m of soft.matchAll(/g(u?)(?=[eiéêí])/g))hard.push(!!m[1]);w=w.replace(before('g'),()=>hard[i++]?'g':'J')}
    w=w.replace(/j/g,'J').replace(/(?<=[kg])u(?=[aoáâãóôõ])/g,'w').replace(new RegExp('(?<=['+V+'])s(?=['+V+'])','g'),'Z').replace(/s!/g,'s').replace(/z$/,'s').replace(/z/g,'Z')
      .replace(/([bdfgklmnpt])\1/g,'$1');
    // A short i breaks up stops that cannot begin a syllable, as in *advogado* and *pneu*.
    w=w.replace(/([ptkbdg])(?=[ptkbdgmnfvsZSJ])/g,(m,c,i)=>c==='k'&&w[i+1]==='s'?c:c+'I').replace(/([ptkbdg])$/,'$1I');
    const plain={'á':'a','â':'a','ã':'a','é':'ɛ','ê':'e','í':'i','ó':'ɔ','ô':'o','õ':'o','ú':'u',I:'i'},isV=c=>!!c&&(V+'I').includes(c);
    const chars=[...w],units=[]; // Vowels with what the letters say about them, and consonants between.
    const accent=chars.findIndex(c=>'áâéêíóôú'.includes(c)),wave=chars.findIndex(c=>'ãõ'.includes(c));
    for(let i=0;i<chars.length;i++){
      const c=chars[i],next=chars[i+1];
      if(!isV(c)){units.push({c});continue}
      const u={v:c,at:i,s:plain[c]??c};units.push(u);
      if('ãõ'.includes(c)){u.nasal=true;if(next&&/[eoiu]/.test(next)){u.glide=/[ei]/.test(next)?'i':'u';i++}continue}
      // i or u after another vowel glides, unless it carries the syllable: before nh, or before l m n r z that close it.
      if(next&&/[iu]/.test(next)&&next!==c&&!'íúI'.includes(c)){
        const a=chars[i+2],b=chars[i+3];
        if(!(a==='N'||a&&/[lmnr]/.test(a)&&!isV(b)||a==='s'&&!b&&/z$/.test(soft))){u.glide=next;i++;continue}
      }
      // m or n before a consonant or at the end makes the vowel nasal and is not a sound of its own.
      if((next==='m'||next==='n')&&!isV(chars[i+2])&&chars[i+2]!=='w'){
        u.nasal=true;const end=/^s?$/.test(chars.slice(i+2).join(''));
        if(end&&next==='m'||end&&/s$/.test(w)&&/[eé]/.test(c))if(/[eéê]/.test(c)){u.glide='i';u.s='e'}else if(c==='a')u.glide='u';
        i++;
      }else if(next==='l'&&!isV(chars[i+2])){u.glide='u';u.dark=true;i++}
    }
    if(/^muit[oa]s?$/.test(soft))units.find(u=>u.v).nasal=true; // Nasal although nothing shows it.
    // Where the stress falls: a written accent, else a tilde, else by the ending.
    const vs=units.filter(u=>u.v),given=accent>=0?accent:wave;
    let main=vs.findIndex(u=>u.at===given);
    if(main<0){const n=vs.length;main=n>1&&/([aeo]|am|em|en)s?$/.test(soft)&&!vs[n-1].glide||n>1&&/(am|em|ens)$/.test(soft)?n-2:n-1}
    // i or u before another vowel glides after the stress, as in *história*.
    vs.forEach((u,k)=>{const j=units.indexOf(u),n=units[j+1];if(k>main&&/[iu]/.test(u.v)&&n?.v&&!u.glide&&!u.nasal){units[j]={c:u.v==='i'?'j':'w'}}});
    const stressed=vs[main],finals=vs.at(-1),single={S:'ʃ',J:'ʒ',N:'ɲ',L:'ʎ',H:'h',Z:'z',r:'ɾ',g:'ɡ'};
    const build=open=>{
      const tokens=[];
      units.forEach((u,j)=>{
        const next=units[j+1];
        if(u.c==='K'){tokens.push({s:'k'},{s:'s'});return}
        if(u.c){
          const front=next?.v?/[iíI]/.test(next.v)||next===finals&&next!==stressed&&next.v==='e'&&!next.glide&&!next.nasal:next?.c==='j';
          const voiced=u.c==='s'&&next?.c&&/[bdgvZJmnNlLH]/.test(next.c)&&j&&units[j-1].v;
          tokens.push({s:front&&u.c==='t'?'t͡ʃ':front&&u.c==='d'?'d͡ʒ':voiced?'z':single[u.c]??u.c});return;
        }
        let s=u.s;const t={};
        const nose=u.nasal||u===stressed&&/[mnN]/.test(next?.c??'')&&!u.glide;
        if(u===stressed){t.stress=1;if(open&&/[eo]/.test(u.v)&&!nose)s=u.v==='e'?'ɛ':'ɔ'}
        else if(u===finals&&!u.nasal&&!u.glide&&/[eoa]/.test(u.v))s={e:'i',o:'u',a:'ɐ'}[u.v];
        if(nose)s=({a:'ɐ','ɛ':'e','ɔ':'o'}[s]??s)+NASAL;
        t.s=s;if(u.glide)t.glide=u.glide+(u.nasal?NASAL:'');
        tokens.push(t);
      });
      return write(syllables(tokens,'pt'));
    };
    // Without an accent mark the spelling does not show whether a stressed e or o is open. Endings often do, and a list has the
    // words that do not follow them. Some words are two, as in *o jogo* and *eu jogo*, and come back in both forms.
    const next=units[units.indexOf(stressed)+1],doubt=/[eo]/.test(stressed.v)&&!stressed.nasal&&!/[mnN]/.test(next?.c??'')&&(!stressed.glide||stressed.dark);
    if(probe)return doubt?{letter:stressed.v,after:units.slice(units.indexOf(stressed)+1).filter(u=>u.v).length}:null;
    if(!doubt)return [build(false)];
    if(dictionary){
      const both=dictionary.both.includes(' '+soft+' '),turned=dictionary.except.includes(' '+soft+' '),open=(endingRule(soft,dictionary.rules)==='o')!==turned;
      // The closed one is usually the noun or pronoun, and the open one a verb. In these it is the other way around (ours).
      const first=/^(bola|bolas|colher|sede|sedes|corte|cortes|forma|formas)$/.test(soft);
      return both?[build(first),build(!first)]:[build(open)];
    }
    const open=/(el|éis|ol|osa|osas|osos|ela|elas|ola|olas|ora|oras|ete|ote|ede|ove|obre|orte|erto|erta|esta|estas|ogos|ovos)$/.test(soft);
    return [...new Set([build(open),build(!open)])];
  }
  // --- Italian -------------------------------------------------------------------------------------------------
  // Spelling hides four things: which vowel has the stress, whether a stressed e or o is open, and whether s and z have voice. A code
  // says them, as in `2osz`: vowel letters after the stressed one, then o for open, s for a voiceless s between vowels, z for a voiced
  // z, and h if i or u keeps a syllable of its own. The dictionary has codes for words that do not follow the rules for endings.
  const ITALIAN='aeiouàèéìíòóùú';
  // --- Navajo --------------------------------------------------------------------------------------------------
  // The standard spelling shows every sound, tone and length. A hook marks a nasal vowel, and an accent a high tone.
  const DINE=Object.entries({'tsʼ':'t͡sʼ','chʼ':'t͡ʃʼ','tłʼ':'t͡ɬʼ','tʼ':'tʼ','kʼ':'kʼ',ts:'t͡sʰ',ch:'t͡ʃʰ','tł':'t͡ɬʰ',dz:'t͡s',dl:'t͡ɬ',zh:'ʒ',sh:'ʃ',gh:'ɣ',hw:'h w',kw:'kʰ w',
    b:'p',d:'t',g:'k',j:'t͡ʃ',t:'tʰ',k:'kʰ','ʼ':'ʔ',h:'h',x:'x',s:'s',z:'z','ł':'ɬ',l:'l',m:'m',n:'n',y:'j',w:'w'});
  function navajo(word){
    let s=word.toLowerCase().replace(/['’‘`]/g,'ʼ').replace(/-/g,'').normalize('NFD').replace(/\u0301\u0328/g,'\u0328\u0301');const out=[];
    const LONGS={i:'i',e:'e',o:'o',a:'ɑ'}, SHORTS={i:'ɪ',e:'ɛ',o:'o',a:'ɑ'};
    if(!s)fail('Type a word');
    while(s){
      const v=/^(?:[aeio]\u0328?\u0301?)+/.exec(s);
      if(v){
        if(!out.length)out.push({s:'ʔ'});
        const list=v[0].match(/[aeio]\u0328?\u0301?/g).map(x=>({v:x[0],nose:x.includes('\u0328')?NASAL:'',tone:x.includes('\u0301')?'H':'L'}));
        for(let i=0;i<list.length;){
          const a=list[i],b=list[i+1],twice=b&&b.v===a.v,tone=b&&b.tone!==a.tone?a.tone+b.tone:a.tone;
          if(twice){out.push({s:LONGS[a.v]+(a.nose||b.nose),long:true,tone});i+=2}
          // Two different vowels glide, as in *ai*. Next to a long vowel, each keeps its own syllable.
          else if(b&&list.length===2&&/^(ai|ei|oi|ao)$/.test(a.v+b.v)){out.push({s:SHORTS[a.v]+(a.nose||b.nose),glide:SHORTS[b.v]+(a.nose||b.nose),tone});i+=2}
          else{out.push({s:(a.nose?LONGS:SHORTS)[a.v]+a.nose,tone:a.tone});i++}
        }
        s=s.slice(v[0].length);continue;
      }
      if(/^n\u0301/.test(s)||/^n[^aeioʼyw\p{M}]/u.test(s)&&!out.length)fail('No gestures yet for an n that is its own syllable. Many such words can also be written with ni');
      const [k,ipa]=DINE.find(([k])=>s.startsWith(k))??fail('“'+s.match(/^.\p{M}*/u)[0].normalize('NFC')+'” is not a Navajo letter');
      out.push(...ipa.split(' ').map(s=>({s})));s=s.slice(k.length);
    }
    return [write(syllables(out,'nv'))];
  }
  function italianBuild(w,code,plain=false){
    const ch=[...w],V=c=>!!c&&ITALIAN.includes(c),spots=ch.flatMap((c,i)=>V(c)?[i]:[]),main=spots.at(-1-parseInt(code)),open=code.includes('o'),apart=code.includes('h');
    const base={'à':'a','è':'ɛ','é':'e','ì':'i','í':'i','ò':'ɔ','ó':'o','ù':'u','ú':'u'},tokens=[],soft=c=>/[eièéìí]/.test(c??'');
    const last=()=>tokens.at(-1),afterV=()=>!!last()&&(isVowel(last().s)),two=(s,close=s)=>{if(afterV())tokens.push({s:close});tokens.push({s})};
    const hard=/^(gl[ii]c|geroglif|anglic|neglig|glissa|gangli|glifo|triglif)/.test(w);
    for(let i=0;i<ch.length;i++){
      const c=ch[i],next=ch[i+1],then=ch[i+2],twice=next===c;
      if(V(c)){
        const s=base[c]??c,before=ch[i-1];
        if(/[iu]/.test(c)&&i!==main){
          if(!apart&&V(next)){
            if(c==='i'&&(before==='c'||before==='g'||before==='l'&&ch[i-2]==='g'&&!hard)&&V(next))continue; // Only shows how c, g, sc and gl sound.
            tokens.push({s:c==='i'?'j':'w'});continue;
          }
          if(!apart&&!V(next)&&V(before)&&last()&&isVowel(last().s)&&!last().glide&&last().s!==s){last().glide=s;continue}
          if(c==='u'&&/[qg]/.test(before??'')&&V(next)){tokens.push({s:'w'});continue}
        }
        const t={s:i===main?/[eo]/.test(c)&&open?{e:'ɛ',o:'ɔ'}[c]:s:({'ɛ':'e','ɔ':'o'}[s]??s)};if(i===main)t.stress=1;tokens.push(t);continue;
      }
      if(c==='h')continue;
      if(c==='q'||c==='c'&&next==='q'){if(c==='c'){tokens.push({s:'k'});continue}tokens.push({s:'k'});continue}
      if(c==='s'&&next==='c'&&soft(then)){two('ʃ');i++;continue}
      if(c==='g'&&next==='n'){two('ɲ');i++;continue}
      if(c==='g'&&next==='l'&&/[iìí]/.test(then??'')&&!hard){two('ʎ');i++;continue}
      if(c==='c'||c==='g'){
        const at=twice?i+2:i+1,s=soft(ch[at])?c==='c'?'t͡ʃ':'d͡ʒ':c==='c'?'k':'ɡ';
        if(twice){tokens.push({s:s[0]==='ɡ'||s==='k'?s:s[0]});i++}
        // `i` after this letter is silent before a vowel. A pair hides the letter before it, so it is marked here.
        tokens.push({s});continue;
      }
      if(c==='z'){
        const s=code.includes('z')?'d͡z':'t͡s',from=afterV()||!!last()?.glide;
        if(twice||from&&V(next)){tokens.push({s:s[0]},{s});if(twice)i++}else tokens.push({s});continue;
      }
      if(c==='s'){
        if(twice){tokens.push({s:'s'},{s:'s'});i++;continue}
        tokens.push({s:/[bdglmnrv]/.test(next??'')||V(ch[i-1])&&V(next)&&!code.includes('s')?'z':'s'});continue;
      }
      if(c==='x'){tokens.push({s:'k'},{s:'s'});continue}
      if(c==='n'&&!plain&&/[cgqk]/.test(next??'')&&!(/[cg]/.test(next)&&soft(then))&&!(next==='g'&&then==='n')){tokens.push({s:'ŋ'});continue}
      tokens.push({s:{j:'j',w:'v',y:'i'}[c]??c});
    }
    return tokens;
  }
  // The code by rule: a written accent, else rules for endings, else the vowel before the last.
  function italianCode(w,rules={}){
    const accent=[...w].findIndex(c=>'àèéìíòóùú'.includes(c)),spots=[...w].flatMap((c,i)=>ITALIAN.includes(c)?[i]:[]),letter=i=>[...w].slice(i+1).filter(c=>ITALIAN.includes(c)).length;
    let after=0;
    if(accent>=0)after=letter(accent);
    else{
      // Vowels that keep a syllable, with every i and u beside another vowel as a glide.
      const own=spots.filter(i=>!(/[iu]/.test(w[i])&&(ITALIAN.includes(w[i+1]??'-')||ITALIAN.includes(w[i-1]??'-')&&!/[iu]/.test(w[i-1])))),back=+endingRule(w,rules.stress??{'':'1'});
      after=letter(own.at(-1-Math.min(back,own.length-1))??spots[0]);
    }
    return after+(accent<0&&endingRule(w,rules.open??{'':'c'})==='o'?'o':'')+(endingRule(w,rules.s??{'':'v'})==='s'?'s':'')+(endingRule(w,rules.z??{'':'t'})==='z'?'z':'');
  }
  function italianWord(w,code){
    const list=syllables(italianBuild(w,code),'it'),n=list.length;
    // A stressed vowel is long at the end of its syllable, in the syllable before the last (Bertinetto & Loporcaro 2005).
    if(n>1&&list[n-2].stress&&!list[n-2].coda.length&&!list[n-2].nucleus[1])list[n-2].long=true;
    return write(list);
  }
  function italian(word,dictionary){
    const w=word.toLowerCase().normalize('NFC').replace(/['’]$/,'');
    if(!/^[a-zàèéìíòóùú]+$/.test(w))fail('Use Italian letters only');
    if(![...w].some(c=>ITALIAN.includes(c)))fail('A word needs a vowel');
    const at=dictionary?dictionary.words.indexOf('\n'+w+' '):-1;
    const codes=at<0?[italianCode(w,dictionary?.rules)]:dictionary.words.slice(at+w.length+2,dictionary.words.indexOf('\n',at+1)).split(' ');
    return [...new Set(codes.map(c=>italianWord(w,c)))];
  }
  // --- French --------------------------------------------------------------------------------------------------
  // The dictionary is stored like the English one. A plural that sounds like its singular is left out.
  function french(word,dictionary){
    const w=word.toLowerCase().normalize('NFC').replace(/’/g,"'").replace(/œ/g,'oe').replace(/æ/g,'ae');
    const look=w=>{const at=dictionary.text.indexOf('\n'+w+' ');return at<0?null:dictionary.text.slice(at+w.length+2,dictionary.text.indexOf('\n',at+1)).split(' ')};
    const codes=look(w)??(w.endsWith('s')?look(w.slice(0,-1)):null)??[];
    return [...new Set(codes.map(c=>{
      const list=[...c].map(x=>dictionary.sounds[x.charCodeAt(0)-dictionary.first]).join(' ').replace(/t ʃ/g,'t͡ʃ').replace(/d ʒ/g,'d͡ʒ').split(' ');
      // /ʁ/ loses its voice next to a voiceless consonant.
      return write(syllables(list.map((s,i)=>({s:s==='ʁ'&&[list[i-1],list[i+1]].some(x=>'ptkfsʃ'.includes(x??'-'))?'χ':s})),'fr'));
    }))];
  }
  // --- German --------------------------------------------------------------------------------------------------
  // The dictionary leaves out forms that follow from a shorter word by these endings. `text/build-de.cjs` uses the same
  // code and only leaves a word out if it comes back exactly. Each word is a list of sounds with stress marks among them.
  const NN='n\u0329', MM='m\u0329';
  const endings=(()=>{
    const cut=p=>p.slice(0,-1),open=p=>/^[mnŋʁl]$/.test(p.at(-1))||isVowel(p.at(-1)[0]);
    // The stem's last consonant before a vowel: voiced where it is spelled so, and r as a consonant.
    const soft=(p,w)=>{
      const x=p.at(-1),to={bp:'b',dt:'d',gk:'ɡ',vf:'v'}[w.at(-1)+x]??(x==='ç'&&w.endsWith('ig')?'ɡ':x==='s'&&/[^sß]s$/.test(w)?'z':x==='ɐ\u032f'?'ʁ':null);
      return to?[...cut(p),to]:x==='ɐ'&&w.endsWith('er')?[...cut(p),'ə','ʁ']:p;
    };
    const n=p=>[...p,...(open(p)?['ə','n']:[NN])],m=p=>[...p,...(open(p)?['ə','m']:[MM])],weak=(p,w)=>w.endsWith('e')&&p.at(-1)==='ə';
    return [['nen',(p,w)=>w.endsWith('in')?[...p,'ə','n']:null],['ten',p=>[...p,'t',NN]],['te',p=>[...p,'t','ə']],['st',p=>[...p,'s','t']],
      ['en',(p,w)=>n(soft(p,w))],['er',(p,w)=>[...soft(p,w),'ɐ']],['em',(p,w)=>m(soft(p,w))],['es',(p,w)=>[...soft(p,w),'ə','s']],['e',(p,w)=>[...soft(p,w),'ə']],
      ['n',(p,w)=>weak(p,w)?n(cut(p)):[...p,'n']],['r',(p,w)=>weak(p,w)?[...cut(p),'ɐ']:null],['m',(p,w)=>weak(p,w)?m(cut(p)):null],
      ['s',p=>p.at(-1)==='t'?[...cut(p),'t͡s']:[...p,'s']],['t',p=>[...p,'t']]];
  })();
  // All pronunciations of a word, from `get` or by the first ending that leaves a known word.
  // The dictionary marks stress only in words of two or more syllables.
  const marked=p=>p&&!p.includes('ˈ')&&p.filter(s=>isVowel(s[0])&&!s.includes(GLIDE)||s.includes('\u0329')).length>1?['ˈ',...p]:p;
  function germanForms(w,get){
    const own=get(w);if(own)return own;
    for(const [end,add] of endings)if(w.length>end.length+1&&w.endsWith(end)){
      const stem=w.slice(0,-end.length),all=germanForms(stem,get)?.map(p=>marked(add(p,stem)));
      if(all&&all.every(Boolean))return all;
    }
    return null;
  }
  function german(word,dictionary){
    const w=word.toLowerCase().normalize('NFC');
    const look=w=>{const at=dictionary.text.indexOf('\n'+w+' ');return at<0?null:dictionary.text.slice(at+w.length+2,dictionary.text.indexOf('\n',at+1)).split(' ').map(c=>[...c].map(x=>dictionary.sounds[x.charCodeAt(0)-dictionary.first]))};
    return [...new Set((germanForms(w,look)??[]).map(p=>{
      // A consonant that carries a syllable gets a short [ə] before it.
      const list=read(p.map(s=>/^[nmlŋ]\u0329$/.test(s)?'ə'+s[0]:s).join(''),'de');
      // Breath after /p t k/ that begin a word or a stressed syllable. The dictionary does not write it.
      list.forEach((y,i)=>{if('ptk'.includes(y.onset[0]??'-')&&!/^[sʃ]$/.test(y.onset[1]??'')&&(!i||y.stress))y.onset[0]+='ʰ'});
      return write(list);
    }))];
  }
  // --- Greek ---------------------------------------------------------------------------------------------------
  // Greek in Latin letters, close to the ELOT 743 standard. Where that standard gives one letter to several Greek ones,
  // the simplest spelling with the same sound is used, since only the sound matters here.
  function greekLetters(word){
    const w=word.toLowerCase().normalize('NFD').replace(/['’]/g,'\u0301'),mark='([\u0300-\u0304\u0308]*)';
    const list='nch:γχ ch:χ kh:χ th:θ ph:φ ps:ψ ks:ξ nx:γξ ng:γγ nk:γκ gk:γκ mp:μπ nt:ντ ts:τσ tz:τζ dh:δ gh:γ ou:ου a:α b:μπ c:κ d:δ e:ε f:φ g:γ h:χ i:ι k:κ l:λ m:μ n:ν o:ο p:π r:ρ s:σ t:τ u:ου v:β w:ω x:ξ y:υ z:ζ'.split(' ').map(x=>x.split(':'));
    let out='';
    for(let i=0;i<w.length;){
      const [from,to]=list.find(([a])=>w.startsWith(a,i))??fail('“'+w[i]+'” does not stand for a Greek letter');i+=from.length;
      const marks=new RegExp('^'+mark).exec(w.slice(i))[1];i+=marks.length;
      if(marks&&!/[aeiouyw]$/.test(from))fail('An accent goes on a vowel');
      out+=to+(/[\u0300-\u0304]/.test(marks)?'\u0301':'')+(marks.includes('\u0308')?'\u0308':'');
    }
    return out.normalize('NFD').replace(/\u0301\u0308/g,'\u0308\u0301').normalize('NFC');
  }
  function greek(word){
    if(/[a-z]/i.test(word)){if(/[α-ω]/i.test(word))fail('Use Greek or Latin letters, not both');word=greekLetters(word)}
    const w=word.toLowerCase().normalize('NFC').replace(/ς/g,'σ');
    if(!/^[α-ωάέήίόύώϊϋΐΰ]+$/.test(w))fail('Use Greek letters only');
    const plain=c=>c?.normalize('NFD').replace(/\u0301/,'').normalize('NFC')??'',stressed=c=>c.normalize('NFD').includes('\u0301');
    const twoVowels={'αι':'e','ει':'i','οι':'i','υι':'i','ου':'u'},one={'α':'a','ε':'e','η':'i','ι':'i','ο':'o','υ':'i','ω':'o','ϊ':'i','ϋ':'i'};
    const single={'β':'v','γ':'ɣ','δ':'ð','ζ':'z','θ':'θ','κ':'k','λ':'l','μ':'m','ν':'n','π':'p','ρ':'ɾ','σ':'s','τ':'t','φ':'f','χ':'x','ξ':'ks','ψ':'ps'};
    // Longer spellings first. The last four can keep a nasal between vowels: see `nasal` below.
    const groups=[['μπτ',['m','p','t']],['ντζ',['n','d͡z']],['γξ',['ŋ','k','s']],['γχ',['ŋ','x']],['τσ',['t͡s']],['τζ',['d͡z']],['γγ',['ɡ'],'ŋ'],['γκ',['ɡ'],'ŋ'],['μπ',['b'],'m'],['ντ',['d'],'n']];
    let choice=false;
    function tokens(nasal){
      const out=[];
      for(let i=0;i<w.length;){
        const a=w[i],b=w[i+1]??'',p=plain(a),q=plain(b),pair=p+q;
        if(p in one){
          // An accent on the first letter keeps the two apart, as in *τσάι*.
          if(!stressed(a)&&pair in twoVowels){out.push({s:twoVowels[pair],stress:+stressed(b),weak:!stressed(b)&&twoVowels[pair]==='i'});i+=2;continue}
          if(!stressed(a)&&'αεη'.includes(p)&&q==='υ'){
            const next=w[i+2];out.push({s:one[p],stress:+stressed(b)});i+=2;
            if(!'βφ'.includes(next??'-'))out.push({s:!next||'θκξπστφχψ'.includes(next)?'f':'v'});
            continue;
          }
          out.push({s:one[p],stress:+stressed(a),weak:!stressed(a)&&p==='ι'});i++;continue;
        }
        const g=groups.find(([k])=>w.startsWith(k,i));
        if(g){
          if(g[2]&&out.length&&isVowel(out.at(-1).s)&&w[i+g[0].length]){choice=true;if(nasal)out.push({s:g[2]})}
          out.push(...g[1].map(s=>({s})));i+=g[0].length;continue;
        }
        out.push(...[...single[a]].map(s=>({s})));i+=a===b?2:1;
      }
      return out;
    }
    // An unstressed i between a consonant and a vowel can become a palatal, as in *μάτια*. Some words keep the vowel.
    function join(list){
      const out=[];
      list.forEach((t,i)=>{
        const last=out.at(-1)?.s,next=list[i+1];
        if(t.weak&&next&&isVowel(next.s)&&last&&!isVowel(last)&&!(/[lɾ]/.test(last)&&out.length>1&&!isVowel(out.at(-2).s))){
          const s={k:'c','ɡ':'ɟ',x:'ç','ɣ':'ʝ',n:'ɲ',l:'ʎ'}[last];
          if(s)out[out.length-1]={s};else out.push({s:last==='m'?'ɲ':/^(p|t|f|θ|s|t͡s)$/.test(last)?'ç':'ʝ'});
        }else out.push(t);
      });
      return out;
    }
    function finish(list){
      list=list.map(t=>({...t}));
      for(let i=list.length-2;i>=0;i--){
        const s=list[i].s,next=list[i+1].s;
        if(/^[ie]$/.test(next))list[i].s={k:'c','ɡ':'ɟ',x:'ç','ɣ':'ʝ'}[s]??s;
        if(s==='ŋ'&&/^[cɟç]$/.test(next))list[i].s='ɲ';
        if(s==='s'&&/^([vðɣʝmnɲɾbdɡɟ]|d͡z)$/.test(next))list[i].s='z';
      }
      return write(syllables(list,'el'));
    }
    const ways=nasal=>{
      const full=tokens(nasal),short=join(full),a=finish(full),b=finish(short);
      // Our guess at the likelier one. After the stress, -ιος and -ιο usually keep the vowel, but not after λ, ν or γ. Both are offered.
      const at=full.findIndex(t=>t.stress),keeps=full.findIndex(t=>t.weak)>at&&/[^λνγ]ι(οσ?|ου|ε|οι)$/.test(w);
      return keeps?[a,b]:[b,a];
    };
    const plainWays=ways(false);
    return [...new Set([...plainWays,...(choice?ways(true):[])])];
  }
  // --- Japanese ------------------------------------------------------------------------------------------------
  // One kana is one beat. Kana do not show pitch, so every place where it could fall is offered, unless a mark gives it.
  const kana=(()=>{
    const out={'を':['','o'],'わ':['w','a'],'や':['j','a'],'ゆ':['j','ɯ'],'よ':['j','o'],'ゔ':['b','ɯ']},vs=['a','i','ɯ','e','o'];
    const rows={'':'あいうえお',k:'かきくけこ','ɡ':'がぎぐげご',s:'さしすせそ',z:'ざじずぜぞ',t:'たちつてと',d:'だぢづでど',n:'なにぬねの',h:'はひふへほ',b:'ばびぶべぼ',p:'ぱぴぷぺぽ',m:'まみむめも','ɾ':'らりるれろ'};
    for(const c in rows)[...rows[c]].forEach((k,i)=>{out[k]=[c,vs[i]]});
    const special={'し':'ɕ','ち':'t͡ɕ','つ':'t͡s','ひ':'ç','ふ':'ɸ','に':'ɲ','じ':'ʑ','ぢ':'ʑ','づ':'z'};
    for(const k in special)out[k]=[special[k],out[k][1]];
    return out;
  })();
  const small={'ゃ':'a','ゅ':'ɯ','ょ':'o','ぁ':'a','ぃ':'i','ぅ':'ɯ','ぇ':'e','ぉ':'o'};
  const noVoice=s=>/^(p|t|k|s|ɕ|h|ç|ɸ|t͡s|t͡ɕ)$/.test(s??'');
  // Romaji, in Hepburn or Kunrei spelling, turned into kana. *n'* or n before a consonant is ん.
  const romaji=(()=>{
    const out={},rows={'':'あいうえお',k:'かきくけこ',g:'がぎぐげご',s:'さしすせそ',z:'ざじずぜぞ',t:'たちつてと',d:'だぢづでど',n:'なにぬねの',h:'はひふへほ',b:'ばびぶべぼ',p:'ぱぴぷぺぽ',m:'まみむめも',r:'らりるれろ'};
    for(const c in rows)[...'aiueo'].forEach((v,i)=>{out[c+v]=rows[c][i]});
    Object.assign(out,{shi:'し',chi:'ち',tsu:'つ',fu:'ふ',ji:'じ',dzu:'づ',dji:'ぢ',ya:'や',yu:'ゆ',yo:'よ',wa:'わ',wo:'を',vu:'ゔ',fa:'ふぁ',fi:'ふぃ',fe:'ふぇ',fo:'ふぉ',she:'しぇ',che:'ちぇ',je:'じぇ',wi:'うぃ',we:'うぇ',tsa:'つぁ',tse:'つぇ',tso:'つぉ'});
    const small={a:'ゃ',u:'ゅ',o:'ょ'};
    for(const v in small){for(const c of 'kgszthnbpmrd')out[c+'y'+v]=rows[c][1]+small[v];out['sh'+v]='し'+small[v];out['ch'+v]='ち'+small[v];out['j'+v]=out['jy'+v]='じ'+small[v]}
    return out;
  })();
  function kanaOf(word){
    const w=word.toLowerCase().normalize('NFD').replace(/([aiueo])[\u0302\u0304]/g,'$1ー').replace(/[’‘]/g,"'").replace(/-/g,'');let out='';
    for(let i=0;i<w.length;){
      const c=w[i];
      if(c==='ー'||c===DROP||/[\\↓]/.test(c)){out+=c;i++;continue}
      if(/^(n'|nn$|n(?![aiueoyn])|m(?=[bpm]))/.test(w.slice(i))){out+='ん';i+=/^(n'|nn$)/.test(w.slice(i))?2:1;continue}
      if(/^nn/.test(w.slice(i))){out+='ん';i++;continue}
      if(/^([kgszjtdhbpcrf])\1|^tch/.test(w.slice(i))){out+='っ';i++;continue}
      const k=[4,3,2,1].map(n=>w.slice(i,i+n)).find(x=>x in romaji);
      if(!k)fail('“'+w.slice(i).normalize('NFC')+'” is not in romaji spelling');
      out+=romaji[k];i+=k.length;
    }
    return out;
  }
  const hiragana=w=>[...w].map(c=>c>='ァ'&&c<='ヶ'?String.fromCharCode(c.charCodeAt(0)-0x60):c).join('');
  // Where a long vowel can be spelled in several ways, this gives one of them, so that the dictionary finds *tōkyō* and とうきょう.
  const sameLength=w=>{
    const vowelOf=c=>small[c]??kana[c]?.[1];let out='';
    for(const c of w){const v=out&&vowelOf([...out].findLast(x=>x!=='ー'));out+=c in small||!kana[c]||kana[c][0]||!v?c:kana[c][1]===v||v==='o'&&c==='う'||v==='e'&&c==='い'?'ー':c}
    return out;
  };
  // `fall` counts beats: 0 is no fall, 2 is after the second. A small ゃ belongs to the beat before it.
  const withFall=(w,fall)=>{if(!fall)return w;let beat=0;const all=[...w];for(let i=0;i<all.length;i++){if(!(all[i] in small))beat++;if(beat===fall&&!(all[i+1] in small))return all.slice(0,i+1).join('')+DROP+all.slice(i+1).join('')}return null};
  // The dictionary holds one line for each word: its spelling, then each reading with its falls, as in `橋 はし2 きょう1`.
  function readings(word,dictionary){
    const at=dictionary.text.indexOf('\n'+word+' ');if(at<0)return [];
    return dictionary.text.slice(at+word.length+2,dictionary.text.indexOf('\n',at+1)).split(' ').map(x=>{const [,r,f]=/^(\D*)(.*)$/.exec(x);return {reading:r||word,falls:f.split(',').map(Number)}});
  }
  // Falls of every word with this reading. Only lines that can hold it are read: where the spelling of a long vowel is open,
  // any sign may stand, and `sameLength` then decides.
  function falls(w,dictionary){
    const key=sameLength(w),{text}=dictionary,found=new Set();
    const like=[...key].map(c=>c==='ー'?'[^ \\d\\n]':c.replace(/[\\^$.*+?()[\]{}|\/-]/,'\\$&')).join('');
    const find=new RegExp('[\\n ]'+like+'(?=[ \\d\\n])','g');
    while(find.exec(text)){
      const at=text.lastIndexOf('\n',find.lastIndex-1)+1,end=text.indexOf('\n',at);
      const [word,...list]=text.slice(at,end<0?undefined:end).split(' ');
      for(const x of list){const [,r,f]=/^(\D*)(.*)$/.exec(x);if(sameLength(r||word)===key)for(const n of f.split(','))found.add(+n)}
      if(end<0)break;
      find.lastIndex=end;
    }
    return [...found];
  }
  // Every pronunciation as {ipa, label}. The label is the reading of a word in kanji.
  function japaneseWord(word,dictionary){
    let w=word.normalize('NFKC').normalize('NFC');
    if(/\p{Script=Han}|[々〆ヶ]/u.test(w)){
      if(!dictionary)fail('The Japanese dictionary did not load. Type the word in kana');
      const list=readings(hiragana(w),dictionary);if(!list.length)fail('“'+word+'” is not in the Japanese dictionary. Type it in kana');
      const seen=new Set();
      return list.flatMap(({reading,falls})=>falls.flatMap(f=>{const x=withFall(reading,f);if(!x)return [];const [ipa]=f?japanese(x):japanese(reading);return seen.has(ipa+reading)?[]:(seen.add(ipa+reading),[{ipa,label:list.length>1?reading:''}])}));
    }
    if(/[a-z]/i.test(w))w=kanaOf(w);
    w=hiragana(w);
    const all=japanese(w),known=dictionary&&all.length>1?falls(w,dictionary).flatMap(f=>{const x=withFall(w,f);return x?japanese(x).slice(0,1):[]}):[];
    return [...new Set([...known,...all])].map(ipa=>({ipa,label:'',known:known.includes(ipa)}));
  }
  // A word with the particles that lean on it, such as 妹が, as one IPA. Its fall is that of the word. Without a known fall it stays level.
  const PARTICLES={が:'が',を:'お',は:'わ',に:'に',で:'で',と:'と',も:'も',の:'の',へ:'え',や:'や',か:'か',ね:'ね',よ:'よ',から:'から',まで:'まで',より:'より',には:'にわ',では:'でわ',とは:'とわ',です:'です'};
  // Particles typed as words of their own join the word before.
  const joinParticles=words=>words.reduce((all,w)=>{
    const latin=/^(ga|w?o|[wh]a|ni|de|to|mo|no|h?e|ka|ne|yo|ya|kara|made|yori|desu)$/i.test(w);
    if(all.length&&(latin||PARTICLES[w]))all.push(all.pop()+(latin?'-':'')+w);else all.push(w);return all},[]);
  function japanesePhrase(word,dictionary){
    const w=word.normalize('NFKC').normalize('NFC'),marked=/[\\'’↓]/.test(w);
    // The first reading of a word, as kana with its fall, or null.
    const known=x=>{
      if(!dictionary)return null;const all=hiragana(x);
      if(/\p{Script=Han}|[々〆ヶ]/u.test(x)){const r=readings(all,dictionary)[0];return r?withFall(r.reading,r.falls[0]):null}
      // Kana can stand for several words, so one without a fall comes first, the most common kind.
      const f=falls(all,dictionary);return f.length?withFall(all,f.includes(0)?0:f[0]):null;
    };
    // In Latin letters a hyphen sets the particle apart, as in hon-o.
    const [head,...rest]=w.split('-');
    if(rest.length){const x=/[a-z]/i.test(head)?kanaOf(head):hiragana(head),tail=rest.map(t=>{const k=/[a-z]/i.test(t)?kanaOf(t):hiragana(t);return PARTICLES[k]??k}).join('');return japanese((!marked&&known(x)||x)+tail)[0]}
    if(/[a-z]/i.test(w)&&!marked){const x=kanaOf(w);return japanese(known(x)??x)[0]}
    if(!marked){
      // は and へ at the end are nearly always particles, said wa and e, also in こんにちは.
      const whole=/..[はへ]$/u.test(w)&&known(w.slice(0,-1))?null:known(w);if(whole)return japanese(whole)[0];
      for(const n of [2,1]){
        const tail=PARTICLES[w.slice(-n)],stem=w.length>n&&tail&&known(w.slice(0,-n));
        if(stem)return japanese(stem+(tail==='です'&&!stem.includes(DROP)?'で'+DROP+'す':tail))[0];
      }
    }
    if(/\p{Script=Han}/u.test(w)){if(!dictionary)fail('The Japanese dictionary did not load. Type the sentence in kana');fail('“'+word+'” is not in the Japanese dictionary. Put a space after each particle, or type it in kana')}
    const kana=hiragana(/[a-z]/i.test(w)?kanaOf(w):w);
    return japanese(kana.length>1?kana.replace(/は$/,'わ').replace(/へ$/,'え'):kana)[0];
  }
  function japanese(word){
    const w=[...word.normalize('NFKC').normalize('NFC')].map(c=>c>='ァ'&&c<='ヶ'?String.fromCharCode(c.charCodeAt(0)-0x60):/[\\'’↓]/.test(c)?DROP:c);
    if(w.some(c=>/\p{Script=Han}/u.test(c)))fail('Type Japanese in kana. Kanji need the dictionary');
    const beats=[];let marked=false;
    for(const c of w){
      const last=beats.at(-1);
      if(c===DROP){if(!last)fail('The fall in pitch comes after a kana');marked=true;last.drop=true}
      else if(c in small){
        if(!last?.v||last.done)fail('“'+c+'” has to follow another kana');
        const y=/[ゃゅょ]/.test(c),[o]=last.on;last.v=small[c];last.done=true;
        // し ち じ ひ に already sit at the palate. Others add a glide. In ティ and トゥ the consonant stays plain.
        if(last.kana==='う'&&!y)last.on=['w'];
        else if(y&&!/^(ɕ|t͡ɕ|ʑ|ɲ|ç)$/.test(o))last.on=[...(o?[o]:[]),'j'];
      }
      else if(c==='ん')beats.push({kind:'N'});
      else if(c==='っ')beats.push({kind:'Q'});
      else if(c==='ー'){if(!last?.v)fail('“ー” has to follow a vowel');beats.push({kind:'R'})}
      else{
        const [o,v]=kana[c]??fail('Use kana only');
        // おう and えい are long vowels, as is any vowel written twice.
        if(!o&&last?.v&&(last.v===v||last.v==='o'&&c==='う'||last.v==='e'&&c==='い'))beats.push({kind:'R'});
        else beats.push({on:o?[o]:[],v,kana:c});
      }
    }
    if(!beats.length||!beats[0].v)fail('A Japanese word starts with a vowel or a consonant and a vowel');
    if(beats.at(-1).kind==='Q')fail('A small っ needs a consonant after it');
    if(beats.filter(b=>b.drop).length>1)fail('Pitch can fall only once in a word');
    // At the start of a word, and after ん or っ, z and ʑ begin with a closure.
    beats.forEach((b,i)=>{if(/^[zʑ]$/.test(b.on?.[0])&&(!i||/[NQ]/.test(beats[i-1].kind??'')))b.on[0]=b.on[0]==='z'?'d͡z':'d͡ʑ'});
    // The fall cannot follow ん, っ, or the second half of a long vowel. It moves to the beat before.
    const home=i=>{while(beats[i].kind)i--;return i},given=beats.findIndex(b=>b.drop);
    const say=fall=>{
      const out=[];let quiet=-9;
      beats.forEach((b,i)=>{
        const next=beats[i+1],then=next?.kind==='Q'?beats[i+2]?.on?.[0]:next?.on?.[0],y=out.at(-1);
        if(b.v){
          // i and ɯ lose their voice between two voiceless consonants, but not twice in a row and not where the pitch falls.
          const hush=/[iɯ]/.test(b.v)&&noVoice(b.on[0])&&noVoice(then)&&i!==fall&&quiet!==i-1;if(hush)quiet=i;
          out.push({onset:[...b.on],nucleus:[b.v+(hush?QUIET:'')],coda:[],stress:0,...(i===fall&&{drop:true})});
        }else if(b.kind==='R')y.long=true;
        else if(b.kind==='Q')y.coda.push(/^t͡/.test(then)?'t':/^d͡/.test(then)?'d':then??fail('A small っ needs a consonant after it'));
        else{
          const v=y.nucleus[0][0];
          y.coda.push(!next?{i:'ɲ',e:'ŋ','ɯ':'ŋ'}[v]??'ɴ':/^[pbm]$/.test(then)?'m':/^([tdnɾ]|t͡s|d͡z)$/.test(then)?'n':/^[kɡ]$/.test(then)?'ŋ':/^(ɲ|t͡ɕ|d͡ʑ)$/.test(then)?'ɲ':'ɰ̃');
        }
      });
      return write(out);
    };
    if(marked)return [say(home(given))];
    return [...new Set([-1,...beats.flatMap((b,i)=>b.kind?[]:[i])].map(say))];
  }
  // --- Chinese -------------------------------------------------------------------------------------------------
  // Pinyin with tone marks or numbers. Each ending in IPA, then the beginnings that it takes. `-` is none.
  const starts={b:'p',p:'pʰ',m:'m',f:'f',d:'t',t:'tʰ',n:'n',l:'l',g:'k',k:'kʰ',h:'x',j:'t͡ɕ',q:'t͡ɕʰ',x:'ɕ',zh:'ʈ͡ʂ',ch:'ʈ͡ʂʰ',sh:'ʂ',r:'ʐ',z:'t͡s',c:'t͡sʰ',s:'s','-':''};
  const pinyin=(()=>{
    const S='zh ch sh r z c s',out={};
    const rows=`a a - b p m f d t n l g k h zh ch sh z c s|o wo b p m f|o o -|e ɤ - m d t n l g k h ${S}|ai aɪ - b p m d t n l g k h zh ch sh z c s|ei eɪ - b p m f d n l g h zh sh z|ao ɑʊ - b p m d t n l g k h ${S}|
      ou oʊ - p m f d t n l g k h ${S}|an an - b p m f d t n l g k h ${S}|en ən - b p m f d n g k h ${S}|ang ɑŋ - b p m f d t n l g k h ${S}|eng əŋ - b p m f d t n l g k h ${S}|ong ʊŋ d t n l g k h zh ch r z c s|er əɚ -|
      i ɻ̩ zh ch sh r|i ɹ̩ z c s|i i b p m d t n l j q x|ia ja l j q x|ie jɛ b p m d t n l j q x|iao jɑʊ b p m d t n l j q x|iu joʊ m d n l j q x|ian jɛn b p m d t n l j q x|in in b p m n l j q x|iang jɑŋ n l j q x|ing iŋ b p m d t n l j q x|iong jʊŋ j q x|
      u u b p m f d t n l g k h ${S}|ua wa g k h zh ch sh r|uo wo d t n l g k h ${S}|uai waɪ g k h zh ch sh|ui weɪ d t g k h ${S}|uan wan d t n l g k h ${S}|un wən d t n l g k h ${S}|uang wɑŋ g k h zh ch sh|
      ü y n l|üe ɥɛ n l|u y j q x|ue ɥɛ j q x|uan ɥɛn j q x|un yn j q x`;
    for(const row of rows.split('|')){const [end,ipa,...list]=row.trim().split(/\s+/);for(const c of list)out[(c==='-'?'':c)+end]=[starts[c],ipa.normalize('NFD')]}
    // Written with y or w when nothing comes before.
    for(const pair of 'yi:i ya:ja ye:jɛ yao:jɑʊ you:joʊ yan:jɛn yin:in yang:jɑŋ ying:iŋ yong:jʊŋ yo:jo wu:u wa:wa wo:wo wai:waɪ wei:weɪ wan:wan wen:wən wang:wɑŋ weng:wəŋ yu:y yue:ɥɛ yuan:ɥɛn yun:yn'.split(' ')){const [p,ipa]=pair.split(':');out[p]=['',ipa]}
    return out;
  })();
  const TONES={1:[5],2:[3,5],3:[2,1,4],4:[5,1]}, half=[2,1], accents={'\u0304':1,'\u0301':2,'\u030c':3,'\u0306':3,'\u0300':4};
  // Zhuyin (Bopomofo) spells the same syllables, so it is turned into pinyin with tone numbers. Here no mark means the first tone,
  // and a dot, before or after, means a weak one.
  const heads2=Object.fromEntries('ㄅb ㄆp ㄇm ㄈf ㄉd ㄊt ㄋn ㄌl ㄍg ㄎk ㄏh ㄐj ㄑq ㄒx ㄓzh ㄔch ㄕsh ㄖr ㄗz ㄘc ㄙs'.split(' ').map(x=>[x[0],x.slice(1)]));
  const rimes=Object.fromEntries('ㄚa ㄛo ㄜe ㄞai ㄟei ㄠao ㄡou ㄢan ㄣen ㄤang ㄥeng ㄦer ㄧi ㄧㄚia ㄧㄛio ㄧㄝie ㄧㄠiao ㄧㄡiu ㄧㄢian ㄧㄣin ㄧㄤiang ㄧㄥing ㄨu ㄨㄚua ㄨㄛuo ㄨㄞuai ㄨㄟui ㄨㄢuan ㄨㄣun ㄨㄤuang ㄨㄥong ㄩü ㄩㄝüe ㄩㄢüan ㄩㄣün ㄩㄥiong'.split(' ').map(x=>{const [,z,p]=/^([ㄅ-ㄯ]+)(.+)$/.exec(x);return [z,p]}));
  const alone={i:'yi',in:'yin',ing:'ying',iu:'you',iong:'yong',u:'wu',ui:'wei',un:'wen',ong:'weng'}, marks={'ˉ':1,'ˊ':2,'ˇ':3,'ˋ':4,'˙':5};
  function zhuyin(word){
    const w=word.replace(/[’']/g,' ').replace(/[‧·•]/g,'˙').replace(/ˎ|`/g,'ˋ').replace(/ˆ/g,'ˇ').replace(/一/g,'ㄧ').trim(),out=[];
    let rest=w;
    while(rest=rest.trimStart()){
      const [all,dot,head='',rime='',mark]=/^(˙)?([ㄅ-ㄙ])?(ㄦ|[ㄧㄨㄩ]?[ㄚ-ㄤㄥ]?)([ˉˊˇˋ]|˙(?![ㄅ-ㄩ]))?/.exec(rest);
      const r=rime===''&&/[ㄓ-ㄙ]/.test(head)?'i':rimes[rime]; // A dot between two syllables belongs to the second, as in print.
      if(!all||r==null||dot&&mark)fail(marks[rest[0]]?'A tone mark goes after its Zhuyin syllable':'“'+rest+'” is not in Zhuyin spelling');
      let s=heads2[head]??'';
      if(s)s+=/^[jqx]$/.test(s)?r.replace('ü','u'):r;
      else s=alone[r]??(r[0]==='i'?'y'+r.slice(1):r[0]==='u'?'w'+r.slice(1):r[0]==='ü'?'yu'+r.slice(1):r);
      if(s==='er'&&out.length&&!mark&&!dot&&!/\s$/.test(w.slice(0,w.length-rest.length)))fail('Words that end in -r, such as ㄏㄨㄚㄦ, do not work yet');
      if(!pinyin[s])fail('“'+all+'” is not a Chinese syllable');
      out.push(s+(dot?5:marks[mark]??1));rest=rest.slice(all.length);
    }
    return out.join('');
  }
  // Chinese characters. The dictionary has one line for each word: simplified, traditional if different, then its readings.
  function characters(text,dictionary){
    const t=dictionary.text;let at=t.indexOf('\n'+text+' ');
    if(at<0){at=t.indexOf(' '+text+' ');if(at<0)return null;at=t.lastIndexOf('\n',at)}
    return t.slice(at+1,t.indexOf('\n',at+1)).split(' ').filter(x=>/^[a-z]/.test(x));
  }
  // The tones of 一 and 不 depend on the next one: 不 rises before a falling tone, and so does 一, which otherwise falls.
  // 一 keeps its own tone at the end of a word, and in numbers and dates.
  function shifted(text,reading){
    const all=[...text],list=reading.match(/[a-z:]+[0-5]/g);if(list.length!==all.length)return reading;
    return list.map((y,i)=>{
      const next=/[个個]/.test(all[i+1]??'')?'4':list[i+1]?.at(-1);if(!next||next==='0')return y; // 个 has a falling tone of its own.
      if(all[i]==='不'&&y==='bu4'&&next==='4')return 'bu2';
      if(all[i]==='一'&&y==='yi1'&&!/[第十百千零〇一二三四五六七八九两兩]/.test(all[i-1]??'')&&!/[月号號日十百一二三四五六七八九〇零]/.test(all[i+1]))return next==='4'?'yi2':'yi4';
      return y;
    }).join('');
  }
  // Every pronunciation as {ipa, label}. A text that is not a word is read as the longest words it is made of, from the left.
  function chineseWord(word,dictionary){
    const w=word.normalize('NFC').replace(/[\s·，。！？、,.!?]+/g,'');
    if(!/\p{Script=Han}/u.test(w)||/[\u3105-\u312f]/.test(w))return chinese(word).map(ipa=>({ipa,label:''}));
    if(/[^\p{Script=Han}]/u.test(w))fail('Use characters, pinyin or Zhuyin, not a mix');
    if(!dictionary)fail('The Chinese dictionary did not load. Type the word in pinyin');
    const whole=characters(w,dictionary);let list=whole,joined=false;
    if(!whole){
      const all=[...w],out=[];joined=true;
      for(let i=0;i<all.length;){
        let n=all.length-i,found=null;while(n&&!(found=characters(all.slice(i,i+n).join(''),dictionary)))n--;
        if(!n)fail('“'+all[i]+'” is not in the Chinese dictionary. Type the word in pinyin');
        out.push(found[0]);i+=n;
      }
      list=[out.join('')];
    }
    const seen=new Set();
    return list.flatMap(r=>chinese(shifted(w,r),true).flatMap(ipa=>seen.has(ipa)?[]:(seen.add(ipa),[{ipa,label:'',joined}])));
  }
  // A run of characters as the longest words of the dictionary, from the left.
  function chineseWords(text,dictionary){
    const all=[...text],out=[];if(!all.every(c=>/\p{Script=Han}/u.test(c)))return [text];
    for(let i=0;i<all.length;){let n=all.length-i;while(n>1&&!characters(all.slice(i,i+n).join(''),dictionary))n--;out.push(all.slice(i,i+n).join(''));i+=n}
    return out;
  }
  // `weak` allows a word without any tone, such as the particle 吗.
  function chinese(word,weak=false){
    if(/[\u3105-\u312f]/.test(word))word=zhuyin(word);
    if(/\p{Script=Han}/u.test(word))fail('Type Chinese in pinyin, such as nǐ hǎo or ni3 hao3, or in Zhuyin, such as ㄋㄧˇ ㄏㄠˇ. Characters need the dictionary');
    const w=word.toLowerCase().replace(/u:|v/g,'ü').normalize('NFD').replace(/[’'´\u2019\s·-]+/g,"'"),letters=[];
    // Letters, each with the tone mark on it, a tone number after it, or a break before it.
    let brk=false;
    for(const c of w){
      const last=letters.at(-1);
      if(c==="'"){brk=true;continue}
      if(c==='\u0308'){if(last?.c!=='u')fail('Two dots go on u only');last.c='ü'}
      else if(accents[c]){if(!last||last.tone)fail('A syllable has one tone mark');last.tone=accents[c]}
      else if(/[0-5]/.test(c)){if(!last||last.number!=null||brk)fail('A tone number goes after its syllable');last.number=+c%5;brk=true}
      else if(/[a-z]/.test(c)){letters.push({c,brk});brk=false}
      else fail('Use pinyin letters only');
    }
    const n=letters.length,text=letters.map(l=>l.c).join('');if(!n)fail('Type a word or its IPA');
    // The longest syllables that fit. One that begins with a, e or o needs a break before it, as in *Xī'ān*.
    const split=at=>{
      if(at===n)return [];
      if(at&&!letters[at].brk&&/[aeo]/.test(text[at]))return null;
      for(let to=Math.min(n,at+6);to>at;to--){
        const part=letters.slice(at,to);
        if(!pinyin[text.slice(at,to)]||part.slice(1).some(l=>l.brk)||part.slice(0,-1).some(l=>l.number!=null)||part.filter(l=>l.tone).length>1)continue;
        const rest=split(to);if(rest)return [[at,to],...rest];
      }
      return null;
    };
    const cut=split(0);
    if(!cut)fail(/r$/.test(text)&&!/er$/.test(text)?'Words that end in -r, such as huār, do not work yet':'“'+word+'” is not in pinyin spelling');
    const list=cut.map(([a,b])=>{const p=letters.slice(a,b),mark=p.find(l=>l.tone)?.tone,num=p.at(-1).number;if(mark&&num!=null)fail('Use tone marks or numbers, not both');return {spelling:text.slice(a,b),tone:mark??num??0}});
    // A low tone before another low tone turns into a rising one. In a longer run it depends on how the words group, so both ways are offered.
    const say=late=>write(list.map(({spelling,tone},i)=>{
      const [o,ipa]=pinyin[spelling],y=read(o+ipa.replace(/^(.)([ɪʊɚ])$/u,'$1$2'+GLIDE).replace(/([aeɑo])([ɪʊ])$/,'$1$2'+GLIDE),'zh')[0];
      const next=list[i+1]?.tone===3,run=next&&list[i+2]?.tone===3;
      const t=tone!==3?TONES[tone]:next?(late&&run&&list[i-1]?.tone!==3?half:TONES[2]):i===list.length-1?TONES[3]:half;
      return {...y,...(t&&{tone:t})};
    }));
    const out=[...new Set([say(false),say(true)])];
    if(!weak&&list.every(l=>!l.tone))fail('Add the tones, as marks or numbers: '+(list.length>1?'nǐ hǎo or ni3 hao3':'mǎ or ma3'));
    return out;
  }
  // --- Korean --------------------------------------------------------------------------------------------------
  // Hangul, by the rules of the Standard Pronunciation (1988). Numbers in brackets are its articles.
  const heads=[...'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'], mids=[...'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ'], tails=['',...'ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ'];
  // ㅐ and ㅔ have merged in Seoul, so both are [e], and with them ㅙ ㅚ ㅞ.
  const hangulVowels={'ㅏ':'a','ㅐ':'e','ㅑ':'ja','ㅒ':'je','ㅓ':'ʌ','ㅔ':'e','ㅕ':'jʌ','ㅖ':'je','ㅗ':'o','ㅘ':'wa','ㅙ':'we','ㅚ':'we','ㅛ':'jo','ㅜ':'u','ㅝ':'wʌ','ㅞ':'we','ㅟ':'wi','ㅠ':'ju','ㅡ':'ɯ','ㅢ':'ɯi'+GLIDE,'ㅣ':'i'};
  const plain={'ㄱ':'k','ㄷ':'t','ㅂ':'p','ㅈ':'t͡ɕ'}, voicedOf={'ㄱ':'ɡ','ㄷ':'d','ㅂ':'b','ㅈ':'d͡ʑ'}, tenseOf={'ㄱ':'ㄲ','ㄷ':'ㄸ','ㅂ':'ㅃ','ㅅ':'ㅆ','ㅈ':'ㅉ'}, puffOf={'ㄱ':'ㅋ','ㄷ':'ㅌ','ㅂ':'ㅍ','ㅈ':'ㅊ'};
  const others={'ㄲ':'k'+TENSE,'ㄸ':'t'+TENSE,'ㅃ':'p'+TENSE,'ㅉ':'t͡ɕ'+TENSE,'ㅋ':'kʰ','ㅌ':'tʰ','ㅍ':'pʰ','ㅊ':'t͡ɕʰ','ㄴ':'n','ㅁ':'m','ㄹ':'ɾ','ㅇ':''};
  const pairsOf={'ㄳ':'ㄱㅅ','ㄵ':'ㄴㅈ','ㄶ':'ㄴㅎ','ㄺ':'ㄹㄱ','ㄻ':'ㄹㅁ','ㄼ':'ㄹㅂ','ㄽ':'ㄹㅅ','ㄾ':'ㄹㅌ','ㄿ':'ㄹㅍ','ㅀ':'ㄹㅎ','ㅄ':'ㅂㅅ'};
  // What is left of a final before a consonant or a pause [9, 10, 11].
  const finalOf=t=>'ㄱㄲㅋㄳㄺ'.includes(t)?'ㄱ':'ㄷㅅㅆㅈㅊㅌㅎ'.includes(t)?'ㄷ':'ㅂㅍㄿㅄ'.includes(t)?'ㅂ':'ㄴㄵㄶ'.includes(t)?'ㄴ':'ㄹㄼㄽㄾㅀ'.includes(t)?'ㄹ':'ㅁㄻ'.includes(t)?'ㅁ':t;
  // The Revised Romanization writes sounds, so *hangugeo* gives 한구거, which sounds like 한국어. *ng* before a vowel can be read
  // in two ways, as in *jungang*. Then both come back, unless a hyphen shows where the syllable ends.
  const romanHeads={kk:'ㄲ',tt:'ㄸ',pp:'ㅃ',jj:'ㅉ',ss:'ㅆ',ch:'ㅊ',g:'ㄱ',n:'ㄴ',d:'ㄷ',r:'ㄹ',l:'ㄹ',m:'ㅁ',b:'ㅂ',s:'ㅅ',j:'ㅈ',k:'ㅋ',t:'ㅌ',p:'ㅍ',h:'ㅎ','':'ㅇ'};
  const romanMids={yae:'ㅒ',yeo:'ㅕ',wae:'ㅙ',ae:'ㅐ',ya:'ㅑ',eo:'ㅓ',ye:'ㅖ',wa:'ㅘ',oe:'ㅚ',yo:'ㅛ',wo:'ㅝ',we:'ㅞ',wi:'ㅟ',yu:'ㅠ',eu:'ㅡ',ui:'ㅢ',a:'ㅏ',e:'ㅔ',o:'ㅗ',u:'ㅜ',i:'ㅣ'};
  const romanTails={ng:'ㅇ',k:'ㄱ',n:'ㄴ',t:'ㄷ',l:'ㄹ',m:'ㅁ',p:'ㅂ','':''};
  function hangul(word){
    const w=word.toLowerCase().replace(/[\s-]+/g,'-').replace(/^-|-$/g,''),out=[];
    const vowel=/^(yae|yeo|wae|ae|ya|eo|ye|wa|oe|yo|wo|we|wi|yu|eu|ui|[aeoui])/,head=/^(kk|tt|pp|jj|ss|ch|[gndrlmbsjktph])?/;
    const go=(rest,done)=>{
      if(!rest){out.push(done);return}
      const h=head.exec(rest)[0],v=vowel.exec(rest.slice(h.length))?.[0];if(!v)return;
      const after=rest.slice(h.length+v.length);
      for(const t of ['','n','ng','k','t','l','m','p']){
        if(!after.startsWith(t))continue;
        let next=after.slice(t.length);const cut=next[0]==='-';if(cut)next=next.slice(1);
        // A consonant before a vowel starts the next syllable. Only ng can stay.
        if(next&&!cut){const start=head.exec(next)[0];if(!vowel.test(next.slice(start.length))||!start&&t&&t!=='ng')continue;if(start==='l'&&t!=='l')continue}
        const at=heads.indexOf(romanHeads[h])*588+mids.indexOf(romanMids[v])*28+tails.indexOf(romanTails[t]);
        go(next,done+String.fromCharCode(0xac00+at));
      }
    };
    go(w,'');
    if(!out.length)fail('“'+word+'” is not in the Revised Romanization of Korean, such as hangugeo');
    return out;
  }
  // --- Thai ----------------------------------------------------------------------------------------------------
  // Mid, low, falling, high, rising. Only these five letters or groups of letters are Thai tones.
  const THAI=['3','21','51','45','114'];
  function siamese(list){
    for(const y of list){
      if(!Array.isArray(y.tone)||!THAI.includes(y.tone.join('')))fail('Every Thai syllable ends in one of the tones ˧ ˨˩ ˥˩ ˦˥ ˩˩˦');
      if(y.coda.length>1||y.coda[0]&&!/^([mnŋwjʔ]|[ptk]\u031a)$/.test(y.coda[0]))fail('A Thai syllable can end only in m n ŋ w j ʔ, or p̚ t̚ k̚');
      if(!'iɯueɤoɛɔa'.includes(y.nucleus[0]))fail('“'+y.nucleus[0]+'” is not a Thai vowel');
      if(y.nucleus[1]&&(y.nucleus[1]!=='a'||!'iɯu'.includes(y.nucleus[0])))fail('Thai vowels glide only in ia̯, ɯa̯ and ua̯');
    }
  }
  // Every reading in the dictionary. A text that is not in it is read as the fewest words it can be made of (ours).
  function thai(word,dictionary){
    const w=word.normalize('NFC').replace(/[\s\u200b-\u200d]+/g,'').replace(/\u0e4d([\u0e48-\u0e4b]?)\u0e32/g,'$1\u0e33').replace(/\u0e33([\u0e48-\u0e4b])/g,'$1\u0e33').replace(/\u0e40\u0e40/g,'\u0e41');
    if(!w)fail('Type a word or its IPA');
    if(/[^\u0e01-\u0e4e]/.test(w))fail('Type Thai in Thai letters');
    if(!dictionary)fail('The Thai dictionary did not load. Type the IPA of the word instead');
    const find=x=>{const at=dictionary.text.indexOf('\n'+x+' ');return at<0?null:dictionary.text.slice(at+x.length+2,dictionary.text.indexOf('\n',at+1)).split(' ')};
    const say=t=>t.replace(/[1-5](?=.)/g,'$&.').replace(/[^.]/g,c=>dictionary.sounds[c]);
    let list=find(w),joined=false;
    if(!list){
      // best[i]: the fewest words that make up the text from i on. Among equals, the one with the longest first word.
      // A letter alone is listed under its name, so it does not count.
      const best=Array(w.length+1).fill(null);best[w.length]=[];
      for(let i=w.length-1;i>=0;i--)for(let j=w.length;j>i+1;j--)if(best[j]&&(!best[i]||best[j].length+1<best[i].length)){const f=find(w.slice(i,j));if(f)best[i]=[f[0],...best[j]]}
      if(!best[0])return [];
      list=[best[0].join('')];joined=true;
    }
    return list.map(t=>({ipa:write(read(say(t),'th')),label:'',joined}));
  }
  // --- Vietnamese ----------------------------------------------------------------------------------------------
  // Hanoi. The spelling shows every sound and tone. Each syllable is written apart. Symbols are those of Wiktionary for Hanoi, except that
  // final velars follow Kirby (2011), and that a tone with creak has ˀ where the creak is.
  const HANOI={'':'˧','\u0300':'˨˩','\u0301':'˧˦','\u0309':'˧˩','\u0303':'˦ˀ˥','\u0323':'˧˨ˀ'}, CHECKED={'\u0301':'˦˥','\u0323':'˧˨'},
    INITIALS={b:'ɓ',c:'k',k:'k',q:'k',ch:'t͡ɕ',tr:'t͡ɕ',d:'z',gi:'z',r:'z','đ':'ɗ',g:'ɣ',gh:'ɣ',h:'h',kh:'x',l:'l',m:'m',n:'n',ng:'ŋ',ngh:'ŋ',nh:'ɲ',p:'p',ph:'f',s:'s',x:'s',t:'t',th:'tʰ',v:'v','':'ʔ'},
    RIMES={ia:'iə̯','iê':'iə̯',ya:'iə̯','yê':'iə̯','ưa':'ɨə̯','ươ':'ɨə̯',ua:'uə̯','uô':'uə̯',oo:'ɔː','ôô':'oː',a:'aː','ă':'a','â':'ə','ơ':'əː',e:'ɛ','ê':'e',i:'i',y:'i',o:'ɔ','ô':'o',u:'u','ư':'ɨ'},
    TAILS={p:'p\u031a',t:'t\u031a',c:'k\u031a',ch:'k\u031f\u031a',m:'m',n:'n',ng:'ŋ',nh:'ŋ\u031f',i:'j',y:'j',o:'w',u:'w','':''};
  function hanoi(list){
    for(const y of list){
      const t=Array.isArray(y.tone)?y.tone.map((l,i)=>LETTERS[l-1]+(y.creak===i+1?CREAKY:'')).join(''):'',[tail]=y.coda,stop=!!tail?.endsWith(HELD);
      if(!Object.values(stop?CHECKED:HANOI).includes(t))fail(stop?'A Vietnamese syllable that ends in a stop has the tone ˦˥ or ˧˨':'Every Vietnamese syllable ends in one of the tones ˧ ˨˩ ˧˦ ˧˩ ˦ˀ˥ ˧˨ˀ');
      if(y.coda.length>1||tail&&!/^([mnŋwj]|ŋ\u031f|ŋ͡m|([ptk]|k\u031f|k͡p)\u031a)$/.test(tail))fail('A Vietnamese syllable can end only in m n ŋ w j, or p̚ t̚ k̚');
      if(!'iɨueəoɛɔa'.includes(y.nucleus[0]))fail('“'+y.nucleus[0]+'” is not a Vietnamese vowel');
      if(y.nucleus[1]&&(y.nucleus[1]!=='ə'||!'iɨu'.includes(y.nucleus[0])))fail('Vietnamese vowels glide only in iə̯, ɨə̯ and uə̯');
      if(y.long&&!'aəɛɔo'.includes(y.nucleus[0]))fail('Only a ə ɛ ɔ o can be long in Vietnamese');
      y.mark=t;
    }
  }
  function vietnamese(word){ // *quốc* alone has [uə̯] after q.
    const parts=word.normalize('NFC').toLowerCase().trim().split(/[\s-]+/).filter(Boolean);
    if(!parts.length)fail('Type a word or its IPA');
    return [parts.map(part=>{
      let w=part.normalize('NFD');const marks=w.match(/[\u0300\u0301\u0303\u0309\u0323]/g)??[],mark=marks[0]??'';
      w=w.replace(/[\u0300\u0301\u0303\u0309\u0323]/g,'').normalize('NFC');
      const odd=/[^abcdeghiklmnopqrstuvxyđăâêôơư]/.exec(w);if(odd)fail('“'+odd[0]+'” is not a Vietnamese letter');
      const no=()=>fail('“'+part+'” is not a Vietnamese syllable');if(marks.length>1)no();
      let [,first,rest]=/^(ngh|ng|nh|gh|ph|th|tr|ch|kh|[bcdđghklmnpqrstvx]?)(.*)$/.exec(w),medial='';
      // gi is one letter for z. Its i is also the vowel in *gì*, and part of the vowel in *giếng*.
      if(first==='g'&&rest[0]==='i'){first='gi';if(/^i[aăâeoôơuư]/.test(rest))rest=rest.slice(1)}
      if(first==='q'){if(rest[0]!=='u')no();if(rest!=='uôc'){medial='w';rest=rest.slice(1)}}
      else if(/^o[aăe]|^u[êyâơ]/.test(rest)){medial='w';rest=rest.slice(1)}
      const m=/^(iê|yê|ươ|uô|oo|ôô|ia|ya|ưa|ua|[aăâeêioôơuưy])(ch|ng|nh|[ptcmniyou]?)$/.exec(rest);if(!m)no();
      let [,v,end]=m,nucleus=RIMES[v],coda=TAILS[end];
      if(/^(ă|â|iê|yê|ươ|uô|oo|ôô)$/.test(v)&&!end||/^(ia|ya|ưa|ua)$/.test(v)&&end||/^(ch|nh)$/.test(end)&&!/^[aêiy]$/.test(v))no();
      // In ay and au the vowel is the short one. a is [ɛ] before ch and nh.
      if(v==='a'&&/^[yu]$/.test(end))nucleus='a';
      if(v==='a'&&/^(ch|nh)$/.test(end))nucleus='ɛ';
      if(/^(c|ng)$/.test(end)){if(v==='e')nucleus='ɛː';if(/^[uoô]$/.test(v))coda=end==='c'?'k͡p\u031a':'ŋ͡m'}
      const stop=/^(p|t|c|ch)$/.test(end),tone=(stop?CHECKED:HANOI)[mark];
      if(!tone)fail('“'+part+'” ends in a stop, so it needs the tone mark of á or ạ');
      return (first===''&&medial?'':INITIALS[first])+medial+nucleus+coda+tone;
    }).join('.')].map(x=>write(read(x,'vi')));
  }
  // --- Russian -------------------------------------------------------------------------------------------------
  // The spelling shows every sound except stress, ё written as е, and consonants that stay hard before е in loans. Those come from a list.
  const RUSSIAN={б:'b',в:'v',г:'ɡ',д:'d',ж:'ʐ',з:'z',й:'j',к:'k',л:'l',м:'m',н:'n',п:'p',р:'r',с:'s',т:'t',ф:'f',х:'x',ц:'t͡s',ч:'t͡ɕ',ш:'ʂ',щ:'ɕː'},
    YER='ь', PAL='ʲ', RUS_PAIRS=[['b','p'],['d','t'],['ɡ','k'],['v','f'],['z','s'],['ʐ','ʂ'],['ɣ','x'],['d͡z','t͡s'],['d͡ʑ','t͡ɕ'],['ɖ͡ʐ','ʈ͡ʂ']],
    softens=s=>/^[bvɡdzklmnprstfxɣ]$/.test(s),
    deaf=s=>RUS_PAIRS.find(p=>p[0]===s)?.[1]??s, loudRu=s=>RUS_PAIRS.find(p=>p[1]===s)?.[0]??s,
    noise=s=>s==='ɕː'||RUS_PAIRS.some(p=>p.includes(s));
  // `main` is the number of the stressed vowel from 0, and `hard` those е that leave the consonant before them hard.
  function russianIpa(word,main,hard=[]){
    // Spellings that say something else.
    let w=word;
    const swap=(a,b)=>{w=w.replace(a,b)};
    swap(/^(ни|кое-)?что(?=$|бы$|б$|-)/,(m,p)=>(p??'')+'што'+m.slice((p??'').length+3));
    swap(/(коне|ску|наро|яи|скворе|пустя|пра|горчи)ч(?=н)/,(m,p)=>/^(пра|пустя)$/.test(p)&&!/^(праче|пустячн)/.test(m+w.slice(w.indexOf(m)+m.length))?m:p+'ш');
    if(!/(^|[^а-я])(мно|стро|доро|убо|поло|отло|стро|немно|недоро|пого|лого|пологого)го$|^(мно|немно|стро|доро|недоро|убо|поло|отло|нестро|задоро|втридоро|настро|ого|лого|эго|танго|манго|динго|фламинго|инкогнито|сого|того)го$|^(ого|лего|эго|лого|альтер-эго|сиего|индиго|карго|эмбарго|арго|танго|манго|динго|бинго|фламинго|гринго|его-го|чикаго|сантьяго|диего|лумбаго|вертиго|виго|того-сего)$/.test(w))swap(/([оеё])го(ся)?$/,'$1во$2');
    swap(/^(сегодня|сегодняшн|итого)/,m=>m.replace('г','в'));
    swap(/(лё|ле|мя)г(?=к|ч)/,'$1х');
    swap(/^(бог)$/,'бох');
    swap(/ст(?=н|л(?!ь?[еёа]?т?ь?$)л)/,'с');swap(/стн/,'сн');swap(/здн/,'зн');swap(/рдц/,'рц');swap(/рдч/,'рч');swap(/лнц/,'нц');swap(/([ну])вств/,'$1ств');swap(/равств/,'раств');swap(/нтск/,'нск');swap(/ндск/,'нск');swap(/стск/,'сск');swap(/(нт|нд)г/,'нг');swap(/стл(?=ив|ат)/,'сл');swap(/счаст/,'щаст');
    swap(/ться$/,'цца');swap(/тся$/,'цца');swap(/лся$/,'лса');
    // Letters to sounds. Vowels keep what comes before them: soft, hard or [j].
    const out=[];let v=-1;
    const HARD_V={а:'a',о:'o',у:'u',ы:'ɨ',э:'ɛ',и:'i',е:'e',ё:'o',ю:'u',я:'a'};
    for(let i=0;i<w.length;i++){
      const c=w[i],last=out.at(-1);
      if(c==='-')continue;
      if(c===YER){if(last&&softens(last.s)&&!(/^[bpvfm]$/.test(last.s)&&w[i+1]))last.soft=true;if(last)last.yer=true;continue}
      if(c==='ъ'){if(last)last.yer=true;continue}
      if(!(c in HARD_V)){out.push({s:RUSSIAN[c]??fail('“'+c+'” is not a Russian letter')});continue}
      v++;let q=HARD_V[c];
      const open=!last||last.v||last.yer||w[i-1]==='-';
      if(/[еёюя]/.test(c)){
        if(open)out.push({s:'j'});
        else if(softens(last.s)&&!(c==='е'&&hard.includes(v)))last.soft=true;
        else if(c==='е'&&!/^(t͡ɕ|ɕː|j)$/.test(last.s))q='ɛ';
      }else if(c==='и'){
        if(last&&last.yer&&w[i-1]===YER)out.push({s:'j'});
        else if(last&&!last.v&&!last.yer&&softens(last.s))last.soft=true;
        else if(last&&/^(ʐ|ʂ|t͡s)$/.test(last.s)||last?.yer)q='ɨ';
      }else if(c==='о'&&last?.yer)out.push({s:'j'});
      out.push({v:true,q,n:v,letter:c});
    }
    if(v<0)fail('A word needs a vowel');
    main=Math.min(main,v);
    // Neighbours. Repeated passes from the end, since each consonant follows the next one.
    const cons=i=>out[i]&&!out[i].v?out[i]:null;
    const merge=(i,s,twice)=>out.splice(i,2,...(twice?[{s},{s}]:[{s}]));
    for(let i=out.length-2;i>=0;i--){
      const a=cons(i),b=cons(i+1);if(!a||!b)continue;
      if(/^[szʂʐ]$/.test(a.s)&&!a.soft&&(b.s==='t͡ɕ'||b.s==='ɕː'))merge(i,'ɕː');
      else if(/^[sz]$/.test(a.s)&&/^[ʂʐ]$/.test(b.s))a.s=b.s;
      else if(/^[td]$/.test(a.s)&&b.s==='t͡ɕ')a.s='t',a.soft=false;
      else if(/^[td]$/.test(a.s)&&!a.yer&&b.s==='s'&&!b.soft)merge(i,'t͡s');
      else if(/^(t|d|t͡ɕ)$/.test(a.s)&&b.s==='ʂ'||/^[td]$/.test(a.s)&&b.s==='ʐ')merge(i,b.s==='ʂ'?'ʈ͡ʂ':'ɖ͡ʐ');
      else if(/^[td]$/.test(a.s)&&b.s==='t͡s')a.s='t',a.soft=false;
      else if(a.s==='t͡s'&&b.s==='t͡s')a.s='t';
    }
    // A long consonant is short beside another one and at the end of a word (Yanushevskaya & Bunčić 2015 for the first).
    for(let i=out.length-2;i>=0;i--){const a=cons(i),b=cons(i+1);if(a&&b&&a.s===b.s&&(!out[i+2]||cons(i+2)||cons(i-1))){b.soft||=a.soft;out.splice(i,1)}}
    // Voice: the last stop or fricative of a run decides, except v, which follows without deciding. The end of a word has none.
    for(let i=out.length-1;i>=0;i--){
      const a=cons(i);if(!a||!noise(a.s))continue;
      const b=cons(i+1);
      if(!out[i+1])a.s=deaf(a.s);
      else if(b&&noise(b.s)&&(b.s!=='v'))a.s=b.s===deaf(b.s)||b.s==='ɕː'?deaf(a.s):loudRu(a.s);
      else if(b&&b.s==='v'&&cons(i+2)&&noise(cons(i+2).s)&&cons(i+2).s===deaf(cons(i+2).s))a.s=deaf(a.s);
    }
    // Softness spreads back among consonants made with the tip of the tongue.
    for(let i=out.length-2;i>=0;i--){
      const a=cons(i),b=cons(i+1);if(!a||!b||a.soft)continue;
      if(/^[sz]$/.test(a.s)&&b.soft&&/^[tdnsz]$/.test(b.s)||a.s==='n'&&b.soft&&/^[tdn]$/.test(b.s)||/^[td]$/.test(a.s)&&b.soft&&/^[ntd]$/.test(b.s)||a.s==='n'&&/^(t͡ɕ|ɕː)$/.test(b.s))a.soft=true;
      else if(b.soft&&a.s===b.s&&softens(a.s))a.soft=true;
    }
    // Vowels. Without stress only [ɪ ɨ ʊ ɐ ə] are left. [ɐ] stands right before the stress, at the start of a word and before another vowel.
    const soft=t=>!!t&&(t.soft||/^(j|t͡ɕ|ɕː|d͡ʑ)$/.test(t.s));
    const tokens=out.map((t,i)=>{
      if(!t.v)return {s:t.s==='l'&&!t.soft?'ɫ':t.s+(t.soft?PAL:'')};
      const before=cons(i-1),after=cons(i+1),near=soft(before),between=near&&soft(after);let s=t.q;
      if(t.n===main||t.letter==='ё'){
        if(near)s=s==='o'?'ɵ':between?{a:'æ',u:'ʉ'}[s]??s:s;
        if(s==='e'&&!near&&before||s==='e'&&!before)s='ɛ';
        return {s,stress:t.n===main?1:2};
      }
      const end=!out[i+1],late=t.n>main,dark=x=>!!x?.v&&/^[ao]$/.test(x.q)&&x.n!==main;
      if(s==='u')s=between?'ʉ':'ʊ';
      // The endings -я, -ям, -ями, -ях and -ят keep a vowel like [ə] after a soft consonant.
      else if(near)s=late&&(/[ая]/.test(t.letter)&&(end||t.n===v&&/^[mxt]$/.test(after?.s??'')&&!after.soft||/[ая](ми|цца)$/.test(w)&&t.n===v-1))||t.letter==='о'?'ə':'ɪ';
      else if(s==='a'||s==='o')s=t.n===main-1||!i||!late&&(dark(out[i+1])||dark(out[i-1]))?'ɐ':/цат/.test(w)&&before?.s==='t͡s'?'ɨ':'ə';
      else if(s==='ɛ'||s==='e')s=!before?'ɪ':end&&/([лн]н|рд|н)це$/.test(word)?'ə':'ɨ';
      else if(s==='i')s='ɪ';
      return {s};
    });
    return write(syllables(tokens,'ru'));
  }
  // The list holds sorted words in blocks, one to a line. Each word gives how many letters it shares with the one before, the rest of
  // its letters, the numbers of the vowels that can be stressed, and after ! those of any е that leaves its consonant hard.
  const RU_SMALL='абвгдеёжзийклмнопрстуфхцчшщъыьэюя-', RU_CODE='abcdefghijklmnopqrstuvwxyzABCDEFG-', RU_FIRST=72;
  function russianEntry(word,dictionary){
    const blocks=dictionary.blocks??=dictionary.text.split('\n'),key=[...word].map(c=>RU_CODE[RU_SMALL.indexOf(c)]).join('');
    const headOf=b=>/^.([a-zA-G-]+)/.exec(b)[1];
    let lo=0,hi=blocks.length-1;
    while(lo<hi){const m=(lo+hi+1)>>1;if(headOf(blocks[m])<=key)lo=m;else hi=m-1}
    let last='';
    for(const [,n,rest,main,hard] of blocks[lo].matchAll(/([H-~])([a-zA-G-]*)([0-?]+)(?:!([0-?]+))?/g)){
      last=last.slice(0,n.charCodeAt(0)-RU_FIRST)+rest;
      if(last===key){const numbers=x=>[...x??''].map(c=>c.charCodeAt(0)-48);return {main:numbers(main),hard:numbers(hard)}}
    }
    return null;
  }
  // Every reading as {ipa, label}. The label is the spelling with its stress marked. `guess` says that the list lacks the word.
  function russian(word,dictionary){
    let w=word.trim().toLowerCase().normalize('NFC').replace(/[\u00b4\u02c8’]/g,"'").replace(/\u0301/g,"'");
    const marked=w.indexOf("'");
    if(marked>=0){if(w.indexOf("'",marked+1)>=0||!/[аеёиоуыэюя]/.test(w[marked-1]??''))fail('Put one stress mark, right after a vowel');w=w.replace("'",'')}
    if(!/^[а-яё]+(-[а-яё]+)*$/.test(w))fail('Use Russian letters only');
    if(/^[ьъ]/.test(w))fail('A word cannot begin with ь or ъ');
    const vowelsIn=x=>(x.match(/[аеёиоуыэюя]/g)??[]).length,total=vowelsIn(w);
    if(!total)fail('A word needs a vowel');
    if(!dictionary&&total>1&&marked<0&&!w.includes('ё'))fail('The Russian dictionary did not load. Put ’ after the stressed vowel');
    // ё is often printed as е, so those spellings are looked up too.
    const found=[],try1=x=>{const e=dictionary&&russianEntry(x,dictionary);if(e)found.push({w:x,...e})};
    try1(w);for(let i=0;i<w.length;i++)if(w[i]==='е')try1(w.slice(0,i)+'ё'+w.slice(i+1));
    const label=(x,n)=>{let k=-1;return total>1?[...x].map(c=>/[аеёиоуыэюя]/.test(c)&&++k===n&&c!=='ё'?c+'\u0301':c).join(''):x!==w?x:''};
    const all=[],put=(x,n,hard,guess)=>{const ipa=russianIpa(x,n,hard);if(!all.some(o=>o.ipa===ipa))all.push({ipa,label:label(x,n),...(guess&&{guess:true})})};
    if(marked>=0){const n=vowelsIn(w.slice(0,marked))-1;put(w,n,found.find(f=>f.w===w)?.hard)}
    else if(total===1&&!found.some(f=>f.w===w))put(w,0,[]);
    if(marked<0)for(const f of found)for(const n of f.main)put(f.w,n,f.hard);
    if(!all.length){
      // Not listed. ё has the stress. Otherwise every vowel could, and the one before the last comes first.
      const yo=w.split('').filter(c=>/[аеёиоуыэюя]/.test(c)).lastIndexOf('ё');
      if(yo>=0)put(w,yo,[]);else for(const n of [total-2,...Array(total).keys()])put(w,n,[],true);
    }
    return all;
  }
  // --- End of Russian
  function korean(word){
    if(/[a-z]/i.test(word))return [...new Set(hangul(word).flatMap(korean))];
    const w=word.normalize('NFC').replace(/[\s-]+/g,'');
    if(/\p{Script=Han}/u.test(w))fail('Type Korean in Hangul');
    const read1=()=>[...w].map(c=>{const i=c.charCodeAt(0)-0xac00;if(!(i>=0&&i<11172))fail('Use whole Hangul syllables, such as 한글');return {head:heads[Math.floor(i/588)],mid:mids[Math.floor(i%588/28)],tail:tails[i%28],as:c}});
    if(!w)fail('Type a word or its IPA');
    // Tensing after a nasal or ㄹ depends on the word, not the spelling [24, 26, 28]. `hard` gives that version.
    const say=hard=>{
      const list=read1();
      list.forEach((y,i)=>{
        const c=y.head!=='ㅇ';
        if(y.mid==='ㅢ'&&(c||i))y.mid='ㅣ'; // [5]
        if(y.mid==='ㅖ'&&c&&y.head!=='ㄹ')y.mid='ㅔ';
        if(/[ㅈㅉㅊ]/.test(y.head)&&/[ㅑㅕㅛㅠㅒ]/.test(y.mid))y.mid={'ㅑ':'ㅏ','ㅕ':'ㅓ','ㅛ':'ㅗ','ㅠ':'ㅜ','ㅒ':'ㅐ'}[y.mid]; // The consonant is already palatal.
      });
      for(let i=0;i<list.length;i++){
        const y=list[i],z=list[i+1];let t=y.tail;if(!t)continue;
        if(!z){y.tail=finalOf(t);continue}
        if(z.head==='ㅇ'){
          if(t==='ㅇ')continue;
          const [stay,move]=pairsOf[t]??['',t];
          if(move==='ㅎ'){y.tail='';if(stay)z.head=stay;continue} // [12.4]
          y.tail=stay;
          z.head=/[ㄷㅌ]/.test(move)&&z.mid==='ㅣ'?move==='ㄷ'?'ㅈ':'ㅊ':stay&&move==='ㅅ'?'ㅆ':move; // [13, 14, 17]
          continue;
        }
        const h=z.head;
        if('ㅎㄶㅀ'.includes(t)){ // [12]
          y.tail={'ㅎ':'','ㄶ':'ㄴ','ㅀ':'ㄹ'}[t];
          if(puffOf[h]){z.head=puffOf[h];continue}
          if(h==='ㅅ'){z.head='ㅆ';continue}
          if(t==='ㅎ')y.tail=h==='ㄴ'||h==='ㅁ'?'ㄴ':'ㄷ';
          t=y.tail;
        }else if(h==='ㅎ'){
          const [stay,move]=pairsOf[t]??['',t],m=/[ㅅㅆㅌㅊ]/.test(move)?'ㄷ':move==='ㅍ'?'ㅂ':/[ㄲㅋ]/.test(move)?'ㄱ':move;
          if(puffOf[m]){y.tail=stay;z.head=m==='ㄷ'&&z.mid==='ㅣ'&&move==='ㄷ'?'ㅊ':puffOf[m];continue}
        }
        // Verbs in ㄺ keep ㄹ before ㄱ [11]. 밟- and two compounds of 넓- keep ㅂ [10].
        let f=t==='ㄺ'&&h==='ㄱ'&&/^[게고거기]/.test(z.as)?'ㄹ':/^[밟]$/.test(y.as)||y.as==='넓'&&/^[죽둥]/.test(z.as)?'ㅂ':finalOf(t);
        if(/[ㄱㄷㅂ]/.test(f)&&tenseOf[h])z.head=tenseOf[h]; // [23]
        else if(('ㄵㄾㄺ'.includes(t)||t==='ㄼ'&&y.as!=='덟'||t==='ㄻ'&&y.as!=='삶')&&/[ㄱㄷㅅㅈ]/.test(h))z.head=tenseOf[h]; // [24, 25]
        else if(hard&&/[ㄴㄹㅁㅇ]/.test(f)&&tenseOf[h])z.head=tenseOf[h];
        if(h==='ㄹ'&&/[ㅁㅇㄱㅂㄷ]/.test(f))z.head='ㄴ'; // [19]
        if(/[ㄴㅁ]/.test(z.head)&&/[ㄱㄷㅂ]/.test(f))f={'ㄱ':'ㅇ','ㄷ':'ㄴ','ㅂ':'ㅁ'}[f]; // [18]
        if(f==='ㄴ'&&z.head==='ㄹ')f='ㄹ';else if(f==='ㄹ'&&z.head==='ㄴ')z.head='ㄹ'; // [20]
        y.tail=f;
      }
      return write(list.map((y,i)=>{
        const before=list[i-1],after=i&&(!before.tail||/[ㄴㄹㅁㅇ]/.test(before.tail)),front=/^[ij]|^wi/.test(hangulVowels[y.mid]);
        const o=voicedOf[y.head]?(after?voicedOf:plain)[y.head]:y.head==='ㅅ'?front?'ɕ':'s':y.head==='ㅆ'?(front?'ɕ':'s')+TENSE:y.head==='ㅎ'?after?'ɦ':front&&y.mid!=='ㅟ'?'ç':'h':y.head==='ㄹ'&&before?.tail==='ㄹ'?'l':others[y.head];
        // After ɕ the glide j is already there.
        const v=/^ɕ/.test(o)?hangulVowels[y.mid].replace(/^j/,''):hangulVowels[y.mid];
        return read(o+v+(y.tail?{'ㄱ':'k'+HELD,'ㄷ':'t'+HELD,'ㅂ':'p'+HELD,'ㄴ':'n','ㅁ':'m','ㅇ':'ŋ','ㄹ':'l'}[y.tail]:''),'ko')[0];
      }));
    };
    return [...new Set([say(false),say(true)])];
  }
  return {even,irish,tokPisin,haitian,tamil,nahuatl,basque,guarani,mongolian,dinka,mapudungun,triqui,armenian,armenianSounds,kabardian,nungon,tagalog,tagalogIpa,hadza,pitjantjatjara,kazakh,danish,japanesePhrase,joinParticles,chineseWords,fromNst,greenlandic,vietnamese,indonesian,indonesianIpa,mohawk,kiche,tashlhiyt,hindi,hindiIpa,hindiWrite,hawaiian,russian,russianIpa,thai,georgian,polish,swahili,xhosa,quechua,maori,yoruba,navajo,vowels,consonants,hums,isVowel,read,write,english,chinese,chineseWord,zhuyin,korean,hangul,spanish,portuguese,italian,italianBuild,italianCode,turkish,finnish,estonian,arabic,arabicWord,arabicBones,endingRule,french,german,germanForms,greek,greekLetters,japanese,japaneseWord,kanaOf,withFall,sameLength,fromArpa};
})();
if(typeof module!=='undefined')module.exports=Pronounce;

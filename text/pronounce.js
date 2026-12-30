'use strict';
// From spelling to IPA with syllables, for one word. Rules, sources and limits: docs/text.md
// General American English comes from the CMU dictionary, French from Lexique, and German from Wiktionary. Spanish, Greek and Japanese kana come from spelling rules.
const Pronounce=(()=>{
  const fail=m=>{throw new RangeError(m)};
  const vowels=[...'iyɯueøɤoɛœʌɔaɶɑɒɪʏʊæɨʉəɜɐɘɵɞ'];
  const consonants=['p͡f','β̞','ð̞','ɣ̞','ɰ̃','t͡ʃʰ','t͡sʰ','ʈ͡ʂʰ','t͡ɕʰ','t͡s','d͡z','t͡ʃ','d͡ʒ','ʈ͡ʂ','ɖ͡ʐ','t͡ɕ','d͡ʑ','pʰ','tʰ','kʰ',...'pbmtdnkɡŋɲɾrlʎɹjwɥɸβfvθðszʃʒʂʐçʝxɣχʁħʕhɦcɟɕʑɴʔ'];
  // Written without a mark, these count as one vowel that glides. Any vowel can also carry the mark ̯ on its second part.
  const pairs=['aɪ','aʊ','ɔɪ','eɪ','oʊ'], GLIDE='\u032f', NASAL='\u0303', QUIET='\u0325', LONG='ː', DROP='ꜜ';
  const isVowel=s=>vowels.includes(s.replace(/[\u0303\u0325]/,'')), soft={b:'β̞',d:'ð̞','ɡ':'ɣ̞'},
    bare=s=>Object.keys(soft).find(k=>soft[k]===s)??s.replace('ʰ','');
  // Consonants that may begin a syllable. A longer legal beginning wins.
  const set=text=>new Set(text.split(' '));
  const onsets={
    en:set('pl bl kl ɡl fl sl pɹ bɹ tɹ dɹ kɹ ɡɹ fɹ θɹ ʃɹ tw dw kw ɡw sw θw hw sp st sk sm sn sf pj bj kj fj vj mj hj spl spɹ stɹ skɹ skw spj skj'),
    es:set('pl bl kl ɡl fl pɾ bɾ tɾ dɾ kɾ ɡɾ fɾ'),
    // /s/ and a stop after a vowel are split, as in *rester*. At the start of a word anything goes.
    fr:set('pl bl kl ɡl fl vl pʁ bʁ tʁ dʁ kʁ ɡʁ fʁ vʁ'),
    // Pairs that begin Greek words, after palatals are read as velars.
    el:set('pl pɾ tɾ kl kɾ bl bɾ dɾ ɡl ɡɾ fl fɾ vl vɾ θl θɾ ðɾ ɣl ɣɾ xl xɾ pt kt ft xt fθ xθ sp st sk sf sx sθ sv sɣ sm sn sl sb sd sɡ ks ps pn kn mn ɣn vɣ vð ɣð θn xn tm spl spɾ stɾ skɾ skl sfɾ'),
    // As in French, /s/ and a stop are split after a vowel, as in *Kiste*.
    de:set('pl pʁ bl bʁ tʁ dʁ kl kʁ kn kv ɡl ɡʁ ɡn fl fʁ vʁ ʃl ʃʁ ʃm ʃn ʃv ʃp ʃt ʃpl ʃpʁ ʃtʁ t͡sv p͡fl p͡fʁ tw kw sw')
  };
  const velar={c:'k','ɟ':'ɡ','ç':'x','ʝ':'ɣ','ʎ':'l','ɲ':'n',z:'s'};
  const legal=(list,lang)=>{
    // A Japanese beat starts with one consonant, or a consonant and j. What is left over closes the syllable before.
    if(lang==='ja')return !list.length||!/^(ŋ|ɴ|ɰ̃)$/.test(list[0].normalize('NFC'))&&(list.length===1||list.length===2&&list[1]==='j');
    let s=list.map(bare);
    if(lang==='fr')s=s.map(c=>c==='χ'?'ʁ':c);
    if(lang==='el'&&s.length>1){
      // A palatal that comes from i, as in [matça], can follow any beginning.
      if(/^[çʝ]$/.test(s.at(-1))&&!/[ŋɲ]/.test(s.at(-2))||s.at(-1)==='ɲ'&&s.at(-2)==='m')return legal(s.slice(0,-1),lang);
      s=s.map(c=>velar[c]??c);
    }
    if(!s.length)return true;
    if(s.length===1)return s[0]!=='ŋ'&&!(lang==='de'&&s[0]==='x')&&!(lang==='en'&&s[0]==='ʒ');
    // In Spanish, French and German a glide can follow any beginning.
    if((lang==='es'||lang==='fr'||lang==='de')&&/^[jwɥ]$/.test(s.at(-1)))return legal(s.slice(0,-1),lang)&&!/^[jwɥ]$/.test(s.at(-2));
    return onsets[lang].has(s.join(''));
  };
  // Tokens: {s} for a consonant, {s, glide, stress} for a vowel. Fills syllables around each vowel.
  function syllables(tokens,lang){
    const out=[];let waiting=[];
    for(const t of tokens){
      if(!isVowel(t.s)){waiting.push(t.s);continue}
      let cut=0;
      if(out.length){while(!legal(waiting.slice(cut),lang))cut++;out.at(-1).coda.push(...waiting.slice(0,cut))}
      out.push({onset:waiting.slice(cut),nucleus:t.glide?[t.s,t.glide]:[t.s],coda:[],stress:t.stress??0,...(t.long&&{long:true}),...(t.drop&&{drop:true})});waiting=[];
    }
    if(!out.length)fail('A word needs a vowel');
    out.at(-1).coda.push(...waiting);
    return out;
  }
  const mark=['','ˈ','ˌ'];
  const write=list=>list.map((y,i)=>(list.length>1&&mark[y.stress]||(i?'.':''))+y.onset.join('')+
    y.nucleus[0]+(y.drop?DROP:'')+(y.long?LONG:'')+(y.nucleus[1]?y.nucleus[1]+(!y.long&&pairs.includes(y.nucleus.join(''))?'':GLIDE):'')+y.coda.join('')).join('');
  // Read IPA. Dots and stress marks set the syllables. Without them the rules above do.
  function read(text,lang='en'){
    let s=text.normalize('NFD').trim().replace(/^[[/]|[\]/]$/g,'').replace(/g/g,'ɡ').replace(/['’]/g,'ˈ').replace(/↓/g,DROP)
      .replace(/ʧ/g,'t͡ʃ').replace(/ʤ/g,'d͡ʒ').replace(/tʃ/g,'t͡ʃ').replace(/dʒ/g,'d͡ʒ');
    if(!s)fail('Type a word or its IPA');
    if(/\s/.test(s))fail('One word at a time');
    const pieces=[[]],stress=[0];
    while(s){
      const m='ˈˌ'.indexOf(s[0]);
      if(m>=0||s[0]==='.'){if(pieces.at(-1).length){pieces.push([]);stress.push(0)}if(m>=0)stress[stress.length-1]=m+1;s=s.slice(1);continue}
      const c=consonants.find(c=>s.startsWith(c.normalize('NFD')))??vowels.find(v=>s.startsWith(v));
      if(!c&&(s[0]===LONG||s[0]===DROP))fail(lang==='ja'?'The marks ː and ꜜ go after a vowel':s[0]===LONG&&lang==='de'?'The mark ː goes after a vowel':'Length marks work only in German and Japanese for now, and pitch marks only in Japanese');
      if(c==='ɰ̃'.normalize('NFC')&&lang!=='ja')fail('No gestures yet for “ɰ̃” outside Japanese');
      if(!c)fail('No gestures yet for “'+s.match(/^.\p{M}*/u)[0]+'”');
      s=s.slice(c.normalize('NFD').length);
      const t={s:c};if(isVowel(c)&&s[0]===NASAL){t.s+=NASAL;s=s.slice(1)}
      // In Japanese a vowel can be voiceless or long, and pitch can fall after its first beat.
      if(lang==='ja'&&isVowel(c)){
        if(s[0]===QUIET){t.s+=QUIET;s=s.slice(1)}
        for(;s[0]===LONG||s[0]===DROP;s=s.slice(1))t[s[0]===LONG?'long':'drop']=true;
      }
      if(lang==='de'&&isVowel(c)&&s[0]===LONG){t.long=true;s=s.slice(1)}
      const next=s[0];
      if(isVowel(c)&&next&&isVowel(next)&&(s[1]===GLIDE||!t.long&&pairs.includes(c+next))){t.glide=next;s=s.slice(s[1]===GLIDE?2:1)}
      pieces.at(-1).push(t);
    }
    const out=pieces.filter(p=>p.length).flatMap((p,i)=>{const y=syllables(p,lang);y[0].stress=stress[i];return y});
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
  function greek(word){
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
  function japanese(word){
    const w=[...word.normalize('NFKC').normalize('NFC')].map(c=>c>='ァ'&&c<='ヶ'?String.fromCharCode(c.charCodeAt(0)-0x60):/[\\'’↓]/.test(c)?DROP:c);
    if(w.some(c=>/\p{Script=Han}/u.test(c)))fail('Type Japanese in kana. Kanji need a dictionary');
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
  return {vowels,consonants,isVowel,read,write,english,spanish,french,german,germanForms,greek,japanese,fromArpa};
})();
if(typeof module!=='undefined')module.exports=Pronounce;

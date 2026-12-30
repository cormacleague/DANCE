'use strict';
// From spelling to IPA with syllables, for one word. Rules, sources and limits: docs/text.md
// General American English comes from the CMU dictionary. Latin American Spanish comes from spelling rules.
const Pronounce=(()=>{
  const fail=m=>{throw new RangeError(m)};
  const vowels=[...'iyɯueøɤoɛœʌɔaɶɑɒɪʏʊæɨʉəɜɐɘɵɞ'];
  const consonants=['β̞','ð̞','ɣ̞','t͡ʃʰ','t͡sʰ','ʈ͡ʂʰ','t͡s','d͡z','t͡ʃ','d͡ʒ','ʈ͡ʂ','ɖ͡ʐ','pʰ','tʰ','kʰ',...'pbmtdnkɡŋɲɾrlɹjwɸβfvθðszʃʒʂʐçʝxɣχʁħʕhɦ'];
  // Written without a mark, these count as one vowel that glides. Any vowel can also carry the mark ̯ on its second part.
  const pairs=['aɪ','aʊ','ɔɪ','eɪ','oʊ'], GLIDE='\u032f';
  const isVowel=s=>vowels.includes(s), soft={b:'β̞',d:'ð̞','ɡ':'ɣ̞'},
    bare=s=>Object.keys(soft).find(k=>soft[k]===s)??s.replace('ʰ','');
  // Consonants that may begin a syllable. A longer legal beginning wins.
  const set=text=>new Set(text.split(' '));
  const onsets={
    en:set('pl bl kl ɡl fl sl pɹ bɹ tɹ dɹ kɹ ɡɹ fɹ θɹ ʃɹ tw dw kw ɡw sw θw hw sp st sk sm sn sf pj bj kj fj vj mj hj spl spɹ stɹ skɹ skw spj skj'),
    es:set('pl bl kl ɡl fl pɾ bɾ tɾ dɾ kɾ ɡɾ fɾ')
  };
  const legal=(list,lang)=>{
    const s=list.map(bare);
    if(!s.length)return true;
    if(s.length===1)return s[0]!=='ŋ'&&!(lang==='en'&&s[0]==='ʒ');
    // In Spanish a glide can follow any beginning.
    if(lang==='es'&&/^[jw]$/.test(s.at(-1)))return legal(s.slice(0,-1),lang)&&!/^[jw]$/.test(s.at(-2));
    return onsets[lang].has(s.join(''));
  };
  // Tokens: {s} for a consonant, {s, glide, stress} for a vowel. Fills syllables around each vowel.
  function syllables(tokens,lang){
    const out=[];let waiting=[];
    for(const t of tokens){
      if(!isVowel(t.s)){waiting.push(t.s);continue}
      let cut=0;
      if(out.length){while(!legal(waiting.slice(cut),lang))cut++;out.at(-1).coda.push(...waiting.slice(0,cut))}
      out.push({onset:waiting.slice(cut),nucleus:t.glide?[t.s,t.glide]:[t.s],coda:[],stress:t.stress??0});waiting=[];
    }
    if(!out.length)fail('A word needs a vowel');
    out.at(-1).coda.push(...waiting);
    return out;
  }
  const mark=['','ˈ','ˌ'];
  const write=list=>list.map((y,i)=>(list.length>1&&mark[y.stress]||(i?'.':''))+y.onset.join('')+
    y.nucleus.join('')+(y.nucleus[1]&&!pairs.includes(y.nucleus.join(''))?GLIDE:'')+y.coda.join('')).join('');
  // Read IPA. Dots and stress marks set the syllables. Without them the rules above do.
  function read(text,lang='en'){
    let s=text.normalize('NFD').replace(/c\u0327/g,'ç').trim().replace(/^[[/]|[\]/]$/g,'').replace(/g/g,'ɡ').replace(/['’]/g,'ˈ')
      .replace(/ʧ/g,'t͡ʃ').replace(/ʤ/g,'d͡ʒ').replace(/tʃ/g,'t͡ʃ').replace(/dʒ/g,'d͡ʒ');
    if(!s)fail('Type a word or its IPA');
    if(/\s/.test(s))fail('One word at a time');
    const pieces=[[]],stress=[0];
    while(s){
      const m='ˈˌ'.indexOf(s[0]);
      if(m>=0||s[0]==='.'){if(pieces.at(-1).length){pieces.push([]);stress.push(0)}if(m>=0)stress[stress.length-1]=m+1;s=s.slice(1);continue}
      const c=consonants.find(c=>s.startsWith(c.normalize('NFD')))??vowels.find(v=>s.startsWith(v));
      if(!c)fail('No gestures yet for “'+s.match(/^.\p{M}*/u)[0]+'”');
      s=s.slice(c.normalize('NFD').length);
      const t={s:c},next=s[0];
      if(isVowel(c)&&next&&isVowel(next)&&(s[1]===GLIDE||pairs.includes(c+next))){t.glide=next;s=s.slice(s[1]===GLIDE?2:1)}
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
  return {vowels,consonants,isVowel,read,write,english,spanish,fromArpa};
})();
if(typeof module!=='undefined')module.exports=Pronounce;

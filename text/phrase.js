'use strict';
// Model PHRASE/1. Phrases, boundaries and focus for Korean and French, on top of WORD/5.
// Sources, fits, and what we chose ourselves: docs/prosody.md
const Phrases=(()=>{
  const node=typeof module!=='undefined';
  const P=node?require('./pronounce.js'):Pronounce, W=node?require('./plan.js'):WordPlan;
  const MODEL='PHRASE/1', LONGEST=6000, MOST=14;
  const fail=m=>{throw new RangeError(m)};
  // Lengths are ratios to a syllable with nothing special about it. Pitch is in semitones from the speaker's middle.
  const LENGTH={
    // Ends of phrases: Jun & Fougeron (2000, Figure 10.5), three speakers, 150, 203 and 312 ms. Read by eye.
    // Focus: Dohen & Loevenbruck (2004), one man. The syllable before the focus is longer too.
    fr:{pace:1.35,accentual:1.35,intonational:2.08,focus:[1.34,1.34,1.34],before:1.2,after:1},
    // Vowels before a big boundary last twice as long (reviewed in Jun 2014), and small ones add nothing (K-ToBI).
    // Focus: Jeon & Nolan (2017), four speakers, first, inner and last syllables. After it: Jun & Lee (1998, Table 5), mean of five.
    ko:{pace:1.25,accentual:1,intonational:1.5,focus:[1.27,1.14,1.25],before:1,after:.94}};
  // `raise` is what focus adds to the peak. Korean: Jun & Lee (1998, Figure 1), mean of five speakers, by eye, 3.9 semitones. The value
  // here is smaller because a neutral peak does not quite reach its target. French: 20%, Dohen & Loevenbruck.
  // `step`: how high each later peak of a sentence stands above the low level, as a share of the one before. Korean: the same figure, median.
  // `hush`: what French peaks before the focus lose, 17.3%. The other sizes are ours.
  const PITCH={
    fr:{low:-2,first:2,high:3,step:.8,end:-5,rise:5,raise:3.2,hush:-3.3},
    ko:{low:-2,start:2,high:3.5,step:.45,end:-5,rise:5,raise:2.8,hush:0}};
  // The last French syllable already lasts 400 ms on its own clock, against 333 for the others.
  const LAST={fr:333/400,ko:1/1.5};
  const names={0:'none',1:'accentual phrase',2:'intonational phrase'};
  // French words that lean on the next one. The list is ours.
  const lean=new Set("le la les un une des du de au aux ce cet cette ces mon ma mes ton ta tes son sa ses notre nos votre vos leur leurs je tu il elle on nous vous ils elles ne se me te en dans sur sous par pour avec sans et ou à chez a ont est sont".split(' '));
  const guess=(words,lang)=>words.slice(1).map((_,i)=>lang==='ko'?1:lean.has(words[i].toLowerCase())?0:1);
  const isV=y=>y.onset.length===0;
  // Sentences to start from. The French ones and the first Korean one follow the studies above. The rest are ours.
  const EXAMPLES={
    fr:[{words:['Romain','ranima','la','jolie','maman'],sounds:['ʁɔ.mɛ̃','ʁa.ni.ma','la','ʒɔ.li','ma.mɑ̃'],breaks:[1,1,0,0],means:'Romain revived the pretty mom'},
      {words:['Marion','mangera','des','bananes'],sounds:['ma.ʁjɔ̃','mɑ̃.ʒʁa','de','ba.nan'],breaks:[1,1,0],means:'Marion will eat some bananas'},
      {words:['Les','loups','suivaient','Marilou'],sounds:['le','lu','sɥi.vɛ','ma.ʁi.lu'],breaks:[0,1,1],means:'The wolves followed Marilou'}],
    ko:[{words:['미라네가','바나나를','먹어요'],breaks:[1,1],means:'Mira’s family eats bananas'},
      {words:['민수가','내일','서울에','가요'],breaks:[1,1,1],means:'Minsu goes to Seoul tomorrow'},
      {words:['할머니가','떡볶이를','사요'],breaks:[1,1],means:'Grandmother buys tteokbokki'}]};
  // Split what someone typed. A question mark at the end asks a question.
  const split=text=>{const t=text.normalize('NFC').trim(),question=/\?\s*$/.test(t);return {question,words:t.replace(/[.,;:!?…«»“”"]/g,' ').split(/\s+/).filter(Boolean)}};
  // IPA for French words, one by one. Short forms such as l’ lend their consonant to the next word.
  function frenchSounds(words,dictionary){
    return words.map(w=>{
      const whole=P.french(w,dictionary)[0];if(whole)return whole;
      const m=/^(qu|[ldjnstmc])['’](.+)$/i.exec(w),rest=m&&P.french(m[2],dictionary)[0];
      if(!rest)fail('“'+w+'” is not in the French dictionary');
      const list=P.read(rest,'fr');list[0].onset.unshift({j:'ʒ',c:'s',qu:'k'}[m[1].toLowerCase()]??m[1].toLowerCase());return P.write(list);
    });
  }
  // The highest voiced pitch of a word. Pitch is often still falling from the word before when a word begins, so if the first tone
  // is lower and another one follows, only what comes after that fall counts.
  function peak({owner,starts,tones},word,tune,voiced){
    const first=owner.indexOf(word),last=owner.lastIndexOf(word),own=tones.filter(t=>t.syllable>=first&&t.syllable<=last);
    let from=Math.round(starts[first]),high=-Infinity;
    if(own.length>1&&own[0].syllable===first&&own[0].target<tune[from]){let low=from;for(let t=from;t<starts[own[1].syllable+(own[1].syllable===first?1:0)];t++)if(tune[t]<tune[low])low=t;from=low}
    for(let t=from;t<starts[last+1];t++)if(voiced[t])high=Math.max(high,tune[t]);
    return high;
  }
  // words: spellings. sounds: IPA for each French word. breaks: 0, 1 or 2 after each word but the last. focus: a word or null.
  function plan({lang,words,sounds,breaks,focus=null,question=false,after='join'}){
    if(!LENGTH[lang])fail('No phrases yet for this language');
    const n=words.length;if(!n)fail('Type a sentence first');
    const B=[...(breaks??guess(words,lang)).slice(0,n-1),2],T=LENGTH[lang],Q=PITCH[lang];
    if(B.length!==n||B.some(b=>![0,1,2].includes(b)))fail('Invalid boundaries');
    if(focus!==null&&!(Number.isInteger(focus)&&focus>=0&&focus<n))fail('Invalid focus');
    // A focused word starts a phrase of its own. In Korean the words after it can join that phrase.
    // French articles and other small words stay with it.
    let begin=focus??0;
    if(lang==='fr')while(begin>0&&!B[begin-1]&&lean.has(words[begin-1].toLowerCase()))begin--;
    if(begin)B[begin-1]=Math.max(1,B[begin-1]);
    let reach=n; // First word after the focus that belongs to another sentence melody.
    if(focus!==null){reach=focus+1;while(reach<n&&B[reach-1]!==2)reach++;if(lang==='ko'&&after==='join')for(let i=focus;i<reach-1;i++)B[i]=0}
    // Sounds. Korean rules, such as voicing between vowels, work inside an accentual phrase (Jun 1993, in K-ToBI).
    let syllables=[],owner=[];
    if(lang==='ko')for(let i=0;i<n;){
      let j=i;while(B[j]===0)j++;
      const chars=words.slice(i,j+1).map(w=>w.normalize('NFC')),list=P.read(P.korean(chars.join(''))[0],'ko');
      chars.forEach((w,k)=>{for(const _ of w)owner.push(i+k)});
      if(list.length!==chars.join('').length)fail('Use whole Hangul syllables');
      syllables.push(...list);i=j+1;
    }else words.forEach((w,i)=>{
      const list=P.read(sounds[i],lang);
      // A last consonant moves to a word that starts with a vowel, unless a big boundary comes between.
      const prior=syllables.at(-1);
      if(prior&&B[i-1]!==2&&isV(list[0])&&prior.coda.length)list[0].onset=[prior.coda.pop()];
      syllables.push(...list);for(const _ of list)owner.push(i);
    });
    const m=syllables.length;if(m>MOST)fail('This sentence has '+m+' syllables. The limit is '+MOST);
    const first=i=>owner.indexOf(i),last=i=>owner.lastIndexOf(i);
    // Phrases as runs of syllables.
    const phrases=[];let from=0;
    for(let i=0;i<n;i++)if(B[i]){phrases.push({from,to:last(i),word:owner[from],end:B[i]});from=last(i)+1}
    // Lengths.
    const slow=Array(m).fill(1),stretch=Array(m).fill(1),of=focus===null?[-1,-1]:[first(focus),last(focus)];
    phrases.forEach(p=>{stretch[p.to]=T[p.end===2?'intonational':'accentual']});
    stretch[m-1]*=LAST[lang];
    if(focus!==null){
      for(let k=of[0];k<=of[1];k++)slow[k]=T.focus[k===of[0]?0:k===of[1]?2:1];
      if(begin)slow[first(begin)-1]*=T.before;
      for(let k=of[1]+1;k<m&&owner[k]<reach;k++)slow[k]*=T.after;
    }
    // Pitch. Tones are listed by syllable. A later one on the same syllable replaces the one before.
    const tones=[],put=(k,name,target,lag=0)=>{const old=tones.findIndex(t=>t.syllable===k&&!lag&&!t.lag);if(old>=0)tones.splice(old,1);tones.push({syllable:k,name,target,lag})};
    let place=0; // Phrases since the last big boundary.
    phrases.forEach((p,at)=>{
      const {from:a,to:z}=p,len=z-a+1,end=p.end===2,final=z===m-1,asks=final&&question;
      const height=(v,extra=0)=>Q.low+(v-Q.low)*Q.step**place+extra,mine=focus!==null&&of[0]>=a&&of[0]<=z,tail=focus!==null&&a>of[1]&&owner[a]<reach,quiet=focus!==null&&!mine&&z<of[0];
      const extra=mine?Q.raise:quiet?Q.hush:0,close=()=>end&&put(z,asks||!final?'H%':'L%',asks?Q.rise:final?Q.end:Q.rise-1,final&&!asks&&len>1&&lang==='ko'?mine&&len===2?150:60:0);
      if(tail&&(lang==='fr'||after==='join')){ // After the focus pitch stays flat, high in a French question.
        close();
      }else if(lang==='ko'){
        const strong=/[ʰ\u0348]|^[sɕhç]/.test(syllables[a].onset[0]??'');
        put(a,strong?'H':'L',strong?height(Q.start,extra):Q.low);
        if(len>3||end&&(len>2||len===2&&!asks)||len===3&&mine)put(a+1,'H',height(Q.high,extra));
        // The low between two highs, or the low level after the focused word.
        const down=mine&&of[1]<z?of[1]+1:len>3?Math.max(a+2,Math.min(z-1,a+Math.ceil(len/2))):0;
        if(down&&down<z||down&&mine)put(down,'L',mine&&!asks?Math.min(Q.low-1,Q.low):Q.low);
        if(end)close();else if(!(mine&&of[1]<z))put(z,'H',height(Q.high,extra));
      }else{
        const content=(()=>{for(let k=a;k<=z;k++)if(!lean.has(words[owner[k]].toLowerCase()))return k;return a})();
        if(mine){
          const top=asks?of[1]:of[0]; // In a question the peak comes at the end of the word.
          if(top>a)put(a,'L',Q.low);
          put(top,'Hf',Q.first+(Q.high-Q.first)*(asks?1:0)+Q.raise);
          if(of[1]<z||!end&&at+1<phrases.length&&owner[z+1]<reach){const k=of[1]+1;if(k<m)put(k,asks||question?'M':'L',question?Q.first:Q.end)}
          if(end)close();
        }else{
          const early=len>3||final&&len>1&&!asks;
          if(!(early&&content===a))put(a,'L',Q.low);
          if(early&&content<z)put(content,'Hi',height(Q.first,extra));
          if(early&&content<z-1)put(z-1,'L',Q.low);
          if(end)close();else put(z,'H*',height(Q.high,extra));
        }
      }
      place=end?0:place+1;
    });
    tones.sort((x,y)=>x.syllable-y.syllable||x.lag-y.lag);
    const options={pace:T.pace,slow,stretch,tones,ready:tones[0].name==='Hf'?0:tones[0].target,longest:LONGEST};
    const made=W.graph(syllables,words.join(' '),lang,{phrase:options});
    return {...made,model:MODEL,lang,words,breaks:B.slice(0,-1),focus,question,after,ipa:syllables.map(y=>P.write([y])),owner,phrases,options,tones,
      text:phrases.map(p=>P.write(syllables.slice(p.from,p.to+1))+(p.end===2?' ‖':' |')).join(' ')};
  }
  return {MODEL,LONGEST,MOST,LENGTH,PITCH,EXAMPLES,names,lean,guess,split,frenchSounds,peak,plan};
})();
if(typeof module!=='undefined')module.exports=Phrases;

'use strict';
// Labels in the style of ToBI (Tones and Break Indices) for a planned phrase from text/phrase.js. They describe the targets that the model
// was given, not a recording. Each language has its own system, and the labels follow the prosody, not the words.
// Sources and every choice: docs/prosody.md
const Tobi=(()=>{
  const cite=(text,url)=>({text,url}),
    EN=cite('Beckman, Hirschberg, and Shattuck-Hufnagel, 2005','https://www.cs.columbia.edu/speech/PaperFiles/2004/BeckHirschShattuckToBI.pdf'),
    ES=cite('Estebas-Vilaplana and Prieto, 2008','https://clt.uab.cat/publicacions_clt/reports/pdf/GGT-08-03.pdf'),
    GAL=cite('Pérez Castillejo and de la Fuente Iglesias, 2024','https://doi.org/10.3390/languages9020057'),
    EL=cite('Arvaniti and Baltazani, 2005','https://ora.ox.ac.uk/objects/uuid:18ed537e-ffe8-4964-9146-8e3ed3ab86a3'),
    DE=cite('Grice and Baumann, 2002','https://ifl.phil-fak.uni-koeln.de/sites/linguistik/Phonetik/pdf-publications/2002/Grice_Baumann-Deutsche_Intonation_und_GToBI_2002.pdf'),
    DB=cite('Baumann, Grice, and Benzmüller, 2001','https://www.cs.columbia.edu/~julia/papers/baumannetal.pdf'),
    FR=cite('Delais-Roussarie and others, 2015','https://sunahjun.humspace.ucla.edu/pdf/FrenchToBI2014.pdf'),
    KO=cite('Jun, 2000','https://sunahjun.humspace.ucla.edu/ktobi/K-tobi.html'),
    JA=cite('Maekawa and others, 2002','https://doi.org/10.21437/ICSLP.2002-468'),
    ZH=cite('Peng and others, 2005','https://www.ling.sinica.edu.tw/upload/researcher_manager_result/303aeaeb1934d126ef600bb0ba44c096.pdf'),
    JUN=cite('Jun, 2022','https://sunahjun.humspace.ucla.edu/pdf/J54-ToBI%20Ch04%20ToBI%20and%20commentary-MIT%20Press2022.pdf');
  // `marks`: the number for no boundary, a small one, a big one and the end of the sentence. `close`: after a small word that leans on the next one.
  const SYSTEMS={
    en:{name:'MAE_ToBI',of:'English',cites:[EN],marks:[1,3,4,4],close:0,note:'Made for Mainstream American English. The number 2 is kept for cases where pitch and timing disagree, so it does not appear here.'},
    es:{name:'Sp_ToBI',of:'Spanish',cites:[ES],marks:[1,3,4,4],close:0,note:'The revision of 2008, based on speech from Madrid, Seville, and Mexico City. It describes two sizes of phrase but gives no numbers, so the numbers here are the English ones.'},
    el:{name:'GRToBI',of:'Greek',cites:[EL],marks:[1,2,3,3],close:0,note:'For Standard Greek, as spoken in Athens.'},
    de:{name:'GToBI',of:'German',cites:[DE,DB],marks:[1,3,4,4],note:'For Standard German. Its labelers write only 3 and 4, which follow from the tones. The 1 is the English number for an ordinary boundary.'},
    fr:{name:'F_ToBI',of:'French',cites:[FR],marks:[1,2,4,4],close:0,note:'The number 3 is for a middle size of phrase, which this lab does not have.'},
    ko:{name:'K-ToBI',of:'Korean',cites:[KO],marks:[1,2,3,3],note:'For Seoul Korean. These are the labels of its phonetic tier, which show what pitch does on each syllable.'},
    ja:{name:'J_ToBI',of:'Japanese',cites:[JA,JUN],marks:[1,2,3,3],note:'For Tokyo Japanese. The extended version, X-JToBI, writes A for the fall.'},
    zh:{name:'Pan-Mandarin ToBI',of:'Chinese',cites:[ZH],marks:[1,2,4,5],note:'An early proposal, and Chinese has no single standard. The tone of each syllable is part of its word and has a place of its own, so only what the sentence adds stands here.'}};
  const BREAKS={
    en:['A close link. A small word leans on the next one.','An ordinary boundary between words.','The end of an intermediate phrase, the small group.','The end of an intonational phrase, the big group.'],
    el:['A close link. A small word forms one unit with its neighbor.','An ordinary boundary between words.','The end of an intermediate phrase, the small group.','The end of an intonational phrase, the big group.'],
    de:['','An ordinary boundary between words.','The end of an intermediate phrase, the small group.','The end of an intonational phrase, the big group.'],
    fr:['A close link, as between an article and its noun.','A boundary between words inside a small group.','The end of an accentual phrase, the small group.','The end of an intonational phrase, the big group.'],
    ko:['','A boundary between words inside a small group.','The end of an accentual phrase, the small group. No pause is felt.','The end of an intonational phrase, the big group. A pause is felt, even if it is only a longer last syllable.'],
    ja:['','A boundary between words inside a small group.','The end of an accentual phrase, the small group.','The end of an intonational phrase, the big group.'],
    zh:['','An ordinary boundary between syllables or words.','The end of a minor phrase, without a pause.','The end of a breath group, where pitch starts afresh.','The end of a whole group of phrases, normally with a long pause. The guide’s own examples end with this number.']};
  BREAKS.es=BREAKS.en;
  function breaks(plan,own){
    const S=SYSTEMS[own],last=plan.words.length-1;
    return plan.words.map((word,i)=>{
      const b=i===last?3:plan.breaks[i],small=j=>plan.leans?.[j]&&j!==plan.focus,
        // A Greek small word at the end of a group, such as μου, goes with the word before it.
        back=own==='el'&&i<last&&small(i+1)&&(i+1===last||plan.breaks[i+1]),close=!b&&S.close!==undefined&&(small(i)||back);
      return {word:i,label:String(close?S.close:S.marks[b]),why:BREAKS[own][close?0:b===3&&BREAKS[own].length<5?3:b+1],cites:S.cites};
    });
  }
  function tones(plan,own){
    const S=SYSTEMS[own],out=[],m=plan.ipa.length,{focus,question,owner}=plan;
    const put=(syllable,edge,label,why,cites=S.cites)=>out.push({syllable,edge,label,why,cites});
    if(own==='zh'){
      // The model moves the tones of whole stretches. These labels stand where each stretch begins.
      if(question)put(0,'start','%q-raise','The whole question is higher.');
      for(const p of plan.phrases)if(!question&&(!p.from||plan.phrases.find(x=>x.to===p.from-1).end===2))put(p.from,'start','%reset','Pitch starts afresh here. Within the phrase, high tones come down after a low tone.');
      if(focus!==null){
        put(owner.indexOf(focus),'start','%e-prom','Focus begins. The tones spread, high ones higher and low ones lower.');
        const next=owner.lastIndexOf(focus)+1;
        if(next<m&&plan.phrases.find(p=>p.end===2&&p.to>=next-1).to>=next)put(next,'start','%compressed','After the focus the tones have less room, and the high ones are lower.');
      }
      return out;
    }
    const mineIn=(a,z)=>focus!==null&&owner.indexOf(focus)>=a&&owner.indexOf(focus)<=z;
    plan.phrases.forEach((p,at)=>{
      const {from:a,to:z}=p,end=p.end===2,final=z===m-1,asks=final&&question,list=plan.tones.filter(t=>t.syllable>=a&&t.syllable<=z),named=(...n)=>list.filter(t=>n.includes(t.name));
      const starts=!at||plan.phrases[at-1].end===2;
      if(own==='en'||own==='es'){
        const accents=named('H*','L*','L+H*'),main=accents.at(-1),dips=main&&list.some(t=>t.name==='L-'&&t.syllable>main.syllable);
        for(const t of accents){
          const k=t.syllable,mine=owner[k]===focus;
          if(own==='en'){
            if(t.name==='L+H*')put(k,'mid','L+H*','The peak of the word in focus, reached by a steep rise. Whether this differs in kind from H*, or only in size, is disputed.');
            else if(t.name==='L*')put(k,'mid','L*','A stressed syllable with low pitch. The question rises from here.');
            else put(k,'mid','H*','A peak of pitch on a stressed syllable.');
          }else if(t!==main){
            const late=list.some(x=>x.name==='H'&&x.syllable===k+1);
            put(k,'mid',late?'L+>H*':'L+H*',late?'Pitch rises in the stressed syllable and peaks in the next one. A newer study writes L+<H*.':'Pitch rises and peaks inside the stressed syllable, because the next stress follows at once.',late?[ES,GAL]:[ES]);
          }else if(t.name==='L*')put(k,'mid','L*','A stressed syllable with low pitch, usual in a neutral question.');
          else if(mine)put(k,'mid','L+H*','The peak of the word in focus, inside the stressed syllable.');
          else{
            const rises=list.filter(x=>x.syllable<k).at(-1)?.name==='L'; // Up from a low point, and not from another peak.
            put(k,'mid',rises?'L+H*':'H*','The last peak of the phrase, inside the stressed syllable'+(rises?', after a rise':'')+'. For a neutral statement the guide has low pitch here, L*. This model follows an older description that keeps a peak.');
          }
        }
        if(own==='en'){
          if(asks)put(z,'end','H-H%','The small group ends high, and the big one higher still, as in a yes-no question.');
          else if(final)put(z,'end','L-L%','Pitch falls after the last peak and ends low, as in a statement.');
          else if(end)put(z,'end','L-H%','Pitch falls after the last peak and rises at the end. More is to come.');
          else put(z,'end','H-','The small group ends high, so more is to come.'+(dips?' Before that the model dips a little, which this label does not show.':''));
        }else if(asks)put(z,'end',dips&&main.name!=='L*'?'LH%':'HH%',dips&&main.name!=='L*'?'After the peak, pitch falls and then rises at the end.':'A high rise at the end, usual in a neutral question.');
        else if(final)put(z,'end','L%','The sentence ends low.');
        else if(end)put(z,'end',dips?'LH%':'H%',dips?'Pitch falls after the peak and rises at the end. More is to come.':'Pitch keeps rising to the end. More is to come.');
        else put(z,'end','H-','The small group ends high. This sign comes from older analyses. The revision of 2008 finds it unnecessary.');
      }else if(own==='el'){
        const peak=named('L+H*').length,after=focus!==null&&a>owner.lastIndexOf(focus);
        for(const t of list){
          const k=t.syllable;
          if(t.name==='L*+H'){const early=list.some(x=>x.name==='H'&&x.syllable===k);put(k,'mid',early?'>L*+H':'L*+H',early?'Pitch starts low in the stressed syllable and peaks there, earlier than usual, because the next accent follows at once.':'Pitch is low at the start of the stressed syllable and peaks in the next one. This is the usual accent before the last one.')}
          else if(t.name==='L*')put(k,'mid','L*',question&&(asks||owner[k]===focus)?'The word that the question is about has low pitch. In a neutral question this is the verb.':'A stressed syllable with low pitch, before a rise at the end of the phrase.');
          else if(t.name==='L+H*')put(k,'mid','L+H*','The peak of the word in focus. Pitch rises inside the stressed syllable.');
          else if(t.name==='H*')put(k,'mid','H*','The last peak of a neutral statement. It has no dip before it.');
        }
        if(asks)put(z,'end','H-L%','Pitch peaks late and then falls, as in a yes-no question. The peak is on the last stressed syllable, or near the very end if the last word is the one asked about.');
        else if(final)put(z,'end','L-L%',after?'After the focus pitch stays low to the end.':'Pitch falls after the last peak and ends low, as in a statement.');
        else if(end)put(z,'end',peak||after?'L-H%':'H-H%',peak||after?'Pitch falls after the focus and rises at the end. More is to come.':'The big group ends high, higher than a small one. More is to come.');
        else put(z,'end',mineIn(a,z)||after?'L-':'H-',mineIn(a,z)||after?'The small group ends low, after the focus.':'The small group ends high, so more is to come.');
      }else if(own==='de'){
        const spoken=focus!==null,last=spoken?owner.lastIndexOf(focus):-1,gone=spoken&&a>last,here=mineIn(a,z),asked=question&&(asks||here||gone)&&!plan.phrases.some(x=>x.end===2&&x.to<m-1&&x.to>=z);
        let peaks=0;
        list.forEach((t,i)=>{
          const k=t.syllable;
          if(t.name==='L*+H'){const next=list.slice(i+1).find(x=>/\*/.test(x.name)),early=next?.syllable===k+1;peaks++;
            put(k,'mid',early?'L+H*':'L*+H',early?'Pitch rises and peaks inside the stressed syllable, because the next accent follows at once.':'Pitch is low in the stressed syllable and rises to a peak in the next one.')}
          else if(t.name==='L*')put(k,'mid','L*','A stressed syllable with low pitch, usual in a neutral yes-no question.');
          else if(t.name==='L+H*')put(k,'mid','L+H*','The peak of the word in focus, reached by a rise. The guide lists it for contrast.',[DB]);
          else if(t.name==='H*'){
            const dip=list.slice(0,i).at(-1)?.name==='L',down=!dip&&peaks&&final;
            put(k,'mid',down?'!H*':dip?'L+H*':'H*',down?'The last peak of a neutral sentence. The sign ! says that it is lower than the one before.':dip?'A peak after a low point. Pitch then stays up, which says that more is to come.':'A peak of pitch on a stressed syllable.')}
        });
        if(asks)put(z,'end','H-^H%','Pitch goes up and then rises steeply at the very end, as in a yes-no question. The sign ^ says that it ends higher still.',[DB]);
        else if(final)put(z,'end','L-%',gone||here&&last<z?'After the focus pitch stays low to the end. The guide writes one L for both groups.':'Pitch falls after the last peak and ends low, as in a statement. The guide writes one L for both groups.');
        else if(asked)put(z,'end',end?'H-%':'H-','Pitch stays high after the low accent, because the question goes on.');
        else if(end)put(z,'end',here||gone?'L-H%':'H-%',here||gone?'Pitch falls after the focus and rises to the middle at the end. More is to come.':'The big group ends level and high. More is to come.');
        else put(z,'end',here||gone?'L-':'H-',here||gone?'The small group ends low, after the focus.':'The small group ends level and high, so more is to come. Only the strength of the boundary sets it apart from a big group.');
      }else if(own==='fr'){
        const plateau=focus!==null&&a>owner.lastIndexOf(focus);
        for(const t of list){
          const k=t.syllable;
          if(t.name==='L'&&k===a)put(k,'start','aL',plateau?'The phrase starts low. After the focus pitch stays down.':'The low start of a small group.');
          else if(t.name==='L'&&!(final&&!asks))put(k,'mid','L','A low point before the final rise.');
          else if(t.name==='Hi')put(k,'mid','Hi','An optional high near the start of the group.');
          else if(t.name==='Hf')put(k,'mid',asks?'H*':'Hi',asks?'The peak of the word in focus, on its last syllable.':'The peak of the word in focus, on its first syllable. The guide describes the same rise, and then a low end of the word.');
        }
        if(asks)put(z,'end','H* H%','The last full syllable is high, and so is the end, as in a question.');
        else if(final)put(z,'end','L* L%','The last full syllable is low, and so is the end, as in a neutral statement.');
        else if(end)put(z,'end','H* H%','The big group ends high. More is to come.');
        else if(named('H*').length)put(z,'mid','H*','The high end of a small group, on its last syllable.');
      }else if(own==='ko'){
        for(const t of list){
          const k=t.syllable;
          if(t.name==='L%')put(k,'end','L%','The sentence ends low, as in a statement.');
          else if(t.name==='H%')put(k,'end','H%',asks?'Pitch rises at the end, as in a question.':'The big group ends high. More is to come.');
          else if(t.name==='L')k===a?put(k,'mid','L','The low start of a small group.'):put(k,'mid','L+',focus!==null&&k>owner.lastIndexOf(focus)?'The low stretch after the word in focus.':'The low before the end of the group.');
          else if(k===z&&!end)put(k,'end','Ha','The high end of a small group.');
          else if(k===a)put(k,'mid','H','A high start. Groups start high after a tense or aspirated consonant, s, or h.');
          else put(k,'mid','+H','The early high, on the second syllable of the group.');
        }
      }else{
        const fall=list.find(t=>t.name==='L'&&t.lag),next=plan.tones.find(t=>t.syllable===z+1),low=final||fall||next?.name==='L'&&!next.lag;
        for(const t of list){
          const k=t.syllable;
          if(t.name==='L'&&!t.lag&&starts)put(k,'start','%L','The low start of a phrase.',[JA]);
          else if(t.name==='H'&&fall?.syllable!==k)put(k,'mid','H-','The high near the start of a small group.');
          else if(t===fall)put(k,'mid','H*+L','Pitch falls after this beat. The fall belongs to the word.',[JUN]);
        }
        const high=list.some(t=>t.name==='H%');
        if(high)put(z,'end',fall?'L%H%':'H%',(fall?'The phrase ends low and then rises':'Pitch rises at the end')+(asks?', as in a question.':'. More is to come.'));
        else if(low)put(z,'end','L%',final?'The sentence ends low.':'The low end of a small group.');
      }
    });
    return out;
  }
  // {own, system, tones:[{syllable, edge, label, why, cites}], breaks:[{word, label, why, cites}]}. `own` is the language of the melody.
  const label=(plan,own)=>({own,system:SYSTEMS[own],tones:tones(plan,own),breaks:breaks(plan,own)});
  return {SYSTEMS,label};
})();
if(typeof module!=='undefined')module.exports=Tobi;

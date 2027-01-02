'use strict';
// Which sounds of a chart are variants of another one. The charts list close phonetic sounds (phones). This folds them into phonemes,
// the sounds that can tell two words apart. The choices are ours, from common descriptions, and some are disputed. See docs/phonemes.md.
// Each entry is variant=phoneme. A plus sign means a variant that stands for two phonemes in a row, and nothing means a sound that tells no words apart.
const Phonemes=(()=>{
  const VARIANTS={
    en:'pʰ=p tʰ=t kʰ=k ɾ=t',
    es:'ŋ=n ð̞=d ɣ̞=ɡ β̞=b',
    fr:'χ=ʁ',
    de:'pʰ=p tʰ=t kʰ=k ç=x ɪ=i ʊ=u ʏ=y ɛ=e ɔ=o œ=ø ɐ=ə+ʁ ʔ=',
    el:'c=k ɟ=ɡ ç=x ʝ=ɣ ɲ=n ʎ=l ŋ=n',
    eve:'q=k ɣ=ɡ ɫ=l lʲ=l ħ=s ə=e ɐ=a',
    fi:'x=h ç=h',
    ja:'ç=h ɸ=h ŋ=n ɴ=n ɰ̃=n d͡z=z d͡ʑ=ʑ i̥=i ɯ̥=ɯ',
    pt:'t͡ʃ=t d͡ʒ=d ɐ=a ɐ̃=ã',
    it:'ŋ=n aː=a eː=e iː=i oː=o uː=u ɔː=ɔ ɛː=ɛ',
    ar:'tʰ=t kʰ=k',
    hi:'ɪ=i ʊ=u ə=a ɛ=a ɪ̃=ĩ ə̃=ã',
    id:'ɪ=i ʊ=u ɛ=e ɔ=o',
    tl:'o=ɔ',
    moh:'tʰ=t kʰ=k d=t ɡ=k ɡʷ=kʷ z=s d͡z=t+s d͡ʒ=t+j ɲ=n+j ɦ=h',
    ru:'æ=a ɐ=a ə=a ɛ=e ɪ=i ɨ=i ɵ=o ʉ=u ʊ=u',
    pl:'c=k ɟ=ɡ ç=x ŋ=n',
    tr:'pʰ=p tʰ=t kʰ=k cʰ=k c=k ɟ=ɡ ŋ=n ɲ=n',
    kbd:'p=pʰ t=tʰ ɐ=a',
    hy:'ŋ=n',
    mn:'b=p ɡ=k ɢ=k ɬ=ɮ',
    gn:'ᵐb=m ⁿd=n ᵑɡ=ŋ ᵑɡʷ=ŋʷ ɲ=d͡ʒ',
    ht:'ŋ=ɡ ũ=u',
    ta:'β=b ð=d̪ ɽ=ɖ n̪=n ŋ=n r=ɾ ɦ=h ɪ=i ʊ=u ɛ=e ʌ̃=ə ɯ̃=ɨ ãː=aː ɛ̃=e ʊ̃=u ẽː=eː w=',
    ngu:'ɬ=l ç=w',
    eu:'z̺=s̺ ŋ=n ð̞=d ɣ̞=ɡ β̞=b',
    yuw:'k̚=kʰ p̚=pʰ t̚=tʰ',
    nv:'ɛ=e ɪ=i',
    da:'ɑ=a ɑː=aː æː=aː œ=ø œː=øː ɒ=ɔ ɒː=ɔː ʌ=ɔ ɐ=ə+ʁ',
    kk:'l=ɫ',
    shi:'ɦ=h',
    kl:'o=u oː=uː ɑ=a ɑː=aː ə=i əː=iː t͡s=t f=v x=ɣ χ=ʁ ɬ=l',
    haw:'v=w',
    ko:'b=p d=t ɡ=k d͡ʑ=t͡ɕ ç=h ɦ=h ɕ=s ɕ͈=s͈ l=ɾ',
    vi:'ŋ̟=ŋ ŋ͡m=ŋ k̟̚=k k͡p̚=k',
    qu:'ŋ=n ɴ=n χ=q ʁ=q e=i o=u',
    zh:'ɑ=a ɛ=a ɤ=ə o=ə ʊ=u ɹ̩=i ɻ̩=i'
  };
  // The accents apart from their letters, as the charts write them.
  const plain=s=>s.normalize('NFD').replace('c\u0327','ç');
  const table=Object.fromEntries(Object.entries(VARIANTS).map(([k,t])=>[k,new Map(t.split(' ').map(x=>x.split('=').map(plain)))]));
  // The phoneme behind a sound. In every language a stop without release and a consonant that makes a syllable go with the ordinary one.
  const phoneme=(sound,lang)=>{const s=plain(sound);return table[lang]?.get(s)??s.replace(/[\u031a\u0329]/g,'')};
  // One list of sounds as phonemes, each with its variants.
  function group(list,lang){
    const out=new Map();
    for(const [sound] of list){const s=plain(sound),p=phoneme(s,lang);if(p&&!p.includes('+'))out.set(p,[...(out.get(p)??[]),s])}
    return out;
  }
  // A consonant that makes a syllable stands with the vowels on the chart, but is the same phoneme as the consonant.
  function groups(data,lang){
    const syllabic=x=>/\u0329/.test(x[0])&&!table[lang]?.has(plain(x[0]));
    return {c:group([...data.c,...data.v.filter(syllabic)],lang),v:group(data.v.filter(x=>!syllabic(x)),lang)};
  }
  const phonemes=(data,lang)=>{const g=groups(data,lang);return {c:[...g.c.keys()].map(s=>[s]),v:[...g.v.keys()].map(s=>[s])}};
  // The table in docs/phonemes.md.
  const rows=data=>Object.entries(VARIANTS).sort((a,b)=>data[a[0]].name.localeCompare(data[b[0]].name,'en')).map(([l,t])=>'| '+data[l].name+' | '+t.split(' ').map(x=>{const [a,b]=x.split('=');return '['+a+'] → '+(b?'/'+b.split('+').join('/ and /')+'/':'none')}).join(', ')+' |');
  return {VARIANTS,rows,phoneme,groups,phonemes};
})();
if(typeof module!=='undefined')module.exports=Phonemes;

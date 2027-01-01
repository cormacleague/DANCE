'use strict';
// “We” in each language of the vocal tract page: a remark, then one or more words, each with its IPA and, where there are several, what it means. *Italics* name words.
// The IPA is what the page's own rules and dictionaries give, kept here so that no dictionary has to load. tests/embed.cjs compares them.
const WeWords={
  ar:{name:'Arabic',note:"The [ħ] in the middle is a hiss made in the throat.",words:[["نحن","ˈnaħ.nu"]]},
  zh:{name:'Chinese',note:"我们 can include you or leave you out. 咱们, heard mostly in the north, includes you.",words:[["我们","wo˨˩.mən","With or without you"],["咱们","t͡san˧˥.mən","You included"]]},
  en:{name:'English',note:"It does not say whether you are included.",words:[["we","wi"]]},
  et:{name:'Estonian',note:"This is the short form. The full one is *meie*. Finnish has the same word.",words:[["me","me"]]},
  fi:{name:'Finnish',note:"Estonian, a close relative, has the same word.",words:[["me","me"]]},
  fr:{name:'French',note:"In conversation, *on* often takes its place.",words:[["nous","nu"]]},
  ka:{name:'Georgian',note:"The same word also means “us.”",words:[["ჩვენ","t͡ʃʰfɛn"]]},
  de:{name:'German',note:"The r at the end is said as a vowel.",words:[["wir","viːɐ̯"]]},
  el:{name:'Greek',note:"The verb already shows who is meant, so the word is often left out.",words:[["εμείς","eˈmis"]]},
  haw:{name:'Hawaiian',note:"Four words. They tell whether you are included, and whether we are only two.",words:[["kākou","ˌkaːˈkou̯","All of us, you included"],["mākou","ˌmaːˈkou̯","All of us, but not you"],["kāua","ˈkaːu̯.a","You and I"],["māua","ˈmaːu̯.a","Two of us, but not you"]]},
  hi:{name:'Hindi',note:"In some regions, speakers also say it for “I.”",words:[["हम","ɦəm"]]},
  it:{name:'Italian',note:"The verb already shows who is meant, so the word is often left out.",words:[["noi","noi̯"]]},
  ja:{name:'Japanese',note:"It is *watashi*, “I,” with an ending for a group. There are several other words for “we.”",words:[["私たち","wa.ta.ɕiꜜ.ta.t͡ɕi"]]},
  quc:{name:'K’iche’',note:"With a tense vowel, *oj*, it means “avocado.” Some other towns say *uj*.",words:[["öj","ʔɔχ"]]},
  ko:{name:'Korean',note:"Also “our,” and even “my,” as in 우리 엄마, “my mom.”",words:[["우리","u.ɾi"]]},
  mi:{name:'Māori',note:"Four words. They tell whether you are included, and whether we are only two.",words:[["tātou","ˈtaː.tou̯","All of us, you included"],["mātou","ˈmaː.tou̯","All of us, but not you"],["tāua","ˈtaːu̯.a","You and I"],["māua","ˈmaːu̯.a","Two of us, but not you"]]},
  nv:{name:'Navajo',note:"The same word also means “you,” said to two or more people.",words:[["nihí","nɪ̀.hɪ́"]]},
  pl:{name:'Polish',note:"Russian, a relative, has nearly the same word.",words:[["my","mɨ"]]},
  pt:{name:'Portuguese',note:"In Brazil, *a gente* often takes its place in conversation.",words:[["nós","nɔs"]]},
  qu:{name:'Quechua',note:"Two words. One includes you, and the other leaves you out.",words:[["ñuqanchik","ɲoˈʁan.t͡ʃix","You included"],["ñuqayku","ɲoˈʁaj.ku","Not you"]]},
  ru:{name:'Russian',note:"Polish, a relative, has nearly the same word.",words:[["мы","mɨ"]]},
  es:{name:'Spanish',note:"It once meant “we others.” A group of women says *nosotras*.",words:[["nosotros","noˈso.tɾos","Men, or mixed"],["nosotras","noˈso.tɾas","All women"]]},
  sw:{name:'Swahili',note:"Used for emphasis. Usually *tu-* at the start of the verb is enough.",words:[["sisi","ˈsi.si"]]},
  shi:{name:'Tashlhiyt Berber',note:"A group of women has a form of its own.",words:[["nkkʷni","n̩.kʷk̩ʷ.ni","Men, or mixed"],["nkkʷnti","n̩kʷ.kʷn̩.ti","All women"]]},
  th:{name:'Thai',note:"In casual speech it can also mean “I.”",words:[["เรา","ɾaw˧"]]},
  tr:{name:'Turkish',note:"The verb already shows who is meant, so the word is often left out.",words:[["biz","biz"]]},
  xh:{name:'Xhosa',note:"Used for emphasis. Usually *si-* at the start of the verb is enough.",words:[["thina","tʰiː.na"]]},
  yo:{name:'Yoruba',note:"This is the strong form. Before a verb, a short *a* is usual.",words:[["àwa","à.wā"]]}
};
if(typeof module!=='undefined')module.exports=WeWords;

'use strict';
// Writes text/japanese.js from accents.txt. Run: node text/build-ja.cjs path/to/accents.txt
// Source: https://github.com/mifunetoshiro/kanjium, data/source_files/raw/accents.txt, taken on 30 December 2026.
const SUM='8bd0dd127dab32ceec94cb03ab1ba6b68858ea73421dfa1731af2f373deb4f20';
const fs=require('node:fs'),crypto=require('node:crypto'),P=require('./pronounce.js'),MOST=10;
const raw=fs.readFileSync(process.argv[2]);
if(crypto.createHash('sha256').update(raw).digest('hex')!==SUM)throw Error('Not the expected version of the dictionary');
const hira=w=>[...w].map(c=>c>='ァ'&&c<='ヶ'?String.fromCharCode(c.charCodeAt(0)-0x60):c).join('');
// Everyday words whose common reading the count below would not put first (ours).
const FIRST={'本':'ほん','肉':'にく','今日':'きょう','明日':'あした','昨日':'きのう','一人':'ひとり','二人':'ふたり','大人':'おとな','今年':'ことし','今朝':'けさ','上手':'じょうず','下手':'へた','日本':'にほん','私':'わたし','何':'なに','茶':'ちゃ','駅':'えき','絵':'え','市場':'いちば','人気':'にんき','行く':'いく','家':'いえ','店':'みせ','橋':'はし','端':'はし','水':'みず','空':'そら','雨':'あめ','魚':'さかな','音':'おと','声':'こえ','道':'みち','町':'まち','村':'むら','森':'もり','風':'かぜ','雪':'ゆき','色':'いろ','顔':'かお','頭':'あたま','体':'からだ','人':'ひと','山':'やま','川':'かわ','花':'はな','手':'て','足':'あし','目':'め','耳':'みみ','口':'くち','月':'つき','日':'ひ','火':'ひ','木':'き','金':'かね','土':'つち','犬':'いぬ','猫':'ねこ','鳥':'とり','国':'くに','海':'うみ','車':'くるま','名前':'なまえ','時':'とき','朝':'あさ','昼':'ひる','夜':'よる','春':'はる','夏':'なつ','秋':'あき','冬':'ふゆ','東':'ひがし','西':'にし','南':'みなみ','北':'きた','父':'ちち','母':'はは','兄':'あに','姉':'あね','弟':'おとうと','妹':'いもうと','男':'おとこ','女':'おんな','子':'こ','心':'こころ','言葉':'ことば','紙':'かみ','神':'かみ','髪':'かみ','箸':'はし','酒':'さけ','米':'こめ','島':'しま','星':'ほし','光':'ひかり','力':'ちから','物':'もの','間':'あいだ','前':'まえ','後':'あと','中':'なか','上':'うえ','下':'した','右':'みぎ','左':'ひだり','外':'そと','内':'うち'};
const words=new Map();let other=0,long=0,bad=0;
for(const line of raw.toString('utf8').split(/\r?\n/)){
  const [spelled,said,where]=line.split('\t');if(!where)continue;
  const word=hira(spelled.normalize('NFC')),reading=hira(said||'')||word;
  if(!/^[\p{Script=Han}ぁ-ゔー々〆]+$/u.test(word)||!/^[ぁ-ゔー]+$/.test(reading)){other++;continue}
  const beats=[...reading].filter(c=>!/[ゃゅょぁぃぅぇぉ]/.test(c)).length;if(beats>MOST){long++;continue}
  // A few entries give a fall for each part of speech. All of them are kept, without the labels.
  const falls=[...new Set(where.replace(/\([^)]*\)/g,'').split(/[,、;\s]+/).filter(Boolean).map(Number))];
  try{if(!falls.length||falls.some(f=>!(f>=0&&f<=beats)))throw 0;for(const f of falls)if(!P.withFall(reading,f))throw 0;P.japanese(reading)}catch{bad++;continue}
  const all=words.get(word)??new Map();all.set(reading,[...new Set([...(all.get(reading)??[]),...falls])]);words.set(word,all);
}
// Readings of one word: first the choice above, then the reading that begins the most longer words. The file sorts them by kana.
const starts=new Map();
for(const [w,all] of words)for(let n=1;n<[...w].length;n++){const part=[...w].slice(0,n).join(''),own=words.get(part);if(own?.size>1)for(const r of own.keys())for(const long of all.keys())if(long.startsWith(r)){const k=part+' '+r;starts.set(k,(starts.get(k)??0)+1)}}
const rank=(w,r)=>FIRST[w]===r?1e9:starts.get(w+' '+r)??0;
const text='\n'+[...words].sort(([a],[b])=>a<b?-1:1).map(([w,all])=>w+' '+[...all].sort(([a],[b])=>rank(w,b)-rank(w,a)).map(([r,f])=>(r===w?'':r)+f).join(' ')).join('\n')+'\n';
fs.writeFileSync(__dirname+'/japanese.js',`// Japanese words, readings and pitch accents from Kanjium, https://github.com/mifunetoshiro/kanjium, by Uros O.
// Its words and readings come from EDICT and KANJIDIC, https://www.edrdg.org, property of the Electronic Dictionary Research and
// Development Group, and are used in conformance with the Group's licence.
// License: Creative Commons Attribution-ShareAlike 4.0, https://creativecommons.org/licenses/by-sa/4.0/
// This file is an adaptation and keeps that license. Written by text/build-ja.cjs, which lists the changes: words of more than
// ${MOST} beats or with other signs are left out, katakana is written as hiragana, and readings are put in a new order.
const JapaneseWords={count:${words.size},\ntext:${JSON.stringify(text)}};\nif(typeof module!=='undefined')module.exports=JapaneseWords;\n`);
console.log(words.size+' words kept. Left out: '+other+' with other signs, '+long+' longer, '+bad+' that cannot be read. '+(Buffer.byteLength(text)/1e6).toFixed(1)+' MB');
for(const w in FIRST)if(!words.get(w)?.has(FIRST[w]))console.log('Not in the list: '+w+' '+FIRST[w]);

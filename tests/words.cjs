'use strict';
// Checks words looked up in the Chinese, Japanese and Portuguese dictionaries, and words typed in Latin letters. Rules and sources: docs/text.md.
const assert=require('node:assert/strict');
const P=require('../text/pronounce.js'),Z=require('../text/mandarin.js'),J=require('../text/japanese.js'),T=require('../text/portuguese.js'),W=require('../text/plan.js');
const ipa=list=>list.map(x=>x.ipa),same=(a,b,name)=>assert.deepEqual(a,b,name);
// 1. Chinese characters, simplified and traditional, say what their pinyin says.
const zh=w=>ipa(P.chineseWord(w,Z));
for(const [w,p] of [['西红柿','xīhóngshì'],['西紅柿','xīhóngshì'],['銀行','yínháng'],['银行','yínháng'],['你好','nǐhǎo'],['长城','Chángchéng'],['一起','yìqǐ'],['一天','yì tiān'],['第一','dìyī'],['不好','bù hǎo'],['女','nǚ'],['一月','yīyuè']])assert.equal(zh(w)[0],P.chinese(p)[0],w);
assert.equal(zh('不是')[0],P.chinese('búshì')[0]);assert.equal(zh('一个')[0],P.chinese('yí ge0')[0]);assert.equal(zh('一個')[0],zh('一个')[0]);
assert(zh('行').length===3&&zh('行')[0]==='ɕiŋ˧˥');assert.equal(zh('吗')[0],'ma');
const joined=P.chineseWord('我的',Z);assert(joined[0].joined&&joined[0].ipa==='wo˨˩.tɤ');assert(!P.chineseWord('银行',Z)[0].joined);
for(const bad of ['西hong','𠮷𠮷'])assert.throws(()=>P.chineseWord(bad,Z),RangeError,bad);
assert.throws(()=>P.chineseWord('银行',null),/did not load/);same(ipa(P.chineseWord('nǐhǎo',null)),P.chinese('nǐhǎo'));
// 2. Kanji have readings and falls. Kana and romaji put the falls of the dictionary first.
const ja=w=>ipa(P.japaneseWord(w,J));
same(P.japaneseWord('橋',J).map(x=>x.label+' '+x.ipa),['はし ha.ɕiꜜ','きょう kjoꜜː']);
for(const [w,k] of [['箸','は＼し'],['日本','にほ＼ん'],['東京','とうきょう'],['桜','さくら'],['食べる','たべ＼る'],['今日','きょ＼う'],['学校','がっこう'],['コンピューター','コンピュ＼ーター']])assert.equal(ja(w)[0],P.japanese(k)[0],w);
assert.equal(ja('いらっしゃい')[0],'i.ɾaɕ.ɕaꜜ.i');same(ja('irasshai'),ja('いらっしゃい'));
for(const [r,k] of [['tōkyō','とーきょー'],['toukyou','とうきょう'],['shinbun','しんぶん'],['shimbun','しんぶん'],['sinbun','しんぶん'],['kitte','きって'],['matcha','まっちゃ'],["kin'en",'きんえん'],['kinen','きねん'],['onna','おんな'],['jisho','じしょ'],['zisyo','じしょ'],['hon','ほん']])assert.equal(P.kanaOf(r),k,r);
same(ja('tōkyō'),ja('とうきょう'));assert.equal(P.japaneseWord('はし',J).filter(x=>x.known).length,3);
same(ipa(P.japaneseWord('はし',null)).sort(),P.japanese('はし').sort());
assert.throws(()=>P.japaneseWord('橋',null),/did not load/);for(const bad of ['xyz','龘龘'])assert.throws(()=>P.japaneseWord(bad,J),RangeError,bad);
// 3. Greek and Korean in Latin letters sound like their own spelling.
for(const [r,g] of [['psychología','ψυχολογία'],['psichología','ψυχολογία'],['kaliméra','καλημέρα'],['efcharistó','ευχαριστώ'],['tsái','τσάι'],['thálassa','θάλασσα'],['bíra','μπίρα'],['ángelos','άγγελος'],['oúzo','ούζο']])same(P.greek(r),P.greek(g),r);
for(const [r,h] of [['tteokbokki','떡볶이'],['hangugeo','한국어'],['seoul','서울'],['bibimbap','비빔밥'],['annyeong','안녕'],['gimchi','김치'],['jung-ang','중앙'],['hangeul','한글'],['han-geul','한글']])assert.equal(P.korean(r)[0],P.korean(h)[0],r);
assert(P.korean('jungang').includes(P.korean('중앙')[0]));for(const bad of ['xx','kaq'])assert.throws(()=>P.korean(bad),RangeError,bad);assert.throws(()=>P.greek('qα'),RangeError);
// 4. Portuguese e and o. One answer, unless two words share a spelling.
const pt=w=>P.portuguese(w,T);
for(const [w,i] of [['festa','ˈfɛs.tɐ'],['mesa','ˈme.zɐ'],['novo','ˈno.vu'],['nova','ˈnɔ.vɐ'],['escola','esˈkɔ.lɐ'],['beleza','beˈle.zɐ'],['papel','paˈpɛu̯'],['doce','ˈdo.si']])same(pt(w),[i],w);
same(pt('jogo'),['ˈʒo.ɡu','ˈʒɔ.ɡu']);assert.equal(pt('ele')[0],'ˈe.li');assert.equal(pt('colher')[0],'koˈʎɛɾ');same(pt('café'),P.portuguese('café'));
// 5. A sample of every dictionary can be read and planned.
let n=0,long=0;const plan=(list,lang)=>{for(const i of list){assert.equal(P.write(P.read(i,lang)),i,i);try{W.graph(P.read(i,lang),'x',lang);n++}catch(e){if(!/limit is 3 s/.test(e.message))throw e;long++}}};
const every=(d,step)=>d.text.trim().split('\n').filter((_,i)=>i%step===7).map(l=>l.split(' ')[0]);
for(const w of every(Z,1500))plan(zh(w).slice(0,1),'zh');for(const w of every(J,1500))plan(ja(w).slice(0,1),'ja');
console.log('PASS words: characters, kanji, romaji, romanized Greek and Korean, Portuguese vowels, '+n+' dictionary words planned, '+long+' too long');

'use strict';
// Checks Hangul, the three kinds of Korean stop, and pitch. The numbers and their sources are in docs/text.md and docs/pitch.md.
// It says nothing about how the words sound to a listener.
const assert=require('node:assert/strict');
const P=require('../text/pronounce.js'),W=require('../text/plan.js'),L=require('../gl04/link.js'),A=require('../audio/engine.js'),V=require('../gl08/model.js'),G=require('../gl04/geometry.js');
// 1. Examples from the Standard Pronunciation (Ministry of Education notice 88-2, 1988): a spelling, then its sounds in Hangul.
// Both must give the same IPA. Marks for long vowels are left out, because most Seoul speakers no longer make them.
const standard=`닦다 닥따|키읔 키윽|키읔과 키윽꽈|옷 옫|웃다 욷따|있다 읻따|젖 젇|빚다 빋따|꽃 꼳|솥 솓|뱉다 밷따|앞 압|덮다 덥따|넋 넉|넋과 넉꽈|앉다 안따|여덟 여덜|넓다 널따|외곬 외골|핥다 할따|값 갑|없다 업따|밟다 밥따|밟소 밥쏘|밟는 밤는|밟고 밥꼬|넓죽하다 넙쭈카다|넓둥글다 넙뚱글다|닭 닥|흙과 흑꽈|맑다 막따|늙지 늑찌|삶 삼|젊다 점따|읊고 읍꼬|읊다 읍따|맑게 말께|묽고 물꼬|얽거나 얼꺼나|놓고 노코|좋던 조턴|쌓지 싸치|많고 만코|않던 안턴|닳지 달치|각하 가카|먹히다 머키다|밝히다 발키다|맏형 마텽|좁히다 조피다|넓히다 널피다|꽂히다 꼬치다|앉히다 안치다|숱하다 수타다|닿소 다쏘|많소 만쏘|싫소 실쏘|놓는 논는|쌓네 싼네|않네 안네|뚫네 뚤레|뚫는 뚤른|낳은 나은|놓아 노아|쌓이다 싸이다|많아 마나|않은 아는|닳아 다라|싫어도 시러도|깎아 까까|옷이 오시|있어 이써|낮이 나지|꽂아 꼬자|꽃을 꼬츨|쫓아 쪼차|밭에 바테|앞으로 아프로|덮이다 더피다|넋이 넉씨|앉아 안자|닭을 달글|젊어 절머|곬이 골씨|핥아 할타|읊어 을퍼|값을 갑쓸|없어 업써|굳이 구지|미닫이 미다지|땀받이 땀바지|밭이 바치|벼훑이 벼훌치|굳히다 구치다|닫히다 다치다|묻히다 무치다|먹는 멍는|국물 궁물|깎는 깡는|키읔만 키응만|몫몫이 몽목씨|긁는 긍는|흙만 흥만|닫는 단는|짓는 진는|옷맵시 온맵씨|있는 인는|맞는 만는|쫓는 쫀는|꽃망울 꼰망울|붙는 분는|잡는 잠는|밥물 밤물|앞마당 암마당|읊는 음는|없는 엄는|값매다 감매다|담력 담녁|침략 침냑|강릉 강능|항로 항노|대통령 대통녕|막론 망논|협력 혐녁|십리 심니|난로 날로|신라 실라|천리 철리|광한루 광할루|대관령 대괄령|칼날 칼랄|물난리 물랄리|닳는 달른|핥네 할레|감기 감기|옷감 옫깜|있고 읻꼬|꽃길 꼳낄|꽃밭 꼳빧|국밥 국빱|깎다 깍따|넋받이 넉빠지|삯돈 삭똔|닭장 닥짱|칡범 칙뻠|옷고름 옫꼬름|있던 읻떤|꽂고 꼳꼬|꽃다발 꼳따발|낯설다 낟썰다|밭갈이 받까리|솥전 솓쩐|곱돌 곱똘|덮개 덥깨|옆집 엽찝|읊조리다 읍쪼리다|값지다 갑찌다|앉고 안꼬|얹다 언따|닮고 담꼬|젊지 점찌|넓게 널께|훑소 훌쏘|떫지 떨찌|가져 가저|다쳐 다처|계집 게집|혜택 헤택|희망 히망|주의 주이|협의 혀비`.split('|').map(x=>x.split(' '));
for(const [a,b] of standard)assert.equal(P.korean(a)[0],P.korean(b)[0],a);
// Tensing that the spelling hides comes second.
const hidden=`신고 신꼬|껴안다 껴안따|삼고 삼꼬|더듬지 더듬찌|갈등 갈뜽|발동 발똥|절도 절또|말살 말쌀|불소 불쏘|일시 일씨|물질 물찔|발전 발쩐|문고리 문꼬리|신바람 신빠람|길가 길까|술잔 술짠|아침밥 아침빱|잠자리 잠짜리|강가 강까`.split('|').map(x=>x.split(' '));
for(const [a,b] of hidden)assert.equal(P.korean(a)[1],P.korean(b)[0],a);
const words={'떡볶이':'t͈ʌk̚.p͈o.k͈i','불':'pul','풀':'pʰul','뿔':'p͈ul','서울':'sʌ.ul','사람':'sa.ɾam','시장':'ɕi.d͡ʑaŋ','의사':'ɯi̯.sa','학교':'hak̚.k͈jo','힘':'çim','전화':'t͡ɕʌn.ɦwa','쌀':'s͈al','설날':'sʌl.lal','안녕하세요':'an.njʌŋ.ɦa.se.jo'};
const same=ipa=>P.write(P.read(ipa,'ko'));
for(const [w,ipa] of Object.entries(words)){assert.equal(P.korean(w)[0],same(ipa),w);for(const i of P.korean(w))assert.equal(same(i),i,w)}
for(const bad of ['abc','ㅋㅋ','韓國',''])assert.throws(()=>P.korean(bad),RangeError,bad);
assert.throws(()=>P.read('m͈a','ko'),RangeError);assert.throws(()=>P.read('p͈a','fr'),RangeError);
// 2. Vowels against Han & Kang (2013). Fitted.
for(const v of V.korean)G.resonances(G.shape(v.posture).areas,2).forEach((x,i)=>assert(Math.abs(x/v.reference[i]-1)<.05,v.symbol+' '+x));
// 3. Whole words.
const make=ipa=>{const {graph,nodes,rules}=W.graph(P.read(ipa,'ko'),ipa,'ko'),run=L.run(graph),air=L.breathe(run);return {graph,nodes,rules,run,air,tune:L.melody(run)}};
for(const w of ['떡볶이','한국어','서울','아이','빛','비빔밥','짜장면','괜찮아']){
  const {graph,nodes,rules,run,air,tune}=make(P.korean(w)[0]);
  for(const r of rules)assert(Math.abs(r.settled_deg-r.lag_deg)<1e-3,w+' '+r.rule);
  assert(!air.can.slice(0,140).some(Boolean)&&!air.can.slice(-60).some(Boolean),w+' voiced at rest');
  const vowels=nodes.filter(n=>n.role==='vowel');
  for(const [i,v] of vowels.entries()){const n=air.can.slice(Math.round(v.on),Math.round(vowels[i+1]?.on??v.on+v.long)).filter(Boolean).length;assert(n>50,w+' '+v.sound+' voiced '+n)}
  for(const n of nodes)if(/^[ptkbdɡmnŋ]|͡/.test(n.sound)&&n.role!=='nose')assert(air.spans.some(([a,b])=>a<n.on+n.long+40&&b>n.on+5),w+' '+n.sound+' closes');
  const x=A.render(run.frames.map(f=>f.areas),tune.map(s=>120*2**(s/12)),air.flow);let top=0;for(const v of x){assert(Number.isFinite(v));top=Math.max(top,Math.abs(v))}
  assert(top>.05&&top<=1);
  const score=L.toScore(graph);assert.deepEqual(JSON.parse(JSON.stringify(L.toScore(JSON.parse(JSON.stringify(score))))),JSON.parse(JSON.stringify(score)));
}
// 4. Time from release to voice at the start of a word, set from men born in the 1990s (Byun 2016): 63, 78 and 17 ms.
const start=ipa=>{const {air,tune}=make(ipa),[,open]=air.spans[0],on=air.can.indexOf(true,open);return {breath:on-open,pitch:tune[on+30]}};
const plain=start('pul'),puffed=start('pʰul'),tense=start('p͈ul');
for(const [x,ms] of [[plain,63],[puffed,78],[tense,17]])assert(Math.abs(x.breath-ms)<=6,'breath '+x.breath);
// Early in the vowel, pitch is about 4 semitones lower after the plain stop (Choi et al. 2020). Set.
for(const x of [puffed,tense])assert(Math.abs(x.pitch-plain.pitch-4)<1,'pitch '+x.pitch+' '+plain.pitch);
// 5. Between vowels a plain stop is voiced and a tense one is not. A held stop has no release before the next closure.
{
  const inside=ipa=>{const {air}=make(ipa),[a,b]=air.spans.at(-1);return {long:b-a,voiced:air.can.slice(a,b).filter(Boolean).length/(b-a)}},soft=inside('a.ba'),hard=inside('a.p͈a');
  assert(soft.voiced>.6&&hard.voiced<.4&&hard.long>1.5*soft.long,JSON.stringify([soft,hard]));
  const {air}=make('hak̚.k͈jo');assert(air.spans.length<=2&&air.spans.every(([a],i,all)=>!i||a-all[i-1][1]<8));
}
console.log('PASS Korean: '+standard.length+' standard examples, '+hidden.length+' hidden tensings, vowels, closures, breath '+[plain,puffed,tense].map(x=>x.breath).join(', ')+' ms, and pitch');

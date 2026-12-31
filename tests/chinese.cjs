'use strict';
// Checks pinyin, tones and timing for Chinese. The numbers and their sources are in docs/text.md and docs/pitch.md.
// It says nothing about how the words sound to a listener.
const assert=require('node:assert/strict');
const P=require('../text/pronounce.js'),W=require('../text/plan.js'),L=require('../gl04/link.js'),A=require('../audio/engine.js'),V=require('../gl08/model.js'),G=require('../gl04/geometry.js');
// 1. Pinyin to IPA.
const words={'xīhóngshì':'ɕi˥.xʊŋ˧˥.ʂɻ̩˥˩','nǐ hǎo':'ni˧˥.xɑʊ̯˨˩˦','ni3hao3':'ni˧˥.xɑʊ̯˨˩˦','lǎoshī':'lɑʊ̯˨˩.ʂɻ̩˥',"Xī'ān":'ɕi˥.an˥','xiān':'ɕjɛn˥','māma':'ma˥.ma','Běijīng':'peɪ˨˩.t͡ɕiŋ˥','lǜsè':'ly˥˩.sɤ˥˩','lv4':'ly˥˩','nü3':'ny˨˩˦','èr':'əɚ̯˥˩',
  'quán':'t͡ɕʰɥɛn˧˥','yuányì':'ɥɛn˧˥.i˥˩','fāngàn':'fan˥.kan˥˩','zhōngguóhuà':'ʈ͡ʂʊŋ˥.kwo˧˥.xwa˥˩','bō':'pwo˥','xióngmāo':'ɕjʊŋ˧˥.mɑʊ̯˥','zìxíngchē':'t͡sɹ̩˥˩.ɕiŋ˧˥.ʈ͡ʂʰɤ˥','shuǐ':'ʂweɪ˨˩˦'};
for(const [w,ipa] of Object.entries(words)){assert.equal(P.chinese(w)[0],ipa.normalize('NFD').normalize('NFC')===ipa?ipa:P.write(P.read(ipa,'zh')),w);assert.equal(P.write(P.read(P.chinese(w)[0],'zh')),P.chinese(w)[0],w)}
assert.deepEqual(P.chinese('zhǎnlǎnguǎn').map(i=>i.replace(/[^˩˨˧˦˥.]/gu,'')),['˧˥.˧˥.˨˩˦','˨˩.˧˥.˨˩˦']); // Three low tones: two groupings.
for(const bad of ['中文','nihao','huār','abc1','hǎo3','bōng','n','ma9'])assert.throws(()=>P.chinese(bad),RangeError,bad);
for(const [ipa,lang] of [['ma˥','es'],['ˈma','zh'],['˥ma','zh'],['mana˥','zh'],['ɚ','en'],['ma˥˥˥˥','zh'],['p͈a','zh']])assert.throws(()=>P.read(ipa,lang),RangeError,ipa);
assert.throws(()=>W.graph(P.read('mas˥','zh'),'x','zh'),RangeError);
// Zhuyin gives the same result as pinyin. No mark is the first tone. A dot, before or after, is a weak one.
for(const [z,p] of [['ㄒㄧㄏㄨㄥˊㄕˋ','xīhóngshì'],['ㄇㄚ ˙ㄇㄚ','māma'],['ㄇㄚㄇㄚ˙','māma'],['ㄋㄧˇ ㄏㄠˇ','nǐhǎo'],['ㄦˊㄗ˙','érzi'],['ㄒㄧ ㄢ',"Xī'ān"],['ㄒㄧㄢ','xiān'],['ㄌㄩˋㄙㄜˋ','lǜsè'],['ㄩㄢˊㄧˋ','yuányì'],['ㄒㄩㄥˊㄇㄠ','xióngmāo']])assert.deepEqual(P.chinese(z),P.chinese(p),z);
{
  const heads=['',...'ㄅㄆㄇㄈㄉㄊㄋㄌㄍㄎㄏㄐㄑㄒㄓㄔㄕㄖㄗㄘㄙ'],rimes=' ㄚ ㄛ ㄜ ㄞ ㄟ ㄠ ㄡ ㄢ ㄣ ㄤ ㄥ ㄦ ㄧ ㄧㄚ ㄧㄛ ㄧㄝ ㄧㄠ ㄧㄡ ㄧㄢ ㄧㄣ ㄧㄤ ㄧㄥ ㄨ ㄨㄚ ㄨㄛ ㄨㄞ ㄨㄟ ㄨㄢ ㄨㄣ ㄨㄤ ㄨㄥ ㄩ ㄩㄝ ㄩㄢ ㄩㄣ ㄩㄥ'.split(' '),seen=new Set();
  for(const h of heads)for(const r of rimes)if(h+r)try{seen.add(P.zhuyin(h+r))}catch(e){assert(e instanceof RangeError)}
  assert.equal(seen.size,408);for(const s of seen)assert(P.chinese(s)[0].endsWith('˥'),s);
}
for(const bad of ['ㄏㄨㄚㄦ','ㄅㄩ','ㄇ','ˊㄇㄚ','ㄇㄚˊˋ','ㄇㄚx'])assert.throws(()=>P.chinese(bad),RangeError,bad);
// 2. Vowels against Zee & Lee (2001). Fitted. Two sounds have a third resonance too.
for(const v of V.mandarin)G.resonances(G.shape(v.posture).areas,3).slice(0,v.reference.length).forEach((x,i)=>assert(Math.abs(x/v.reference[i]-1)<.06,v.symbol+' '+x));
// 3. Whole words.
const make=ipa=>{const {graph,nodes,rules}=W.graph(P.read(ipa,'zh'),ipa,'zh'),run=L.run(graph),air=L.breathe(run);return {graph,nodes,rules,run,air,tune:L.melody(run)}};
for(const w of ['xīhóngshì','sìshísì','māma','āyí','kāfēi','quán','ài','érzi','pǔtōnghuà','zhǎnlǎnguǎn']){
  const ipa=P.chinese(w)[0],{graph,nodes,run,air,tune}=make(ipa);
  assert(!air.can.slice(0,140).some(Boolean)&&!air.can.slice(-60).some(Boolean),w+' voiced at rest');
  const vowels=nodes.filter(n=>n.role==='vowel');
  for(const [i,v] of vowels.entries()){const n=air.can.slice(Math.round(v.on),Math.round(vowels[i+1]?.on??v.on+v.long)).filter(Boolean).length;assert(n>50,w+' '+v.sound+' voiced '+n)}
  for(const n of nodes)if(/^[ptkmnŋ]|͡/.test(n.sound)&&n.role!=='nose')assert(air.spans.some(([a,b])=>a<n.on+n.long+40&&b>n.on+5),w+' '+n.sound+' closes');
  else if(/^[sʂɕxf]/.test(n.sound))assert(!air.spans.some(([a,b])=>a>=n.on+20&&b<=n.on+n.long),w+' '+n.sound+' stays open');
  const x=A.render(run.frames.map(f=>f.areas),tune.map(s=>111*2**(s/12)),air.flow);let top=0;for(const v of x){assert(Number.isFinite(v));top=Math.max(top,Math.abs(v))}
  assert(top>.05&&top<=1);
  const score=L.toScore(graph);assert.deepEqual(JSON.parse(JSON.stringify(L.toScore(JSON.parse(JSON.stringify(score))))),JSON.parse(JSON.stringify(score)));
}
// 4. The vowel starts halfway between its consonant and its tone, although no coupling asks for that (Gao 2008).
{
  const {nodes}=make('ma˥'),at=r=>nodes.find(n=>n.role===r).on,c=at('onset'),v=at('vowel'),t=at('tone');
  assert(Math.abs((v-c)/(t-c)-.5)<.01&&v-c>40,'halfway '+(v-c)+' '+(t-v));
}
// 5. The four tones on /ma/ against Figure 2 of Xu (1997), read by eye: share of Tone 3's length in %, then Hz. Fitted.
const figure={'˥':[[25,129.5],[40,131],[55,131]],'˧˥':[[20,106],[30,108],[42,114],[50,120],[62,131],[70,136]],'˨˩˦':[[25,93],[40,88],[52,86],[60,89],[75,100],[92,111.5]],'˥˩':[[18,143.5],[25,140.5],[33,131],[41,116],[50,102]]};
const misses=[];
for(const [letters,points] of Object.entries(figure)){
  const {air,tune}=make('ma'+letters),open=air.spans[0][1];
  const miss=Math.sqrt(points.reduce((a,[p,hz])=>a+(tune[Math.round(open+(p-8)*3.49)]-12*Math.log2(hz/111))**2,0)/points.length);
  misses.push(miss);assert(miss<.8,letters+' misses by '+miss);
}
// 6. Not fitted: a full tone holds its shape after another tone, and a syllable without tone is shorter and drifts to the middle.
{
  const end=ipa=>{const {tune,air}=make(ipa);return tune[air.can.lastIndexOf(true)-15]};
  assert(end('ma˥.ma˥˩')<-3&&end('ma˨˩.ma˥')>2&&end('ma˥˩.ma˧˥')>2);
  assert(Math.abs(end('ma˥.ma'))<2&&end('ma˨˩.ma')<0);
  const long=ipa=>{const {air}=make(ipa);return air.can.lastIndexOf(true)-air.spans.at(-1)[1]};
  assert(long('ma˥.ma')<.75*long('ma˥.ma˥'));
}
console.log('PASS Chinese: '+Object.keys(words).length+' pinyin spellings, vowels, closures, tone timing. Tones miss Xu (1997) by '+Math.min(...misses).toFixed(2)+' to '+Math.max(...misses).toFixed(2)+' semitones');

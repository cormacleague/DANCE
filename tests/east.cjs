'use strict';
// Checks Japanese and Chinese phrases. Sources are in docs/prosody.md.
// Most values were set from studies, so this verifies the setting. It says nothing about speakers or listeners.
const assert=require('node:assert/strict');
const F=require('../text/phrase.js'),W=require('../text/plan.js'),L=require('../gl04/link.js'),P=require('../text/pronounce.js');
const near=(a,b,by,m)=>assert(Math.abs(a-b)<=by,(m??'')+' '+a+' vs '+b);
const lens=p=>p.starts.slice(1).map((t,k)=>t-p.starts[k]),of=(lang,i,more={})=>F.plan({lang,...structuredClone(F.EXAMPLES[lang][i]),...more});
const hear=p=>{const run=L.run(p.graph,{longest:F.LONGEST}),air=L.breathe(run),tune=L.melody(run),all=k=>{const v=[];for(let t=Math.round(p.starts[k]);t<p.starts[k+1];t++)if(air.can[t])v.push(tune[t]);return v};
  return {run,top:k=>Math.max(...all(k)),low:k=>Math.min(...all(k)),peak:w=>F.peak(p,w,tune,air.can)}};
// Each example is voiced, and at rest at both ends. Questions too.
for(const lang of ['ja','zh'])F.EXAMPLES[lang].forEach((x,i)=>{for(const more of [{},{question:true}]){const p=of(lang,i,more),h=hear(p);p.ipa.forEach((s,k)=>assert(h.top(k)>-99,lang+i+s));assert(h.run.frames.length<=F.LONGEST+1)}});
// Japanese. A fall lowers the words after it, and focus undoes that.
{const a=hear(of('ja',0)),u=hear(of('ja',1)),fa=j=>hear(of('ja',0,{focus:j})),fu=j=>hear(of('ja',1,{focus:j}));
  near(a.peak(0)-a.peak(1),3.9,.4,'after a fall');near(u.peak(0)-u.peak(1),.7,.3,'without a fall');near(a.peak(0)-u.peak(0),1.6,.4,'fall and no fall');
  const up=[0,1,2,3].map(j=>fa(j).peak(j)-a.peak(j)),flat=[0,1,2,3].map(j=>fu(j).peak(j)-u.peak(j));
  near(up[0],1.35,.2,'first');near(up[1],5.3,.8,'second');for(const x of up)assert(x>1&&x<6,'fall '+up);for(const x of flat)near(x,1.2,.5,'flat');
  near(fa(0).peak(1)-a.peak(1),-1.5,.3,'after focus');near(fu(0).peak(1)-u.peak(1),0,.2,'after focus without a fall')}
{const p=of('ja',0),d=lens(p),f=lens(of('ja',0,{focus:1}));[1.14,1.1,1.1,1.05].forEach((x,i)=>near(f[4+i]/d[4+i],x,.01,'focus'));for(let k=8;k<14;k++)near(f[k]/d[k],.97,.01,'after');near(d.at(-1)/d.at(-2),1.52,.03,'end');near((x=>x.at(-1)/x.at(-2))(lens(of('ja',1))),1.69,.03,'end without a fall');
  const n=F.plan({lang:'ja',words:['a','b'],sounds:['koː.eɰ̃','ho.noɴ'],breaks:[1]}),e=lens(n);near(e.at(-1)/e[0],1.26,.05,'end with two beats')}
// Focus starts a small phrase. A joined phrase keeps only its first fall.
assert.deepEqual(of('ja',0,{breaks:[0,0,0],focus:2}).breaks,[0,1,0]);assert.equal(of('ja',0,{breaks:[0,0,0]}).tones.filter(t=>t.name==='L'&&t.lag).length,1);
assert.deepEqual(of('ja',0).tones.filter(t=>t.name==='L'&&t.lag).length,4);
assert(hear(of('ja',1,{question:true})).top(14)>hear(of('ja',1)).top(14)+3,'rise in a question');
// A fall near the end of a question leaves time for the rise, for each shape of the last two syllables.
for(const last of ['naꜜ','na','naꜜː','naꜜɴ','na.naꜜ','naꜜ.na','naꜜɰ̃.na','naꜜː.naː','naː.naꜜɴ','naꜜ.naɴ'])for(const question of [false,true])for(const focus of [null,1])for(const breaks of [[0],[1],[2]])hear(F.plan({lang:'ja',words:['a','b'],sounds:['aꜜ.ne',last],breaks,focus,question}));
// Chinese. All high tones: focus raises a word, and what follows is lower.
{const a=hear(of('zh',0)),b=hear(of('zh',0,{focus:0})),c=hear(of('zh',0,{focus:2})),q=hear(of('zh',0,{question:true}));
  near(b.peak(0)-a.peak(0),2.6,.2,'focus');near(b.top(4)-a.top(4),-3.5,.2,'after focus');near(c.peak(0),a.peak(0),.05,'before focus');near(q.top(0)-a.top(0),2.7,.2,'question');
  const low=hear(of('zh',2)),deep=hear(of('zh',2,{focus:0}));near(deep.low(0)-low.low(0),-1.7,.3,'low tone')}
{const d=lens(of('zh',0)),one=lens(of('zh',0,{focus:1})),two=lens(of('zh',0,{focus:2}));near(one[2]/d[2],1.4,.01);near(two[3]/d[3],1.18,.01);near(two[0]/d[0],1,.01);near(lens(of('zh',0,{breaks:[1,0]}))[1]/d[1],1.13,.01,'small boundary');
  const ma=(n,tone='˥')=>F.plan({lang:'zh',words:Array(n).fill('x'),sounds:Array(n).fill('ma'+tone),breaks:Array(n-1).fill(0)}),e=lens(ma(4));near(e[3]/e[1],1.3,.02,'end');
  // One low tone among high ones. Later high ones climb back.
  const h=hear(F.plan({lang:'zh',words:[...'abcde'],sounds:['ma˥','ma˥','ma˨˩˦','ma˥','ma˥'],breaks:[0,0,0,0]}));near(h.top(1)-h.peak(3),3.9,.4,'after a low tone');near(h.top(1)-h.peak(4),1.4,.4,'and later')}
// Tones next to each other.
{const tones=(words,sounds,breaks)=>F.plan({lang:'zh',words,sounds,breaks:breaks??words.slice(1).map(()=>0)}).ipa.map(s=>s.replace(/[^˥˦˧˨˩]/g,''));
  assert.deepEqual(tones(['你','好'],['ni˨˩˦','xɑʊ̯˨˩˦']),['˧˥','˨˩˦']);assert.deepEqual(tones(['你','好'],['ni˨˩˦','xɑʊ̯˨˩˦'],[2]),['˨˩˦','˨˩˦']);assert.deepEqual(tones(['你','来'],['ni˨˩˦','laɪ̯˧˥']),['˨˩','˧˥']);
  assert.deepEqual(tones(['我','想','买','水果'],F.EXAMPLES.zh[2].sounds),['˨˩','˧˥','˨˩','˧˥','˨˩˦']);
  assert.deepEqual(tones(['不','是'],['pu˥˩','ʂɻ̩˥˩']),['˧˥','˥˩']);assert.deepEqual(tones(['一','天'],['i˥','tʰjɛn˥']),['˥˩','˥']);
  assert.deepEqual(of('zh',0,{focus:1}).breaks,[0,0],'focus adds no boundary')}
// A tone that is not moved is the tone of a single word.
assert.deepEqual(W.moved([5,1]),W.toneOf([5,1]));assert.deepEqual(W.moved([5],[2,2]),[4.5,[4.8,1]]);
// Words keep their own pitch.
for(const [lang,prosody] of [['ja','fr'],['ja','ko'],['zh','ja'],['ja','zh'],['zh','en'],['zh','beats']])assert.throws(()=>of(lang,0,{prosody}),RangeError,lang+prosody);
for(const lang of ['ko','fr','en','es'])for(const p of ['ja','zh'])assert.throws(()=>of(lang,0,{prosody:p}),/needs words with/);
for(const lang of ['ja','zh']){const d=lens(of(lang,0,{prosody:'even'}));for(const x of d)near(x,d[0],1,lang+' even')}
// Typed sentences.
{const J=require('../text/japanese.js'),C=require('../text/mandarin.js');
  const ja=t=>{const {words}=F.split(t);return F.sounds(F.divide(words,'ja',J),'ja',J)};
  assert.deepEqual(ja('姉が 水を 飲む。'),['a.ne.ɡa','mi.zɯ.o','noꜜ.mɯ']);assert.deepEqual(ja('ane ga hon o'),['a.ne.ɡa','hoꜜɰ̃.o']);assert.deepEqual(ja('妹は 学校へ'),['i.moː.toꜜ.wa','ɡak.koː.e']);
  assert.deepEqual(ja('これは'),['ko.ɾe.wa']);assert.deepEqual(ja('水です'),['mi.zɯ.deꜜ.sɯ']);assert.deepEqual(ja('たべ↓た'),['ta.beꜜ.ta']);assert.throws(()=>ja('行きました'),/space after each particle/);assert.throws(()=>P.japanesePhrase('姉が'),/did not load/);
  const q=F.split('你好吗？');assert(q.question);assert.deepEqual(F.divide(q.words,'zh',C),['你好','吗']);assert.deepEqual(F.divide(['我','想买'],'zh',C),['我','想买']);assert.deepEqual(F.divide(['我想买水果'],'zh',C),['我','想','买','水果']);
  assert.deepEqual(F.sounds(['我','想','买','水果'],'zh',C),F.EXAMPLES.zh[2].sounds);assert.throws(()=>F.sounds(['wo'],'zh'),/tones/);assert.deepEqual(F.sounds(['wǒ','ma'],'zh'),['wo˨˩˦','ma'])}
console.log('Japanese and Chinese prosody checks passed.');

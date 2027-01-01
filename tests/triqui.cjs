'use strict';
// Checks Triqui spelling, its nine tones, vowels, long and short consonants, and creaky voice. Numbers and sources: docs/text.md, docs/vowels.md and docs/pitch.md.
// It says nothing about how the words sound to a listener.
const {assert,P,near,make,open,breath,vowels,words}=require('./spoken.cjs');
const ipa=s=>s.replace(/[1-5]/g,d=>'˩˨˧˦˥'[d-1]).normalize('NFD'),look=w=>P.triqui(w).map(x=>x.normalize('NFD'));
// Words printed in DiCanio (2010), with 1 for the lowest tone.
const list={'páháj':'pa4.ʔah4','tàhàj':'ta2.ʔah2','kàhànj':'kə̃2.ʔə̃h2','kwahàj':'kʷa3.ʔah2','yàhàn':'jə̃2.ʔə̃2',tsin:'t͡sĩ3',chi:'t͡ʃi3',chrinj:'ʈ͡ʂĩh3','síj':'sih4',xi:'ʃi3',man:'mə̃3',nan:'nə̃3',nduj:'ⁿduh3',nga:'ᵑɡa3',tungwa:'tu3.ᵑɡʷa3',bin:'βĩ3',baj:'βah3',lakaj:'la3.kah3',yakoh:'ja3.koʔ3',rakaj:'ɾa3.kah3',
  tanh:'tə̃ʔ3',ttanj:'tːə̃h3','kànj':'kə̃h1',kkanj:'kːə̃h3',kwej:'kʷeh3',kkwej:'kʷːeh3','mmànj':'mːə̃h2',nnanj:'nːə̃h3',chunh:'t͡ʃũʔ3',cchuj:'t͡ʃːuh3',chrun:'ʈ͡ʂũ3','cchrùn':'ʈ͡ʂːũ2','béj':'βeh4',yun:'jũ3',yyu:'jːu3','líi':'li43','llíj':'lːih4',
  chuhba:'t͡ʃu3.ˀβa3','hbì':'ˀβi1',hnah:'ˀnaʔ3','hyaàn':'ˀjə̃31',kuhndih:'ku3.ˀⁿdiʔ3',ahngaa:'a3.ˀᵑɡa32',tohlo:'to3.ˀlo3',tsii:'t͡si32',che:'t͡ʃe3',chaa:'t͡ʃa32',choo:'t͡ʃo32','chùuj':'t͡ʃuh13','chàn':'t͡ʃə̃1','bbé':'βːe4','yánj':'jə̃h4','sính':'sĩʔ4',nne:'nːe3',yanj:'jə̃h3',tsih:'t͡siʔ3','nnè':'nːe2','cchìh':'t͡ʃːiʔ2','tsìh':'t͡siʔ1',
  'nnáanj':'nːə̃h43',nnee:'nːe32',nnaanj:'nːə̃h32','nneè':'nːe31','yoój':'joh35','yòoj':'joh13','yúhunj':'jũ4.ʔũh3',retoo:'ɾe3.to32','káchíin':'ka4.t͡ʃĩ43',kahmiin:'ka3.ˀmĩ32',kabi:'ka3.βi3',kabin:'kə̃3.βĩ3'};
for(const [w,want] of Object.entries(list)){const all=look(w);assert(all.includes(ipa(want)),w+' '+all);for(const x of all)assert.equal(P.write(P.read(x,'trq')).normalize('NFD'),x,w)}
// One accent stands for two tones.
assert.deepEqual(look('nnè'),[ipa('nːe2'),ipa('nːe1')]);assert.equal(look('tàhàj').length,4);
for(const bad of ['','j','tat','ttakaj','zan','jan','tâ','ten'])assert.throws(()=>P.triqui(bad),RangeError,bad);
for(const bad of ['na','na5','ta35','taʔ43','ta32.ka3','tːa3.ka3','tah3.ka3','naː3','tak3'])assert.throws(()=>P.read(ipa(bad),'trq'),RangeError,bad);
vowels('triqui',{i:.06});
words(Object.values(list).map(ipa),'trq',30);
// Eight speakers (DiCanio 2010, Figure 2): how long the mouth is shut, and the breath or hiss up to the vowel (ms).
const table={t:[94,14],'tː':[167,11],k:[86,35],'kː':[131,41],'kʷ':[67,39],'kʷː':[116,40],'t͡ʃ':[58,70],'t͡ʃː':[69,115],'ʈ͡ʂ':[62,63],'ʈ͡ʂː':[86,94],n:[102],'nː':[185]};
for(const [c,[shut,puff]] of Object.entries(table)){
  const set=c[1]==='ʷ'?['a','i']:['a','i','u'];
  // A long consonant begins only words of one syllable, so its closure can be timed only if a vowel is put before it.
  const W=require('../text/plan.js'),L=require('../gl04/link.js'),y=(a,v)=>({onset:[a],nucleus:[v],coda:[],stress:0,tone:[3]}),air=v=>L.breathe(L.run(W.graph([y('k','a'),y(c,v)],c,'trq').graph));
  let s=0,g=0;for(const v of set){const a=air(v),p=a.spans.at(-1);s+=(p[1]-p[0])/set.length;let t=Math.round(p[1]);while(!a.can[t])t++;g+=(t-p[1])/set.length}
  near(s,shut,6,c+' is shut');if(puff)near(g,puff,13,c+' has breath');
}
// What follows the consonant, in words of one syllable (DiCanio 2008, Chapter 7), with an open vowel (ms).
for(const [tone,ms] of Object.entries({4:154,3:175,2:149,1:125,43:116,32:190,31:170}))for(const c of ['t','kː','nː'])near(open(ipa(c+'a'+tone),'trq')[0],ms,12,c+' '+tone);
// Tones of six speakers at ten points, in Hz, read by eye from the plots of the same thesis.
const lines={4:[196,194,195,196,197,197,197,196,195,191],3:[185,180,179,178,178,178,177,177,177,176],2:[163,159,158,156,156,157,156,157,158,158],1:[156,149,147,144,145,144,144,146,145,146],43:[205,204,201,199,195,192,189,186,184,179],32:[186,182,179,177,174,171,170,168,168,166],31:[175,166,158,150,144,141,139,139,140,141],
  '4h':[202,200,200,199,197,194,191,186,179,178],'3h':[183,180,179,178,178,178,177,170,168,169],'2h':[170,165,163,163,163,162,161,158,149,153],'1h':[145,143,143,143,144,145,147,148,147,145],'35h':[210,211,215,222,229,234,235,232,230,222],'13h':[155,152,154,158,162,168,173,175,178,182],'3ʔ':[183,180,177,171],'2ʔ':[153,152,147,138],'1ʔ':[150,144,134,128]};
const rime={'4h':169,'3h':200,'2h':182,'1h':139,'35h':140,'13h':178,'3ʔ':155,'2ʔ':131,'1ʔ':164,4:154,3:175,2:149,1:125,43:116,32:190,31:170};
for(const [k,hz] of Object.entries(lines)){
  const [,n,tail]=/^(\d+)(.?)$/.exec(k),{air,tune}=make(ipa('ta'+tail+n),'trq'),a=air.can.indexOf(true),z=air.can.lastIndexOf(true);
  const off=hz.map((f,i)=>12*Math.log2(f/168)-tune[Math.min(z,Math.round(a+(i+.5)/10*rime[k]))]);
  near(Math.sqrt(off.reduce((s,x)=>s+x*x,0)/off.length),0,.5,'tone '+k);
}
// A glottal stop brings creaky voice, and so does a consonant that begins with one.
for(const [w,creaks] of [['tə̃ʔ3',true],['pa4.ʔah4',true],['t͡ʃu3.ˀβa3',true],['tːə̃h3',false],['la3.kah3',false]])assert.equal(make(ipa(w),'trq').nodes.some(n=>n.role==='creak'),creaks,w);
console.log('PASS Triqui: '+Object.keys(list).length+' spellings, vowels, '+Object.keys(table).length+' consonants, '+Object.keys(lines).length+' tones, creaky voice');

'use strict';
// Checks pairs.tsv: every word has the sounds its dictionary gives, the words of a pair differ in one thing only, and DANCE can plan them all.
// node experiments/minimal-pairs/check.cjs          check
// node experiments/minimal-pairs/check.cjs --print  the pairs of each language, as a table for outline.md
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),top=path.join(__dirname,'../..');
const P=require(top+'/text/pronounce.js'),W=require(top+'/text/plan.js'),L=require(top+'/gl04/link.js'),words=f=>require(top+'/text/'+f+'.js');
const LANGUAGES={en:['English',P.english,'cmudict'],zh:['Mandarin',P.chineseWord,'mandarin'],hi:['Hindi',P.hindi,'hindi'],th:['Thai',P.thai,'thai'],
  ja:['Japanese',P.japaneseWord,'japanese'],it:['Italian',P.italian,'italian'],ru:['Russian',P.russian,'russian'],da:['Danish',P.danish,'danish']};
const [head,...lines]=fs.readFileSync(path.join(__dirname,'pairs.tsv'),'utf8').trimEnd().split('\n').map(l=>l.split('\t'));
const rows=lines.map(l=>Object.fromEntries(head.map((h,i)=>[h,l[i]])));
// A letter with its marks is one sound. Two letters under a tie are one too, and so is a gliding vowel.
const sounds=x=>x.normalize('NFD').match(/[ˈˌ]|[˥˦˧˨˩]+|ꜜ|[aɔ]ɪ|aʊ|eɪ|oʊ|\p{L}(?:͡\p{L})?[\p{M}ʰʱʲˢˀʼː]*/gu).filter(s=>!/[ˈˌ]/.test(s));
// What may differ besides the plain sounds. Each takes the mark away from both words, which must then be the same.
const MARK={Tone:x=>x.replace(/[˥˦˧˨˩]/g,''),'Pitch accent':x=>x.replace(/ꜜ/g,''),'Stød':x=>x.replace(/ˀ/g,''),'Long vowel':x=>x.replace(/ː/g,''),
  'Long consonant':x=>x.replace(/ː/g,'').replace(/\./g,'').replace(/(\p{L})\1/gu,'$1')};
function differ({differs,ipa_a,ipa_b}){
  const bare=MARK[differs]??(x=>x),[a,b]=[ipa_a,ipa_b].map(x=>sounds(bare(x.normalize('NFD'))));
  if(MARK[differs])return ipa_a!==ipa_b&&a.join()===b.join();
  let i=0,j=0;while(i<a.length&&a[i]===b[i])i++;while(j<Math.min(a.length,b.length)-i&&a.at(-1-j)===b.at(-1-j))j++;
  return Math.max(a.length,b.length)-i-j===1;
}
const seen=new Set;
for(const r of rows){
  const [,read,file]=LANGUAGES[r.lang],name=r.lang+' '+r.a+'/'+r.b;assert(!seen.has(name),name+' twice');seen.add(name);
  for(const [w,ipa] of [[r.say_a||r.a,r.ipa_a],[r.say_b||r.b,r.ipa_b]]){
    const all=read(w,words(file)).map(x=>(x.ipa??x).normalize('NFC'));assert(all.includes(ipa.normalize('NFC')),name+': '+w+' is '+all.join(' or '));
    L.breathe(L.run(W.graph(P.read(ipa,r.lang),ipa,r.lang).graph));
  }
  assert(differ(r),name+' differ in more than one thing: '+r.ipa_a+' '+r.ipa_b);
}
if(process.argv.includes('--print'))for(const l in LANGUAGES){
  const own=rows.filter(r=>r.lang===l);console.log('| '+LANGUAGES[l][0]+' ('+own.length+') | '+[...new Set(own.map(r=>r.differs))].map(d=>d+': '+own.filter(r=>r.differs===d).map(r=>r.a+'/'+r.b).join(', ')).join('<br>')+' |');
}
console.log('PASS '+rows.length+' pairs in '+new Set(rows.map(r=>r.lang)).size+' languages: as in the dictionaries, one difference each, and all can be planned');

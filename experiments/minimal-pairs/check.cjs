'use strict';
// Checks pairs.tsv: every word has the sounds its dictionary gives, the words of a pair differ in one thing only, and DANCE can plan them all.
// node experiments/minimal-pairs/check.cjs          check
// node experiments/minimal-pairs/check.cjs --write    also write gl13/pairs.js, the list that the page reads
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
  for(const [w,say,ipa] of [[r.a,r.say_a,r.ipa_a],[r.b,r.say_b,r.ipa_b]]){
    const check=x=>{const all=read(x,words(file)).map(x=>(x.ipa??x).normalize('NFC'));assert(all.includes(ipa.normalize('NFC')),name+': '+x+' is '+all.join(' or '))};
    // Japanese words have their kana too. Forms of verbs are in the dictionary in neither spelling, so there only the kana count.
    if(say)check(say);
    if(!say||words(file).text.includes('\n'+w+' ')||words(file).text.includes('\n'+w+'\t'))check(w);
    L.breathe(L.run(W.graph(P.read(ipa,r.lang),ipa,r.lang).graph));
  }
  assert(differ(r),name+' differ in more than one thing: '+r.ipa_a+' '+r.ipa_b);
}
// What the page needs: each pair as [what differs, word, reading, IPA, word, reading, IPA].
const file=path.join(top,'gl13/pairs.js'),text='// Made by experiments/minimal-pairs/check.cjs from pairs.tsv.\nconst MinimalPairs={\n'+Object.entries(LANGUAGES).map(([l,[name]])=>
  l+':{name:'+JSON.stringify(name)+',pairs:[\n'+rows.filter(r=>r.lang===l).map(r=>'  '+JSON.stringify([r.differs,r.a,r.say_a,r.ipa_a,r.b,r.say_b,r.ipa_b])).join(',\n')+']}').join(',\n')+'};\nif(typeof module!==\'undefined\')module.exports=MinimalPairs;\n';
if(process.argv.includes('--write'))fs.writeFileSync(file,text);
assert.equal(fs.readFileSync(file,'utf8'),text,'gl13/pairs.js is out of date. Run this with --write');
// The order and the score (gl13/bench.js).
const B=require(top+'/gl13/bench.js'),M=require(file);
for(const l in M)for(let n=0;n<50;n++){
  const t=B.order(M[l].pairs,Math.random);assert.equal(t.length,2*M[l].pairs.length);
  assert.equal(new Set(t.map(x=>x.pair+'/'+x.side)).size,t.length,'each word once');
  t.forEach((x,i)=>assert(!i||x.pair!==t[i-1].pair,'a pair twice in a row'));
}
{const pairs=M.en.pairs,all=f=>B.order(pairs,Math.random).map(t=>({...t,chosen:f(t)}));
  let s=B.score(pairs,all(t=>t.side));assert.equal(s.score,100);assert.equal(s.missed.length,0);
  s=B.score(pairs,all(()=>0));assert.equal(s.score,0,'always the first word is guessing');assert.equal(s.total,58);
  s=B.score(pairs,all(t=>1-t.side));assert.equal(s.score,-100);
  s=B.score(pairs,all(t=>pairs[t.pair][0]==='After a nasal'?1-t.side:t.side));assert.equal(s.score,100,'rows of their own stay out');assert.equal(s.rows.find(r=>r.name==='After a nasal').score,-100);assert.equal(s.missed.length,8);
  assert.equal(B.score(pairs,[]).score,null)}
console.log('PASS '+rows.length+' pairs in '+new Set(rows.map(r=>r.lang)).size+' languages: as in the dictionaries, one difference each, and all can be planned');

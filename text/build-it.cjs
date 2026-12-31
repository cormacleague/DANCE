'use strict';
// Writes text/italian.js. Run: node text/build-it.cjs path/to/kaikki.org-dictionary-Italian.jsonl
// Source: https://kaikki.org/dictionary/Italian/, the English Wiktionary read by Wiktextract (Ylonen 2022), taken on 30 December 2026.
// The file is about 780 MB, so it is read line by line. A file with only the lines that have "ipa" gives the same result.
const fs=require('node:fs'),readline=require('node:readline'),crypto=require('node:crypto'),P=require('./pronounce.js');
const VOWELS=/[aeiouɛɔ]/,letters=w=>[...w].filter(c=>'aeiouàèéìíòóùú'.includes(c)).length;
// The sounds of an entry as one string, with * after the stressed vowel. Unstressed ɛ and ɔ count as e and o.
function told(ipa){
  const s=ipa.normalize('NFD').replace(/^\/|\/$/g,'').replace(/[.ˌ]/g,'');if(!/^[a-zɛɔɡʃʒʎɲŋˈ\u0361]+$/.test(s)||s.split('ˈ').length!==2)return null;
  const [head,tail]=s.split('ˈ'),at=[...tail].findIndex(c=>VOWELS.test(c));if(at<0)return null;const t=[...tail];
  const flat=x=>x.replace(/ɛ/g,'e').replace(/ɔ/g,'o');
  // A last i after a stressed vowel is written both as a vowel and as a glide, as in *mai* and *poi*. Here it glides.
  return flat(head)+t.slice(0,at+1).join('')+'*'+flat(t.slice(at+1).join('')).replace(/^i$/,'j');
}
const shown=(w,code)=>P.italianBuild(w,code,true).map(t=>t.s+(t.stress?'*':'')+(t.glide?{i:'j',u:'w'}[t.glide]:'')).join('').normalize('NFD');
function* codes(w){
  const z=/z/.test(w)?['','z']:[''],s=/[aeiou]s[aeiou]/.test(w)?['','s']:[''],h=/[iu]/.test(w)?['','h']:[''];
  for(let d=0;d<Math.min(5,letters(w));d++)for(const c of h)for(const a of ['','o'])for(const b of s)for(const e of z)yield d+a+b+e+c;
}
(async()=>{
  const words=new Map(),out={read:0,letters:0,sounds:0,spelling:0};
  for await(const line of readline.createInterface({input:fs.createReadStream(process.argv[2]),crlfDelay:Infinity})){
    if(!line.includes('"ipa"'))continue;
    const d=JSON.parse(line),name=/^[A-Z]/.test(d.word),w=(d.word[0].toLowerCase()+d.word.slice(1)).normalize('NFC');out.read++;
    if(!/^[a-zàèéìíòóùú]+$/.test(w)||!letters(w)){out.letters++;continue}
    const form=(d.senses??[{}]).every(s=>'form_of' in s)?1:name?2:0; // Names and inflected forms go after other words.
    for(const x of d.sounds.filter(x=>x.ipa?.startsWith('/')&&!/regional|dialect|proscribed|nonstandard|Milan|Tuscany/.test((x.tags??[]).join()))){
      const want=told(x.ipa);if(!want){out.sounds++;continue}
      const list=words.get(w)??[];if(list.some(y=>y.want===want))continue;
      const code=[...codes(w)].find(c=>shown(w,c)===want);if(!code){out.spelling++;if(process.argv[3])console.log(w,want);continue}
      list.push({want,code,form});words.set(w,list);
    }
  }
  const all=[...words].map(([w,l])=>[w,[...new Set(l.sort((a,b)=>a.form-b.form).map(x=>x.code))].slice(0,4)]);
  // Rules for endings: a longer ending gets its own answer if that corrects at least `gain` words.
  function learn(list,start,gain=4,most=7){
    const rules={'':start};
    for(let n=1;n<=most;n++){
      const seen=new Map();
      for(const [w,q] of list)if(w.length>=n){const e=w.slice(-n),x=seen.get(e)??{};x[q]=(x[q]??0)+1;seen.set(e,x)}
      const add={};for(const [e,x] of seen){const now=x[P.endingRule(e,rules)]??0,[best,count]=Object.entries(x).sort((a,b)=>b[1]-a[1])[0];if(count-now>=gain)add[e]=best}
      Object.assign(rules,add);
    }
    return rules;
  }
  // How far the stress lies from the end, in the terms of italianCode.
  const back=(w,code)=>['0','1','2','3'].find(b=>P.italianCode(w,{stress:{'':b}})[0]===code[0]),accent=w=>/[àèéìíòóùú]/.test(w);
  const lessons=list=>({stress:learn(list.filter(([w])=>!accent(w)).map(([w,[c]])=>[w,back(w,c)]).filter(x=>x[1]),'1'),
    open:learn(list.filter(([w,[c]])=>!accent(w)&&/[eo]/.test([...w].filter(x=>'aeiou'.includes(x)).at(-1-c[0]))).map(([w,[c]])=>[w,c.includes('o')?'o':'c']),'c'),
    s:learn(list.filter(([w])=>/[aeiou]s[aeiou]/.test(w)).map(([w,[c]])=>[w,c.includes('s')?'s':'v']),'v'),z:learn(list.filter(([w])=>/z/.test(w)).map(([w,[c]])=>[w,c.includes('z')?'z':'t']),'t')});
  const said=(w,rules)=>shown(w,P.italianCode(w,rules)),part=w=>crypto.createHash('md5').update(w.slice(0,5)).digest()[0]%10,tally={all:0,stress:0};
  for(let k=0;k<10;k++){
    const rules=lessons(all.filter(([w])=>part(w)!==k));
    for(const [w,l] of all)if(part(w)===k){const c=P.italianCode(w,rules);tally.stress+=l.some(x=>x[0]===c[0]);tally.all+=l.some(x=>shown(w,x)===shown(w,c))}
  }
  const rules=lessons(all),odd=all.filter(([w,l])=>l.length>1||said(w,rules)!==shown(w,l[0])).sort(([a],[b])=>a<b?-1:1);
  fs.writeFileSync(__dirname+'/italian.js',`// Stress, open and closed e and o, and the sounds of s and z in Italian, from Wiktionary, https://en.wiktionary.org, by its
// contributors, as read by Wiktextract, https://kaikki.org/dictionary/Italian/
// License: Creative Commons Attribution-ShareAlike, https://creativecommons.org/licenses/by-sa/4.0/
// This file is an adaptation and keeps that license. Written by text/build-it.cjs, which reduces the list to rules for endings,
// and codes for the words that do not follow them or are said in more than one way. The codes are explained in text/pronounce.js.
const ItalianWords={count:${all.length},\nrules:${JSON.stringify(rules)},\nwords:${JSON.stringify('\n'+odd.map(([w,l])=>w+' '+l.join(' ')).join('\n')+'\n')}};\nif(typeof module!=='undefined')module.exports=ItalianWords;\n`);
  const pct=n=>(100*n/all.length).toFixed(1)+'%';
  console.log(all.length+' words, '+odd.length+' with codes, rules '+Object.entries(rules).map(([k,r])=>k+' '+Object.keys(r).length).join(', ')+'. On words left out: stress '+pct(tally.stress)+', every sound '+pct(tally.all)+'. '+JSON.stringify(out));
})();

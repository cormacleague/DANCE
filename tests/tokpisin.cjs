'use strict';
// Checks Tok Pisin spelling, vowels, lengths, breath and pitch. Numbers and sources: docs/text.md, docs/vowels.md and docs/pitch.md.
// It says nothing about how the words sound to a listener.
const {assert,P,near,make,open,breath,spellings,vowels,words}=require('./spoken.cjs');
const look=P.tokPisin;
const list={tok:'tok',pisin:'ˈpi.sin',yumi:'ˈju.mi',mipela:'ˈmi.pe.la',mitripela:'ˈmi.tɾi.pe.la',wanpela:'ˈwan.pe.la',strongpela:'ˈstɾoŋ.pe.la',kaikai:'ˈkai̯.kai̯',haus:'hau̯s',boi:'boi̯',nating:'ˈna.tiŋ','natíng':'naˈtiŋ',pikinini:'ˈpi.ki.ni.ni',meri:'ˈme.ɾi',
  pik:'pik',pig:'pik',raid:'ɾai̯t',liklik:'ˈlik.lik',planti:'ˈplan.ti',sista:'ˈsis.ta',stori:'ˈsto.ɾi',bagarap:'ˈba.ɡa.ɾap',tenkyu:'ˈteŋ.kju',hanggamap:'ˈhaŋ.ɡa.map',singim:'ˈsi.ŋim',Jisas:'ˈd͡ʒi.sas',nogat:'ˈno.ɡat',hevi:'ˈhe.vi',hangre:'ˈhaŋ.ɡɾe',faif:'fai̯f',skru:'skɾu',paia:'ˈpai̯.a',hia:'ˈhi.a',olgeta:'ˈol.ɡe.ta'};
spellings(list,look,'tpi');
for(const [a,b] of [['KAIKAI','kaikai'],['nati\u0301ng','natíng'],['kai-kai','kaikai']])assert.deepEqual(look(a),look(b),a);
for(const bad of ['','church','kwik!','pzt','m','tah','mnta'])assert.throws(()=>look(bad),RangeError,bad);
vowels('tokPisin');
words(Object.values(list),'tpi');
// Vowels beside a stop or a nasal, and the consonant with its breath (one reading, Salesky et al. 2020).
for(const [c,ms] of Object.entries({p:80,t:85,k:90,b:70,d:68,'ɡ':70,m:70,n:55})){
  const w=`ˈta.${c}a.ta`,[first,second]=open(w,'tpi'),[a,b]=make(w,'tpi').air.spans[1];
  near(first,81,12,'a before '+c);near(second,81,12,'a after '+c);near(b-a+(/[ptk]/.test(c)?breath(w,'tpi',1):0),ms,12,'length of '+c);
}
for(const [v,ms] of Object.entries({i:69,e:71,o:86,u:67,'ai̯':153,'au̯':164,'oi̯':167}))near(open(`ˈta.t${v}.ta`,'tpi')[1],ms,12,v);
near(open('ˈta.ta','tpi')[1],138,12,'last a');
// Pitch is highest in the stressed syllable or just after it, and lowest at the end.
for(const w of ['nating','natíng','mipela','kaikai','pikinini','liklik','tok']){
  const {air,tune,nodes}=make(look(w)[0],'tpi'),a=air.can.indexOf(true),z=air.can.lastIndexOf(true),all=Array.from(tune).slice(a,z+1),top=a+all.indexOf(Math.max(...all));
  const on=nodes.filter(n=>n.role==='vowel').map(n=>n.on),k=w==='natíng'?1:0;
  assert(top>on[k]-60&&top<(on[k+1]??1e9)+140,w+' peak');assert(Math.max(...all)>1,w+' top');assert(tune[z]<-1.5&&tune[z]<=Math.min(...all)+.01,w+' end '+tune[z]);
}
assert(make('ˈna.tiŋ','tpi').tune[340]>make('naˈtiŋ','tpi').tune[340]+1,'nating and natíng differ');
console.log('PASS Tok Pisin: '+Object.keys(list).length+' words, vowels, lengths around 8 consonants, closures, glides, pitch of 7 words');

'use strict';
// Checks Irish spelling, vowels, lengths, breath and pitch. Numbers and sources: docs/text.md, docs/vowels.md and docs/pitch.md.
// It says nothing about how the words sound to a listener.
const {assert,P,W,near,make,open,breath,spellings,vowels,words}=require('./spoken.cjs');
const look=P.irish;
const list={bán:'bɑːn','bó':'boː',beo:'bʲoː',Gaeilge:'ˈɡeːlʲ.ɟə',fear:'fʲaɾ',leabhar:'lʲəu̯ɾ',samhradh:'ˈsəu̯.ɾə',saol:'siːɫ',oíche:'ˈiː.çə','máthair':'ˈmɑː.həɾʲ',dearg:'ˈdʲa.ɾəɡ',ainm:'ˈa.nʲəmʲ',gorm:'ˈɡɔ.ɾəm',poll:'pəu̯ɫ',long:'ɫuːŋɡ',ceann:'cɑːn',
  scoil:'skɛlʲ',anois:'əˈnɪʃ',duine:'ˈd̪ɪ.nʲə',siopa:'ˈʃʊ.pə',fliuch:'fʲlʲʊx',amach:'əˈmax',isteach:'əʃˈtʲax',comhar:'koːɾ','déanamh':'ˈdʲeː.nəv',margadh:'ˈma.ɾə.ɡə',bheadh:'vʲɛx',beidh:'bʲɛj',aghaidh:'əi̯',foghlaim:'ˈfəu̯.ɫəmʲ',cnoc:'kɾʊk','mná':'mɾɑː',
  bhfuinneog:'ˈwɪ.nʲoːɡ','gcáis':'ɡɑːʃ','dtír':'dʲiːɾʲ',sneachta:'ˈʃnʲax.t̪ə',uisce:'ˈɪʃ.cə',airgead:'ˈa.ɾʲə.ɟəd̪',agus:'ˈa.ɡəs',tiocfaidh:'ˈtʲʊ.kə',scuabtha:'ˈskuə̯.pə',anseo:'ənʲˈʃɔ',teanga:'ˈtʲaŋ.ɡə',coill:'kəi̯lʲ',tsolas:'ˈt̪ɔ.ɫəs','an-mhaith':'ˈanˌwa','t-uisce':'ˈt̪ɪʃ.cə',
  'Éire':'ˈeː.ɾʲə','cailín':'ˈka.lʲiːnʲ',naomh:'niːv',aon:'eːn','bóthar':'ˈboː.həɾ',ocht:'ɔxt̪',sreang:'sɾaŋɡ',bord:'boːɾd̪'};
spellings(list,look,'ga');
for(const [a,b] of [['BÁN','bán'],['ba\u0301n','bán'],["d'fhear",'dear'],['d’ól','dól']])assert.deepEqual(look(a),look(b),a);
for(const bad of ['','mn','water','yes','bó!','café9','bcdrá'])assert.throws(()=>look(bad),RangeError,bad);
vowels('irish');
words(Object.values(list),'ga',40);
// Vowels inside a word and at its end (two men, Conneau et al. 2022), beside each consonant.
for(const c of 'p pʲ b bʲ t̪ tʲ d̪ dʲ k c ɡ ɟ f fʲ s ʃ x ç h m mʲ n nʲ ɾ ɾʲ'.split(' ')){const [a,b]=open(`ˈba.${c}ɑː.ba`,'ga');near(a,96,12,'a before '+c);near(b,136,12,'á after '+c)}
for(const [v,ms] of Object.entries({'ɔ':76,'ɛ':80,'ɪ':64,'ʊ':60,'iː':120,'eː':144,'oː':136,'uː':112,'iə̯':140,'uə̯':120,'əi̯':188,'əu̯':152}))near(open(`ˈb${v}.bə`,'ga')[0],ms,12,v);
// Breath after a stop that starts a word (one woman, Ní Chiosáin & Padgett 2012), and after s (ours).
for(const [c,ms] of Object.entries({p:81,'pʲ':88,'t̪':95,'tʲ':127,k:95,c:110}))near(breath(c+'ɑː','ga'),ms,15,'breath of '+c);
assert(breath('skɑː','ga')<30,'breath after s');
// Broad and slender: [a] and [uː] sit further forward beside a slender consonant. A broad labial holds the tongue back, and a slender one raises it at the palate.
const sets=(ipa,id,part)=>{const all=W.graph(P.read(ipa,'ga'),ipa,'ga').graph.oscillators.find(o=>o.id===id).gestures.filter(g=>g.task==='P_'+part);assert(all.length,ipa+' '+part);return all[0].target};
assert(sets('banʲ','V1','front')!==sets('ban','V1','front'));assert(sets('bʲuː','V1','place')>sets('buː','V1','place'));assert(sets('bʲoː','C1','place')>sets('boː','C1','place'));
// Pitch peaks within 40 ms of the start of the stressed vowel and is lowest at the end (Dalton & Ní Chasaide 2005).
for(const w of ['Gaeilge','dearg','uisce','cailín','airgead','amach','mná']){
  const {air,tune}=make(look(w)[0],'ga'),a=air.can.indexOf(true),z=air.can.lastIndexOf(true),all=Array.from(tune).slice(a,z+1),top=a+all.indexOf(Math.max(...all)),closed=air.spans.find(([,e])=>e>(w==='mná'?air.spans[0][1]:0)),voice=Math.max(a,closed&&!/^[aeiouáéíóú](?!mach)/.test(w)?closed[1]:0);
  assert(Math.abs(top-voice)<40,w+' peak '+(top-voice));assert(Math.max(...all)>2,w+' top');assert(tune[z]<-2&&tune[z]<=Math.min(...all)+.01,w+' end '+tune[z]);
}
console.log('PASS Irish: '+Object.keys(list).length+' words, 13 vowels, lengths around 25 consonants, breath, broad and slender, pitch of 7 words');

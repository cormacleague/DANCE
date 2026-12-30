'use strict';
// Model WORD/4. From syllables to a coupling graph (DANCE-graph/1), which PHASE/1 turns into a score.
// Rules, their sources, and what we chose ourselves: docs/text.md
const WordPlan=(()=>{
  const node=typeof module!=='undefined';
  const L=node?require('../gl04/link.js'):TractLink, V=node?require('../gl08/model.js'):Vowels;
  const P=node?require('../engine/planner.js'):DancePlanner;
  const MODEL='WORD/4', HZ=2, DEG=360*HZ/1000; // Degrees per ms.
  const SHUT=60; // The nose starts to shut this long before the next consonant (ours, ms).
  const STRONG=10, APART=6.5; // Coupling to the vowel, and between two consonants that begin a syllable (1/s).
  const OVERLAP=15, SYLLABLE=240, GLIDE=180, AFTER_GLIDE=300, HALF=180, JOINED=45, STOP=125;
  // Unstressed syllables run this much faster. From syllable lengths in Zhang et al. (2008): 329 and 250 ms.
  // Greek: unstressed vowels are 34% shorter (Christodoulidou et al. 2023, adults). French has no word stress. Its last
  // syllable is longer, by 1.77 to 1 (Kehoe 2022, adults), which a longer last vowel and a faster start give together.
  // German: stressed verb prefixes are 1.20 times as long as unstressed ones (Samlowski et al. 2014, Table 3).
  // Consonants never run faster than 1.32, or stops would be too short to close.
  const QUICK=1.32, RATE={el:1.52,fr:1.35,de:1.2}, LAST={fr:400,ja:250};
  const rateOf=lang=>RATE[lang]??QUICK;
  // How far a vowel without stress stops short. Greek is set so that the vowel space shrinks as in the same study. None in French,
  // and none in German, where the targets are medians over stressed and unstressed vowels alike.
  const SHORT={el:.12,fr:0,de:0};
  // German: time from the start of a vowel to the next consonant or vowel (ms). Set so that a long vowel under stress sounds for
  // about twice as long as a short one (Hoole & Mooshammer 2002, cited in Li et al. 2022).
  // A group of consonants before the vowel adds the time by which its last one follows the vowel's start,
  // and a consonant longer than a stop adds the difference, so that it does not cover a short vowel (ours).
  const GAP={long:350,short:210};
  // Japanese: every beat (mora) takes the same time. 162 ms is the slower of the two rates in Lee (2015), eight speakers.
  // Consonants are shorter than elsewhere, so that a closure takes the measured share of its word (ours).
  const BEAT=162, JOIN=45, pace=s=>/^[pbm]$/.test(s)?.95:/^[tkcdɡ]$/.test(s)?.8:/^([sɕɸçh])$/.test(s)?.66:.72;
  // Pitch gestures start this long after their beat (ms). Set so that the peak comes as late as in Lee's Figure 8.
  const LATE=70;
  // Pitch in semitones: up to HIGH, or FLAT in a word without a fall, then down to LOW. See docs/pitch.md.
  const HIGH=4, FLAT=2.5, LOW=-6;
  const NOSES='mnŋɲɴ';
  const LEAD=150, FINAL=300, FADE=200;
  // How long each constriction is held (ms).
  const lasts=s=>{
    const c=s.replace('ʰ','');
    if(c in L.soft)return c==='ɣ̞'?80:90; // 68 and 61 without stress. Parrell (2011) simulated 80.
    return c.includes('͡')?190:c==='h'||c==='ɦ'?100:c==='ʔ'?90:c==='ɾ'?50:c==='r'?130:c==='l'||c==='ʎ'?110:c==='ʁ'||c==='χ'?100:'ɹjwɥ'.includes(c)?120:'ptkc'.includes(s)?125:'pbmtdnkɡŋɲcɟɴ'.includes(c)?111:150;
  };
  const voiceless=s=>/^(p|t|k|c|h|t͡s|t͡ʃ|ʈ͡ʂ|t͡ɕ|p͡f)ʰ?$/.test(s)||L.fricatives.some(f=>f.symbol===s&&!f.voiced);
  const articulators=[['UL',4,50],['LL',1,50],['JAW',3,18],['GLO',1,50],['VEL',1,50],['LUNG',1,50],['RND',1000,25],['VT',1000,25],...['BODY','PLACE','FRONT','ROOT','BLADE','EXT'].map(a=>[a,1,25])]
    .map(([id,cost,omega])=>({id,cost,omega}));
  const tasks=[{id:'LC',map:{UL:1,LL:1,JAW:1,RND:1}},{id:'GLW',map:{GLO:1}},{id:'NAS',map:{VEL:1}},{id:'BREATH',map:{LUNG:1}},...Object.entries(L.parts).map(([k,a])=>({id:L.taskOf(k),map:{[a]:1}}))];
  // A vowel's posture. French has its own schwa.
  // A nasal vowel without its own posture keeps the oral one.
  function vowelFor(symbol,lang,long=false){
    if(lang==='de'){
      // Short tense vowels, as in the first syllable of *Theater*, take the posture of the long ones.
      const own=[symbol+(long?'ː':''),symbol,symbol+'ː'].map(s=>V.german.find(v=>v.symbol===s)).find(Boolean);
      if(own)return {posture:own.posture,nasal:false};
    }
    if(symbol==='ə'&&lang==='fr')return {posture:V.frenchSchwa.posture,nasal:false};
    if(lang==='ja'){const own=V.japanese.find(v=>v.symbol===symbol.replace('\u0325',''));if(own)return {posture:own.posture,nasal:false,quiet:symbol.endsWith('\u0325')}}
    const nasal=symbol.endsWith('\u0303'),v=V.find(symbol)??V.find(symbol.replace('\u0303',''));
    if(!v)throw RangeError('No vowel '+symbol);
    return {posture:v.posture,nasal};
  }
  // syllables: [{onset, nucleus, coda, stress}] from Pronounce.read.
  // `lang` sets the target of b d ɡ: Spanish ones aim just past contact.
  function graph(syllables,title='word',lang='en'){
    const marked=syllables.some(y=>y.stress),fast=rateOf(lang),quick=lang==='fr'?y=>y!==syllables.at(-1):y=>marked&&!y.stress;
    const nodes=[],edges=[];let consonant=0,pose=0,lastSound='',tempo;
    // `at` is where the node should land, in degrees, if every coupling were met. It only sets the starting phases.
    const add=(id,sound,role,at,gestures,long)=>{const n={id,sound,role,at,gestures,long};nodes.push(n);return n};
    const couple=(from,to,lag,strength,rule)=>edges.push({from:from.id,to:to.id,lag_deg:lag,strength,rule});
    const single=(id,task,target,on,off)=>({id,task,target,omega:50,zeta:1,weight:1,on,off,ramp:Math.min(10,(off-on)/2)});
    // `pace` shortens a consonant, `wait` holds its closure longer, and `length` sets it outright (ms).
    function make(symbol,role,at,{final=false,hurry=false,pace=1,wait=0,length,nose=100}={}){
      const n=++consonant,index=L.sounds.indexOf(symbol.replace('ʰ','')),known=L.sounds.indexOf(symbol),i=known<0?index:known,base=symbol.replace('ʰ',''),gentle=base in L.soft||lang==='es'&&'bdɡ'.includes(base);
      // After a nasal, or d after l, the closure simply goes on. At the start of a word it is held longer.
      const joined=gentle&&!(base in L.soft)&&!!lastSound&&(NOSES.includes(lastSound)?'nose':base==='d'&&lastSound==='l'&&'l'),natural=gentle&&!(base in L.soft)?joined?80:180:lasts(symbol),long=(length??natural*(hurry?Math.max(1,fast/QUICK):1)*pace)+wait,lips=/^[pbm]$/.test(base)||base==='β̞';
      lastSound=base;
      const glottal='hɦʔ'.includes(symbol),held={h:8,'ɦ':2,'ʔ':-2}[symbol];
      const id=lips?'con'+n+'_'+(base==='β̞'?9:'pbm'.indexOf(base)):'fri'+n+'_'+i;
      let list=glottal?[]:lips?[single(id,'LC',gentle?L.GAP+.5:13,0,long)]:L.segment(id,i===known?symbol:base,0,long,{gentle,joined,wait,...(hurry&&{beat:36*fast})});
      const open=(target,on,off)=>list.push(single('air'+n+'_'+i,'GLW',target,on,off));
      const stop=/^[ptkc]ʰ?$/.test(symbol),blend=symbol.includes('͡');
      if(glottal)open(held,0,long);
      else if(voiceless(symbol)){
        // Breath after the release, or a small early opening without it. At the end of a word the glottis stays open.
        if(final)open(8,blend?55:stop?40:0,long+FADE);
        else if(symbol.endsWith('ʰ'))open(8,55,blend?long+60:166);
        else if(stop)open(3.7,0,wait+80*pace);
        else open(8,blend?55*pace:0,pace<1&&!blend?long-.25*(long-wait):long);
      }
      const o=add('C'+n,symbol,role,at,list,long);
      // The nose opens 50 ms before the closure and closes 50 ms after it.
      if(NOSES.includes(symbol)){
        const open=add('N'+n,symbol,'nose',at-50*DEG,[single('nose'+n,'NAS',10,0,long+nose)],long+nose);
        couple(o,open,-50*DEG,STRONG,'Nose opens 50 ms before the mouth closes');
      }
      return o;
    }
    if(lang==='ja')beats();
    let before=null,ready=0; // The vowel before, and the end of the last sound.
    let lastC=null;
    if(lang!=='ja')for(const [k,y] of syllables.entries()){
      // After a consonant and a tap, as in *truena*, the glide follows the tap instead of joining the cluster.
      // In French a glide follows /l/ or /ʁ/ in the same way, as in *trois*.
      const tail=y.onset.length===3&&y.onset[1]==='ɾ'||lang==='fr'&&y.onset.length>2&&/[lʁχ]/.test(y.onset.at(-2))&&/[jwɥ]/.test(y.onset.at(-1)),count=y.onset.length-(+tail);
      if(count>3)throw RangeError('No timing yet for four consonants at the start of a syllable');
      // Where the consonants should settle around the vowel.
      // A tap needs a wider gap, or it would merge with the closure before it.
      const push=y.onset[1]==='ɾ'?STRONG:APART,spread=count===2?Math.acos(STRONG/(2*push))*180/Math.PI:75,places=[[],[0],[-spread,spread],[-spread,0,spread]][count],lead=Math.min(0,...places);
      const [first,second]=y.nucleus;
      const at=!before?0:lastC?ready-OVERLAP*DEG-lead:Math.max(before.at+(before.glide?before.slide?Math.min(before.slide+before.after-lead,359):AFTER_GLIDE:before.gap?Math.min(before.gap-lead,359):SYLLABLE),0);
      const v=add('V'+(k+1),first,'vowel',at,[],0);v.syllable=k;v.long2=lang==='de'&&!!y.long;
      if(lang==='de'){
        const late=Math.max(0,places.at(-1)??0)+(count?Math.max(0,lasts(y.onset[count-1])-STOP)*DEG:0);
        v.gap=GAP[y.long?'long':'short']*DEG+late;
        // A glide follows half a cycle after the vowel, or near the end of a long one, as in *Pferd* (ours).
        v.slide=(y.long?(GAP.long-60)*DEG:GLIDE)+late;v.after=y.long?80:120;
      }
      if(before){
        if(lastC)couple(lastC,v,at-lastC.at,STRONG,'Next syllable follows the last consonant');
        else couple(before,v,at-before.at,STRONG,'Next syllable '+Math.round((at-before.at)/DEG)+' ms after the vowel before');
      }
      const cs=y.onset.slice(0,count).map((s,i)=>{const c=make(s,'onset',at+places[i],{hurry:quick(y)});c.syllable=k;couple(v,c,0,STRONG,'Starts with its vowel');return c});
      for(let i=1;i<count;i++)couple(cs[i-1],cs[i],count===3?150:HALF,count===3?STRONG:push,count===3?'Kept apart from its neighbor (our value)':'Half a cycle from its neighbor');
      if(tail){const c=cs.at(-1),by=c.long*DEG,g=make(y.onset.at(-1),'onset',c.at+by,{hurry:quick(y)});g.syllable=k;couple(c,g,by,STRONG,'Follows the '+(c.sound==='ɾ'?'tap':'consonant before it')+' (our value)')}
      lastSound='';
      let end=at+(v.gap??HALF),link=v,lag=v.gap??HALF,rule=v.gap?'Follows its '+(y.long?'long':'short')+' vowel':'Half a cycle after its vowel';
      if(second){
        const slide=v.slide??GLIDE,g=add('G'+(k+1),second,'glide',at+slide,[],0);g.syllable=k;v.glide=g;couple(v,g,slide,STRONG,v.slide?'Near the end of its vowel (our value)':'Half a cycle after its vowel');
        link=g;lag=v.after??120;rule=v.slide?'Follows the glide (our value)':'A third of a cycle after the glide (our value)';end=at+slide+lag;
      }
      lastC=null;
      y.coda.forEach((s,i)=>{
        const last=k===syllables.length-1&&i===y.coda.length-1;
        const c=make(s,'coda',end,{final:k===syllables.length-1&&y.coda.slice(i).every(voiceless),hurry:quick(y)});c.syllable=k;
        couple(link,c,lag,STRONG,rule);link=lastC=c;const next=y.coda[i+1]??(last?'':syllables[k+1]?.onset[0]),sooner=s==='m'&&next==='p͡f'?JOINED*DEG:0; // The lips do not part between m and p͡f.
        lag=c.long*DEG-OVERLAP*DEG-sooner;rule='Follows the consonant before it (our value)';
        ready=end+c.long*DEG-sooner;end+=lag;
      });
      before=v;
    }
    // Japanese. Vowels follow each other by whole beats. ん, っ and a long vowel each fill a beat of their own.
    function beats(){
      const one=BEAT*DEG,many=n=>n===1?'one beat':n===2?'two beats':n+' beats',V1=[];let m=0,gone=0,held='';
      syllables.forEach((y,k)=>{
        const at=m*one,v=add('V'+(k+1),y.nucleus[0],'vowel',at,[],0);v.syllable=k;v.long2=!!y.long;V1.push(v);
        if(k)couple(V1[k-1],v,gone*one,STRONG,'Starts '+many(gone)+' after the vowel before');
        if(y.onset.length>2||y.nucleus.length>1)throw RangeError('No Japanese timing for this syllable. Write one vowel for each beat');
        const [first,glide]=y.onset;
        if(held&&!(first===held||first?.startsWith(held+'͡')))throw RangeError('In Japanese only a nasal or a long consonant can close a syllable');
        if(first){
          const c=make(first,'onset',at-(held?one:0),{pace:pace(first),wait:held?BEAT:0});c.syllable=k;
          couple(v,c,held?-one:0,STRONG,held?'A long consonant starts one beat before its vowel':'Starts with its vowel');
          if(glide){const g=make(glide,'onset',at+JOIN*DEG,{pace:pace(glide)});g.syllable=k;couple(v,g,JOIN*DEG,STRONG,'Overlaps the consonant before it (our value)')}
        }
        lastSound='';held='';gone=1+(+!!y.long);
        for(const s of y.coda){
          const place=(m+gone)*one,last=k===syllables.length-1;
          if(NOSES.includes(s)||s==='ɰ̃'){
            const c=s==='ɰ̃'?add('C'+(++consonant),s,'coda',place,[single('nose'+consonant,'NAS',10,0,BEAT)],BEAT):make(s,'coda',place,{length:last?BEAT+140:BEAT+15,nose:last?100:20});
            c.tail=last&&s!=='ɰ̃'?80:0; // A last nasal stays shut until the voice has stopped.
            c.syllable=k;couple(v,c,gone*one,STRONG,'Fills '+(gone>1?'the beat after the long vowel':'the beat after its vowel'));
          }else held=s;
          lastSound='';gone++;
        }
        m+=gone;
      });
      if(held)throw RangeError('In Japanese only a nasal or a long consonant can close a syllable');
      // Pitch rises with the second beat, or with the first if it falls right after it or if the first syllable fills two beats.
      const fall=syllables.findIndex(y=>y.drop),early=fall===0||syllables[0].long||syllables[0].coda.length||!V1[1],from=V1[early?0:1];
      const late=LATE*DEG,up=add('T1','H','tone',from.at+late,[],0);up.syllable=from.syllable;couple(from,up,late,STRONG,early?'Pitch rises with the first beat':'Pitch rises with the second beat');
      up.target=fall<0?FLAT:HIGH;
      // A fall after the last beat has nothing to fall on, so it is not heard in a word alone.
      const end=V1[fall],more=fall>=0&&(fall<syllables.length-1||end.long2||syllables[fall].coda.length);
      if(more){const down=add('T2','L','tone',end.at+one+late,[],0);down.syllable=end.syllable;down.target=LOW;couple(end,down,one+late,STRONG,'Pitch falls after the marked beat')}
    }
    const wrap=x=>x-360*Math.round(x/360);
    const data=(list,duration)=>({schema:P.SCHEMA,model:P.MODEL,title,lead_ms:LEAD,duration_ms:duration,...(tempo?.length&&{tempo}),articulators:[...articulators,...(sung()?[{...L.PITCH.articulator}]:[]),...slits(list).map(id=>({id,cost:1,omega:50}))],
      tasks:[...tasks,...(sung()?[structuredClone(L.PITCH.task)]:[]),...slits(list).map(id=>({id,map:{[id]:1}}))].filter(t=>t.id!=='NAS'||nodes.some(n=>n.gestures.some(g=>g.task==='NAS'))),
      oscillators:nodes.map(n=>({id:n.id,hz:HZ,start_lag_deg:Math.round(1e4*wrap(n.at))/1e4,
        gestures:n.gestures.map(({on,off,...g})=>({...g,on_deg:on*DEG,off_deg:off*DEG}))})),
      couplings:edges.map(({rule,...e})=>({...e,lag_deg:Math.round(1e6*e.lag_deg)/1e6}))});
    const sung=()=>nodes.some(n=>n.role==='tone'&&n.gestures.length);
    const slits=list=>[...new Set(list.flatMap(n=>n.gestures.map(g=>g.task)))].filter(t=>/^S\d_/.test(t));
    // Settle once to learn when each vowel starts. A vowel lasts until the next one takes over.
    const settled=P.settle(data(nodes,1000)),ms=i=>settled.lag_deg[i]/DEG,when=new Map(nodes.map((n,i)=>[n,ms(i)]));
    const poses=nodes.filter(n=>n.role==='vowel'||n.role==='glide').sort((a,b)=>when.get(a)-when.get(b));
    const held=nodes.filter(n=>n.role==='onset'||n.role==='coda'),final=poses.at(-1);
    // The last vowel lasts at least 170 ms after the consonants before it, as in *μάτια* (ours).
    const extra=final.long2&&lang==='ja'?BEAT:0; // A long last vowel fills one more beat.
    const lastEnd=Math.max(when.get(final)+extra+(LAST[lang]??FINAL),...held.filter(n=>n.role==='onset'&&n.syllable===final.syllable).map(n=>when.get(n)+n.long+extra+170),...held.map(n=>when.get(n)+n.long-(n.tail??0)+(n.role==='coda'&&voiceless(n.sound)?70:0)));
    const total=Math.ceil(lastEnd+FADE);
    poses.forEach((n,i)=>{
      const from=when.get(n),to=i+1<poses.length?when.get(poses[i+1])+20:total;
      const {posture,nasal,quiet}=vowelFor(lang==='de'&&n.role==='glide'&&n.sound==='ɪ'&&syllables[n.syllable].nucleus[0]==='ɔ'?'ʏ':n.sound,lang,n.role==='vowel'&&!!syllables[n.syllable].long),hurry=quick(syllables[n.syllable]),short=SHORT[lang];
      n.gestures=L.pose(++pose,hurry?L.reduce(posture,V.find('ə').posture,short):posture,0,to-from);n.long=to-from;
      if(quiet){
        // The vocal folds stay apart until the next consonant takes over.
        const next=held.filter(c=>c.syllable!==n.syllable).map(c=>when.get(c)-from).filter(t=>t>0);
        n.gestures.push(single('voiceless'+(n.syllable+1),'GLW',8,0,Math.min(...next)+30));
      }
      if(nasal){
        // The nose opens once the consonant before is over, so that *bon* does not start like *mon*. It shuts in time for the next one.
        const own=held.filter(c=>c.syllable===n.syllable&&c.role==='onset'),m=own.at(-1),after=held.filter(c=>when.get(c)>from+60&&!own.includes(c)).sort((a,b)=>when.get(a)-when.get(b))[0];
        const isNose=c=>!!c&&NOSES.includes(c.sound),open=m&&!isNose(m)?Math.max(0,when.get(m)+m.long-from):0;
        const shut=isNose(after)?when.get(after)+50:after?Math.min(to,when.get(after)-SHUT*(hurry?fast:1)):to;
        n.gestures.push({...single('nose'+(n.syllable+1)+'v','NAS',10,open,Math.max(open+40,shut-from))});
      }
    });
    const tones=nodes.filter(n=>n.role==='tone');
    tones.forEach((n,i)=>{
      const from=when.get(n),to=tones[i+1]?when.get(tones[i+1]):total;
      n.gestures=[{...single('pitch'+(i+1)+'_'+n.sound,'PITCH',n.target,0,to-from),omega:L.PITCH.omega}];n.long=to-from;
    });
    // Breath starts as the first consonant forms, or once the first vowel has formed, and stops with the last sound.
    const start=nodes.find((n,i)=>ms(i)===Math.min(...nodes.map((_,j)=>ms(j)))),firstVowel=syllables[0].onset.length===0;
    const from=firstVowel?Math.max(0,when.get(poses[0])-when.get(start)+100):Math.max(0,Math.min(...held.map(n=>when.get(n)))-when.get(start))+(L.fricatives.some(f=>f.symbol===syllables[0].onset[0])||/^[hɦ]/.test(syllables[0].onset[0])?30:60);
    start.gestures=[...start.gestures,{...single('breath','BREATH',1,from,lastEnd-when.get(start)),ramp:10}];
    // Stress slows the clock, so an unstressed syllable passes faster. A syllable starts with its first consonant.
    const begins=syllables.map((_,k)=>k?Math.min(...nodes.filter(n=>n.syllable===k).map(n=>when.get(n))):0).concat(lastEnd);
    tempo=syllables.flatMap((y,k)=>quick(y)?[{from_deg:Math.round(1e4*begins[k]*DEG)/1e4,to_deg:Math.round(1e4*begins[k+1]*DEG)/1e4,rate:fast}]:[]);
    const real=t=>P.warp(tempo,t*DEG)/DEG,duration=Math.ceil(LEAD+real(total));
    if(duration>3000)throw RangeError('This word would last '+(duration/1000).toFixed(1)+' s. The limit is 3 s');
    const out=data(nodes,duration);
    return {graph:out,nodes:nodes.map(n=>({id:n.id,sound:n.sound,role:n.role,syllable:n.syllable,stress:!quick(syllables[n.syllable]??{stress:1}),on:LEAD+real(when.get(n)),long:real(when.get(n)+n.long)-real(when.get(n))})),
      rules:edges.map((e,i)=>({...e,settled_deg:settled.couplings[i].settled_deg}))};
  }
  return {MODEL,HZ,QUICK,RATE,LEAD,BEAT,HIGH,FLAT,LOW,vowelFor,lasts,voiceless,graph};
})();
if(typeof module!=='undefined')module.exports=WordPlan;

'use strict';
// Checks the controls that the bench adds to DANCE: the long /iː/ and the rate. Also that every row can be planned, and the four clicks of T3.
// No sound is made. node experiments/pavane-listening/controls.cjs
const assert=require('node:assert/strict'),X=require('./prepare.cjs');
const rows=X.rows(),near=(a,b,by,what)=>assert(Math.abs(a-b)<=by,what+': '+a+', expected '+b);
const made=Object.fromEntries(rows.map(r=>[r.id,X.prepare(r)]));
const voice=(o,a,b)=>o.air.can.slice(Math.round(a),Math.round(b)).filter(Boolean).length;
// The voiced /i/ of League, from the end of [l] to the last closure.
const vowel=o=>{const s=o.plan.nodes.filter(n=>n.role==='vowel').at(-1).syllable,l=o.plan.nodes.find(n=>n.syllable===s&&n.role==='onset'),[a,b]=o.air.spans.at(-1);return {from:l.on+l.long,voiced:voice(o,l.on+l.long,a),closure:b-a}};
// 1. Long against short. Only the vowel changes, and by what was asked.
const [n1,n2,n3,n4]=['N1','N2','N3','N4'].map(k=>made[k].parts),short=vowel(n1[1]),long=vowel(n4[1]);
near(long.voiced-short.voiced,X.HOLD,3,'longer /i/');near(long.closure,short.closure,1,'last closure');near(long.from,short.from,1,'start of /i/');
const shape=(o,t)=>o.run.frames[t].areas,end=n1[1].run.frames.length;
for(const t of [150,200,250])shape(n1[1],t).forEach((v,i)=>near(shape(n4[1],t)[i],v,.5,'before the vowel'));
for(const t of [20,80,140])shape(n1[1],end-t).forEach((v,i)=>near(shape(n4[1],end-t+X.HOLD)[i],v,2,'after the vowel'));
// 2. The names share their words as the README asks.
assert.deepEqual(n1[0].run.frames.map(f=>f.areas),n4[0].run.frames.map(f=>f.areas));assert.deepEqual(n2[0].run.frames.map(f=>f.areas),n3[0].run.frames.map(f=>f.areas));assert.deepEqual(n2[1].run.frames.map(f=>f.areas),n4[1].run.frames.map(f=>f.areas));
// 3. The credit holds its vowel too.
const row=rows.find(r=>r.id==='O1'),brief=X.prepare({...row,ipa_words:row.ipa_words.replace('iː','i')});near(vowel(made.O1.parts[0]).voiced-vowel(brief.parts[0]).voiced,X.HOLD,3,'longer /i/ in the credit');
// 4. The same words at three rates, from the first voice to the last.
const span=id=>{const {can}=made[id].parts[0].air;return can.lastIndexOf(can.findLast(Boolean))-can.findIndex(Boolean)};
near(span('A2')/span('A1'),.8,.03,'slow');near(span('A2')/span('A3'),1.25,.04,'fast');
// 5. Four clicks, in this order.
assert.deepEqual(made.T3.parts.flatMap(o=>(o.air.clicks??[]).map(c=>c.symbol)),['ǃ','ǀ','ǁ','ǃ']);
// 6. The page lists the reel as it stands in the score.
const page=require('node:fs').readFileSync(X.top+'/voices/index.html','utf8'),list=[...page.matchAll(/<li value="(\d+)" data-id="(\w+)" data-lang="(\w+)">.*?<span class="ipa">\[(.*?)\]<\/span>/g)].map(m=>m.slice(1,5).join(' '));
assert.deepEqual(list,rows.filter(r=>r.reel!=='-').sort((a,b)=>a.reel-b.reel).map(r=>[+r.reel,r.id,r.lang,r.ipa_words].join(' ')));
// 7. The timing sheet has every cue, and each recording of another engine has its script and its place on the page.
const sheet=require('./compare/timing.json'),moves=require('./compare/movements.json').rows;
assert.deepEqual(sheet.rows.map(r=>r.id),rows.filter(r=>r.reel!=='-').sort((a,b)=>a.reel-b.reel).map(r=>r.id));
for(const r of sheet.rows)for(const p of r.parts)for(const k of ['shut','hiss','voice','nose'])for(const [a,b] of p[k])assert(a<b&&b<=p.length_ms,r.id+' '+k);
assert.deepEqual([...page.matchAll(/compare\/sounds\/(\w+)\.wav/g)].map(m=>m[1]).sort(),moves.map(r=>r.id).sort());
// 8. Each [m] of cue 17 shuts the lips.
{const {plan,run}=made.P1.parts[0];for(const m of plan.nodes.filter(n=>n.sound==='m'&&n.role==='onset'))assert(Math.min(...run.frames.slice(Math.round(m.on),Math.round(m.on+m.long+60)).map(f=>Math.min(...f.areas.slice(-6))))<1,'[m] at '+Math.round(m.on)+' ms')}
console.log('PASS '+rows.length+' rows plan. /i/ of League '+short.voiced+' and '+long.voiced+' ms. Rates, and four clicks in T3.');

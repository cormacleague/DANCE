'use strict';
// A report survives the way through GitHub, and nothing else gets into the log.
const assert=require('node:assert/strict'),F=require('../feedback/form.js'),{add,check,write}=require('../feedback/add.cjs'),W=require('../feedback/words.js');
const item=(o={})=>({word:'Blume',ipa:'ˈbluː.mə',blind:true,heard:'Blume {?}',natural:3,off:['vowel','length'],note:'Zu lang.\nDas "u" auch',replay:'gl04/index.html?'+new URLSearchParams({lang:'de',say:'Blume',ipa:'ˈbluː.mə'}),...o});
const report=(o={})=>({...F.report({lang:'de',name:'German',page:'feedback',person:{speaker:'native',dialect:'Köln',credit:'A. Muster'},sound:{engine:'PT-oral/1',hz:135},items:[item()]}),...o});
const issue=(r,number=7,more='Danke {sehr}')=>JSON.stringify({number,created_at:'2027-01-02T10:00:00Z',body:'### Report\n\n```json\n'+JSON.stringify(r,null,1)+'\n```\n\n### Anything else?\n\n'+more});
const log=add([],issue(report()),'2027-01-03');
assert.equal(log[0].issue,7);assert.equal(log[0].date,'2027-01-02');assert.equal(log[0].credit,'A. Muster');assert.equal(log[0].site,'unpublished copy');
assert.deepEqual(log[0].items,[item({note:'Zu lang. Das "u" auch',status:'new'})]);
// Text that someone passed on has no issue and takes today's date.
assert.equal(add(log,JSON.stringify(report()),'2027-01-03')[1].date,'2027-01-03');
assert.throws(()=>add(log,issue(report())),/repeated issue/);
// Unknown fields are dropped, and values of the wrong kind are refused.
assert(!('evil' in add([],issue(report({evil:1})),'2027-01-03')[0]));
for(const [bad,why] of [[{language:'xx'},/language/],[{language:'constructor'},/language/],[{speaker:'bot'},/speaker/],[{page:'gl99'},/page/],[{site:'<b>'},/site/],[{sound:{engine:'x',hz:135}},/sound/],[{sound:{engine:'PT-oral/1',hz:1}},/sound/],[{credit:'x'.repeat(81)},/credit/],[{dialect:{}},/dialect/],[{items:[]},/items/],[{items:Array(21).fill(item())},/items/],[{format:'other'},/No DANCE/],
  ...[[{natural:6},/natural/],[{off:['all']},/off/],[{off:['vowel','vowel']},/off/],[{blind:1},/blind/],[{word:''},/word/],[{note:'x'.repeat(501)},/note/],[{replay:'https://example.com/'},/replay/],[{replay:'gl04/index.html?a="onclick'},/replay/]].map(([x,w])=>[{items:[item(x)]},w])])
  assert.throws(()=>add([],issue(report(bad)),'2027-01-03'),why);
assert.throws(()=>add([],'hello','2027-01-03'),/No DANCE/);
// The log file reads back as it was written, whatever the text holds.
const odd=add([],issue(report({items:[item({note:'];\nif $& `x` </script>'})]})),'2027-01-03'),m={exports:{}};new Function('module',write(odd))(m);assert.deepEqual(m.exports,odd);
// A result needs a reply.
const done=structuredClone(log);done[0].items[0].status='changed';assert.throws(()=>check(done),/reply/);done[0].items[0].reply='Shorter now.';done[0].items[0].link='https://github.com/cormacleague/DANCE/pull/1';check(done);
// Every language has words, and a report with all of them in a wide script still fits or asks for a paste.
for(const [lang,{name,words}] of Object.entries(W)){
  const items=words.map(([word,ipa])=>item({word,ipa,note:undefined,heard:word,replay:'gl04/index.html?'+new URLSearchParams({lang,say:word,ipa})})),r=report({language:lang,name,items}),a=F.address(r),u=new URL(a.href);
  assert(a.href.length<=6000);assert.equal(u.searchParams.get('template'),'speaker-feedback.yml');
  if(a.full)assert.deepEqual(add([],u.searchParams.get('report'),'2027-01-03')[0].items.map(x=>x.word),words.map(w=>w[0]));else assert(!u.searchParams.has('report'));
}
assert.equal(F.judged(log,'de',['gl10']),'');assert.match(F.judged(log,'de',['feedback']),/^One report/);assert.match(F.judged([...log,...log],'de',['feedback']),/^2 reports/);
// A report by the author is in the log, without a name and not counted.
const own=add([],issue(report()),'2027-01-03',true);assert(own[0].author&&!own[0].credit);assert.equal(F.judged(own,'de',['feedback']),'');assert.throws(()=>check([{...own[0],credit:'A'}]),/no name/);
// A report that should stay off the website never gets into the log, which is published.
assert.throws(()=>add([],issue(report({unlisted:true})),'2027-01-03'),/off the website/);assert.throws(()=>add([],issue(report({unlisted:1})),'2027-01-03'),/unlisted/);
console.log('PASS speaker feedback: reports, '+Object.keys(W).length+' languages, and what the log refuses');

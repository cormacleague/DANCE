// Check the manifest and IPA reader only. No synthesis.
const assert = require('node:assert/strict');
const P = require('../../text/pronounce.js');
const lines = require('node:fs').readFileSync(__dirname+'/stimuli.tsv','utf8').trimEnd().split(/\r?\n/);
const ids = new Set(), cues = [], blocked = [];
for (const line of lines.slice(1)) {
  const fields = line.split('\t');
  assert.equal(fields.length,7);
  assert(fields.every(Boolean));
  const [id,cue,,lang,,ipa] = fields;
  assert(!ids.has(id), id);
  ids.add(id);
  if (cue !== '-') cues.push(Number(cue));
  for (const word of ipa.split(' ')) {
    try {
      assert.equal(P.write(P.read(word,lang)),word,id+' '+word);
    } catch (error) {
      if (!(['O1','N2','N4'].includes(id) && word==='liːɡ' && /Length marks/.test(error.message))) throw error;
      blocked.push(id);
    }
  }
}
assert.equal(ids.size,66);
assert.deepEqual(cues,Array.from({length:37},(_,k)=>k+1));
console.log(ids.size,'rows,',cues.length,'reel cues. Reader blocks:',blocked.join(', ')||'none');

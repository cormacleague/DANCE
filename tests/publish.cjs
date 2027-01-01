'use strict';
// A version changes when a file, or anything that it loads, changes, and not otherwise.
const assert=require('node:assert/strict'),{plan}=require('../publish/site.cjs');
const site={'a/index.html':'<script src="x.js?v=auto"></script><script src="../b/z.js?v=auto"></script>','a/x.js':"new Worker('../b/y.js?v=auto')",
  'b/y.js':"importScripts('../a/x.js?v=auto','deep.js?v=auto')",'b/deep.js':'1','b/z.js':'2','b/picture.bin':'p.js?v=3'};
const make=s=>plan(Object.keys(s),f=>Buffer.from(s[f])),versions=t=>[...t.toString().matchAll(/\?v=(\w+)/g)].map(m=>m[1]);
const first=make(site),[x,z]=versions(first.write('a/index.html'));
assert.deepEqual(first.problems,[]);assert.match(x,/^[0-9a-f]{10}$/);assert.notEqual(x,z);
assert.deepEqual(versions(make(site).write('a/index.html')),[x,z]);
// x.js and y.js load each other, and a change two steps away still reaches the page.
const [x2,z2]=versions(make({...site,'b/deep.js':'changed'}).write('a/index.html'));
assert.notEqual(x2,x);assert.equal(z2,z);
assert.equal(first.write('b/picture.bin').toString(),'p.js?v=3');
const wrong=t=>make({...site,'a/index.html':t}).problems;
assert.match(wrong('<script src="x.js?v=7"></script>')[0],/not \?v=7/);
assert.match(wrong('<script src="x.js"></script>')[0],/x\.js\?v=auto/);
assert.match(wrong('<link rel="stylesheet" href="gone.css?v=auto">')[0],/there is no a\/gone\.css/);
assert.equal(wrong('<script src="https://example.com/x.js"></script>').length,0);
console.log('PASS versions follow the contents of files');

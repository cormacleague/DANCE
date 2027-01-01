'use strict';
// The rows of stimuli.tsv, and what phrases.js makes of them. Nothing in DANCE is changed.
const fs=require('node:fs'),path=require('node:path'),top=path.join(__dirname,'../..');
const rows=()=>{const [head,...list]=fs.readFileSync(path.join(__dirname,'stimuli.tsv'),'utf8').trimEnd().split(/\r?\n/).map(l=>l.split('\t'));return list.map(r=>Object.fromEntries(head.map((h,i)=>[h,r[i]])))};
module.exports={...require('./phrases.js'),rows,top};

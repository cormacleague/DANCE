'use strict';
// Writes text/mandarin.js from CC-CEDICT. Run: node text/build-zh.cjs path/to/cedict_1_0_ts_utf-8_mdbg.txt
// Source: https://www.mdbg.net/chinese/dictionary?page=cc-cedict, release of 30 December 2026.
const SUM='a52cf08dbbb244bd89d227ce03d7d9750dc8a6b26b1e580e9bedfe6eb56640b9';
const fs=require('node:fs'),crypto=require('node:crypto'),P=require('./pronounce.js'),MOST=6;
const raw=fs.readFileSync(process.argv[2]);
if(crypto.createHash('sha256').update(raw).digest('hex')!==SUM)throw Error('Not the expected version of the dictionary');
const words=new Map(),uses=new Map();let other=0,long=0,bad=0;
for(const line of raw.toString('utf8').split(/\r?\n/)){
  const m=/^(\S+) (\S+) \[([^\]]+)\] \/(.*)\/$/.exec(line);if(!m)continue;
  const [,trad,simp,said,sense]=m;
  if(!/^\p{Script=Han}+$/u.test(trad+simp)){other++;continue}
  const list=said.split(/\s+/),r=list.join('').toLowerCase().replace(/5/g,'0');
  if(list.length>MOST){long++;continue}
  try{if(list.length!==[...simp].length)throw 0;list.every(x=>/^[A-Za-z:]+[1-5]$/.test(x)||(()=>{throw 0})());P.chinese(r,true)}catch{bad++;continue}
  // A name, or an old or variant form, comes after the other readings.
  const rare=(/^[A-Z]/.test(said)?1:0)+(/^(\()?(old|archaic|variant|used in|erhua|surname|Japanese)/i.test(sense)?2:0);
  const key=simp+(trad===simp?'':' '+trad),all=words.get(key)??new Map();all.set(r,Math.min(rare,all.get(r)??9));words.set(key,all);
  if(list.length>1)[...simp].forEach((c,i)=>{const k=c+list[i].toLowerCase().replace('5','0');uses.set(k,(uses.get(k)??0)+1)});
}
// A character with several readings starts with the one that most words use (ours). A reading without tone comes last, except in
// these particles, which are said that way.
const particles='的了吗呢吧啊嘛呀啦着们么',weak=r=>/^[a-z:]+0$/.test(r);
const order=(key,all)=>[...all].sort(([a,x],[b,y])=>(weak(a)-weak(b))*(particles.includes(key[0])?-1:1)||x-y||(uses.get(key[0]+b)??0)-(uses.get(key[0]+a)??0)).map(([r])=>r);
const text='\n'+[...words].sort(([a],[b])=>a<b?-1:1).map(([key,all])=>key+' '+order(key,all).join(' ')).join('\n')+'\n';
fs.writeFileSync(__dirname+'/mandarin.js',`// Chinese words and readings from CC-CEDICT, https://cc-cedict.org, published by MDBG, https://www.mdbg.net
// CEDICT is copyright 1997, 1998 Paul Andrew Denisowski. The word list has grown since through its contributors.
// License: Creative Commons Attribution-ShareAlike 4.0, https://creativecommons.org/licenses/by-sa/4.0/
// This file is an adaptation and keeps that license. Written by text/build-zh.cjs, which lists the changes: meanings, words of
// more than ${MOST} syllables, and words with anything but characters are left out, and readings are put in a new order.
const ChineseWords={count:${words.size},\ntext:${JSON.stringify(text)}};\nif(typeof module!=='undefined')module.exports=ChineseWords;\n`);
console.log(words.size+' words kept. Left out: '+other+' with other signs, '+long+' longer, '+bad+' that cannot be read. '+(Buffer.byteLength(text)/1e6).toFixed(1)+' MB');

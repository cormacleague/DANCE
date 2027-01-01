'use strict';
// Makes the copy of the site that is published, and fills in the version of each script and style sheet.
// node publish/site.cjs FOLDER   writes the site into a new folder
// node publish/site.cjs --check  only checks that every version is left to this script
//
// Browsers keep a file for a while, so an address has to change when its file does. In the source every address ends in
// ?v=auto. Here "auto" becomes a code made from the file and everything that the file loads in turn.
const fs=require('node:fs'),path=require('node:path'),{createHash}=require('node:crypto'),{execFileSync}=require('node:child_process');
const ROOT=path.join(__dirname,'..'),VERSION=/([\w./-]+)\?v=([\w.-]*)/g;
const stamped=f=>/\.(html|js|css)$/.test(f)&&!/^(tests|publish)\//.test(f);

function plan(files,read){
  const all=new Set(files),uses=new Map(),problems=[],codes=new Map();
  const target=(f,s)=>path.posix.join(path.posix.dirname(f),s);
  for(const f of files.filter(stamped)){
    const text=read(f).toString(),found=new Set();
    for(const [,s,v] of text.matchAll(VERSION)){
      const to=target(f,s);
      if(v!=='auto')problems.push(`${f}: write ${s}?v=auto, not ?v=${v}`);
      if(all.has(to))found.add(to);else problems.push(`${f}: there is no ${to}`);
    }
    if(f.endsWith('.html'))for(const [,s] of text.matchAll(/<(?:script|link)\b[^>]*?\b(?:src|href)="([^"]+\.(?:js|css))"/g))
      if(!/^(https?:)?\/\//.test(s))problems.push(`${f}: write ${s}?v=auto, so that no old copy is kept`);
    uses.set(f,found);
  }
  // Two files may load each other, so the code covers the whole set that a file can reach, in a fixed order.
  function code(f){
    if(!codes.has(f)){
      const reach=new Set([f]);for(const x of reach)for(const y of uses.get(x)??[])reach.add(y);
      const h=createHash('sha256');for(const x of [...reach].sort())h.update(x+'\0').update(createHash('sha256').update(read(x)).digest());
      codes.set(f,h.digest('hex').slice(0,10));
    }
    return codes.get(f);
  }
  return {problems,code,write:f=>stamped(f)?read(f).toString().replace(VERSION,(_,s)=>`${s}?v=${code(target(f,s))}`):read(f)};
}
module.exports={plan};

if(require.main===module){
  const to=process.argv[2];
  if(!to)throw Error('Give a folder to write to, or --check');
  const files=execFileSync('git',['ls-files','-z'],{cwd:ROOT}).toString().split('\0').filter(f=>f&&!/^\.git/.test(f));
  // A report from a language user names the commit that was heard (feedback/form.js).
  const commit=to==='--check'?'':execFileSync('git',['rev-parse','--short=12','HEAD'],{cwd:ROOT}).toString().trim();
  const read=f=>{const x=fs.readFileSync(path.join(ROOT,f));return f==='feedback/commit.js'?Buffer.from(x.toString().replace("DANCE_COMMIT=''","DANCE_COMMIT='"+commit+"'")):x};
  const {problems,write}=plan(files,read);
  if(problems.length){console.error(problems.join('\n'));process.exit(1)}
  if(to==='--check')console.log('PASS every version is filled in when the site is published');
  else{
    if(fs.existsSync(to)&&fs.readdirSync(to).length)throw Error(to+' is not empty');
    for(const f of files){const p=path.join(to,f);fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,write(f))}
    console.log(files.length+' files written to '+to);
  }
}

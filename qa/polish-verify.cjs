// After a normal build, independently match the in-memory pack and each timed receipt.
const fs=require('fs'),assert=require('assert/strict'),crypto=require('crypto'),path=require('path')
const html=fs.readFileSync('AETHERBOUND.html'),digest=b=>crypto.createHash('sha256').update(b).digest('hex')
const sha=digest(html),root='qa/polish/final/',write=fs.writeFileSync
let compared=false
try{
 fs.writeFileSync=(file,payload)=>{
  assert.equal(file,'AETHERBOUND.html')
  assert(html.equals(Buffer.from(payload)),'source and canonical bytes differ')
  compared=true
 }
 require('../build.cjs')
}finally{fs.writeFileSync=write}
assert(compared)
const json=name=>JSON.parse(fs.readFileSync(name+'.json'))
const evidence=['source','browser','quality','perf-7-chrome-full','perf-7-msedge-full',...['shots','perf','collision','defeat','casts','flow','record','booth'].map(s=>s+'/receipt')].map(s=>root+s)
evidence.push('qa/opening-evidence-20261217/fps-diagnostic-polish-final/receipt')
for(const name of evidence){
 const v=json(name)
 assert.equal(v.htmlSHA256||v.sha||v.hash,sha,name)
 for(const k of ['errors','network','requests'])if(v[k])assert.deepEqual(v[k],[],name)
 for(const job of v.checks||[])assert.equal(job.status,0,job.args.join(' '))
}
assert.equal(json(root+'browser').checks.length,6)
assert.equal(json(root+'source').checks.length,8)
const media=json('qa/polish/media')
assert.equal(media.final.htmlSHA256,sha)
const labels=Object.keys(json(root+'casts/receipt').names)
assert.equal(labels.length,43)
for(const n of labels)for(const side of ['','-reverse'])assert(fs.statSync(root+'casts/'+n+side+'.jpg').size>10000)
for(const n of ['booth','defeat']){
 const r=json(root+n+'/receipt')
 assert.equal(r.next.score,0);assert.equal(r.next.hp,100);assert.equal(r.next.phase,0)
 assert.equal(r.outcome.end,n==='booth'?'Victory':'Defeat')
}
const poster=json('art/opening-poster')
assert.equal(digest(fs.readFileSync('art/opening-poster.jpg')),poster.imageSHA256)
const report={sha,bytes:html.length,sourceMatches:true,node:process.version,evidence,shots:labels.length*2}
fs.writeFileSync(path.join(root,'verified.json'),JSON.stringify(report,null,2)+'\n')
console.log(report)

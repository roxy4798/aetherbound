// Run after the browser tests, film captures and gallery generation.
const fs=require('node:fs'),crypto=require('node:crypto'),assert=require('node:assert/strict')
const sha=path=>crypto.createHash('sha256').update(fs.readFileSync(path)).digest('hex')
const build=sha('AETHERBOUND.html'),v6=sha('v6-final/AETHERBOUND.html'),old=sha('v7/AETHERBOUND.html')
function report(file,expected=build){
 const row=JSON.parse(fs.readFileSync('qa/'+file+'.json','utf8'))
 assert.equal(row.digest||row.hash,expected,file+' was recorded with another build')
 for(const key of ['errors','network','reqs'])if(row[key])assert.deepEqual(row[key],[],file+' '+key)
 return row
}
for(const channel of ['chrome','msedge']){
 const data=report('perf-7-'+channel+'-full'),prior=report('perf-6-'+channel,v6)
 assert.equal(data.restarts.at(-1)[0],100)
 for(const [,resources,programs,particles] of data.restarts){
  assert.deepEqual(resources,data.restarts[0][1]);assert.equal(programs,data.restarts[0][2]);assert.equal(particles,0)
 }
 assert(data.suite.byLabel.shield.frames>0&&data.suite.byLabel.basic.frames>0)
 console.log(channel,data.browser,'boot ms',data.boots)
 for(const [key,s] of Object.entries({v6:prior.suite,v7:data.suite,duel:data.run1})){
  if(s)console.log(key,s.frames,s.seconds,'intervals',s.interval,'cpu',s.cpu,'gpu',s.gpu,'>33.3ms',s.over33)
 }
 if(channel==='chrome')assert(data.games.some(x=>x.result[3]==='result'&&x.result[4]===2))
}
const ab=report('ab7'),film=report('live7'),cold=report('cold7'),shield=report('aegis7')
assert(ab.roots===1&&ab.skins===1&&ab.rivalSkins===1&&ab.autoClear)
assert(cold.booth&&cold.manual)
assert.deepEqual(shield.results.map(x=>x.key),['Space','v'])
assert(shield.results.every(x=>x.open&&x.expired))
assert(film.beats.phase3&&film.beats.divine&&film.beats.finish&&film.outcome.mode==='result')
const before=report('v7-original-joints',old),after=report('v7-star-joints')
assert.equal(before.log.length,16);assert.equal(after.log.length,16)
for(const joint of Object.keys(after.changes)){
 console.log(joint,[before,after].map(test=>+test.changes[joint].toFixed(2)))
}
for(const [v,digest] of [[6,v6],[7,build]]){
 const m=report('motion-'+v,digest)
 assert(m.encoded>0)
 console.log('motion',v,m.encoded,m.fps,m.skipped)
}
const plates=require('./plates.json')
assert.equal(Object.keys(plates).length,29)
for(const id of ['shatterstorm','collapse','phantom','counter','perfect','supernova','convergence'])assert(plates[id][1].length)
for(const m of fs.readFileSync('qa/gallery.html','utf8').matchAll(/(?:href|src)="([^"]+)"/g)){
 assert(fs.statSync('qa/'+m[1]).size>0,m[1])
}
console.log('Offline V7 reports and gallery verified',build)

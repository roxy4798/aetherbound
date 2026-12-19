// Verify the canonical file, evidence linkage and local gallery without a server.
const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto')
const {chromium}=require('playwright-core'),cp=require('node:child_process')
const root='qa/wings/',dir=root+'final/',file='AETHERBOUND.html'
const hash=()=>crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex')
const sha=hash()
const report={sha,bytes:fs.statSync(file).size,checks:[],movies:{},errors:[]}
function check(path){
 const x=JSON.parse(fs.readFileSync(dir+path+'.json'))
 assert.equal(x.sha||x.hash||x.htmlSHA256,sha,path)
 for(const key of ['errors','requests','network'])if(Array.isArray(x[key]))assert.deepEqual(x[key],[],path)
 if(x.checks)for(const step of x.checks)assert.equal(step.status,0,step.args.join(' '))
 report.checks.push(path)
 return x
}
function video(path,needsAudio){
 const streams=JSON.parse(cp.execFileSync('ffprobe',['-v','error','-show_entries','stream=codec_type,codec_name,width,height','-of','json',dir+path],{encoding:'utf8'})).streams
 assert(streams.some(s=>s.codec_type==='video'))
 if(needsAudio)assert(streams.some(s=>s.codec_type==='audio'))
 report.movies[path]=streams
}
;(async()=>{
 assert.equal(JSON.parse(fs.readFileSync(root+'before/casts/receipt.json')).sha,'88712d21fca9e9492dff811a992ca06f657c68104b75c415f3769d537c41baa3')
 for(const channel of ['chrome','msedge']){
  for(const visit of ['cold','warm']){
   const id=channel+'-'+visit
   const a=check(id).record,m=check(id+'-movie').record
   assert.equal(a.ctrl,'1');assert.equal(m.ctrl,'1');assert.equal(m.route,2);assert.equal(m.loadout,2)
   assert(a.shots>0&&m.shots>0)
   video(id+'-movie.webm',false)
  }
  const bench=check('perf-7-'+channel+'-full')
  assert.equal(bench.restarts.at(-1)[0],100)
 }
 for(const name of ['source','browser','collision/receipt','flow/receipt','trace/receipt'])check(name)
 const options=check('options')
 assert.equal(options.cycles.length,28);assert.equal(options.interrupts.length,2)
 video('options.webm',false)
 const r=check('casts/receipt'),names=Object.keys(r.names)
 assert.equal(names.length,43)
 for(const suffix of ['','-reverse'])for(const phase of ['before','final'])for(const name of names){
  assert(fs.statSync(root+phase+'/casts/'+name+suffix+'.jpg').size>10000)
 }
 const film=check('film/film')
 assert.deepEqual(film.events.map(x=>x.name).sort(),[...names].sort())
 assert.equal(film.events.at(-1).last.end,'Victory')
 assert.equal(check('atomic/receipt').resetCyclesPassed,5)
 for(const path of ['shield.mp4','ascension.mp4','final-blow.mp4','finale.mp4','film/moves.webm','booth/session.webm'])video(path,true)
 for(const path of ['booth','defeat']){
  const r=check(path+'/receipt')
  assert.equal(r.outcome.end,path==='booth'?'Victory':'Defeat')
  assert.equal(r.next.hp,100);assert.equal(r.next.score,0)
  assert.deepEqual(r.next.mantle,{fly:0,guard:0,echo:0,materials:5})
  assert.equal(r.outcome.controls,r.next.controls)
  assert.equal(r.outcome.route,r.next.route);assert.equal(r.outcome.loadout,r.next.loadout)
 }
 const b=await chromium.launch({channel:'chrome'})
 try{
  const p=await b.newPage({offline:true,viewport:{width:1280,height:800}})
  p.on('pageerror',e=>report.errors.push(e.message))
  p.on('request',r=>{if(/^https?:/.test(r.url()))report.errors.push(r.url())})
  await p.goto(require('url').pathToFileURL(require('path').resolve(root+'index.html')).href)
  await p.click('#view');await p.click('#next')
  assert.equal(await p.locator('#cast').inputValue(),'void')
  assert((await p.locator('#pair img').last().getAttribute('src')).endsWith('void-reverse.jpg'))
  const links=await p.evaluate(()=>[...document.querySelectorAll('img,video,a')].map(x=>x.href||x.src))
  for(const link of links)assert(fs.existsSync(require('url').fileURLToPath(link)),link)
  report.links=links.length
  await p.setViewportSize({width:375,height:800})
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  assert.deepEqual(report.errors,[])
 }finally{await b.close()}
 assert.equal(hash(),sha)
 fs.writeFileSync(dir+'verification.json',JSON.stringify(report,null,2))
 console.log(sha,report.bytes,report.checks.length,report.links,report.errors)
})()

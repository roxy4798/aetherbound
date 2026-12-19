const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),fs=require('fs')
const {spawn}=require('node:child_process')
const url=require('url').pathToFileURL(process.cwd()+'/AETHERBOUND.html').href
const soak=Number(process.env.SOAK_MINUTES||0)
const summary=a=>{
 const v=a.map(row=>row[0]).sort((a,b)=>a-b)
 const q=f=>Math.round(100*v[Math.floor((v.length-1)*f)])/100
 return {frames:v.length,median:q(.5),p95:q(.95),p99:q(.99),over20:v.filter(x=>x>20).length}
}
function device(rows){
 if(!rows.length)return null
 const {median,p95,p99}=summary(rows)
 return {median,p95,p99,max:Math.max(...rows.map(row=>row[0]))}
}
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 let monitor
 try{
 const ctx=await b.newContext({offline:true,viewport:{width:1920,height:1200}})
 const p=await ctx.newPage(),errors=[],net=[]
 await p.addInitScript(require('./profile.cjs'))
 p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(/^https?:/.test(r.url()))net.push(r.url())})
 const state=()=>p.evaluate(()=>readTrial()),press=k=>p.keyboard.press(k),delay=t=>p.waitForTimeout(t)
 const shot=name=>p.screenshot({path:'qa/'+name+'.jpg',quality:89})
 const start=Date.now()
 await p.goto(url);await p.waitForFunction(()=>window.readTrial?.().triangles>0)
 const startupMs=Date.now()-start
 const gpu=await p.evaluate(()=>{const gl=document.querySelector('canvas').getContext('webgl2');return gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)})
 const cdp=await ctx.newCDPSession(p);await cdp.send('Performance.enable')
 const metrics=async()=>Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.filter(m=>['TaskDuration','ScriptDuration','JSHeapUsedSize','Nodes'].includes(m.name)).map(m=>[m.name,m.value]))
 await press('Enter');await p.keyboard.down('Space');await delay(750);await p.keyboard.up('Space')
 await press('Escape');const paused=await state();assert.equal(paused.mode,'pause');assert.ok(paused.y>0)
 await delay(120);assert.equal((await state()).time,paused.time)
 await press('Escape');await p.keyboard.down('d');await p.keyboard.down('j');await delay(730)
 assert.ok((await state()).boss<4530)
 await p.keyboard.up('d');await p.keyboard.up('j')
 const resets=[]
 for(let i=0;i<100;i++){
  await press('Escape');const then=Date.now()
  await p.click('#retry',{force:true})
  assert.equal((await state()).hp,100)
  await p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))))
  resets.push([Date.now()-then])
 }
 await delay(260);assert.equal((await state()).audio,'running')
 console.log('startup',startupMs,'100 resets',summary(resets),gpu)
 const readings=[]
 monitor=spawn('nvidia-smi',['--query-gpu=utilization.gpu,memory.used','--format=csv,noheader,nounits','-l','1'],{windowsHide:true})
 monitor.stdout.on('data',b=>{for(const l of b.toString().trim().split('\n')){const pair=l.split(',').map(Number);if(pair.length===2&&pair.every(Number.isFinite))readings.push(pair)}})
 monitor.on('error',()=>{})
 const sessions=[]
 do{
 const before=await metrics(),first=Date.now()
 await p.evaluate(()=>{window.profileSamples.length=0;window.frameData=[];let last;requestAnimationFrame(function track(t){
 if(last)frameData.push([t-last,...trialMetrics()])
 last=t;if(window.measure)requestAnimationFrame(track)
 });window.measure=true})
 let phase=0,checks=new Set()
 const drive=require('./pilot.cjs')(p)
 while(true){
  const g=await state();if(g.mode!=='play')break
  assert.ok(Date.now()-first<200000,'round timeout')
  await drive(g)
  if(g.phase!==phase){phase=g.phase;console.log('phase',phase,g.time,g.hp)}
  if(process.env.CAPTURE){
   const instant=g.lock?'skyfall':g.finish?'finish':g.seals?'seals':g.transition?'phase'+phase:g.time>4?'native':''
   if(instant&&!checks.has(instant)){checks.add(instant);await shot(instant)}
  }
  await delay(49)
 }
 await p.mouse.up();await p.evaluate(()=>window.measure=false)
 const after=await metrics()
 const rows=await p.evaluate(()=>frameData)
 const visible=[]
 let elapsed=0,previous=-1
 for(const row of rows){
  elapsed+=row[0]
  if(row[8]!==previous){visible.push([elapsed]);elapsed=0;previous=row[8]}
 }
 assert.ok(visible.length>100)
 const peak=i=>rows.reduce((v,r)=>Math.max(r[i],v),0)
 const s=await state()
 const sample=await p.evaluate(()=>profileSamples)
 const timing=r=>({poseMs:device(r.map(a=>[a[5]])),effectsMs:device(r.map(a=>[a[6]])),callbackMs:device(r.map(a=>[a[3]])),gpuMs:device(r.filter(a=>a[4]>0).map(a=>[a[4]]))})
 const textures=await p.evaluate(()=>texInfo)
 const report={fenceDelayMs:device((await p.evaluate(()=>window.fences)).map(v=>[v])),textures,timing:timing(sample),fxTiming:timing(sample.filter(r=>r[2]>100)),transitionTiming:timing(sample.filter(r=>r[1])),tailwind:s.links,skims:s.slips,duration:(Date.now()-first)/1000,sim:s.time,end:s.end,score:s.score,sunstrikes:s.resonance,contacts:s.contacts,releases:s.releases,hp:s.hp,perfect:s.perfect,combos:s.combos,overall:summary(rows),rendered:summary(visible),phases:[0,1,2].map(n=>summary(rows.filter(r=>r[1]===n))),transitions:summary(rows.filter(r=>r[2]>0)),effects:summary(rows.filter(r=>r[4]>100)),peakParticles:peak(4),peakVoices:peak(5),peakCalls:peak(6),peakTriangles:peak(7),before,after,resources:s.resources}
 sessions.push(report)
 console.log(report)
 fs.writeFileSync('qa/'+(process.env.GPU_PASS?'gpu':process.env.CAPTURE?'capture':soak>=10?'soak':'performance')+'.json',JSON.stringify({gpu,viewport:p.viewportSize(),startupMs,restarts:summary(resets),sessions,deviceSamples:readings.length,deviceGpuPct:device(readings),deviceMemoryMiB:device(readings.map(r=>[r[1]]))},null,2))
 await p.waitForFunction(()=>readTrial().mode==='result')
 assert.equal(s.end,'Victory')
 assert.ok(s.perfect>=1&&s.combos>=1&&s.seals===0)
 assert.ok(report.transitions.frames>10&&report.effects.frames>10)
 assert.ok(report.peakVoices<100)
 assert.equal(s.audio,'running')
 if(sessions.reduce((total,r)=>total+r.sim,0)/60>=soak)break
 await press('Enter')
 }while(true)
 monitor.kill()
 await shot('victory')
 await p.fill('#alias','SKY');await p.click('#save')
 assert.match(await p.evaluate(()=>localStorage.getItem('divine-4-0')),/SKY/)
 await p.reload();await p.click('#ranks');await p.waitForSelector('#board')
 assert.match(await p.innerText('#board'),/SKY/)
 const second=ctx.waitForEvent('page');await p.click('#second');const board=await second
 await board.waitForSelector('#board');assert.match(await board.innerText('#board'),/SKY/)
 await shot('records');await p.click('#resume');await p.click('#start')
 await p.keyboard.down('j')
 await p.waitForFunction(()=>readTrial().mode==='result',null,{timeout:110000})
 await p.keyboard.up('j');assert.equal((await state()).end,'Defeat');await shot('defeat')
 await p.fill('#alias','TEST');await p.click('#save');assert.match(await board.innerText('#board'),/TEST/)
 assert.deepEqual(net,[]);assert.deepEqual(errors,[])
 console.log('offline OK', (await state()).resources)
 }finally{monitor?.kill();await b.close()}
})()

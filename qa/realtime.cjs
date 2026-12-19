// Native browser time, unmodified shipping game, no rAF interception, repeated file:// rounds.
const {chromium}=require('playwright-core'),fs=require('fs'),assert=require('node:assert/strict')
const {pathToFileURL}=require('url'),{createHash}=require('crypto')
const path=process.cwd()+'/AETHERBOUND.html'
const hash=()=>createHash('sha256').update(fs.readFileSync(path)).digest('hex')
const target=Number(process.env.WALL_MINUTES||5)*60
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 const log={build:hash(),target,viewport:{width:1280,height:800},errors:[],rounds:[],active:0,game:0,complete:false}
 const save=()=>fs.writeFileSync('qa/realtime.json',JSON.stringify(log,null,2))
 try{
 const page=await browser.newPage({viewport:log.viewport,offline:true})
 page.on('pageerror',e=>log.errors.push(e.message));page.on('request',r=>{if(/^https?:/.test(r.url()))log.errors.push(r.url())})
 await page.goto(pathToFileURL(path).href)
 await page.waitForFunction(()=>window.readTrial?.().calls>0)
 const read=()=>page.evaluate(()=>readTrial())
 const start=performance.now()
 log.start=new Date().toISOString()
 await page.click('#start')
 for(let i=0;log.active<target||log.game<target;i++){
  const first=performance.now()
  const control=require('./pilot.cjs')(page)
  let current,peakVoices=0,peakParticles=0,frames=-1,peakGap=0,previous,acted=0
  while((current=await read()).mode==='play'){
   assert.ok(performance.now()-first<240000,'round stalled')
   assert.equal(current.audio,'running')
   peakVoices=Math.max(peakVoices,current.voices);peakParticles=Math.max(peakParticles,current.particles)
   const time=performance.now()
   if(previous)peakGap=Math.max(peakGap,time-previous)
   previous=time
   await control(current);acted++
   await page.waitForTimeout(49)
  }
  const duration=(performance.now()-first)/1000
  await page.mouse.up()
  await page.waitForFunction(()=>readTrial().mode==='result')
  const {time,route,score,end,phase,hp,resources,audio,resonance,links,perfect,pauses}=await read()
  const heap=await page.evaluate(()=>performance.memory?.usedJSHeapSize)
  log.rounds.push({duration,time,route,score,end,phase,hp,resources,audio,resonance,links,perfect,pauses,heap,peakVoices,peakParticles,peakGap,acted})
  log.active+=duration;log.game+=time;log.wall=(performance.now()-start)/1000
  save()
  console.log(i+1,log.active.toFixed(1),route,end,score,heap)
  assert.equal(pauses,0);assert.deepEqual(log.errors,[]);assert.equal(audio,'running');assert.ok(acted>100&&['Victory','Defeat'].includes(end))
  if(log.game>=target&&log.active>=target)break
  // Alternate courses through the visible menu, with two rapid direct retries between changes.
  if(i%3===0||i===1){
   await page.click('#home');await page.click('#next');assert.equal(await page.inputValue('#route'),String((route+1)%3))
   await page.click('#start')
  }else await page.click('#retry')
 }
 assert.equal(hash(),log.build)
 log.complete=true;log.finished=new Date().toISOString();save()
 }catch(e){log.errors.push(e.message);save();throw e}finally{await browser.close()}
})()

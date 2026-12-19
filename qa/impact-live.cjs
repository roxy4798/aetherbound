const assert=require('node:assert/strict'),{chromium}=require('playwright-core')
const {createHash}=require('node:crypto'),fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url')
const html=path.resolve('AETHERBOUND.html'),digest=()=>createHash('sha256').update(fs.readFileSync(html)).digest('hex')

;(async()=>{
 const before=digest(),results=[],errors=[],requests=[]
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--disable-background-networking']})
 try{
  for(const reduced of [false,true]){
   const context=await browser.newContext({offline:true,viewport:{width:1280,height:720},reducedMotion:reduced?'reduce':'no-preference'}),page=await context.newPage()
   page.on('pageerror',e=>errors.push(e.message))
   page.on('request',r=>{if(/^https?:/i.test(r.url()))requests.push(r.url())})
   await page.addInitScript(()=>sessionStorage.setItem('aetherbound-v7-opening','seen'))
   await page.goto(pathToFileURL(html).href,{waitUntil:'domcontentloaded'})
   await page.locator('#veil').waitFor({state:'visible',timeout:45000})
   await page.locator('#start').click()
   await page.waitForFunction(()=>window.readTrial?.().mode==='play',null,{timeout:10000})
   await page.evaluate(()=>{
    window.__impactSamples=[]
    const sample=()=>{
     const g=window.readTrial()
     if(g.mode==='play'){
      if(g.starCount>=4)window.__impactSamples.push({hits:g.hits,hold:g.impactHold})
      requestAnimationFrame(sample)
     }
    }
    requestAnimationFrame(sample)
   })
   await page.mouse.move(640,450);await page.mouse.down({button:'left'})
   await page.waitForFunction(()=>window.readTrial().starCount>=4,null,{timeout:5000,polling:10})
   await page.mouse.up({button:'left'})
   await page.waitForFunction(()=>window.readTrial().hits>=4,null,{timeout:5000,polling:10})
   await page.waitForTimeout(100)
   const samples=await page.evaluate(()=>window.__impactSamples)
   assert(samples.length>0&&samples.every(s=>Number.isFinite(s.hold)),'impact hold telemetry missing')
   const contactHolds=samples.filter(s=>s.hits>=4&&s.hold>0).length
   if(reduced)assert.equal(contactHolds,0,'reduced motion still holds contact pose')
   else assert(contactHolds>0,'fourth Starfire impact did not hold pose')
   results.push({reduced,samples:samples.length,contactHolds})
   await context.close()
  }
  assert.equal(digest(),before);assert.deepEqual(errors,[]);assert.deepEqual(requests,[])
  console.log(JSON.stringify({htmlSHA256:before,kind:'real browser input, sampled state; not a feel assessment',results,errors,requests}))
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
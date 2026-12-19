// Offline start-readiness regression; the probe observes the real start call, not timing.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const {createHash}=require('node:crypto'),{pathToFileURL}=require('node:url')
const {chromium}=require('playwright-core')
const file=path.resolve(process.env.AETHER_HTML||'AETHERBOUND.html')
const digest=()=>createHash('sha256').update(fs.readFileSync(file)).digest('hex')
const name=process.argv[2]
if(name&&!/^[a-z0-9][a-z0-9-]*$/i.test(name))throw Error('Use a new evidence directory name, not a path')
const dir=name?path.join('qa',name):null
if(dir)fs.mkdirSync(dir)

;(async()=>{
 const hash=digest(),errors=[],requests=[],failures=[]
 const browser=await chromium.launch({channel:process.env.AETHER_BROWSER||'chrome',headless:false,args:['--window-size=1280,720']})
 try{
  const context=await browser.newContext({offline:true,viewport:{width:1280,height:720}})
  const page=await context.newPage()
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  page.on('request',r=>{if(!/^(file|blob|data):/.test(r.url()))requests.push(r.url())})
  await page.addInitScript(()=>{
   window.__junieStartEvidence=[]
   window.__junieStartClicks=[]
   document.addEventListener('click',e=>{
    if(e.target.closest('button')?.id==='start')window.__junieStartClicks.push({live:!!window.readTrial})
   },true)
   window.Function=new Proxy(Function,{construct(fn,args){
    if(args[1]==='GLB'){
     const marker='function start(){'
     if(!args[2].includes(marker))throw Error('Start instrumentation did not find the start marker')
     args[2]=args[2].replace(marker,`${marker}
      window.__junieStartEvidence.push({combatWarmed,shaders:warmQueue.length,textures:texQueue.length,inFlight:warmInFlight});`)
    }
    return Reflect.construct(fn,args)
   }})
  })
  await page.goto(pathToFileURL(file).href,{waitUntil:'commit'})
  await page.locator('#start').click({timeout:30000})
  await page.waitForFunction(()=>window.__junieStartEvidence.length===1,null,{timeout:60000})
  await page.waitForFunction(()=>window.readTrial?.().mode==='play',null,{timeout:10000})
  const cold=await page.evaluate(()=>({click:window.__junieStartClicks[0],start:window.__junieStartEvidence[0]}))
  assert(cold.click,'The cold click was not observed')
  if(cold.click.live)failures.push('The cold click did not arrive before the live game was ready')
  if(!cold.start.combatWarmed||cold.start.shaders||cold.start.textures||cold.start.inFlight)failures.push('Cold Start entered play before the queued warmup finished')
  await page.waitForTimeout(1000)
  if(dir)await page.screenshot({path:path.join(dir,'cold-fight.png')})
  await page.waitForFunction(()=>window.readTrial().combatWarmed,null,{timeout:60000})
  await page.keyboard.press('Escape')
  await page.locator('#home').click()
  await page.waitForFunction(()=>window.readTrial().mode==='title',null,{timeout:10000})
  await page.locator('#start').click()
  await page.waitForFunction(()=>window.__junieStartEvidence.length===2,null,{timeout:15000})
  const warm=await page.evaluate(()=>({click:window.__junieStartClicks[1],start:window.__junieStartEvidence[1]}))
  if(!warm.start.combatWarmed||warm.start.shaders||warm.start.textures||warm.start.inFlight)failures.push('Warm Start entered play before the queued warmup finished')
  if(digest()!==hash)failures.push('Canonical HTML changed during the test')
  if(errors.length)failures.push('Browser errors: '+errors.join('; '))
  if(requests.length)failures.push('External requests: '+requests.join('; '))
  const report={hash,browser:browser.version(),offline:true,instrumented:true,cold,warm,errors,requests,failures}
  if(dir)fs.writeFileSync(path.join(dir,'receipt.json'),JSON.stringify(report,null,2),{flag:'wx'})
  console.log(JSON.stringify(report,null,2))
  if(failures.length)process.exitCode=1
  await context.close()
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1})
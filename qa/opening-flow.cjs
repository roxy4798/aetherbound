// Verifies direct-to-menu instant entry (laggy opening removed): immediate #veil menu,
// no #cinematic/#loading curtain, silent before gesture, instant Start, clean return/reload & reduced motion.
const assert=require('node:assert/strict'),{chromium}=require('playwright-core')
const {createHash}=require('node:crypto')
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url')
const root=path.resolve(__dirname,'..'),html=path.join(root,'AETHERBOUND.html')
const dir=path.join(root,'qa','opening-evidence-20261217',process.argv[2]||'flow-a')
const digest=()=>createHash('sha256').update(fs.readFileSync(html)).digest('hex')

;(async()=>{
 fs.mkdirSync(dir,{recursive:false})
 const before=digest(),results=[],errors=[],requests=[]
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--disable-background-networking']})
 async function open(options={}){
  const context=await browser.newContext({offline:true,viewport:{width:1280,height:720},deviceScaleFactor:1,...options})
  const page=await context.newPage()
  page.on('pageerror',e=>errors.push(e.message))
  page.on('request',r=>{if(/^https?:/i.test(r.url()))requests.push(r.url())})
  return {context,page}
 }
 try{
  {
   const {context,page}=await open()
   await page.goto(pathToFileURL(html).href,{waitUntil:'domcontentloaded'})
   // Menu (#veil) must appear immediately with zero #cinematic or #loading blocker!
   await page.locator('#veil').waitFor({state:'visible',timeout:5000})
   assert.equal(await page.locator('#cinematic').count(),0,'laggy cinematic opening must be removed')
   assert.equal(await page.locator('#loading').count(),0,'loading curtain must be removed')
   await page.waitForFunction(()=>!!window.readTrial,null,{timeout:45000})
   assert.equal(await page.evaluate(()=>window.readTrial().audio),undefined,'no audio before gesture')
   await page.locator('#start').click()
   await page.waitForFunction(()=>window.readTrial().mode==='play',null,{timeout:10000})
   await page.waitForTimeout(1000)
   await page.screenshot({path:path.join(dir,'first-play.png')})
   await page.keyboard.press('Escape')
   await page.locator('#home').click({timeout:5000})
   await page.locator('#veil').waitFor({state:'visible',timeout:5000})
   await page.reload({waitUntil:'domcontentloaded'})
   await page.locator('#veil').waitFor({state:'visible',timeout:5000})
   await page.waitForFunction(()=>!!window.readTrial,null,{timeout:45000})
   results.push('direct menu entry, first play, return to title, same-tab reload')
   await context.close()
  }
  {
   const {context,page}=await open()
   await page.goto(pathToFileURL(html).href,{waitUntil:'domcontentloaded'})
   await page.locator('#veil').waitFor({state:'visible',timeout:5000})
   // Clicking Start early queues immediate launch as soon as engine hydrates.
   await page.locator('#start').click()
   await page.waitForFunction(()=>window.readTrial?.().mode==='play',null,{timeout:45000})
   results.push('early Start click launches combat cleanly')
   await context.close()
  }
  {
   const {context,page}=await open()
   await page.goto(pathToFileURL(html).href,{waitUntil:'domcontentloaded'})
   await page.waitForFunction(()=>!!window.readTrial,null,{timeout:45000})
   await page.locator('#listen').click()
   await page.waitForFunction(()=>window.readTrial?.().audio==='running',null,{timeout:5000})
   results.push('menu Hear the Meridian enables live audio')
   await context.close()
  }
  {
   const {context,page}=await open({reducedMotion:'reduce'})
   await page.goto(pathToFileURL(html).href,{waitUntil:'domcontentloaded'})
   await page.locator('#veil').waitFor({state:'visible',timeout:5000})
   await page.waitForFunction(()=>!!window.readTrial,null,{timeout:45000})
   assert.equal(await page.evaluate(()=>window.readTrial().mode),'title')
   results.push('reduced motion opens directly to menu')
   await context.close()
  }
  const after=digest()
  assert.equal(after,before,'canonical HTML changed during run')
  assert.deepEqual(errors,[],'page errors');assert.deepEqual(requests,[],'external requests')
  fs.writeFileSync(path.join(dir,'receipt.json'),JSON.stringify({htmlSHA256:before,results,errors,requests},null,2),{flag:'wx'})
  console.log(JSON.stringify({htmlSHA256:before,passed:results,dir}))
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

const assert=require('node:assert/strict'),{chromium}=require('playwright-core')
const {createHash}=require('node:crypto'),fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url')
const html=path.resolve('AETHERBOUND.html'),digest=()=>createHash('sha256').update(fs.readFileSync(html)).digest('hex')

;(async()=>{
 const before=digest(),errors=[],requests=[]
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--disable-background-networking']})
 try{
  const context=await browser.newContext({offline:true,viewport:{width:1280,height:720}}),page=await context.newPage()
  page.on('pageerror',e=>errors.push(e.message))
  page.on('request',r=>{if(/^https?:/i.test(r.url()))requests.push(r.url())})
  await page.addInitScript(()=>sessionStorage.setItem('aetherbound-v7-opening','seen'))
  await page.goto(pathToFileURL(html).href,{waitUntil:'domcontentloaded'})
  await page.locator('#veil').waitFor({state:'visible',timeout:45000})
  await page.waitForFunction(()=>!!window.readTrial,null,{timeout:45000})
  await page.locator('#settings').click()
  const samples=[]
  for(const [quality,max] of [['.72',0],['.92',4],['1',4],['.92',4]]){
   await page.locator('#quality').selectOption(quality)
   await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
   const state=await page.evaluate(()=>{
    const gl=document.querySelector('canvas').getContext('webgl2')
    return {selected:document.getElementById('quality').value,samples:window.readTrial().antialiasSamples,
     supported:Array.from(gl.getInternalformatParameter(gl.RENDERBUFFER,gl.RGBA16F,gl.SAMPLES)||[]),error:gl.getError()}
   })
   assert.equal(state.selected,quality);assert(Number.isInteger(state.samples),'missing multisample state')
   const expected=Math.max(0,...state.supported.filter(n=>n<=max))
   assert.equal(state.samples,expected);assert.equal(state.error,0)
   samples.push(state)
  }
  assert.equal(digest(),before);assert.deepEqual(errors,[]);assert.deepEqual(requests,[])
  console.log(JSON.stringify({htmlSHA256:before,samples,errors,requests}))
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
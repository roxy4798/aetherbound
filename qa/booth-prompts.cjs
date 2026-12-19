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
  await page.locator('#nextCtrl').click()
  assert.equal(await page.locator('#ctrlMode').inputValue(),'1')
  await page.locator('#start').click()
  await page.waitForFunction(()=>window.readTrial?.().mode==='play',null,{timeout:10000})
  await page.waitForTimeout(400)
  const tip=await page.locator('#tip').innerText()
  assert(tip.includes('E FOR SMART SPELL'),'incorrect Booth guidance: '+tip)
  assert(!tip.includes('Q/E FOR COMBOS'),'Standard guidance displayed in Booth mode')
  assert.equal(digest(),before);assert.deepEqual(errors,[]);assert.deepEqual(requests,[])
  console.log(JSON.stringify({htmlSHA256:before,mode:'Booth 3-Btn',tip,errors,requests}))
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
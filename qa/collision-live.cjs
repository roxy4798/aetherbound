const assert=require('node:assert/strict'),{chromium}=require('playwright-core')
const {createHash}=require('node:crypto'),fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url')
const root=path.resolve(__dirname,'..'),html=path.join(root,'AETHERBOUND.html')
const dir=path.join(root,'qa','opening-evidence-20261217',process.argv[2]||'collision-a')
const strategy=process.argv[3]||'12.91',release=Number(strategy),digest=()=>createHash('sha256').update(fs.readFileSync(html)).digest('hex')

;(async()=>{
 fs.mkdirSync(dir,{recursive:false})
 const before=digest(),errors=[],requests=[]
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--disable-background-networking']})
 try{
  const context=await browser.newContext({offline:true,viewport:{width:1280,height:720},deviceScaleFactor:1,recordVideo:{dir,size:{width:1280,height:720}}})
  const page=await context.newPage(),video=page.video()
  page.on('pageerror',e=>errors.push(e.message))
  page.on('request',r=>{if(/^https?:/i.test(r.url()))requests.push(r.url())})
  await page.goto(pathToFileURL(html).href,{waitUntil:'domcontentloaded'})
  await page.locator('#veil').waitFor({state:'visible',timeout:10000})
  await page.waitForFunction(()=>!!window.readTrial,null,{timeout:60000})
  await page.locator('#start').click()
  await page.waitForFunction(()=>window.readTrial?.().mode==='play',null,{timeout:10000})
  await page.mouse.move(640,571);await page.mouse.down({button:'left'})
  await page.waitForFunction(({target,reactive})=>{
   const state=window.readTrial()
   return reactive?state.mana>=99.99&&state.warn==='fan'&&state.next>0&&state.next<=.12:state.time>=target
  },{target:release,reactive:strategy==='reactive'},{timeout:30000,polling:10})
  const beforeRelease=await page.evaluate(()=>readTrial())
  assert(beforeRelease.mana>=99.99,'Nova was not fully charged')
  await page.mouse.up({button:'left'})
  try{await page.waitForFunction(()=>!!window.readTrial().clash,null,{timeout:3500,polling:10})}
  catch(error){
   const afterRelease=await page.evaluate(()=>readTrial())
   fs.writeFileSync(path.join(dir,'attempt.json'),JSON.stringify({htmlSHA256:before,strategy,beforeRelease,afterRelease,errors,requests},null,2),{flag:'wx'})
   console.log(JSON.stringify({release:beforeRelease.time,player:[beforeRelease.x,beforeRelease.y,beforeRelease.z],boss:[beforeRelease.bx,beforeRelease.bossY,beforeRelease.bz],pattern:beforeRelease.pattern,warn:beforeRelease.warn,after:afterRelease.time,clashesWon:afterRelease.clashesWon,clashesLost:afterRelease.clashesLost}))
   throw error
  }
  const clash=await page.evaluate(()=>readTrial())
  assert(await page.locator('#clashHud').isVisible(),'collision prompt not visible')
  await page.screenshot({path:path.join(dir,'collision.png')})
  for(let i=0;i<4;i++){await page.keyboard.press('KeyJ');await page.waitForTimeout(100)}
  await page.waitForFunction(()=>window.readTrial().clashesWon===1,null,{timeout:2500})
  const after=await page.evaluate(()=>readTrial())
  assert(after.damage>clash.damage,'collision victory did not damage Vesper')
  await page.screenshot({path:path.join(dir,'after.png')})
  assert.equal(digest(),before);assert.deepEqual(errors,[]);assert.deepEqual(requests,[])
  await page.close();await video.saveAs(path.join(dir,'collision-silent.webm'));await context.close()
  fs.writeFileSync(path.join(dir,'receipt.json'),JSON.stringify({htmlSHA256:before,kind:'real browser input, video silent',strategy,beforeRelease,clash,after,errors,requests},null,2),{flag:'wx'})
  console.log(JSON.stringify({htmlSHA256:before,release:beforeRelease.time,clash:clash.time,pressure:clash.clash.pressure,clashesWon:after.clashesWon,dir}))
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
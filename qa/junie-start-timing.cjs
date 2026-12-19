// Screenshot-free offline timings; GPU driver cache is not cleared or claimed cold.
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path')
const {createHash}=require('node:crypto'),{pathToFileURL}=require('node:url')
const {execFileSync}=require('node:child_process')
const {chromium}=require('playwright-core')
const approvedCommit='847b04e74e4b2660eb9dd91d7cc98fb2f1837949'
const approvedHash='cc6a90c37453dc8a0234c6e0bdadf8b326b810f7a6cb6da033b02f5f68f7ad8e'
const candidate=path.resolve(process.argv[2]||'AETHERBOUND.html')
const name=process.argv[3]
if(!name||!/^[a-z0-9][a-z0-9-]*$/i.test(name))throw Error('Supply a new evidence directory name')
const dir=path.join('qa',name);fs.mkdirSync(dir)
const digest=file=>createHash('sha256').update(fs.readFileSync(file)).digest('hex')
const approved=path.resolve(dir,'approved.html')
fs.writeFileSync(approved,execFileSync('git',['show',approvedCommit+':AETHERBOUND.html'],{maxBuffer:32*1024*1024}),{flag:'wx'})
assert.equal(digest(approved),approvedHash,'Approved Git blob does not match the owner-approved digest')

async function run(label,file){
 const hash=digest(file),errors=[],requests=[]
 const browser=await chromium.launch({channel:process.env.AETHER_BROWSER||'chrome',headless:false,args:['--window-size=1280,720','--disable-gpu-shader-disk-cache','--disable-backgrounding-occluded-windows','--disable-renderer-backgrounding','--disable-background-timer-throttling']})
 try{
  const context=await browser.newContext({offline:true,viewport:{width:1280,height:720}})
  const page=await context.newPage()
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  page.on('request',r=>{if(!/^(file|blob|data):/.test(r.url()))requests.push(r.url())})
  await page.addInitScript(()=>{
   window.__junieTiming={clicks:[]}
   document.addEventListener('click',e=>{
    if(e.target.closest('button')?.id==='start')window.__junieTiming.clicks.push({at:performance.now(),trusted:e.isTrusted,live:!!window.readTrial})
   },true)
   document.addEventListener('DOMContentLoaded',()=>{
    const hud=document.getElementById('hud')
    if(!hud)throw Error('HUD timing target missing')
    new MutationObserver(()=>{
     const current=window.__junieTiming.clicks.at(-1)
     if(!hud.hidden&&current&&current.hudAt===undefined){
      current.hudAt=performance.now()
      requestAnimationFrame(()=>requestAnimationFrame(()=>{current.twoRafAt=performance.now()}))
     }
    }).observe(hud,{attributes:true,attributeFilter:['hidden']})
   },{once:true})
  })
  await page.bringToFront()
  await page.goto(pathToFileURL(file).href,{waitUntil:'commit'})
  await page.locator('#start').click({timeout:30000})
  await page.waitForFunction(()=>window.__junieTiming.clicks[0]?.twoRafAt!==undefined,null,{timeout:90000,polling:100})
  const cold=await page.evaluate(()=>window.__junieTiming.clicks[0])
  await page.waitForFunction(()=>window.readTrial?.().combatWarmed,null,{timeout:90000,polling:250})
  await page.keyboard.press('Escape')
  await page.locator('#home').click()
  await page.waitForFunction(()=>window.readTrial().mode==='title',null,{timeout:10000,polling:100})
  await page.locator('#start').click()
  await page.waitForFunction(()=>window.__junieTiming.clicks[1]?.twoRafAt!==undefined,null,{timeout:30000,polling:100})
  const warm=await page.evaluate(()=>window.__junieTiming.clicks[1])
  const machine=await page.evaluate(()=>{
   const gl=document.querySelector('canvas').getContext('webgl2')
   const debug=gl?.getExtension('WEBGL_debug_renderer_info')
   return {userAgent:navigator.userAgent,hardwareConcurrency:navigator.hardwareConcurrency,devicePixelRatio,
    renderer:gl?.getParameter(debug?.UNMASKED_RENDERER_WEBGL||gl.RENDERER)||'unavailable'}
  })
  await context.close()
  assert.equal(digest(file),hash,'HTML changed during its timed run')
  assert.equal(errors.length,0,'Browser errors: '+errors.join('; '))
  assert.equal(requests.length,0,'External requests: '+requests.join('; '))
  assert(cold.trusted&&warm.trusted,'Start inputs must be browser-dispatched clicks')
  assert.equal(cold.live,false,'The first click was not the early-Start path')
  const ms=x=>Math.round(x*10)/10
  const timing=x=>({navigationToClickMs:ms(x.at),clickToHudMs:ms(x.hudAt-x.at),clickToTwoRafMs:ms(x.twoRafAt-x.at),trusted:x.trusted,liveAtClick:x.live})
  return {label,hash,browser:browser.version(),machine,cold:timing(cold),warm:timing(warm),errors,requests}
 }finally{await browser.close()}
}

;(async()=>{
 const order=[['approved',approved],['candidate',candidate],['candidate',candidate],['approved',approved]],runs=[]
 for(const [label,file] of order){
  const row=await run(label,file);runs.push(row);console.log(JSON.stringify(row))
 }
 const report={approvedCommit,method:'Fresh Chromium browser per run, offline file://, real clicks, DOM visibility observer, no screenshots/readback/profiler; two rAF callbacks are not a presented-frame measurement.',gpuCache:'Chromium GPU shader disk cache disabled; external driver cache uncontrolled.',cpu:os.cpus()[0]?.model,ramBytes:os.totalmem(),runs}
 fs.writeFileSync(path.join(dir,'receipt.json'),JSON.stringify(report,null,2),{flag:'wx'})
 console.log('Timing receipt: '+path.join(dir,'receipt.json'))
})().catch(error=>{console.error(error);process.exitCode=1})
// AETHERBOUND V6 Production Quality Gate — Real Headed Chrome + Edge Offline Verification.
// Tests file:// offline boot, zero external requests, zero console/page errors, shader warmup
// frame-time percentiles (P50/P95/P99/MAX) during multi-ability casts, and Booth 3-Button mode.
const {chromium}=require('playwright-core'),fs=require('fs'),path=require('path'),crypto=require('crypto')

const htmlPath=path.resolve('AETHERBOUND.html')
const fileUrl='file:///'+htmlPath.replace(/\\/g,'/')
const sha256=crypto.createHash('sha256').update(fs.readFileSync(htmlPath)).digest('hex').toUpperCase()

async function testBrowser(channel,captureShots=false){
 const b=await chromium.launch({channel,headless:false,args:['--window-size=1920,1200']})
 const errors=[],reqs=[]
 try{
  const ctx=await b.newContext({viewport:{width:1920,height:1200},offline:true})
  const p=await ctx.newPage()
  p.on('pageerror',e=>errors.push('PAGE:'+e.message))
  p.on('console',m=>{if(m.type()==='error')errors.push('CON:'+m.text())})
  p.on('request',r=>{
   const u=r.url()
   if(!u.startsWith('file:')&&!u.startsWith('blob:')&&!u.startsWith('data:'))reqs.push(u)
  })

  const t0=Date.now()
  await p.goto(fileUrl)
  await p.waitForSelector('#start',{state:'visible',timeout:25000})
  const bootMs=Date.now()-t0
  await p.waitForTimeout(700)
  if(captureShots){
   await p.screenshot({path:'qa/v6-final-title.jpg',type:'jpeg',quality:92})
  }

  // Test Standard Mode full multi-ability cast frame times on real GPU
  await p.click('#start')
  await p.waitForTimeout(1600)
  const ft=await p.evaluate(async()=>{
   const samples=[];let last=performance.now()
   return new Promise(res=>{
    let n=0
    function step(now){
     samples.push(now-last);last=now;n++
     if(n===10)window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyQ'}))
     if(n===25)window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyE'}))
     if(n===40)window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyG'}))
     if(n===55)window.dispatchEvent(new KeyboardEvent('keydown',{code:'Space'}))
     if(n===70)window.dispatchEvent(new KeyboardEvent('keydown',{code:'ShiftLeft'}))
     if(n<180)requestAnimationFrame(step);else res(samples.slice(2))
    }
    requestAnimationFrame(step)
   })
  })
  const s=[...ft].sort((a,b)=>a-b)
  const perf={
   bootMs,
   p50:+s[Math.floor(s.length*.5)].toFixed(1),
   p95:+s[Math.floor(s.length*.95)].toFixed(1),
   p99:+s[Math.floor(s.length*.99)].toFixed(1),
   max:+s[s.length-1].toFixed(1),
   over22:ft.filter(x=>x>22).length
  }

  if(captureShots){
   await p.screenshot({path:'qa/v6-final-combat.jpg',type:'jpeg',quality:92})
   // Return to Title, switch to Booth 3-Button mode, verify key labels & combat HUD!
   await p.keyboard.press('Escape')
   await p.waitForTimeout(250)
   await p.click('#home')
   await p.waitForSelector('#nextCtrl',{state:'visible',timeout:5000})
   await p.click('#nextCtrl')
   await p.waitForTimeout(250)
   const ctrlLabel=await p.locator('#ctrlName').textContent()
   await p.click('#start')
   await p.waitForTimeout(1500)
   await p.mouse.move(960,540)
   await p.keyboard.press('KeyE') // Smart Spell in Booth 3-Btn mode!
   await p.waitForTimeout(550)
   await p.screenshot({path:'qa/v6-final-booth-mode.jpg',type:'jpeg',quality:92})
   const frostKey=await p.locator('#slot-frost .skill-key').textContent()
   perf.boothModeCheck={ctrlLabel:ctrlLabel.trim(),frostKey:frostKey.trim()}
  }

  const trial=await p.evaluate(()=>window.readTrial?.())
  return {
   browser:channel,offline:true,viewport:'1920x1200',
   errors,externalRequests:reqs.length,perf,
   triangles:trial?.triangles,calls:trial?.calls
  }
 }finally{
  await b.close()
 }
}

;(async()=>{
 const chrome=await testBrowser('chrome',true)
 const edge=await testBrowser('msedge',false)
 const report={
  sha256,
  bytes:fs.statSync(htmlPath).size,
  testedAt:new Date().toISOString(),
  browsers:[chrome,edge]
 }
 fs.writeFileSync('qa/v6-gate-perf.json',JSON.stringify(report,null,2))
 console.log(JSON.stringify(report,null,2))
 if(chrome.errors.length||edge.errors.length||chrome.externalRequests||edge.externalRequests)process.exitCode=1
})()

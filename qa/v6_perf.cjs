// 1920x1200 Native Offline Performance, Reset & Persistence Regression Suite for V6.
const {chromium}=require('playwright-core'),fs=require('fs'),url=require('url'),crypto=require('crypto')

;(async()=>{
 const htmlBuf=fs.readFileSync('AETHERBOUND.html')
 const sha=crypto.createHash('sha256').update(htmlBuf).digest('hex')
 const b=await chromium.launch({channel:'chrome'})
 const errors=[],reqs=[]
 try{
  const p=await b.newPage({offline:true,viewport:{width:1920,height:1200}})
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  p.on('request',r=>{if(!r.url().startsWith('file:')&&!r.url().startsWith('blob:')&&!r.url().startsWith('data:'))reqs.push(r.url())})

  const t0=Date.now()
  await p.goto(url.pathToFileURL(process.cwd()+'/AETHERBOUND.html').href)
  await p.waitForFunction(()=>window.readTrial?.().calls>0)
  const coldMs=Date.now()-t0

  // Measure title frame times (120 frames)
  const titleFrames=await p.evaluate(()=>new Promise(res=>{
   const d=[];let prev=performance.now()
   function step(now){d.push(now-prev);prev=now;if(d.length>=120)res(d);else requestAnimationFrame(step)}
   requestAnimationFrame(step)
  }))

  // Start play and measure 300 active combat frames while firing abilities
  await p.click('#start')
  await p.waitForTimeout(600)
  await p.mouse.move(780,440)
  await p.mouse.down({button:'left'})
  await p.keyboard.press('KeyQ')
  await p.waitForTimeout(180)
  await p.keyboard.press('KeyE')
  await p.keyboard.press('KeyG')
  await p.keyboard.press('ShiftLeft')

  const combatData=await p.evaluate(()=>new Promise(res=>{
   const d=[],calls=[],tris=[];let prev=performance.now()
   function step(now){
    d.push(now-prev);prev=now
    const m=window.readTrial()
    calls.push(m.calls);tris.push(m.triangles)
    if(d.length>=300)res({d,calls,tris})
    else requestAnimationFrame(step)
   }
   requestAnimationFrame(step)
  }))
  await p.mouse.up({button:'left'})

  // Verify pause -> resume -> 20 rapid resets -> zero exceptions
  await p.keyboard.press('Escape');await p.waitForTimeout(120)
  const pausedMode=await p.evaluate(()=>readTrial().mode)
  await p.click('#resume');await p.waitForTimeout(120)
  const resumedMode=await p.evaluate(()=>readTrial().mode)

  const resetTimes=[]
  for(let i=0;i<20;i++){
   const r0=Date.now()
   await p.keyboard.press('Escape')
   await p.click('#retry')
   await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
   resetTimes.push(Date.now()-r0)
  }

  // Check fonts loaded offline
  const loadedFonts=await p.evaluate(async()=>{
   await document.fonts.ready
   return [...document.fonts].filter(f=>f.status==='loaded').map(f=>`${f.family}:${f.weight}:${f.style}`)
  })

  const pct=(arr,q)=>{const s=[...arr].sort((a,b)=>a-b);return Number(s[Math.min(s.length-1,Math.floor(s.length*q))].toFixed(2))}
  const report={
   bytes:htmlBuf.length,sha256:sha,viewport:'1920x1200',
   coldStartMs:coldMs,
   titleMedianMs:pct(titleFrames,.5),titleP95Ms:pct(titleFrames,.95),titleP99Ms:pct(titleFrames,.99),
   combatMedianMs:pct(combatData.d,.5),combatP95Ms:pct(combatData.d,.95),combatP99Ms:pct(combatData.d,.99),
   combatFpsEstimate:Number((1000/pct(combatData.d,.5)).toFixed(1)),
   peakDrawCalls:Math.max(...combatData.calls),peakTriangles:Math.max(...combatData.tris),
   resetMedianMs:pct(resetTimes,.5),resetMaxMs:Math.max(...resetTimes),
   pausedMode,resumedMode,loadedFontsCount:loadedFonts.length,
   errors,externalRequests:reqs
  }
  fs.writeFileSync('qa/v6-performance.json',JSON.stringify(report,null,2))
  console.log(JSON.stringify(report,null,2))
  if(errors.length||reqs.length||pausedMode!=='pause'||resumedMode!=='play')process.exitCode=1
 }finally{
  await b.close()
 }
})()

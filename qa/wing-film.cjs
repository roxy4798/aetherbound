const assert=require('node:assert/strict'),{chromium}=require('playwright-core')
const {createHash}=require('node:crypto')
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url')
const {decodeCaptureData}=require('./capture-data.cjs')
const root=path.resolve(__dirname,'..'),html=path.join(root,'AETHERBOUND.html')
const dir=path.join(root,'qa/wings/final/film')
const uri=file=>pathToFileURL(path.join(root,file)).href
const digest=()=>createHash('sha256').update(fs.readFileSync(html)).digest('hex')

;(async()=>{
 fs.mkdirSync(dir,{recursive:true})
 const before=digest(),events=[],errors=[],requests=[],title='AETHERBOUND_FLIGHT_STUDY'
 const browser=await chromium.launch({channel:'chrome',headless:false,args:[
  '--window-size=1280,800','--disable-background-networking','--disable-background-timer-throttling',
  '--disable-backgrounding-occluded-windows','--disable-renderer-backgrounding',
  '--auto-select-tab-capture-source-by-title='+title
 ]})
 try{
  const context=await browser.newContext({offline:true,viewport:{width:1280,height:720},deviceScaleFactor:1})
  const game=await context.newPage()
  game.on('pageerror',e=>errors.push(e.message))
  game.on('request',r=>{if(/^https?:/i.test(r.url()))requests.push(r.url())})
  await game.addInitScript(t=>document.addEventListener('DOMContentLoaded',()=>document.title=t,{once:true}),title)
  await game.goto(uri('package.json'),{waitUntil:'domcontentloaded'})
  await game.evaluate(t=>{document.title=t},title)
  const control=await context.newPage()
  await control.goto(uri('package.json'),{waitUntil:'domcontentloaded'})
  await control.evaluate(()=>{
   document.title='AETHERBOUND_RECORDER'
   const button=document.createElement('button');button.id='record';button.textContent='Record';document.body.replaceChildren(button)
   button.onclick=async()=>{
    try{
     const stream=await navigator.mediaDevices.getDisplayMedia({
      video:{displaySurface:'browser',frameRate:30},
      audio:{channelCount:2,sampleRate:48000,autoGainControl:false,noiseSuppression:false,echoCancellation:false},
      selfBrowserSurface:'exclude'
     })
     const audio=stream.getAudioTracks(),video=stream.getVideoTracks()
     if(audio.length!==1||video.length!==1||video[0].getSettings().displaySurface!=='browser')throw Error('Missing browser video or audio track')
     const recorder=new MediaRecorder(stream,{mimeType:'video/webm;codecs=vp8,opus',videoBitsPerSecond:8000000,audioBitsPerSecond:192000})
     window.capture={stream,recorder,chunks:[],settings:{audio:audio[0].getSettings(),video:video[0].getSettings()}}
     recorder.ondataavailable=e=>window.capture.chunks.push(e.data)
     recorder.onerror=e=>{window.captureError=String(e.error||'MediaRecorder error')}
     recorder.addEventListener('start',()=>{window.capture.started=Date.now()},{once:true})
     recorder.start(250)
    }catch(e){window.captureError=String(e)}
   }
  })
  await control.locator('#record').click()
  await control.waitForFunction(()=>window.captureError||window.capture?.started,null,{timeout:15000})
  const capture=await control.evaluate(()=>({error:window.captureError,started:window.capture?.started,settings:window.capture?.settings}))
  if(capture.error)throw Error(capture.error)
  await game.bringToFront()
  // Only this test context has staged starting states, simulated keys and a shot label.
  await game.addInitScript(()=>{
   window.Function=new Proxy(Function,{construct(fn,args){
    if(args[1]==='GLB')args[2]=args[2].replace('async function boot(){',`
     const label=document.createElement('div')
     label.style.cssText='position:fixed;left:2.2%;top:16%;background:#081026bb;border-left:2px solid #f2c17b;padding:7px 12px;font:600 13px/1.25 system-ui;letter-spacing:2px;color:#ffdfa0;z-index:40;pointer-events:none'
     document.body.appendChild(label)
     window.rollScene=(item)=>{
      start();launching=false;clock=12;camInit=false;freeze=0
      document.getElementById('curtain').getAnimations().forEach(a=>a.cancel())
      Object.assign(g,{time:12,age:0,y:9.6,z:33,bossY:9.5,next:3,held:false},item.extra)
      airBlend=1;rememberPose(g)
      label.textContent=item.name==='final-blow'?'':item.name.toUpperCase().replaceAll('-',' ')
      label.hidden=!label.textContent
      window.shotQueue=item.seq
      window.elapsedTicks=0
      return Date.now()
     }
     async function boot(){`).replace('rememberPose(g);tick(g,kStep,effect);',`
      if(window.shotQueue?.length){
       const part=window.shotQueue[0]
       Object.assign(kStep,part[1]||{})
       if(--part[0]===0)window.shotQueue.shift()
      }
      window.elapsedTicks++
      rememberPose(g);tick(g,kStep,effect);`)
    return Reflect.construct(fn,args)
   }})
  })
  await game.goto(uri('AETHERBOUND.html'))
  await game.waitForFunction(()=>!!window.readTrial)
  await game.bringToFront()
  if(await game.evaluate(()=>readTrial().mode==='title'))await game.keyboard.press('Enter')
  await game.waitForFunction(()=>readTrial().mode==='play'||readTrial().mode==='pause')
  if(await game.evaluate(()=>readTrial().mode==='pause'))await game.keyboard.press('Escape')
  await game.waitForFunction(()=>window.readTrial().audio==='running')
  await game.waitForTimeout(1000)
  const fixtures=JSON.parse(fs.readFileSync(path.join(dir,'../casts/fixtures.json')))
  fixtures.sort((a,b)=>Number(a.name==='final-blow')-Number(b.name==='final-blow'))
  assert.equal(fixtures.length,43)
  for(const item of fixtures){
   const {name}=item,at=await game.evaluate(x=>rollScene(x),item)-capture.started
   await game.waitForFunction(()=>!window.shotQueue.length||!!readTrial().end,null,{timeout:12000})
   const point=await game.evaluate(()=>{const {mantle,comboLog,previous,end}=readTrial();return {mantle,comboLog,previous,end}})
   if(name==='ascension'){
    await game.waitForTimeout(1750);await game.keyboard.press('r')
    await game.waitForTimeout(2900)
   }else if(name==='final-blow'){
    await game.waitForFunction(()=>readTrial().mode==='result',null,{timeout:15000})
    await game.waitForTimeout(600)
   }else await game.waitForTimeout(name==='shield'?1600:Math.max(610,1200-item.seq.reduce((n,x)=>n+x[0],0)*1000/120))
   const last=await game.evaluate(()=>{const {mantle,mode,end}=readTrial();return {mantle,mode,end,ticks:window.elapsedTicks}})
   events.push({name,at,point,last,until:Date.now()-capture.started})
   console.log(name,at,last.ticks,last.mode)
  }
  const recording=await control.evaluate(async()=>{
   if(window.captureError)throw Error(window.captureError)
   const {stream,recorder,chunks}=window.capture
   await new Promise(resolve=>{recorder.addEventListener('stop',resolve,{once:true});recorder.stop()})
   stream.getTracks().forEach(t=>t.stop())
   const blob=new Blob(chunks,{type:recorder.mimeType})
   return new Promise((resolve,reject)=>{
    const reader=new FileReader()
    reader.onload=()=>{
     resolve({dataUrl:String(reader.result),size:blob.size,chunks:chunks.length,type:blob.type})
    }
    reader.onerror=()=>reject(reader.error);reader.readAsDataURL(blob)
   })
  })
  const after=digest()
  assert.equal(after,before,'canonical HTML changed during capture')
  assert.deepEqual(errors,[],'page errors');assert.deepEqual(requests,[],'external requests')
  const bytes=decodeCaptureData(recording.dataUrl,recording.size)
  fs.writeFileSync(path.join(dir,'moves.webm'),bytes)
  const receipt={sha:before,settings:capture.settings,events,bytes:bytes.length,errors,requests,method:'Offline Chrome tab audio and video. Staged simulation saves, queued inputs, real time rendering and QA shot labels.'}
  fs.writeFileSync(path.join(dir,'film.json'),JSON.stringify(receipt,null,2))
  console.log(bytes.length,before)
 }finally{await browser.close()}
})()

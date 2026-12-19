const assert=require('node:assert/strict'),{chromium}=require('playwright-core')
const {createHash}=require('node:crypto')
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url')
const {decodeCaptureData}=require('./capture-data.cjs')
const root=path.resolve(__dirname,'..'),html=path.join(root,'AETHERBOUND.html')
const dir=path.join(root,'qa','opening-evidence-20261217',process.argv[2]||'record-a')
const uri=file=>pathToFileURL(path.join(root,file)).href
const digest=()=>createHash('sha256').update(fs.readFileSync(html)).digest('hex')

;(async()=>{
 fs.mkdirSync(dir,{recursive:false})
 const before=digest(),events=[],errors=[],requests=[],title='AETHERBOUND_OPENING_CAPTURE'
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
  game.on('console',m=>{if(m.text().startsWith('AETHERBOUND_CAPTURE_EVENT '))events.push(JSON.parse(m.text().slice(26)))})
  await game.addInitScript(captureTitle=>document.addEventListener('DOMContentLoaded',()=>{
   document.title=captureTitle
   const el=document.getElementById('cinematic')
   if(!el)return
   new MutationObserver(()=>console.log('AETHERBOUND_CAPTURE_EVENT '+JSON.stringify({name:el.hidden?'end':'start',at:Date.now()})))
    .observe(el,{attributes:true,attributeFilter:['hidden']})
  },{once:true}),title)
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
  const cdp=await context.newCDPSession(game)
  await cdp.send('Emulation.setCPUThrottlingRate',{rate:process.env.AETHER_UNTHROTTLED==='1'?1:3})
  await game.goto(uri('AETHERBOUND.html'),{waitUntil:'domcontentloaded'})
  await game.locator('#boot-sound').click({timeout:15000})
  await cdp.send('Emulation.setCPUThrottlingRate',{rate:1})
  await game.locator('#cinematic').waitFor({state:'visible',timeout:60000})
  await game.waitForFunction(()=>window.readTrial?.().audio==='running',null,{timeout:5000})
  assert(await game.locator('#opening-sound').isDisabled(),'opening audio did not start')
  await game.locator('#veil').waitFor({state:'visible',timeout:15000})
  await game.waitForTimeout(2000)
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
  const starts=events.filter(e=>e.name==='start'),ends=events.filter(e=>e.name==='end')
  assert.equal(starts.length,1);assert.equal(ends.length,1)
  assert(ends[0].at>starts[0].at+5900&&ends[0].at<starts[0].at+7500,'opening duration out of range')
  const bytes=decodeCaptureData(recording.dataUrl,recording.size)
  fs.writeFileSync(path.join(dir,'full-capture.webm'),bytes,{flag:'wx'})
  const receipt={htmlSHA256:before,recordingStarted:capture.started,settings:capture.settings,events,
   openingOffsetSeconds:(starts[0].at-capture.started)/1000,openingDurationSeconds:(ends[0].at-starts[0].at)/1000,
   recordingBytes:bytes.length,chunks:recording.chunks,mime:recording.type,
   viewport:'1280x720',cpuThrottle:process.env.AETHER_UNTHROTTLED==='1'?'none':'3x during boot only',errors,requests}
  fs.writeFileSync(path.join(dir,'receipt.json'),JSON.stringify(receipt,null,2),{flag:'wx'})
  console.log(JSON.stringify({dir,...receipt}))
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
const assert=require('node:assert/strict'),{chromium}=require('playwright-core')
const {createHash}=require('node:crypto'),fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url')
const {decodeCaptureData}=require('./capture-data.cjs')
const root=path.resolve(__dirname,'..'),html=path.join(root,'AETHERBOUND.html')
const dir=path.join(root,'qa','opening-evidence-20261217',process.argv[2]||'booth-a')
const booth=process.argv[3]==='booth'
const uri=file=>pathToFileURL(path.join(root,file)).href
const digest=()=>createHash('sha256').update(fs.readFileSync(html)).digest('hex')

;(async()=>{
 fs.mkdirSync(dir,{recursive:false})
 const before=digest(),errors=[],requests=[],milestones=[],title='AETHERBOUND_BOOTH_CAPTURE'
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
  await game.goto(uri('package.json'),{waitUntil:'domcontentloaded'})
  await game.evaluate(t=>{document.title=t},title)
  const control=await context.newPage()
  await control.goto(uri('package.json'),{waitUntil:'domcontentloaded'})
  await control.evaluate(()=>{
   const button=document.createElement('button');button.id='record';button.textContent='Record';document.body.replaceChildren(button)
   button.onclick=async()=>{
    try{
     const stream=await navigator.mediaDevices.getDisplayMedia({video:{displaySurface:'browser',frameRate:30},audio:{channelCount:2,sampleRate:48000,autoGainControl:false,noiseSuppression:false,echoCancellation:false},selfBrowserSurface:'exclude'})
     const audio=stream.getAudioTracks(),video=stream.getVideoTracks()
     if(audio.length!==1||video.length!==1||video[0].getSettings().displaySurface!=='browser')throw Error('Missing browser video or audio track')
     const recorder=new MediaRecorder(stream,{mimeType:'video/webm;codecs=vp8,opus',videoBitsPerSecond:3000000,audioBitsPerSecond:160000})
     window.capture={stream,recorder,chunks:[],settings:{audio:audio[0].getSettings(),video:video[0].getSettings()}}
     recorder.ondataavailable=e=>window.capture.chunks.push(e.data)
     recorder.onerror=e=>{window.captureError=String(e.error||'MediaRecorder error')}
     recorder.addEventListener('start',()=>{window.capture.started=Date.now()},{once:true})
     recorder.start(500)
    }catch(e){window.captureError=String(e)}
   }
  })
  await control.locator('#record').click()
  await control.waitForFunction(()=>window.captureError||window.capture?.started,null,{timeout:15000})
  const capture=await control.evaluate(()=>({error:window.captureError,started:window.capture?.started,settings:window.capture?.settings}))
  if(capture.error)throw Error(capture.error)
  await game.bringToFront()
  await game.goto(uri('AETHERBOUND.html'),{waitUntil:'domcontentloaded'})
  await game.locator('#veil').waitFor({state:'visible',timeout:10000})
  await game.waitForFunction(()=>!!window.readTrial,null,{timeout:60000})
  if(booth){await game.locator('#nextCtrl').click();assert.equal(await game.locator('#ctrlMode').inputValue(),'1')}
  await game.locator('#start').click()
  await game.waitForFunction(()=>window.readTrial?.().mode==='play',null,{timeout:10000})
  const start=Date.now(),first=await game.evaluate(()=>readTrial())
  await game.waitForTimeout(1000)
  await game.screenshot({path:path.join(dir,'first-play.png')})
  let down=false,lastQ=0,lastE=0,lastBlade=0,lastShield=0,lastVoid=0,lastUlt=0,lastClash=0,phase=-1,clashShot=false,outcome
  while(Date.now()-start<170000){
   const g=await game.evaluate(()=>readTrial()),t=g.time
   if(g.phase!==phase){phase=g.phase;milestones.push({phase,t,wall:(Date.now()-start)/1000})}
   if(g.mode==='result'){outcome=g;break}
   if(g.mode==='play'){
    const mx=Math.sin(t*1.15)*.62,alt=g.wave?.type==='low'?.78:g.wave?.type==='high'?.16:Math.max(.22,Math.min(.74,(g.bossY-1)/46))
    const x=Math.round((.5+mx/3.4)*1280),y=Math.round((.90-alt/1.12)*720)
    await game.mouse.move(x,y)
    if(g.clash){
     if(!clashShot){clashShot=true;await game.screenshot({path:path.join(dir,'collision.png')})}
     if(down){await game.mouse.up({button:'left'});down=false}
     if(t-lastClash>.13){lastClash=t;await game.mouse.click(x,y,{button:'left'})}
    }else if(g.finish){
     if(down){await game.mouse.up({button:'left'});down=false}
     if(g.finish>.42)await game.mouse.click(x,y,{button:'left'})
    }else{
     const release=g.mana>=99.99&&(g.sync||g.voidRift||g.seals>0||g.mirror>0||g.lockedHeart)
     if(release&&down){await game.mouse.up({button:'left'});down=false}
     else if(!release&&!down){await game.mouse.down({button:'left'});down=true}
     const ring=g.wave&&!g.wave.passed&&g.wave.gap/g.wave.rate<.30
     const danger=(ring&&g.wave.type==='ring')||(g.lock&&g.dive>0&&g.dive<.88)||(g.danger&&!g.danger.active&&g.next<.22)
     if(danger&&g.cdShield<=0&&t-lastShield>.5){lastShield=t;await game.keyboard.press('Space')}
     else if(danger&&!g.shield&&!g.guard&&g.cd<=0)await game.mouse.click(x,y,{button:'right'})
     if(booth){
      if(t-lastE>.3){lastE=t;await game.keyboard.press('KeyE')}
      if(((g.ascensionGauge>=100&&g.ascension<=0)||(g.ascension>0&&g.ascension<2.8&&g.beamTime<=0))&&t-lastUlt>1.2){lastUlt=t;await game.keyboard.press('Space')}
     }else{
      if(g.cdVoid<=0&&!g.voidRift&&t>3&&t-lastVoid>1){lastVoid=t;await game.keyboard.press('KeyG')}
      if(g.cdFrost<=0&&g.frosted<=0&&t-lastQ>.8){lastQ=t;await game.keyboard.press('KeyQ')}
      if(g.cdStorm<=0&&(g.channel>0||g.frosted>0||g.counterReady>0||(g.voidRift&&g.voidRift.life<3.2))&&t-lastE>.8){lastE=t;await game.keyboard.press('KeyE')}
      if(g.cdBlade<=0&&(g.dashPrime>0||g.mirror>0||g.staggered>0||t>6)&&t-lastBlade>1){lastBlade=t;await game.keyboard.press('ShiftLeft')}
      if(((g.ascensionGauge>=100&&g.ascension<=0)||(g.ascension>0&&g.ascension<2.8&&g.beamTime<=0))&&t-lastUlt>1.2){lastUlt=t;await game.keyboard.press('KeyR')}
     }
    }
   }
   await game.waitForTimeout(55)
  }
  if(down)await game.mouse.up({button:'left'})
  assert(outcome,'encounter did not reach result within 170 seconds')
  await game.screenshot({path:path.join(dir,'result.png')})
  const duration=(Date.now()-start)/1000
  await game.locator('#retry').click()
  await game.waitForFunction(()=>window.readTrial?.().mode==='play',null,{timeout:10000})
  const next=await game.evaluate(()=>readTrial())
  assert.equal(next.hp,100);assert.equal(next.phase,0);assert.equal(next.score,0)
  assert.equal(next.clash,null);assert.equal(next.clashesWon,0);assert.equal(next.clashesLost,0)
  await game.screenshot({path:path.join(dir,'next-player.png')})
  const recording=await control.evaluate(async()=>{
   if(window.captureError)throw Error(window.captureError)
   const {stream,recorder,chunks}=window.capture
   await new Promise(resolve=>{recorder.addEventListener('stop',resolve,{once:true});recorder.stop()})
   stream.getTracks().forEach(t=>t.stop())
   const blob=new Blob(chunks,{type:recorder.mimeType})
   return new Promise((resolve,reject)=>{
    const reader=new FileReader();reader.onload=()=>resolve({dataUrl:String(reader.result),size:blob.size,chunks:chunks.length,type:blob.type})
    reader.onerror=()=>reject(reader.error);reader.readAsDataURL(blob)
   })
  })
  assert.equal(digest(),before);assert.deepEqual(errors,[]);assert.deepEqual(requests,[])
  const bytes=decodeCaptureData(recording.dataUrl,recording.size)
  fs.writeFileSync(path.join(dir,'session.webm'),bytes,{flag:'wx'})
  const receipt={htmlSHA256:before,kind:'real-time automated input; not a human playtest',controlMode:booth?'Booth 3-Btn':'Standard',capture,first,outcome,next,milestones,
   wallSeconds:duration,clashScreenshot:clashShot,recordingBytes:bytes.length,chunks:recording.chunks,errors,requests}
  fs.writeFileSync(path.join(dir,'receipt.json'),JSON.stringify(receipt,null,2),{flag:'wx'})
  console.log(JSON.stringify({htmlSHA256:before,wallSeconds:duration,end:outcome.end,hp:outcome.hp,score:outcome.score,
   combos:outcome.combos,clashesWon:outcome.clashesWon,clashesLost:outcome.clashesLost,clashScreenshot:clashShot,bytes:bytes.length,dir}))
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
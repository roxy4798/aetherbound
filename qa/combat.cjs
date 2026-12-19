// Record real offline V7 Infernal Ascension gameplay with live post-compressor game audio.
// Uses REAL mouse & keyboard inputs on the unmodified shipping AETHERBOUND.html!
const digest=require('crypto').createHash('sha256').update(require('fs').readFileSync('AETHERBOUND.html')).digest('hex')
const {chromium}=require('playwright-core'),{spawn,execFileSync}=require('node:child_process'),fs=require('fs'),url=require('url')

;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 const errors=[],reqs=[],beats={};let outcome
 try{
  const p=await b.newPage({offline:true,viewport:{width:1280,height:800}})
  p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  p.on('request',r=>{if(!r.url().startsWith('file:')&&!r.url().startsWith('blob:')&&!r.url().startsWith('data:'))reqs.push(r.url())})

  await p.addInitScript(()=>{
   const connect=AudioNode.prototype.connect
   AudioNode.prototype.connect=function(target,...args){
    if(target===this.context.destination&&this instanceof DynamicsCompressorNode){
     const bus=this.context.createMediaStreamDestination()
     connect.call(this,bus)
     const recorder=new MediaRecorder(bus.stream,{mimeType:'audio/webm;codecs=opus'})
     const chunks=[]
     recorder.ondataavailable=e=>chunks.push(e.data)
     window.__audioStart=Date.now()/1000
     recorder.start(250)
     window.__collectAudio=()=>new Promise(resolve=>{
      recorder.onstop=()=>{
       const r=new FileReader()
       r.onload=()=>resolve([window.__audioStart,r.result.split(',')[1]])
       r.readAsDataURL(new Blob(chunks))
      }
      recorder.stop()
     })
    }
    return connect.call(this,target,...args)
   }
  })

  await p.goto(url.pathToFileURL(process.cwd()+'/AETHERBOUND.html').href)
  await p.waitForFunction(()=>window.readTrial?.().calls>0)

  const c=await p.context().newCDPSession(p)
  const ff=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-vcodec','mjpeg','-framerate','30','-i','-','-an','-c:v','libx264','-preset','veryfast','-pix_fmt','yuv420p','-crf','25','-movflags','faststart','qa/temp-v7-play.mp4'],{stdio:['pipe','inherit','inherit']})
  let first,frame=0
  c.on('Page.screencastFrame',({sessionId,data,metadata})=>{
   c.send('Page.screencastFrameAck',{sessionId}).catch(()=>{})
   first??=metadata.timestamp
   const n=Math.round((metadata.timestamp-first)*30)
   if(n<frame)return
   const buf=Buffer.from(data,'base64')
   while(frame<=n){ff.stdin.write(buf);frame++}
  })
  await c.send('Page.startScreencast',{format:'jpeg',quality:86,everyNthFrame:2})

  const wait=ms=>p.waitForTimeout(ms)
  await wait(1200)
  await p.click('#listen')
  await wait(2400)
  await p.click('#start')

  let fireDown=false,lastQ=0,lastE=0,lastShift=0,lastSpace=0,lastG=0,lastR=0
  let shotAsc=false,shotEcl=false
  const tapKey=async(code)=>{await p.keyboard.press(code)}

  for(let i=0;i<3200;i++){
   const g=await p.evaluate(()=>readTrial())
   if(g.mode==='result'){
    outcome=g;console.log('LIVE RUN RESULT:',g.end,'time:',g.time.toFixed(2),'score:',g.score,'combos:',g.combos,'parries:',g.parries,'ultimates:',g.ultimates,'hp:',g.hp)
    await wait(900)
    await p.screenshot({path:'qa/v7-live-result.jpg',type:'jpeg',quality:92})
    break
   }
   if(g.mode==='play'){
    const t=g.time
    for(const id of ['phase'+(1+g.phase),g.ascension?'divine':'',g.beamTime?'solar':'',g.warn,g.finish?'finish':''])if(id)beats[id]??=frame/30
    if(!shotAsc&&g.beamTime>.25){shotAsc=true;await p.screenshot({path:'qa/v7-live-ascension.jpg',type:'jpeg',quality:92})}
    if(!shotEcl&&g.phase===2&&g.age>2.6){shotEcl=true;await p.screenshot({path:'qa/v7-live-eclipse.jpg',type:'jpeg',quality:92})}
    // Dynamic aerial flight steering with mouse
    const mx=Math.sin(t*1.15)*.62
    const targetAlt=g.wave?.type==='low'?.78:g.wave?.type==='high'?.16:Math.max(.22,Math.min(.74,(g.bossY-1)/46))
    const px=Math.round((.5+mx/3.4)*1280),py=Math.round((.90-targetAlt/1.12)*800)
    await p.mouse.move(px,py)

    if(g.finish){
     if(fireDown){await p.mouse.up({button:'left'});fireDown=false}
     if(g.finish>.42){await p.mouse.click(px,py,{button:'left'})}
    }else{
     const wantRelease=g.mana>=99.99&&(g.sync||g.voidRift||g.seals>0||g.mirror>0||g.lockedHeart)
     if(wantRelease&&fireDown){await p.mouse.up({button:'left'});fireDown=false}
     else if(!wantRelease&&!fireDown){await p.mouse.down({button:'left'});fireDown=true}

     const ringSoon=g.wave&&!g.wave.passed&&g.wave.gap/g.wave.rate<.30
     const danger=(ringSoon&&g.wave.type==='ring')||(g.lock&&g.dive>0&&g.dive<.88)||(g.danger&&!g.danger.active&&g.next<.22)
     if(danger&&g.cdShield<=0&&t-lastSpace>.5){lastSpace=t;await tapKey('Space')}
     else if(danger&&!g.shield&&!g.guard&&g.cd<=0){await p.mouse.click(px,py,{button:'right'})}

     if(g.cdVoid<=0&&!g.voidRift&&t>3&&t-lastG>1){lastG=t;await tapKey('KeyG')}
     if(g.cdFrost<=0&&g.frosted<=0&&t-lastQ>.8){lastQ=t;await tapKey('KeyQ')}
     if(g.cdStorm<=0&&(g.channel>0||g.frosted>0||g.counterReady>0||(g.voidRift&&g.voidRift.life<3.2))&&t-lastE>.8){lastE=t;await tapKey('KeyE')}
     if(g.cdBlade<=0&&(g.dashPrime>0||g.mirror>0||g.staggered>0||t>6)&&t-lastShift>1){lastShift=t;await tapKey('ShiftLeft')}
     if(((g.ascensionGauge>=100&&g.ascension<=0)||(g.ascension>0&&g.ascension<2.8&&g.beamTime<=0))&&t-lastR>1.2){lastR=t;await tapKey('KeyR')}
    }
   }
   await wait(55)
  }

  if(fireDown)await p.mouse.up({button:'left'}).catch(()=>{})
  await wait(1600)
  await c.send('Page.stopScreencast')
  ff.stdin.end()
  await new Promise(resolve=>ff.on('exit',resolve))

  const [aStart,aData]=await p.evaluate(()=>window.__collectAudio())
  fs.writeFileSync('qa/temp-v7-audio.webm',Buffer.from(aData,'base64'))
  const offset=Math.max(0,aStart-first).toFixed(4)
  execFileSync('ffmpeg',['-loglevel','error','-y','-i','qa/temp-v7-play.mp4','-itsoffset',offset,'-i','qa/temp-v7-audio.webm','-c:v','copy','-c:a','aac','-b:a','160k','-movflags','faststart','qa/v7-gameplay.mp4'])
  // EBU R128 loudness analysis on the real recorded gameplay video
  const loud=require('child_process').spawnSync('ffmpeg',['-i','qa/v7-gameplay.mp4','-filter_complex','ebur128=peak=true','-f','null','-'],{encoding:'utf8',stdio:['ignore','pipe','pipe']}).stderr
  if(!loud.includes('Summary:'))throw Error('EBU R128 measurement failed')
  const summary=loud.slice(loud.lastIndexOf('Summary:')).split('[out#')[0].trimEnd()+'\n'
  fs.writeFileSync('qa/v7-audio-levels.log',summary)
  console.log('Recorded qa/v7-gameplay.mp4 | frames:',frame,'| offset:',offset)
  console.log(summary.trim())
  console.log('ERRORS:',errors.length,'EXTERNAL_REQS:',reqs.length)
  for(const f of ['qa/temp-v7-play.mp4','qa/temp-v7-audio.webm'])if(fs.existsSync(f))fs.unlinkSync(f)
  fs.writeFileSync('qa/live7.json',JSON.stringify({digest,outcome,beats,frame,offset,errors,reqs},null,2))
  if(errors.length||reqs.length||!outcome)process.exitCode=1
 }finally{
  await b.close()
  for(const f of ['qa/temp-v7-play.mp4','qa/temp-v7-audio.webm','qa/temp-v7-qa.html'])if(fs.existsSync(f))fs.unlinkSync(f)
 }
})()

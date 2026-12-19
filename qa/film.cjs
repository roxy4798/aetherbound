// Capture real compositor frames with their own timestamps. No synthetic game state.
const {chromium}=require('playwright-core'),{spawn}=require('node:child_process')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const p=await b.newPage({offline:true,viewport:{width:1280,height:800}})
 await p.addInitScript(()=>{
  // Mirror only the game's own post-compressor mix. No microphone or system capture.
  const connect=AudioNode.prototype.connect
  AudioNode.prototype.connect=function(target,...args){
   if(target===this.context.destination&&this instanceof DynamicsCompressorNode){
    const bus=this.context.createMediaStreamDestination()
    connect.call(this,bus)
    const recorder=new MediaRecorder(bus.stream,{mimeType:'audio/webm;codecs=opus'})
    const chunks=[]
    recorder.ondataavailable=e=>chunks.push(e.data)
    window.audioStart=Date.now()/1000
    recorder.start(250)
    window.collect=()=>new Promise(resolve=>{
     recorder.onstop=()=>{
      const r=new FileReader()
      r.onload=()=>resolve([audioStart,r.result.split(',')[1]])
      r.readAsDataURL(new Blob(chunks))
     }
     recorder.stop()
    })
   }
   return connect.call(this,target,...args)
  }
 })
 await p.goto(require('url').pathToFileURL(process.cwd()+'/AETHERBOUND.html').href)
 await p.waitForFunction(()=>window.readTrial?.().calls>0)
 const c=await p.context().newCDPSession(p)
 const ff=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-vcodec','mjpeg','-framerate','30','-i','-','-an','-c:v','libx264','-preset','veryfast','-pix_fmt','yuv420p','-crf','24','-movflags','faststart','qa/temp-play.mp4'],{stdio:['pipe','inherit','inherit']})
 let first,frame=0
 c.on('Page.screencastFrame',({sessionId,data,metadata})=>{
 c.send('Page.screencastFrameAck',{sessionId}).catch(()=>{})
 first??=metadata.timestamp
 const n=Math.round((metadata.timestamp-first)*30)
 if(n<frame)return
 const buf=Buffer.from(data,'base64')
 while(frame<=n){ff.stdin.write(buf);frame++}
 })
 await c.send('Page.startScreencast',{format:'jpeg',quality:86,everyNthFrame:4})
 const wait=n=>p.waitForTimeout(n)
 await wait(1750);await p.click('#listen');await wait(5700);await p.click('#start')
 const drive=require('./pilot.cjs')(p)
 const saved=new Set()
 for(let i=0;i<3100;i++){
  const g=await p.evaluate(()=>readTrial())
  if(g.mode==='title')throw Error("game did not start");if(g.mode==='result'){console.log(g.end,g.time,g.score);break}
  await drive(g)
  const moment=g.end?'return':g.lock?'skyfall':g.finish?'finish':g.seals&&g.age>3?'seals':g.phase===1&&g.age>15?'chase':g.phase===2&&g.age>2.5?'eclipse':g.transition?'phase'+g.phase:g.time>7?'flight':''
  if(moment&&!saved.has(moment)){
   saved.add(moment);console.log(moment,g.time)
   if(moment==='return')await wait(1810)
   await p.screenshot({path:'qa/'+moment+'.jpg',quality:91})
  }
  await wait(55)
 }
 await wait(2900);await c.send('Page.stopScreencast')
 console.log(frame,'frames');ff.stdin.end();await new Promise(resolve=>ff.on('exit',resolve))
 const [time,data]=await p.evaluate(()=>collect())
 const fs=require('node:fs'),exec=require('node:child_process').execFileSync
 fs.writeFileSync('qa/temp-audio.webm',Buffer.from(data,'base64'))
 const offset=(time-first).toFixed(4);console.log('audio offset',offset)
 exec('ffmpeg',['-loglevel','error','-y','-i','qa/temp-play.mp4','-itsoffset',offset,'-i','qa/temp-audio.webm','-c:v','copy','-c:a','aac','-b:a','160k','-movflags','faststart','qa/flight.mp4'])
 }finally{await b.close()}
})()

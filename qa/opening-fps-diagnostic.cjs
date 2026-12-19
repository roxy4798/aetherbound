const assert=require('node:assert/strict'),{chromium}=require('playwright-core')
const {createHash}=require('node:crypto'),{spawnSync}=require('node:child_process')
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{pathToFileURL}=require('node:url')
const {decodeCaptureData}=require('./capture-data.cjs')
const root=path.resolve(__dirname,'..'),html=path.join(root,'AETHERBOUND.html')
const evidence=path.join(root,'qa','opening-evidence-20261217')
const legacy=path.join(evidence,'record-eco-final')
const phases=[['sanctuary',0,1.6],['vesper',1.6,3.1],['linn',3.1,4.9],['meridian',4.9,6]]
const digest=file=>createHash('sha256').update(fs.readFileSync(file)).digest('hex')
const uri=file=>pathToFileURL(path.join(root,file)).href
const percentile=(values,p)=>{
 assert(values.length,'no values')
 const sorted=[...values].sort((a,b)=>a-b)
 return sorted[Math.min(sorted.length-1,Math.floor(sorted.length*p))]
}
function assertDeviceScale(value){
 assert(Number.isFinite(value)&&Math.abs(value-1)<1e-6,'device pixel ratio is not 1')
}
function intervals(times){
 assert(times.length>=2,'insufficient timestamps')
 const gaps=times.slice(1).map((t,i)=>t-times[i])
 assert(gaps.every(x=>Number.isFinite(x)&&x>0),'timestamps are not strictly increasing')
 return {intervals:gaps.length,medianMs:percentile(gaps,.5),p95Ms:percentile(gaps,.95),
  maxMs:Math.max(...gaps),over50Ms:gaps.filter(x=>x>50).length,
  fpsBetweenFirstAndLast:1000*gaps.length/(times.at(-1)-times[0])}
}
function summarizeProbe(probe){
 assert.deepEqual(probe.events.map(e=>e.name),['start','end'],'opening events missing or duplicated')
 const [start,end]=probe.events,durationMs=end.perf-start.perf,frames=probe.frames
 assert(durationMs>=5900&&durationMs<=7500,'opening duration outside expected range')
 assert(frames.length>=8,'too few game-loop observations')
 assert(probe.loopSchedules>=frames.length,'loop scheduling was not observed')
 assert(frames.every(f=>f.renderPasses>0&&f.drawCalls>0&&f.triangles>0),
  'observed callback did not submit the game renderer')
 assert(frames.every(f=>f.visible==='visible'),'game tab was not visible')
 assert(frames.every(f=>f.at>=start.perf&&f.at<end.perf),'frame outside opening')
 const order=frames.map(f=>phases.findIndex(p=>p[0]===f.shot))
 assert(order.every((x,i)=>x>=0&&(!i||x>=order[i-1])),'missing or out-of-order opening shot')
 const perPhase=Object.fromEntries(phases.map(([name,from,to])=>{
  const rows=frames.filter(f=>f.shot===name)
  assert(rows.length>=2,'insufficient observations for '+name)
  return [name,{fromSeconds:from,toSeconds:to,frames:rows.length,
   medianDrawCalls:percentile(rows.map(f=>f.drawCalls),.5),
   medianTriangles:percentile(rows.map(f=>f.triangles),.5),
   ...intervals(rows.map(f=>f.at))}]
 }))
 return {durationMs,frames:frames.length,fpsPerOpeningWindow:frames.length*1000/durationMs,
  firstFrameAfterStartMs:frames[0].at-start.perf,lastFrameBeforeEndMs:end.perf-frames.at(-1).at,
  ...intervals(frames.map(f=>f.at)),perPhase,
  probeOverheadMs:{median:percentile(frames.map(f=>f.probeMs),.5),p95:percentile(frames.map(f=>f.probeMs),.95)},
  callbackWallMs:{median:percentile(frames.map(f=>f.callbackMs),.5),p95:percentile(frames.map(f=>f.callbackMs),.95)}}
}
function selfTest(){
 const frames=Array.from({length:60},(_,i)=>({at:20+i*100,
  shot:phases.find(([,a,b])=>(20+i*100)/1000>=a&&(20+i*100)/1000<b)[0],
  renderPasses:7,drawCalls:90,triangles:1000,visible:'visible',probeMs:.1,callbackMs:1}))
 const p={events:[{name:'start',perf:0},{name:'end',perf:6000}],loopSchedules:60,frames}
 const summary=summarizeProbe(p)
 assert.equal(summary.frames,60);assert.equal(summary.fpsPerOpeningWindow,10)
 assert.equal(summary.medianMs,100);assert.equal(summary.perPhase.vesper.frames,15)
 const slow=intervals([0,100,200,700]);assert.equal(slow.maxMs,500);assert.equal(slow.over50Ms,3)
 assert.throws(()=>summarizeProbe({...p,frames:frames.map((f,i)=>i===4?{...f,renderPasses:0}:f)}),/did not submit/)
 assert.throws(()=>summarizeProbe({...p,frames:frames.filter(f=>f.shot!=='linn')}),/insufficient observations/)
 assert.throws(()=>intervals([0,100,100]),/strictly increasing/)
 assertDeviceScale(1.0000000149011612);assert.throws(()=>assertDeviceScale(1.01),/pixel ratio/)
 console.log('Self-test: known rate and stall measured; missing render, phase and duplicate timestamp rejected.')
}

// Count the game's named RAF callback only when its existing renderer counter advances.
// This measures submitted game-loop work, not GPU completion or display presentation.
function installProbe(){
 const native=window.requestAnimationFrame.bind(window)
 const p=window.__openingFpsProbe={events:[],frames:[],loopSchedules:0}
 window.requestAnimationFrame=function(callback){
  if(typeof callback!=='function'||callback.name!=='loop')return native(callback)
  p.loopSchedules++
  return native(function(t){
   const el=document.getElementById('cinematic')
   if(!el||el.hidden||typeof window.trialMetrics!=='function')return callback.call(this,t)
   const probeStart=performance.now(),before=window.trialMetrics()[7],at=performance.now()
   const result=callback.call(this,t),finished=performance.now()
   if(!el.hidden){
    const after=window.trialMetrics(),probeEnd=performance.now()
    p.frames.push({at,shot:el.dataset.shot,renderPasses:after[7]-before,drawCalls:after[5],triangles:after[6],
     visible:document.visibilityState,probeMs:(at-probeStart)+(probeEnd-finished),callbackMs:finished-at})
   }
   return result
  })
 }
 document.addEventListener('DOMContentLoaded',()=>{
  const el=document.getElementById('cinematic')
  if(!el)return
  new MutationObserver(()=>{
   const name=el.hidden?'end':'start'
   if((name==='start'&&p.events.length===0)||(name==='end'&&p.events.length===1)){
    const event={name,perf:performance.now(),wall:Date.now()}
    p.events.push(event);console.log('OPENING_FPS_EVENT '+JSON.stringify(event))
   }
  }).observe(el,{attributes:true,attributeFilter:['hidden']})
 },{once:true})
}

async function browserProbeTest(browser){
 const context=await browser.newContext({offline:true,viewport:{width:1280,height:720},deviceScaleFactor:1})
 try{
  const page=await context.newPage();await page.addInitScript(installProbe)
  await page.goto('data:text/html,%3Cdiv%20id%3D%22cinematic%22%20hidden%3E%3C%2Fdiv%3E')
  await page.evaluate(()=>{
   let frame=0
   window.trialMetrics=()=>[0,0,0,0,0,10,100,frame]
   const el=document.getElementById('cinematic');el.dataset.shot='fixture';el.hidden=false
   function loop(){
    frame++
    if(frame===5){const until=performance.now()+140;while(performance.now()<until){}}
    if(frame<16)requestAnimationFrame(loop)
    else{el.hidden=true;window.__fixtureDone=true}
   }
   requestAnimationFrame(loop)
  })
  await page.waitForFunction(()=>window.__fixtureDone,null,{timeout:5000})
  const p=await page.evaluate(()=>window.__openingFpsProbe)
  assert.deepEqual(p.events.map(e=>e.name),['start','end'])
  assert(p.frames.length>=10&&p.frames.every(f=>f.renderPasses===1),'fixture loop not counted')
  const result=intervals(p.frames.map(f=>f.at))
  assert(result.maxMs>=100,'planted 140 ms stall not detected')
  return {kind:'synthetic browser fixture, not game performance',plantedStallMs:140,
   frames:p.frames.length,...result}
 }finally{await context.close()}
}

const cpuSnapshot=()=>os.cpus().map(c=>({...c.times}))
function cpuPercent(a,b){
 if(!a||!b||a.length!==b.length)return null
 let total=0,idle=0
 for(let i=0;i<a.length;i++)for(const key of Object.keys(a[i])){
  const d=b[i][key]-a[i][key];total+=d;if(key==='idle')idle+=d
 }
 return total>0?100*(1-idle/total):null
}
function runCommand(exe,args){
 const p=spawnSync(exe,args,{encoding:'utf8',maxBuffer:32*1024*1024,windowsHide:true})
 if(p.error)throw p.error
 if(p.status!==0)throw Error(exe+' failed ('+p.status+'): '+p.stderr)
 return p.stdout
}
function mediaInfo(file,start,end){
 const info=JSON.parse(runCommand('ffprobe',['-v','error','-select_streams','v:0','-count_frames',
  '-show_entries','stream=codec_name,width,height,r_frame_rate,avg_frame_rate,time_base,start_time,duration,nb_frames,nb_read_frames:format=duration',
  '-of','json',file]))
 const decoded=JSON.parse(runCommand('ffprobe',['-v','error','-select_streams','v:0','-show_frames',
  '-show_entries','frame=best_effort_timestamp_time,width,height','-of','json',file])).frames
 assert(decoded?.length>=2,'video has no decoded frames')
 const hashes=runCommand('ffmpeg',['-v','error','-i',file,'-map','0:v:0','-an','-fps_mode','passthrough',
  '-enc_time_base','1:1000','-f','framemd5','-']).split(/\r?\n/).filter(s=>s&&!s.startsWith('#'))
  .map(s=>s.split(',').at(-1).trim())
 assert.equal(hashes.length,decoded.length,'decoded frame and hash counts differ')
 const chosen=decoded.map((f,i)=>({time:Number(f.best_effort_timestamp_time),width:f.width,height:f.height,hash:hashes[i]}))
  .filter(f=>f.time>=start&&f.time<end)
 assert(chosen.length>=2,'video window has too few frames')
 const dims={};for(const f of decoded){const k=f.width+'x'+f.height;dims[k]=(dims[k]||0)+1}
 return {file,sha256:digest(file),stream:info.streams[0],format:info.format,decodedFrames:decoded.length,
  decodedSizes:dims,window:{startSeconds:start,endSeconds:end,frames:chosen.length,
   fpsPerWindow:chosen.length/(end-start),firstSeconds:chosen[0].time,lastSeconds:chosen.at(-1).time,
   uniqueExactDecodedHashes:new Set(chosen.map(f=>f.hash)).size,
   consecutiveExactDuplicates:chosen.slice(1).filter((f,i)=>f.hash===chosen[i].hash).length,
   ...intervals(chosen.map(f=>f.time*1000))}}
}

async function openingRun(browser,dir,label,record,before){
 const title='AETHERBOUND_OPENING_CAPTURE',events=[],errors=[],requests=[],consoleErrors=[]
 let cpuStart,cpuEnd,capture=null
 const context=await browser.newContext({offline:true,viewport:{width:1280,height:720},deviceScaleFactor:1})
 try{
  const game=await context.newPage()
  game.on('pageerror',e=>errors.push(e.message))
  game.on('request',r=>{if(/^https?:/i.test(r.url()))requests.push(r.url())})
  game.on('console',m=>{
   const text=m.text(),prefix='OPENING_FPS_EVENT '
   if(text.startsWith(prefix)){
    try{const event=JSON.parse(text.slice(prefix.length));events.push(event)
     if(event.name==='start')cpuStart=cpuSnapshot();else if(event.name==='end')cpuEnd=cpuSnapshot()
    }catch(e){consoleErrors.push(String(e))}
   }
  })
  await game.addInitScript(installProbe)
  await game.addInitScript(captureTitle=>document.addEventListener('DOMContentLoaded',()=>{document.title=captureTitle},{once:true}),title)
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
  if(record){
   await control.locator('#record').click()
   await control.waitForFunction(()=>window.captureError||window.capture?.started,null,{timeout:15000})
   capture=await control.evaluate(()=>({error:window.captureError,started:window.capture?.started,settings:window.capture?.settings}))
   if(capture.error)throw Error(capture.error)
  }
  await game.bringToFront()
  const cdp=await context.newCDPSession(game)
  await cdp.send('Emulation.setCPUThrottlingRate',{rate:3})
  await game.goto(uri('AETHERBOUND.html'),{waitUntil:'domcontentloaded'})
  await game.locator('#boot-sound').click({timeout:15000})
  await cdp.send('Emulation.setCPUThrottlingRate',{rate:1})
  await game.locator('#cinematic').waitFor({state:'visible',timeout:60000})
  await game.waitForFunction(()=>window.readTrial?.().audio==='running',null,{timeout:5000})
  assert(await game.locator('#opening-sound').isDisabled(),'opening sound was not enabled')
  await game.locator('#veil').waitFor({state:'visible',timeout:15000})
  const snapshot=await game.evaluate(()=>{
   const canvas=document.querySelector('canvas'),gl=canvas?.getContext('webgl2')
   const debug=gl?.getExtension('WEBGL_debug_renderer_info'),trial=window.readTrial?.()
   return {probe:window.__openingFpsProbe,quality:document.getElementById('quality').value,
    viewport:[innerWidth,innerHeight],devicePixelRatio,visibility:document.visibilityState,
    canvas:[canvas?.width,canvas?.height],renderer:debug?gl.getParameter(debug.UNMASKED_RENDERER_WEBGL):null,
    glVersion:gl?.getParameter(gl.VERSION),context:gl?.getContextAttributes(),
    trial:trial&&{mode:trial.mode,audio:trial.audio,antialiasSamples:trial.antialiasSamples,resources:trial.resources,programs:trial.programs},
    errorText:document.getElementById('error').textContent,userAgent:navigator.userAgent,
    hardwareConcurrency:navigator.hardwareConcurrency}
  })
  const summary=summarizeProbe(snapshot.probe)
  assert.deepEqual(events.map(e=>e.name),['start','end'],'console event evidence missing')
  assert.deepEqual(snapshot.viewport,[1280,720]);assertDeviceScale(snapshot.devicePixelRatio)
  assert.equal(Number(snapshot.quality),.92);assert.equal(snapshot.trial.mode,'title')
  assert.equal(snapshot.trial.audio,'running');assert.equal(snapshot.errorText,'')
  assert(snapshot.renderer&&!/swiftshader|llvmpipe|software/i.test(snapshot.renderer),'hardware renderer not confirmed')
  assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);assert.deepEqual(consoleErrors,[])
  if(record){
   await game.waitForTimeout(2000)
   const recording=await control.evaluate(async()=>{
    if(window.captureError)throw Error(window.captureError)
    const {stream,recorder,chunks}=window.capture
    const settingsAtStop={video:stream.getVideoTracks()[0].getSettings(),audio:stream.getAudioTracks()[0].getSettings()}
    await new Promise(resolve=>{recorder.addEventListener('stop',resolve,{once:true});recorder.stop()})
    stream.getTracks().forEach(t=>t.stop())
    const blob=new Blob(chunks,{type:recorder.mimeType})
    return new Promise((resolve,reject)=>{
     const reader=new FileReader()
     reader.onload=()=>resolve({dataUrl:String(reader.result),size:blob.size,chunks:chunks.length,type:blob.type,settingsAtStop})
     reader.onerror=()=>reject(reader.error);reader.readAsDataURL(blob)
    })
   })
   const bytes=decodeCaptureData(recording.dataUrl,recording.size),file=path.join(dir,label+'.webm')
   fs.writeFileSync(file,bytes,{flag:'wx'})
   capture={...capture,file,bytes:bytes.length,chunks:recording.chunks,mime:recording.type,settingsAtStop:recording.settingsAtStop,
    openingOffsetSeconds:(events[0].wall-capture.started)/1000,
    openingDurationSeconds:(events[1].wall-events[0].wall)/1000}
  }
  assert.equal(digest(html),before,'canonical HTML changed during run')
  console.log(JSON.stringify({label,record,renderer:snapshot.renderer,summary,wholeSystemCpuPercent:cpuPercent(cpuStart,cpuEnd)}))
  return {label,record,htmlSHA256:before,kind:'game RAF callback with positive renderer pass and draw counts; not presented FPS',
   cpuThrottle:'3x during boot only',wholeSystemCpuPercent:cpuPercent(cpuStart,cpuEnd),events,summary,snapshot,capture,errors,requests}
 }finally{await context.close()}
}

async function main(){
 selfTest()
 if(process.argv[2]==='--self-test')return
 const name=process.argv[2]
 assert(/^fps-diagnostic-[a-zA-Z0-9-]+$/.test(name||''),'provide a new fps-diagnostic-* directory name')
 const dir=path.join(evidence,name);fs.mkdirSync(dir,{recursive:false})
 process.env.TEMP=dir;process.env.TMP=dir
 const before=digest(html),legacyReceipt=JSON.parse(fs.readFileSync(path.join(legacy,'receipt.json'),'utf8'))
 const browser=await chromium.launch({channel:'chrome',headless:false,args:[
  '--window-size=1280,800','--disable-background-networking','--disable-background-timer-throttling',
  '--disable-backgrounding-occluded-windows','--disable-renderer-backgrounding',
  '--auto-select-tab-capture-source-by-title=AETHERBOUND_OPENING_CAPTURE'
 ]})
 let runs,fixture,version
 try{
  version=browser.version();fixture=await browserProbeTest(browser);runs=[]
  for(const [label,record] of [['A1',false],['B1',true],['A2',false],['B2',true]])
   runs.push(await openingRun(browser,dir,label,record,before))
 }finally{await browser.close()}
 assert.equal(digest(html),before,'canonical HTML changed after run')
 for(const r of runs.slice(1)){
  assert.equal(r.snapshot.renderer,runs[0].snapshot.renderer,'renderer changed between runs')
  assert.deepEqual(r.snapshot.canvas,runs[0].snapshot.canvas,'drawing buffer changed between runs')
  assert.equal(r.snapshot.trial.antialiasSamples,runs[0].snapshot.trial.antialiasSamples,'MSAA changed between runs')
 }
 const oldStart=legacyReceipt.openingOffsetSeconds,oldEnd=oldStart+legacyReceipt.openingDurationSeconds
 const oldRaw=mediaInfo(path.join(legacy,'full-capture.webm'),oldStart,oldEnd)
 const clip=path.join(legacy,'opening-audio.mp4')
 const clipProbe=JSON.parse(runCommand('ffprobe',['-v','error','-select_streams','v:0','-count_frames',
  '-show_entries','stream=codec_name,width,height,r_frame_rate,avg_frame_rate,duration,nb_frames,nb_read_frames:format=duration',
  '-of','json',clip]))
 const newMedia=runs.filter(r=>r.record).map(r=>mediaInfo(r.capture.file,r.capture.openingOffsetSeconds,
  r.capture.openingOffsetSeconds+r.capture.openingDurationSeconds))
 const receipt={htmlSHA256:before,scriptSHA256:digest(__filename),browser:version,
  platform:{os:os.type()+' '+os.release(),cpu:os.cpus()[0].model,logicalCpus:os.cpus().length},
  method:'Headed Chrome file://, offline, A1/B1/A2/B2; A no capture, B getDisplayMedia and MediaRecorder as opening-record.cjs. No screenshots/readback during timed opening.',
  limits:['Game counts are RAF callbacks with renderer submission, not presented frames or GPU timings.',
   'Media windows align recorder start and opening events by Date.now; media timestamp origin and boundary alignment are approximate.',
   'Whole-system CPU is not competing-process or GPU utilization. Scene is not seeded; only two runs per condition.',
   'Exact decoded frame hashes do not prove presentation or absence of near-frozen frames.'],
  fixture,runs,legacy:{receipt:legacyReceipt,receiptHtmlMatchesCurrent:legacyReceipt.htmlSHA256===before,raw:oldRaw,
   derivedClip:{file:clip,sha256:digest(clip),...clipProbe}},newMedia}
 fs.writeFileSync(path.join(dir,'receipt.json'),JSON.stringify(receipt,null,2),{flag:'wx'})
 console.log(JSON.stringify({dir,htmlSHA256:before,legacyRaw:oldRaw.window,legacyClip:clipProbe.streams[0],
  runs:runs.map(r=>({label:r.label,frames:r.summary.frames,fps:r.summary.fpsPerOpeningWindow,
   medianMs:r.summary.medianMs,p95Ms:r.summary.p95Ms})),newMedia:newMedia.map(m=>m.window)}))
}
main().catch(e=>{console.error(e);process.exitCode=1})
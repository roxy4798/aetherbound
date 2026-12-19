// Frame samples from WebGL before browser compositing. No monitor or unrelated windows.
const {chromium}=require('playwright-core'),fs=require('fs'),url=require('url'),{execFileSync}=require('child_process')
async function run(version){
 const b=await chromium.launch({channel:'chrome',headless:false,args:['--window-size=1920,1200']})
 try{
 const p=await b.newPage({viewport:{width:1920,height:1200},offline:true})
 p.on('pageerror',e=>console.error(e.message))
 await p.addInitScript(()=>{
  const request=requestAnimationFrame.bind(window)
  window.requestAnimationFrame=fn=>request(t=>{
   fn(t)
   if(fn.name==='loop'&&window.feed)window.feed(t)
  })
 })
 await p.goto(url.pathToFileURL(process.cwd()+(version===6?'/v6-final':'')+'/AETHERBOUND.html').href)
 await p.waitForFunction(()=>!!window.readTrial)
 await p.keyboard.press('Enter');await p.mouse.move(920,560);await p.waitForTimeout(1720)
 const {frames,stats}=await p.evaluate(async()=>{
  const c=document.querySelector('canvas'),dst=new OffscreenCanvas(864,540),ctx=dst.getContext('2d',{alpha:false})
  const frames=[],stats={submitted:0,skipped:0,width:dst.width,height:dst.height,ms:[]}
  const encoder=new VideoEncoder({error:e=>console.error(e),output:chunk=>{
   const buf=new Uint8Array(chunk.byteLength);chunk.copyTo(buf)
   let str='';for(let j=0;j<buf.length;j+=16384)str+=String.fromCharCode(...buf.subarray(j,j+16384))
   frames.push([chunk.timestamp,btoa(str)])
  }})
  encoder.configure({codec:'vp8',width:dst.width,height:dst.height,latencyMode:'realtime',bitrate:26000000,framerate:165})
  await new Promise(resolve=>{
   let first,prev=-1
   window.feed=t=>{
    first??=t
    const ms=t-first
    if(ms>3800){window.feed=null;return resolve()}
    if(ms===prev||encoder.encodeQueueSize>12){stats.skipped++;return}
    ctx.drawImage(c,0,0,864,540)
    const frame=new VideoFrame(dst,{timestamp:Math.round(ms*1000)})
    encoder.encode(frame,{keyFrame:!stats.submitted})
    frame.close();stats.ms.push(+ms.toFixed(2));stats.submitted++
    dispatchEvent(new PointerEvent('pointermove',{clientX:960+530*Math.sin(ms*.004),clientY:610+288*Math.sin(ms*.003)}))
    for(const [at,code] of [[765,'KeyK'],[1980,'ShiftLeft'],[2870,'KeyK']])if(ms>=at&&prev<at){
     dispatchEvent(new KeyboardEvent('keydown',{code}));dispatchEvent(new KeyboardEvent('keyup',{code}))
    }
    prev=ms
   }
  })
  await encoder.flush();encoder.close()
  return {frames,stats}
 })
 const h=Buffer.alloc(32);h.write('DKIF');h.writeUInt16LE(32,6);h.write('VP80',8);h.writeUInt16LE(stats.width,12);h.writeUInt16LE(stats.height,14)
 h.writeUInt32LE(1000000,16);h.writeUInt32LE(1,20);h.writeUInt32LE(frames.length,24)
 let chunks=[h]
 for(const [t,s] of frames){
  const b=Buffer.from(s,'base64'),f=Buffer.alloc(12)
  f.writeUInt32LE(b.length,0);f.writeBigUInt64LE(BigInt(t),4);chunks.push(f,b)
 }
 const name='qa/motion-'+version
 fs.writeFileSync('qa/temp.ivf',Buffer.concat(chunks))
 stats.hash=require('crypto').createHash('sha256').update(fs.readFileSync((version===6?'v6-final/':'')+'AETHERBOUND.html')).digest('hex')
 stats.encoded=frames.length;stats.fps=(frames.length-1)*1e6/frames.at(-1)[0]
 fs.writeFileSync(name+'.json',JSON.stringify(stats))
 execFileSync('ffmpeg',['-loglevel','error','-y','-i','qa/temp.ivf','-fps_mode','passthrough','-enc_time_base','1:1000000','-c:v','libx264','-crf','14','-preset','fast','-pix_fmt','yuv420p',name+'.mp4'])
 execFileSync('ffmpeg',['-loglevel','error','-y','-i',name+'.mp4','-vf','select=between(t\\,0.77\\,0.98),crop=432:312:200:150,scale=270:-2,tile=4x4','-frames:v','1','-q:v','2',name+'.jpg'])
 console.log(name,stats.encoded,stats.fps)
 }finally{await b.close()}
}
;(async()=>{for(let v of [6,7])await run(v)})()

// Derive the immediate interactive menu's ambient motion from its own offline WebGL stage.
const fs=require('fs'),cp=require('child_process'),{chromium}=require('playwright-core')
const n=96,html='qa/temp-preview.html'
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
  const p=await browser.newPage({viewport:{width:1280,height:720},offline:true})
  await p.addInitScript(()=>{
   window.Function=new Proxy(Function,{construct(f,args){
    if(args[1]==='GLB'){
     args[2]=args[2].replace('function loop(now){','function loop(now){if(window.lab)return;').replace('async function boot(){',`
      window.menuStill=t=>{window.lab=true;havenTime=clock=t;shore(0);return renderer.domElement.toDataURL('image/jpeg',.95).split(',')[1]}
      async function boot(){`)
    }
    return Reflect.construct(f,args)
   }})
  })
  await p.goto(require('url').pathToFileURL(require('path').resolve(html)).href)
  await p.waitForFunction(()=>window.readTrial?.().combatWarmed)
  const writer=cp.spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate','30','-vcodec','mjpeg','-i','-','-vf','scale=960:540','-pix_fmt','yuv420p','-c:v','libvpx-vp9','-row-mt','1','-threads','6','-speed','5','-crf','30','-b:v','0','-an','art/sanctuary-idle.webm'],{stdio:['pipe','ignore','inherit']})
  const ended=new Promise(resolve=>writer.on('close',resolve))
  for(let i=0;i<n;i++){
   const buf=Buffer.from(await p.evaluate(t=>window.menuStill(t),i/30),'base64')
   if(!i)fs.writeFileSync('art/sanctuary-entry.jpg',buf)
   if(!writer.stdin.write(buf))await new Promise(r=>writer.stdin.once('drain',r))
  }
  writer.stdin.end();if(await ended)throw Error('encoder failed')
  fs.writeFileSync('art/sanctuary-entry.json',JSON.stringify({source:require('crypto').createHash('sha256').update(fs.readFileSync(html)).digest('hex'),frames:n,method:'Actual Three.js sanctuary at 30 Hz. No interface, audio or cinematic.'},null,2))
 }finally{await browser.close()}
})()
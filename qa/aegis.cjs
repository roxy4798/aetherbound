// V7 guard rotation test. Freeze the game clock only for alternate camera angles.
const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),fs=require('fs')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
  const page=await browser.newPage({viewport:{width:1152,height:720},offline:true}),errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await page.addInitScript(()=>{
   window.Function=new Proxy(Function,{construct(fn,args){
    if(args[1]==='GLB')args[2]=args[2].replace('function loop(now){','function loop(now){if(window.viewGuard)return;')+`
     window.viewGuard=(n,front,angle=0)=>{
      if(n===0&&!front){start();clock=17;launching=false;g.y=8;g.bossY=10;airBlend=1;rememberPose(g);render(0)}
      for(let i=0;i<n;i++){
       clock+=step;rememberPose(g);tick(g,keys,effect);keys.tapShield=false
       render(step)
      }
      if(front){
       camera.position.set(g.x+6*sin(angle),g.y+1.5,g.z-6*cos(angle))
       camera.fov=49;camera.updateProjectionMatrix();camera.lookAt(g.x,g.y+1.4,g.z)
       targeting.visible=false;post.render(scene,camera,step)
      }
      return [flightRig.stats().guard>.001,g.shield,g.cdShield,renderer.domElement.toDataURL('image/jpeg',.95).split(',')[1]]
     }
    `
    // Keep the inspection hook inside the asynchronous game's lexical scope.
    if(args[1]==='GLB'&&args[2].includes('})()/*hydrated*/')){
     const [runtime,hook]=args[2].split('})()/*hydrated*/')
     args[2]=runtime+hook+'\n})()'
    }
    return Reflect.construct(fn,args)
   }})
  })
  await page.goto(require('url').pathToFileURL(process.cwd()+'/AETHERBOUND.html').href)
  await page.waitForFunction(()=>!!window.readTrial&&window.viewGuard!==undefined)
  const view=(...args)=>page.evaluate(args=>viewGuard(...args),args)
  const results=[]
  for(const key of ['Space','v']){
   await view(0,false);await page.keyboard.down('j');await view(2,false);await page.keyboard.up('j');await page.keyboard.down(key)
   let [open,life,cd]=await view(6,false);await page.keyboard.up(key)
   assert(open&&life>.65&&cd>3.9)
   await view(29,false)
   if(key==='Space')for(const [name,angle] of [['front',0],['oblique',1.07]]){
    const [active,, ,data]=await view(0,true,angle)
    assert(active);fs.writeFileSync('qa/v7-shield-'+name+'.jpg',Buffer.from(data,'base64'))
   }
   const [ended,time,cooldown]=await view(75,false)
   assert(!ended&&time===0&&cooldown>0)
   results.push({key,open,life,cd,expired:!ended})
  }
  if(process.argv.includes('film')){
   const enc=require('node:child_process').spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-vcodec','mjpeg','-framerate','60','-i','-','-vf','scale=1152:720:flags=lanczos,setsar=1','-an','-c:v','libx264','-crf','17','-pix_fmt','yuv420p','-preset','veryfast','-movflags','faststart','qa/v7-aegis-slow.mp4'],{stdio:['pipe','inherit','inherit']})
   try{
    for(const angle of [null,0,1.07]){
     await view(0,false)
     for(let j=0;j<120;j++){
      if(j===10)await page.keyboard.down('Space')
      if(j===14)await page.keyboard.up('Space')
      const [active,,,data]=await view(1,angle!==null,angle||0)
      if(j===50)assert(active)
      if(!enc.stdin.write(Buffer.from(data,'base64')))await new Promise(resolve=>enc.stdin.once('drain',resolve))
     }
    }
   }finally{enc.stdin.end()}
   if(await new Promise(resolve=>enc.on('exit',resolve)))throw Error('Aegis video encoding failed')
  }
  const hash=require('crypto').createHash('sha256').update(fs.readFileSync('AETHERBOUND.html')).digest('hex')
  fs.writeFileSync('qa/aegis7.json',JSON.stringify({hash,results,errors},null,2))
  assert.deepEqual(errors,[]);console.log('Shield active after J on Space and V. Both expired on time.')
 }finally{await browser.close()}
})()

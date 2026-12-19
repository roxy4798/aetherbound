// Slow-motion inspection of the real 120 Hz input/tick/render path. The side
// view is a separate diagnostic camera, never used by the shipping page.
const {chromium}=require('playwright-core'),fs=require('fs'),url=require('url'),{spawn,execFileSync}=require('child_process')
const film=process.argv.includes('film')
const src=process.argv.includes('old')?'v7/AETHERBOUND.html':'AETHERBOUND.html'
const prefix=src.startsWith('v7/')?'qa/v7-original':'qa/v7-star'
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const p=await b.newPage({offline:true,viewport:{width:film?1152:800,height:film?720:500}})
 p.on('pageerror',e=>console.error(e.message));p.on('console',m=>{if(m.type()==='error')console.error(m.text())})
 await p.addInitScript(()=>{
  window.Function=new Proxy(Function,{construct(fn,args){
   if(args[1]==='GLB')args[2]=args[2].replace('function loop(now){','function loop(now){if(window.inspectCast)return;')+`
    let frameIndex=0
    const watched=[L.UpperArm_R,L.UpperArm_L,L.Spine,L.Head,L.Thigh_R,L.Wing_L,L.Wing_R]
    const lastRot=watched.map(b=>b.quaternion.clone())
    window.limits={}
    window.inspectCast=(init,frames,angle)=>{
     if(init){
      start();launching=false;clock=12;camInit=false;freeze=0;g.y=9.6;g.z=33;g.bossY=9.5
      airBlend=1;rememberPose(g);render(0)
      frameIndex=0
      watched.forEach((b,j)=>lastRot[j].copy(b.quaternion))
      window.limits={}
     }
     for(let i=0;i<frames;i++){
      clock+=step;freeze=max(0,freeze-step);rememberPose(g);keys={fire:frameIndex<268};tick(g,keys,effect)
      render(step);frameIndex++
      if(frameIndex<=127)watched.forEach((b,j)=>{
       const d=180/PI*lastRot[j].angleTo(b.quaternion)
       window.limits[b.name]=Math.max(window.limits[b.name]||0,d)
       lastRot[j].copy(b.quaternion)
      })
     }
     if(angle){
      camera.position.set(g.x+3.5,g.y+1.46,g.z-1.65)
      camera.fov=46;camera.updateProjectionMatrix();camera.lookAt(g.x,g.y+1.2,g.z-.12)
      post.render(scene,camera,step)
     }
     const coords=b=>hero.worldToLocal(b.getWorldPosition(V())).toArray().map(x=>+x.toFixed(3))
     return [renderer.domElement.toDataURL('image/jpeg',.92).split(',')[1],frameIndex,g.beat,coords(L.Hand_R),coords(L.Hand_L),coords(L.Head),coords(L.Foot_R),g.shots.map(s=>[s.stage,s.draw])]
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
 await p.goto(url.pathToFileURL(process.cwd()+'/'+src).href)
 await p.waitForFunction(()=>!!window.readTrial&&!!window.inspectCast)
 const log=[],times=[1,7,14,20,26,33,39,46,52,62,70,82,92,103,113,127]
 let enc
 if(film)enc=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-vcodec','mjpeg','-framerate','60','-i','-','-vf','scale=1152:720:flags=lanczos,setsar=1','-an','-c:v','libx264','-crf','17','-pix_fmt','yuv420p','-preset','veryfast','-movflags','faststart',prefix+'-slow.mp4'],{stdio:['pipe','inherit','inherit']})
 for(const side of film?[false,true]:[true]){
  for(let j=0;j<(film?288:times.length);j++){
   const [data,...stats]=await p.evaluate(args=>window.inspectCast(...args),[j===0,film?1:times[j]-(times[j-1]||0),side])
   const frame=Buffer.from(data,'base64')
   if(film&&!enc.stdin.write(frame))await new Promise(r=>enc.stdin.once('drain',r))
   if(side&&(film?times.includes(j+1):true)){
    fs.writeFileSync('qa/temp-side'+String(log.length).padStart(2,'0')+'.jpg',frame);log.push(stats)
   }
  }
 }
 if(enc){
  enc.stdin.end()
  if(await new Promise(r=>enc.on('exit',r)))throw Error('encoding failed')
 }
 const changes=await p.evaluate(()=>window.limits)
 const hash=require('crypto').createHash('sha256').update(fs.readFileSync(src)).digest('hex')
 fs.writeFileSync(src.startsWith('v7/')?'qa/v7-original-joints.json':prefix+'-joints.json',JSON.stringify({src,hash,changes,log},null,2))
 execFileSync('ffmpeg',['-loglevel','error','-y','-i','qa/temp-side%02d.jpg','-vf','scale=384:-2,tile=4x4','-frames:v','1','-q:v','2',prefix+'-side.jpg'])
 console.log('Starfire key poses:',log.length)
 }finally{await b.close()}
})()

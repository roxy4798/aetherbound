// Lab only. Expose scene controls without changing the files on disk.
const {chromium}=require('playwright-core'),fs=require('fs'),url=require('url')
const v=process.argv[2]||'6'
;(async()=>{
 const b=await chromium.launch({headless:false,channel:'chrome',args:['--window-size=1920,1200']})
 try{
 const p=await b.newPage({offline:true,viewport:{width:1920,height:1200}})
 p.on('pageerror',e=>console.error(e.message))
 await p.addInitScript(()=>{
  window.off=''
  window.Function=new Proxy(Function,{construct(fn,args){
   if(args[1]==='GLB'&&args[2].includes('function chase(')){
    args[2]=args[2].replace('function loop(now){','function loop(now){if(off==="freeze")freeze=0;')
     .replace('u.uRadial.value=radial','u.uRadial.value=off==="radial"?0:radial')
     .replace('if(uShock>','if(uShock>')
     .replace('if(!enabled){','if(off==="bloom")u.uBloom.value=0;if(!enabled){')
     .replace('post.render(scene,camera,dt)',`
     if(off==='ribbons')ribbons.forEach(r=>r.strip.visible=false)
     if(off==='ghost')ghostMesh.visible=false
     if(off==='particles')sparks.visible=false;else sparks.visible=true
     if(off==='overdraw')scene.traverseVisible(o=>{if(o.material?.transparent){o.visible=false;hiddenLab.push(o)}})
     post.render(scene,camera,dt)
     for(let o of hiddenLab)o.visible=true;hiddenLab.length=0`)
     .replace('const kPos=1-Math.exp(-dt*18),kAim=1-Math.exp(-dt*22)','const kPos=off==="damping"?1:1-Math.exp(-dt*18),kAim=off==="damping"?1:1-Math.exp(-dt*22)')
     +`;const hiddenLab=[];window.lab={start,scene,hero,owl,renderer,camera,post,resize,get g(){return g},get freeze(){return freeze},get trails(){return typeof ribbons==='undefined'?[]:ribbons},get keys(){return keys},pause:()=>mode="pause"}`
   }
   // Keep the inspection hook inside the asynchronous game's lexical scope.
    if(args[1]==='GLB'&&args[2].includes('})()/*hydrated*/')){
     const [runtime,hook]=args[2].split('})()/*hydrated*/')
     args[2]=runtime+hook+'\n})()'
    }
    return Reflect.construct(fn,args)
  }})
 })
 await p.goto(url.pathToFileURL(process.cwd()+(v==='6'?'/v6-final':'')+'/AETHERBOUND.html').href)
 await p.waitForFunction(()=>window.lab&&window.readTrial||document.querySelector('#error').textContent.length>4)
 if(!await p.evaluate(()=>!!window.lab))throw Error(await p.innerText('#error'))
 await p.keyboard.press('Enter')
 const report=await p.evaluate(async v=>{
  const {hero,renderer,scene,camera,post}=lab,gl=renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info')
  let sk=new Set(),meshes=[],roots=0
  scene.traverse(o=>{if(o===hero)roots++})
  hero.traverse(o=>{if(o.isSkinnedMesh){sk.add(o.skeleton);meshes.push(o.uuid)}})
  const rival=new Set()
  lab.owl.traverse(o=>{if(o.isSkinnedMesh)rival.add(o.skeleton)})
  const results={rivalSkins:rival.size,renderer:ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),roots,skins:sk.size,primitives:new Set(meshes).size,autoClear:renderer.autoClear,tests:{}}
  const raf=()=>new Promise(requestAnimationFrame)
  for(const variant of v==='6'?['control','ghost','radial','ribbons','damping','freeze','bloom','overdraw','particles','shadows','resolution','noPost','repeat']:['control','repeat']){
   window.off=variant;lab.start()
   renderer.shadowMap.enabled=variant!=='shadows'
   if(variant==='resolution'||variant==='noPost'){
    document.querySelector('#quality').value=variant==='resolution'?'.75':'1';lab.resize()
   }
   post.setEnabled(variant!=='noPost')
   Object.assign(lab.keys,{right:true,rise:true,fire:true})
   let t0=await raf(),t=t0,a=[],same=0,past=hero.position.clone(),f=0,k=0
   while(t-t0<3450){
    const nt=await raf()
    if(t-t0>820){
     a.push(nt-t);if(hero.position.equals(past))same++
     if(lab.freeze>0)f++
    }
    t=nt;past.copy(hero.position)
    if(!k&&t-t0>1050){lab.keys.dash=true;lab.keys.frost=true;k++}
    if(k===1&&t-t0>1490){lab.keys.storm=true;k++}
    if(k===2&&t-t0>2190){lab.keys.blade=true;k++}
    if(k===3&&t-t0>2450){lab.keys.right=false;lab.keys.left=true;k++}
   }
   a.sort((a,b)=>a-b)
   results.tests[variant]={frames:a.length,identicalWorldPositions:same,freezeFrames:f,intervals:[.5,.95,.99,1].map(q=>+a[Math.ceil(a.length*q)-1].toFixed(2))}
  }
  return results
 },v)
 report.hash=require('crypto').createHash('sha256').update(fs.readFileSync((v==='6'?'v6-final/':'')+'AETHERBOUND.html')).digest('hex')
 console.log(report);fs.writeFileSync('qa/ab'+v+'.json',JSON.stringify(report,null,2))
 if(v==='6'){
  await p.evaluate(()=>{
   lab.start();Object.assign(lab.keys,{right:true,rise:true})
  })
  await p.waitForTimeout(1400)
  const frames=await p.evaluate(async()=>{
   lab.keys.dash=true;await new Promise(r=>setTimeout(r,75))
   lab.pause()
   const {post,scene,camera,renderer,hero}=lab
   const out={}
   let gem
   scene.traverse(o=>{if(o.geometry?.type==='OctahedronGeometry'&&o.geometry.parameters.radius===.95)gem=o})
   for(let i of ['control','radial','ghost','ribbons']){
    off=i
    if(gem)gem.visible=i!=='ghost'
    for(let m of lab.trails)m.strip.visible=i!=='ribbons'
    post.render(scene,camera,0)
    out[i]=renderer.domElement.toDataURL('image/png').split(',')[1]
   }
   return out
  })
  for(let key in frames)fs.writeFileSync('qa/ab-'+key+'.png',Buffer.from(frames[key],'base64'))
 }
 }finally{await b.close()}
})()

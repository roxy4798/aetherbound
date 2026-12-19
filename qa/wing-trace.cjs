// Controlled continuity check. Simulation runs at 120 Hz, drawing at a fixed 60 Hz.
// No frame timings from this test are used to estimate display performance.
const fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright-core')
const file='AETHERBOUND.html',dir='qa/wings/'+(process.argv[2]||'final')+'/trace/'
const hash=()=>require('crypto').createHash('sha256').update(fs.readFileSync(file)).digest('hex')
;(async()=>{
 const sha=hash(),errors=[],b=await chromium.launch({channel:'chrome'})
 try{
 fs.mkdirSync(dir,{recursive:true})
 const p=await b.newPage({offline:true,viewport:{width:1280,height:720}})
 p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
 await p.addInitScript(()=>{
  window.Function=new Proxy(Function,{construct(fn,args){
   if(args[1]==='GLB')args[2]=args[2].replace('function loop(now){','function loop(now){if(window.lab)return;').replace('async function boot(){',`
    window.traceWings=async kind=>{
     window.lab=true
     start();launching=false;clock=12;camInit=false;freeze=0
     document.getElementById('curtain').getAnimations().forEach(a=>a.cancel())
     Object.assign(g,{age:0,time:12,y:9.6,z:33,bossY:9.5,next:9,ascensionGauge:100})
     airBlend=1;rememberPose(g);render(0)
     const ids=[]
     const subtree=()=>{const out=[];hero.traverse(o=>{if(o.isSkinnedMesh&&o.geometry.getAttribute('pinion'))out.push(o.uuid)});return out}
     ids.push(...subtree())
     const shot=()=>renderer.domElement.toDataURL('image/jpeg',.88).split(',')[1]
     const points=kind==='shield'?[0,1,3,8,28,48,52,59,77,93]:[0,2,5,9,22,40,70,120,136,166]
     const samples=[flightRig.stats()],frames=[[0,shot()]]
     for(let i=1;i<=points.at(-1);i++){
      keys={shield:kind==='shield'&&i===1,ult:kind==='ascension'&&(i===1||i===47)}
      for(let j=0;j<2;j++){clock+=step;rememberPose(g);tick(g,keys,effect)}
      render(2*step)
      const s=flightRig.stats()
      if(subtree().join()!==ids.join())throw Error('Flight skin was replaced')
      samples.push(s)
      if(points.includes(i))frames.push([i,shot()])
     }
     return {samples,frames,weightedMeshes:ids.length}
    }
    async function boot(){`)
   return Reflect.construct(fn,args)
  }})
 })
 await p.goto(require('url').pathToFileURL(require('path').resolve(file)).href)
 await p.waitForFunction(()=>!!window.readTrial)
 const data={sha,errors}
 for(const kind of ['ascension','shield']){
  const {samples,frames,weightedMeshes}=await p.evaluate(k=>traceWings(k),kind)
  const factor=samples.map(s=>s[kind==='shield'?'guard':'fly'])
  assert(weightedMeshes>=5);assert(Math.max(...factor)>.99)
  assert.equal(factor.at(0),0);assert.equal(factor.at(-1),0)
  assert(factor[1]>0&&factor[1]<.4)
  const delta=Math.max(...factor.slice(1).map((x,i)=>Math.abs(x-factor[i])))
  assert(delta<.4)
  data[kind]={weightedMeshes,delta,frames:frames.map(([n])=>n),factor}
  for(const [n,bytes] of frames)fs.writeFileSync(dir+kind+'-'+n+'.jpg',Buffer.from(bytes,'base64'))
  console.log(kind,weightedMeshes,delta,factor.at(-1))
 }
 assert.deepEqual(errors,[]);assert.equal(sha,hash())
 fs.writeFileSync(dir+'receipt.json',JSON.stringify(data,null,2))
 }finally{await b.close()}
})()

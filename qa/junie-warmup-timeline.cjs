// Instrumented diagnosis only: timings here are not the screenshot-free benchmark.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const {createHash}=require('node:crypto'),{pathToFileURL}=require('node:url')
const {chromium}=require('playwright-core')
const file=path.resolve(process.env.AETHER_HTML||'AETHERBOUND.html'),name=process.argv[2]
if(!name||!/^[a-z0-9][a-z0-9-]*$/i.test(name))throw Error('Supply a new evidence directory name')
const dir=path.join('qa',name);fs.mkdirSync(dir)
const digest=()=>createHash('sha256').update(fs.readFileSync(file)).digest('hex')

;(async()=>{
 const hash=digest(),errors=[],browser=await chromium.launch({channel:process.env.AETHER_BROWSER||'chrome',headless:false,args:['--window-size=1280,720','--disable-gpu-shader-disk-cache']})
 try{
  const context=await browser.newContext({offline:true,viewport:{width:1280,height:720}}),page=await context.newPage()
  page.on('pageerror',e=>errors.push(e.message))
  await page.addInitScript(()=>{
   window.Function=new Proxy(Function,{construct(fn,args){
    if(args[1]==='GLB'){
     const replacements=[
      ['async function boot(){',`
       window.__warmDiagnostic={compiles:[],textures:[],events:[]};
       const originalCompile=renderer.compileAsync.bind(renderer),originalTexture=renderer.initTexture.bind(renderer);
       renderer.compileAsync=(group,cam,stage)=>{
        const row={begin:performance.now(),items:group.children.length};window.__warmDiagnostic.compiles.push(row);
        const pending=originalCompile(group,cam,stage);row.submitted=performance.now();
        return pending.then(value=>{row.finished=performance.now();return value},error=>{row.error=String(error);throw error});
       };
       renderer.initTexture=texture=>{const begin=performance.now();originalTexture(texture);window.__warmDiagnostic.textures.push(performance.now()-begin)};
       async function boot(){`],
      [' queueRemainingSceneWarmup()\n renderer.domElement',` queueRemainingSceneWarmup();window.__warmDiagnostic.events.push({name:'queued',at:performance.now(),shaders:warmQueue.length,textures:texQueue.length});
       renderer.domElement`],
      ['function start(){',`function start(){window.__warmDiagnostic.events.push({name:'start',at:performance.now(),shaders:warmQueue.length,textures:texQueue.length});`]
     ]
     for(const [marker,replacement] of replacements){
      if(!args[2].includes(marker))throw Error('Warmup diagnostic marker missing: '+marker)
      args[2]=args[2].replace(marker,replacement)
     }
    }
    return Reflect.construct(fn,args)
   }})
  })
  await page.goto(pathToFileURL(file).href,{waitUntil:'commit'})
  await page.locator('#start').click({timeout:30000})
  await page.waitForFunction(()=>window.__warmDiagnostic?.events.some(e=>e.name==='start'),null,{timeout:90000,polling:100})
  const diagnostic=await page.evaluate(()=>window.__warmDiagnostic)
  assert.equal(digest(),hash,'HTML changed during diagnostic')
  assert.deepEqual(errors,[])
  assert(diagnostic.compiles.length>0&&diagnostic.events.some(e=>e.name==='queued'),'Diagnostic observed no warmup')
  const report={hash,instrumented:true,diagnostic}
  fs.writeFileSync(path.join(dir,'receipt.json'),JSON.stringify(report,null,2),{flag:'wx'})
  console.log(JSON.stringify({hash,events:diagnostic.events,compileBatches:diagnostic.compiles.length,
   firstCompile:diagnostic.compiles[0],lastCompile:diagnostic.compiles.at(-1),textureUploads:diagnostic.textures.length,
   textureTotalMs:diagnostic.textures.reduce((a,b)=>a+b,0)},null,2))
  await context.close()
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1})
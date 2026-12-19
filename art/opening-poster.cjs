const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const {createHash}=require('node:crypto'),{pathToFileURL}=require('node:url')
const {chromium}=require('playwright-core')
const root=path.resolve(__dirname,'..'),html=path.join(root,'qa/polish/workshop.html')
const target=process.argv[2]||'opening-poster'
assert(/^[a-z0-9-]+$/.test(target))
const image=path.join(__dirname,target+'.jpg'),receipt=path.join(__dirname,target+'.json')
const digest=file=>createHash('sha256').update(fs.readFileSync(file)).digest('hex')

;(async()=>{
 assert(!fs.existsSync(image)&&!fs.existsSync(receipt),'Poster already exists; preserve the current asset')
 const before=digest(html),errors=[],requests=[]
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--disable-background-networking']})
 try{
  const context=await browser.newContext({offline:true,viewport:{width:1920,height:1080},deviceScaleFactor:1})
  const page=await context.newPage()
  page.on('pageerror',e=>errors.push(e.message))
  page.on('request',r=>{if(/^https?:/i.test(r.url()))requests.push(r.url())})
  // Freeze the first completed draw, before the cinematic clock can advance.
  await page.addInitScript(()=>{
   const raf=window.requestAnimationFrame.bind(window)
   window.requestAnimationFrame=f=>f.name==='loop'?0:raf(f)
  })
  await page.goto(pathToFileURL(html).href,{waitUntil:'domcontentloaded'})
  await page.locator('#cinematic').waitFor({state:'visible',timeout:45000})
  await page.addStyleTag({content:'#cinematic { opacity: 0 !important; }'})
  await page.waitForFunction(()=>!!window.readTrial)
  const state=await page.evaluate(()=>{
   const gl=document.querySelector('canvas').getContext('webgl2'),info=gl.getExtension('WEBGL_debug_renderer_info')
   return {shot:document.querySelector('#cinematic').dataset.shot,trial:readTrial(),renderer:info?gl.getParameter(info.UNMASKED_RENDERER_WEBGL):'unavailable'}
  })
  assert.equal(state.shot,'sanctuary');assert.equal(state.trial.mode,'title')
  await page.screenshot({path:image,type:'jpeg',quality:90})
  assert.equal(digest(html),before);assert.deepEqual(errors,[]);assert.deepEqual(requests,[])
  fs.writeFileSync(receipt,JSON.stringify({htmlSHA256:before,imageSHA256:digest(image),viewport:'1920x1080',
   method:'Offline rendered cinematic frame; DOM captions and controls hidden for the still. The loading screen is a still, not live 3D.',
   shot:state.shot,renderer:state.renderer,antialiasSamples:state.trial.antialiasSamples,errors,requests},null,2),{flag:'wx'})
  console.log(JSON.stringify({image,receipt,htmlSHA256:before,imageSHA256:digest(image)}))
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
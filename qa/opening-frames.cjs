const {chromium}=require('playwright-core')
const {createHash}=require('node:crypto')
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url')

const root=path.resolve(__dirname,'..'),html=path.join(root,'AETHERBOUND.html')
const dir=path.join(root,'qa','opening-evidence-20261217',process.argv[2]||'review-a')
const noAa=process.argv[3]==='no-aa'
const digest=()=>createHash('sha256').update(fs.readFileSync(html)).digest('hex')
const shots=[[.9,'sanctuary'],[1.3,'sanctuary'],[1.9,'vesper'],[2.65,'vesper'],[3.5,'linn'],[4.2,'linn'],[5.4,'meridian']]

;(async()=>{
 fs.mkdirSync(dir,{recursive:false})
 const before=digest(),errors=[],requests=[],frames=[]
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--disable-background-networking']})
 try{
  const context=await browser.newContext({offline:true,viewport:{width:1280,height:720},deviceScaleFactor:1})
  const page=await context.newPage()
  page.on('pageerror',e=>errors.push(e.message))
  page.on('request',r=>{if(/^https?:/i.test(r.url()))requests.push(r.url())})
  await page.addInitScript(control=>{
   if(control){
    const original=WebGL2RenderingContext.prototype.getInternalformatParameter
    WebGL2RenderingContext.prototype.getInternalformatParameter=function(target,format,pname){
     if(target===this.RENDERBUFFER&&format===this.RGBA16F&&pname===this.SAMPLES)return new Int32Array(0)
     return original.call(this,target,format,pname)
    }
   }
   document.addEventListener('DOMContentLoaded',()=>{
   const opening=document.getElementById('cinematic')
   const observer=new MutationObserver(()=>{
    if(!opening.hidden){window.__openingObserved=performance.now();console.log('OPENING_OBSERVED');observer.disconnect()}
   })
   observer.observe(opening,{attributes:true,attributeFilter:['hidden']})
   },{once:true})
  },noAa)
  const observed=page.waitForEvent('console',{predicate:m=>m.text()==='OPENING_OBSERVED',timeout:45000})
  await page.goto(pathToFileURL(html).href,{waitUntil:'domcontentloaded'})
  await observed
  for(const [target,expected] of shots){
   const elapsed=await page.evaluate(()=>performance.now()-window.__openingObserved)
   if(target*1000>elapsed)await page.waitForTimeout(target*1000-elapsed)
   const at=await page.evaluate(()=>({ms:performance.now()-window.__openingObserved,shot:document.getElementById('cinematic').dataset.shot,hidden:document.getElementById('cinematic').hidden,audio:window.readTrial?.().audio}))
   if(at.hidden||at.shot!==expected||at.ms>target*1000+450)throw Error('Missed shot: '+JSON.stringify({target,expected,at}))
   const name=String(target).replace('.','-')+'-'+expected+'.png'
   await page.screenshot({path:path.join(dir,name)})
   frames.push({name,target,observed:at})
  }
  await page.locator('#veil').waitFor({state:'visible',timeout:4000})
  await page.screenshot({path:path.join(dir,'menu.png')})
  const state=await page.evaluate(()=>{
   const gl=document.querySelector('canvas').getContext('webgl2'),info=gl?.getExtension('WEBGL_debug_renderer_info')
   return {trial:window.readTrial?.(),renderer:info?gl.getParameter(info.UNMASKED_RENDERER_WEBGL):'unavailable',userAgent:navigator.userAgent}
  })
  const after=digest()
  if(noAa&&state.trial.antialiasSamples!==0)throw Error('Control did not disable MSAA')
  if(before!==after||errors.length||requests.length)throw Error(JSON.stringify({before,after,errors,requests}))
  fs.writeFileSync(path.join(dir,'receipt.json'),JSON.stringify({htmlSHA256:before,viewport:'1280x720',noAa,frames,state,errors,requests},null,2),{flag:'wx'})
  console.log(JSON.stringify({htmlSHA256:before,frames:frames.length,antialiasSamples:state.trial.antialiasSamples,renderer:state.renderer,dir}))
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
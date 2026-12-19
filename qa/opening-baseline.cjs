const {chromium}=require('playwright-core')
const {createHash}=require('node:crypto')
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url')

const root=path.resolve(__dirname,'..'),html=path.join(root,'AETHERBOUND.html')
const dir=path.join(root,'qa','opening-evidence-20261217',process.argv[2]||'baseline')
const digest=()=>createHash('sha256').update(fs.readFileSync(html)).digest('hex')

;(async()=>{
 fs.mkdirSync(path.dirname(dir),{recursive:true})
 fs.mkdirSync(dir,{recursive:false})
 const before=digest(),errors=[],requests=[]
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--disable-background-networking']})
 try{
  const context=await browser.newContext({offline:true,viewport:{width:1280,height:720},deviceScaleFactor:1})
  const page=await context.newPage()
  page.on('pageerror',e=>errors.push(e.message))
  page.on('request',r=>{if(/^https?:/i.test(r.url()))requests.push(r.url())})
  const started=Date.now()
  await page.goto(pathToFileURL(html).href,{waitUntil:'domcontentloaded'})
  await page.waitForTimeout(600)
  await page.screenshot({path:path.join(dir,'cold-boot.png')})
  await page.locator('#veil').waitFor({state:'visible',timeout:45000})
  const menuMs=Date.now()-started
  await page.waitForTimeout(600)
  await page.screenshot({path:path.join(dir,'menu.png')})
  const state=await page.evaluate(()=>{
   const gl=document.querySelector('canvas').getContext('webgl2')
   const info=gl?.getExtension('WEBGL_debug_renderer_info')
   return {trial:window.readTrial?.(),renderer:info?gl.getParameter(info.UNMASKED_RENDERER_WEBGL):'unavailable',userAgent:navigator.userAgent}
  })
  const after=digest()
  if(before!==after||errors.length||requests.length)throw Error(JSON.stringify({before,after,errors,requests}))
  fs.writeFileSync(path.join(dir,'receipt.json'),JSON.stringify({htmlSHA256:before,menuMs,viewport:'1280x720',state,errors,requests},null,2),{flag:'wx'})
  console.log(JSON.stringify({htmlSHA256:before,menuMs,renderer:state.renderer,dir}))
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
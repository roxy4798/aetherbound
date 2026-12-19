const assert=require('node:assert/strict'),{chromium}=require('playwright-core')
const {createHash}=require('node:crypto')
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url')
const root=path.resolve(__dirname,'..'),html=path.join(root,'AETHERBOUND.html')
const dir=path.join(root,'qa','opening-evidence-20261217',process.argv[2]||'performance-a')
const noAa=process.argv[3]==='no-aa'
const digest=()=>createHash('sha256').update(fs.readFileSync(html)).digest('hex')

;(async()=>{
 fs.mkdirSync(dir,{recursive:false})
 const before=digest(),errors=[],requests=[]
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
   window.__openingPerf={times:[],longTasks:[],start:0,end:0}
   try{new PerformanceObserver(list=>window.__openingPerf.longTasks.push(...list.getEntries().map(e=>({start:e.startTime,duration:e.duration})))).observe({type:'longtask',buffered:true})}catch{}
   document.addEventListener('DOMContentLoaded',()=>{
    const el=document.getElementById('cinematic'),p=window.__openingPerf
    new MutationObserver(()=>{
     if(!el.hidden){
      p.start=performance.now()
      const sample=t=>{if(!el.hidden){p.times.push(t);requestAnimationFrame(sample)}}
      requestAnimationFrame(sample)
     }else if(p.start&&!p.end)p.end=performance.now()
    }).observe(el,{attributes:true,attributeFilter:['hidden']})
   },{once:true})
  },noAa)
  await page.goto(pathToFileURL(html).href,{waitUntil:'domcontentloaded'})
  await page.locator('#cinematic').waitFor({state:'visible',timeout:45000})
  await page.locator('#veil').waitFor({state:'visible',timeout:15000})
  const data=await page.evaluate(()=>{
   const gl=document.querySelector('canvas').getContext('webgl2'),info=gl?.getExtension('WEBGL_debug_renderer_info')
   return {perf:window.__openingPerf,quality:document.getElementById('quality').value,
    renderer:info?gl.getParameter(info.UNMASKED_RENDERER_WEBGL):'unavailable',userAgent:navigator.userAgent,
    resources:window.readTrial().resources,antialiasSamples:window.readTrial().antialiasSamples}
  })
  const gaps=data.perf.times.slice(1).map((t,i)=>({atMs:data.perf.times[i]-data.perf.start,durationMs:t-data.perf.times[i]}))
  const deltas=gaps.map(g=>g.durationMs).sort((a,b)=>a-b)
  assert(deltas.length>30,'insufficient animation-frame samples')
  if(noAa)assert.equal(data.antialiasSamples,0,'control did not disable MSAA')
  const percentile=p=>deltas[Math.min(deltas.length-1,Math.floor(deltas.length*p))]
  const summary={callbacks:data.perf.times.length,durationMs:data.perf.end-data.perf.start,
   medianIntervalMs:percentile(.5),p95IntervalMs:percentile(.95),maxIntervalMs:deltas.at(-1),
   gapsOver50Ms:deltas.filter(d=>d>50).length,largestGaps:gaps.sort((a,b)=>b.durationMs-a.durationMs).slice(0,3)}
  assert.equal(digest(),before);assert.deepEqual(errors,[]);assert.deepEqual(requests,[])
  const receipt={htmlSHA256:before,noAa,kind:'real-time requestAnimationFrame intervals; not presented FPS or GPU profiling',
   viewport:'1280x720',...summary,...data,errors,requests}
  fs.writeFileSync(path.join(dir,'receipt.json'),JSON.stringify(receipt,null,2),{flag:'wx'})
  console.log(JSON.stringify({htmlSHA256:before,renderer:data.renderer,quality:data.quality,antialiasSamples:data.antialiasSamples,...summary,dir}))
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
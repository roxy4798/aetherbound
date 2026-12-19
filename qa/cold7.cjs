// Count WebGL program and shader creation calls at the API, independently of Three's cache.
const {chromium}=require('playwright-core'),fs=require('fs'),url=require('url'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:false,args:['--window-size=1920,1200']})
 const errors=[],network=[]
 try{
  const p=await browser.newPage({offline:true,viewport:{width:1920,height:1200}})
  p.on('pageerror',e=>errors.push(e.message))
  p.on('request',r=>{if(/^https?:/.test(r.url()))network.push(r.url())})
  await p.addInitScript(()=>{
   const api=WebGL2RenderingContext.prototype
   window.counts={compileShader:0,linkProgram:0,createProgram:0}
   for(const key in counts){
    const call=api[key]
    api[key]=function(...args){counts[key]++;return call.apply(this,args)}
   }
  })
  await p.goto(url.pathToFileURL(process.cwd()+'/AETHERBOUND.html').href)
  await p.waitForFunction(()=>window.readTrial?.().mode==='title'&&readTrial().calls>0)
  const result=await p.evaluate(async()=>{
   const wait=ms=>new Promise(r=>setTimeout(r,ms)),snap=()=>({...counts,programs:readTrial().programs,time:readTrial().time})
   const tap=code=>['keydown','keyup'].forEach(type=>dispatchEvent(new KeyboardEvent(type,{code})))
   await wait(555)
   const checkpoints=[snap()],frames=[]
   let last=0,spikes=[]
   const record=t=>{if(last){frames.push(t-last);if(t-last>33.3)spikes.push([t-last,readTrial().time])};last=t;if(frames.length<1700)requestAnimationFrame(record)}
   requestAnimationFrame(record)
   tap('Enter');await wait(560);checkpoints.push(snap())
   dispatchEvent(new KeyboardEvent('keydown',{code:'KeyJ'}))
   tap('KeyG');tap('KeyQ');await wait(334);tap('KeyE')
   tap('KeyK');tap('ShiftLeft');tap('KeyV')
   for(let i=0;i<170;i++){
    const g=readTrial()
    dispatchEvent(new PointerEvent('pointermove',{clientX:innerWidth*(.5+.16*Math.sin(i*.064)),clientY:innerHeight*.56}))
    await wait(32)
   }
   checkpoints.push(snap())
   tap('Escape')
   if(readTrial().mode!=='pause')throw Error('Escape')
   document.getElementById('home').click();await wait(380)
   checkpoints.push(snap())
   document.getElementById('help').click()
   const manual=!document.getElementById('manual').hidden
   document.getElementById('resume').click()
   document.getElementById('nextCtrl').click()
   tap('Enter');await wait(380)
   tap('KeyE');await wait(255)
   const booth=readTrial().cdFrost>0||readTrial().frosted>0
   checkpoints.push(snap())
   const times=frames.slice().sort((a,b)=>a-b)
   return {spikes,checkpoints,manual,booth,peak:Math.max(...times),p99:times[Math.floor(times.length*.99)],samples:times.length}
  })
  Object.assign(result,{errors,network,hash:require('crypto').createHash('sha256').update(fs.readFileSync('AETHERBOUND.html')).digest('hex')})
  fs.writeFileSync('qa/cold7.json',JSON.stringify(result,null,2))
  console.log(result)
  assert(result.booth&&result.manual&&!errors.length&&!network.length)
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

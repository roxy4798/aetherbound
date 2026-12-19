// Stress the delivered browser loop with virtual frame timestamps. Does not measure FPS.
const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),fs=require('fs')
const controls=require('./strategy.cjs')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const p=await b.newPage({viewport:{width:800,height:500},offline:true})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.addInitScript(()=>{
  const native=window.requestAnimationFrame.bind(window)
  let t=0
  window.requestAnimationFrame=fn=>native(actual=>{
   if(fn.name!=='loop'||!window.accelerate)return fn(actual)
   if(!t)t=actual
   drive(readTrial())
   fn(t+=100)
  })
 })
 await p.goto(require('url').pathToFileURL(process.cwd()+'/AETHERBOUND.html').href)
 await p.waitForFunction(()=>window.readTrial?.().calls>0)
 await p.evaluate(strategy=>{
  const decide=new Function('return ('+strategy+')')()
  window.rounds=[]
  let held=false,dash=false,peak=0,peakFX=0,frames=0
  const event=(name,button,x,y)=>window.dispatchEvent(new MouseEvent(name,{button,clientX:x,clientY:y}))
  window.drive=g=>{
   if(g.mode==='result'){
    rounds.push({seconds:g.time,score:g.score,end:g.end,phase:g.phase,frames,peak,peakFX,geos:g.resources.geometries,textures:g.resources.textures,heap:performance.memory?.usedJSHeapSize,audio:g.audio})
    held=dash=false;peak=peakFX=frames=0
    document.getElementById('retry').click()
    return
   }
   if(g.mode!=='play')return
   const k=decide(g,rounds.length%5===3?'basic':'expert')
   frames++;peak=Math.max(peak,g.voices);peakFX=Math.max(peakFX,g.particles)
   const x=innerWidth*(.5+k.mx/3.4),y=innerHeight*(.9-k.alt/1.12)
   event('pointermove',0,x,y)
   if(held!==k.fire)event(k.fire?'mousedown':'mouseup',0,x,y)
   if(!!k.dash!==dash)event(k.dash?'mousedown':'mouseup',2,x,y)
   held=k.fire;dash=!!k.dash
  }
 },controls.toString())
 await p.click('#start')
 const begin=Date.now()
 await p.evaluate(()=>window.accelerate=true)
 let total=0,count=0
 while(total<7200){
  await p.waitForTimeout(1800)
  const rounds=await p.evaluate(()=>window.rounds)
  assert.deepEqual(errors,[])
  if(rounds.length===count){assert.ok(Date.now()-begin<1800000);continue}
  count=rounds.length;total=rounds.reduce((a,r)=>a+r.seconds,0)
  const data={simSeconds:total,wallSeconds:(Date.now()-begin)/1000,rounds}
  fs.writeFileSync('qa/endurance.json',JSON.stringify(data,null,2))
  if(count%10===0||count===1||total>=7200)console.log(count,total,rounds.at(-1))
  assert.ok(rounds.every(r=>r.phase===2&&r.audio==='running'&&r.frames>500))
 }
 }finally{await b.close()}
})()

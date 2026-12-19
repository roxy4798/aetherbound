// Monitor the sound graph without changing the audible route or accessing any input devices.
const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const p=await b.newPage({offline:true})
 await p.addInitScript(()=>{
  const original=AudioNode.prototype.connect
  window.meters=[]
  AudioNode.prototype.connect=function(node,...rest){
   if(node===this.context.destination&&this instanceof DynamicsCompressorNode){
    const analyser=this.context.createAnalyser()
    original.call(this,analyser);meters.push(analyser)
   }
   return original.call(this,node,...rest)
  }
 })
 await p.goto(require('url').pathToFileURL(process.cwd()+'/AETHERBOUND.html').href)
 await p.click('#start');await p.keyboard.down('j')
 async function measure(label){
  await p.waitForTimeout(1350)
  const rms=await p.evaluate(()=>{
   const meter=meters[0],pcm=new Float32Array(meter.fftSize)
   meter.getFloatTimeDomainData(pcm)
   return Math.sqrt(pcm.reduce((a,v)=>a+v*v,0)/pcm.length)
  })
  console.log(label,rms)
  return rms
 }
 assert.ok(await measure('playing')>.0001)
 await p.keyboard.up('j');await p.keyboard.press('Escape')
 assert.ok(await measure('paused')<.0001)
 await p.focus('#volume');await p.keyboard.press('Home');await p.click('#resume')
 await p.keyboard.down('j');assert.ok(await measure('muted')<.0001)
 await p.keyboard.up('j');await p.keyboard.press('Escape')
 await p.focus('#volume');await p.keyboard.press('End');await p.click('#retry')
 await p.keyboard.down('j');assert.ok(await measure('after restart')>.0001)
 assert.equal(await p.evaluate(()=>meters.length),1)
 console.log('One output bus across restart')
 }finally{await b.close()}
})()

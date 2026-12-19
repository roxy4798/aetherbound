// Synthetic elapsed times for the actual quality controller. Not a device benchmark.
const assert=require('assert/strict'),{chromium}=require('playwright-core')
const fs=require('fs'),file='AETHERBOUND.html',sha=()=>require('crypto').createHash('sha256').update(fs.readFileSync(file)).digest('hex')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'}),errors=[],hash=sha()
 try{
  const p=await b.newPage({offline:true,viewport:{width:1280,height:720}})
  p.on('pageerror',e=>errors.push(e.message))
  p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
  await p.addInitScript(()=>{
   sessionStorage.setItem('aetherbound-v7-opening','seen')
   window.Function=new Proxy(Function,{construct(fn,args){
    if(args[1]==='GLB')args[2]+=`
     window.collectQuality=()=>{
      const sample=()=>[document.querySelector('#quality').value,post.samples()]
      qualitySpan=slowSpan=0
      const initial=sample()
      adaptQuality(.17)
      for(let i=0;i<180;i++)adaptQuality(1/60)
      const recovered=sample()
      for(let i=0;i<180;i++)adaptQuality(.034)
      const sustained=sample()
      $('quality').value='.92';$('quality').dispatchEvent(new Event('change'))
      for(let i=0;i<180;i++)adaptQuality(.034)
      return {initial,recovered,sustained,manual:sample()}
     }`
    // Keep the inspection hook inside the asynchronous game's lexical scope.
    if(args[1]==='GLB'&&args[2].includes('})()/*hydrated*/')){
     const [runtime,hook]=args[2].split('})()/*hydrated*/')
     args[2]=runtime+hook+'\n})()'
    }
    return Reflect.construct(fn,args)
   }})
  })
  await p.goto(require('url').pathToFileURL(require('path').resolve(file)).href)
  await p.waitForFunction(()=>window.readTrial?.().mode==='title')
  const result=await p.evaluate(()=>collectQuality())
  assert.equal(result.initial[0],'.92')
  assert.deepEqual(result.recovered,result.initial)
  assert.deepEqual(result.sustained,['.72',0])
  assert.deepEqual(result.manual,result.initial)
  assert.equal(hash,sha());assert.deepEqual(errors,[])
  fs.writeFileSync('qa/polish/final/quality.json',JSON.stringify({hash,method:'synthetic 170 ms then 60 Hz, sustained 34 ms, manual High 34 ms',result,errors},null,2))
  console.log(result)
 }finally{await b.close()}
})()

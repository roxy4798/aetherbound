const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const p=await b.newPage({offline:true,viewport:{width:1920,height:1200}}),issues=[]
 p.on('pageerror',e=>issues.push(e.message))
 await p.goto(require('url').pathToFileURL(process.cwd()+'/AETHERBOUND.html').href)
 await p.click('#listen')
 await p.waitForFunction(()=>readTrial().voices>2&&readTrial().audio==='running')
 await p.click('#listen');assert.equal(await p.evaluate(()=>readTrial().voices),0)
 await p.click('#listen')
 const times=await p.evaluate(()=>new Promise(r=>{let a=[],last;requestAnimationFrame(function step(t){
 if(last)a.push(t-last);last=t;if(a.length===240)r(a.sort((a,b)=>a-b));else requestAnimationFrame(step)})}))
 console.log('240 title callbacks median/P99',times[120],times[237])
 for(const n of [1,2,0]){
  await p.click('#next');assert.equal(await p.inputValue('#route'),String(n))
  await p.click('#ranks');assert.ok((await p.innerText('#board')).includes((await p.textContent('#pathName'))))
  await p.click('#resume')
 }
 await p.click('#prev');await p.keyboard.press('Enter')
 await p.waitForFunction(()=>readTrial().mode==='play')
 assert.equal(await p.evaluate(()=>readTrial().route),2)
 assert.deepEqual(issues,[])
 console.log('Music, three boards, reverse and Enter on Solstice passed')
 }finally{await b.close()}
})()

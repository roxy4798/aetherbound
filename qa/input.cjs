// Trusted Playwright key events. Measure event dispatch to changed 3D transform
// submitted by the render loop, not to the compositor, panel or a photodiode.
const {chromium}=require('playwright-core'),fs=require('fs'),assert=require('node:assert/strict'),url=require('url')
async function exercise(channel){
 const b=await chromium.launch({channel,headless:false,args:['--window-size=1920,1200']})
 const errors=[],network=[]
 try{
  const p=await b.newPage({viewport:{width:1920,height:1200},offline:true})
  p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  p.on('request',r=>{if(/^https?:/.test(r.url()))network.push(r.url())})
  await p.addInitScript(()=>{
   window.samples=[]
   window.Function=new Proxy(Function,{construct(fn,args){
    if(args[1]==='GLB')args[2]=args[2].replace('post.render(scene,camera,dt)',`post.render(scene,camera,dt)
    if(window.sample&&Math.abs(hero.position.x-window.sample.x)>0.000001){
     samples.push(+(performance.now()-window.sample.time).toFixed(2));window.sample=null
    }`)+`;addEventListener('keydown',e=>{if(e.isTrusted&&e.code==='KeyD'&&!e.repeat)window.sample={x:hero.position.x,time:performance.now()}},true)`
    // Keep the inspection hook inside the asynchronous game's lexical scope.
    if(args[1]==='GLB'&&args[2].includes('})()/*hydrated*/')){
     const [runtime,hook]=args[2].split('})()/*hydrated*/')
     args[2]=runtime+hook+'\n})()'
    }
    return Reflect.construct(fn,args)
   }})
  })
  await p.goto(url.pathToFileURL(process.cwd()+'/AETHERBOUND.html').href)
  await p.waitForFunction(()=>!!window.readTrial)
  await p.click('#nextCtrl')
  await p.click('#start');await p.mouse.move(880,540);await p.keyboard.press('KeyE')
  await p.waitForTimeout(450)
  const trial=()=>p.evaluate(()=>readTrial())
  assert((await trial()).cdFrost>0)
  await p.screenshot({path:'qa/v7-booth.jpg',quality:91})
  await p.keyboard.press('Escape');assert.equal((await trial()).mode,'pause')
  await p.check('#motion');await p.check('#flashes')
  await p.selectOption('#ctrlOpt','0')
  await p.selectOption('#vfx','.5')
  await p.screenshot({path:'qa/v7-options.jpg',quality:90})
  await p.click('#resume');await p.keyboard.press('Tab');assert.equal((await trial()).tracking,false)
  await p.keyboard.press('KeyF');assert.equal((await trial()).tracking,true)
  await p.keyboard.press('Escape');await p.uncheck('#motion');await p.uncheck('#flashes')
  for(let i=0;i<20;i++){
   await p.click('#retry')
   await p.waitForTimeout(85+3*i)
   await p.keyboard.down('KeyD');await p.waitForTimeout(70);await p.keyboard.up('KeyD')
   await p.keyboard.press('Escape')
  }
  const samples=await p.evaluate(()=>samples)
  assert.equal(samples.length,20)
  await p.click('#home');await p.click('#ranks')
  const popup=p.waitForEvent('popup');await p.click('#second')
  const board=await popup;await board.waitForSelector('#board')
  await board.close();await p.bringToFront();await p.click('#resume')
  await p.click('#start')
  await p.evaluate(()=>{
   const gl=document.querySelector('canvas').getContext('webgl2'),ext=gl.getExtension('WEBGL_lose_context')
   ext.loseContext();setTimeout(()=>ext.restoreContext(),370)
  })
  await p.waitForFunction(()=>readTrial().mode==='pause')
  await p.waitForFunction(()=>document.querySelector('#error').textContent==='')
  await p.click('#resume');await p.waitForTimeout(460)
  const state=await trial();assert.equal(state.mode,'play')
  await p.screenshot({path:'qa/v7-restored.jpg',quality:93})
  return {channel,errors,network,samples,mode:state.mode,paused:state.pauses,renderCalls:state.calls}
 }finally{await b.close()}
}
;(async()=>{
 const r=[]
 for(const channel of ['chrome','msedge']){const x=await exercise(channel);console.log(x);r.push(x)}
 fs.writeFileSync('qa/input.json',JSON.stringify(r,null,2))
})()
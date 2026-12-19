// Real DOM and keyboard input. Test-only checkpoints isolate ability cooldowns and gauge costs.
const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),fs=require('node:fs')
const dir='qa/wings/'+(process.argv[2]||'final')+'/',file='AETHERBOUND.html',url=require('node:url').pathToFileURL(require('path').resolve(file)).href
const hash=()=>require('crypto').createHash('sha256').update(fs.readFileSync(file)).digest('hex')
function experiment(){
 return [0,1,2].map(i=>{
  function run(k,n=1,extra={}){
   const a=Object.assign(fresh(0,i),{time:12,z:25,y:9.6,bossY:9.5,next:5},extra)
   for(let j=0;j<n;j++)tick(a,k)
   return a
  }
  const nova=run({},76,{held:true,mana:100}),counter=run({blade:true},38,{counterReady:1}),wave=run({void:true})
  return {i,nova:nova.damage,counter:counter.damage,frost:run({frost:true}).cdFrost,storm:run({storm:true}).cdStorm,shield:run({shield:true}).shield,rift:wave.damage,gain:counter.ascensionGauge}
 })
}
;(async()=>{
 const result={sha:hash(),errors:[],cycles:[],routes:[],inputs:[],interrupts:[]}
 const b=await chromium.launch({channel:'chrome'})
 try{
 const p=await b.newPage({offline:true,hasTouch:true,viewport:{width:1366,height:768},...(process.env.NO_VIDEO?{}:{recordVideo:{dir,size:{width:1366,height:768}}})})
 p.setDefaultTimeout(14000)
 p.on('pageerror',e=>result.errors.push(e.message));p.on('request',r=>{if(/^https?:/.test(r.url()))result.errors.push(r.url())})
 await p.addInitScript(body=>{
  window.Function=new Proxy(Function,{construct(fn,args){
   if(args[1]==='GLB')args[2]=args[2].replace('async function boot(){',`
    window.experiment=${body}
    window.climate=()=>[scene.fog.color.getHexString(),key.color.getHexString(),rimKey.color.getHexString()]
    window.setState=x=>{Object.assign(g,x);rememberPose(g)}
    async function boot(){`)
   return Reflect.construct(fn,args)
  }})
 },experiment.toString())
 await p.goto(url)
 await p.waitForFunction(()=>!!window.readTrial)
 const click=id=>p.locator('#'+id).click(),state=()=>p.evaluate(()=>readTrial())
 const wait=n=>p.waitForTimeout(n)
 const init=async()=>{await click('start');await p.waitForFunction(()=>readTrial().mode==='play');await wait(550)}
 const pause=async id=>{await p.keyboard.press('Escape');await click(id);await wait(300)}
 const s=await p.evaluate(()=>experiment())
 result.stats=s
 const [v,t,e]=s
 for(const [actual,target] of [[v.counter/t.counter,1.25],[v.nova/t.nova,1.25],[t.frost/v.frost,.78],[t.storm/v.storm,.78],[e.rift/v.rift,1.25],[e.gain/v.gain,1.3],[v.shield,.82],[t.shield,.68]])assert(Math.abs(actual-target)<1e-7)
 const menu=await p.evaluate(()=>menuChoices)
 for(const [type,field,suffix,ids] of [['routes','route','',['pathName','ordinal','routeDesc']],['styles','loadout','Load',['loadoutName','loadoutTag','loadoutDesc']],['controls','ctrlMode','Ctrl',['ctrlName','ctrlTag','ctrlDesc']]]){
  const count=menu[type].length
  let i=0
  for(const method of [...Array(count).fill('click'),...Array(count).fill('touch'),'ArrowLeft','ArrowRight','Enter','touch']){
   const dx=method==='touch'||method==='ArrowLeft'?-1:1
   const id=(dx<0?'prev':'next')+suffix
   if(method==='click')await click(id)
   else if(method==='touch')await p.tap('#'+id)
   else{await p.focus('#'+id);await p.keyboard.press(method)}
   i=(i+dx+count)%count
   await wait(180)
   const entry=await p.evaluate(([ids,field])=>[+document.getElementById(field).value,...ids.map(id=>document.getElementById(id).textContent)],[ids,field])
   assert.deepEqual(entry,[i,...menu[type][i]])
   assert.equal((await state()).mode,'title')
   assert(!await p.evaluate(()=>__menuReady.pendingStart))
   result.cycles.push({method,field,entry})
  }
 }
 const set=x=>p.evaluate(x=>setState(x),x)
 async function cast(key,stat,extra={}){
  await set(extra)
  if(key==='middle')await p.mouse.click(690,370,{button:'middle'})
  else await p.keyboard.press(key)
  await p.waitForFunction(k=>readTrial()[k]>0,stat,{timeout:3500})
  await wait(235)
  const g=await state()
  result.inputs.push({key,stat,active:g[stat],controls:g.controls,mantle:g.mantle})
  console.log(key,stat,g[stat],g.mantle)
 }
 for(let i=0;i<3;i++){
  if(i){await click('next');await click('nextLoad');await click('nextCtrl');await wait(450)}
  await init()
  const check=async()=>{
   const a=await state()
   assert.deepEqual([a.mode,a.route,a.loadout,a.controls],['play',i,i,i%2])
   assert.equal(a.mantle.materials,5)
   return a
  }
  await check()
  const sky=await p.evaluate(()=>climate())
  await p.screenshot({path:dir+'route-'+i+'.jpg',quality:90})
  result.routes.push({i,sky})
  if(i===0){
   for(const [key,stat] of [['q','cdFrost'],['e','cdStorm'],['Shift','cdBlade'],['g','cdVoid'],['Space','cdShield']])await cast(key,stat)
   assert((await state()).mantle.guard>.80)
   await wait(1550);assert.equal((await state()).mantle.guard,0)
   for(let n=0;n<2;n++){
    await cast('r','ascension',{ascensionGauge:100,next:9})
    assert((await state()).mantle.fly>.72)
    await wait(370)
    await cast('Space','shield')
    const fold=(await state()).mantle
    assert(fold.guard>.78&&fold.fly<.22)
    await wait(1100)
    assert((await state()).mantle.fly>.88)
    await cast('r','beamTime')
    await wait(2100)
    assert.equal((await state()).mantle.fly,0)
    result.interrupts.push(fold)
   }
   await cast('r','ascension',{ascensionGauge:100})
  }else if(i===1){
   await cast('e','cdFrost')
   await cast('middle','cdStorm',{frosted:2})
   await cast('Space','ascension',{ascensionGauge:100})
   await cast('Space','beamTime')
   await wait(2000);await cast('Space','shield',{ascensionGauge:0})
  }else await cast('g','cdVoid')
  await pause('retry')
  const reset=await check()
  assert.deepEqual(reset.mantle,{fly:0,guard:0,echo:0,materials:5})
  assert.equal(reset.score,0)
  await pause('home')
 }
 assert.equal(new Set(result.routes.map(x=>x.sky[0])).size,3)
 const video=process.env.NO_VIDEO?null:p.video()
 await p.close()
 if(video){await video.saveAs(dir+'options.webm');await video.delete()}
 assert.deepEqual(result.errors,[]);assert.equal(result.sha,hash())
 fs.writeFileSync(dir+'options.json',JSON.stringify(result,null,2))
 console.log(result.cycles.length,result.routes,s)
 }finally{await b.close()}
})()

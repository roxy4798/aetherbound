const fs=require('fs'),path=require('path'),{chromium}=require('playwright-core'),assert=require('assert/strict')
const file=path.resolve('AETHERBOUND.html'),url=require('url').pathToFileURL(file).href
const sha=()=>require('crypto').createHash('sha256').update(fs.readFileSync(file)).digest('hex')
const target=process.argv[2]||'final',root='qa/wings/'+target+'/',film=process.argv[3]==='film'
fs.mkdirSync(root,{recursive:true})
;(async()=>{
 const hash=sha()
 for(const channel of process.env.ONLY_CHROME?['chrome']:['chrome','msedge']){
 const b=await chromium.launch({channel,headless:false,args:['--window-size=1340,860','--disable-renderer-backgrounding','--disable-background-timer-throttling']})
 try{
 const c=await b.newContext({offline:true,viewport:{width:1280,height:720},hasTouch:true,...(film?{recordVideo:{dir:root,size:{width:1280,height:720}}}:{})})
 for(const visit of ['cold','warm']){
 const id=channel+'-'+visit+(film?'-movie':''),dest=root+id,p=await c.newPage(),errors=[]
 p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
 await p.addInitScript(()=>{
  const data=window.audit={marks:[],long:[],gaps:[],responses:[]}
  new PerformanceObserver(ls=>ls.getEntries().forEach(e=>data.long.push([e.startTime,e.duration]))).observe({type:'longtask',buffered:true})
  let prev=0,first=true,full=false,started=false
  const now=()=>Math.round(performance.now())
  function frame(){
   const t=now()
   if(prev&&t-prev>30)data.gaps.push([prev,t-prev])
   prev=t
   const img=document.querySelector('#gate-image')
   if(first&&img&&img.complete&&img.naturalWidth){first=false;requestAnimationFrame(()=>data.visual=now())}
   if(!full&&document.querySelector('canvas.live')){full=true;requestAnimationFrame(()=>{data.live=now();if(first)data.visual=data.live})}
   if(window.readTrial&&!started&&readTrial().mode==='play'&&readTrial().time>.025){started=true;data.play=t}
   requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
  addEventListener('click',e=>{let id=e.target.closest('button')?.id;if(!id)return
   const t=now()
   if(id==='start')data.start=t
   requestAnimationFrame(()=>data.responses.push([id,now()-t]))
  },true)
 })
 await p.goto(url,{waitUntil:'commit'})
 await p.waitForSelector('#next',{state:'attached'})
 if(film){await p.waitForTimeout(130);await p.screenshot({path:dest+'-initial.jpg',quality:91})}
 const press=async btn=>{await p.locator('#'+btn).click({timeout:20000});if(film)await p.waitForTimeout(380)}
 const sample=()=>p.evaluate(()=>{const fields=['route','loadout','ctrlMode','pathName','ordinal','routeDesc','loadoutName','loadoutDesc','ctrlName','ctrlDesc'];audit.marks.push(fields.map(id=>{const x=document.getElementById(id);return x.tagName==='SELECT'?x.value:x.textContent}))})
 await sample()
 for(let k of (film?['next','next','next','prev','nextLoad','nextLoad','nextLoad','prevLoad','nextCtrl','nextCtrl','prevCtrl']:['next','nextLoad','nextCtrl'])){
  await press(k);await sample()
 }
 if(film){await p.waitForFunction(()=>!!window.readTrial);await p.waitForTimeout(340);await p.screenshot({path:dest+'-live.jpg',quality:91})}
 if(!film&&visit==='warm')await p.waitForFunction(()=>!!window.readTrial&&readTrial().combatWarmed)
 await press('start')
 await p.waitForFunction(()=>window.audit.play>0,null,{timeout:32000})
 await p.keyboard.down('j');await p.keyboard.press('e');await p.waitForTimeout(film?1600:460)
 const record=await p.evaluate(()=>{const g=readTrial();return {...audit,paint:performance.getEntriesByType('paint').map(x=>[x.name,x.startTime]),elapsed:audit.play-audit.start,route:g.route,loadout:g.loadout,ctrl:document.querySelector('#ctrlMode').value,shots:g.fired,time:g.time,menu:window.__menuReady}})
 if(film)await p.screenshot({path:dest+'-duel.jpg',quality:91})
 const v=p.video()
 await p.close()
 if(film){await v.saveAs(dest+'.webm');await v.delete()}
 assert.equal(hash,sha())
 fs.writeFileSync(dest+'.json',JSON.stringify({hash,id,errors,record},null,2))
 assert.deepEqual(errors,[])
 assert.deepEqual([record.route,record.loadout,record.ctrl],film?[2,2,'1']:[1,1,'1'])
 assert(record.shots>0)
 console.log(id,record.visual,record.live,record.elapsed,record.responses[0],Math.max(0,...record.long.map(x=>x[1])),Math.max(0,...record.gaps.map(x=>x[1])),record.route,record.loadout,record.ctrl,record.shots,errors)
 }
 await c.close()
 }finally{await b.close()}
 }
})()
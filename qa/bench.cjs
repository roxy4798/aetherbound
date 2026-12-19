// Production file. Time the callback body separately from presentation cadence and GPU queries.
const {chromium}=require('playwright-core'),url=require('url'),fs=require('fs'),crypto=require('crypto'),{execFileSync}=require('child_process')
const version=process.argv[2]||'7',long=process.argv[3]==='full',file=version==='6'?'v6-final/AETHERBOUND.html':'AETHERBOUND.html'
const fingerprint=()=>crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex')
const stat=xs=>{
 const a=xs.filter(Number.isFinite).sort((a,b)=>a-b)
 return a.length?[.5,.95,.99,1].map(f=>+a[Math.ceil(f*a.length)-1].toFixed(3)):null
}
function analyze(rows){
 const metric=i=>rows.map(x=>x[i]),ft=metric(0)
 return {frames:ft.length,seconds:+(ft.reduce((a,b)=>a+b,0)/1000).toFixed(2),interval:stat(ft),
 hist:[8,12,16.7,22,33.3,50,100,Infinity].map((hi,i)=>ft.filter(x=>x>[0,8,12,16.7,22,33.3,50,100][i]&&x<=hi).length),
 over33:ft.filter(x=>x>33.3).length,cpu:stat(metric(1)),gpu:stat(metric(2)),particles:stat(metric(4)),calls:stat(metric(5)),triangles:stat(metric(6)),heapMB:stat(metric(7)),
 spikes:rows.filter(x=>x[0]>33.3).slice(0,18).map(x=>[x[8],x[0],x[1],x[2],x[3],x[9]])}
}
function init(){
 const raf=requestAnimationFrame.bind(window),pending=[]
 let gl,ext,last,lastCPU=0,label
 window.rows=[];window.label='';window.buffer=[]
 window.requestAnimationFrame=callback=>raf(t=>{
  if(callback.name!=='loop'||!window.label){last=0;return callback(t)}
  if(!gl){
   gl=document.querySelector('canvas').getContext('webgl2')
   ext=gl.getExtension('EXT_disjoint_timer_query_webgl2')
   window.gpu=gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)
  }
  let q
  if(ext&&rows.length%5===0){
   if(gl.getParameter(ext.GPU_DISJOINT_EXT))for(const [x] of pending.splice(0))gl.deleteQuery(x)
   while(pending.length&&gl.getQueryParameter(pending[0][0],gl.QUERY_RESULT_AVAILABLE)){
    const [x,r]=pending.shift()
    r[2]=gl.getQueryParameter(x,gl.QUERY_RESULT)/1e6;gl.deleteQuery(x)
   }
   if(pending.length<25){q=gl.createQuery();gl.beginQuery(ext.TIME_ELAPSED_EXT,q)}
  }
  const a=performance.now();callback(t)
  const dt=performance.now()-a
  if(q)gl.endQuery(ext.TIME_ELAPSED_EXT)
  const m=trialMetrics()
  if(last&&t>last){
   const row=[+(t-last).toFixed(2),+dt.toFixed(3),null,window.label,m[3],m[5],m[6],Math.round(performance.memory.usedJSHeapSize/1e6),+(t/1000).toFixed(3),+lastCPU.toFixed(2)]
   rows.push(row);if(q)pending.push([q,row])
  }else if(q)gl.deleteQuery(q)
  last=t;lastCPU=dt
 })
}
async function suite(){
 const key=(code,down)=>dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code})),tap=k=>{key(k,true);key(k,false)}
 const move=(x,y)=>dispatchEvent(new PointerEvent('pointermove',{clientX:innerWidth*x,clientY:innerHeight*y}))
 const wait=n=>new Promise(r=>setTimeout(r,n))
 const slice=async(name,ms,action)=>{
  window.label=name;const t=performance.now()
  do{action?.((performance.now()-t)/1000);await wait(19)}while(performance.now()-t<ms)
 }
 const restart=()=>{tap('Escape');document.querySelector('#retry').click()}
 const sample=()=>{const g=readTrial();return [g.time,g.resources,g.programs,g.mode,g.phase,g.hp,g.end,g.score,g.ultimates,g.combos,g.facets]}
 window.snapshot=sample;window.restart=restart
 window.label='opening';tap('Enter');await wait(900)
 await slice('normal',1950,t=>move(.63,.55))
 await slice('rapid',2050,t=>move(.5+.31*Math.sin(9*t),.41+.33*Math.sin(6*t)))
 tap('KeyF')
 await slice('free',1600,t=>move(.5,.61))
 await slice('turn',1850,t=>move(.84,.61+.19*Math.cos(3*t)))
 window.label='';restart();await wait(320)
 key('KeyJ',true);await slice('basic',2200);key('KeyJ',false)
 for(const [label,k] of [['dash','KeyK'],['frost','KeyQ'],['storm','KeyE'],['blade','ShiftLeft'],['shield','KeyV'],['rift','KeyG']]){
  window.label='';restart();await wait(150);window.label=label;tap(k);await wait(880)
 }
 window.label='';restart();await wait(320);window.label='combined'
 tap('KeyG');tap('KeyQ');tap('KeyK');await wait(380);tap('KeyE');tap('ShiftLeft');tap('KeyV');key('KeyJ',true)
 await wait(1920);key('KeyJ',false);window.label=''
 const presets=[sample()]
 if(document.querySelector('#quality option[value=".72"]')){
  for(let q of ['.72','1','.92']){
   restart()
   const e=document.querySelector('#quality');e.value=q;e.dispatchEvent(new Event('change'))
   await wait(550)
   if(q==='.92')break
   window.label='preset'+q;tap('KeyQ');key('KeyJ',true);await wait(410);tap('KeyE');tap('KeyK');tap('ShiftLeft');tap('KeyG')
   await slice('preset'+q,1800,t=>move(.5+.14*Math.sin(7*t),.5))
   key('KeyJ',false);window.label='';presets.push(sample())
  }
 }
 return presets
}
async function game(){
 const wait=n=>new Promise(r=>setTimeout(r,n))
 const tap=code=>{for(const type of ['keydown','keyup'])dispatchEvent(new KeyboardEvent(type,{code}))}
 restart();let down=false,peak=0,boss=[],last='',events={},states=[],lastSnap=-10
 const mouse=(type,x,y,button=0)=>dispatchEvent(new MouseEvent(type,{clientX:x,clientY:y,button}))
 const start=performance.now()
 while(performance.now()-start<171000){
  const g=readTrial(),t=g.time
  if(g.mode==='result'||g.mode==='pause')break
  window.label=g.mode==='ending'?'ending':g.finish?'finish':g.beamTime?'beam':g.ascension?'ultimate':g.transition?'transform':'phase'+(g.phase+1)
  if(t-lastSnap>=10){states.push(snapshot());lastSnap=t}
  if(g.mode==='play'){
   if(g.warn&&g.warn!==last)boss.push(g.warn)
   last=g.warn;peak=Math.max(peak,g.facets||0)
   for(const c of g.comboLog)events[c.label.split(' +')[0]]=1
   const mx=Math.sin(t*1.15)*.66
   const alt=g.wave?.type==='low'?.78:g.wave?.type==='high'?.16:Math.max(.22,Math.min(.74,(g.bossY-1)/46))
   const x=(.5+mx/3.4)*innerWidth,y=(.9-alt/1.12)*innerHeight
   dispatchEvent(new PointerEvent('pointermove',{clientX:x,clientY:y}))
   const want=g.finish?g.finish>.42:!(g.mana>=99.99&&(g.sync||g.voidRift||g.seals||g.mirror||g.lockedHeart))
   if(want!==down){down=want;mouse(want?'mousedown':'mouseup',x,y)}
   if(g.finish){await wait(40);continue}
   const danger=(g.wave&&!g.wave.passed&&g.wave.gap/g.wave.rate<.28&&g.wave.type==='ring')||(g.lock&&g.dive>0&&g.dive<.9)||g.danger&&!g.danger.active&&g.next<.25
   if(danger&&g.cdShield<=0)tap('Space')
   else if(danger&&!g.shield&&!g.guard&&g.cd<=0)tap('KeyK')
   if(!g.cdVoid&&!g.voidRift&&t>3)tap('KeyG')
   if(!g.cdFrost&&!g.frosted)tap('KeyQ')
   if(!g.cdStorm&&(g.channel||g.frosted||g.counterReady||(g.voidRift&&g.voidRift.life<3.2)))tap('KeyE')
   if(!g.cdBlade&&(g.dashPrime||g.mirror||g.staggered||t>6))tap('ShiftLeft')
   if(g.ascensionGauge>=100||g.ascension>0&&g.ascension<2.8&&!g.beamTime)tap('KeyR')
  }
  await wait(46)
 }
 window.label=''
 return {result:snapshot(),peak,boss,events:Object.keys(events),states,wall:(performance.now()-start)/1000}
}
async function run(channel){
 const b=await chromium.launch({channel,headless:false,args:['--window-size=1920,1200','--enable-precise-memory-info','--disable-backgrounding-occluded-windows','--disable-renderer-backgrounding','--disable-background-timer-throttling']})
 const report={version,hash:fingerprint(),channel,browser:b.version(),errors:[],network:[],boots:[],games:[],vram:[]}
 const save=()=>{if(fingerprint()!==report.hash)throw Error("Build changed during benchmark");fs.writeFileSync((process.env.AETHER_QA_DIR||'qa')+'/perf-'+version+'-'+channel+(long?'-full':'')+'.json',JSON.stringify(report,null,2))}
 try{
 const p=await b.newPage({offline:true,viewport:{width:1920,height:1200}})
 p.on('pageerror',e=>report.errors.push(e.message));p.on('console',m=>{if(m.type()==='error')report.errors.push(m.text())})
 p.on('request',r=>{if(/^https?:/.test(r.url()))report.network.push(r.url())})
 await p.addInitScript(init)
 if(version==='7')await p.addInitScript(()=>sessionStorage.setItem('aetherbound-v7-opening','seen'))
 const boot=async()=>{
  let t=Date.now()
  await p.bringToFront()
  await p.goto(url.pathToFileURL(process.cwd()+'/'+file).href)
  await p.waitForFunction(()=>!!window.readTrial&&trialMetrics()[5]>0||document.querySelector('#error').textContent.length>4)
  report.boots.push(Date.now()-t)
  report.firstPaint=await p.evaluate(()=>performance.getEntriesByType('paint').map(e=>[e.name,e.startTime]))
  if(!await p.evaluate(()=>!!window.readTrial))throw Error(await p.innerText('#error'))
  await p.waitForTimeout(460)
 }
 const read=async name=>{
  const a=await p.evaluate(()=>rows.splice(0))
  report[name]=analyze(a)
  report[name].byLabel=Object.fromEntries(Array.from(new Set(a.map(r=>r[3])),key=>[key,analyze(a.filter(r=>r[3]===key))]))
  console.log(channel,name,report[name].interval,report[name].over33,report.errors.slice(0,2))
  save()
 }
 await boot()
 report.presets=await p.evaluate(suite)
 report.gpu=await p.evaluate(()=>window.gpu)
 await read('suite')
 if(long){
  await p.reload();await p.waitForFunction(()=>!!window.readTrial&&trialMetrics()[5]>0)
  report.boots.push(await p.evaluate(()=>Math.round(performance.now())))
  await p.keyboard.press('Enter')
  report.restarts=await p.evaluate(async()=>{
   const stats=[]
   window.snapshot=()=>{const a=readTrial();return [a.resources,a.programs,a.particles,a.voices,Math.floor(performance.memory.usedJSHeapSize/1e6)]}
   window.restart=()=>{dispatchEvent(new KeyboardEvent('keydown',{code:'Escape'}));document.querySelector('#retry').click()}
   for(let i=1;i<=100;i++){
    dispatchEvent(new KeyboardEvent('keydown',{code:'KeyQ'}))
    await new Promise(requestAnimationFrame);restart();await new Promise(requestAnimationFrame)
    const a=readTrial()
    if(a.mode!=='play'||a.time>.22||a.hp!==100||a.phase||a.score||a.particles)throw Error('restart #'+i)
    if(i%10===0)stats.push([i,...snapshot()])
   }
   window.snapshot=()=>{const a=readTrial();return [a.time,a.resources,a.programs,a.mode,a.phase,a.hp,a.end,a.score,a.ultimates,a.combos,a.facets]}
   return stats
  })
  save()
  const vram=()=>{try{report.vram.push(+execFileSync('nvidia-smi',['--query-gpu=memory.used','--format=csv,noheader,nounits'],{encoding:'utf8'}).trim())}catch{}}
  vram();const monitor=setInterval(vram,20000)
  try{
   for(let i=1;i<=(channel==='msedge'&&process.env.EDGE_ROUNDS?+process.env.EDGE_ROUNDS:process.env.ROUNDS?+process.env.ROUNDS:channel==='chrome'?2:1);i++){
    const r=await p.evaluate(game)
    console.log(channel,r.result,r.wall);report.games.push(r)
    await read('run'+i)
    if(i===1&&channel==='chrome'){
     await p.fill('#alias','TEST7');await p.click('#save')
     await p.click('#retry')
    }
   }
  }finally{clearInterval(monitor)}
  report.saved=await p.evaluate(()=>localStorage.getItem('infernal-7-0'))
 }
 save()
 }finally{await b.close()}
}
;(async()=>{for(const channel of process.argv.slice(4).length?process.argv.slice(4):['chrome','msedge'])await run(channel)})()

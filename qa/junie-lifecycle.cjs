// Offline player-path regression. Final-blow staging is test-only; screenshots are optional stills.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const {createHash}=require('node:crypto'),{pathToFileURL}=require('node:url')
const {chromium}=require('playwright-core')
const file=path.resolve(process.env.AETHER_HTML||'AETHERBOUND.html'),digest=()=>createHash('sha256').update(fs.readFileSync(file)).digest('hex')
const name=process.argv[2]
if(name&&!/^[a-z0-9][a-z0-9-]*$/i.test(name))throw Error('Use a new evidence directory name, not a path')
const dir=name?path.join('qa',name):null
if(dir)fs.mkdirSync(dir)

;(async()=>{
 const hash=digest(),failures=[],errors=[],requests=[]
 const browser=await chromium.launch({channel:process.env.AETHER_BROWSER||'chrome',headless:false,args:['--window-size=1280,720']})
 try{
  const context=await browser.newContext({offline:true,viewport:{width:1280,height:720}})
  const page=await context.newPage()
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  page.on('request',r=>{if(!/^(file|blob|data):/.test(r.url()))requests.push(r.url())})
  await page.addInitScript(()=>{
   window.Function=new Proxy(Function,{construct(fn,args){
    if(args[1]==='GLB'){
     const marker='async function boot(){'
     if(!args[2].includes(marker))throw Error('Lifecycle instrumentation did not find the boot marker')
     args[2]=args[2].replace(marker,`
      window.__junieEffects=()=>({
       mode,rift:voidGroup.visible,answers:!!answers?.visible,facets:inferno.count(),
       plasma:plasma.mesh.visible,nuclear:nuclear.root.children.filter(m=>m.visible).length,
       casts:[beamGroup,frostAura,mirrorShield,channelRings].filter(m=>m.visible).length,
       clash:powerClash.visible,tide:tide.visible,sparks:sparks.count,
       starfire:starfire.root.children.reduce((n,m)=>n+(m.visible?m.count||0:0),0),
       arsenal:arsenal.root.children.reduce((n,m)=>n+(m.visible?m.count||0:0),0),
       particles:particles.length,popups:popNodes.filter(n=>!n.el.hidden).length
      });
      window.__junieStageFinalBlow=()=>{
       if(mode!=='play')throw Error('Final blow must be staged during play');
       launching=false;camInit=false;freeze=0;
       Object.assign(g,{time:92,phase:2,age:8,boss:1,finish:.62,y:12,x:0,z:31,bx:0,bz:0,bossY:12,hp:74,score:118400,combos:38,parries:3,ultimates:2,damage:19600,fired:180,hits:168,held:false});
       rememberPose(g);
      };
      ${marker}`)
    }
    return Reflect.construct(fn,args)
   }})
  })
  const picture=async label=>{if(dir)await page.screenshot({path:path.join(dir,label+'.png')})}
  const check=(condition,message)=>{if(!condition)failures.push(message)}
  await page.goto(pathToFileURL(file).href,{waitUntil:'domcontentloaded'})
  await page.locator('#veil').waitFor({state:'visible',timeout:45000})
  await page.waitForFunction(()=>!!window.readTrial&&!!window.__junieEffects,null,{timeout:45000})
  await picture('menu')
  const cycles=[]
  for(let i=1;i<=3;i++){
   await page.locator('#start').click()
   await page.waitForFunction(()=>window.readTrial().mode==='play',null,{timeout:60000})
   await page.keyboard.press('q');await page.keyboard.press('e')
   await page.keyboard.down('j');await page.waitForTimeout(100);await page.keyboard.up('j')
   await page.keyboard.press('g')
   await page.waitForFunction(()=>window.readTrial().voidRift&&window.__junieEffects().rift,null,{timeout:8000})
   const active=await page.evaluate(()=>window.__junieEffects())
   assert.equal(active.mode,'play');assert.equal(active.rift,true,'Rift scenario did not activate')
   await picture('active-rift-'+i)
   await page.keyboard.press('Escape')
   await page.locator('#home').click()
   await page.waitForFunction(()=>window.readTrial().mode==='title',null,{timeout:5000})
   await page.waitForTimeout(300)
   const title=await page.evaluate(()=>window.__junieEffects())
   await picture('title-after-rift-'+i)
   check(!title.rift,`Cycle ${i}: Void Rift remains visible after returning to title`)
   check(title.facets===0,`Cycle ${i}: Vesper effect instances remain after returning to title`)
   check(!title.plasma&&title.starfire===0&&title.arsenal===0&&title.particles===0&&title.nuclear===0&&title.casts===0&&!title.clash&&!title.tide&&title.sparks===0&&title.popups===0,`Cycle ${i}: combat effects remain after returning to title`)
   cycles.push({active,title})
  }

  await page.locator('#start').click()
  await page.waitForFunction(()=>window.readTrial().mode==='play',null,{timeout:10000})
  await page.evaluate(()=>window.__junieStageFinalBlow())
  await page.mouse.click(640,360,{button:'left'})
  await page.waitForFunction(()=>window.readTrial().atomic.active,null,{timeout:8000})
  await page.waitForFunction(()=>window.readTrial().atomic.time>=1.5,null,{timeout:12000})
  await picture('staged-atomic-finale')
  await page.waitForFunction(()=>window.readTrial().mode==='result'&&window.__junieEffects().answers,null,{timeout:20000})
  const victory=await page.evaluate(()=>({game:window.readTrial(),effects:window.__junieEffects()}))
  assert.equal(victory.game.end,'Victory');assert.equal(victory.effects.answers,true,'Victory vista was not reached')
  await picture('staged-victory')
  await page.locator('#retry').click()
  await page.waitForFunction(()=>window.readTrial().mode==='play',null,{timeout:8000})
  await page.waitForTimeout(300)
  const retry=await page.evaluate(()=>({game:window.readTrial(),effects:window.__junieEffects()}))
  await picture('retry-after-victory')
  check(!retry.effects.answers,'Victory vista motes remain visible after retry')
  check(retry.game.hp===100&&retry.game.score===0&&retry.game.phase===0&&!retry.game.atomic.active,'Retry did not reset the duel state')
  check(digest()===hash,'Canonical HTML changed during the test')
  check(errors.length===0,'Browser errors: '+errors.join('; '))
  check(requests.length===0,'External requests: '+requests.join('; '))
  const report={hash,browser:browser.version(),offline:true,stagedFinalBlow:true,cycles,victory:{end:victory.game.end,effects:victory.effects},retry:{hp:retry.game.hp,score:retry.game.score,phase:retry.game.phase,effects:retry.effects},errors,requests,failures}
  if(dir)fs.writeFileSync(path.join(dir,'receipt.json'),JSON.stringify(report,null,2),{flag:'wx'})
  console.log(JSON.stringify(report,null,2))
  if(failures.length)process.exitCode=1
  await context.close()
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1})
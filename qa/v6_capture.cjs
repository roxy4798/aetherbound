// Offline file:// Chrome verification & visual capture suite for AETHERBOUND V6.
const {chromium}=require('playwright-core'),fs=require('fs'),url=require('url')

;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 const errors=[],requests=[]
 try{
  const p=await b.newPage({offline:true,viewport:{width:1280,height:800}})
  p.on('pageerror',e=>errors.push('PAGEERROR: '+e.message))
  p.on('console',m=>{if(m.type()==='error')errors.push('CONSOLE: '+m.text())})
  p.on('request',r=>{if(!r.url().startsWith('file:')&&!r.url().startsWith('blob:')&&!r.url().startsWith('data:'))requests.push(r.url())})

  // Inject deterministic ability-showcase capture helper into a temp QA copy (never alters shipping AETHERBOUND.html!)
  const showcaseHook=`
  window.__qa = {
   stageCombat(){
    if(mode!=='play')start()
    g.y=12;g.x=0;g.z=24;g.bx=0;g.bz=0;g.bossY=12;g.tracking=true;g.hp=100;g.mana=100;g.ascensionGauge=100
    g.stylePts=95;g.hitCombo=16;g.comboTimer=4;g.score=24860
    camInit=false
   },
   trigger(kind){
    if(kind==='frost'){g.cdFrost=0;keys.tapFrost=true}
    if(kind==='storm'){g.frosted=4.5;g.cdStorm=0;keys.tapStorm=true}
    if(kind==='blade'){g.dashPrime=1.2;g.cdBlade=0;keys.tapBlade=true}
    if(kind==='shield'){g.cdShield=0;keys.tapShield=true;g.counterReady=2.5}
    if(kind==='void'){g.cdVoid=0;keys.tapVoid=true}
    if(kind==='ult'){g.ascensionGauge=100;g.ascension=0;keys.tapUlt=true}
    if(kind==='beam'){g.ascension=4.0;g.beamTime=1.1;g.beamTick=0;effect('beamStart',pilot(g))}
    if(kind==='phase2'){g.boss=HP*.50;g.phase=1;g.seals=2;g.age=4.0;g.mirror=4.0}
    if(kind==='eclipse'){g.boss=HP*.22;g.phase=2;g.age=4.0;g.channel=1.8}
    if(kind==='victory'){g.boss=0;g.end='Victory';g.score=36420;g.combos=11;g.parries=5;g.perfect=4;g.staggers=2;g.interrupts=1;g.ultimates=2;g.bonus=4820;g.time=98.4;finish();setTimeout(()=>result(),120)}
   },
   studioCam(target,angle,height,dist,y){
    document.querySelectorAll('body>div').forEach(e=>e.hidden=true)
    if(!window.__studioScene){
     const set=window.__studioScene=new T.Scene()
     set.background=new T.Color(0x162238)
     put(set,new T.HemisphereLight(0xd8ecff,0x644a58,1.35))
     const k=put(set,new T.DirectionalLight(0xffe4b4,2.8),-4,8,-6);k.target.position.set(0,1,0);set.add(k.target)
     put(set,new T.DirectionalLight(0x70e4ff,2.2),5,5,4)
    }
    const set=window.__studioScene
    set.add(hero,owl)
    hero.visible=target==='linn';owl.visible=target==='vesper'
    hero.position.set(0,0,0);hero.rotation.set(0,0,0)
    owl.position.set(0,0,0);owl.rotation.set(0,0,0);owl.scale.setScalar(1)
    resetPose();g=fresh();g.phase=0;g.age=4
    for(let i=0;i<30;i++)pose(i/60,g,false,false,0,1/60)
    dial.visible=true;magic.visible=false;wards.forEach(m=>m.visible=false)
    camera.fov=40;camera.updateProjectionMatrix()
    camera.position.set(dist*Math.sin(angle),y,-dist*Math.cos(angle));camera.lookAt(0,height,0)
    post.setGrade(0,0,true)
    post.render(set,camera,1/60)
    return renderer.domElement.toDataURL('image/jpeg',.94).split(',')[1]
   }
  }
  `
  const qaFile='qa/temp-v6-qa.html'
  fs.writeFileSync(qaFile,fs.readFileSync('AETHERBOUND.html','utf8').replace("new Function('T',game)(T)","new Function('T',game+"+JSON.stringify(showcaseHook)+")(T)"))
  await p.goto(url.pathToFileURL(process.cwd()+'/'+qaFile).href)
  await p.waitForFunction(()=>window.readTrial?.().calls>0)
  await p.waitForTimeout(900)

  // 1. Title screen (real user boot!)
  await p.screenshot({path:'qa/v6-title.jpg',quality:92})

  // 2. Arsenal / Controls modal
  await p.click('#help');await p.waitForTimeout(350)
  await p.screenshot({path:'qa/v6-arsenal.jpg',quality:92})
  await p.click('#resume');await p.waitForTimeout(250)

  // 3. Start combat via real Take Flight click!
  await p.click('#start');await p.waitForTimeout(1100)
  await p.screenshot({path:'qa/v6-hud.jpg',quality:92})

  // 4. Ability & Combo Showcase captures
  await p.evaluate(()=>__qa.stageCombat());await p.waitForTimeout(350)

  await p.evaluate(()=>__qa.trigger('frost'));await p.waitForTimeout(120)
  await p.screenshot({path:'qa/v6-frost.jpg',quality:92})

  await p.evaluate(()=>__qa.trigger('storm'));await p.waitForTimeout(90)
  await p.screenshot({path:'qa/v6-shatterstorm.jpg',quality:92})

  await p.evaluate(()=>__qa.trigger('blade'));await p.waitForTimeout(160)
  await p.screenshot({path:'qa/v6-blade.jpg',quality:92})

  await p.evaluate(()=>__qa.trigger('shield'));await p.waitForTimeout(120)
  await p.screenshot({path:'qa/v6-shield.jpg',quality:92})

  await p.evaluate(()=>__qa.trigger('void'));await p.waitForTimeout(350)
  await p.screenshot({path:'qa/v6-void.jpg',quality:92})

  await p.evaluate(()=>__qa.trigger('ult'));await p.waitForTimeout(320)
  await p.evaluate(()=>__qa.trigger('beam'));await p.waitForTimeout(180)
  await p.screenshot({path:'qa/v6-ultimate.jpg',quality:92})

  // 5. Phase II & Phase III Total Eclipse
  await p.evaluate(()=>__qa.trigger('phase2'));await p.waitForTimeout(450)
  await p.screenshot({path:'qa/v6-phase2.jpg',quality:92})

  await p.evaluate(()=>__qa.trigger('eclipse'));await p.waitForTimeout(450)
  await p.screenshot({path:'qa/v6-eclipse.jpg',quality:92})

  // 6. Victory Screen
  await p.evaluate(()=>__qa.trigger('victory'));await p.waitForTimeout(600)
  await p.screenshot({path:'qa/v6-victory.jpg',quality:92})

  // 7. Character & Boss Studio Close-ups (768x848 portrait format matching V5 studio.cjs!)
  await p.setViewportSize({width:768,height:848});await p.waitForTimeout(200)
  for(const [name,args] of [
   ['v6-linn-front',['linn',0,1.02,3.05,1.05]],
   ['v6-linn-portrait',['linn',.28,1.76,.74,1.77]],
   ['v6-vesper',['vesper',2.05,.6,31,1.2]]
  ]){
   const b64=await p.evaluate(a=>__qa.studioCam(...a),args)
   fs.writeFileSync('qa/'+name+'.jpg',Buffer.from(b64,'base64'))
  }

  console.log('ERRORS:',errors.length,errors)
  console.log('EXTERNAL_REQUESTS:',requests.length,requests)
  if(errors.length||requests.length)process.exitCode=1
 }finally{
  await b.close()
 }
})()

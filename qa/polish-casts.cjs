// Reproducible visual fixtures. Drive the shipped tick and event pipeline with isolated inputs.
// The full film and headed timing runs use the untouched page, never these staged saves.
const assert=require('node:assert/strict'),hash=()=>require('crypto').createHash('sha256').update(fs.readFileSync('AETHERBOUND.html')).digest('hex')
const {chromium}=require('playwright-core'),url=require('url'),fs=require('fs')
;(async()=>{
 const dir='qa/polish/'+(process.argv[2]||'final')+'/casts/',sha=hash(),errors=[]
 fs.mkdirSync(dir,{recursive:true})
 const b=await chromium.launch({channel:'chrome'})
 try{
 const p=await b.newPage({viewport:{width:1440,height:900},offline:true})
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',e=>{if(e.type()==='error')errors.push(e.text())})
 p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
 await p.addInitScript(()=>{
  sessionStorage.setItem('aetherbound-v7-opening','seen')
  window.Function=new Proxy(Function,{construct(fn,args){
   if(args[1]==='GLB')args[2]=args[2].replace('function loop(now){','function loop(now){if(window.lab)return;')+`
    window.setup=(extra={})=>{
     start();launching=false;clock=12;camInit=false;freeze=0
     document.getElementById('curtain').getAnimations().forEach(a=>a.cancel());Object.assign(g,{time:12,age:0,y:9.6,z:33,bossY:9.5,next:3,held:false},extra)
     airBlend=1;rememberPose(g);render(0)
    }
    window.advance=(count,input={})=>{
     keys=input
     for(let i=0;i<count;i++){
      clock+=step;rememberPose(g);tick(g,keys,effect);if(g.end&&mode==='play')finish()
      if(i%4===3||i===count-1){render((i%4+1)*step);freeze=max(0,freeze-4*step)}
     }
    }
    window.opposite=(focusLinn,zoom=1)=>{
     const head=V(g.bx,g.bossY,g.bz),target=V(g.x,g.y+1.3,g.z)
     const tangent=target.clone().sub(head).normalize()
     const side=V(tangent.z,0,-tangent.x).normalize()
     if(focusLinn){
      const closeCombat=target.distanceTo(head)<16
      camera.position.copy(target).addScaledVector(tangent,closeCombat?-5:-10.8).addScaledVector(side,closeCombat?14:4.8)
      camera.position.y+=1.1
      camera.position.sub(target).multiplyScalar(zoom).add(target)
      camera.lookAt(target)
     }else{
      camera.position.copy(head).addScaledVector(tangent,19).addScaledVector(side,16)
      camera.position.y+=4
      camera.lookAt(head)
     }
     camera.fov=48;camera.updateProjectionMatrix()
     post.render(scene,camera,0)
     return renderer.domElement.toDataURL('image/jpeg',.9).split(',')[1]
    }
    window.lab=true
   `
   // Keep the inspection hook inside the asynchronous game's lexical scope.
    if(args[1]==='GLB'&&args[2].includes('})()/*hydrated*/')){
     const [runtime,hook]=args[2].split('})()/*hydrated*/')
     args[2]=runtime+hook+'\n})()'
    }
    return Reflect.construct(fn,args)
  }})
 })
 await p.goto(url.pathToFileURL(process.cwd()+'/AETHERBOUND.html').href)
 await p.waitForFunction(()=>!!window.readTrial);await p.waitForTimeout(480)
 const names={},fixtures=[]
 async function snap(name,extra,seq){
  fixtures.push({name,extra,seq})
  const data=await p.evaluate(([x,seq])=>{setup(x);for(const step of seq)advance(...step);document.getElementById('curtain').getAnimations().forEach(a=>a.cancel());const g=readTrial();return [g.beat,g.comboLog.map(x=>x.label),g.shots.map(b=>b.kind),g.warn,g.damage,g.facets,g.danger?.kind,g.previous,g.judged,g.end,g.quickLinks,g.clashesWon,g.evade,g.shield,g.channel,g.phase]},[extra,seq])
  names[name]=data
  await p.screenshot({path:dir+name+'.jpg',type:'jpeg',quality:92})
  fs.writeFileSync(dir+name+'-reverse.jpg',Buffer.from(await p.evaluate(x=>opposite(x),Object.keys(names).length<=21||['beam-break','seal','final-blow','collision'].includes(name)),'base64'))
  if(['shield','ascension'].includes(name))for(const [label,zoom] of [['close',.62],['wide',1.66]]){
   fs.writeFileSync(dir+name+'-'+label+'.jpg',Buffer.from(await p.evaluate(z=>opposite(true,z),zoom),'base64'))
  }
 }
 const plain={},fire={fire:true}
 for(let i=1;i<=4;i++)await snap(['','rend','crossfire','rupture','heavenbreaker'][i],{beat:i-1,beatWindow:.8},[[[0,9,10,15,18][i],fire]])
 await snap('fracture',{beat:3,beatWindow:.8},[[1,fire],[70]])
 await snap('nova',{mana:100,held:true},[[20]])
 await snap('dash',plain,[[14,{dash:true,right:true}]])
 await snap('lance',plain,[[14,{frost:true}]])
 await snap('thunder',plain,[[24,{storm:true}]])
 await snap('blade',{z:25},[[36,{blade:true}]])
 await snap('shield',plain,[[26,{shield:true}]])
 await snap('void',plain,[[66,{void:true}]])
 await snap('ascension',{ascensionGauge:100},[[68,{ult:true,fire:true}]])
 await snap('judgement',{ascension:2,z:22},[[54,{ult:true}]])
 await snap('shatterstorm',plain,[[36,{frost:true}],[24,{storm:true}]])
 await snap('collapse',{mana:100,held:true},[[1,{void:true,fire:true}],[68]])
 await snap('phantom',{z:27},[[5,{dash:true}],[35,{blade:true}]])
 const wave={x:0,z:0,type:'ring',r:32.3,rate:30,gap:.7}
 await snap('counter',{z:27,wave:{...wave,r:26.3}},[[6,{shield:true}],[36,{blade:true}]])
 await snap('perfect',{wave},[[18,{dash:true}]])
 await snap('supernova',{time:12.94,wind:2,mana:100,held:true,vx:17},[[68,{right:true}]])
 await snap('convergence',{ascensionGauge:100},[[2,{ult:true}],[38,{frost:true}],[39,{storm:true}]])
 for(let i=0;i<3;i++)await snap('phase'+(i+1),{phase:i,boss:[23000,12500,5200][i],seals:i===1?2:0,age:6,y:i?18:9,bossY:i?19:10},[[18]])
 for(const [k,n,phase] of [['claw',1,0],['breath',2,0],['stormfall',1,1],['gravity',0,2],['apocalypse',2,2]])
  await snap(k,{next:1,pattern:n,phase,boss:[23000,12500,5200][phase],age:6},[[k==='breath'?130:73]])
 for(const [name,n,phase,y,ticks] of [['fan',0,0,10,90],['ring',3,0,10,153],['low',4,0,5,151],['high',4,0,19,151],['mirror',3,1,17,160],['cataclysm',2,2,19,232],['dive',3,2,19,160],['claw-hit',1,0,10,184],['eruption',6,2,19,132]]){
  await snap(name,{next:1,age:6,pattern:n,phase,y,boss:[23000,12000,5000][phase],...(name==='mirror'?{lastSkill:'star',repeatCount:6}:{})},[[ticks]])
  assert.equal(names[name][name==='fan'?3:7],name==='claw-hit'?'claw':name==='eruption'?'apocalypse':name)
 }
 await snap('beam-break',{y:8.57,age:0,bossY:9.55,ascension:2,z:22},[[89,{ult:true}]])
 await snap('seal',{finish:.25,boss:1,phase:2,bossY:13},[[60]])
 await snap('final-blow',{finish:.66,boss:1,phase:2,bossY:13},[[1,{fire:true}],[47]])
 await snap('evade',{phase:1,boss:12000,age:7,mana:100,held:true},[[58]])
 await snap('collision',{clash:{life:1.75,p:[0,10,17],pressure:.42}},[[14]])
 assert(names.blade[4]>0)
 for(const [key,label] of Object.entries({counter:'DIVINE COUNTER',phantom:'PHANTOM EXECUTION',supernova:'SOLAR SUPERNOVA',shatterstorm:'SHATTERSTORM',collapse:'COSMIC COLLAPSE',convergence:'CELESTIAL CONVERGENCE',perfect:'PERFECT DODGE','beam-break':'MERIDIAN BREAK'}))
  assert(names[key][1].some(combo=>combo.startsWith(label)),key)
 assert(names['beam-break'][8])
 assert(names['final-blow'][9]==='Victory')
 assert(names.evade[12]>0)
 assert.deepEqual(errors,[])
 assert.equal(hash(),sha)
 fs.writeFileSync(dir+'fixtures.json',JSON.stringify(fixtures,null,2))
 fs.writeFileSync(dir+'receipt.json',JSON.stringify({sha,method:'Isolated cases, stepped 120 Hz simulation and game renderer, alternate three-quarter camera without HUD',errors,names},null,2))
 console.log('Captured',Object.keys(names).length,'states from two sides',sha)
 }finally{await b.close()}
})()

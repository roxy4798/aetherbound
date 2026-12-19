// Reproducible visual fixtures. Drive the shipped tick and event pipeline with isolated inputs.
// The full film and headed timing runs use the untouched page, never these staged saves.
const {chromium}=require('playwright-core'),url=require('url'),fs=require('fs')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const p=await b.newPage({viewport:{width:1440,height:900},offline:true})
 p.on('pageerror',e=>console.error(e.message))
 await p.addInitScript(()=>{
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
      clock+=step;rememberPose(g);tick(g,keys,effect)
      if(i%4===3||i===count-1){render((i%4+1)*step);freeze=max(0,freeze-4*step)}
     }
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
 await p.goto(url.pathToFileURL(process.cwd()+(process.env.AETHER_PREVIEW?'/qa/temp-preview.html':'/AETHERBOUND.html')).href)
 await p.waitForFunction(()=>!!window.readTrial);await p.waitForTimeout(480)
 const names={}
 async function snap(name,extra,seq){
  const data=await p.evaluate(([x,seq])=>{setup(x);for(const step of seq)advance(...step);document.getElementById('curtain').getAnimations().forEach(a=>a.cancel());const g=readTrial();return [g.beat,g.comboLog.map(x=>x.label),g.shots.map(b=>b.kind),g.warn,g.damage,g.facets]},[extra,seq])
  names[name]=data
  await p.screenshot({path:'qa/v7-'+name+'.jpg',type:'jpeg',quality:92})
 }
 const plain={},fire={fire:true}
 for(let i=1;i<=4;i++)await snap(['','rend','crossfire','rupture','heavenbreaker'][i],{beat:i-1,beatWindow:.8},[[[0,9,10,15,18][i],fire]])
 await snap('fracture',{beat:3,beatWindow:.8},[[1,fire],[70]])
 await snap('nova',{mana:100,held:true},[[20]])
 await snap('dash',plain,[[14,{dash:true,right:true}]])
 await snap('lance',plain,[[14,{frost:true}]])
 await snap('thunder',plain,[[24,{storm:true}]])
 await snap('blade',plain,[[28,{blade:true}]])
 await snap('shield',plain,[[26,{shield:true}]])
 await snap('void',plain,[[66,{void:true}]])
 await snap('ascension',{ascensionGauge:100},[[68,{ult:true,fire:true}]])
 await snap('judgement',{ascension:2,z:22},[[54,{ult:true}]])
 await snap('shatterstorm',plain,[[36,{frost:true}],[24,{storm:true}]])
 await snap('collapse',{mana:100,held:true},[[1,{void:true,fire:true}],[68]])
 await snap('phantom',plain,[[5,{dash:true}],[35,{blade:true}]])
 const wave={x:0,z:0,type:'ring',r:32.3,rate:30,gap:.7}
 await snap('counter',{wave},[[6,{shield:true}],[41,{blade:true}]])
 await snap('perfect',{wave},[[18,{dash:true}]])
 await snap('supernova',{time:12.94,wind:2,mana:100,held:true,vx:17},[[68,{right:true}]])
 await snap('convergence',{ascensionGauge:100},[[2,{ult:true}],[38,{frost:true}],[39,{storm:true}]])
 for(let i=0;i<3;i++)await snap('phase'+(i+1),{phase:i,boss:[23000,12500,5200][i],seals:i===1?2:0,age:6,y:i?18:9,bossY:i?19:10},[[18]])
 for(const [k,n,phase] of [['claw',1,0],['breath',2,0],['stormfall',1,1],['gravity',0,2],['apocalypse',2,2]])
  await snap(k,{next:1,pattern:n,phase,boss:[23000,12500,5200][phase],age:6},[[k==='breath'?130:73]])
 fs.writeFileSync('qa/plates.json',JSON.stringify(names,null,2))
 }finally{await b.close()}
})()

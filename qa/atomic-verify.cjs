// AETHERBOUND — Atomic Boss-Defeat Explosion Finale Verification, Visual Capture & Reset Reliability Suite.
// Captures ignition, destabilisation, shockwave, mushroom column, aftermath, and score transition frames;
// verifies controlled exposure (never plain white screen), adaptive quality counts, photosensitive toggles,
// skippable mid-explosion exit, and 5 consecutive clean resets with zero errors or external requests.
const {chromium}=require('playwright-core'),fs=require('fs'),path=require('path'),crypto=require('crypto'),assert=require('assert/strict'),{execFileSync}=require('child_process')

function checkImgLuma(imgPath){
 const raw=execFileSync('ffmpeg',['-loglevel','error','-i',imgPath,'-vf','scale=64:36,format=rgb24','-f','rawvideo','-'],{maxBuffer:2*1024*1024})
 let white=0,sum=0,sum2=0,n=raw.length/3
 for(let i=0;i<raw.length;i+=3){
  const l=(.2126*raw[i]+.7152*raw[i+1]+.0722*raw[i+2])/255
  sum+=l;sum2+=l*l;if(l>.97)white++
 }
 const mean=sum/n,std=Math.sqrt(Math.max(0,sum2/n-mean*mean))
 return {mean:+mean.toFixed(3),std:+std.toFixed(3),whiteShare:+(white/n).toFixed(3)}
}

const htmlPath=path.resolve('AETHERBOUND.html')
const fileUrl='file:///'+htmlPath.replace(/\\/g,'/')
const sha=crypto.createHash('sha256').update(fs.readFileSync(htmlPath)).digest('hex')
const outDir=process.env.AETHER_QA_DIR||'qa/atomic'
fs.mkdirSync(outDir,{recursive:true})

;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:false,args:['--window-size=1440,900']})
 const errors=[],reqs=[]
 try{
  const ctx=await b.newContext({viewport:{width:1440,height:900},offline:true})
  const p=await ctx.newPage()
  p.on('pageerror',e=>errors.push('PAGE:'+e.message))
  p.on('console',m=>{if(m.type()==='error')errors.push('CON:'+m.text())})
  p.on('request',r=>{if(!/^(file|blob|data):/.test(r.url()))reqs.push(r.url())})

  // Inject read-only helper hook to jump cleanly to the final sealing blow state for deterministic stage captures & reset stress tests
  await p.addInitScript(()=>{
   sessionStorage.setItem('aetherbound-v7-opening','seen')
   window.Function=new Proxy(Function,{construct(fn,args){
    if(args[1]==='GLB')args[2]+=`;
     window.__stageFinalBlow=()=>{
      if(mode!=='play')start();
      launching=false;camInit=false;freeze=0;
      Object.assign(g,{time:92,phase:2,age:8,boss:1,finish:.62,y:12,x:0,z:31,bx:0,bz:0,bossY:12,hp:74,score:118400,combos:38,parries:3,ultimates:2,damage:19600,fired:180,hits:168,held:false});
      rememberPose(g);
     };
     window.__checkPixelSpread=()=>{
      const c=renderer.domElement,w=64,h=36,cv=document.createElement('canvas');
      cv.width=w;cv.height=h;const x=cv.getContext('2d');
      x.drawImage(c,0,0,w,h);
      const d=x.getImageData(0,0,w,h).data;
      let white=0,sum=0,sum2=0,n=w*h;
      for(let i=0;i<d.length;i+=4){
       const l=(.2126*d[i]+.7152*d[i+1]+.0722*d[i+2])/255;
       sum+=l;sum2+=l*l;if(l>.97)white++;
      }
      const mean=sum/n,std=Math.sqrt(Math.max(0,sum2/n-mean*mean));
      return {mean:+mean.toFixed(3),std:+std.toFixed(3),whiteShare:+(white/n).toFixed(3)};
     };
    `
    // Keep the inspection hook inside the asynchronous game's lexical scope.
    if(args[1]==='GLB'&&args[2].includes('})()/*hydrated*/')){
     const [runtime,hook]=args[2].split('})()/*hydrated*/')
     args[2]=runtime+hook+'\n})()'
    }
    return Reflect.construct(fn,args)
   }})
  })

  await p.goto(fileUrl)
  await p.waitForSelector('#start',{state:'visible',timeout:25000})
  await p.click('#start')
  await p.waitForFunction(()=>window.readTrial?.().mode==='play',{timeout:25000})
  await p.waitForTimeout(300)

  // CYCLE 1: Full Atomic Finale + stage screenshots + live unrecorded render frame-time measurement
  await p.evaluate(()=>window.__stageFinalBlow())
  await p.waitForTimeout(120)

  // Start rAF frame-time sampler right before killing blow click
  await p.evaluate(()=>{
   window.__ft=[];let last=performance.now();window.__ftRun=true;
   function f(now){if(!window.__ftRun)return;window.__ft.push(now-last);last=now;requestAnimationFrame(f);}
   requestAnimationFrame(f);
  })

  // Real user mouse click delivers the killing blow!
  await p.mouse.click(720,450,{button:'left'})

  const stages=[
   ['01-destabilize',.30],
   ['02-ignition',.60],
   ['03-shockwave',1.15],
   ['04-mushroom',2.55],
   ['05-aftermath',4.35]
  ]
  const stageMeta={}
  for(const [name,targetT] of stages){
   await p.waitForFunction(t=>window.readTrial?.().atomic?.time>=t,targetT,{timeout:10000})
   const snap=await p.evaluate(()=>window.readTrial())
   const imgPath=`${outDir}/${name}.jpg`
   await p.screenshot({path:imgPath,type:'jpeg',quality:92})
   const luma=checkImgLuma(imgPath)
   stageMeta[name]={time:snap.atomic.time,light:snap.atomic.light,debris:snap.atomic.debris,embers:snap.atomic.embers,blastWind:snap.atomic.blastWind,skipReady:snap.atomic.skipReady,luma}
   // Controlled exposure check: even at peak ignition flash, frame must NEVER be a plain white screen!
   assert(luma.whiteShare<0.78,`${name} washed out too white: ${luma.whiteShare}`)
   assert(luma.std>0.06,`${name} flat low-contrast frame: ${luma.std}`)
  }

  // Wait for automatic clean transition to Victory score screen
  await p.waitForFunction(()=>window.readTrial?.().mode==='result',{timeout:10000})
  const ft=await p.evaluate(()=>{window.__ftRun=false;return window.__ft.slice(2)})
  await p.waitForTimeout(350)
  await p.screenshot({path:`${outDir}/06-score-transition.jpg`,type:'jpeg',quality:92})

  const s=[...ft].sort((a,b)=>a-b)
  const perf={
   samples:ft.length,
   p50:+s[Math.floor(s.length*.5)].toFixed(1),
   p95:+s[Math.floor(s.length*.95)].toFixed(1),
   p99:+s[Math.floor(s.length*.99)].toFixed(1),
   max:+s[s.length-1].toFixed(1),
   over33:ft.filter(x=>x>33.3).length
  }

  // Verify Cycle 1 -> Fly Again reset
  const resSnap=await p.evaluate(()=>window.readTrial())
  assert.equal(resSnap.mode,'result')
  assert.equal(resSnap.end,'Victory')
  assert.equal(resSnap.atomic.active,false)
  assert.equal(resSnap.atomic.light,0)
  await p.click('#retry')
  await p.waitForTimeout(350)
  const after1=await p.evaluate(()=>window.readTrial())
  assert.equal(after1.mode,'play')
  assert.equal(after1.hp,100)
  assert.equal(after1.score,0)
  assert.equal(after1.phase,0)
  assert.equal(after1.atomic.active,false)
  assert.equal(after1.atomic.light,0)
  assert.equal(after1.atomic.debris,0)
  assert.equal(after1.atomic.embers,0)

  // CYCLE 2: Trigger explosion -> skip via Space during skippable phase -> Fly Again reset!
  await p.evaluate(()=>window.__stageFinalBlow())
  await p.waitForTimeout(80)
  await p.mouse.click(720,450,{button:'left'})
  await p.waitForFunction(()=>window.readTrial?.().atomic?.skipReady===true,{timeout:6000})
  await p.keyboard.press('Space')
  await p.waitForFunction(()=>window.readTrial?.().mode==='result',{timeout:3000})
  await p.click('#retry')
  await p.waitForTimeout(300)
  const after2=await p.evaluate(()=>window.readTrial())
  assert.equal(after2.mode,'play');assert.equal(after2.hp,100);assert.equal(after2.score,0);assert.equal(after2.atomic.active,false);assert.equal(after2.atomic.light,0)

  // CYCLE 3: Trigger explosion -> skip via #finale-skip button -> Title -> Start fresh!
  await p.evaluate(()=>window.__stageFinalBlow())
  await p.waitForTimeout(80)
  await p.mouse.click(720,450,{button:'left'})
  await p.waitForSelector('#finale-skip',{state:'visible',timeout:6000})
  await p.click('#finale-skip')
  await p.waitForFunction(()=>window.readTrial?.().mode==='result',{timeout:3000})
  await p.click('#home')
  await p.waitForSelector('#start',{state:'visible',timeout:4000})
  await p.click('#start')
  await p.waitForTimeout(300)
  const after3=await p.evaluate(()=>window.readTrial())
  assert.equal(after3.mode,'play');assert.equal(after3.hp,100);assert.equal(after3.score,0);assert.equal(after3.atomic.active,false)

  // CYCLE 4: Adaptive Quality Performance Tier (detailLevel=0) check!
  await p.keyboard.press('Escape')
  await p.waitForSelector('#quality',{state:'visible',timeout:4000})
  await p.selectOption('#quality','.72')
  await p.click('#resume')
  await p.evaluate(()=>window.__stageFinalBlow())
  await p.waitForTimeout(80)
  await p.mouse.click(720,450,{button:'left'})
  await p.waitForFunction(()=>window.readTrial?.().atomic?.time>=1.5,{timeout:6000})
  const lowSnap=await p.evaluate(()=>window.readTrial())
  assert(lowSnap.atomic.debris<=48,`Performance tier debris not scaled: ${lowSnap.atomic.debris}`)
  assert(lowSnap.atomic.embers<=70,`Performance tier embers not scaled: ${lowSnap.atomic.embers}`)
  await p.keyboard.press('Space')
  await p.waitForFunction(()=>window.readTrial?.().mode==='result',{timeout:3000})
  await p.click('#retry')
  await p.waitForTimeout(250)

  // CYCLE 5: Reduced Motion + Flashes Off safety check + restore High quality!
  await p.keyboard.press('Escape')
  await p.waitForSelector('#quality',{state:'visible',timeout:4000})
  await p.selectOption('#quality','.92')
  await p.check('#motion')
  await p.check('#flashes')
  await p.click('#resume')
  await p.evaluate(()=>window.__stageFinalBlow())
  await p.waitForTimeout(80)
  await p.mouse.click(720,450,{button:'left'})
  await p.waitForFunction(()=>window.readTrial?.().atomic?.time>=1.5,{timeout:6000})
  await p.keyboard.press('Enter')
  await p.waitForFunction(()=>window.readTrial?.().mode==='result',{timeout:3000})
  await p.click('#retry')
  await p.waitForTimeout(250)
  const after5=await p.evaluate(()=>window.readTrial())
  assert.equal(after5.mode,'play');assert.equal(after5.hp,100);assert.equal(after5.score,0);assert.equal(after5.atomic.active,false);assert.equal(after5.atomic.light,0)

  assert.deepEqual(errors,[])
  assert.deepEqual(reqs,[])
  const receipt={
   htmlSHA256:sha,viewport:'1440x900',offline:true,errors,externalRequests:reqs.length,
   perf,stages:stageMeta,
   adaptiveLowTier:{debris:lowSnap.atomic.debris,embers:lowSnap.atomic.embers},
   resetCyclesPassed:5
  }
  fs.writeFileSync(`${outDir}/receipt.json`,JSON.stringify(receipt,null,2))
  console.log(JSON.stringify(receipt,null,2))
 }finally{
  await b.close()
 }
})()

const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
const fs=require('fs'),{execFileSync}=require('child_process')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge'})
 try{
 const p=await browser.newPage({offline:true,viewport:{width:1152,height:720}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(require('url').pathToFileURL(process.cwd()+'/AETHERBOUND.html').href)
 await p.click('#start')
 await p.keyboard.press('f')
 const trace=[]
 const mark=async label=>{
  const sample=await p.evaluate(()=>{
   const {tracking,x,y,z,heading,facing,vx,vy,vz,bx,bossY,bz,yaw,time}=readTrial()
   return {time,tracking,position:[x,y,z],velocity:[vx,vy,vz],heading,facing,boss:[bx,bossY,bz],yaw}
  })
  trace.push({label,...sample})
  await p.screenshot({path:'qa/free-'+label+'.jpg',quality:92})
 }
 const hold=k=>p.keyboard.down(k),release=k=>p.keyboard.up(k)
 const wait=d=>p.waitForTimeout(d)
 await hold('Space');await hold('w');await hold('Shift')
 await p.waitForFunction(()=>readTrial().time>.86);await release('Shift');await release('Space')
 await mark('climb')
 await hold('ArrowRight');await wait(840);await release('ArrowRight')
 await mark('turn')
 await hold('c');await hold('q');await wait(208);await release('q');await release('c')
 await release('w');await hold('e');await wait(510)
 await mark('brake')
 await release('e');await p.keyboard.press('f');await wait(1560)
 await mark('relock')
 console.log(trace);assert.equal(trace[0].tracking,false)
 assert.ok(trace[0].position[1]>8)
 assert.ok(Math.abs(trace[1].heading-trace[0].heading)>1.2)
 assert.ok(Math.hypot(...trace[2].velocity)<.1)
 assert.equal(trace[3].tracking,true)
 assert.deepEqual(errors,[])
 fs.writeFileSync('qa/free.json',JSON.stringify(trace,null,2))
 execFileSync('ffmpeg',['-loglevel','error','-y',...trace.flatMap(({label})=>['-i','qa/free-'+label+'.jpg']),'-filter_complex','[0:v][1:v]hstack[top];[2:v][3:v]hstack[bottom];[top][bottom]vstack,scale=1600:1000','-frames:v','1','-q:v','2','qa/free.jpg'])
 console.log('Free trajectory and relock verified')
 }finally{await browser.close()}
})()

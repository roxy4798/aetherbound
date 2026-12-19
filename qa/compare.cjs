// Run both unmodified standalone builds in disposable contexts. Match simulation
// time and movement intent, leaving each shipped camera and HUD intact.
const {chromium}=require('playwright-core')
const {execFileSync}=require('node:child_process')
const {pathToFileURL}=require('node:url')
const {resolve}=require('node:path')
const assert=require('node:assert/strict')
function contrast(gray){
 const mean=gray.reduce((a,b)=>a+b,0)/gray.length
 return Math.sqrt(gray.reduce((a,b)=>a+(b-mean)**2,0)/gray.length)
}
assert.equal(contrast(Buffer.alloc(1000,126)),0)
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
  const samples=[]
  for(const [name,path] of [['v4','v4/AETHERBOUND.html'],['v5','AETHERBOUND.html']]){
   const p=await browser.newPage({offline:true,viewport:{width:1280,height:800}})
   await p.goto(pathToFileURL(resolve(path)).href)
   await p.waitForFunction(()=>window.readTrial?.().calls>0)
   const shot=async label=>p.screenshot({path:'qa/'+name+'-'+label+'.jpg',quality:93})
   await p.waitForTimeout(1720);await shot('title');await p.keyboard.press('Enter')
   await p.waitForFunction(()=>readTrial().time>=.45)
   await shot('court')
   await p.keyboard.down('Space')
   await p.keyboard.down('j')
   await p.waitForFunction(h=>readTrial().y>=h,3.65)
   await p.keyboard.up('Space')
   await p.waitForFunction(()=>readTrial().time>=2.1)
   const {x,y,z,r,heading,angle,time}=await p.evaluate(()=>readTrial())
   samples.push({name,x,y,z,r,heading,angle,time})
   await shot('flight')
   await p.close()
   for(const state of ['court','flight']){
    const luma=execFileSync('ffmpeg',['-loglevel','error','-i','qa/'+name+'-'+state+'.jpg','-vf','crop=960:480:160:160,scale=192:96','-pix_fmt','gray','-f','rawvideo','pipe:1'])
    assert.equal(luma.length,192*96)
    samples.at(-1)[state+'Contrast']=contrast(luma)
    assert.ok(contrast(luma)>10)
   }
  }
  console.log(samples)
  assert.ok(Math.abs(samples[1].y-samples[0].y)<1)
  require('node:fs').writeFileSync('qa/comparison.json',JSON.stringify(samples,null,2))
  execFileSync('ffmpeg',['-loglevel','error','-y',...['title','flight'].flatMap(state=>['v4','v5'].flatMap(name=>['-i','qa/'+name+'-'+state+'.jpg'])),'-filter_complex','[0:v][1:v]hstack[top];[2:v][3:v]hstack[bottom];[top][bottom]vstack,scale=1920:1200','-frames:v','1','-q:v','2','qa/comparison.jpg'])
 }finally{await browser.close()}
})()

// The original packed-JSON camera remains available for the earlier releases.
if(process.argv.includes('--glb')){
 require('./portraits.cjs')
 return
}
const {chromium}=require('playwright-core'),fs=require('fs')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const p=await b.newPage({viewport:{width:768,height:848},offline:true})
 p.on('pageerror',console.error)
 // Development camera only. Inject into a separate copy of the shipping file.
 const cam=`
 document.querySelectorAll('body>div').forEach(e=>e.hidden=true)
 const set=new T.Scene();set.background=new T.Color(0x253549)
 set.add(hemi,key,key.target,hero,owl)
 key.position.set(-4,8,-5);key.target.position.set(0,1,0)
 put(set,new T.DirectionalLight(0x9dffff,2.6),3,5,1)
 window.study=(name,angle,height=1,d=3,y=height,air=false,boss=false)=>{
  hero.visible=!boss;owl.visible=boss;owl.position.set(0,0,0)
  resetPose();g=fresh();g.phase=Number(name==='umbra')*2;g.age=4;g.bank=air?.39:0
  if(name==='call')g.warn='fan',g.next=.74
  hero.rotation.set(air?-.39:0,0,g.bank,'YXZ')
  for(let i=0;i<42;i++)pose(i/60,g,air,air,air?.82:0,1/60)
  magic.visible=air;wards.forEach(m=>m.visible=false);camera.fov=41;camera.updateProjectionMatrix()
  camera.position.set(d*Math.sin(angle),y,-d*Math.cos(angle));camera.lookAt(0,height,0)
  renderer.render(set,camera)
  return renderer.domElement.toDataURL('image/jpeg',.95).split(',')[1]
 }
 `
 const path='qa/temp-studio.html'
 fs.writeFileSync(path,fs.readFileSync('AETHERBOUND.html','utf8').replace("new Function('T',game)(T)","new Function('T',game.slice(0,game.lastIndexOf('requestAnimationFrame(loop)'))+"+JSON.stringify(cam)+")(T)"))
 await p.goto(require('url').pathToFileURL(process.cwd()+'/'+path).href)
 await p.waitForFunction(()=>window.study)
 for(const a of [['front',0],['profile',1.57],['back',3.14],['portrait',.32,1.792,.73,1.798],['bank',2.8,1,4.8,1.6,true],['cast',-.86,1,4.9,1.65,true],['call',2.87,2,17,2,false,true],['umbra',3.14,2,24,2,false,true],['vesper',1.89,0,32,0,false,true]]){
  const data=await p.evaluate(a=>study(...a),a)
  fs.writeFileSync('qa/'+a[0]+'.jpg',Buffer.from(data,'base64'))
 }
 }finally{await b.close()}
})()

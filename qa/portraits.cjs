// Inspect Blender-exported models/linn.glb & models/vesper.glb directly in offline Chrome via Three.js GLTFLoader!
const {chromium}=require('playwright-core'),fs=require('fs'),url=require('url')

const core=fs.readFileSync('node_modules/three/build/three.core.js','utf8')
const mod=fs.readFileSync('node_modules/three/build/three.module.js','utf8')
const bgu=fs.readFileSync('node_modules/three/examples/jsm/utils/BufferGeometryUtils.js','utf8')
const sku=fs.readFileSync('node_modules/three/examples/jsm/utils/SkeletonUtils.js','utf8')
const gltf=fs.readFileSync('node_modules/three/examples/jsm/loaders/GLTFLoader.js','utf8')
const linnB64=fs.readFileSync('models/linn.glb').toString('base64')
const vesperB64=fs.readFileSync('models/vesper.glb').toString('base64')

const html=`<!doctype html><html><body style="margin:0;background:#10192d"><script type=module>
const url=s=>URL.createObjectURL(new Blob([s],{type:'text/javascript'}))
const uCore=url(${JSON.stringify(core)})
const uThree=url(${JSON.stringify(mod)}.replaceAll('./three.core.js',uCore))
const uBgu=url(${JSON.stringify(bgu)}.replaceAll("'three'",JSON.stringify(uThree)))
const uSku=url(${JSON.stringify(sku)}.replaceAll("'three'",JSON.stringify(uThree)))
const uGltf=url(${JSON.stringify(gltf)}.replaceAll("'three'",JSON.stringify(uThree)).replaceAll("'../utils/BufferGeometryUtils.js'",JSON.stringify(uBgu)).replaceAll("'../utils/SkeletonUtils.js'",JSON.stringify(uSku)))
const T=await import(uThree)
const {GLTFLoader}=await import(uGltf)

const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
renderer.setSize(768,848);renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12
document.body.appendChild(renderer.domElement)
const scene=new T.Scene();scene.background=new T.Color(0x131d33)
const camera=new T.PerspectiveCamera(38,768/848,0.05,200)
scene.add(new T.HemisphereLight(0xd8ecff,0x664c5a,1.25))
const k=new T.DirectionalLight(0xffe6bd,2.9);k.position.set(-4,8,-7);scene.add(k)
const r=new T.DirectionalLight(0x70e4ff,2.1);r.position.set(5,5,5);scene.add(r)
const k2=new T.DirectionalLight(0xffdfb0,2.4);k2.position.set(5,10,14);scene.add(k2)

// Sky reflection probe
const c=document.createElement('canvas');c.width=c.height=256;const ctx=c.getContext('2d')
const grad=ctx.createLinearGradient(0,0,0,256)
for(const [v,col] of [[0,'#221933'],[.44,'#1c2a4d'],[.5,'#ffe6bb'],[.65,'#4288b4'],[1,'#eaf7ff']])grad.addColorStop(v,col)
ctx.fillStyle=grad;ctx.fillRect(0,0,256,256)
const probe=new T.CanvasTexture(c);probe.mapping=T.EquirectangularReflectionMapping;probe.colorSpace=T.SRGBColorSpace
scene.environment=probe

const decode=b64=>{const s=atob(b64),a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return a.buffer}
const loader=new GLTFLoader()
const parseGLB=b64=>new Promise((res,rej)=>loader.parse(decode(b64),'',res,rej))
const gLinn=await parseGLB(${JSON.stringify(linnB64)})
const gVesper=await parseGLB(${JSON.stringify(vesperB64)})
const linn=gLinn.scene,vesper=gVesper.scene
scene.add(linn,vesper)

window.inspect=(who,ang,h,dist,y)=>{
 linn.visible=who==='linn';vesper.visible=who==='vesper'
 camera.position.set(dist*Math.sin(ang),y,-dist*Math.cos(ang))
 camera.lookAt(0,h,0)
 renderer.render(scene,camera)
 return renderer.domElement.toDataURL('image/jpeg',.94).split(',')[1]
}
window.info=()=>({
 linnBones:linn.getObjectByProperty('isSkinnedMesh',true)?.skeleton.bones.map(b=>b.name),
 vesperBones:vesper.getObjectByProperty('isSkinnedMesh',true)?.skeleton.bones.map(b=>b.name)
})
</script></body></html>`

;(async()=>{
 const out=process.env.AETHER_QA_DIR||'qa'
 const tmp=out+'/temp-glb-inspect-'+process.pid+'.html'
 fs.writeFileSync(tmp,html)
 const b=await chromium.launch({channel:'chrome'})
 try{
  const p=await b.newPage({offline:true,viewport:{width:768,height:848}})
  p.on('pageerror',e=>console.error('PAGEERROR:',e.message))
  await p.goto(url.pathToFileURL(process.cwd()+'/'+tmp).href)
  await p.waitForFunction(()=>window.inspect)
  console.log('BONES:',await p.evaluate(()=>window.info()))
  for(const [name,args] of [
   ['glb-linn-front',['linn',0,1.02,3.15,1.06]],
   ['glb-linn-face',['linn',0.22,1.76,0.72,1.77]],
   ['glb-linn-back',['linn',3.14,1.05,3.25,1.15]],
   ['glb-linn-side',['linn',1.57,1.02,3.35,1.1]],
   ['glb-vesper-front',['vesper',3.14159,1.4,66,2.6]],
   ['glb-vesper-side',['vesper',1.57,1,34,2]],
   ['glb-vesper-back',['vesper',0,1,66,1.6]],
   ['glb-vesper-face',['vesper',3.08,4.22,13,4.4]],
   ['glb-vesper-3q',['vesper',2.35,0.6,29,1.8]]
  ]){
   const data=await p.evaluate(a=>window.inspect(...a),args)
   fs.writeFileSync(out+'/v7-'+name+'.jpg',Buffer.from(data,'base64'))
  }
 }finally{
  await b.close()
  if(fs.existsSync(tmp))fs.unlinkSync(tmp)
 }
})()

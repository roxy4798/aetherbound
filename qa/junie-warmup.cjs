// Exercise the real warmup functions with an interrupted start and a deterministic renderer.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs')
const source=fs.readFileSync('src/main.js','utf8')
function section(start,end){
 const a=source.indexOf(start),b=source.indexOf(end,a)
 assert(a>=0&&b>a,'Warmup source section not found: '+start)
 return source.slice(a,b)
}
const functions=section('function collectCompileItems(', 'async function compileCritical(')+
 section('async function compileCritical(', 'let restoring=')

function fixture(initiallyPending,interruptAfterFirst,rejectCompile=false){
 const meshes=Array.from({length:6},(_,i)=>({material:{uuid:'material-'+i},geometry:{attributes:{}},type:'Mesh',parent:null}))
 const scene={parent:null,traverse(fn){for(const mesh of meshes)fn(mesh)}}
 for(const mesh of meshes)mesh.parent=scene
 const empty={traverse(){}},compiled=[],targets=[],stages=[]
 const root={visible:false,children:[{visible:false}],traverse(fn){fn(this);for(const child of this.children)fn(child)}}
 const atomic={root,isActive:()=>false}
 const window={__menuReady:{pendingStart:initiallyPending}}
 const renderer={setRenderTarget(target){targets.push(target)},getRenderTarget(){return targets.at(-1)||null},async compileAsync(batch,camera,stage){
  stages.push(stage)
  compiled.push(...batch.children)
  if(rejectCompile)throw Error('Injected shader compile failure')
  if(interruptAfterFirst)window.__menuReady.pendingStart=true
 }}
 const create=new Function('T','renderer','camera','scene','hero','owl','atomic','post','window','breathe',`
  const warmQueue=[],warmSeen=new Set(),texQueue=[],deferredProps=[],min=Math.min;
  let combatWarmed=false,atomicWarmed=false,atomicWarmInFlight=false,atomicWarmFailed=false;
  let warmInFlight=false,warmFailure=null,shadowWarmed=false,warmTimer=0,launchQueued=false,mode='title',duelFrames=0;
  const nodes={error:{textContent:''},start:{setAttribute(){},removeAttribute(){}}};
  const $=id=>nodes[id],document={hidden:false,querySelector:()=>null};
  function start(){launchQueued=false}
  function collectTextures(){}
  ${functions}
  return {compileCritical,queueRemainingSceneWarmup,tickBackgroundWarmup,kickAtomicCompileAsync,warmQueue,texQueue,renderer,
   setLaunchQueued:value=>{launchQueued=value},
   state:()=>({combatWarmed,atomicWarmed,atomicWarmInFlight,atomicWarmFailed,warmInFlight,warmFailure,launchQueued,error:nodes.error.textContent})};`)
 const api=create({Group:class{constructor(){this.children=[]}}},renderer,{},scene,empty,empty,atomic,{hdrRT:{}},window,()=>Promise.resolve())
 return {...api,scene,meshes,compiled,targets,stages,atomic}
}

test('a Start already pending leaves every uncompiled shader in the background queue',async()=>{
 const f=fixture(true,false)
 assert.equal(await f.compileCritical(f.scene,[f.scene],true),false)
 f.queueRemainingSceneWarmup()
 assert.deepEqual(f.compiled,[])
 assert.deepEqual(f.warmQueue,f.meshes)
})

test('Start during critical compilation preserves only the uncompiled variants',async()=>{
 const f=fixture(false,true)
 assert.equal(await f.compileCritical(f.scene,[f.scene],true),false)
 f.queueRemainingSceneWarmup()
 assert.deepEqual(f.compiled,f.meshes.slice(0,4))
 assert.deepEqual(f.warmQueue,f.meshes.slice(4))
})

test('a completed critical compilation is not unnecessarily queued again',async()=>{
 const f=fixture(false,false)
 assert.equal(await f.compileCritical(f.scene,[f.scene],true),true)
 f.queueRemainingSceneWarmup()
 assert.deepEqual(f.compiled,f.meshes)
 assert.deepEqual(f.warmQueue,[])
})

test('a failed critical compile releases unbuilt variants and restores the render target',async()=>{
 const f=fixture(false,false,true)
 await assert.rejects(f.compileCritical(f.scene,[f.scene],true),/Injected shader compile failure/)
 f.queueRemainingSceneWarmup()
 assert.deepEqual(f.warmQueue,f.meshes)
 assert.equal(f.targets.at(-1),null)
})

test('the remaining queue contains a shared shader variant only once',()=>{
 const f=fixture(false,false)
 f.meshes[1].material=f.meshes[0].material
 f.queueRemainingSceneWarmup()
 assert.deepEqual(f.warmQueue,[f.meshes[0],...f.meshes.slice(2)])
})

test('different multi-material meshes do not share an undefined cache key',async()=>{
 const f=fixture(false,false)
 f.meshes[0].material=[{uuid:'a'},{uuid:'b'}]
 f.meshes[1].material=[{uuid:'c'}]
 assert.equal(await f.compileCritical(f.scene,[f.scene],false),true)
 assert.deepEqual(f.compiled,f.meshes)
})

test('a shared material with different geometry attributes remains a distinct variant',()=>{
 const f=fixture(false,false)
 f.meshes[1].material=f.meshes[0].material
 f.meshes[1].geometry={attributes:{uv:{}}}
 f.queueRemainingSceneWarmup()
 assert.deepEqual(f.warmQueue,f.meshes)
})

test('instanced colors remain a distinct variant',()=>{
 const f=fixture(false,false)
 f.meshes[0].isInstancedMesh=f.meshes[1].isInstancedMesh=true
 f.meshes[1].material=f.meshes[0].material
 f.meshes[1].instanceColor={}
 f.queueRemainingSceneWarmup()
 assert.deepEqual(f.warmQueue,f.meshes)
})

test('a background compile failure retains the batch and is reported',async()=>{
 const f=fixture(false,false,true)
 f.queueRemainingSceneWarmup()
 f.tickBackgroundWarmup()
 await new Promise(resolve=>setImmediate(resolve))
 assert.deepEqual(f.warmQueue,f.meshes)
 assert.equal(f.state().combatWarmed,false)
 assert.match(String(f.state().warmFailure),/Injected shader compile failure/)
 assert.match(f.state().error,/warmup/i)
})

test('deferred finale compilation keeps the cinematic hidden and uses the arena lights',async()=>{
 const f=fixture(false,false)
 f.kickAtomicCompileAsync()
 assert.equal(f.atomic.root.visible,false)
 assert.equal(f.atomic.root.children[0].visible,false)
 assert.equal(f.stages[0],f.scene)
 assert.equal(f.targets.at(-1),null)
 await new Promise(resolve=>setImmediate(resolve))
 assert.equal(f.state().atomicWarmed,true)
})

test('a queued launch submits all remaining shaders in parallel without changing idle-menu batches',async()=>{
 const idle=fixture(false,false),launch=fixture(false,false)
 for(const f of [idle,launch]){
  for(let i=0;i<12;i++)f.meshes.push({material:{uuid:'extra-'+i},geometry:{attributes:{}},type:'Mesh',parent:f.scene})
  f.queueRemainingSceneWarmup()
 }
 launch.setLaunchQueued(true)
 idle.tickBackgroundWarmup();launch.tickBackgroundWarmup()
 assert.equal(idle.compiled.length,3)
 assert.equal(launch.compiled.length,launch.meshes.length)
 assert.equal(launch.targets.at(-1),null,'render target must be restored synchronously after compileAsync submission')
 await new Promise(resolve=>setImmediate(resolve))
 assert.equal(launch.state().combatWarmed,true)
 assert.equal(launch.state().launchQueued,false)
})
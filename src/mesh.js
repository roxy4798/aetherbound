const {sin,cos,PI,abs,min,max,sqrt}=Math,tau=2*PI,V=(...a)=>new T.Vector3(...a)
const $=id=>document.getElementById(id),show=(id,v)=>{const el=$(id);if(el)el.hidden=!v},write=(id,v)=>{const el=$(id);if(el&&el.textContent!==String(v))el.textContent=v}
let seed=609
function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const scene=new T.Scene(),camera=new T.PerspectiveCamera(54,1,.1,520)
const mats=new Map(),gold=0xe8b862,cream=0xf6ead6,ink=0x111a34,jade=0x167c8c,silk=0xa81c38

function mat(c){
 if(c.isMaterial)return c
 if(!mats.has(c)){
  const isMetal=c===gold||c===0xb78442||c===0xc8964e
  mats.set(c,new T.MeshStandardMaterial({
   color:c,side:T.DoubleSide,
   metalness:isMetal?.78:.06,
   roughness:isMetal?.32:.72
  }))
 }
 return mats.get(c)
}

// Emissive HDR basic materials (>1.0 linear luminance triggers selective bloom cleanly).
function lit(c,boost=1){
 const col=new T.Color(c)
 if(boost>1)col.multiplyScalar(boost)
 return new T.MeshBasicMaterial({color:col,side:T.DoubleSide,toneMapped:false})
}
const fire=lit(0xff5a2a,1.85),ice=lit(0x64f2ff,1.95),sun=lit(0xffe498,1.9),white=lit(0xfffdf4,2.2)
const stormMat=lit(0xb886ff,2.1),voidMat=lit(0xb65cff,2.0),frostMat=lit(0x88e6ff,2.0)

function put(p,o,x=0,y=0,z=0){p.add(o);o.position.set(x,y,z);return o}
const group=(p,...a)=>put(p,new T.Group(),...a)
function mesh(p,geo,c,...a){
 const m=put(p,new T.Mesh(geo,mat(c)),...a)
 m.castShadow=m.receiveShadow=!m.material.isMeshBasicMaterial
 return m
}
function surface(p,c,u,v,fn){
 const a=[],idx=[]
 for(let j=0;j<=v;j++)for(let i=0;i<=u;i++){
  a.push(...fn(i/u,j/v,j,i))
  const k=j*(u+1)+i
  if(i*j)idx.push(k-u-2,k-u-1,k,k-u-2,k,k-1)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.setIndex(idx);g.computeVertexNormals()
 return mesh(p,g,c)
}
function loft(p,c,rows,n=16,flute=0){
 return surface(p,c,n,rows.length-1,(u,v,j)=>{
  const [y,w,d=w,z=0,x=0]=rows[j],a=u*tau,k=1+flute*cos(a*6)
  return [x+sin(a)*w*k,y,z+cos(a)*d*k]
 })
}
function line(p,c,r,...pts){
 const path=new T.CatmullRomCurve3(pts.map(a=>V(...a)))
 return mesh(p,new T.TubeGeometry(path,pts.length*4,r,7),c)
}
function ring(p,c,r,t,...a){return mesh(p,new T.TorusGeometry(r,t,8,84),c,...a)}
function plume(p,c,x,y,z,l,w,rot,bend=0){
 const m=loft(p,c,[[0,.005],[l*.14,w*.64,w*.22],[l*.36,w,w*.27,bend*.08],[l*.68,w*.71,w*.17,bend*.36],[l*.9,w*.3,w*.09,bend*.72],[l,.001,.001,bend]],8)
 m.rotation.z=rot;m.position.set(x,y,z);return m
}
function bake(p){
 p.updateWorldMatrix(true,true)
 const inverse=p.matrixWorld.clone().invert(),batches=new Map()
 p.traverse(m=>{
  if(!m.isMesh)return
  const g=m.geometry.clone().applyMatrix4(new T.Matrix4().multiplyMatrices(inverse,m.matrixWorld))
  if(!batches.has(m.material))batches.set(m.material,{a:[],n:[],uv:[],i:[]})
  const {a,n,uv,i}=batches.get(m.material),base=a.length/3
  const hasUV=!!g.attributes.uv
  for(const x of g.attributes.position.array)a.push(x)
  for(const x of g.attributes.normal.array)n.push(x)
  if(hasUV)for(const x of g.attributes.uv.array)uv.push(x)
  else for(let q=0;q<g.attributes.position.count;q++)uv.push(0,0)
  for(const x of g.index?.array||Array.from({length:g.attributes.position.count},(_,q)=>q))i.push(base+x)
 })
 p.clear()
 for(const [c,{a,n,uv,i}] of batches){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(a,3))
  g.setAttribute('normal',new T.Float32BufferAttribute(n,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(i);mesh(p,g,c)
 }
}
function texture(draw,size=128){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=size;draw(canvas.getContext('2d'),size)
 return new T.CanvasTexture(canvas)
}
const flareMap=texture(ctx=>{
 let g=ctx.createRadialGradient(64,64,0,64,64,64)
 for(const [t,v] of [[0,1],[.14,.72],[.36,.22],[.68,.04],[1,0]])g.addColorStop(t,'rgba(255,255,255,'+v+')')
 ctx.fillStyle=g;ctx.fillRect(0,0,128,128)
})
function glow(p,c,r,...a){
 const s=put(p,new T.Sprite(new T.SpriteMaterial({map:flareMap,color:c,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false})),...a)
 s.scale.setScalar(r);return s
}
// Extract & instance multi-material Blender GLB architecture/VFX packs with shared PBR environment maps.
function mountGlbProp(gltf,name,castSh=false){
 const src=gltf?.scene?.getObjectByName(name)
 if(!src)return null
 const clone=src.clone(true)
 clone.traverse(o=>{
  if(!o.isMesh)return
  o.castShadow=castSh;o.receiveShadow=true
  const list=Array.isArray(o.material)?o.material:[o.material]
  for(const m of list){
   if(!m||m.userData._propLit)continue
   m.userData._propLit=true;m.envMap=probe;m.envMapIntensity=m.metalness>.4?1.15:.52
  }
 })
 return clone
}
function instanceGlbProp(parent,gltf,name,matrices,castSh=false){
 const src=gltf?.scene?.getObjectByName(name)
 const out=group(parent)
 if(!src||!matrices.length)return out
 src.updateWorldMatrix(true,true)
 const invRoot=src.matrixWorld.clone().invert()
 const parts=[]
 src.traverse(o=>{
  if(!o.isMesh)return
  const rel=new T.Matrix4().multiplyMatrices(invRoot,o.matrixWorld)
  const geo=o.geometry.clone().applyMatrix4(rel)
  const m=o.material
  if(m&&!m.userData._propLit){m.userData._propLit=true;m.envMap=probe;m.envMapIntensity=m.metalness>.4?1.15:.52}
  parts.push({geo,mat:m})
 })
 for(const {geo,mat:m} of parts){
  const im=new T.InstancedMesh(geo,m,matrices.length)
  for(let i=0;i<matrices.length;i++)im.setMatrixAt(i,matrices[i])
  im.instanceMatrix.needsUpdate=true
  im.castShadow=castSh;im.receiveShadow=true;im.frustumCulled=false
  out.add(im)
 }
 return out
}
function getGlbGeo(gltf,name){
 const src=gltf?.scene?.getObjectByName(name)
 if(!src)return null
 if(src.isMesh)return src.geometry.clone()
 let found=null
 src.traverse(o=>{if(!found&&o.isMesh)found=o.geometry.clone()})
 return found
}

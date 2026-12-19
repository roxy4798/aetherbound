const fs=require('fs'),z=require('zlib')
const read=f=>fs.readFileSync(f,'utf8')

// Embed SIL OFL 1.1 local WOFF2 fonts as offline data URIs (zero runtime requests).
const fontTable=[
 ['Cinzel','normal',500,'fonts/cinzel-normal-500.woff2'],
 ['Cinzel','normal',700,'fonts/cinzel-normal-700.woff2'],
 ['Cinzel','normal',800,'fonts/cinzel-normal-800.woff2'],
 ['Cormorant Garamond','normal',500,'fonts/cormorant-normal-500.woff2'],
 ['Cormorant Garamond','normal',600,'fonts/cormorant-normal-600.woff2'],
 ['Cormorant Garamond','italic',500,'fonts/cormorant-italic-500.woff2'],
 ['Manrope','normal',400,'fonts/manrope-normal-400.woff2'],
 ['Manrope','normal',600,'fonts/manrope-normal-600.woff2'],
 ['Manrope','normal',700,'fonts/manrope-normal-700.woff2'],
 ['Manrope','normal',800,'fonts/manrope-normal-800.woff2'],
 ['Space Grotesk','normal',500,'fonts/spacegrotesk-normal-500.woff2'],
 ['Space Grotesk','normal',700,'fonts/spacegrotesk-normal-700.woff2']
]
const fontCSS=fontTable.map(([fam,st,w,file])=>
 `@font-face{font-family:'${fam}';font-style:${st};font-weight:${w};font-display:swap;src:url(data:font/woff2;base64,${fs.readFileSync(file).toString('base64')}) format('woff2')}`
).join('\n')

// Opening cinematic & redundant `haven` scene completely removed: unified single-scene direct-to-menu entry.
const modules=['mesh','post','textiles','world','actors','regalia','valley','flight','sim','ascent','meridian','vfx','inferno','crystal','plasma','arsenal','relief','nuclear','atomic','threshold','sound','brand','main']
const game='return (async()=>{\nlet sliceStart=performance.now();const breathe=()=>performance.now()-sliceStart<(window.__menuReady?.pendingStart?24:6)?Promise.resolve():new Promise(r=>document.hidden?setTimeout(()=>{sliceStart=performance.now();r()},0):requestAnimationFrame(()=>{sliceStart=performance.now();r()}))\n'+modules.map(f=>read('src/'+f+'.js')).join('\n;await breathe();\n')+'\n})()/*hydrated*/'

// Bundle Three.js + GLTFLoader + Blender 4.2 LTS rigged/architecture/VFX GLB masters (100% offline, split gzipped payloads)
const threeCore=read('node_modules/three/build/three.core.js')
const threeMod=read('node_modules/three/build/three.module.js')
const bufUtils=read('node_modules/three/examples/jsm/utils/BufferGeometryUtils.js')
const skelUtils=read('node_modules/three/examples/jsm/utils/SkeletonUtils.js')
const gltfLoader=read('node_modules/three/examples/jsm/loaders/GLTFLoader.js')
const linnBuf=fs.readFileSync('models/linn.glb')
const vesperBuf=fs.readFileSync('models/vesper.glb')
const sanctumBuf=fs.readFileSync('models/sanctum.glb')
const vfxBuf=fs.readFileSync('models/vfx_pack.glb')
const audioJson=read('audio/bank.json')

// Length-prefixed binary GLB bundle (eliminates redundant inner base64 + 9 MB JSON.parse on boot!)
const glbList=[linnBuf,vesperBuf,sanctumBuf,vfxBuf]
const header=Buffer.alloc(glbList.length*4)
glbList.forEach((b,i)=>header.writeUInt32LE(b.length,i*4))
const packCore=z.gzipSync(JSON.stringify([threeCore,threeMod,bufUtils,skelUtils,gltfLoader,game]),{level:9}).toString('base64')
const packModels=z.gzipSync(Buffer.concat([header,...glbList]),{level:9}).toString('base64')
const packAudio=z.gzipSync(audioJson,{level:9}).toString('base64')

const entry=fs.readFileSync('art/sanctuary-entry.webp').toString('base64')
const page=read('src/page.html').replace('__ENTRY__','data:image/webp;base64,'+entry).replace('/*__EMBEDDED_FONTS__*/',fontCSS)
const licenses=`<!--\n${read('NOTICE')}\n===\n${read('node_modules/three/LICENSE')}\n===\n${read('fonts/LICENSES.txt')}\n-->`
const html=page+'\n'+licenses+'\n'+
`<script type="application/octet-stream" id="pack-core">${packCore}</script>
<script type="application/octet-stream" id="pack-models">${packModels}</script>
<script type="application/octet-stream" id="pack-audio">${packAudio}</script>
<script type=module>
try {
 const raf=()=>document.hidden?new Promise(r=>setTimeout(r,0)):new Promise(r=>requestAnimationFrame(r))
 const yieldBoot=()=>window.__menuReady?.pendingStart?Promise.resolve():raf()
 function decodeBytes(s){
  if(Uint8Array.fromBase64)return Uint8Array.fromBase64(s)
  const b=atob(s),bytes=new Uint8Array(b.length)
  for(let i=0;i<b.length;i++)bytes[i]=b.charCodeAt(i)
  return bytes
 }
 async function gunzipBuf(id){
  const el=document.getElementById(id),txt=el.textContent;el.textContent=''
  const bytes=decodeBytes(txt)
  const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))
  return new Response(stream).arrayBuffer()
 }
 async function gunzipJson(id){
  const el=document.getElementById(id),txt=el.textContent;el.textContent=''
  const bytes=decodeBytes(txt)
  const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))
  return new Response(stream).json()
 }
 // Let Frame 1 Main Menu (#veil + #gate-image) commit first paint immediately, then hydrate in parallel.
 await raf()
 const corePromise=gunzipJson('pack-core')
 const modelsPromise=gunzipBuf('pack-models')
 const [core,mod,bgu,sku,glt,game]=await corePromise
 const url=s=>URL.createObjectURL(new Blob([s],{type:'text/javascript'}))
 const coreU=url(core)
 const modU=url(mod.replaceAll('./three.core.js',coreU))
 const bguU=url(bgu.replaceAll("'three'",JSON.stringify(modU)))
 const skuU=url(sku.replaceAll("'three'",JSON.stringify(modU)))
 const gltU=url(glt
  .replaceAll("'three'",JSON.stringify(modU))
  .replaceAll("'../utils/BufferGeometryUtils.js'",JSON.stringify(bguU))
  .replaceAll("'../utils/SkeletonUtils.js'",JSON.stringify(skuU)))
 const [T,{GLTFLoader},modBuf]=await Promise.all([import(modU),import(gltU),modelsPromise])
 await raf()
 const dv=new DataView(modBuf),lens=[dv.getUint32(0,true),dv.getUint32(4,true),dv.getUint32(8,true),dv.getUint32(12,true)]
 let off=16
 const slices=lens.map(n=>{const s=modBuf.slice(off,off+n);off+=n;return s})
 const loader=new GLTFLoader()
 const parse=buf=>new Promise((res,rej)=>loader.parse(buf,'',res,rej))
 // Parse GLBs sequentially with rAF yields so Menu CSS animation & button inputs never freeze!
 const linn=await parse(slices[0]);await yieldBoot()
 const vesper=await parse(slices[1]);await yieldBoot()
 const sanctum=await parse(slices[2]);await yieldBoot()
 const vfx=await parse(slices[3]);await yieldBoot()
 // Audio bank decompresses lazily in the background (zero menu or start stall).
 const audioPromise=(async()=>{await raf();return gunzipJson('pack-audio')})()
 await new Function('T','GLB',game)(T,{linn,vesper,sanctum,vfx,audioPromise})
} catch(e){document.querySelector('#error').textContent=e.stack||e.message}
</script></body></html>`
fs.writeFileSync(process.env.AETHER_WORKSHOP?'qa/polish/workshop.html':process.env.AETHER_PREVIEW?'qa/temp-preview.html':'AETHERBOUND.html',html)
console.log('AETHERBOUND.html:',Buffer.byteLength(html),'bytes')

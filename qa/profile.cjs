// Sample only rendered callbacks. The query is read asynchronously. No gl.finish.
module.exports=function profile(){
 const request=requestAnimationFrame.bind(window)
 const pending=[],samples=[]
 window.texInfo=[];window.fences=[]
 const glProto=WebGL2RenderingContext.prototype,allocate=glProto.texStorage2D
 glProto.texStorage2D=function(target,levels,format,w,h){
  window.texInfo.push([w,h,levels,format,target===this.TEXTURE_CUBE_MAP?6:1])
  return allocate.apply(this,arguments)
 }
 let frame=0,gl,ext
 window.profileSamples=samples
 window.requestAnimationFrame=fn=>request(t=>{
  if(fn.name!=='loop'||!window.measure||(++frame%6)!==0)return fn(t)
  if(!gl){
   gl=document.querySelector('canvas').getContext('webgl2')
   ext=gl.getExtension('EXT_disjoint_timer_query_webgl2')
  }
  const m=trialMetrics()
  const row=[m[0],m[1],m[3],0,null]
  if(ext){
   if(gl.getParameter(ext.GPU_DISJOINT_EXT))for(const [q] of pending.splice(0))gl.deleteQuery(q)
   while(pending.length&&gl.getQueryParameter(pending[0][0],gl.QUERY_RESULT_AVAILABLE)){
    const [query,r]=pending.shift()
    r[4]=gl.getQueryParameter(query,gl.QUERY_RESULT)/1e6
    gl.deleteQuery(query)
   }
  }
  const q=ext&&pending.length<30?gl.createQuery():null
  if(q)gl.beginQuery(ext.TIME_ELAPSED_EXT,q)
  const start=performance.now()
  fn(t)
  row[3]=performance.now()-start
  if(!ext&&frame%90===0&&m[7]!==trialMetrics()[7]){
   const fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)
   const submitted=performance.now()
   gl.flush()
   setTimeout(function check(){
    const status=gl.clientWaitSync(fence,0,0)
    if(status===gl.TIMEOUT_EXPIRED&&performance.now()-submitted<500)return setTimeout(check,1)
    if(status===gl.CONDITION_SATISFIED||status===gl.ALREADY_SIGNALED)window.fences.push(performance.now()-submitted)
    gl.deleteSync(fence)
   },0)
  }
  if(q){gl.endQuery(ext.TIME_ELAPSED_EXT);pending.push([q,row])}
  if(m[7]!==trialMetrics()[7]){row.push(...(window.costs||[]));samples.push(row)}
 })
}

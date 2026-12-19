// Linear HDR HalfFloat pipeline -> selective soft-knee bloom -> single ACES filmic grade + impact composite.
// Zero external postprocessing imports; zero per-frame allocations; photosensitive-safe flash limiter.
function createPost(renderer){
 const postCam=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const triGeo=new T.BufferGeometry()
 triGeo.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0, 3,-1,0, -1,3,0],3))
 triGeo.setAttribute('uv',new T.Float32BufferAttribute([0,0, 2,0, 0,2],2))
 const passScene=new T.Scene(),passQuad=new T.Mesh(triGeo,null);passQuad.frustumCulled=false;passScene.add(passQuad)

 const hasHalfFloat=renderer.capabilities.isWebGL2||!!renderer.extensions.get('OES_texture_half_float')
 const rtType=hasHalfFloat?T.HalfFloatType:T.UnsignedByteType
 const opts={type:rtType,minFilter:T.LinearFilter,magFilter:T.LinearFilter,format:T.RGBAFormat,depthBuffer:true,stencilBuffer:false}
 const bOpts={type:rtType,minFilter:T.LinearFilter,magFilter:T.LinearFilter,format:T.RGBAFormat,depthBuffer:false,stencilBuffer:false}

 const hdrRT=new T.WebGLRenderTarget(128,128,opts)
 const gl=renderer.getContext()
 let supportedSamples=[]
 try{
  if(renderer.capabilities.isWebGL2)supportedSamples=Array.from(gl.getInternalformatParameter(gl.RENDERBUFFER,rtType===T.HalfFloatType?gl.RGBA16F:gl.RGBA8,gl.SAMPLES)||[])
 }catch{}
 const bloomA=new T.WebGLRenderTarget(64,64,bOpts)
 const bloomB=new T.WebGLRenderTarget(64,64,bOpts)
 const bloomC=new T.WebGLRenderTarget(32,32,bOpts)
 const bloomD=new T.WebGLRenderTarget(32,32,bOpts)

 const vert='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}'

 const extractMat=new T.ShaderMaterial({
  uniforms:{tDiff:{value:null},uThresh:{value:1.22},uKnee:{value:.55},uClamp:{value:10.}},
  vertexShader:vert,depthTest:false,depthWrite:false,
  fragmentShader:`varying vec2 vUv;uniform sampler2D tDiff;uniform float uThresh,uKnee,uClamp;
  void main(){
   vec3 c=min(texture2D(tDiff,vUv).rgb,vec3(uClamp));
   float l=max(max(c.r,c.g),c.b);
   float rq=clamp(l-uThresh+uKnee,0.,2.*uKnee);
   float w=max(l-uThresh,rq*rq/(4.*uKnee+1e-4))/max(l,1e-4);
   gl_FragColor=vec4(c*max(0.,w),1.);
  }`
 })

 const blurMat=new T.ShaderMaterial({
  uniforms:{tDiff:{value:null},uDir:{value:new T.Vector2(1,0)}},
  vertexShader:vert,depthTest:false,depthWrite:false,
  fragmentShader:`varying vec2 vUv;uniform sampler2D tDiff;uniform vec2 uDir;
  void main(){
   vec3 s=texture2D(tDiff,vUv).rgb*.227027;
   s+=texture2D(tDiff,vUv+uDir*1.384615).rgb*.316216;
   s+=texture2D(tDiff,vUv-uDir*1.384615).rgb*.316216;
   s+=texture2D(tDiff,vUv+uDir*3.230769).rgb*.070270;
   s+=texture2D(tDiff,vUv-uDir*3.230769).rgb*.070270;
   gl_FragColor=vec4(s,1.);
  }`
 })

 const compMat=new T.ShaderMaterial({
  uniforms:{
   tScene:{value:hdrRT.texture},
   tBloom1:{value:bloomA.texture},
   tBloom2:{value:bloomC.texture},
   uBloom:{value:.44},
   uPixel:{value:new T.Vector2()},uExposure:{value:1.06},
   uSat:{value:1.11},
   uContrast:{value:1.06},
   uLift:{value:new T.Vector3(.012,.018,.034)},
   uGain:{value:new T.Vector3(1.04,1.0,.95)},
   uVignette:{value:.28},
   uShock:{value:0},
   uShockCenter:{value:new T.Vector2(.5,.5)},
   uAspect:{value:16/9},
   uDash:{value:0},
   uAccent:{value:0},
   uAscend:{value:0},
   uAtomicFlash:{value:0},
   uAtomicGlow:{value:0}
  },
  vertexShader:vert,depthTest:false,depthWrite:false,
  fragmentShader:`varying vec2 vUv;
  uniform sampler2D tScene,tBloom1,tBloom2;
  uniform float uBloom,uExposure,uSat,uContrast,uVignette,uShock,uAspect,uDash,uAccent,uAscend,uAtomicFlash,uAtomicGlow;
  uniform vec3 uLift,uGain;
  uniform vec2 uShockCenter,uPixel;

  vec3 aces(vec3 x){
   const float a=2.51,b=0.03,c=2.43,d=0.59,e=0.14;
   return clamp((x*(a*x+b))/(x*(c*x+d)+e),0.,1.);
  }
  void main(){
   vec2 uv=vUv;
   // Aspect-corrected ShockWaveEffect refraction math adapted from pmndrs/postprocessing (Zlib license), single pass!
   vec2 rawC=uv-uShockCenter;
   vec2 aspectC=vec2(rawC.x*uAspect,rawC.y);
   float dist=length(aspectC);
   float shockRing=0.;
   vec2 shockDir=normalize(aspectC+vec2(1e-5));
   vec2 uvDir=vec2(shockDir.x/max(.5,uAspect),shockDir.y);
   if(uShock>0.001){
    float rad=(1.-uShock)*.96;
    float waveW=.15+.06*(1.-uShock);
    float dRing=dist-rad;
    float env=pow(max(0.,1.-abs(dRing)/waveW),2.0);
    shockRing=env;
    float waveDisp=env*sin(dRing*28.)*uShock*.020;
    uv-=uvDir*waveDisp*smoothstep(.12,.28,vUv.y);
   }
   // Subtle hypersonic peripheral phase-slip warp during Right-Click Phantom Dash
   if(uDash>0.001){
    float edgeMask=smoothstep(.26,.92,dist);
    uv-=uvDir*edgeMask*uDash*.012;
   }
   vec3 col=texture2D(tScene,clamp(uv,0.001,0.999)).rgb;
   // Crisp chromatic aberration strictly on expanding shockwave wavefront & dash slipstream edge
   float caAmt=shockRing*uShock*.0075+smoothstep(.35,.95,dist)*uDash*.0045;
   if(caAmt>0.0005){
    vec2 ca=uvDir*caAmt;
    col.r=mix(col.r,texture2D(tScene,clamp(uv+ca,0.001,0.999)).r,.72);
    col.b=mix(col.b,texture2D(tScene,clamp(uv-ca,0.001,0.999)).b,.72);
   }
   // Pixel-local diagonal filter only on single-sample hardware. Flat
   // regions and high-frequency actor details keep their original centre.
   if(uPixel.x>0.){
    vec3 l=texture2D(tScene,uv-vec2(uPixel.x,0.)).rgb;
    vec3 r=texture2D(tScene,uv+vec2(uPixel.x,0.)).rgb;
    vec3 t=texture2D(tScene,uv+vec2(0.,uPixel.y)).rgb;
    vec3 b=texture2D(tScene,uv-vec2(0.,uPixel.y)).rgb;
    vec3 y=vec3(.2126,.7152,.0722);
    vec2 edge=vec2(dot(r-l,y),dot(t-b,y));
    float w=smoothstep(.045,.32,min(abs(edge.x),abs(edge.y)));
    vec2 d=normalize(vec2(-edge.y,edge.x)+vec2(.00001))*uPixel*.76;
    col=mix(col,.5*(texture2D(tScene,uv+d).rgb+texture2D(tScene,uv-d).rgb),w*.54);
   }
   vec3 bloom=(texture2D(tBloom1,uv).rgb*.58+texture2D(tBloom2,uv).rgb*.65)*uBloom;
   col+=bloom;
   // Subtle golden-azure celestial lift during Divine Ascension & controlled atomic detonation exposure
   col+=bloom*vec3(.25,.18,.08)*uAscend;
   col+=bloom*vec3(.42,.24,.09)*uAtomicGlow;
   col*=(uExposure+uAtomicFlash*.58);
   col=aces(max(col,vec3(0.)));
   // Controlled warm core radiance lift during ignition flash (never plain white screen!)
   if(uAtomicFlash>0.001){
    float cRad=exp(-pow(length((vUv-.5)*vec2(1.15,1.0))/.62,2.));
    col=mix(col,min(vec3(.96,.92,.84),col*1.22+vec3(.22,.16,.08)*cRad),uAtomicFlash*.52);
   }
   // Authored lift / gain / saturation grade (single pass, no double shoulder)
   col=clamp(col*uGain+uLift*(1.-col),0.,1.);
   float lum=dot(col,vec3(.2126,.7152,.0722));
   col=mix(vec3(lum),col,uSat);
   col=clamp((col-.5)*uContrast+.5,0.,1.);
   // Photosensitive-safe crisp impact accent (subtle contrast punch, capped)
   if(uAccent>0.001){
    col=mix(col,col*1.18+vec3(.06,.05,.03),uAccent*.45);
   }
   float vig=smoothstep(1.22,.36,length((vUv-.5)*vec2(1.18,1.0)));
   col*=mix(1.-uVignette,1.,vig);
   // Linear to sRGB
   col=pow(max(col,vec3(0.)),vec3(1./2.2));
   gl_FragColor=vec4(col,1.);
  }`
 })

 let w=128,h=128,enabled=true,shock=0,dashWarp=0,accent=0,flashTimes=[]
 const u=compMat.uniforms

 function resize(pw,ph){
  w=max(64,pw|0);h=max(64,ph|0)
  u.uAspect.value=w/max(1,h)
  const wanted=detailLevel===0?0:4
  const samples=supportedSamples.reduce((best,n)=>n<=wanted?max(best,n):best,0)
  if(hdrRT.samples!==samples){hdrRT.samples=samples;hdrRT.dispose()}
  u.uPixel.value.set(samples?0:1/w,samples?0:1/h)
  hdrRT.setSize(w,h)
  bloomA.setSize(max(32,w>>(detailLevel===2?1:2)),max(32,h>>(detailLevel===2?1:2)))
  bloomB.setSize(max(32,w>>(detailLevel===2?1:2)),max(32,h>>(detailLevel===2?1:2)))
  bloomC.setSize(max(16,w>>(detailLevel===2?2:3)),max(16,h>>(detailLevel===2?2:3)))
  bloomD.setSize(max(16,w>>(detailLevel===2?2:3)),max(16,h>>(detailLevel===2?2:3)))
 }

 function pulse(kind,cx=.5,cy=.5,reduced=false){
  if(reduced)return
  if(kind==='dash'){
   dashWarp=1;shock=max(shock,.58);u.uShockCenter.value.set(cx,cy)
   return
  }
  if(kind==='shock'||kind==='combo'||kind==='ultimate'){
   shock=max(shock,kind==='ultimate'?1:.84)
   u.uShockCenter.value.set(cx,cy)
  }
  if(kind==='accent'||kind==='ultimate'){
   const now=performance.now()
   flashTimes=flashTimes.filter(t=>now-t<1000)
   if(flashTimes.length<2){flashTimes.push(now);accent=kind==='ultimate'?1:.72}
  }
 }

 function setGrade(phase,ascend=0,titleMode=false){
  if(titleMode){
   u.uExposure.value=1.06;u.uBloom.value=.34;u.uSat.value=1.12;u.uContrast.value=1.07
   u.uLift.value.set(.014,.016,.032);u.uGain.value.set(1.06,1.0,.93);u.uVignette.value=.24
  }else if(phase===0){
   // Deepen exposure & heighten contrast smoothly during Divine Ascension Eclipse Domain so gold/sapphire VFX blaze!
   u.uExposure.value=1.04-ascend*.08;u.uBloom.value=.30+ascend*.14;u.uSat.value=1.11+ascend*.07;u.uContrast.value=1.05+ascend*.09
   u.uLift.value.set(.012-ascend*.008,.018-ascend*.008,.034+ascend*.014);u.uGain.value.set(1.04+ascend*.04,1.0,.95+ascend*.05);u.uVignette.value=.25+ascend*.14
  }else if(phase===1){
   u.uExposure.value=1.03-ascend*.06;u.uBloom.value=.34+ascend*.14;u.uSat.value=1.14+ascend*.06;u.uContrast.value=1.08+ascend*.08
   u.uLift.value.set(.008,.020-ascend*.006,.038+ascend*.014);u.uGain.value.set(1.01+ascend*.05,1.02,1.04);u.uVignette.value=.28+ascend*.12
  }else{
   // Phase III Total Eclipse: deep indigo-obsidian shadows, searing golden-amber highlights
   u.uExposure.value=1.10-ascend*.04;u.uBloom.value=.40+ascend*.14;u.uSat.value=1.16+ascend*.05;u.uContrast.value=1.11+ascend*.07
   u.uLift.value.set(.012,.008,.026+ascend*.010);u.uGain.value.set(1.07,.97+ascend*.03,.96+ascend*.05);u.uVignette.value=.34+ascend*.09
  }
  u.uAscend.value=ascend
 }

 function render(targetScene,cam,dt){
  shock=max(0,shock-dt*2.4);dashWarp=max(0,dashWarp-dt*4.6);accent=max(0,accent-dt*9.5)
  u.uShock.value=shock;u.uDash.value=dashWarp;u.uAccent.value=accent
  if(!enabled){
   renderer.toneMapping=T.ACESFilmicToneMapping
   renderer.toneMappingExposure=u.uExposure.value
   renderer.setRenderTarget(null)
   renderer.render(targetScene,cam)
   return
  }
  renderer.toneMapping=T.NoToneMapping
  renderer.setRenderTarget(hdrRT)
  renderer.render(targetScene,cam)

  if(detailLevel>0){
  // Selective bloom extract -> half-res separable blur -> quarter-res wide blur
  extractMat.uniforms.tDiff.value=hdrRT.texture
  passQuad.material=extractMat
  renderer.setRenderTarget(bloomA);renderer.render(passScene,postCam)

  const bw=bloomA.width,bh=bloomA.height
  passQuad.material=blurMat
  blurMat.uniforms.tDiff.value=bloomA.texture;blurMat.uniforms.uDir.value.set(1.3/bw,0)
  renderer.setRenderTarget(bloomB);renderer.render(passScene,postCam)
  blurMat.uniforms.tDiff.value=bloomB.texture;blurMat.uniforms.uDir.value.set(0,1.3/bh)
  renderer.setRenderTarget(bloomA);renderer.render(passScene,postCam)

  const cw=bloomC.width,ch=bloomC.height
  blurMat.uniforms.tDiff.value=bloomA.texture;blurMat.uniforms.uDir.value.set(1.8/cw,0)
  renderer.setRenderTarget(bloomD);renderer.render(passScene,postCam)
  blurMat.uniforms.tDiff.value=bloomD.texture;blurMat.uniforms.uDir.value.set(0,1.8/ch)
  renderer.setRenderTarget(bloomC);renderer.render(passScene,postCam)

  }else u.uBloom.value=0
  // Final ACES + Grade + Optical composite to screen
  passQuad.material=compMat
  renderer.setRenderTarget(null)
  renderer.render(passScene,postCam)
 }

 function setAtomic(flash=0,glow=0){u.uAtomicFlash.value=flash;u.uAtomicGlow.value=glow}
 function reset(){shock=dashWarp=accent=0;flashTimes.length=0;u.uShock.value=u.uDash.value=u.uAccent.value=u.uAtomicFlash.value=u.uAtomicGlow.value=0}
 async function prime(){
  for(const mat of [extractMat,blurMat,compMat]){
   passQuad.material=mat
   renderer.setRenderTarget(mat===compMat?null:bloomA)
   await renderer.compileAsync(passScene,postCam)
   await breathe()
  }
 }
 return {prime,hdrRT,reset,resize,pulse,setGrade,setAtomic,render,samples:()=>hdrRT.samples,setEnabled:v=>{enabled=v}}
}

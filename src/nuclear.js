// AETHERBOUND — Unified 5-Beat Nuclear-Level Staged Move & Transformation VFX Engine (V3).
// Adapts Atomic Finale's dark-soot-to-incandescent volumetric 3D FBM plumes, Fresnel shock-domes,
// Mach-stem rings, flaring pyroclastic/plasma columns, 6-beat Linn Divine Ascension transformation
// (3D Blender Armillary Cocoon + Sovereign Astrolabe Halo), and Vesper Phase 2/3 demonic transformations.
// Techniques adapted (MIT, read-only audit, zero LYGIA code): majidmanzarpour/threejs-game-skills
// (5-beat grammar, NaN-safe HDR GLSL), MengTo/Skills (buoyancy dark-soot FBM ramp), MasatoMakino (program cache).
const nuclear=(()=>{
 const root=group(scene)

 // Element IDs: 0=Solar, 1=Glacial, 2=Thunder, 3=Void, 4=Hellfire, 5=Seraph
 const ELEM_GLSL=`
  void elemPalette(float el, out vec3 crust, out vec3 mid, out vec3 hot, out vec3 rim){
   if(el<.5){
    crust=vec3(.045,.008,.006);mid=vec3(1.55,.38,.03);hot=vec3(2.45,1.72,.52);rim=vec3(.38,1.25,2.15);
   }else if(el<1.5){
    crust=vec3(.006,.024,.115);mid=vec3(.08,.86,1.78);hot=vec3(2.05,2.45,2.75);rim=vec3(.45,1.72,2.55);
   }else if(el<2.5){
    crust=vec3(.012,.008,.065);mid=vec3(.62,.16,1.88);hot=vec3(2.15,2.38,2.75);rim=vec3(.32,1.62,2.65);
   }else if(el<3.5){
    crust=vec3(.004,.002,.012);mid=vec3(.74,.10,1.75);hot=vec3(2.15,1.08,.30);rim=vec3(2.05,1.22,.38);
   }else if(el<4.5){
    crust=vec3(.012,.004,.014);mid=vec3(1.58,.16,.018);hot=vec3(2.35,1.18,.22);rim=vec3(1.95,.46,.08);
   }else{
    crust=vec3(.008,.032,.145);mid=vec3(.12,1.06,1.92);hot=vec3(2.35,1.74,.58);rim=vec3(2.15,1.58,.46);
   }
  }
 `

 // 1. POOLED 3D FBM VOLUMETRIC CAULIFLOWER PLUME (Atomic-Finale dark-crust-and-incandescent-fissure contrast)
 const plumeGeo=new T.SphereGeometry(1,28,20)
 const plumeBaseMat=new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.FrontSide,toneMapped:false,
  customProgramCacheKey:()=>'nuc-vol-plume',
  uniforms:{uTime:{value:0},uElem:{value:0},uHeat:{value:.65},uErode:{value:0},uAlpha:{value:0},uGain:{value:1}},
  vertexShader:`varying vec3 vN,vV,vP;varying float vCamFade;uniform float uTime,uHeat;
   ${vfxFbmGLSL}
   void main(){
    float rise=uTime*(2.1+1.1*uHeat);
    float d=vfbm(normal*3.1+vec3(0.,-rise,uTime*1.05));
    float disp=(d-.42)*(.30+.34*(1.-uHeat));
    vec3 pos=position*(1.+disp);
    vP=normal;
    vec4 mv=modelViewMatrix*vec4(pos,1.);
    vN=normalize(normalMatrix*normal+vec3(1e-5));
    vV=normalize(-mv.xyz+vec3(1e-5));
    vCamFade=smoothstep(4.2,10.5,-mv.z);
    gl_Position=projectionMatrix*mv;
   }`,
  fragmentShader:`varying vec3 vN,vV,vP;varying float vCamFade;
   uniform float uTime,uElem,uHeat,uErode,uAlpha,uGain;
   ${vfxFbmGLSL}
   ${ELEM_GLSL}
   void main(){
    if(vCamFade<.02)discard;
    vec3 crust,mid,hot,rim;elemPalette(uElem,crust,mid,hot,rim);
    float n1=vfbm(vP*3.6+vec3(uTime*.85,-uTime*2.7,uTime*.65));
    float n2=vfbm(vP*8.2+vec3(-uTime*1.9,uTime*1.6,0.));
    float fbm=n1*.66+n2*.34;
    float ridge=pow(max(.0001,fbm),1.38);
    float ndv=abs(dot(normalize(vN),normalize(vV)));
    float fres=pow(max(.0001,1.-ndv),2.5);
    float hotVal=clamp(ridge*1.16+uHeat*.42-.42,0.,1.);
    vec3 col=mix(crust,mid,smoothstep(.26,.62,hotVal));
    col=mix(col,hot,smoothstep(.66,.92,hotVal)*(.35+.65*uHeat));
    col+=rim*fres*(.24+.44*uHeat);
    float erodeMask=smoothstep(uErode,uErode+.32,fbm+ndv*.20);
    float edgeSoft=smoothstep(.04,.48,ndv);
    float a=clamp(edgeSoft*erodeMask*(.76+.24*smoothstep(.15,.65,hotVal))*uAlpha*vCamFade,0.,.92);
    if(a<.01)discard;
    gl_FragColor=vec4(col*uGain,a);
   }`
 })
 const plumes=Array.from({length:8},()=>{
  const m=new T.Mesh(plumeGeo,plumeBaseMat.clone())
  m.visible=false;m.frustumCulled=false;m.renderOrder=4;root.add(m)
  return {m,life:0,span:.7,maxR:6,el:0,live:false}
 })

 // 2. POOLED EXPANDING 3D SPHERICAL FRESNEL SHOCKWAVE DOME (razor glowing rim, clear interior, never a 2D flat ring!)
 const domeGeo=new T.SphereGeometry(1,32,22)
 const domeBaseMat=new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,toneMapped:false,
  customProgramCacheKey:()=>'nuc-shock-dome',
  uniforms:{uTime:{value:0},uElem:{value:0},uProg:{value:0},uAlpha:{value:0},uGain:{value:1}},
  vertexShader:`varying vec3 vN,vV,vP;varying float vCamFade;
   void main(){
    vP=position;vec4 mv=modelViewMatrix*vec4(position,1.);
    vN=normalize(normalMatrix*normal+vec3(1e-5));
    vV=normalize(-mv.xyz+vec3(1e-5));
    vCamFade=smoothstep(3.4,9.2,-mv.z);
    gl_Position=projectionMatrix*mv;
   }`,
  fragmentShader:`varying vec3 vN,vV,vP;varying float vCamFade;
   uniform float uTime,uElem,uProg,uAlpha,uGain;
   ${vfxFbmGLSL}
   ${ELEM_GLSL}
   void main(){
    if(vCamFade<.02)discard;
    vec3 crust,mid,hot,rim;elemPalette(uElem,crust,mid,hot,rim);
    float ndv=abs(dot(normalize(vN),normalize(vV)));
    float edge=pow(max(.0001,1.-ndv),6.4);
    float razor=pow(max(.0001,1.-ndv),14.5);
    float turb=vfbm(normalize(vP+vec3(1e-5))*5.2+vec3(0.,uTime*3.4,uTime*1.6));
    float belt=exp(-pow((abs(normalize(vP+vec3(1e-5)).y)-.05)/.28,2.))*.42+.58;
    vec3 col=mix(rim,mid,1.-uProg*.62);
    col=mix(col,hot,razor*.78);
    float a=clamp((edge*.22+razor*.96)*(.62+.52*turb)*belt*uAlpha*vCamFade,0.,.66);
    if(a<.01)discard;
    gl_FragColor=vec4(col*uGain,a);
   }`
 })
 const domes=Array.from({length:6},()=>{
  const m=new T.Mesh(domeGeo,domeBaseMat.clone())
  m.visible=false;m.frustumCulled=false;m.renderOrder=6;root.add(m)
  return {m,life:0,span:.6,maxR:12,el:0,live:false}
 })

 // 3. POOLED LAYERED MACH-STEM EQUATORIAL BLAST RINGS (strictly grounded/distant — never flat 2D lens sticker!)
 const ringGeo=new T.PlaneGeometry(2,2,1,1)
 const ringBaseMat=new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,toneMapped:false,
  customProgramCacheKey:()=>'nuc-blast-disc',
  uniforms:{uTime:{value:0},uElem:{value:0},uProg:{value:0},uAlpha:{value:0},uGain:{value:1}},
  vertexShader:`varying vec2 vUv;varying float vCamFade;
   void main(){
    vUv=uv;vec4 mv=modelViewMatrix*vec4(position,1.);
    vCamFade=smoothstep(6.2,13.0,-mv.z);
    gl_Position=projectionMatrix*mv;
   }`,
  fragmentShader:`varying vec2 vUv;varying float vCamFade;
   uniform float uTime,uElem,uProg,uAlpha,uGain;
   ${vfxFbmGLSL}
   ${ELEM_GLSL}
   void main(){
    if(vCamFade<.02)discard;
    vec3 crust,mid,hot,rim;elemPalette(uElem,crust,mid,hot,rim);
    vec2 p=vUv*2.-1.;float r=length(p),ang=atan(p.y,p.x);
    if(r>1.)discard;
    float turb=vfbm(vec3(cos(ang)*3.4,sin(ang)*3.4,uTime*3.2+r*4.2));
    float lead=exp(-pow((r-.78)/.072,2.));
    float trail=exp(-pow((r-.54)/.11,2.))*.46;
    vec3 col=mix(mid,hot,lead*.72)+rim*trail*.52;
    float a=clamp((lead*1.02+trail)*(.58+.56*turb)*smoothstep(1.,.86,r)*uAlpha*vCamFade,0.,.78);
    if(a<.01)discard;
    gl_FragColor=vec4(col*uGain,a);
   }`
 })
 const rings=Array.from({length:10},()=>{
  const m=new T.Mesh(ringGeo,ringBaseMat.clone())
  m.visible=false;m.frustumCulled=false;m.renderOrder=5;root.add(m)
  return {m,life:0,span:.5,maxR:14,el:0,live:false}
 })

 // 4. POOLED VOLUMETRIC 3D FBM RISING ENERGY / PYROCLASTIC COLUMNS
 const colGeo=new T.CylinderGeometry(.55,1.0,1,24,14,true)
 colGeo.translate(0,.5,0)
 const colBaseMat=new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false,
  customProgramCacheKey:()=>'nuc-vol-col',
  uniforms:{uTime:{value:0},uElem:{value:0},uHeat:{value:.66},uErode:{value:0},uAlpha:{value:0},uGain:{value:1}},
  vertexShader:`varying vec2 vUv;varying vec3 vN,vV,vP;varying float vCamFade;uniform float uTime;
   ${vfxFbmGLSL}
   void main(){
    vUv=uv;
    float ang=atan(position.z,position.x);
    float n=vfbm(vec3(cos(ang)*2.4,uv.y*4.2-uTime*3.8,sin(ang)*2.4));
    float flare=1.+.30*pow(uv.y,2.1)+.24*(1.-smoothstep(0.,.22,uv.y))+(n-.46)*.34;
    vec3 pos=vec3(position.x*flare,position.y,position.z*flare);
    vP=pos;
    vec4 mv=modelViewMatrix*vec4(pos,1.);
    vN=normalize(normalMatrix*normal+vec3(1e-5));
    vV=normalize(-mv.xyz+vec3(1e-5));
    vCamFade=smoothstep(7.5,15.0,-mv.z);
    gl_Position=projectionMatrix*mv;
   }`,
  fragmentShader:`varying vec2 vUv;varying vec3 vN,vV,vP;varying float vCamFade;
   uniform float uTime,uElem,uHeat,uErode,uAlpha,uGain;
   ${vfxFbmGLSL}
   ${ELEM_GLSL}
   void main(){
    if(vCamFade<.02)discard;
    vec3 crust,mid,hot,rim;elemPalette(uElem,crust,mid,hot,rim);
    float ang=atan(vP.z,vP.x);
    float n1=vfbm(vec3(cos(ang+vUv.y*3.2)*2.3,vUv.y*5.2-uTime*4.4,sin(ang+vUv.y*3.2)*2.3));
    float n2=vfbm(vec3(cos(ang*2.)*4.2,vUv.y*9.0-uTime*6.2,sin(ang*2.)*4.2));
    float n=n1*.68+n2*.32;
    float ridge=pow(max(.0001,n),1.42);
    float ndv=abs(dot(normalize(vN),normalize(vV)));
    float vFade=smoothstep(0.,.14,vUv.y)*smoothstep(1.,.80,vUv.y);
    float hotVal=clamp(ridge*1.18+uHeat*.40+(1.-vUv.y)*.18-.42,0.,1.);
    vec3 col=mix(crust,mid,smoothstep(.28,.62,hotVal));
    col=mix(col,hot,smoothstep(.66,.92,hotVal)*(.35+.65*uHeat));
    col+=rim*pow(max(.0001,1.-ndv),2.6)*uHeat*.46;
    float erodeMask=smoothstep(uErode,uErode+.32,n+.18);
    float a=clamp(smoothstep(.04,.48,ndv)*vFade*erodeMask*uAlpha*vCamFade,0.,.90);
    if(a<.01)discard;
    gl_FragColor=vec4(col*uGain,a);
   }`
 })
 const columns=Array.from({length:4},()=>{
  const m=new T.Mesh(colGeo,colBaseMat.clone())
  m.visible=false;m.frustumCulled=false;m.renderOrder=3;root.add(m)
  return {m,life:0,span:.95,rad:3.2,h:18,el:0,live:false}
 })

 // 5. SCULPTED BLENDER 4.2.9 LTS HERO CENTERPIECE BATCHES (distant/target-anchored)
 const crownMat=new T.ShaderMaterial({
  side:T.DoubleSide,transparent:true,depthWrite:true,toneMapped:false,
  customProgramCacheKey:()=>'nuc-blender-crown',
  uniforms:{uTime:{value:0},uGain:{value:1}},
  vertexShader:`varying vec2 vUv;varying vec3 vN,vV,vP,vTint;varying float vCamFade;
   void main(){
    vUv=uv;vP=position;vTint=instanceColor;
    vec4 mv=modelViewMatrix*instanceMatrix*vec4(position,1.);
    vN=normalize(normalMatrix*mat3(instanceMatrix)*normal+vec3(1e-5));
    vV=normalize(-mv.xyz+vec3(1e-5));
    vCamFade=smoothstep(6.2,13.5,-mv.z);
    gl_Position=projectionMatrix*mv;
   }`,
  fragmentShader:`varying vec2 vUv;varying vec3 vN,vV,vP,vTint;varying float vCamFade;
   uniform float uTime,uGain;
   ${vfxFbmGLSL}
   void main(){
    if(vCamFade<.04)discard;
    vec3 N=normalize(vN),V=normalize(vV);
    float ndv=abs(dot(N,V)),fres=pow(max(.0001,1.-ndv),2.6);
    float spec=pow(max(.0001,abs(dot(N,normalize(vec3(.38,.72,.58))))),12.);
    float n=vfbm(vP*2.4+vec3(uTime*1.6,-uTime*2.4,uTime*.8));
    float veins=smoothstep(.60,.88,n+vUv.y*.22);
    vec3 dark=vTint*.055+vec3(.014,.010,.028);
    vec3 mid=vTint*.88;
    vec3 hi=mix(vTint*1.58,vec3(2.25,1.88,1.12),.34);
    vec3 col=mix(dark,mid,smoothstep(.16,.84,ndv*.42+veins*.58));
    col=mix(col,hi,pow(max(.0001,veins),2.0)*.52+fres*.64+spec*.46);
    gl_FragColor=vec4(col*uGain,vCamFade);
   }`
 })

 // 6. STAGED LINN TRANSFORMATION MESHS (3D Armillary Cocoon + 3D Sovereign Astrolabe Halo)
 const transMat=new T.ShaderMaterial({
  side:T.DoubleSide,transparent:true,depthWrite:false,toneMapped:false,
  customProgramCacheKey:()=>'nuc-sovereign-trans',
  uniforms:{uTime:{value:0},uAlpha:{value:0},uErode:{value:0},uGain:{value:1}},
  vertexShader:`varying vec2 vUv;varying vec3 vN,vV,vP;varying float vCamFade;
   void main(){
    vUv=vec2(uv.x,1.-uv.y);vP=position;
    vec4 mv=modelViewMatrix*vec4(position,1.);
    vN=normalize(normalMatrix*normal+vec3(1e-5));
    vV=normalize(-mv.xyz+vec3(1e-5));
    vCamFade=smoothstep(1.8,4.4,-mv.z);
    gl_Position=projectionMatrix*mv;
   }`,
  fragmentShader:`varying vec2 vUv;varying vec3 vN,vV,vP;varying float vCamFade;
   uniform float uTime,uAlpha,uErode,uGain;
   ${vfxFbmGLSL}
   void main(){
    if(vCamFade<.02||uAlpha<.01)discard;
    vec3 N=normalize(vN),V=normalize(vV);
    float ndv=abs(dot(N,V)),fres=pow(max(.0001,1.-ndv),2.2);
    float spec=pow(max(.0001,abs(dot(N,normalize(vec3(.35,.75,.55))))),12.);
    float n=vfbm(vP*2.6+vec3(uTime*1.8,-uTime*2.8,uTime*1.1));
    float isCrystal=smoothstep(.34,.42,vUv.y);
    // Forged antique celestial dark-bronze-gold armillary rings + deep royal-sapphire crystal spires (zero flat yellow!)
    float sharpFres=pow(max(.0001,1.-ndv),3.2);
    vec3 gold=mix(vec3(.045,.012,.002),vec3(.88,.42,.06),smoothstep(.12,.88,ndv))+vec3(1.75,1.28,.48)*(spec*.72+sharpFres*.52);
    vec3 crys=mix(vec3(.006,.042,.26),vec3(.08,.62,1.38),smoothstep(.16,.86,ndv*.48+n*.52))+vec3(1.45,1.85,2.35)*(sharpFres*.76+spec*.58);
    vec3 col=mix(gold,crys,isCrystal);
    float erode=smoothstep(uErode,uErode+.32,n+.34);
    float a=clamp(erode*uAlpha*vCamFade*(.46+.48*sharpFres+.34*(1.-isCrystal)),0.,.90);
    if(a<.01)discard;
    gl_FragColor=vec4(col*uGain,a);
   }`
 })
 const cocoonMesh=new T.Mesh(getGlbGeo(GLB.vfx,'VFX_AscensionCocoon')||new T.IcosahedronGeometry(1.6,1),transMat.clone())
 cocoonMesh.visible=false;cocoonMesh.frustumCulled=false;cocoonMesh.renderOrder=7;root.add(cocoonMesh)
 const sovereignMesh=new T.Mesh(getGlbGeo(GLB.vfx,'VFX_SovereignHalo')||new T.TorusGeometry(1.5,.08,8,32),transMat.clone())
 sovereignMesh.visible=false;sovereignMesh.frustumCulled=false;sovereignMesh.renderOrder=5;root.add(sovereignMesh)

 const tone=new T.Color(),brush=new T.Object3D()
 function mkCrown(name,n,fb){
  const m=new T.InstancedMesh(getGlbGeo(GLB.vfx,name)||fb,crownMat,n)
  m.frustumCulled=false;m.setColorAt(0,tone)
  m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.instanceColor.setUsage(T.DynamicDrawUsage)
  m.count=0;root.add(m);return m
 }
 const glacierCrown=mkCrown('VFX_GlacierCathedral',18,new T.ConeGeometry(1.5,3,6))
 const hellfireCrown=mkCrown('VFX_HellfireCrown',20,new T.ConeGeometry(1.5,3,6))
 const riftCrown=mkCrown('VFX_DimensionalRift',20,new T.TorusGeometry(1.3,.2,6,20))
 const seraphCrown=mkCrown('VFX_SeraphSpire',24,new T.OctahedronGeometry(1.2,0))
 const crownBatches=[glacierCrown,hellfireCrown,riftCrown,seraphCrown]

 function putCrown(batch,pos,quat,sx,sy,sz,hex){
  if(batch.count>=batch.instanceMatrix.count)return
  brush.position.copy(pos);brush.quaternion.copy(quat);brush.scale.set(sx,sy,sz);brush.updateMatrix()
  batch.setMatrixAt(batch.count,brush.matrix);batch.setColorAt(batch.count++,tone.setHex(hex))
 }

 const bursts=Array.from({length:12},()=>({life:0,span:.7,pos:V(),el:0,scale:1,kind:'seraph'}))
 let ascRevealTimer=0,ascRevealDone=false

 function spawnPlume(pos,el,maxR,span=.72){
  const s=plumes.find(p=>p.life<=0&&!p.live)||plumes[0]
  s.life=s.span=span;s.maxR=maxR;s.el=el;s.live=false
  s.m.position.set(pos[0],pos[1],pos[2]);s.m.visible=true
  return s
 }
 function spawnDome(pos,el,maxR,span=.54){
  const s=domes.find(d=>d.life<=0&&!d.live)||domes[0]
  s.life=s.span=span;s.maxR=maxR;s.el=el;s.live=false
  s.m.position.set(pos[0],pos[1],pos[2]);s.m.visible=true
  return s
 }
 function spawnRing(pos,el,maxR,span=.50,tiltX=-PI/2,tiltZ=0){
  const s=rings.find(r=>r.life<=0&&!r.live)||rings[0]
  s.life=s.span=span;s.maxR=maxR;s.el=el;s.live=false
  s.m.position.set(pos[0],pos[1],pos[2])
  s.m.rotation.set(tiltX,0,tiltZ);s.m.visible=true
  return s
 }
 function spawnCol(pos,el,rad,h,span=.86){
  const s=columns.find(c=>c.life<=0&&!c.live)||columns[0]
  s.life=s.span=span;s.rad=rad;s.h=h;s.el=el;s.live=false
  s.m.position.set(pos[0],pos[1],pos[2]);s.m.visible=true
  return s
 }
 function spawnCrownBurst(pos,el,scale,kind,span=.70){
  const b=bursts.find(x=>x.life<=0)||bursts[0]
  b.life=b.span=span;b.pos.set(pos[0],pos[1],pos[2]);b.el=el;b.scale=scale;b.kind=kind
 }

 // Event-driven 5-Beat Nuclear Detonations called from effect(e, pos) in src/main.js
 function trigger(e,pos){
  const p=pos||[0,10,0]
  const low=detailLevel===0?.72:1
  if(e==='heaven'||e==='perfectRend'||e==='fracture'){
   const el=e==='perfectRend'||e==='heaven'?0:5
   spawnPlume(p,el,5.4*low,.62);spawnDome(p,el,10.5*low,.46)
   spawnRing(p,el,12.0*low,.44,-PI/2+.32,.22)
   spawnCrownBurst(p,el,1.25,'seraph',.56)
  }else if(e==='nova'||e==='tempest'||e==='sync'){
   const big=e==='tempest'||e==='sync'
   spawnPlume(p,0,(big?9.4:7.2)*low,big?.92:.76)
   spawnDome(p,0,(big?19.0:14.0)*low,big?.64:.52)
   spawnRing(p,0,(big?21.5:16.0)*low,.58,-PI/2,0)
   if(big)spawnCol([p[0],p[1]-3,p[2]],0,3.8*low,21*low,.96)
   spawnCrownBurst(p,0,big?1.85:1.35,'seraph',.80)
  }else if(e==='frostHit'||e==='shatterstorm'||e==='convergence'){
   const big=e!=='frostHit'
   spawnPlume(p,1,(big?8.4:5.2)*low,big?.88:.62)
   spawnDome(p,big?2:1,(big?17.5:10.8)*low,big?.62:.46)
   spawnRing(p,1,(big?19.0:11.5)*low,.56,-PI/2+.22,0)
   if(big)spawnCol([p[0],p[1]-4,p[2]],1,3.6*low,23*low,.94)
   spawnCrownBurst(p,1,big?1.85:1.25,'glacier',.82)
  }else if(e==='thunderfall'){
   spawnPlume(p,2,7.0*low,.76);spawnDome(p,2,15.5*low,.54)
   spawnRing(p,2,17.5*low,.52,-PI/2,0)
   spawnCol([p[0],p[1]-2,p[2]],2,3.4*low,27*low,.84)
   spawnCrownBurst(p,2,1.65,'rift',.72)
  }else if(e==='bladeHit'||e==='bladeExecHit'||e==='execution'||e==='divineCounter'){
   const big=e!=='bladeHit'
   spawnPlume(p,big?0:5,(big?7.0:5.0)*low,.66)
   spawnDome(p,big?0:5,(big?15.0:10.8)*low,.50)
   spawnRing(p,5,(big?16.5:12.0)*low,.48,.42,.65)
   spawnCrownBurst(p,big?0:5,big?1.65:1.2,'rift',.66)
   if(big)spawnCrownBurst(p,0,1.35,'seraph',.62)
  }else if(e==='shieldUp'){
   spawnDome(p,0,5.6*low,.32)
  }else if(e==='dash'){
   spawnDome(p,5,5.0*low,.28)
  }else if(e==='parry'||e==='perfect'){
   spawnDome(p,0,9.5*low,.44);spawnPlume(p,5,3.2*low,.44)
   spawnCrownBurst(p,0,1.15,'rift',.50)
  }else if(e==='voidRift'||e==='cosmicCollapse'){
   const big=e==='cosmicCollapse'
   spawnPlume(p,3,(big?9.4:5.4)*low,big?.96:.65)
   spawnDome(p,3,(big?19.5:12.0)*low,big?.66:.48)
   spawnRing(p,3,(big?21.5:13.0)*low,.58,-PI/2+.26,.18)
   if(big)spawnCol([p[0],p[1]-5,p[2]],3,4.0*low,23*low,.96)
   spawnCrownBurst(p,3,big?1.95:1.3,'rift',.86)
  }else if(e==='ascendStart'){
   // Begin 6-beat 3D transformation (Armillary Cocoon -> Spherical Fresnel Reveal -> Sovereign Halo!)
   ascRevealTimer=.001;ascRevealDone=false
  }else if(e==='beamStart'||e==='judgement'){
   const target=e==='beamStart'?focus(g):p
   // Directional back-blast behind Vesper (zero camera-blocking soap bubble!)
   spawnPlume(target,0,6.2*low,.84)
   spawnRing([target[0],target[1]-1.5,target[2]],0,18.5*low,.58,-PI/2,0)
   spawnCol([target[0],target[1]-4,target[2]],0,3.6*low,24*low,.90)
   spawnCrownBurst(target,0,1.75,'seraph',.82)
  }else if(e==='clashStart'||e==='clashWin'||e==='clashLost'){
   const el=e==='clashLost'?4:0
   spawnPlume(p,el,7.8*low,.82);spawnDome(p,el,16.5*low,.58)
   spawnRing(p,el,18.5*low,.54,-PI/2+.3,0)
   spawnCrownBurst(p,el,1.65,el===4?'hellfire':'seraph',.74)
  }else if(e==='impact'||e==='eruption'||e==='phase'||e==='break'||e==='stagger'){
   const el=e==='stagger'||e==='break'?5:4
   const big=e==='eruption'||e==='phase'||e==='break'
   spawnPlume(p,el,(big?9.0:5.8)*low,big?.94:.68)
   spawnDome(p,el,(big?18.5:12.0)*low,big?.64:.48)
   spawnRing(p,el,(big?21.0:14.0)*low,.56,-PI/2,0)
   if(big)spawnCol([p[0],p[1]-4,p[2]],el,4.2*low,24*low,.96)
   spawnCrownBurst(p,el,big?1.75:1.15,el===4?'hellfire':'seraph',.82)
  }
 }

 function livePlume(pos,el,r,heat,erode,alpha,t,gn){
  const s=plumes.find(p=>p.life<=0&&!p.live)
  if(!s)return
  s.live=true;s.m.visible=true;s.m.position.set(pos[0],pos[1],pos[2]);s.m.scale.setScalar(r)
  const u=s.m.material.uniforms
  u.uTime.value=t;u.uElem.value=el;u.uHeat.value=heat;u.uErode.value=erode;u.uAlpha.value=alpha;u.uGain.value=gn
 }
 function liveDome(pos,el,r,prog,alpha,t,gn){
  const s=domes.find(d=>d.life<=0&&!d.live)
  if(!s)return
  s.live=true;s.m.visible=true;s.m.position.set(pos[0],pos[1],pos[2]);s.m.scale.setScalar(r)
  const u=s.m.material.uniforms
  u.uTime.value=t;u.uElem.value=el;u.uProg.value=prog;u.uAlpha.value=alpha;u.uGain.value=gn
 }
 function liveRing(pos,el,r,prog,alpha,rx,ry,rz,t,gn){
  const s=rings.find(x=>x.life<=0&&!x.live)
  if(!s)return
  s.live=true;s.m.visible=true;s.m.position.set(pos[0],pos[1],pos[2]);s.m.rotation.set(rx,ry,rz);s.m.scale.setScalar(r)
  const u=s.m.material.uniforms
  u.uTime.value=t;u.uElem.value=el;u.uProg.value=prog;u.uAlpha.value=alpha;u.uGain.value=gn
 }
 function liveCol(pos,el,rad,h,heat,alpha,t,gn){
  const s=columns.find(c=>c.life<=0&&!c.live)
  if(!s)return
  s.live=true;s.m.visible=true;s.m.position.set(pos[0],pos[1],pos[2]);s.m.scale.set(rad,h,rad)
  const u=s.m.material.uniforms
  u.uTime.value=t;u.uElem.value=el;u.uHeat.value=heat;u.uErode.value=.08;u.uAlpha.value=alpha;u.uGain.value=gn
 }

 const _q=new T.Quaternion(),_q2=new T.Quaternion(),_e=new T.Euler(),_pos=V(),_dir=V(),_fwd=V()
 const elHex=[0xff9a20,0x38d0ff,0x945eff,0xa83eff,0xf0300c,0x40dcff]
 function camDist(x,y,z){return Math.hypot(x-camera.position.x,y-camera.position.y,z-camera.position.z)}

 function update(dt,t,g){
  for(const b of crownBatches)b.count=0
  const gn=$('flashes').checked?.62:1
  crownMat.uniforms.uTime.value=t;crownMat.uniforms.uGain.value=gn
  cocoonMesh.visible=false;sovereignMesh.visible=false

  for(const arr of [plumes,domes,rings,columns])for(const s of arr){if(s.live){s.live=false;s.m.visible=false}}

  // 1. Advance 5-beat timed volumetric detonations
  for(const s of plumes){
   if(s.life<=0)continue
   s.life=max(0,s.life-dt)
   const f=1-s.life/s.span
   const grow=f<.10?(.42-.16*(f/.10)):(.26+.74*(1-Math.pow(1-min(1,(f-.10)/.58),3.2)))
   const sc=s.maxR*grow
   s.m.scale.set(sc*(1+.16*sin(f*PI)),sc*(.92+.28*f),sc*(1+.16*cos(f*PI)))
   s.m.rotation.y=t*1.2+f*2.4
   const u=s.m.material.uniforms
   u.uTime.value=t;u.uElem.value=s.el
   u.uHeat.value=max(0,.78-f*1.12)
   u.uErode.value=f>.45?(f-.45)/.55*.88:0
   u.uAlpha.value=min(1,f*14)*max(0,1-Math.pow(max(0,(f-.62)/.38),1.6))
   u.uGain.value=gn;s.m.visible=s.life>0
  }
  for(const s of domes){
   if(s.life<=0)continue
   s.life=max(0,s.life-dt)
   const f=1-s.life/s.span
   const r=.8+s.maxR*(1-Math.pow(1-f,2.8))
   s.m.scale.setScalar(r)
   const u=s.m.material.uniforms
   u.uTime.value=t;u.uElem.value=s.el;u.uProg.value=f
   u.uAlpha.value=min(1,f*16)*Math.pow(1-f,1.45)
   u.uGain.value=gn;s.m.visible=s.life>0
  }
  for(const s of rings){
   if(s.life<=0)continue
   s.life=max(0,s.life-dt)
   const f=1-s.life/s.span
   s.m.scale.setScalar(1.2+s.maxR*(1-Math.pow(1-f,2.6)))
   const u=s.m.material.uniforms
   u.uTime.value=t;u.uElem.value=s.el;u.uProg.value=f
   u.uAlpha.value=min(1,f*18)*Math.pow(1-f,1.5)
   u.uGain.value=gn;s.m.visible=s.life>0
  }
  for(const s of columns){
   if(s.life<=0)continue
   s.life=max(0,s.life-dt)
   const f=1-s.life/s.span
   const rise=1-Math.pow(1-min(1,f*2.2),2.5)
   const rad=s.rad*(.72+.48*f)
   s.m.scale.set(rad,s.h*rise,rad)
   const u=s.m.material.uniforms
   u.uTime.value=t;u.uElem.value=s.el
   u.uHeat.value=max(0,.76-f*1.02)
   u.uErode.value=f>.48?(f-.48)/.52*.85:0
   u.uAlpha.value=min(1,f*12)*max(0,1-Math.pow(max(0,(f-.64)/.36),1.6))
   u.uGain.value=gn;s.m.visible=s.life>0
  }
  for(const b of bursts){
   if(b.life<=0)continue
   b.life=max(0,b.life-dt)
   const f=1-b.life/b.span
   const grow=sin(min(1,f*2.2)*PI*.5)*(1-Math.pow(max(0,(f-.58)/.42),2))
   const sc=b.scale*(.42+.85*grow)
   if(sc<.04||camDist(b.pos.x,b.pos.y,b.pos.z)<9.5)continue
   const batch=b.kind==='glacier'?glacierCrown:b.kind==='hellfire'?hellfireCrown:b.kind==='rift'?riftCrown:seraphCrown
   _q.copy(camera.quaternion)
   if(b.kind==='glacier'||b.kind==='hellfire')_q.setFromEuler(_e.set(0,t*1.2+f*2.2,0))
   else _q.multiply(_q2.setFromEuler(_e.set(0,0,f*2.8)))
   putCrown(batch,b.pos,_q,sc,sc,sc,elHex[b.el])
  }

  // 2. Continuous Nuclear-Level Staged Volumetrics & Transformations across ALL 43 moves
  if(mode==='play'&&!g.end){
   const bossFocus=focus(g),bossCore=core(g)
   _fwd.set(-sin(g.heading),0,-cos(g.heading))

   // Active projectiles: Starfire stage 3/4 sonic wake, Solar Nova dark-crust coronal fireball, Glacial Cryo-Plume
   for(let i=0;i<g.shots.length;i++){
    const b=g.shots[i],sh=pool[i]
    const cd=camDist(sh.position.x,sh.position.y,sh.position.z)
    if(b.kind==='star'&&b.stage>=3&&cd>9.2){
     liveRing([sh.position.x,sh.position.y,sh.position.z],b.stage===4?0:2,b.stage===4?3.2:2.1,.28,.62,camera.rotation.x,camera.rotation.y,t*5,t,gn)
    }else if(b.kind==='nova'){
     const p=[sh.position.x,sh.position.y,sh.position.z]
     liveDome(p,0,4.8,.22,.74,t,gn)
     livePlume(p,0,2.8,.68,.04,.84,t,gn)
     if(cd>9.5){
      liveRing(p,0,5.2,(t*2.6)%1,.78,camera.rotation.x,camera.rotation.y,t*4,t,gn)
      putCrown(seraphCrown,sh.position,camera.quaternion,1.08,1.08,1.08,0xffaa28)
     }
    }else if(b.kind==='frost'){
     const p=[sh.position.x,sh.position.y,sh.position.z]
     livePlume(p,1,2.8,.64,.10,.74,t,gn)
     liveDome(p,1,4.8,.30,.72,t,gn)
     if(cd>9.5)putCrown(glacierCrown,sh.position,sh.quaternion,.98,.98,.98,0x44d8ff)
    }
   }

   // Void Rift sculpted Blender DimensionalRift fracture frame + dark event-horizon FBM core + lensing dome!
   if(g.voidRift&&g.voidRift.life>0){
    const vp=g.voidRift.p,sc=min(1,g.voidRift.life/.5)*min(1,(5.5-g.voidRift.life)/.3+.2)
    liveDome(vp,3,7.2*sc,.34,.68*sc,t,gn)
    livePlume(vp,3,3.8*sc,.56,.14,.76*sc,t,gn)
    _pos.set(...vp);_q.copy(camera.quaternion).multiply(_q2.setFromEuler(_e.set(0,0,-t*1.4)))
    putCrown(riftCrown,_pos,_q,2.55*sc,2.55*sc,1.6*sc,0xa83cff)
   }
   // Frosted Vesper colossal Blender GlacierCathedral crystal prison
   if(g.frosted>0){
    const sc=min(1,g.frosted*2.5)
    _pos.set(...bossFocus);_pos.y-=1.6;_q.setFromEuler(_e.set(0,t*.5,0))
    putCrown(glacierCrown,_pos,_q,2.05*sc,2.05*sc,2.05*sc,0x3ed4ff)
    livePlume(bossFocus,1,4.8*sc,.58,.18,.58*sc,t,gn)
   }

   // STAGED 6-BEAT LINN DIVINE ASCENSION TRANSFORMATION (Zero 2D flat rings! Zero duplicate wings!)
   const wingFly=flightRig.stats().fly
   if(g.ascension>0||g.beamTime>0||wingFly>.02){
    if(ascRevealTimer>0){
     ascRevealTimer+=dt
     // Beat 2 (0.00-0.44s): Spinning 3D sculpted Blender Armillary Cocoon wrapping Linn before shockwave shatter!
     if(ascRevealTimer<.48){
      const cu=ascRevealTimer/.48
      const impl=cu<.65?(.66+.26*sin(cu/.65*PI)):(.92+(cu-.65)/.35*1.12)
      cocoonMesh.visible=true
      cocoonMesh.position.set(g.x,g.y+1.25,g.z)
      cocoonMesh.rotation.set(t*2.6,t*4.2,-t*3.1)
      cocoonMesh.scale.setScalar(impl)
      const cuU=cocoonMesh.material.uniforms
      cuU.uTime.value=t;cuU.uGain.value=gn
      cuU.uAlpha.value=(cu<.65?min(1,cu*5):max(0,1-(cu-.65)/.35))*.76
      cuU.uErode.value=cu>.62?(cu-.62)/.38*.85:0
     }
     // Beat 3 (0.32s): Cocoon shatters cleanly into sharp horizontal Mach shock-ring (ZERO opaque soap-bubble sphere over Linn!)
     if(ascRevealTimer>=.32&&!ascRevealDone){
      ascRevealDone=true
      spawnRing([g.x,g.y+1.1,g.z],5,16.5,.56,-PI/2,0)
      spawnRing([g.x,g.y+1.3,g.z],0,11.5,.44,-PI/2+.22,.16)
     }
     if(ascRevealTimer>1.2)ascRevealTimer=0
    }
    // Beat 4 (Seraphim Sovereign Evolved Form): Legacy circular sovereignMesh ring retired!
    // Linn's new sculpted Blender VFX_SeraphCrown + VFX_SeraphPauldrons + VFX_SovereignSpear + huge original 5/5 wings
    // carry her angelic Sovereign silhouette cleanly with ZERO flat yellow bullseye circle!
    sovereignMesh.visible=false
    // Beat 5: Solar Judgement Cataclysmic Directional Supernova BACK-BLAST behind Vesper!
    // ZERO giant translucent soap-bubble dome or flat billboard ring covering Vesper & beam!
    if(g.beamTime>0){
     const ba=min(1,g.beamTime/.25)
     const dx=bossFocus[0]-g.x,dy=bossFocus[1]-(g.y+1.3),dz=bossFocus[2]-g.z,dl=Math.hypot(dx,dy,dz)||1
     const bx=dx/dl,by=dy/dl,bz=dz/dl
     const backA=[bossFocus[0]+bx*4.6,bossFocus[1]+by*2.8,bossFocus[2]+bz*4.6]
     const backB=[bossFocus[0]+bx*8.2,bossFocus[1]+7.8,bossFocus[2]+bz*8.2]
     livePlume(backA,0,5.6*ba,.74,.04,.90*ba,t,gn)
     livePlume(backB,0,5.2*ba,.44,.10,.86*ba,t,gn)
     liveCol([backA[0],bossFocus[1]-4.5,backA[2]],0,3.6*ba,25*ba,.62,.88*ba,t,gn)
     liveRing([bossFocus[0],bossFocus[1]-1.2,bossFocus[2]],0,14.5*ba,(t*2.8)%1,.82*ba,-PI/2,0,t*4,t,gn)
     liveRing([bossFocus[0],bossFocus[1]+.8,bossFocus[2]],5,10.5*ba,(t*3.6+.5)%1,.68*ba,-PI/2+.22,0,-t*3.2,t,gn)
     _pos.set(...backA)
     putCrown(seraphCrown,_pos,camera.quaternion,1.45*ba,1.45*ba,1.15*ba,0xffb428)
    }
   }else{ascRevealTimer=0;ascRevealDone=false}

   // VESPER PHASE 2 (WORLDBREAKER) & PHASE 3 (TOTAL ECLIPSE OVERLORD) DEMONIC TRANSFORMATIONS!
   if(g.phase>=1&&!g.finish){
    const ph3=g.phase===2
    const tx=g.transition>0?sin(min(1,g.transition)*PI):0
    if(tx>.05){
     liveDome(bossCore,4,15.5*tx,1-tx,.76*tx,t,gn)
     liveCol([bossCore[0],bossCore[1]-6,bossCore[2]],4,4.4*tx,26*tx,.70,.84*tx,t,gn)
    }
    // Persistent sculpted demonic halo & deep volcanic aura BEHIND Vesper's horned silhouette (never obscures face/chest!)
    const bdx=bossCore[0]-g.x,bdz=bossCore[2]-g.z,bdl=Math.hypot(bdx,bdz)||1,bnx=bdx/bdl,bnz=bdz/bdl
    if(ph3){
     _pos.set(bossCore[0]+bnx*4.4,bossCore[1]+4.2,bossCore[2]+bnz*4.4)
     putCrown(hellfireCrown,_pos,_q2.setFromEuler(_e.set(.38,t*.82,0)),3.15,2.55,3.15,0xc41c06)
     liveCol([bossCore[0]+bnx*6.8,bossCore[1]-7.5,bossCore[2]+bnz*6.8],4,4.2,23,.36,.72,t,gn)
    }else{
     _pos.set(bossCore[0]+bnx*4.2,bossCore[1]+3.1,bossCore[2]+bnz*4.2)
     putCrown(riftCrown,_pos,_q2.setFromEuler(_e.set(.14,Math.atan2(-bnx,-bnz),-t*.85)),3.65,3.65,1.45,0x9224ff)
     liveCol([bossCore[0]+bnx*6.8,bossCore[1]-6.5,bossCore[2]+bnz*6.8],3,3.2,20,.34,.62,t,gn)
    }
   }

   // Final Seal & Final Blow converging nuclear sealing halo
   if(g.finish>0){
    const sc=limit(g.finish*2.2,0,1)
    liveDome(bossFocus,0,9.8*sc,1-sc,.76*sc,t,gn)
    livePlume(bossFocus,5,5.4*sc,.72,.08,.76*sc,t,gn)
    _pos.set(...bossFocus)
    putCrown(riftCrown,_pos,camera.quaternion,2.7*sc,2.7*sc,1.6*sc,0xffc448)
   }
   // Power Collision nuclear beam-struggle sphere
   if(g.clash){
    const cp=g.clash.p
    liveDome(cp,0,8.2+sin(t*14)*.8,.30,.80,t,gn)
    livePlume(cp,4,4.2,.72,.06,.78,t,gn)
    liveRing(cp,5,10.2,(t*3)%1,.86,camera.rotation.x,camera.rotation.y,t*4,t,gn)
    _pos.set(...cp)
    putCrown(seraphCrown,_pos,camera.quaternion,1.55,1.55,1.2,0xffc848)
    putCrown(hellfireCrown,_pos,_q2.setFromEuler(_e.set(PI*.5,t*3,0)),1.35,1.35,1.35,0xe8320c)
   }

   // Vesper active attacks & telegraphs: FULL nuclear dark-crust volcanic depth, strictly camera-safe!
   if(g.warn==='fan'||g.warn==='claw'||g.warn==='dive'||g.evade>0||g.evadeWarning>0){
    const u=g.warn?limit(1-g.next/1.48,0,1):.88
    const sc=1.05+u*.85,el=g.evade>0||g.evadeWarning>0?3:4,isClaw=g.warn==='claw'
    livePlume(bossCore,el,(isClaw?3.4:4.2)*u,.66,.10,.72*u,t,gn)
    liveDome(bossCore,el,(isClaw?6.8:8.8)*u,u,.58*u,t,gn)
    liveRing(bossCore,el,(isClaw?6.0:9.2)*u,u,.70*u,camera.rotation.x,camera.rotation.y,t*3,t,gn)
    _pos.set(...bossCore);_pos.y-=1.3
    putCrown(el===3?riftCrown:hellfireCrown,_pos,_q2.setFromEuler(_e.set(0,t*1.8,0)),sc,sc,sc,el===3?0xa83cff:0xe8300c)
   }
   if(g.dive>0&&g.lock){
    const u=limit((1.55-g.dive)/.775,0,1),k=sin(u*PI)
    livePlume([bossCore[0],bossCore[1]-.8,bossCore[2]],4,4.8*k,.68,.08,.78*k,t,gn)
    liveDome(g.lock,4,9.2*k,u,.68*k,t,gn)
    liveRing([g.lock[0],g.lock[1]-.4,g.lock[2]],4,11.5*k,u,.78*k,-PI/2,0,t*3,t,gn)
    if(camDist(bossCore[0],bossCore[1],bossCore[2])>11){
     _pos.set(...bossCore);_pos.y-=1.2
     putCrown(hellfireCrown,_pos,_q2.setFromEuler(_e.set(0,t*2.2,0)),1.45*k,1.15*k,1.45*k,0xe8320c)
    }
   }
   if(g.mirror>0){
    liveDome(bossCore,3,7.8,.22,.68,t,gn)
    livePlume(bossCore,3,4.2,.58,.14,.66,t,gn)
    _pos.set(...bossCore);_pos.y-=1.2
    putCrown(hellfireCrown,_pos,_q2.setFromEuler(_e.set(0,-t*1.4,0)),1.85,1.85,1.85,0xb82cff)
   }
   if(g.channel>0||g.warn==='cataclysm'){
    // ECLIPSE CATACLYSM: Dark-charcoal-to-crimson volcanic caldera plumes + horizontal Mach shockwave (ZERO orange soap bubble!)
    const h=g.channel>0?1-g.channel/g.channelMax:limit(1-g.next/1.48,0,1)
    const bdx=bossCore[0]-g.x,bdz=bossCore[2]-g.z,bdl=Math.hypot(bdx,bdz)||1,bnx=bdx/bdl,bnz=bdz/bdl
    liveCol([bossCore[0]+bnx*4.2,bossCore[1]-6,bossCore[2]+bnz*4.2],4,3.4+h*1.6,24,.46,.88,t,gn)
    livePlume([bossCore[0]+bnx*4.2,bossCore[1]+11.5,bossCore[2]+bnz*4.2],4,5.4+h*1.8,.42,.08,.90,t,gn)
    liveRing([bossCore[0],bossCore[1]-2.2,bossCore[2]],4,15.5*(1.1-.45*h),h,.84,-PI/2,0,t*3.2,t,gn)
    _pos.set(bossCore[0],bossCore[1]-2.4,bossCore[2])
    putCrown(hellfireCrown,_pos,_q2.setFromEuler(_e.set(0,t*2.4,0)),2.15,1.85,2.15,0xe8320c)
   }
   if(g.wave){
    const w=g.wave,wy=w.type==='ring'?g.y:w.y
    liveRing([w.x,wy,w.z],4,w.r*1.04,.32,.84,-PI/2,0,t*2,t,gn)
    liveRing([w.x,wy+.6,w.z],0,w.r*.96,.48,.62,-PI/2,0,-t*2.4,t,gn)
    livePlume(bossCore,4,4.4,.64,.12,.74,t,gn)
    if(camDist(w.x,wy,w.z)>12){
     _pos.set(w.x,wy-1.2,w.z)
     const sc=limit(w.r*.08,.75,1.75)
     putCrown(hellfireCrown,_pos,_q2.setFromEuler(_e.set(0,t*1.6,0)),sc*1.5,sc*.6,sc*1.5,0xe8320c)
    }
   }
   const d=g.danger
   if(d){
    const f=d.active?1:limit(1-g.next/1.48,0,1)
    if(d.kind==='breath'){
     livePlume(d.from,4,4.2*(.55+.55*f),.66,.06,.86,t,gn)
     liveDome(d.from,4,8.5*(.45+.55*f),f,.66,t,gn)
     _pos.set(...d.from)
     putCrown(hellfireCrown,_pos,camera.quaternion,1.15*(.6+.4*f),1.15*(.6+.4*f),.75,0xe8300c)
     _dir.set(...d.sites[0]).sub(_pos)
     const len=_dir.length()
     if(len>.5){
      _dir.divideScalar(len)
      for(let k=0;k<2;k++){
       const frac=((t*2.1+k*.5)%1)*.62+.12
       const rp=[d.from[0]+_dir.x*len*frac,d.from[1]+_dir.y*len*frac,d.from[2]+_dir.z*len*frac]
       if(camDist(rp[0],rp[1],rp[2])>11.5)liveRing(rp,4,2.8*(.55+.65*frac),frac,.76*(d.active?1:.45),camera.rotation.x,camera.rotation.y,t*4+k,t,gn)
      }
     }
    }else if(d.kind==='meteors'){
     for(let j=0;j<min(2,d.sites.length);j++){
      const sp=d.sites[j],my=d.active?sp[1]+1.5:sp[1]+26*(1-f)
      if(camDist(sp[0],my+2.4,sp[2])>10.5){
       livePlume([sp[0],my+2.4,sp[2]],4,d.active?5.8:3.6,.64,.08,.84,t,gn)
       if(d.active)liveCol([sp[0],sp[1]-1,sp[2]],4,3.2,18,.64,.82,t,gn)
      }
      if(camDist(sp[0],sp[1],sp[2])>13.5){
       _pos.set(sp[0],sp[1]-.3,sp[2])
       putCrown(hellfireCrown,_pos,_q2.setFromEuler(_e.set(0,t*1.5+j,0)),1.35,.48,1.35,0xe8320c)
      }
     }
    }else if(d.kind==='gravity'){
     const gp=d.sites[0]
     const gx=gp[0]*.55+bossCore[0]*.45,gy=max(gp[1]+3.5,bossCore[1]-1.5),gz=gp[2]*.45+bossCore[2]*.55
     livePlume([gx,gy,gz],3,4.8,.52,.10,.88,t,gn)
     liveDome([gx,gy,gz],3,9.6,f,.74,t,gn)
     liveRing([gx,gy,gz],3,12.2,f,.80,-PI/2+.32,0,-t*2.4,t,gn)
     _pos.set(gx,gy,gz)
     putCrown(riftCrown,_pos,_q2.setFromEuler(_e.set(PI*.36,0,-t*2.1)),2.55,2.55,1.35,0xa038ff)
    }else if(d.kind==='apocalypse'){
     // INFERNAL APOCALYPSE: Atomic-Finale-grade dark charcoal-ash & molten-crimson volcanic eruption (ZERO orange tube/bubble!)
     const ap=d.sites[0],far=camDist(ap[0],ap[1],ap[2])>14
     const cx=far?ap[0]:(ap[0]*.42+bossCore[0]*.58),cy=ap[1],cz=far?ap[2]:(ap[2]*.42+bossCore[2]*.58)
     liveCol([cx,cy-2,cz],4,min(3.8,d.r*.30),22*(.48+.52*f),.44,.90,t,gn)
     livePlume([cx,cy+13*(.48+.52*f),cz],4,min(6.8,d.r*.50),.38,.08,.92,t,gn)
     livePlume([cx+2.8,cy+8*(.48+.52*f),cz-1.8],4,min(4.6,d.r*.34),.54,.10,.86,t,gn)
     liveRing([cx,cy+.6,cz],4,min(16.5,d.r*(.75+.35*f)),f,.86,-PI/2,0,t*2.8,t,gn)
     if(camDist(cx,cy,cz)>13.5){
      _pos.set(cx,cy-.4,cz)
      putCrown(hellfireCrown,_pos,_q2.setFromEuler(_e.set(0,t*1.8,0)),2.05,.82,2.05,0xe8320c)
     }
    }
   }
  }

  for(const b of crownBatches){
   b.visible=b.count>0
   if(b.visible)b.instanceMatrix.needsUpdate=b.instanceColor.needsUpdate=true
  }
 }

 function reset(){
  ascRevealTimer=0;ascRevealDone=false;cocoonMesh.visible=sovereignMesh.visible=false
  for(const arr of [plumes,domes,rings,columns])for(const s of arr){s.life=0;s.live=false;s.m.visible=false}
  for(const b of bursts)b.life=0
  for(const b of crownBatches){b.count=0;b.visible=false}
 }
 return {root,trigger,update,reset}
})()

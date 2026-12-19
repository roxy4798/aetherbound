// AETHERBOUND — Real-Time Shader VFX Engine (Blender vfx_pack.glb + 3D FBM Volumetric Shaders).
// Covers: Golden Pinion Aegis, Accretion Void Rift + Blender debris, Sculpted 3D Astral Blade Crescent Waves,
// Fractal Thunderfall Lightning Tree + Volumetric Storm Anvil Vortex, Volumetric Solar Judgement Beam,
// Boss Mirror/Cataclysm Wards, and Crisp Fresnel Shockwave Discs (zero whiteout donuts).
const vfxRoot=group(scene)
const vfxLight=put(vfxRoot,new T.PointLight(0xffffff,0,28),0,8,0)
let vfxLightLife=0,vfxLightPeak=0

// Shared compact 3D FBM noise library (matches Atomic Finale's dark-to-incandescent volumetric quality).
const vfxFbmGLSL=`
 float vh3(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
 float vn3(vec3 p){
  vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(
   mix(mix(vh3(i),vh3(i+vec3(1,0,0)),f.x),mix(vh3(i+vec3(0,1,0)),vh3(i+vec3(1,1,0)),f.x),f.y),
   mix(mix(vh3(i+vec3(0,0,1)),vh3(i+vec3(1,0,1)),f.x),mix(vh3(i+vec3(0,1,1)),vh3(i+vec3(1,1,1)),f.x),f.y),
   f.z);
 }
 float vfbm(vec3 p){
  float a=.54,v=0.;
  for(int i=0;i<3;i++){v+=a*vn3(p);p=p*2.08+vec3(1.7,2.1,1.3);a*=.5;}
  return v;
 }
`

// Celestial Shield bends the skinned flight feathers in actors.js.

// 2. VOID RIFT SINGULARITY (Black Event Horizon + Relativistic Doppler Accretion Disk + Blender Meteor/Obsidian Debris)
const voidGroup=group(vfxRoot)
const voidCore=new T.Mesh(new T.SphereGeometry(1.75,40,28),new T.MeshBasicMaterial({color:0x030109}))
voidGroup.add(voidCore)
const accretionMat=new T.ShaderMaterial({
 transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false,
 uniforms:{uTime:{value:0},uAlpha:{value:1}},
 vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 vUv;uniform float uTime,uAlpha;
 float band(float x,float w){return exp(-abs(x)/w);}
 void main(){
  vec2 p=(vUv-.5)*2.;float r=length(p);
  float t=uTime*2.9,phi=atan(p.y,p.x);
  float rim=band(r-.318,.012)+.46*band(r-.33,.058);
  float arc=length((p-vec2(0.,-.014))*vec2(.86,1.0));
  float arch=(band(arc-.388,.034)+.36*band(arc-.47,.020))*smoothstep(.01,.26,p.y);
  float plane=p.y-.048+.068*exp(-p.x*p.x*15.);
  float d=length(vec2(p.x,plane*5.4)),a=atan(plane*5.4,p.x);
  float ribbon=band(d-.53,.19)*smoothstep(.26,.38,d)*(1.-smoothstep(.76,.99,d));
  float flow=.5+.24*sin(84.*d-6.*a+t*4.2)+.15*sin(142.*d+a*5.-t*3.2)+.12*cos(42.*d+a*9.+t*2.2);
  float thread=band(plane,.016)*(1.-smoothstep(.34,1.,abs(p.x)));
  float doppler=.76+.38*smoothstep(-.6,.6,p.x);
  float heat=(ribbon*(.28+flow)+arch*(.86+.16*cos(phi*12.+t*5.))+thread)*doppler;
  vec3 c=mix(vec3(.06,.010,.24),vec3(.92,.24,2.55),heat);
  c+=rim*vec3(1.22,.78,2.25)+vec3(2.45,1.25,.36)*pow(max(0.,heat-.24),1.8);
  float edge=clamp(heat*1.72+rim*1.18+band(r-.353,.058),0.,1.);
  gl_FragColor=vec4(c,edge*uAlpha);
 }`
})
const voidDisk=new T.Mesh(new T.PlaneGeometry(14.6,14.6),accretionMat)
voidGroup.add(voidDisk)
const voidBoulderGeo=getGlbGeo(GLB.vfx,'VFX_MeteorBoulder')||new T.IcosahedronGeometry(.5,1)
const voidShardMat=new T.ShaderMaterial({
 toneMapped:false,
 uniforms:{uTime:{value:0}},
 vertexShader:`varying vec3 vN,vV,vP;
 void main(){vP=position;vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}`,
 fragmentShader:`varying vec3 vN,vV,vP;uniform float uTime;
 ${vfxFbmGLSL}
 void main(){
  float n=vfbm(vP*3.2+vec3(0.,uTime*1.6,0.));
  float fres=pow(clamp(1.-abs(dot(normalize(vN),normalize(vV))),0.,1.),2.2);
  float crack=smoothstep(.56,.78,n);
  vec3 col=mix(vec3(.05,.02,.12),vec3(1.45,.42,2.45),crack)+vec3(2.35,1.45,.55)*fres*.85;
  gl_FragColor=vec4(col,1.);
 }`
})
const voidShards=[]
for(let i=0;i<12;i++){
 const sh=new T.Mesh(voidBoulderGeo,voidShardMat)
 sh.scale.setScalar(.32+.20*(i%3))
 voidGroup.add(sh);voidShards.push(sh)
}
voidGroup.visible=false

// 3. ASTRAL BLADE & PHANTOM EXECUTION — Sculpted 3D Blender VFX_AstralCrescent (Needle-Tipped Double-Beveled Crescent Wave!)
const slashGeo=getGlbGeo(GLB.vfx,'VFX_AstralCrescent')||getGlbGeo(GLB.vfx,'VFX_SlashWave')||new T.RingGeometry(3.2,6.9,60,6,0,PI*1.28)
const slashMat=new T.ShaderMaterial({
 transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false,
 customProgramCacheKey:()=>'vfx-slash-wave',
 uniforms:{uProg:{value:0},uTime:{value:0},uColA:{value:new T.Color(0x0c4ec8)},uColB:{value:new T.Color(0xffc844)}},
 vertexShader:`varying vec2 vUv;varying vec3 vN,vV,vP;
 void main(){
  vUv=uv;vP=position;
  vec4 mv=modelViewMatrix*vec4(position,1.);
  vN=normalize(normalMatrix*normal+vec3(1e-5));vV=normalize(-mv.xyz+vec3(1e-5));
  gl_Position=projectionMatrix*mv;
 }`,
 fragmentShader:`varying vec2 vUv;varying vec3 vN,vV,vP;
 uniform float uProg,uTime;uniform vec3 uColA,uColB;
 ${vfxFbmGLSL}
 void main(){
  float arc=smoothstep(0.,.10,vUv.x)*smoothstep(1.,.88,vUv.x);
  float sweep=smoothstep(uProg-.62,uProg+.04,vUv.x)*smoothstep(uProg+.30,uProg-.04,vUv.x);
  // Domain-warped FBM plasma crackle adapted from achrefelouafi/SamuraiThirdPersonTemplateThreeJS (MIT)
  float w1=vfbm(vP*2.8+vec3(uTime*5.2,-uTime*3.6,0.));
  float n=vfbm(vP*4.2+vec3(w1*1.4,uTime*4.0,-w1));
  float ndv=abs(dot(normalize(vN),normalize(vV)));
  float fres=pow(max(.0001,1.-ndv),2.4);
  float razor=smoothstep(.66,.96,vUv.y);
  float fuller=smoothstep(.10,.62,vUv.y);
  vec3 deep=vec3(.008,.035,.18);
  vec3 col=mix(deep,uColA*1.32,smoothstep(.18,.74,n*.65+fuller*.45));
  col=mix(col,uColB*1.92,razor*.82+fres*.46);
  col+=vec3(2.65,2.45,1.72)*pow(max(.0001,razor),2.6)*(.75+.45*n);
  float fade=1.-smoothstep(.60,1.,uProg);
  float alpha=arc*smoothstep(.14,.52,n+razor*.65+fuller*.35)*(.52+.48*sweep)*fade;
  if(alpha<.02)discard;
  gl_FragColor=vec4(col,clamp(alpha,0.,.96));
 }`
})
const slashes=Array.from({length:3},()=>{
 const m=new T.Mesh(slashGeo,slashMat.clone());m.visible=false;vfxRoot.add(m)
 return {m,life:0,maxLife:.38,spin:0}
})

// 3B. RIGHT-CLICK PHANTOM DASH ("SERAPHIC PHASE-SLIP") — 5-Layer Volumetric Hypersonic Warp System!
// Replaces flat opaque paper-fans & cones with: (1) Sculpted Blender VFX_PhaseCone vertex-displaced FBM Mach shroud,
// (2) Sculpted VFX_WarpRift dimensional departure tear, (3) 3 world-space FBM Toroidal Mach Condensation Rings,
// and (4) 24 GPU-instanced diamond phase-shards shearing along slipstream.
const phaseConeGeo=getGlbGeo(GLB.vfx,'VFX_PhaseCone')||new T.ConeGeometry(1.1,5.2,24,12,true)
const phaseConeMat=new T.ShaderMaterial({
 transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false,
 customProgramCacheKey:()=>'vfx-dash-cone',
 uniforms:{uTime:{value:0},uAlpha:{value:0},uGold:{value:0},uGain:{value:1}},
 vertexShader:`varying vec2 vUv;varying vec3 vN,vV,vP;varying float vCamFade;uniform float uTime;
 ${vfxFbmGLSL}
 void main(){
  vUv=uv;
  float turb=vfbm(vec3(position.x*1.6,position.y*1.6,uv.y*7.5-uTime*26.));
  vec3 pos=position+normal*(turb-.45)*.34*smoothstep(.05,.85,uv.y);
  vP=pos;vec4 mv=modelViewMatrix*vec4(pos,1.);
  vN=normalize(normalMatrix*normal+vec3(1e-5));vV=normalize(-mv.xyz+vec3(1e-5));
  vCamFade=smoothstep(2.2,5.6,-mv.z);
  gl_Position=projectionMatrix*mv;
 }`,
 fragmentShader:`varying vec2 vUv;varying vec3 vN,vV,vP;varying float vCamFade;
 uniform float uTime,uAlpha,uGold,uGain;
 ${vfxFbmGLSL}
 void main(){
  if(vCamFade<.02||uAlpha<.01)discard;
  float ndv=abs(dot(normalize(vN),normalize(vV)));
  float fres=pow(max(.0001,1.-ndv),2.2);
  float razorRim=pow(max(.0001,1.-ndv),5.4);
  // High-speed supersonic shock streaks screaming backward along slipstream
  float n1=vfbm(vec3(vUv.x*10.,vUv.y*9.5-uTime*32.,uTime*4.2));
  float n2=vfbm(vec3(vUv.x*22.+n1*1.4,vUv.y*16.-uTime*44.,0.));
  float streak=smoothstep(.34,.82,n1*.58+n2*.42);
  float nose=smoothstep(0.,.14,vUv.y)*smoothstep(1.,.58,vUv.y);
  // Atomic-Finale dark-contrast ramp: abyssal midnight-indigo trough -> blazing electric sapphire -> molten gold Mach ribs!
  vec3 abyss=mix(vec3(.008,.024,.14),vec3(.09,.035,.006),uGold*.65);
  vec3 mid=mix(vec3(.08,.76,1.88),vec3(1.65,.92,.16),uGold*.80);
  vec3 hot=mix(vec3(1.85,2.35,2.75),vec3(2.65,2.15,1.05),uGold*.72);
  vec3 col=mix(abyss,mid,smoothstep(.16,.76,streak*.75+fres*.55));
  col+=hot*(razorRim*.92+pow(max(.0001,streak),2.6)*.52);
  float erode=smoothstep(.20,.64,n1+fres*.48+(1.-vUv.y)*.22);
  float a=clamp(nose*erode*(.34+.66*fres+streak*.30)*uAlpha*vCamFade,0.,.88);
  if(a<.015)discard;
  gl_FragColor=vec4(col*uGain,a);
 }`
})
const dashCone=new T.Mesh(phaseConeGeo,phaseConeMat)
dashCone.visible=false;dashCone.frustumCulled=false;dashCone.renderOrder=6;vfxRoot.add(dashCone)

const warpRiftGeo=getGlbGeo(GLB.vfx,'VFX_WarpRift')||new T.TorusGeometry(1.5,.12,8,32)
const warpRiftMat=new T.ShaderMaterial({
 transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false,
 customProgramCacheKey:()=>'vfx-warp-rift',
 uniforms:{uTime:{value:0},uAlpha:{value:0},uErode:{value:0},uGold:{value:0},uGain:{value:1}},
 vertexShader:`varying vec2 vUv;varying vec3 vN,vV,vP;varying float vCamFade;
 void main(){
  vUv=vec2(uv.x,1.-uv.y);vP=position;
  vec4 mv=modelViewMatrix*vec4(position,1.);
  vN=normalize(normalMatrix*normal+vec3(1e-5));vV=normalize(-mv.xyz+vec3(1e-5));
  vCamFade=smoothstep(2.0,4.8,-mv.z);
  gl_Position=projectionMatrix*mv;
 }`,
 fragmentShader:`varying vec2 vUv;varying vec3 vN,vV,vP;varying float vCamFade;
 uniform float uTime,uAlpha,uErode,uGold,uGain;
 ${vfxFbmGLSL}
 void main(){
  if(vCamFade<.02||uAlpha<.01)discard;
  float ndv=abs(dot(normalize(vN),normalize(vV)));
  float fres=pow(max(.0001,1.-ndv),2.4);
  float n=vfbm(vP*2.4+vec3(uTime*3.5,-uTime*4.2,uTime*1.8));
  float isTip=smoothstep(.34,.82,vUv.y);
  vec3 dark=mix(vec3(.012,.018,.11),vec3(.08,.025,.006),uGold*.6);
  vec3 mid=mix(vec3(.10,.88,1.95),vec3(1.85,1.02,.18),uGold*.85);
  vec3 rim=mix(vec3(2.15,1.55,.45),vec3(2.65,2.35,1.45),uGold);
  vec3 col=mix(dark,mid,smoothstep(.15,.82,ndv*.42+n*.58+isTip*.32))+rim*(fres*.82+isTip*.45);
  float mask=smoothstep(uErode,uErode+.30,n+.36);
  float a=clamp(mask*uAlpha*vCamFade*(.58+.42*fres),0.,.94);
  if(a<.015)discard;
  gl_FragColor=vec4(col*uGain,a);
 }`
})
const dashRift=new T.Mesh(warpRiftGeo,warpRiftMat)
dashRift.visible=false;dashRift.frustumCulled=false;dashRift.renderOrder=7;vfxRoot.add(dashRift)

// 3 staggered world-space 3D Toroidal Mach Condensation Shock-Rings (vertex-displaced boiling vapor!)
const machTorusGeo=new T.TorusGeometry(1,.13,14,38)
const machTorusBaseMat=new T.ShaderMaterial({
 transparent:true,depthWrite:false,side:T.FrontSide,toneMapped:false,
 customProgramCacheKey:()=>'vfx-mach-torus',
 uniforms:{uTime:{value:0},uAlpha:{value:0},uErode:{value:0},uGold:{value:0},uGain:{value:1}},
 vertexShader:`varying vec3 vN,vV,vP;varying float vCamFade;uniform float uTime;
 ${vfxFbmGLSL}
 void main(){
  float d=vfbm(position*3.4+vec3(uTime*4.2,-uTime*3.6,uTime*2.8));
  vec3 pos=position+normal*(d-.44)*.14;
  vP=pos;vec4 mv=modelViewMatrix*vec4(pos,1.);
  vN=normalize(normalMatrix*normal+vec3(1e-5));vV=normalize(-mv.xyz+vec3(1e-5));
  vCamFade=smoothstep(2.4,6.0,-mv.z);
  gl_Position=projectionMatrix*mv;
 }`,
 fragmentShader:`varying vec3 vN,vV,vP;varying float vCamFade;
 uniform float uTime,uAlpha,uErode,uGold,uGain;
 ${vfxFbmGLSL}
 void main(){
  if(vCamFade<.02||uAlpha<.01)discard;
  float ndv=abs(dot(normalize(vN),normalize(vV)));
  float fres=pow(max(.0001,1.-ndv),2.6);
  float n=vfbm(vP*4.2+vec3(uTime*5.2,uTime*3.4,-uTime*4.8));
  vec3 dark=mix(vec3(.012,.038,.18),vec3(.12,.042,.008),uGold*.7);
  vec3 edge=mix(vec3(.24,1.35,2.35),vec3(2.35,1.58,.42),uGold*.85);
  vec3 col=mix(dark,edge,smoothstep(.25,.78,n*.65+fres*.68))+vec3(2.15,2.35,2.65)*pow(max(.0001,fres),2.2)*.55;
  float mask=smoothstep(uErode,uErode+.32,n+.26);
  float a=clamp(smoothstep(.04,.46,ndv)*mask*uAlpha*vCamFade,0.,.88);
  if(a<.015)discard;
  gl_FragColor=vec4(col*uGain,a);
 }`
})
const dashRings=Array.from({length:3},()=>{
 const m=new T.Mesh(machTorusGeo,machTorusBaseMat.clone())
 m.visible=false;m.frustumCulled=false;m.renderOrder=6;vfxRoot.add(m)
 return {m,life:0,span:.36,gold:0}
})

// 24 GPU-instanced razor-thin needle phase-streaks shearing off the departure rift (never flat yellow diamonds!)
const dashShardGeo=new T.OctahedronGeometry(.14,0)
dashShardGeo.scale(.32,.32,4.2)
const dashShardMat=new T.ShaderMaterial({
 side:T.DoubleSide,toneMapped:false,customProgramCacheKey:()=>'vfx-dash-shard',
 uniforms:{uGain:{value:1}},
 vertexShader:`varying vec3 vN,vV,vTint;
 void main(){
  vTint=instanceColor;vec4 mv=modelViewMatrix*instanceMatrix*vec4(position,1.);
  vN=normalize(normalMatrix*mat3(instanceMatrix)*normal+vec3(1e-5));vV=normalize(-mv.xyz+vec3(1e-5));
  gl_Position=projectionMatrix*mv;
 }`,
 fragmentShader:`varying vec3 vN,vV,vTint;uniform float uGain;
 void main(){
  float ndv=abs(dot(normalize(vN),normalize(vV)));
  float fres=pow(max(.0001,1.-ndv),2.0);
  vec3 col=mix(vTint*.16+vec3(.01,.02,.08),vTint*1.25,ndv)+vec3(2.25,2.45,2.75)*fres*.85;
  gl_FragColor=vec4(col*uGain,1.);
 }`
})
const dashShards=new T.InstancedMesh(dashShardGeo,dashShardMat,28)
dashShards.frustumCulled=false;dashShards.visible=false;dashShards.setColorAt(0,new T.Color(0xffffff))
dashShards.instanceMatrix.setUsage(T.DynamicDrawUsage);dashShards.instanceColor.setUsage(T.DynamicDrawUsage)
vfxRoot.add(dashShards)
const dashFx={life:0,span:.46,gold:0,origin:V(),dir:V(0,0,-1),ringMask:0}
const _dashPose=new T.Object3D(),_dashCol=new T.Color(),_dashLook=V(),_dashRight=V(),_dashUp=V()

function triggerDash(pos,dirVec,isPerfect=false){
 dashFx.life=dashFx.span=isPerfect?.56:.44
 dashFx.gold=isPerfect?1:0
 dashFx.ringMask=0
 dashFx.origin.set(pos[0],pos[1]+1.25,pos[2])
 if(dirVec&&(dirVec[0]*dirVec[0]+dirVec[1]*dirVec[1]+dirVec[2]*dirVec[2])>.001){
  dashFx.dir.set(dirVec[0],dirVec[1],dirVec[2]).normalize()
 }else dashFx.dir.set(-sin(g.heading),0,-cos(g.heading))
 dashRift.position.copy(dashFx.origin)
 dashRift.lookAt(_dashLook.copy(dashFx.origin).add(dashFx.dir))
 dashRift.visible=true
 // Spawn Ring 0 immediately at departure point
 const r0=dashRings[0]
 r0.life=r0.span=isPerfect?.44:.34;r0.gold=dashFx.gold
 r0.m.position.copy(dashFx.origin)
 r0.m.lookAt(_dashLook.copy(dashFx.origin).add(dashFx.dir))
 r0.m.visible=true;dashFx.ringMask=1
}

// 4. FRACTAL THUNDERFALL LIGHTNING TREE + VOLUMETRIC 3D FBM DARK STORM-ANVIL CLOUD VORTEX!
const BOLT_MAX_SEGS=220
const boltPos=new Float32Array(BOLT_MAX_SEGS*6),boltBasis=new Float32Array(boltPos.length)
const boltGeo=new T.BufferGeometry()
boltGeo.setAttribute('position',new T.BufferAttribute(boltPos,3).setUsage(T.DynamicDrawUsage))
const boltCoreMat=new T.LineBasicMaterial({color:new T.Color(2.5,2.45,3.0),transparent:true,opacity:1,blending:T.AdditiveBlending,toneMapped:false})
const boltLines=new T.LineSegments(boltGeo,boltCoreMat)
boltLines.frustumCulled=false;boltLines.visible=false;vfxRoot.add(boltLines)
const boltRibPos=new Float32Array(BOLT_MAX_SEGS*36),boltRibUv=new Float32Array(BOLT_MAX_SEGS*24),boltRibW=new Float32Array(BOLT_MAX_SEGS)
const boltRibGeo=new T.BufferGeometry()
boltRibGeo.setAttribute('position',new T.BufferAttribute(boltRibPos,3).setUsage(T.DynamicDrawUsage))
boltRibGeo.setAttribute('uv',new T.BufferAttribute(boltRibUv,2).setUsage(T.DynamicDrawUsage))
const boltRibMat=new T.ShaderMaterial({
 transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,toneMapped:false,
 customProgramCacheKey:()=>'vfx-bolt-rib',
 uniforms:{uAlpha:{value:0},uProg:{value:0},uDemon:{value:0}},
 vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 vUv;uniform float uAlpha,uProg,uDemon;
 void main(){
  float d=abs(vUv.x-.5)*2.;
  float core=exp(-d*d*18.);
  float corona=exp(-d*d*2.8);
  float lead=smoothstep(vUv.y-.18,vUv.y+.04,min(1.,uProg*4.4));
  vec3 cHero=mix(vec3(.52,.18,2.25),vec3(.45,1.88,2.85),corona*.68)+vec3(2.9,2.85,3.25)*core;
  vec3 cDemon=mix(vec3(.85,.06,1.25),vec3(2.45,.26,.06),corona*.72)+vec3(2.95,1.95,.82)*core;
  vec3 col=mix(cHero,cDemon,uDemon);
  gl_FragColor=vec4(col,(corona*.62+core*1.18)*lead*uAlpha);
 }`
})
const boltRibbons=new T.Mesh(boltRibGeo,boltRibMat)
boltRibbons.frustumCulled=false;boltRibbons.visible=false;vfxRoot.add(boltRibbons)
function syncBoltRibbons(segCount){
 let pi=0,ui=0
 for(let s=0;s<segCount;s++){
  const b=s*6,ax=boltPos[b],ay=boltPos[b+1],az=boltPos[b+2],bx=boltPos[b+3],by=boltPos[b+4],bz=boltPos[b+5]
  const w=boltRibW[s],v0=limit(1-(ay-boltTarget.y)/46,0,1),v1=limit(1-(by-boltTarget.y)/46,0,1)
  for(let p=0;p<2;p++){
   const ox=p===0?w:0,oz=p===1?w:0
   boltRibPos[pi++]=ax-ox;boltRibPos[pi++]=ay;boltRibPos[pi++]=az-oz
   boltRibPos[pi++]=ax+ox;boltRibPos[pi++]=ay;boltRibPos[pi++]=az+oz
   boltRibPos[pi++]=bx+ox;boltRibPos[pi++]=by;boltRibPos[pi++]=bz+oz
   boltRibPos[pi++]=ax-ox;boltRibPos[pi++]=ay;boltRibPos[pi++]=az-oz
   boltRibPos[pi++]=bx+ox;boltRibPos[pi++]=by;boltRibPos[pi++]=bz+oz
   boltRibPos[pi++]=bx-ox;boltRibPos[pi++]=by;boltRibPos[pi++]=bz-oz
   boltRibUv[ui++]=0;boltRibUv[ui++]=v0;boltRibUv[ui++]=1;boltRibUv[ui++]=v0;boltRibUv[ui++]=1;boltRibUv[ui++]=v1
   boltRibUv[ui++]=0;boltRibUv[ui++]=v0;boltRibUv[ui++]=1;boltRibUv[ui++]=v1;boltRibUv[ui++]=0;boltRibUv[ui++]=v1
  }
 }
 boltRibGeo.setDrawRange(0,segCount*12)
 boltRibGeo.attributes.position.needsUpdate=true
 boltRibGeo.attributes.uv.needsUpdate=true
}
const boltPillarMat=new T.ShaderMaterial({
 transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,toneMapped:false,
 uniforms:{uAlpha:{value:0},uTime:{value:0}},
 vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 vUv;uniform float uAlpha,uTime;
 ${vfxFbmGLSL}
 void main(){
  float core=exp(-pow((vUv.x-.5)*5.2,2.));
  float n=vfbm(vec3(vUv.x*8.,vUv.y*12.-uTime*18.,uTime*4.));
  vec3 col=mix(vec3(.52,.28,2.25),vec3(2.85,2.78,3.2),core+n*.32);
  gl_FragColor=vec4(col,uAlpha*(.38+.62*core)*(.7+.45*n)*smoothstep(0.,.07,vUv.y)*smoothstep(1.,.88,vUv.y));
 }`
})
const boltPillar=new T.Mesh(new T.CylinderGeometry(.26,.92,58,14,1,true),boltPillarMat)
boltPillar.visible=false;vfxRoot.add(boltPillar)
// Volumetric 3D FBM Dark-Violet Storm-Anvil Vortex overhead (replaces lone wire torus!)
const stormCrownMat=new T.ShaderMaterial({
 transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false,
 uniforms:{uTime:{value:0},uAlpha:{value:0}},
 vertexShader:`varying vec3 vN,vV,vP;uniform float uTime;
 ${vfxFbmGLSL}
 void main(){
  float d=vfbm(position*.32+vec3(uTime*1.4,0.,-uTime*1.2));
  vec3 pos=position+normal*(d-.42)*2.6;
  vP=pos;vec4 mv=modelViewMatrix*vec4(pos,1.);
  vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);
  gl_Position=projectionMatrix*mv;
 }`,
 fragmentShader:`varying vec3 vN,vV,vP;uniform float uTime,uAlpha;
 ${vfxFbmGLSL}
 void main(){
  float n=vfbm(vP*.36+vec3(-uTime*2.1,uTime*.8,uTime*1.6));
  float ndv=abs(dot(normalize(vN),normalize(vV)));
  float eye=exp(-length(vP.xz)*.16);
  vec3 cloud=mix(vec3(.04,.03,.12),vec3(.18,.12,.42),n);
  vec3 flash=vec3(.78,.88,2.85)*pow(smoothstep(.42,.82,n+eye*.55),1.8);
  gl_FragColor=vec4(cloud+flash,smoothstep(.06,.55,ndv)*uAlpha*.92);
 }`
})
const stormCrown=new T.Mesh(new T.TorusGeometry(6.8,2.9,14,42),stormCrownMat)
stormCrown.rotation.x=PI/2;stormCrown.visible=false;vfxRoot.add(stormCrown)
let boltLife=0,boltTarget=V()

function rebuildLightning(targetPos){
 let idx=0,seg=0
 const pushSeg=(ax,ay,az,bx,by,bz,w)=>{
  if(idx>=BOLT_MAX_SEGS*6)return
  boltPos[idx++]=ax;boltPos[idx++]=ay;boltPos[idx++]=az
  boltPos[idx++]=bx;boltPos[idx++]=by;boltPos[idx++]=bz
  boltRibW[seg++]=w
 }
 const top=V(targetPos.x+(rand()-.5)*6,targetPos.y+44,targetPos.z+(rand()-.5)*6)
 const subdivide=(a,b,depth,jag,w)=>{
  if(depth===0){pushSeg(a.x,a.y,a.z,b.x,b.y,b.z,w);return}
  const mid=V((a.x+b.x)*.5+(rand()-.5)*jag,(a.y+b.y)*.5+(rand()-.5)*jag*.4,(a.z+b.z)*.5+(rand()-.5)*jag)
  subdivide(a,mid,depth-1,jag*.58,w)
  subdivide(mid,b,depth-1,jag*.58,w)
  if(depth>=2&&rand()<.68){
   const forkEnd=V(mid.x+(rand()-.5)*jag*2.6,mid.y-jag*(.7+rand()*.95),mid.z+(rand()-.5)*jag*2.6)
   subdivide(mid,forkEnd,depth-2,jag*.52,w*.50)
  }
 }
 subdivide(top,targetPos,4,7.6,.68)
 const sideStart=V(top.x+(rand()-.5)*14,top.y-8,top.z+(rand()-.5)*14)
 subdivide(sideStart,targetPos,3,5.4,.42)
 boltBasis.set(boltPos)
 boltGeo.setDrawRange(0,idx/3)
 boltGeo.attributes.position.needsUpdate=true
 syncBoltRibbons(seg)
}

// 5. SOLAR JUDGEMENT ULTIMATE CANNON — Atomic-Finale-Grade Vertex-Displaced Volumetric Plasma Torrent
// + Twin Counter-Rotating Blender VFX_JudgementGate Cathedral Accelerators + Pulsing Hypersonic Mach Shock Cones!
const beamGroup=group(vfxRoot)
const beamCoreMat=new T.ShaderMaterial({
 transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false,
 customProgramCacheKey:()=>'vfx-beam-torrent',
 uniforms:{uTime:{value:0},uAlpha:{value:1}},
 vertexShader:`varying vec2 vUv;varying vec3 vN,vV,vP;uniform float uTime;
 ${vfxFbmGLSL}
 void main(){
  vUv=uv;
  float ang=atan(position.z,position.x);
  float d=vfbm(vec3(cos(ang)*2.6,uv.y*12.-uTime*26.,sin(ang)*2.6));
  float swell=1.+(d-.45)*.46+sin(uv.y*22.-uTime*34.)*.10;
  vec3 pos=vec3(position.x*swell,position.y,position.z*swell);
  vP=pos;vec4 mv=modelViewMatrix*vec4(pos,1.);
  vN=normalize(normalMatrix*normal+vec3(1e-5));vV=normalize(-mv.xyz+vec3(1e-5));
  gl_Position=projectionMatrix*mv;
 }`,
 fragmentShader:`varying vec2 vUv;varying vec3 vN,vV,vP;uniform float uTime,uAlpha;
 ${vfxFbmGLSL}
 void main(){
  float ndv=abs(dot(normalize(vN),normalize(vV)));
  float n1=vfbm(vec3(vUv.x*8.,vUv.y*16.-uTime*28.,uTime*5.));
  float n2=vfbm(vec3(vUv.x*18.+n1*1.6,vUv.y*24.-uTime*38.,0.));
  float hot=clamp(pow(max(.0001,ndv),1.15)*.72+n1*.45+n2*.25,0.,1.);
  vec3 abyss=vec3(.04,.012,.14);
  vec3 ember=vec3(1.85,.56,.06);
  vec3 gold=vec3(2.45,1.72,.52);
  vec3 core=vec3(2.95,2.75,2.25);
  vec3 col=mix(abyss,ember,smoothstep(.16,.46,hot));
  col=mix(col,gold,smoothstep(.46,.74,hot));
  col=mix(col,core,smoothstep(.76,.96,hot));
  col+=vec3(.24,1.18,2.25)*pow(max(.0001,1.-ndv),2.4)*.85;
  float cap=smoothstep(0.,.04,vUv.y)*smoothstep(1.,.96,vUv.y);
  gl_FragColor=vec4(col,clamp(cap*(.78+.22*ndv)*uAlpha,0.,.96));
 }`
})
const beamCore=new T.Mesh(new T.CylinderGeometry(.38,.72,1,28,32,true),beamCoreMat)
beamCore.rotation.x=PI/2;beamCore.position.z=.5;beamGroup.add(beamCore)
const beamOuterMat=new T.ShaderMaterial({
 transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false,
 customProgramCacheKey:()=>'vfx-beam-sheath',
 uniforms:{uTime:{value:0},uAlpha:{value:1}},
 vertexShader:`varying vec2 vUv;varying vec3 vN,vV,vP;uniform float uTime;
 ${vfxFbmGLSL}
 void main(){
  vUv=uv;
  float ang=atan(position.z,position.x);
  float twist=ang+uv.y*9.-uTime*12.;
  float d=vfbm(vec3(cos(twist)*2.4,uv.y*9.-uTime*22.,sin(twist)*2.4));
  float swell=1.+(d-.42)*.62+sin(uv.y*16.-uTime*28.)*.16;
  vec3 pos=vec3(position.x*swell,position.y,position.z*swell);
  vP=pos;vec4 mv=modelViewMatrix*vec4(pos,1.);
  vN=normalize(normalMatrix*normal+vec3(1e-5));vV=normalize(-mv.xyz+vec3(1e-5));
  gl_Position=projectionMatrix*mv;
 }`,
 fragmentShader:`varying vec2 vUv;varying vec3 vN,vV,vP;uniform float uTime,uAlpha;
 ${vfxFbmGLSL}
 void main(){
  float ndv=abs(dot(normalize(vN),normalize(vV)));
  float n1=vfbm(vec3(vUv.x*10.+uTime*4.,vUv.y*14.-uTime*26.,uTime*4.));
  float helix=pow(.5+.5*sin(vUv.x*18.84-vUv.y*28.+uTime*32.+n1*4.5),2.2);
  float edge=pow(max(.0001,1.-ndv),1.8);
  // Dark royal-indigo turbulent plasma sheath veined with blazing molten gold & sapphire lightning (zero milky cloud puff!)
  vec3 dark=vec3(.006,.014,.10);
  vec3 plasma=mix(vec3(.06,.68,1.95),vec3(2.25,1.18,.18),helix*.78+n1*.22);
  vec3 col=mix(dark,plasma,smoothstep(.32,.82,helix*.72+n1*.42+edge*.30));
  float cap=smoothstep(0.,.06,vUv.y)*smoothstep(1.,.94,vUv.y);
  float a=clamp(cap*smoothstep(.06,.50,ndv)*(.22+.64*helix+edge*.34)*uAlpha,0.,.78);
  if(a<.015)discard;
  gl_FragColor=vec4(col,a);
 }`
})
const beamOuter=new T.Mesh(new T.CylinderGeometry(.62,1.18,1,28,32,true),beamOuterMat)
beamOuter.rotation.x=PI/2;beamOuter.position.z=.5;beamGroup.add(beamOuter)

const judgeGateGeo=getGlbGeo(GLB.vfx,'VFX_JudgementGate')||getGlbGeo(GLB.vfx,'VFX_SolarCrown')||new T.TorusGeometry(1.6,.08,8,48)
const beamHaloMat=new T.ShaderMaterial({
 toneMapped:false,side:T.DoubleSide,customProgramCacheKey:()=>'vfx-judge-gate',
 uniforms:{uTime:{value:0}},
 vertexShader:`varying vec2 vUv;varying vec3 vN,vV,vP;
 void main(){
  vUv=vec2(uv.x,1.-uv.y);vP=position;
  vec4 mv=modelViewMatrix*vec4(position,1.);
  vN=normalize(normalMatrix*normal+vec3(1e-5));vV=normalize(-mv.xyz+vec3(1e-5));
  gl_Position=projectionMatrix*mv;
 }`,
 fragmentShader:`varying vec2 vUv;varying vec3 vN,vV,vP;uniform float uTime;
 ${vfxFbmGLSL}
 void main(){
  float ndv=abs(dot(normalize(vN),normalize(vV)));
  float f=pow(max(.0001,1.-ndv),2.4);
  float n=vfbm(vP*2.2+vec3(0.,uTime*3.2,-uTime*2.4));
  float isCrystal=smoothstep(.34,.44,vUv.y);
  vec3 bronze=mix(vec3(.08,.020,.004),vec3(1.42,.76,.14),smoothstep(.10,.88,ndv))+vec3(2.35,1.95,.95)*f*.75;
  vec3 crys=mix(vec3(.015,.085,.45),vec3(.18,1.15,2.15),smoothstep(.15,.85,ndv*.5+n*.5))+vec3(2.35,2.55,2.85)*f*.85;
  gl_FragColor=vec4(mix(bronze,crys,isCrystal),1.);
 }`
})
const beamCastHalo=new T.Mesh(judgeGateGeo,beamHaloMat);beamCastHalo.position.z=2.95;beamCastHalo.scale.setScalar(.58);beamGroup.add(beamCastHalo)
const beamGateOuter=new T.Mesh(judgeGateGeo,beamHaloMat);beamGateOuter.visible=false;beamGroup.add(beamGateOuter)
// 3 Hypersonic Mach Shock-Cones racing down the Solar Judgement beam barrel!
const beamRunes=[0,1,2].map(i=>{
 const r=new T.Mesh(phaseConeGeo,phaseConeMat.clone());r.position.z=3.5+i*6;r.scale.setScalar(.75);beamGroup.add(r);return r
})
// Legacy bright white center-washout impact sprite disabled; crisp directional FBM blast in nuclear.js handles impact!
const beamImpactFlare=new T.Object3D();beamImpactFlare.visible=false
beamGroup.visible=false

// 6. VESPER FROST RIME AURA, BOSS MIRROR WARD (FBM Molten Hex Dome) & CATACLYSM CHANNEL TELEGRAPH
const frostAura=group(owl);frostAura.visible=false

const mirrorShield=new T.Mesh(new T.SphereGeometry(6.1,28,18,0,PI*2,0,PI*.45),new T.ShaderMaterial({
 transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false,
 uniforms:{uTime:{value:0}},
 vertexShader:`varying vec3 vN,vV,vP;void main(){vP=position;vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}`,
 fragmentShader:`varying vec3 vN,vV,vP;uniform float uTime;
 ${vfxFbmGLSL}
 void main(){
  float ndv=abs(dot(normalize(vN),normalize(vV)));
  float f=pow(clamp(1.-ndv,0.,1.),2.2);
  float n=vfbm(vP*.75+vec3(0.,uTime*2.2,-uTime*1.4));
  float vein=smoothstep(.56,.78,n);
  vec3 col=mix(vec3(.12,.03,.24),vec3(2.15,.58,.14),vein)+vec3(2.45,1.48,.48)*f;
  gl_FragColor=vec4(col,clamp(f*.78+vein*.42+.08,0.,.88));
 }`
}))
mirrorShield.rotation.x=PI/2;mirrorShield.position.z=1.9;mirrorShield.visible=false;owl.add(mirrorShield)

const channelRings=group(owl)
const channelMat=new T.ShaderMaterial({
 transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,toneMapped:false,
 uniforms:{uTime:{value:0}},
 vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 vUv;uniform float uTime;
 void main(){
  float r=length((vUv-.5)*2.);
  float band=exp(-pow((r-.86)/.055,2.));
  float ang=atan(vUv.y-.5,vUv.x-.5);
  float ticks=.65+.35*sin(ang*18.+uTime*11.);
  vec3 col=mix(vec3(1.85,.28,.08),vec3(2.55,1.65,.48),band)*ticks;
  gl_FragColor=vec4(col,band*.88);
 }`
})
for(let i=0;i<2;i++){
 const r=new T.Mesh(new T.RingGeometry(4.6+i*2.1,5.6+i*2.1,56,1),channelMat)
 r.rotation.set(i*.85,i*1.1,0);channelRings.add(r)
}
channelRings.visible=false

// 7. CRISP FRESNEL SHOCKWAVE DISCS POOL (razor thermal/celestial front — NEVER a blurry whiteout donut!)
const shockDiscMat=new T.ShaderMaterial({
 transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,toneMapped:false,
 customProgramCacheKey:()=>'vfx-shock-disc',
 uniforms:{uCol:{value:new T.Color(0xffe088)},uAlpha:{value:0},uProg:{value:0}},
 vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 vUv;uniform vec3 uCol;uniform float uAlpha,uProg;
 void main(){
  float r=length((vUv-.5)*2.);
  float front=exp(-pow((r-.92)/.038,2.));
  float inner=smoothstep(.64,.92,r)*smoothstep(1.,.90,r)*.28;
  float ang=atan(vUv.y-.5,vUv.x-.5);
  float shimmer=.78+.22*sin(ang*16.+uProg*18.);
  vec3 col=uCol*(1.45*front+inner)*shimmer;
  gl_FragColor=vec4(col,(front*.88+inner)*uAlpha);
 }`
})
const shockDiscGeo=new T.RingGeometry(.58,1.0,64,1)
const shockRings=Array.from({length:6},()=>{
 const m=new T.Mesh(shockDiscGeo,shockDiscMat.clone())
 m.visible=false;vfxRoot.add(m)
 return {m,life:0,maxLife:.48,maxScale:13}
})
function spawnShockRing(pos,color,maxScale=12,dur=.44){
 const s=shockRings.find(r=>r.life<=0)||shockRings[0]
 s.life=dur;s.maxLife=dur;s.maxScale=min(maxScale,13.5)
 s.m.position.set(...pos);s.m.material.uniforms.uCol.value.set(color)
 s.m.quaternion.copy(camera.quaternion);s.m.visible=true
}

function clearCasts(){
 for(const s of [...slashes,...shockRings]){s.life=0;s.m.visible=false}
 dashFx.life=0;dashFx.ringMask=0;dashCone.visible=dashRift.visible=dashShards.visible=false
 for(const dr of dashRings){dr.life=0;dr.m.visible=false}
 boltLife=vfxLightLife=0;boltLines.visible=boltRibbons.visible=boltPillar.visible=stormCrown.visible=false
 voidGroup.visible=beamGroup.visible=frostAura.visible=mirrorShield.visible=channelRings.visible=false
 vfxLight.intensity=0
}
function flashLight(pos,color,peak=26,dur=.35){
 vfxLight.position.set(...pos);vfxLight.color.set(color);vfxLightPeak=peak*($('flashes').checked?.17:.78);vfxLightLife=dur
}
function triggerSlash(pos,exec=false){
 const count=exec?3:2
 for(let i=0;i<count;i++){
  const sl=slashes[i]
  sl.life=sl.maxLife=exec?.46:.36
  sl.m.position.set(...pos)
  sl.m.quaternion.copy(camera.quaternion)
  sl.m.rotateZ((i-.5*count)*1.12+(exec?.15:.42))
  sl.m.rotateX(.36*(i-1))
  sl.m.scale.setScalar(exec?3.05:2.55)
  sl.m.material.uniforms.uColA.value.set(exec?0x0e6ee8:0x0a4ac2)
  sl.m.material.uniforms.uColB.value.set(exec?0xffc642:0x7c9eff)
  sl.m.visible=true
 }
}
function triggerThunder(pos,isDemon=false){
 boltTarget.set(...pos)
 boltLife=.48
 boltRibMat.uniforms.uDemon.value=isDemon?1:0
 boltCoreMat.color.setRGB(isDemon?2.95:2.5,isDemon?1.65:2.45,isDemon?.72:3.0)
 rebuildLightning(boltTarget)
 boltLines.visible=true;boltRibbons.visible=true;boltPillar.visible=!isDemon;stormCrown.visible=!isDemon
 boltPillar.position.set(pos[0],pos[1]+22,pos[2])
 stormCrown.position.set(pos[0],pos[1]+20,pos[2])
 flashLight(pos,isDemon?0xff4218:0xb288ff,38,.42)
 if(!isDemon)spawnShockRing(pos,0xc49eff,12.5,.44)
}

const _beamFrom=V(),_beamTo=V()
function updateVFX(dt,t,g){
 if(vfxLightLife>0){
  vfxLightLife=max(0,vfxLightLife-dt)
  vfxLight.intensity=vfxLightPeak*(vfxLightLife/.4)
 }else vfxLight.intensity=0


 // Void Rift Singularity + Blender volcanic debris
 voidGroup.visible=!!(g.voidRift&&g.voidRift.life>0)&&mode==='play'
 if(voidGroup.visible){
  voidGroup.position.set(...g.voidRift.p)
  const approach=_beamTo.copy(camera.position).sub(voidGroup.position)
  voidGroup.position.addScaledVector(approach,min(.21,3.67/max(.1,approach.length())))
  const sc=min(1,g.voidRift.life/.6)*min(1,(5.5-g.voidRift.life)/.25+.15)
  voidGroup.scale.setScalar(sc*1.24)
  accretionMat.uniforms.uTime.value=t
  accretionMat.uniforms.uAlpha.value=sc
  voidShardMat.uniforms.uTime.value=t
  voidDisk.quaternion.copy(camera.quaternion);voidDisk.rotateZ(.21+.067*sin(.83*t))
  for(let i=0;i<voidShards.length;i++){
   const ang=t*(2.4+i*.17)+i*tau/voidShards.length,rad=2.45+1.85*sin(t*1.6+i)
   voidShards[i].position.set(cos(ang)*rad,sin(ang*1.4)*1.15,sin(ang)*rad)
   voidShards[i].rotation.set(t*2.6+i,t*1.9,i)
  }
 }

 // Sculpted 3D Astral Blade Crescent Waves
 for(const sl of slashes){
  if(sl.life>0){
   sl.life=max(0,sl.life-dt)
   const u=1-sl.life/sl.maxLife
   sl.m.material.uniforms.uProg.value=u
   sl.m.material.uniforms.uTime.value=t
   sl.m.rotateZ(dt*4.2)
   sl.m.visible=sl.life>0
  }
 }

 // Thunderfall Lightning Tree + Volumetric Storm Anvil Vortex
 if(boltLife>0){
  boltLife=max(0,boltLife-dt)
  for(let j=0;j<boltGeo.drawRange.count*3;j+=3){
   const h=boltBasis[j+1]-boltTarget.y,k=min(1,abs(h)*.36)
   boltPos[j]=boltBasis[j]+k*(.66*sin(h*.51+t*29)+.34*sin(h*1.32-t*44))
   boltPos[j+2]=boltBasis[j+2]+k*.62*cos(t*36-h*.72)
  }
  boltGeo.attributes.position.needsUpdate=true
  syncBoltRibbons(boltGeo.drawRange.count/2)
  const a=min(1,boltLife/.34),prog=1-boltLife/.48
  boltCoreMat.opacity=a;boltRibMat.uniforms.uAlpha.value=a;boltRibMat.uniforms.uProg.value=prog
  boltPillarMat.uniforms.uAlpha.value=a*.95;boltPillarMat.uniforms.uTime.value=t
  stormCrownMat.uniforms.uTime.value=t;stormCrownMat.uniforms.uAlpha.value=a
  stormCrown.scale.setScalar(1+(1-a)*.85);stormCrown.rotation.z=t*1.8
  if(boltLife<=0){boltLines.visible=boltRibbons.visible=boltPillar.visible=stormCrown.visible=false}
 }

 // Right-Click PHANTOM DASH ("Seraphic Phase-Slip") live update: Mach shroud + departure rift + 3 Mach shock rings + shards!
 const dashGain=$('flashes').checked?.62:1
 if(g.dash>0&&!g.lunge&&mode==='play'){
  const u=1-g.dash/.34,env=sin(u*PI)**.55
  const isPerf=dashFx.gold>0||g.tailwind>0
  dashCone.visible=true
  dashCone.position.set(g.x,g.y+1.26,g.z)
  const vd=_dashLook.set(g.vx||g.burstVector[0],g.vy||g.burstVector[1],g.vz||g.burstVector[2])
  if(vd.lengthSq()<.01)vd.set(-sin(g.heading),0,-cos(g.heading))
  else vd.normalize()
  dashFx.dir.copy(vd)
  dashCone.lookAt(_dashUp.copy(dashCone.position).add(vd))
  dashCone.rotateZ(t*8.5)
  dashCone.scale.set((.82+.30*env),(.82+.30*env),(1.02+.38*env))
  phaseConeMat.uniforms.uTime.value=t
  phaseConeMat.uniforms.uAlpha.value=env*.94
  phaseConeMat.uniforms.uGold.value=isPerf?1:0
  phaseConeMat.uniforms.uGain.value=dashGain
  // Spawn staggered world-space Toroidal Mach Condensation Shock-Rings at u=0.32 & u=0.64 along flight path!
  if(u>=.30&&!(dashFx.ringMask&2)){
   dashFx.ringMask|=2
   const r1=dashRings[1];r1.life=r1.span=isPerf?.42:.34;r1.gold=isPerf?1:0
   r1.m.position.set(g.x,g.y+1.24,g.z);r1.m.lookAt(_dashUp.copy(r1.m.position).add(vd));r1.m.visible=true
  }
  if(u>=.60&&!(dashFx.ringMask&4)){
   dashFx.ringMask|=4
   const r2=dashRings[2];r2.life=r2.span=isPerf?.42:.34;r2.gold=isPerf?1:0
   r2.m.position.set(g.x,g.y+1.24,g.z);r2.m.lookAt(_dashUp.copy(r2.m.position).add(vd));r2.m.visible=true
  }
 }else dashCone.visible=false

 if(dashFx.life>0&&mode==='play'){
  dashFx.life=max(0,dashFx.life-dt)
  const u=1-dashFx.life/dashFx.span
  // Departure Spatial Tear (VFX_WarpRift): bursts open sharply then implodes shut via FBM erosion!
  const sc=u<.28?(.38+2.15*(u/.28)):(2.53*(1-(u-.28)/.72*.44))
  dashRift.visible=dashFx.life>0
  dashRift.scale.setScalar(sc*.44)
  dashRift.rotateZ(dt*(dashFx.gold?9.5:7.2))
  warpRiftMat.uniforms.uTime.value=t
  warpRiftMat.uniforms.uAlpha.value=(u<.2?(u/.2):(1-(u-.2)/.8))*.90
  warpRiftMat.uniforms.uErode.value=u>.45?(u-.45)/.55*.82:0
  warpRiftMat.uniforms.uGold.value=dashFx.gold
  warpRiftMat.uniforms.uGain.value=dashGain
  // 24 GPU-instanced needle phase-streaks bursting tangentially from departure rift!
  _dashRight.set(-dashFx.dir.z,0,dashFx.dir.x)
  if(_dashRight.lengthSq()<.001)_dashRight.set(1,0,0);else _dashRight.normalize()
  _dashUp.crossVectors(_dashRight,dashFx.dir).normalize()
  const cnt=detailLevel===0?14:24
  dashShards.count=cnt;dashShards.visible=dashFx.life>0
  dashShardMat.uniforms.uGain.value=dashGain
  for(let i=0;i<cnt;i++){
   const ang=i*2.39996+u*3.6
   const rad=(.52+2.95*sqrt(u))*(.65+.45*abs(sin(i*7.3)))
   const fwd=(.35+u*5.8)*(i%3===0?1:-.30)
   _dashPose.position.copy(dashFx.origin)
    .addScaledVector(_dashRight,cos(ang)*rad)
    .addScaledVector(_dashUp,sin(ang)*rad)
    .addScaledVector(dashFx.dir,fwd)
   _dashPose.lookAt(_dashLook.copy(_dashPose.position).add(dashFx.dir))
   _dashPose.rotateZ(ang+u*5)
   const sSc=(1-u*u)*(.55+.45*(i%3)/2)
   _dashPose.scale.set(sSc,sSc,sSc*(1.1+.7*u));_dashPose.updateMatrix()
   dashShards.setMatrixAt(i,_dashPose.matrix)
   dashShards.setColorAt(i,_dashCol.setHex(dashFx.gold?(i%2?0xffc438:0x1ea8ff):(i%4===0?0xe89820:0x0c78e8)))
  }
  dashShards.instanceMatrix.needsUpdate=dashShards.instanceColor.needsUpdate=true
 }else{dashRift.visible=false;dashShards.visible=false}

 for(const dr of dashRings){
  if(dr.life>0&&mode==='play'){
   dr.life=max(0,dr.life-dt)
   const u=1-dr.life/dr.span
   dr.m.visible=dr.life>0
   dr.m.scale.setScalar(.72+u*2.85)
   dr.m.rotateZ(dt*5.5)
   const du=dr.m.material.uniforms
   du.uTime.value=t;du.uAlpha.value=sin(u*PI)**.6*.86
   du.uErode.value=u>.4?(u-.4)/.6*.82:0;du.uGold.value=dr.gold;du.uGain.value=dashGain
  }else dr.m.visible=false
 }

 // Solar Judgement Volumetric Cathedral Cannon Beam — starts AT VFX_JudgementGate ahead of Linn's Spear so Linn stays 100% crisp!
 beamGroup.visible=g.beamTime>0&&mode==='play'
 if(beamGroup.visible){
  L.Hand_R.getWorldPosition(_beamFrom)
  _beamTo.set(...focus(g))
  const len=_beamFrom.distanceTo(_beamTo)
  beamGroup.position.copy(_beamFrom);beamGroup.lookAt(_beamTo)
  const gateZ=min(3.2,len*.22),bLen=max(2,len-gateZ)
  const pulseW=(1.04+.10*sin(t*28))*limit(len/14,.68,1.15)*limit((1.26-g.beamTime)*6,.12,1)
  beamCore.scale.set(pulseW,bLen,pulseW);beamCore.position.z=gateZ+bLen*.5
  beamOuter.scale.set(pulseW,bLen,pulseW);beamOuter.position.z=gateZ+bLen*.5
  const ba=min(1,g.beamTime/.25)
  beamCoreMat.uniforms.uTime.value=t;beamCoreMat.uniforms.uAlpha.value=ba
  beamOuterMat.uniforms.uTime.value=t;beamOuterMat.uniforms.uAlpha.value=ba
  beamHaloMat.uniforms.uTime.value=t
  beamCastHalo.position.z=gateZ;beamCastHalo.rotation.z=t*3.2;beamCastHalo.scale.setScalar((.52+.06*sin(t*18))*pulseW)
  beamGateOuter.visible=false
  // 3 sleek Hypersonic Mach Shock-Cones racing down the Solar Judgement cannon barrel!
  beamRunes.forEach((r,i)=>{
   const frac=((t*2.8+i/beamRunes.length)%1)
   r.position.z=gateZ+.8+frac*(bLen-2.0)
   r.rotation.z=t*(5.6+i*1.9)*(i%2?1:-1)
   const sc=(.54+.36*sin(frac*PI))*pulseW
   r.scale.set(sc*.88,sc*.88,sc*.52)
   const ru=r.material.uniforms
   ru.uTime.value=t;ru.uAlpha.value=sin(frac*PI)*.76*ba;ru.uGold.value=.92;ru.uGain.value=dashGain
  })
 }

 // Boss Mirror Ward & Cataclysm Channel Rings
 frostAura.visible=false
 mirrorShield.visible=g.mirror>0&&mode==='play'
 if(mirrorShield.visible)mirrorShield.material.uniforms.uTime.value=t
 channelRings.visible=g.channel>0&&mode==='play'
 if(channelRings.visible){
  const u=1-g.channel/g.channelMax
  channelMat.uniforms.uTime.value=t
  channelRings.scale.setScalar(1.42-.52*u)
  channelRings.rotation.set(t*2.1,t*2.9,t*1.6)
 }

 // Crisp Fresnel Shockwave Discs
 for(const s of shockRings){
  if(s.life>0){
   s.life=max(0,s.life-dt)
   const u=1-s.life/s.maxLife
   s.m.scale.setScalar(1.1+u*s.maxScale)
   s.m.material.uniforms.uProg.value=u
   s.m.material.uniforms.uAlpha.value=(1-u)*(1-u)*.82
   s.m.visible=s.life>0
  }
 }
}

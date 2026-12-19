// Blender 4.2 LTS dual GLB SkinnedMesh rigs for Linn & Vesper, expressive per-ability
// skeletal animation, dynamic Eclipse/Frost material shifts, and Divine Ascension Seraph Wings.
const _dq=new T.Quaternion(),_de=new T.Euler()
function rotB(bone,rx,ry,rz,local=false){
 if(!bone||!bone.userData.restQ)return
 _de.set(rx,ry,rz,'XYZ');_dq.setFromEuler(_de)
 if(local)bone.quaternion.copy(bone.userData.restQ).multiply(_dq)
 else bone.quaternion.copy(_dq).multiply(bone.userData.restQ)
}
function setBoneVis(bone,on){if(bone)bone.scale.setScalar(on?1:.0001)}

function mountGlbRig(gltf,rimPower,metalEnv,castSh=true){
 const root=group(scene)
 const inner=gltf.scene
 root.add(inner)
 const bones={},mats={}
 inner.traverse(o=>{
  if(o.isBone){
   o.userData.restQ=o.quaternion.clone()
   o.userData.restP=o.position.clone()
   bones[o.name]=o
  }
  if(o.isMesh){
   o.castShadow=castSh;o.receiveShadow=true;o.frustumCulled=false
   const list=Array.isArray(o.material)?o.material:[o.material]
   for(const m of list){
    if(!m||m.userData._litDone)continue
    m.userData._litDone=true
    m.envMap=probe
    m.envMapIntensity=m.metalness>.5?metalEnv:.42
    if(m.emissiveIntensity<1.1)withRim(m,rimPower)
    mats[m.name]=m
   }
  }
 })
 return {root,inner,bones,mats}
}

const linnRig=mountGlbRig(GLB.linn,.36,1.25,true)
const vesperRig=mountGlbRig(GLB.vesper,.14,.78,false)
const hero=linnRig.root,owl=vesperRig.root
const L=linnRig.bones,B=vesperRig.bones,LM=linnRig.mats,VM=vesperRig.mats

// Dynamic heart glow & point light mounted at Vesper's HeartSun position (+Z = 2.46)
const heart=group(owl,0,0,2.46)
const aura=glow(owl,0xff9636,5.8,0,0,3.25)
const pulse=put(owl,new T.PointLight(0xff8428,18,12),0,0,3.8)

// Subtle warm eye glows on Vesper's Skull bone so eyes pierce eclipse fog
for(const s of [-1,1])glow(B.Skull,0xff310d,.88,s*.72,1,2.65)

// Bend only the existing, weighted Wing_L / Wing_R vertices in Linn's GLB.
// Guard folds the distal pinions across the body. Ascension opens the same vanes.
// Each rest coordinate is evaluated afresh so cancelling cannot accumulate scale.
const flightRig=(()=>{
 const amplitude={value:new T.Vector4()},dashAmp={value:0},keys=new Set(),bones=[L.Wing_L,L.Wing_R]
 let rising=0,cover=0,parry=0,elapsed=0,dashVal=0
 hero.updateMatrixWorld(true)
 const rest=bones.map(o=>o.getWorldQuaternion(new T.Quaternion()))
 const parent=new T.Quaternion(),desired=new T.Quaternion()
 // Keep the wing roots on the moving clavicles while the tips ride the air
 // independently of Linn's two-handed cast and counter rotation.
 function balance(g){
  const f=amplitude.value.x,w=cover+f
  if(!w)return
  for(const [i,o] of bones.entries()){
   const side=i?1:-1
   o.parent.getWorldQuaternion(parent).invert()
   desired.setFromEuler(_de.set(.022*sin(elapsed),g.heading+side*.09*cos(elapsed),side*(.047+.077*sin(elapsed-.36))-.072*g.bank,'YXZ'))
   parent.multiply(desired).multiply(rest[i])
   o.quaternion.slerp(parent,1-(1-w)**3)
  }
 }
 const displacement=`
  uniform vec4 flightPose;
  uniform float dashPose;
  attribute float pinion;
  varying vec3 mantleUV;
  vec3 unfurl(vec3 p){
   float side=sign(p.x),dx=abs(p.x)-.13,h=p.y-1.40;
   float v=clamp(dx/2.93,0.,1.);
   float phase=flightPose.z;
   float f=flightPose.x,g=flightPose.y;
   float ripple=sin(v*12.-flightPose.w*8.)*flightPose.w;
   float beat=sin(phase-v*1.55);
   vec3 open=vec3(side*(.13+dx*2.26),
    1.4+h*1.96+.28*dx*v+.20*dx+.32*beat*v+.22*sin(v*3.14159),
    p.z-.36*dx+.48*beat*v);
   float bend=v*(2.52+.19*sin(phase*.6))+.09*ripple;
   vec3 protect=vec3(side*(.13+4.04*sin(bend)+.26*ripple),
    1.4+h*1.96+.21*dx+.36*sin(v*3.14159)+.14*ripple,
    p.z-3.28*(1.-cos(bend))-.34*dx+.12*h+.26*ripple);
   // Aerodynamic swept-back falcon tuck during Right-Click Phantom Dash (zero stretching; exact natural feather length!)
   vec3 tuck=vec3(side*(.13+dx*.82),1.4+h*.92-.08*dx,p.z+.38*dx*v+.12*v);
   vec3 base=p+pinion*(f*(open-p)+g*(protect-p));
   return mix(base,tuck,pinion*dashPose*(1.-g));
  }
 `
 linnRig.inner.traverse(o=>{
  if(!o.isSkinnedMesh)return
  const a=o.geometry.getAttribute('skinIndex'),w=o.geometry.getAttribute('skinWeight')
  const ids=bones.map(x=>o.skeleton.bones.indexOf(x)),mask=new Float32Array(a.count)
  let used=false
  for(let j=0;j<a.count;j++){
   for(let k=0;k<4;k++)if(ids.includes(a.getComponent(j,k)))mask[j]+=w.getComponent(j,k)
   if(mask[j]>.01)used=true
  }
  if(!used)return
  o.geometry.setAttribute('pinion',new T.BufferAttribute(mask,1))
  // Depth follows the same bend in live shadow maps.
  const mount=(shader,depth)=>{
   shader.uniforms.flightPose=amplitude
   shader.uniforms.dashPose=dashAmp
   shader.vertexShader=displacement+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    mantleUV=vec3(pinion,clamp((abs(position.x)-.13)/2.93,0.,1.),position.y);
    transformed=unfurl(transformed);
   `)
   if(!depth)shader.fragmentShader='uniform vec4 flightPose;uniform float dashPose;varying vec3 mantleUV;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
    float v=mantleUV.y;
    float pulse=.5+.5*sin(21.*v-flightPose.z*2.);
    float trace=pow(pulse,6.);
    float edge=pow(1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),2.);
    float veins=pow(.5+.5*sin(v*54.-mantleUV.z*16.+flightPose.z),8.);
    vec3 gild=vec3(.98,.44,.028)*(.16+.64*dot(outgoingLight,vec3(.24,.66,.10))+.72*edge+.28*veins);
    float flash=flightPose.w*pow(.5+.5*cos(v*12.-flightPose.w*8.),3.);
    outgoingLight=mix(outgoingLight,gild,mantleUV.x*flightPose.y*.78);
    outgoingLight+=mantleUV.x*(vec3(1.42,.86,.18)*flightPose.y*(.10+.32*trace+.82*flash)
      +flightPose.x*mix(vec3(.04,.58,1.18),vec3(1.72,1.02,.22),v)*(.16+edge*.54+trace*.34+veins*.18)
      +dashPose*mix(vec3(.04,.48,1.45),vec3(1.65,1.25,.42),edge)*(.22+edge*.85+trace*.45));
    #include <opaque_fragment>
   `)
  }
  const m=o.material
  if(!keys.has(m)){
   keys.add(m)
   const base=m.onBeforeCompile
   m.onBeforeCompile=(s,r)=>{base.call(m,s,r);mount(s,false)}
   m.customProgramCacheKey=()=> 'linn-weighted-wings'
  }
  const depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking})
  depth.customProgramCacheKey=()=>'linn-weighted-wings-depth'
  depth.onBeforeCompile=s=>mount(s,true)
  o.customDepthMaterial=depth
 })
 function reset(){cover=rising=parry=elapsed=dashVal=0;amplitude.value.set(0,0,0,0);dashAmp.value=0}
 function update(g,dt){
  const live=mode==='play'&&!g.end
  const active=live&&(g.ascension>0||g.beamTime>0)
  const protect=live&&(g.shield>0||parry>.21)
  const dashing=live&&g.dash>0&&!g.lunge
  elapsed+=dt*($('motion').checked?.65:4.1)
  parry=max(0,parry-dt)
  rising+=((active?1:0)-rising)*(1-Math.exp(-dt*(active?8.2:8.6)))
  // Defense folds forward decisively on Space, then unfurls back slowly and majestically!
  cover+=((protect?1:0)-cover)*(1-Math.exp(-dt*(protect?22:7.8)))
  dashVal+=((dashing?1:0)-dashVal)*(1-Math.exp(-dt*(dashing?28:12)))
  if(cover<.004)cover=0
  if(rising<.002)rising=0
  if(dashVal<.004)dashVal=0
  const f=rising*(1-cover)
  amplitude.value.set(f,cover,elapsed,$('flashes').checked?0:parry/.46)
  dashAmp.value=$('flashes').checked?dashVal*.35:dashVal
  // Sovereign Transformation: warm gilded luminance on Linn's existing armor trim (zero demonic drift!)
  if(LM){
   for(const [k,m] of Object.entries(LM)){
    if(!m||!m.emissive)continue
    if(/Gold|Crown|Trim|Brooch|Catalyst/i.test(k)){
     if(m.userData._baseEm===undefined)m.userData._baseEm=m.emissiveIntensity||0
     m.emissiveIntensity=m.userData._baseEm+f*1.35+cover*.65
    }
   }
  }
  // Vesper Phase 2/3 demonic transformation emissive surge on molten cracks & eyes!
  if(VM&&live){
   const rage=g.phase===2?1.85:g.phase===1?.95:0
   for(const [k,m] of Object.entries(VM)){
    if(!m||!m.emissive)continue
    if(/Glow|Magma|Eye|Crack|Lava|Heart/i.test(k)){
     if(m.userData._baseEm===undefined)m.userData._baseEm=m.emissiveIntensity||1
     m.emissiveIntensity=m.userData._baseEm*(1+rage*(.75+.25*sin(elapsed*2.4)))
    }
   }
  }
 }
 return {reset,update,balance,impact(){parry=.46},stats:()=>({fly:amplitude.value.x,guard:cover,echo:parry,materials:keys.size})}
})()

const seraphHalo=group(L.Head,0,.16,.02)
// Super-Power Evolution Regalia Shaders (Linn: SERAPHIM SOVEREIGN; Vesper: ABYSSAL ARCHFIEND)
// Mounted directly on real GLB skeleton bones with FBM dissolve materialization — ZERO duplicate wings!
const _evoFbm=`
 float eh3(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
 float en3(vec3 p){
  vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(mix(eh3(i),eh3(i+vec3(1,0,0)),f.x),mix(eh3(i+vec3(0,1,0)),eh3(i+vec3(1,1,0)),f.x),f.y),
   mix(mix(eh3(i+vec3(0,0,1)),eh3(i+vec3(1,0,1)),f.x),mix(eh3(i+vec3(0,1,1)),eh3(i+vec3(1,1,1)),f.x),f.y),f.z);
 }
 float efbm(vec3 p){float a=.54,v=0.;for(int i=0;i<3;i++){v+=a*en3(p);p=p*2.08+vec3(1.7,2.1,1.3);a*=.5;}return v;}
`
const evolveLinnMat=new T.ShaderMaterial({
 side:T.DoubleSide,transparent:true,depthWrite:true,toneMapped:false,
 customProgramCacheKey:()=>'linn-evolve-regalia',
 uniforms:{uTime:{value:0},uAlpha:{value:0},uErode:{value:1},uGain:{value:1}},
 vertexShader:`varying vec2 vUv;varying vec3 vN,vV,vP;
  void main(){
   vUv=vec2(uv.x,1.-uv.y);vP=position;
   vec4 mv=modelViewMatrix*vec4(position,1.);
   vN=normalize(normalMatrix*normal+vec3(1e-5));vV=normalize(-mv.xyz+vec3(1e-5));
   gl_Position=projectionMatrix*mv;
  }`,
 fragmentShader:`varying vec2 vUv;varying vec3 vN,vV,vP;uniform float uTime,uAlpha,uErode,uGain;
  ${_evoFbm}
  void main(){
   if(uAlpha<.02)discard;
   vec3 N=normalize(vN),V=normalize(vV);
   float ndv=abs(dot(N,V)),fres=pow(max(.0001,1.-ndv),2.5);
   float spec=pow(max(.0001,abs(dot(N,normalize(vec3(.38,.74,.56))))),12.);
   float n=efbm(vP*3.2+vec3(0.,uTime*2.4,-uTime*1.8));
   float mask=smoothstep(uErode,uErode+.26,n+.34);
   if(mask<.04)discard;
   float isCrystal=smoothstep(.34,.44,vUv.y);
   vec3 gold=mix(vec3(.07,.020,.004),vec3(1.32,.68,.10),smoothstep(.10,.88,ndv))+vec3(2.25,1.82,.82)*(spec*.85+fres*.68);
   vec3 crys=mix(vec3(.012,.065,.36),vec3(.16,1.08,2.15),smoothstep(.12,.86,ndv*.46+n*.54))+vec3(2.25,2.45,2.85)*(fres*.85+spec*.72);
   vec3 col=mix(gold,crys,isCrystal);
   float edgeGlow=smoothstep(uErode+.26,uErode+.02,n+.34)*smoothstep(0.,.06,uErode);
   col+=vec3(2.45,1.85,.65)*edgeGlow*1.6;
   gl_FragColor=vec4(col*uGain,clamp(mask*uAlpha,0.,1.));
  }`
})
const evolveVesperMat=new T.ShaderMaterial({
 side:T.DoubleSide,transparent:true,depthWrite:true,toneMapped:false,
 customProgramCacheKey:()=>'vesper-evolve-regalia',
 uniforms:{uTime:{value:0},uAlpha:{value:0},uRage:{value:0},uGain:{value:1}},
 vertexShader:`varying vec2 vUv;varying vec3 vN,vV,vP;
  void main(){
   vUv=uv;vP=position;
   vec4 mv=modelViewMatrix*vec4(position,1.);
   vN=normalize(normalMatrix*normal+vec3(1e-5));vV=normalize(-mv.xyz+vec3(1e-5));
   gl_Position=projectionMatrix*mv;
  }`,
 fragmentShader:`varying vec2 vUv;varying vec3 vN,vV,vP;uniform float uTime,uAlpha,uRage,uGain;
  ${_evoFbm}
  void main(){
   if(uAlpha<.02)discard;
   vec3 N=normalize(vN),V=normalize(vV);
   float ndv=abs(dot(N,V)),fres=pow(max(.0001,1.-ndv),2.2);
   float n=efbm(vP*1.45+vec3(uTime*1.4,-uTime*2.4,uTime*.8));
   float cracks=smoothstep(.46,.82,n+vUv.y*.28);
   // Pitch-black volcanic obsidian horns/armor torn by searing crimson-lava & abyssal violet veins!
   vec3 obs=vec3(.016,.008,.026);
   vec3 lava=mix(vec3(1.15,.16,1.65),vec3(2.25,.28,.04),uRage);
   vec3 hot=mix(vec3(1.85,.65,2.35),vec3(2.75,1.35,.28),uRage);
   vec3 col=mix(obs,lava,cracks*.86+fres*.42);
   col=mix(col,hot,pow(max(.0001,cracks),2.4)*.62+pow(max(.0001,fres),2.8)*.55+smoothstep(.76,.98,vUv.y)*.48);
   gl_FragColor=vec4(col*uGain,clamp(uAlpha,0.,1.));
  }`
})

// Linn Evolution Regalia: Royal Angelic Crown (L.Head) + Winged Pauldrons (L.Chest) + Cathedral Sovereign Spear (L.Hand_R)
const linnCrownMesh=new T.Mesh(getGlbGeo(GLB.vfx,'VFX_SeraphCrown')||new T.TorusGeometry(.24,.02,6,24),evolveLinnMat)
linnCrownMesh.scale.setScalar(.88);linnCrownMesh.frustumCulled=false;seraphHalo.add(linnCrownMesh)
seraphHalo.visible=false

const linnPauldronGroup=group(L.Chest,0,.06,.02)
const linnPauldronMesh=new T.Mesh(getGlbGeo(GLB.vfx,'VFX_SeraphPauldrons')||new T.BoxGeometry(.1,.1,.1),evolveLinnMat)
linnPauldronMesh.scale.setScalar(.92);linnPauldronMesh.frustumCulled=false;linnPauldronGroup.add(linnPauldronMesh)
linnPauldronGroup.visible=false

const linnSpearGroup=group(L.Hand_R,0,.04,.02)
const linnSpearMesh=new T.Mesh(getGlbGeo(GLB.vfx,'VFX_SovereignSpear')||new T.CylinderGeometry(.03,.03,2.4,6),evolveLinnMat)
linnSpearMesh.rotation.set(-PI*.46,0,0);linnSpearMesh.scale.setScalar(.96);linnSpearMesh.frustumCulled=false
linnSpearGroup.add(linnSpearMesh);linnSpearGroup.visible=false

// Vesper Evolution Regalia: Abyssal Archfiend Crown (B.Skull) + Dorsal Obsidian Mantle (B.Mantle) + Hellfire Talons (B.Talon_L/R)
const vesperCrownGroup=group(B.Skull,0,.22,0)
const vesperCrownMesh=new T.Mesh(getGlbGeo(GLB.vfx,'VFX_DemonCrown')||new T.ConeGeometry(.8,2,5),evolveVesperMat)
vesperCrownMesh.frustumCulled=false;vesperCrownGroup.add(vesperCrownMesh);vesperCrownGroup.visible=false

const vesperMantleGroup=group(B.Mantle,0,.35,-.25)
const vesperMantleMesh=new T.Mesh(getGlbGeo(GLB.vfx,'VFX_DemonMantle')||new T.ConeGeometry(.8,2,5),evolveVesperMat)
vesperMantleMesh.frustumCulled=false;vesperMantleGroup.add(vesperMantleMesh);vesperMantleGroup.visible=false

const vesperTalonGeo=getGlbGeo(GLB.vfx,'VFX_DemonTalon')||new T.ConeGeometry(.3,1.8,4)
const vesperTalonL=new T.Mesh(vesperTalonGeo,evolveVesperMat);vesperTalonL.frustumCulled=false;vesperTalonL.visible=false;vesperTalonL.position.set(0,-.25,.2)
const vesperTalonR=new T.Mesh(vesperTalonGeo,evolveVesperMat);vesperTalonR.frustumCulled=false;vesperTalonR.visible=false;vesperTalonR.position.set(0,-.25,.2);vesperTalonR.scale.x=-1
if(B.Talon_L)B.Talon_L.add(vesperTalonL)
if(B.Talon_R)B.Talon_R.add(vesperTalonR)
let linnEvoBlend=0,vesperEvoBlend=0

const hand=glow(L.Hand_R,0x48f4ff,.88,0,.04,0)
let gait=0,flap=0,flinch=0,releasePose=0,castBlend=0,airBlend=0,drag=0,stagger=0
let poseFrost=0,poseStorm=0,poseBlade=0,poseVoid=0,poseParry=0


// Smooth local joint rotations in rig space. The hit boxes, camera and player
// trajectory stay on the current interpolated simulation sample.
function jointFilter(rig){
 const joints=Object.values(rig.bones)
 for(const b of joints){
  b.userData.lastQ=b.quaternion.clone()
  b.userData.rate=/Hand|Forearm|UpperArm/.test(b.name)?37:/Hair|Cape|WingTip|Barb/.test(b.name)?12:
   /Wing|Tail|Skull|Mantle/.test(b.name)?17:23
 }
 const orient=rig.root.quaternion.clone()
 let ready=false
 return {
  clear(){ready=false},
  step(dt){
   for(const b of joints){
    const {lastQ,rate}=b.userData,q=b.quaternion
    if(!ready)lastQ.copy(q)
    else{
     const a=lastQ.angleTo(q)
     if(a>1e-6)lastQ.slerp(q,min(1-Math.exp(-rate*dt),(.55*rate*dt)/a))
     q.copy(lastQ)
    }
   }
   const root=rig.root.quaternion
   if(!ready)orient.copy(root)
   else orient.rotateTowards(root,min(11*dt,orient.angleTo(root)*(1-Math.exp(-dt*30))))
   root.copy(orient);ready=true
  }
 }
}
const linnMotion=jointFilter(linnRig),vesperMotion=jointFilter(vesperRig)
const sides=[[-1,'L'],[1,'R']]
let billow=0,veer=0,diveLift=0,glide=0,clutch=0,wingTime=0,focusLift=0,stepDrive=0
const bellMotion=(u,peak)=>{
 const f=limit(u<peak?u/peak:(1-u)/(1-peak),0,1)
 return f*f*(3-2*f)
}
// Starfire performance in beat-local time. Adjacent beats share a pose at
// the join. Catmull–Rom tangents preserve momentum through the release.
// Columns: offset X/Y/Z, hip yaw, sternum yaw, side lean, pitch, knee lift,
// wing spread, wing bank, right/left shoulder pitch, right/left arm spread.
const chainPoses=[
 [0,0,0, 0,0,0,0,0, 0,0, .23,.16,.19,.21],
 [.10,-.04,.07,.14,-.47,-.14,.19,.34, -.24,.22, .24,.91,1.03,.06],
 [-.07,.03,-.17,-.15,.87,.27,-.39,-.24,.3,-.33,1.64,-.14,-.54,.81],
 [-.18,.01,-.09,-.22,.93,.23,-.17,-.37,.04,-.42,1.44,.33,-.32,.95],
 [-.13,-.03,.05,-.14,.65,.12,.06,-.42,-.22,-.27,.77,.41,.02,1.09],
 [-.06,-.06,.08,-.09,.45,.06,.13,-.5,-.32,-.14,.66,.31,.1,.91],
 [.14,.06,-.18,.21,-.98,-.33,-.41,.47,.34,.44,-.14,1.84,.76,-.56],
 [.21,.045,-.12,.26,-1.1,-.27,-.24,.57,.21,.39,.13,1.69,.89,-.31],
 [.14,-.07,.045,.12,-.68,-.19,.02,.41,-.08,.29,.21,1.13,.67,.13],
 [.06,-.18,.09,.16,-.54,-.29,-.27,.65,-.44,.21,-.17,.85,.68,.11],
 [-.09,.18,-.16,-.25,.58,.31,.17,.82,.39,-.36,2.47,.36,.03,1.15],
 [-.1,.29,-.075,-.19,.72,.16,.24,.91,.62,-.22,2.73,.75,.29,1.16],
 [0,.23,.08,.03,.34,.03,.17,.55,.24,0,2.34,1.64,.82,.89],
 [0,.31,.16,.12,-.14,0,.34,.26,.51,.02,2.68,2.68,.36,.36],
 [0,-.14,-.29,-.03,.04,.03,-.61,-.33,-.45,.03,1.87,1.87,-.12,-.12],
 [-.03,-.09,-.21,-.07,.08,.01,-.44,-.38,-.06,-.08,1.5,1.5,.49,.49],
 [0,0,0,0,0,0,0,0,0,0,.23,.16,.19,.21]
]
const strokePose=new Float32Array(chainPoses[0].length)
function sampleChain(beat,u){
 // Compress the backswing of quick cuts, hold the crown before the slam.
 const load=beat===4?.245:beat===3?.20:.095,hit=beat===4?.45:beat===3?.4:.32
 const x=u<load?u/load:u<hit?1+(u-load)/(hit-load):u<.69?2+(u-hit)/(.69-hit):3+(u-.69)/.31
 const j=min(3,Math.floor(x)),i=(beat-1)*4+j,f=x-j
 const a=chainPoses[max(0,i-1)],b=chainPoses[i],c=chainPoses[i+1],d=chainPoses[min(16,i+2)]
 for(let k=0;k<b.length;k++){
  const v=.5*(c[k]-a[k]),w=.5*(d[k]-b[k]),h=c[k]-b[k]
  strokePose[k]=b[k]+f*(v+f*(3*h-2*v-w+f*(v+w-2*h)))
 }
}
let dance=0,chainBeat=1
const danceOffset=V(),_motionOffset=V()
function resetPose(){
 flightRig.reset()
 linnEvoBlend=vesperEvoBlend=0
 seraphHalo.visible=linnPauldronGroup.visible=linnSpearGroup.visible=false
 vesperCrownGroup.visible=vesperMantleGroup.visible=vesperTalonL.visible=vesperTalonR.visible=false
 dance=0;chainBeat=1;danceOffset.set(0,0,0);strokePose.fill(0)
 linnMotion.clear();vesperMotion.clear()
 billow=veer=diveLift=glide=clutch=wingTime=focusLift=stepDrive=0
 gait=flap=flinch=releasePose=castBlend=airBlend=drag=stagger=0
 poseFrost=poseStorm=poseBlade=poseVoid=poseParry=0
}

// Color helpers for live material tinting without per-frame allocations
const _cMid0=new T.Color(0xffffff),_cMidU=new T.Color(0xff585b),_cMidF=new T.Color(0x98dcff)
const _cLag0=new T.Color(0xffffff),_cLagU=new T.Color(0xc274ff),_cLagF=new T.Color(0xb8f6ff)
const _cSunN=new T.Color(0xff2c08),_cSunW=new T.Color(0x52f2ff),_cSunF=new T.Color(0x78dcff),_cSunC=new T.Color(0xff3e1c)

function pose(t,g,air,casting,speed,dt){
 const settle=1-Math.exp(-dt*12)
 const k=sin(PI*g.dive/1.55)
 const castWave=bellMotion(1-g.windup/.65,.23)
 const clawSweep=g.previous==='claw'?bellMotion(1-g.dive/1.55,.49):0
 const leadVelocity=g.lead
 diveLift+=((leadVelocity?limit(leadVelocity[1]/22,-1,1):0)-diveLift)*(1-Math.exp(-dt*7))
 stepDrive+=((leadVelocity?limit((leadVelocity[0]*cos(g.yaw)-leadVelocity[2]*sin(g.yaw))/24,-1,1):0)-stepDrive)*(1-Math.exp(-dt*6))
 const dazed=min(1,(g.weak*.55+stagger+(g.staggered>0?1:0)))
 const windup=g.warn?1-g.next/1.48:g.channel>0?(.7+.3*sin(t*12)):0
 const finish=!!g.finish,down=g.end==='Defeat',win=g.end==='Victory'
 castBlend+=((casting||finish||g.beamTime>0?1:0)-castBlend)*settle
 airBlend+=((air?1:0)-airBlend)*settle
 drag+=(speed-drag)*(1-Math.exp(-dt*4.5))
 const charge=g.mana/100,run=(1-airBlend)*min(1,speed*2),dash=g.dash/.34
 const stride=sin(gait),float=sin(t*2.85),brace=limit(drag-speed,0,1)
 const bossRate=(typeof atomic!=='undefined'&&atomic.state.destabilize>0)?.14:g.staggered>0?.45:g.frosted>0?.75:1
 const blastW=typeof atomic!=='undefined'?atomic.getWind():0
 const blastPos=max(0,blastW)
 gait+=dt*(5.2+12.8*speed);flap+=(freeze>0?0:dt)*(1.78+.42*g.phase+windup+1.32*k+.49*abs(diveLift))*bossRate
 const beat=sin(flap),swoop=sin(flap-.86)
 flinch=max(0,flinch-dt*3.8);releasePose=max(0,releasePose-dt*2.4);stagger=max(0,stagger-dt*2.5)
 poseFrost=max(0,poseFrost-dt*2.6);poseStorm=max(0,poseStorm-dt*2.4)
 poseBlade=max(0,poseBlade-dt*2.8);poseVoid=max(0,poseVoid-dt*2.4);poseParry=max(0,poseParry-dt*2.6)

 // Vesper Halo Dial, Heart Meridian Rings & Heart Core state color
 const bellow=max(windup,g.windup/.65,g.transition/2.4)
 B.Mantle.scale.set(1+.028*beat,1+.054*beat+.11*bellow,1+.04*beat)
 const threatPitch=limit(Math.atan2(g.bossY+3-g.y,max(5,g.range)),-.56,.62)
 const glance=limit(wrap(Math.atan2(g.x-g.bx,g.z-g.bz)-g.yaw),-.47,.47)
 rotB(B.HeartSun,0,0,-t*.38)
 rotB(B.HeartMoon,0,0,t*.56)
 if(VM.Vesper_SunGlow){
  const col=g.staggered>0||g.weak>0||finish?_cSunW:g.frosted>0?_cSunF:g.channel>0?_cSunC:_cSunN
  VM.Vesper_SunGlow.emissive.copy(col)
  VM.Vesper_SunGlow.emissiveIntensity=g.channel>0?1.8:g.staggered>0||g.weak>0?1.65:1.15
 }
 aura.material.color.set(g.staggered>0||g.weak>0?0x48f7ff:g.frosted>0?0x70d4ff:g.channel>0?0xff4020:0xff8224)
 aura.scale.setScalar(4.4+sin(t*6)+(g.warn||g.channel>0?2.0:0))
 pulse.intensity=14+5*sin(t*4)+(g.warn||g.channel>0?32:0)

 // Vesper head, mantle, jaw & Phase III Eclipse / Frost plumage shift
 rotB(B.Mantle,.048*beat+.24*stagger+(g.staggered>0?.26:0)-.13*diveLift+.12*castWave,.14*stepDrive+.22*clawSweep*(g.pattern%2?1:-1),-.08*sin(flap-.55))
 rotB(B.Skull,threatPitch+.059*beat-(g.warn==='breath'?.66:.29)*bellow+.24*dazed+.30*k,glance-g.roll*.68+.055*sin(t*1.16),-g.roll*.65-.14*sin(t*.86))
 rotB(B.Jaw,.095+.51*bellow+.26*stagger+.082*sin(t*2.72)+.2*castWave+.16*clawSweep,0,0)

 const umbra=g.phase===2?limit(g.age*.57,0,1):0
 const fr=g.frosted>0?min(1,g.frosted/1.5):0
 if(VM.Basalt)VM.Basalt.color.copy(_cMid0).lerp(_cMidU,umbra*.75).lerp(_cMidF,fr*.55)
 if(VM.Garnet)VM.Garnet.color.copy(_cLag0).lerp(_cLagU,umbra*.78).lerp(_cLagF,fr*.52)

 VM.Basalt.emissiveIntensity=1.45+g.phase*.94+bellow*2.1
 VM.Garnet.emissiveIntensity=1.1+3.5*umbra+bellow
 VM.Ember.emissiveIntensity=1.45+bellow*1.8+umbra
 // Linn braces from the hips, opens the shoulder, then follows through at
 // the wrist. Each attack travels through a different plane of motion.
 const castU=1-limit(g.pulseArm/g.castSpan,0,1)
 if(g.pulseArm&&g.beat){
  chainBeat=g.beat
  sampleChain(chainBeat,castU)
 }
 const priority=max(poseFrost,poseStorm,poseVoid,poseBlade,poseParry,releasePose)
 const combo=g.pulseArm&&g.beat?1-priority:0
 dance+=(combo-dance)*(1-Math.exp(-dt*(combo>dance?46:15)))
 const track=strokePose,freedom=.35+.65*airBlend
 danceOffset.lerp(_motionOffset.set(track[0]*dance*freedom,track[1]*dance*airBlend,track[2]*dance*freedom),1-Math.exp(-dt*32))
 const pull=bellMotion(castU,.16)*(1-castU),swing=bellMotion(castU,.42),follow=bellMotion(castU,.72)*castU
 const cross=g.beat===2?-1:g.beat===4?0:1
 const cleave=g.beat===4?swing:0,upper=g.beat===3?swing:0
 const lash=cross*(.56*swing-.37*pull-.26*follow)
 const bolt=bellMotion(1-poseStorm,.25),slice=bellMotion(1-poseBlade,.34)
 const iceThrow=bellMotion(1-poseFrost,.24),fold=bellMotion(1-poseVoid,.31)
 const thrust=bellMotion(1-releasePose,.22),parry=max(poseParry,min(1,g.shield*8))
 const flight=sin(wingTime),dashArc=sin(PI*dash)
 const beam=min(1,g.beamTime*6)
 const rise=g.ascension>0?bellMotion(limit((7.5-g.ascension)/.86,0,1),.45):0
 // Recovery follows the leading hand. Defensive input can interrupt an
 // attack's follow-through without snapping partially extended joints.
 const guardFold=g.shield?limit(((g.loadout?.68:.82)-g.shield)*6,0,1)*limit(g.shield*5,0,1):0
 const sealReach=finish?min(1,g.finish*2.5):0
 const pullBack=poseFrost*poseFrost+poseBlade*poseBlade*.57
 const castPivot=.28*pullBack-.36*fold+.23*bolt-.21*thrust
 const torsoTwist=limit(track[4]*dance+lash*.11+castPivot+.71*slice-.38*iceThrow-.43*thrust+.4*fold,-1.16,1.16)
 const strafe=limit((g.vx*cos(g.heading)-g.vz*sin(g.heading))/18,-1,1)
 const turn=limit(g.bank*1.16,-1,1)
 const drift=limit((g.vy||0)/25,-1,1)
 veer+=(strafe-veer)*(1-Math.exp(-dt*9))
 billow+=(drag+.4*dashArc+.21*brace+.1*float-billow)*(1-Math.exp(-dt*7))
 clutch+=(parry-clutch)*(1-Math.exp(-dt*24))
 glide+=((g.dash||g.lunge?1:0)-glide)*(1-Math.exp(-dt*17))
 focusLift+=((g.ascension>0||beam?1:0)-focusLift)*(1-Math.exp(-dt*10))
 wingTime+=dt*(3.2+1.7*speed+2.1*focusLift)
 // Linn Catalyst orbiting focus & Divine Ascension Seraph Wings
 if(L.Catalyst){
  const activeCast=castBlend+poseFrost+poseStorm+poseVoid+(g.ascension>0?.6:0)
  L.Catalyst.position.set(
   L.Catalyst.userData.restP.x+.10*sin(t*2.2),
   L.Catalyst.userData.restP.y+.08*cos(t*2.6),
   L.Catalyst.userData.restP.z-.12*min(1,activeCast)
  )
  rotB(L.Catalyst,t*1.6,t*2.2+activeCast*2.8,t*1.1)
  L.Catalyst.scale.setScalar(1+.28*min(1,activeCast)-.59*dance)
 }
 const ascA=focusLift
 const livePlay=mode==='play'&&!g.end
 linnEvoBlend+=(((livePlay&&(g.ascension>0||g.beamTime>0))?1:0)-linnEvoBlend)*(1-Math.exp(-dt*7.5))
 if(linnEvoBlend<.005)linnEvoBlend=0
 const vTarget=livePlay?(g.phase===2?1:g.phase===1?.58:0):0
 vesperEvoBlend+=(vTarget-vesperEvoBlend)*(1-Math.exp(-dt*3.8))
 if(vesperEvoBlend<.005)vesperEvoBlend=0
 const evoGain=$('flashes').checked?.65:1
 // Linn Seraphim Sovereign Evolution Regalia (Crown + Winged Pauldrons + Radiant Cathedral Spear!)
 const showLinnEvo=linnEvoBlend>.02&&livePlay
 seraphHalo.visible=linnPauldronGroup.visible=linnSpearGroup.visible=showLinnEvo
 if(showLinnEvo){
  evolveLinnMat.uniforms.uTime.value=t
  evolveLinnMat.uniforms.uAlpha.value=linnEvoBlend
  evolveLinnMat.uniforms.uErode.value=(1-linnEvoBlend)*.82
  evolveLinnMat.uniforms.uGain.value=evoGain
  seraphHalo.scale.setScalar(.72+.32*linnEvoBlend)
  linnPauldronGroup.scale.setScalar(.76+.28*linnEvoBlend)
  linnSpearGroup.scale.setScalar(.62+.42*linnEvoBlend)
 }
 // Vesper Abyssal Archfiend Evolution Regalia (Colossal Demon Crown + Dorsal Spines + Hellfire Talons!)
 const showVesperEvo=vesperEvoBlend>.02&&livePlay&&!g.finish
 vesperCrownGroup.visible=vesperMantleGroup.visible=vesperTalonL.visible=vesperTalonR.visible=showVesperEvo
 if(showVesperEvo){
  const vRage=g.phase===2?1:.18
  evolveVesperMat.uniforms.uTime.value=t
  evolveVesperMat.uniforms.uAlpha.value=min(1,vesperEvoBlend*1.4)
  evolveVesperMat.uniforms.uRage.value=vRage
  evolveVesperMat.uniforms.uGain.value=evoGain
  const vSc=.62+.52*vesperEvoBlend
  vesperCrownGroup.scale.setScalar(vSc)
  vesperMantleGroup.scale.setScalar(vSc)
  vesperTalonL.scale.set(vSc,vSc,vSc);vesperTalonR.scale.set(-vSc,vSc,vSc)
 }
 flightRig.update(g,dt)
 // Shift the center of mass before the upper body releases. Feet counter
 // rotate to meet the floor on contact, trailing leg bends on lift-off.
 const sway=cos(gait)*run
 const hips=.104*stride*run+track[3]*dance-.13*veer*airBlend
 L.Root.position.y=L.Root.userData.restP.y+danceOffset.y+airBlend*(.063*float+.03*flight+.09*rise)
  +.032*run*stride*stride-.041*clutch-.03*brace
 L.Root.position.x=L.Root.userData.restP.x+danceOffset.x+.046*sway+.05*veer*airBlend
 L.Root.position.z=L.Root.userData.restP.z+danceOffset.z
 rotB(L.Root,0,hips,.037*sway+track[5]*dance*.44)
 L.Spine.position.y=L.Spine.userData.restP.y+.014*float-.062*down-.029*pull
 const lean=.13*guardFold-.13*iceThrow+.14*pullBack-.17*beam-.19*thrust+.12*rise-.15*sealReach+track[6]*dance-.18*run+.22*flinch+.15*brace+.08*charge-.64*down+.12*win-.28*slice-.16*glide+.36*blastPos-.12*min(0,blastW)
 rotB(L.Spine,lean,.12*castBlend-.15*run*stride+.63*torsoTwist+.26*blastPos,turn*.12+track[5]*dance*.68-.03*lash)
 rotB(L.Chest,.041*float+.06*airBlend+.14*rise-.16*cleave+.16*blastPos,.44*torsoTwist-.19*pull*cross+.22*blastPos,.13*turn+track[5]*dance*.25)
 rotB(L.Neck,-.38*lean,-.26*torsoTwist,-.08*turn)
 rotB(L.Head,-.05+.037*float+.09*airBlend-.19*down-.32*lean+.06*upper+.12*blastPos,
   -.12*castBlend-.54*torsoTwist+.07*sin(t*.94)-.13*veer-.18*blastPos,-.25*turn-.12*torsoTwist)
 rotB(L.HairTail1,-.08-.59*billow-.27*focusLift-.21*clutch-.12*airBlend-.073*sin(wingTime-.63)-.95*blastPos-.22*blastPos*sin(t*22),.11*veer,
   .086*sin(wingTime-.8)+.34*veer-.19*torsoTwist+.26*blastPos*cos(t*19))

 for(const [s,tag] of sides){
  const primary=s>0,active=cross===s||!cross
  const arm=active?swing:.09*swing,travel=s*stride*run
  const recoilArm=active?pull:0,dragArm=active?follow:0
  const lead=primary?.48*castBlend:.23*charge**3
  const raise=primary?max(2.27*bolt,1.51*iceThrow,1.39*slice,.84*fold):max(.79*bolt,1.65*fold)
  const normalArm=max(1.48*sealReach,1.24*guardFold,1.48*beam,1.06*clutch,1.28*thrust,1.62*rise,raise,primary?1.52*blastPos:.45*blastPos,
    lead+arm*(.94+.44*upper)+.29*dragArm)
  const aimArm=normalArm+(track[primary?10:11]-normalArm)*dance*(1-guardFold)*(1-sealReach)
  const fanArm=track[primary?12:13]*dance
  // The arm points down in chest space. Positive X moves it toward -Z.
  rotB(L['UpperArm_'+tag],
   aimArm-.32*airBlend*(1-min(1,aimArm))*(1-dance)-.52*travel*(1-dance)-.18*recoilArm-.42*glide*(1-slice)-.19*flinch,
   s*(.47*guardFold+.38*sealReach+.28*dashArc+.43*clutch+.48*slice+.26*fold+.29*arm-.39*recoilArm+.26*dragArm+.18*beam+(primary?.72*blastPos:-.35*blastPos)),
   s*(fanArm+(.14+.25*airBlend+.09*float)*(1-dance)+.24*rise-.42*clutch+.61*slice+win*.78+.17*brace+.14*ascA+(primary?-.48*blastPos:.52*blastPos)))
  rotB(L['Forearm_'+tag],.18+.69*guardFold+.36*pullBack+.32*fold+.59*run*(1-dance)+.16*charge+.71*recoilArm+.09*arm+.56*dragArm+.18*dance*(1-arm)+.62*clutch-.13*beam-.16*iceThrow+(primary?1.05*blastPos:.32*blastPos),s*(.15*fold-.23*arm),s*(.16*cleave-.18*thrust))
  rotB(L['Hand_'+tag],.13*dragArm-.24*arm+.26*fold-.27*beam,s*(.21*arm+.16*slice),s*(.07+.16*lead+.3*thrust-.32*dragArm))
  const lift=run*max(0,s*cos(gait)),knee=.06+lift*.82+.41*brace+.38*clutch
  const leg=travel*.6+lift*.34+.23*brace+clutch*(primary?.41:.06)
  const hover=primary?.31+.15*float-.22*glide:-.36+.086*flight-.29*glide
  rotB(L['Thigh_'+tag],leg+airBlend*(hover+s*track[7]*dance*.9),.13*s*clutch,s*(.044+.15*airBlend+.11*clutch)-.19*veer*airBlend)
  rotB(L['Shin_'+tag],-knee-airBlend*.52*max(0,s*track[7]*dance)-airBlend*(primary?.64+.12*float:.28+.1*flight),0,0)
  rotB(L['Foot_'+tag],(1-airBlend)*(knee-leg-.35*lift)-airBlend*(.32+.23*glide),0,0)

  const wing=L['Wing_'+tag]
  const expansion=max(focusLift,clutch)
  const natural=.62+.38*airBlend-.19*dance
  wing.scale.setScalar(natural+(1.06-natural)*expansion)
  const wingBeat=sin(wingTime-.2*s*veer)
  rotB(wing,.093*float+.12*rise+.22*blastPos,s*(-.19*(1-expansion)-.31*dance-.33*drag-.54*glide+.11*cos(wingTime)+.09*clutch-.68*blastPos+.18*blastPos*sin(t*24+s)),
    s*(track[8]*dance-.34*(1-airBlend)*(1-expansion)+(.07+.16*airBlend)*(1-.65*expansion)*wingBeat+.17*brace-.17*glide+.21*rise+.32*blastPos)-.14*turn+track[9]*dance-.13*torsoTwist)
  rotB(L['Cape_'+tag],-.11-.7*billow-.38*focusLift-.26*clutch-.14*sin(wingTime*1.42+s*.64)-.12*airBlend+.11*drift-.92*blastPos-.26*blastPos*sin(t*26+s),
   .14*veer+s*.1*flight,veer*.39-track[5]*dance*.62+s*.096*sin(wingTime-.78)+.19*torsoTwist+s*.28*blastPos*cos(t*21))
  // The attacking claw leads. The opposite arm opens for balance. The
  // membrane and barbed tails complete their strokes after the shoulder.
  const activeClaw=(g.pattern%2?1:-1)===s
  const rake=clawSweep*(activeClaw?1:.34)
  const overhead=g.warn==='meteors'||g.warn==='apocalypse'||g.warn==='high'
  const braceWing=g.warn==='mirror'||g.warn==='gravity'||g.warn==='cataclysm'||g.channel>0
  const command=windup*(overhead?-.88:g.warn==='low'?.54:braceWing?-.41:.04)
  const prep=windup*(g.warn==='claw'?(activeClaw?.4:1):.66)
  const fan=g.previous==='fan'?castWave:0
  const strideWing=flap+s*.28*g.roll
  const drive=sin(strideWing)+.13*sin(2*strideWing)
  const wingFold=(braceWing?.42:-.1)*windup+.44*k+.14*castWave-.14*windup
  rotB(B['Shoulder_'+tag],command+.087*beat+.33*prep-.92*rake-.27*k-.46*fan-.14*bellow+.15*dazed,
   -s*(.19*rake+.23*k+.28*fan-.24*prep)+.1*stepDrive,
   s*(.09+(braceWing?-.67:overhead?.58:0)*windup+.38*prep+.11*cos(flap-.6)-.42*rake-.14*k+.14*fan))
  rotB(B['Talon_'+tag],.08+.18*swoop+.29*prep-.56*rake-.25*castWave,
   s*(.11*sin(flap-.85)-.36*rake),s*(.25*prep-.26*rake+.11*cos(t*2.23)))
  rotB(B['WingInner_'+tag],-.091*beat+.16*diveLift,
   s*(.18*cos(strideWing)+wingFold+(g.mirror>0?.26:0)),
   s*(.27*drive-.04+.27*windup-.21*dazed-.29*k+.19*fan)+g.roll*.29)
  rotB(B['WingMid_'+tag],.09*swoop,s*(.29*k+.14*cos(strideWing-.65)),
   s*(.26*sin(strideWing-.74)-.18*k-.11*castWave),true)
  rotB(B['WingTip_'+tag],.08*cos(strideWing-1.38),s*.13*cos(strideWing-1.15),
   s*(.28*sin(strideWing-1.43)-.24*k+.17*windup),true)
  rotB(B['Tail_'+tag],.14+.26*sin(flap-.78+s*.41)-.46*k+.25*diveLift,
   .32*beat-.34*stepDrive+.18*s*windup,s*.22*cos(t*1.21+s))
  rotB(B['Barb_'+tag],.41*sin(flap-1.61+s*.34)+.15*castWave,
   .53*cos(t*1.64-s*.81)-s*.73*k-.34*stepDrive,.2*swoop)

  const plate=B['ArmorPlate_'+tag],shed=g.phase===1&&g.seals<(s<0?2:1)||g.phase===2
  setBoneVis(plate,!shed)
  if(!shed)rotB(plate,0,0,s*(.14*beat+.32*dazed))
  const crown=B['Crown_'+tag]
  if(crown){
   crown.scale.setScalar(max(.0001,umbra))
   rotB(crown,0,0,s*.11*sin(t*2))
  }
 }
 linnMotion.step(dt);flightRig.balance(g);vesperMotion.step(dt)
 hand.visible=casting||!!releasePose||g.beamTime>0||poseFrost>0||poseStorm>0
}

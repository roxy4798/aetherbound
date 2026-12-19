// Sanctuary ascent, drifting carved monoliths, eclipse debris, and smooth follow chase camera.
const dock=group(scene)
for(const o of [floor,marble,compassRose,garden,grass])dock.add(o)
dock.scale.set(.34,1,.34);dock.position.z=24
temple.scale.set(2.3,1.65,2.3)
arcades.scale.set(2.1,1.95,2.1)

const pillars=group(scene)
const pillarMats=[],pillarArchMats=[]
for(let i=0;i<10;i++){
 const a=i*2.4,d=86+rand()*12,h=6+rand()*26,sc=1.18+rand()*.55
 const px=sin(a)*d,pz=cos(a)*d
 _mObj.position.set(px,h,pz);_mObj.rotation.set(0,a+PI*.5,0);_mObj.scale.set(sc*1.12,sc*1.28,sc*1.12);_mObj.updateMatrix()
 pillarMats.push(_mObj.matrix.clone())
 if(i%3===0){
  _mObj.position.set(px*.84,h-2,pz*.84);_mObj.rotation.set(0,a,0);_mObj.scale.setScalar(sc*.92);_mObj.updateMatrix()
  pillarArchMats.push(_mObj.matrix.clone())
 }
 if(i%2===0){
  const m=mesh(scene,new T.PlaneGeometry(4.2,64),falls[0].material,px-sin(a)*5.5,h-26,pz-cos(a)*5.5)
  m.rotation.y=a+PI;falls.push(m)
 }
}
instanceGlbProp(pillars,GLB.sanctum,'Sanctum_Pillar',pillarMats,false)
instanceGlbProp(pillars,GLB.sanctum,'Sanctum_Arch',pillarArchMats,false)

// Drifting Meridian Ruins (Blender carved obsidian-alabaster-gold rune monoliths with glowing crystal crowns!)
const stones=ruins.map(o=>{
 const g=group(scene)
 const mono=mountGlbProp(GLB.sanctum,'Sanctum_Monolith',false)
 if(mono){
  mono.scale.setScalar(o.r*.62)
  g.add(mono)
 }
 const hoop=ring(g,gold,o.r*1.12,o.r*.038);hoop.rotation.x=1.18
 return g
})

const sunken=group(scene)
const sunkenPillars=[],sunkenMonos=[]
for(let i=0;i<14;i++){
 const a=i*tau/14,d=48+rand()*22,h=-18-rand()*10,sc=.72+rand()*.55
 _mObj.position.set(sin(a)*d,h,cos(a)*d);_mObj.rotation.set(.06*sin(i),a,.06*cos(i));_mObj.scale.setScalar(sc);_mObj.updateMatrix()
 if(i%2===0)sunkenPillars.push(_mObj.matrix.clone())
 else sunkenMonos.push(_mObj.matrix.clone())
}
instanceGlbProp(sunken,GLB.sanctum,'Sanctum_Pillar',sunkenPillars,false)
instanceGlbProp(sunken,GLB.sanctum,'Sanctum_Monolith',sunkenMonos,false)

const moonAura=glow(owl,0x4ee6ff,4.8,0,0,-2.85)

// Sculpted golden-aqua casting halo around Linn's catalyst hand
const magic=group(L.Hand_R,0,.04,0)
for(let i=0;i<2;i++)ring(magic,i===0?sun:ice,.34+i*.09,.014).rotation.x=i*.85
const chargeLight=put(hero,new T.PointLight(0xffbe5c,0,6),.65,1.45,.4)

// Eclipse floating monolith shards (clean dark basalt, subtle scale, never obscuring Vesper)
const motes=group(scene)
for(let j=0;j<96;j++){
 const a=rand()*tau,d=92+rand()*68
 const m=mesh(motes,new T.IcosahedronGeometry(.5+rand()*1.9),0x161730,sin(a)*d,rand()*70-2,cos(a)*d)
 m.scale.y=1.2+rand()*2.2
}
bake(motes)

let lastPhase=-1
function ascend(g,t,speed){
 const lift=limit(g.age/2.5,0,1)
 const fade=lift*lift*(3-2*lift)
 const stage=g.phase===0?0:g.phase-1+fade
 const ascFx=g.beamTime>0?min(1,g.beamTime/.22):g.ascension>0?min(1,g.ascension/.55):0
 const demUlt=g.channel>0?min(1,1-g.channel/g.channelMax+.35):g.danger&&(g.danger.kind==='apocalypse'||g.danger.kind==='gravity')?(g.danger.active?1:limit(1-g.next/1.48,0,1)*.75):g.phase===2&&g.transition>0?sin(min(1,g.transition/2.4)*PI):0
 if(lastPhase!==g.phase){
  sky.material.uniforms.umbra.value.set(-sin(g.heading+.36),.31,-cos(g.heading+.36))
  lastPhase=g.phase
 }
 if(g.phase===2&&g.age<2.5)sky.material.uniforms.umbra.value.set(-sin(g.heading-.48),.25,-cos(g.heading-.48))
 sky.material.uniforms.eclipse.value=g.end?stage:stage+(1-min(1,stage))*[0,.78,1.54][g.route]
 sky.material.uniforms.ascend.value=ascFx
 sky.material.uniforms.demonUlt.value=demUlt

 dock.position.y=-stage*34;dock.rotation.x=stage*.75;dock.visible=stage<1
 motes.visible=stage>1;motes.rotation.y=t*.03;motes.position.y=-(2-stage)*78
 sunken.rotation.y=t*.005
 banks.position.y=stage*4

 // God-rays adapt per phase and stay crisp golden cathedral shafts during Divine Ascension (no sky washout!)
 godRayMat.uniforms.uColor.value.set(g.ascension>0||g.beamTime>0?0xffc966:[0xffe2b0,0x8fdcff,0xff9658][g.phase])
 godRayMat.uniforms.uAlpha.value=g.ascension>0||g.beamTime>0?.075:[.13,.085,.07][g.phase]

 stones.forEach((m,i)=>{
  const o=ruins[i]
  m.visible=g.phase>0&&!m.userData.cut
  m.position.set(o.x,shardY(g,o),o.z)
  m.rotation.set(.32*sin(t*.78+i),t*.46+i,.40*cos(t*.9+i))
 })
 setBoneVis(B.HaloDial,g.phase!==1)
 setBoneVis(B.HeartSun,true);setBoneVis(B.HeartMoon,true)
 moonAura.visible=true

 magic.visible=(g.mana>=99.99||g.ascension>0)&&!g.end
 magic.rotation.set(t*3.2,t*2.1,t*1.65)
 chargeLight.intensity=g.ascension>0?5.5:magic.visible?2.6+sin(t*6):0
 chargeLight.color.set(g.ascension>0?0x7ef7ff:0xffbe5c)

 // Authoritative per-phase light rig + Sovereign Eclipse Domain & Abyssal Cataclysm chiaroscuro!
 hemi.intensity=max(.22,1.18-.28*stage-ascFx*.62-demUlt*.48)
 key.intensity=2.85-.35*stage+ascFx*.55-demUlt*.45
 rimKey.intensity=1.65+.45*stage+ascFx*1.85+demUlt*1.45
 rimUniform.color.value.set(ascFx>.1?0xffdc78:demUlt>.1?0xff3c14:[0x9ceeff,0x7ce0ff,0xff9452][g.phase])
 rimUniform.power.value=.38+.22*stage+ascFx*.72+demUlt*.55

 const snap=.25
 const kx=Math.round((g.x-34)/snap)*snap,ky=Math.round((44+g.y)/snap)*snap,kz=Math.round((g.z+20)/snap)*snap
 key.position.set(kx,ky,kz)
 key.target.position.set(Math.round(g.x/snap)*snap,Math.round(g.y/snap)*snap,Math.round(g.z/snap)*snap)
 key.target.updateMatrixWorld()
 scene.fog.density=.0068-.0012*stage+ascFx*.0028+demUlt*.0022
 if(ascFx>.02)scene.fog.color.lerp(_ascFogCol.setHex(0x0b1230),ascFx*.92)
 else if(demUlt>.02)scene.fog.color.lerp(_ascFogCol.setHex(0x220814),demUlt*.86)
}

// Dampen the camera arm in player space. Translation and presentation use the same sample.
let camInit=false,zoomBlend=0,beamPan=0,dashFov=0
const camOffset=V(),aimOffset=V(),arm=V(),eye=V(),aim=V(),obstacleTest=V(),_ascFogCol=new T.Color()
function chase(g,dt,speed,reduced){
 const s=sin(g.heading),c=cos(g.heading),sens=+$('sens').value/100
 const pitch=g.tracking?limit(Math.atan2(g.bossY-g.y-1,max(6,g.range))*.82,-.62,.54):g.pitch*.68
 if(!camInit){beamPan=0;dashFov=0}
 beamPan+=((g.beamTime&&!reduced?1:0)-beamPan)*(1-Math.exp(-dt*7.5))
 // Dynamic supersonic FOV whip-kick during Right-Click Phantom Dash & Solar Judgement!
 const wantFov=reduced?0:(g.dash>0?6.8:g.beamTime>0?5.5:g.ascension>0?2.6:0)
 dashFov+=(wantFov-dashFov)*(1-Math.exp(-dt*(wantFov>dashFov?24:9)))
 const baseFov=innerWidth/innerHeight<1.36?54:47
 if(abs(camera.fov-(baseFov+dashFov))>.02){camera.fov=baseFov+dashFov;camera.updateProjectionMatrix()}
 const dashPull=g.dash>0&&!reduced?sin((1-g.dash/.34)*PI)*1.15:0
 const lateral=g.tracking?1.25+focusLift*1.85-.93*clutch+limit(-g.bank,-.5,.5)+beamPan*8.8:0
 const back=6.65+speed*(reduced?.12:.82)+focusLift*2.25+clutch*1.28+4.2*beamPan+dashPull
 eye.set(g.x,g.y+1.25+beamPan*.35,g.z)
 arm.set(s*back*cos(pitch)+c*lateral,1.42-back*sin(pitch),c*back*cos(pitch)-s*lateral)
 aim.set(-s*20,.6+Math.tan(pitch)*20,-c*20)
 const k=camInit?1-Math.exp(-dt*24*sens):1
 camOffset.lerp(arm,k);aimOffset.lerp(aim,k)
 camInit=true
 camera.position.copy(eye).add(camOffset)
 camera.position.y=max(.45,camera.position.y)
 // A rock crossing the boom is clipped out until the sightline clears. Never
 // retract into the hero or move the camera through the solid collision hull.
 if(g.phase)for(let j=0;j<stones.length;j++){
  const o=ruins[j],rock=stones[j]
  obstacleTest.set(o.x,shardY(g,o),o.z).sub(eye)
  const t=limit(obstacleTest.dot(camOffset)/camOffset.lengthSq(),0,1)
  const d=obstacleTest.addScaledVector(camOffset,-t).length()
  const clearance=o.r*1.64+(rock.userData.cut?.62:.28)
  rock.userData.cut=d<clearance
 }
 camera.lookAt(aim.copy(eye).add(aimOffset))
 if(!reduced){
  const sk=shake*shake*Number($('shakeRange').value)*.01
  camera.rotateZ(-g.bank*.042+sin(clock*45)*sk*.018)
  camera.rotateX(cos(clock*42)*sk*.014)
  camera.rotateY((g.bank<0?-1:1)*sk*.022)
 }
}

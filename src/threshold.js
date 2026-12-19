// Direct-to-Arena Main Menu & Victory Vista — Unified Single-Scene Architecture.
// Renders Linn, Vesper, and the real Meridian Sanctum directly inside `scene` so
// zero duplicate `haven` scene, zero 680 procedural reeds, and zero scene-swap recompile
// ever stall page open or Take Flight!
const sanctuaryGold=new T.Color(0xff8151),_menuFogDawn=new T.Color(0xebc6a8),_menuFogStorm=new T.Color(0x28476e),_menuFogSol=new T.Color(0x6e2c38)
let havenTime=0,titlePointer=0,launching=false

// Victory epilogue rising golden answer motes mounted lazily inside `scene` (hidden during play/menu)
let answers=null
function ensureAnswers(){
 if(answers)return
 answers=group(scene);answers.visible=false
 for(let i=0;i<28;i++){
  const side=i%2?1:-1
  const light=group(answers,side*(3.2+rand()*20),-3,6-rand()*26)
  plume(light,sun,0,-.35,0,.74,.12,0)
  glow(light,0xffc254,2.2,0,0,.16)
 }
}

function shore(dt,won=false){
 const reduced=$('motion').checked
 havenTime+=dt*(reduced?.12:1)
 const t=havenTime
 const u=won?min(1,(clock-endTime)/2.4):0
 const drift=won&&mode==='result'?min(1,(clock-endTime-3.25)/.91):0
 const turn=max(0,drift)*max(0,drift)*(3-2*max(0,drift))
 const rIdx=route()

 // Ensure hero & owl live permanently in the single `scene` (zero scene transfer!)
 if(hero.parent!==scene)scene.add(hero)
 if(owl.parent!==scene)scene.add(owl)
 hero.visible=owl.visible=true
 vesperRig.inner.visible=!won
 if(won){
  ensureAnswers()
  answers.visible=true
  answers.children.forEach((m,i)=>{
   const h=limit((clock-endTime-.5-i*.04)*.82,0,1)
   m.scale.setScalar(h*(.91+.19*sin(2*t+i)));m.position.y=-3+h*(6.5+4*sin(18.2*i))+.42*cos(t+i)
  })
 }else if(answers){answers.visible=false}

 // Frame Linn hovering heroically above the Meridian Sanctum dais facing Vesper cleanly above the footer dock!
 dock.visible=true;dock.position.y=0;dock.rotation.x=0
 motes.visible=false;banks.position.y=0
 stones.forEach(m=>{m.visible=false})
 hero.position.set(0,won?.22:2.62+.18*sin(t*1.65),22.8);hero.scale.setScalar(won?1.0:1.02)
 hero.rotation.set(0,-.08+.03*sin(t*.75),0)
 owl.position.set(.85*sin(t*.36),9.2+.42*sin(t*.52)+u*3.2,-4.8+sin(t*.32)*1.8)
 owl.scale.setScalar(.86+u*.16);owl.rotation.set(.14,-.12*cos(t*.26),.14*sin(t*.48))
 setBoneVis(B.HaloDial,true);magic.visible=hand.visible=false;wards.forEach(m=>m.visible=false)
 const rest={...fresh(rIdx,loadout()),end:won?'Victory':''}
 pose(t,rest,!won,false,0,dt*(reduced?.24:1))
 scars.visible=!won
 if(won){
  const salute=sin(PI*limit((clock-endTime)/4.2,0,1))
  rotB(L.UpperArm_R,(.34+1.55*salute),0,.24+.36*salute)
  rotB(L.Forearm_R,(.20+.75*salute),0,0)
  rotB(L.UpperArm_L,.16,0,-(.20+.18*salute))
  rotB(L.Head,.24*salute-.06,0,0)
  rotB(L.Spine,0,.10+.30*salute,0)
  hand.visible=salute>.48
 }
 setBoneVis(B.HeartMoon,true);setBoneVis(B.HeartSun,true)
 heart.visible=!won;aura.visible=!won;moonAura.visible=!won
 pulse.intensity=won?0:16+4*sin(t*3.2)
 if(won&&VM.Vesper_SunGlow)VM.Vesper_SunGlow.emissive.set(0x52f2ff)

 // Sky Route 0/1/2 transforms the live 3D Main Menu sky, lighting & fog immediately!
 sky.material.uniforms.eclipse.value=won?0:[0,.82,1.62][rIdx]
 sky.material.uniforms.ascend.value=0
 sky.material.uniforms.demonUlt.value=0
 sky.material.uniforms.atomic.value=0
 sky.material.uniforms.umbra.value.set(0,.26,-1)
 hemi.intensity=won?1.24:[1.15,.92,.74][rIdx]
 key.intensity=won?3.1:[2.95,2.45,2.75][rIdx]
 rimKey.intensity=won?1.75:[1.85,2.05,2.15][rIdx]
 key.color.setHex(won?0xffe8be:[0xffe2b4,0x9cc8ff,0xff8254][rIdx])
 rimKey.color.setHex(won?0x7cecff:[0x78dcff,0x66f0ff,0xff9e44][rIdx])
 scene.fog.color.copy(won?_menuFogDawn:rIdx===1?_menuFogStorm:rIdx===2?_menuFogSol:_menuFogDawn)
 scene.fog.density=won?.0055:[.0058,.0066,.0072][rIdx]
 vapor.opacity=.62;vapor.color.setHex(won?0xfff1e2:[0xfff1e2,0x78bcd8,0x482c42][rIdx])

 camera.fov=innerWidth/innerHeight<1.36?54:47
 camera.updateProjectionMatrix()
 camera.position.set(.26*sin(t*.17)+titlePointer*.28,won?3.25:4.35+.06*sin(.39*t),30.4+.22*cos(t*.23)-u*.4)
 camera.lookAt(-6.2*turn,won?5.8:5.4,-5)
 weather(t);valley(t);regalia(t,rest,0,true)
 rimUniform.color.value.set(won?0xffdf9e:rIdx===1?0x84e6ff:0xffcf94)
 rimUniform.power.value=.52
 key.shadow.intensity=0;renderer.shadowMap.needsUpdate=false
 post.setGrade(rIdx===2&&!won?2:0,0,true)
 post.render(scene,camera,dt)
}

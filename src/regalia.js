// Wing seals, skyfall telegraph, and 3D lock-on brackets.
const wards=[]
for(const side of [-1,1]){
 const ward=group(owl,side*3.8,1.35,2.45)
 wards.push(ward)
 ring(ward,ice,1.10,.06);ring(ward,gold,1.28,.085)
 for(let j=0;j<6;j++){
  const spike=group(ward);spike.rotation.z=j*PI/3
  plume(spike,cream,0,.92,0,.76,.19,0)
 }
 plume(ward,ice,0,-.88,.1,1.76,.56,0)
 bake(ward);glow(ward,0x48f5ff,4.2,0,0,.35)
}

// Skyfall dive telegraph (crisp edge rings, never solid view-blocking orange sphere!)
const threat=group(scene)
for(let j=0;j<3;j++){
 const hoop=ring(threat,j===0?sun:fire,7.8,.075)
 if(j===0)hoop.rotation.x=PI/2
 if(j===1)hoop.rotation.y=PI/2
}

// Crisp 3D Weak-Point Target Bracket (changes color for exposed/frosted/interrupt/sync!)
const targeting=group(scene)
const mark=lit(0xfffdf2,1.6),outline=lit(0x0a1b38,1)
for(const material of [mark,outline])Object.assign(material,{depthTest:false,depthWrite:false,transparent:true,opacity:.94})
for(let j=0;j<4;j++){
 const compass=group(targeting);compass.rotation.z=j*PI/2
 plume(compass,outline,0,.82,0,.66,.165,0).renderOrder=20
 plume(compass,mark,0,.88,0,.52,.098,0).renderOrder=21
}

function regalia(t,g,speed,intro){
 wards.forEach((m,i)=>{
  const s=i?1:-1
  wards[i].visible=g.seals>=(i?1:2)
  if(wards[i].visible){
   const anchor=focus({...g,seals:i?1:2})
   wards[i].position.copy(owl.worldToLocal(V(...anchor)))
  }
  wards[i].rotation.z=s*t*1.35
 })
 threat.visible=!!g.lock
 if(g.lock){threat.position.set(...g.lock);threat.rotation.y=t*1.2}
 targeting.visible=!intro&&!g.end
 targeting.position.set(...focus(g))
 targeting.quaternion.copy(camera.quaternion);targeting.rotateZ(t*.42)
 const col=g.channel>0?0xff7642:g.staggered>0?0x70f8ff:g.frosted>0?0x88e4ff:g.sync&&g.mana>=99.99?0xffd866:0xfffdf2
 mark.color.set(col).multiplyScalar(1.55)
 targeting.scale.setScalar(max(.022*g.range,g.finish?1.85:g.seals?1.52:1.15))
}

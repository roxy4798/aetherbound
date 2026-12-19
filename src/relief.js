// Dynamic Wing-Mantle & Combat Impact Rim Lamp (replaces opaque plastic carving cutouts; preserves flightRig stats API).
const relief=(()=>{
 const root=group(scene)
 const lamp=put(scene,new T.PointLight(0xffbc45,0,16))
 let fly=0,guard=0,shock=0,dashGlow=0
 function emit(e){
  if(e==='parry'){flightRig.impact();shock=1.2}
  else if(e==='dash'||e==='perfect'){dashGlow=1;shock=max(shock,.55)}
  else if(['judgement','ascendStart','shatterstorm','cosmicCollapse','convergence','tempest','clashWin'].includes(e))shock=1.2
  else if(['fracture','heaven','frostHit','thunderfall','bladeHit','bladeExecHit','nova'].includes(e))shock=max(shock,.6)
 }
 function reset(){fly=guard=shock=dashGlow=0;lamp.intensity=0}
 function update(g,t,dt){
  if(mode!=='play'||g.end){reset();return}
  shock=max(0,shock-dt*3.8)
  dashGlow=max(0,dashGlow-dt*4.2)
  const wings=flightRig.stats();guard=wings.guard;fly=wings.fly
  lamp.position.copy(hero.position);lamp.position.y+=2.1;lamp.position.z+=.9
  lamp.color.set(guard>.12?0xffa828:dashGlow>.15?0x38d8ff:fly>.25?0xffcf64:0x56caff)
  lamp.intensity=(guard*2.8+fly*2.6+dashGlow*3.4+shock*4.2)*($('flashes').checked?.42:1)
 }
 return {root,reset,emit,update,stats:flightRig.stats}
})()

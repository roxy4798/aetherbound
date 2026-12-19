// Shared decision logic. Browser tests send physical inputs, never mutate game state.
function controls(g,style='expert'){
 const hint=g.warn||g.wave?.type
 const expert=['expert','precision','boost'].includes(style),dodge=expert||['basic','evade','nova'].includes(style)
 const height=g.phase?56:31
 const target=hint==='low'?(g.phase?25:11):hint==='high'?13:g.bossY-1+(g.seals?1.3:0)
 let x=Math.sin(g.time*.75)>0?.86:-.86
 if(g.phase===1)x*=.6
 if(hint==='fan')x=.98
 if(g.lock)x=g.vx>0?-.9:.9
 return {
  boost:style==='boost'&&g.range>26,mouse:style!=='stationary',mx:dodge?x:.88,
  alt:expert?Math.max(.05,Math.min(.9,target/height)):hint==='high'?.19:hint==='low'?.53:.38,
  dash:dodge&&style!=='nova'&&g.wave?.type==='ring'&&!g.wave.passed&&g.wave.gap/g.wave.rate<.26,
  fire:g.finish?g.finish>.8:!(dodge&&style!=='evade'&&g.mana>=99.99&&(!expert||style==='precision'||g.seals||g.sync||g.weak>.1&&g.weak<.5||Math.floor(g.time)%5===0))
 }
}
module.exports=controls

const assert=require('node:assert/strict'),fs=require('node:fs')
const {fresh,tick}=new Function(['flight','sim'].map(f=>fs.readFileSync('src/'+f+'.js','utf8')).join('\n')+';return {fresh,tick}')()
const found=[],attempts=[]
search:for(const alt of [.12,.20,.28,.36]){
 for(const mx of [0,.5,-.5]){
  const held=fresh(),keys={mouse:true,mx,alt,fire:true}
  let readyAt=null,branches=0
  for(let i=0;i<2400&&!held.end;i++){
   tick(held,keys)
   if(held.mana<99.99||i%12)continue
   if(readyAt===null)readyAt=+held.time.toFixed(2)
   branches++
   const branch=structuredClone(held),release=held.time
   while(!branch.end&&branch.time<release+1.6&&!branch.clash)tick(branch,{...keys,fire:false})
   if(branch.clash){found.push({alt,mx,release:+release.toFixed(2),collision:+branch.time.toFixed(3),hp:branch.hp,shots:branch.fired,player:[held.x,held.y,held.z],boss:[held.bx,held.bossY,held.bz],bossHp:held.boss,next:held.next,enemyShots:held.shots.filter(s=>s.enemy).length,pattern:held.pattern,warn:held.warn});break search}
  }
  attempts.push({alt,mx,readyAt,branches,end:held.end,hp:held.hp,pattern:held.pattern})
 }
}
if(!found.length)console.error(JSON.stringify({attempts}))
assert(found.length,'no collision found from fresh state using ordinary controls')
console.log(JSON.stringify({kind:'accelerated deterministic simulation; no injected state',found}))
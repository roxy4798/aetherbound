const assert=require('node:assert/strict'),fs=require('node:fs')
const {fresh,tick,HP,pilot,solid,ruins,shardY}=new Function(['flight','sim'].map(f=>fs.readFileSync('src/'+f+'.js','utf8')).join('\n')+';return {fresh,tick,HP,pilot,solid,ruins,shardY}')()
const controls=require('./strategy.cjs')
function duel(style,route=0){
 const g=fresh(route),seen=new Set(),phases=new Set(),trace=[]
 let k
 for(let i=0;i<18100&&!g.end;i++){
  if(i%7===0)k=controls(g,style)
  tick(g,k,e=>seen.add(e));phases.add(g.phase)
  if(i%120===0)trace.push([g.time,g.phase,g.x,g.y,g.z,g.facing,g.bx,g.bossY,g.bz,g.yaw,g.range])
 }
 if(style==='expert'&&route===0)fs.writeFileSync('qa/trace.json',JSON.stringify(trace))
 return {style,route,skims:g.slips,tailwind:g.links,end:g.end,hp:g.hp,score:g.score,seconds:+g.time.toFixed(2),perfect:g.perfect,graze:g.graze,combos:g.combos,sync:g.resonance,precision:g.precision,releases:g.releases,contacts:g.contacts,phases:[...phases],seen:[...seen]}
}
const results=['stationary','continuous','basic','expert','evade','nova','precision','boost'].map(s=>duel(s))
console.table(results.map(({seen,phases,...r})=>r))
fs.writeFileSync('qa/strategies.json',JSON.stringify(results,null,2))
module.exports={fresh,tick,HP,pilot,solid,ruins,shardY,results,duel}

// V7 Combat Balance & Anti-Mash Proof: compares Basic Starfire Spam vs Skilled Elemental Combo Play.
const fs=require('fs'),vm=require('vm')
const ctx={Math,console}
vm.createContext(ctx)
vm.runInContext(fs.readFileSync('src/flight.js','utf8')+'\n'+fs.readFileSync('src/sim.js','utf8'),ctx)

function runStrategy(name,decideInput,route=0,loadout=0){
 const g=ctx.fresh(route,loadout)
 let events=0
 while(!g.end&&g.time<155){
  const k=decideInput(g)
  ctx.tick(g,k,()=>{events++})
 }
 return {
  strategy:name,end:g.end,time:Number(g.time.toFixed(2)),hp:g.hp,
  bossLeft:Math.round(g.boss),score:g.score,combos:g.combos,
  parries:g.parries,perfect:g.perfect,staggers:g.staggers,
  interrupts:g.interrupts,ultimates:g.ultimates,
  accuracy:ctx.accuracy(g)
 }
}

const results=[
 runStrategy('1. Stationary idle (danger check)',()=>({})),
 runStrategy('2. Pure Starfire spam (moving, LMB only)',g=>({
  mouse:true,mx:Math.sin(g.time*1.3)*.65,alt:.42+.2*Math.sin(g.time*.8),fire:true
 })),
 runStrategy('3. Intermediate (Starfire + Nova + Dash)',g=>{
  const ringSoon=g.wave&&g.wave.type==='ring'&&!g.wave.passed&&g.wave.gap/g.wave.rate<.22
  const alt=g.wave?.type==='low'?.78:g.wave?.type==='high'?.12:.45
  if(g.finish)return {mouse:true,mx:0,alt:.4,fire:g.finish>.42}
  return {
   mouse:true,mx:Math.sin(g.time*1.4)*.75,alt,
   fire:!(g.mana>=99.99),dash:!!ringSoon||!!g.lock
  }
 }),
 runStrategy('4. Skilled Celestial Combo Weaver (Vanguard)',g=>{
  const ringSoon=g.wave&&!g.wave.passed&&g.wave.gap/g.wave.rate<.20
  const parryWindow=(ringSoon&&g.wave.type==='ring')||(g.lock&&g.dive>0&&g.dive<.82&&g.cdShield<=0)
  const dashWindow=(ringSoon&&g.wave.type==='ring'&&g.cdShield>0)||(g.lock&&g.dive>0&&g.dive<.85&&g.cdShield>0)
  const alt=g.wave?.type==='low'?.82:g.wave?.type==='high'?.10:Math.max(.18,Math.min(.78,(g.bossY-1)/48))
  if(g.finish)return {mouse:true,mx:0,alt:.4,fire:g.finish>.42}
  const wantFrost=g.cdFrost<=0&&g.frosted<=0
  const wantStorm=g.cdStorm<=0&&(g.channel>0||g.frosted>0||g.counterReady>0||(g.voidRift&&g.voidRift.life<2.5))
  const wantVoid=g.cdVoid<=0&&!g.voidRift&&g.time>4
  const wantBlade=g.cdBlade<=0&&(g.dashPrime>0||g.mirror>0||g.staggered>0||g.time>8)
  const wantUlt=(g.ascensionGauge>=100&&g.ascension<=0)||(g.ascension>0&&g.ascension<2.5&&g.beamTime<=0)
  const releaseNova=g.mana>=99.99&&(g.sync||g.voidRift||g.seals>0||g.mirror>0||g.lockedHeart)
  return {
   mouse:true,mx:Math.sin(g.time*1.5)*.72,alt,
   fire:!releaseNova,shield:!!parryWindow,dash:!!dashWindow,
   frost:wantFrost,storm:wantStorm,void:wantVoid,blade:wantBlade,ult:wantUlt
  }
 },0,0),
 runStrategy('5. Skilled Combo Weaver (Tempest loadout)',g=>{
  const ringSoon=g.wave&&!g.wave.passed&&g.wave.gap/g.wave.rate<.20
  const parryWindow=(ringSoon&&g.wave.type==='ring')||(g.lock&&g.dive>0&&g.dive<.82&&g.cdShield<=0)
  const alt=g.wave?.type==='low'?.82:g.wave?.type==='high'?.10:Math.max(.18,Math.min(.78,(g.bossY-1)/48))
  if(g.finish)return {mouse:true,mx:0,alt:.4,fire:g.finish>.42}
  return {
   mouse:true,mx:Math.cos(g.time*1.4)*.72,alt,
   fire:!(g.mana>=99.99&&(g.sync||g.seals>0||g.lockedHeart)),
   shield:!!parryWindow,dash:!!g.lock&&g.cdShield>0,
   frost:g.cdFrost<=0&&g.frosted<=0,
   storm:g.cdStorm<=0&&(g.channel>0||g.frosted>0||g.counterReady>0),
   void:g.cdVoid<=0&&!g.voidRift&&g.time>4,
   blade:g.cdBlade<=0&&(g.dashPrime>0||g.mirror>0||g.staggered>0),
   ult:(g.ascensionGauge>=100&&g.ascension<=0)||(g.ascension>0&&g.ascension<2.5&&g.beamTime<=0)
  }
 },1,1)
]
console.table(results)
fs.writeFileSync(process.argv[2]||'qa/v7-strategies.json',JSON.stringify(results,null,2))


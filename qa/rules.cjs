const assert=require('node:assert/strict'),fs=require('fs')
const {fresh,tick,HP,decide,solid,ruins,shardY}=new Function(['flight','sim'].map(f=>fs.readFileSync('src/'+f+'.js','utf8')).join('\n')+';return {fresh,tick,HP,decide,solid,ruins,shardY}')()
const make=(extra={})=>Object.assign(fresh(),{time:12,y:9,z:31,events:[]},extra)
function run(g,n,k={}){
 for(let i=0;i<n;++i)tick(g,k,e=>g.events.push(e))
 for(const x of ['x','y','z','boss','heading','score','hp','vx','vy','vz'])assert(Number.isFinite(g[x]))
 return g
}
const combo=(g,text)=>assert(g.comboLog.some(c=>c.label.includes(text)),text)
const hold=run(make(),140,{fire:true})
assert(hold.starCount>=4);assert(hold.events.includes('heaven'))
// One contact group per cast. All decorative prongs collapse into that
// group's impact. Never award the shatter bonus during the windup.
const casts=make(),released=[],impacts=[]
for(let i=0;i<140;i++){
 tick(casts,{fire:true},(event,p,shot)=>{
  if(event==='cast')released.push([casts.beat,i])
  if(shot&&shot.kind==='star'){
   assert(['crit','hit'].includes(event))
   assert.equal(shot.draw,0);assert(shot.life<shot.initialLife)
   assert(p.every(Number.isFinite));impacts.push([shot.stage,i])
  }
 })
 if(i<6)assert.equal(casts.damage,0)
}
assert.deepEqual(impacts.map(x=>x[0]),[1,2,3,4])
for(let i=0;i<4;i++)assert(impacts[i][1]>released[i][1])
assert.equal(casts.hits,4)
const normal=run(make({beatWindow:.5,beat:3,held:true}),70,{fire:true})
const timed=run(make({beatWindow:.5,beat:3}),70,{fire:true})
assert(timed.beatsWon===1&&timed.damage>2*normal.damage)
const shatter=run(run(make(),42,{frost:true}),2,{storm:true})
combo(shatter,'SHATTERSTORM');assert.equal(shatter.frosted,0)
const convergence=make()
while(!convergence.comboLog.length&&convergence.time<13)run(convergence,1,{void:true,frost:true})
combo(convergence,'CONVERGENCE');assert(convergence.shots.some(s=>s.kind==='meteor'))
const voidNova=run(run(make({mana:100,held:true}),1,{fire:true,void:true}),54)
combo(voidNova,'COSMIC COLLAPSE');assert(!voidNova.voidRift)
const sup=run(make({time:12.94,wind:2,mana:100,held:true,vx:17}),65,{right:true})
combo(sup,'SUPERNOVA')
const phantom=run(run(make(),2,{dash:true}),42,{blade:true})
combo(phantom,'PHANTOM EXECUTION')
const wave=()=>({type:'ring',x:0,z:0,r:30.5,gap:.5,rate:30})
const block=run(make({wave:wave()}),1,{shield:true})
assert.equal(block.parries,1);assert.equal(block.hp,100)
combo(run(block,45,{blade:true}),'DIVINE COUNTER')
assert.equal(run(make({wave:wave()}),1,{dash:true}).perfect,1)
assert(run(make({wave:wave()}),1).hp<100)
const ult=run(make({ascensionGauge:100}),2,{ult:true})
run(ult,42,{frost:true});run(ult,2,{storm:true});combo(ult,'CELESTIAL CONVERGENCE')
run(ult,1,{ult:true});run(ult,175)
assert.equal(ult.events.filter(e=>e==='beamStart').length,1)
const auto=run(make({ascension:.01}),36);assert.equal(auto.events.filter(e=>e==='beamStart').length,1)
assert.equal(run(make({channel:2}),1,{storm:true}).interrupts,1)
const checked=[]
for(const [phase,pattern,kind] of [[0,0,'fan'],[0,1,'claw'],[0,2,'breath'],[0,3,'ring'],[1,1,'meteors'],[1,2,'cataclysm'],[2,0,'gravity'],[2,2,'cataclysm'],[2,6,'apocalypse'],[2,3,'dive']]){
 const scenario=()=>make({phase,pattern,next:.22,boss:[HP,11100,5200][phase],z:20})
 let g=scenario();assert.equal(decide(g),kind)
 run(g,1);assert.equal(g.warn,kind);assert.equal(g.hp,100)
 if(['breath','meteors','gravity','apocalypse'].includes(kind)){
  assert(run(g,40).hp<100)
  const h=run(scenario(),40,{shield:true});assert.equal(h.hp,100);assert.equal(h.parries,1)
 }
 checked.push(kind)
}
const heart=run(make({finish:.12}),34)
assert.equal(run(heart,1,{fire:true}).end,'Victory')
assert.equal(run(make({finish:7.99}),6).end,'Defeat')
const rock=ruins[3],phase=make({age:6,phase:1})
assert.equal(solid(phase,[rock.x,shardY(phase,rock),rock.z]),rock)
for(const who of ['linn','vesper']){
 const buf=fs.readFileSync('models/'+who+'.glb')
 const gltf=JSON.parse(buf.toString('utf8',20,20+buf.readUInt32LE(12)))
 assert.equal(gltf.skins.length,1)
 assert.equal(gltf.skins[0].joints.length,who==='linn'?23:24)
 assert(gltf.images.every(a=>a.bufferView!==undefined))
 assert(gltf.meshes.every(m=>m.primitives.every(p=>'WEIGHTS_0' in p.attributes&&'JOINTS_0' in p.attributes)))
 if(who==='vesper')assert(gltf.materials.some(x=>x.normalTexture&&x.emissiveTexture&&x.pbrMetallicRoughness.metallicRoughnessTexture))
}
console.log('Verified chain, timed release, six combos, queued meteors, parry, evade, single beam, ending, ruins, GLB skins, embedded maps and telegraphs',checked)

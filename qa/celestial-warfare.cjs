const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs')
const {fresh,tick,decide,HP}=new Function(['flight','sim'].map(f=>fs.readFileSync('src/'+f+'.js','utf8')).join('\n')+';return {fresh,tick,decide,HP}')()
const make=(extra={})=>Object.assign(fresh(),{time:12,y:9,z:24,next:99,events:[]},extra)
function run(g,n,keys={}){
 for(let i=0;i<n;i++)tick(g,keys,e=>g.events.push(e))
 return g
}
const shot=(p,v,enemy)=>({p,v,enemy,kind:enemy?'enemy':'nova',life:2,draw:0,guided:false,big:!enemy})
const collision=(offset=0)=>make({fired:1,shots:[shot([-1,10,12],[120,0,0],false),shot([1+offset,10,12],[-120,0,0],true)]})

test('Blade cannot damage or count a hit when the lunge falls short',()=>{
 const g=make({z:36})
 run(g,1,{blade:true});run(g,55)
 assert.equal(g.damage,0);assert.equal(g.hits,0);assert.equal(g.fired,1)
 assert.equal(g.events.filter(e=>e==='bladeMiss').length,1)
})
test('Blade still hits at close range',()=>{
 const g=make({z:13})
 run(g,1,{blade:true});run(g,55)
 assert(g.damage>0);assert.equal(g.hits,1);assert.equal(g.events.filter(e=>e==='bladeHit').length,1)
})
test('phase III alternates interruptible Cataclysm with Apocalypse',()=>{
 const g=make({phase:2,boss:5000,pattern:2})
 assert.equal(decide(g),'cataclysm')
 g.pattern=6;g.previous='fan';assert.equal(decide(g),'apocalypse')
 g.pattern=2;g.previous='cataclysm';assert.notEqual(decide(g),'cataclysm')
})
test('Vesper adapts to sustained altitude without repeating the same counter',()=>{
 const g=make({phase:1,boss:12000,pattern:3,previous:'fan',y:29,z:20,age:6})
 run(g,480)
 assert(g.tactics.high>=2.8);assert.equal(decide(g),'high')
 g.previous='high';assert.notEqual(decide(g),'high')
 assert.equal(fresh().tactics.high,0)
})
test('Vesper answers a fully charged Nova with a telegraphed fan without repeating it',()=>{
 const g=make({phase:0,pattern:2,previous:'claw',mana:100})
 assert.equal(decide(g),'fan')
 g.previous='fan';assert.notEqual(decide(g),'fan')
})
test('Vesper telegraphs a bounded Nova evade with a cooldown',()=>{
 const setup={phase:1,boss:12000,age:6,mana:100,held:true,y:18,z:22,next:99}
 const g=make(setup),control=make({...setup,evadeCd:100})
 run(g,1,{fire:false});run(control,1,{fire:false})
 assert(g.events.includes('bossEvadeTell'));assert(g.evadeWarning>0);assert(g.evadeCd>7)
 let farthest=0,largestStep=0
 for(let i=0;i<100;i++){
  const before=[g.bx,g.bossY,g.bz]
  run(g,1);run(control,1)
  farthest=Math.max(farthest,Math.hypot(g.bx-control.bx,g.bossY-control.bossY,g.bz-control.bz))
  largestStep=Math.max(largestStep,Math.hypot(g.bx-before[0],g.bossY-before[1],g.bz-before[2]))
 }
 assert(g.events.includes('bossEvade'));assert(farthest>1);assert(largestStep<.8)
 g.mana=100;g.held=true;run(g,1,{fire:false})
 assert.equal(g.events.filter(e=>e==='bossEvadeTell').length,1)
 const stunned=make({...setup,staggered:1});run(stunned,1,{fire:false})
 assert(!stunned.events.includes('bossEvadeTell'))
 assert.equal(fresh().evadeWarning,0);assert.equal(fresh().evadeCd,0)
})
test('Nova and an opposing shot can start an interactive Power Collision',()=>{
 const g=collision()
 run(g,1)
 assert(g.clash);assert.equal(g.events.filter(e=>e==='clashStart').length,1)
 assert.equal(g.shots.filter(s=>s.enemy||s.kind==='nova').length,0)
 for(let i=0;i<4;i++){run(g,1,{fire:true});run(g,12)}
 assert.equal(g.clash,null);assert(g.events.includes('clashWin'));assert(g.damage>0)
 assert(g.comboLog.some(c=>c.label.includes('POWER COLLISION')))
 assert.equal(fresh().clash,null)
})
test('other attacks cannot damage Linn during a Power Collision',()=>{
 const g=collision();run(g,1);assert(g.clash)
 g.shots.push(shot([g.x,g.y+1,g.z],[0,0,0],true))
 run(g,1)
 assert.equal(g.hp,100)
})
test('Power Collision has a real miss and an unattended loss',()=>{
 const graze=collision(3.4);run(graze,1);assert(graze.clash,'energy envelopes should intersect')
 const miss=collision(8);run(miss,1);assert.equal(miss.clash,null)
 const g=collision();run(g,1);assert(g.clash)
 run(g,210)
 assert.equal(g.clash,null);assert(g.events.includes('clashLost'));assert(g.hp<100)
})
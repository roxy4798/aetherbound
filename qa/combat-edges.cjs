const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs')
const {fresh,tick,HP}=new Function(['flight','sim'].map(f=>fs.readFileSync('src/'+f+'.js','utf8')).join('\n')+';return {fresh,tick,HP}')()
const make=extra=>Object.assign(fresh(),{time:12,y:9,z:24,next:99,age:6},extra)
function run(g,n,keys={}){for(let i=0;i<n;i++)tick(g,keys,e=>g.events.push(e))}
function scenario(extra={}){const g=make(extra);g.events=[];return g}

const abilities=[
 {name:'Starfire',key:'fire',cooldown:'fire',event:'cast'},
 {name:'Glacial Lance',key:'frost',cooldown:'cdFrost',event:'castFrost'},
 {name:'Thunderfall',key:'storm',cooldown:'cdStorm',event:'thunderfall'},
 {name:'Astral Blade',key:'blade',cooldown:'cdBlade',event:'castBlade'},
 {name:'Celestial Shield',key:'shield',cooldown:'cdShield',event:'shieldUp'},
 {name:'Void Rift',key:'void',cooldown:'cdVoid',event:'voidRift'},
 {name:'Phantom Dash',key:'dash',cooldown:'cd',event:'dash'}
]
for(const a of abilities){
 test(a.name+' remembers a tap just before recovery and casts only once',()=>{
  const g=scenario({[a.cooldown]:.075})
  run(g,1,{[a.key]:true});run(g,35)
  assert.equal(g.events.filter(e=>e===a.event).length,1)
 })
 test(a.name+' does not cast from a stale early tap',()=>{
  const g=scenario({[a.cooldown]:.32})
  run(g,1,{[a.key]:true});run(g,50)
  assert.equal(g.events.filter(e=>e===a.event).length,0)
  assert.equal(g[a.cooldown],0)
 })
}

function cataclysm(){
 const g=scenario({phase:1,boss:HP*.5,channel:.001,next:.7})
 run(g,1)
 assert(g.wave?.cataclysm,'the Cataclysm wave vanished at detonation')
 assert.equal(g.hp,100,'the wave must travel before reaching Linn')
 return g
}
test('an uninterrupted Cataclysm wave reaches Linn instead of vanishing',()=>{
 const g=cataclysm()
 for(let i=0;i<180&&g.hp===100;i++)run(g,1)
 assert(g.hp<100,'the visible wave never reached the stationary player')
})
test('the approaching Cataclysm wave can be parried',()=>{
 const g=cataclysm()
 for(let i=0;i<180&&!g.parries;i++){
  const w=g.wave,gap=w?Math.hypot(g.x-w.x,g.z-w.z)-w.r:Infinity
  run(g,1,{shield:!!w&&gap/w.rate<.25})
 }
 assert.equal(g.parries,1);assert.equal(g.hp,100)
})
test('phase III Cataclysm also survives its short recovery',()=>{
 const g=scenario({phase:2,boss:HP*.2,channel:.001,next:.25})
 run(g,1);assert(g.wave?.cataclysm)
 for(let i=0;i<180&&g.hp===100;i++)run(g,1)
 assert(g.hp<100,'phase III Cataclysm never reached the stationary player')
})
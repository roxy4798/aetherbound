const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs')
const {fresh,tick,HP}=new Function(['flight','sim'].map(f=>fs.readFileSync('src/'+f+'.js','utf8')).join('\n')+';return {fresh,tick,HP}')()
const make=extra=>Object.assign(fresh(),{time:12,y:9,z:14,next:99},extra)
const step=(g,keys,events)=>tick(g,keys,e=>events.push(e))

for(const spec of [
 {name:'Glacial Lance',key:'frost',event:'castFrost',cooldown:'cdFrost',min:8},
 {name:'Thunderfall',key:'storm',event:'thunderfall',cooldown:'cdStorm',min:9},
 {name:'Astral Blade',key:'blade',event:'castBlade',cooldown:'cdBlade',min:8},
 {name:'Celestial Shield',key:'shield',event:'shieldUp',cooldown:'cdShield',min:4},
 {name:'Void Rift',key:'void',event:'voidRift',cooldown:'cdVoid',min:13},
 {name:'Phantom Dash',key:'dash',event:'dash',cooldown:'cd',min:1}
])test(spec.name+' activates once and respects cooldown',()=>{
 const g=make(),events=[]
 step(g,{[spec.key]:true},events);step(g,{},events);step(g,{[spec.key]:true},events)
 assert.equal(events.filter(e=>e===spec.event).length,1)
 assert(g[spec.cooldown]>spec.min)
})

test('Starfire obeys its firing interval and Nova consumes a full charge',()=>{
 const g=make(),events=[]
 step(g,{fire:true},events);step(g,{},events);step(g,{fire:true},events)
 assert.equal(events.filter(e=>e==='cast').length,1)
 const nova=make({mana:100,held:true}),novaEvents=[]
 step(nova,{fire:false},novaEvents)
 assert.equal(nova.mana,0);assert(novaEvents.includes('burst'));assert(nova.shots.some(s=>s.kind==='nova'))
 const partial=make({mana:50,held:true}),partialEvents=[]
 step(partial,{fire:false},partialEvents);assert(!partialEvents.includes('burst'))
})

test('Divine Ascension requires its gauge and supports manual Solar Judgement',()=>{
 const empty=make(),emptyEvents=[];step(empty,{ult:true},emptyEvents)
 assert(!emptyEvents.includes('ascendStart'))
 const g=make({ascensionGauge:100}),events=[]
 step(g,{ult:true},events);assert(events.includes('ascendStart'));assert(g.ascension>0)
 step(g,{},events);step(g,{ult:true},events)
 assert.equal(events.filter(e=>e==='beamStart').length,1);assert(g.beamTime>0);assert.equal(g.ascension,0)
})

const patterns=[
 {kind:'fan',phase:0,pattern:0},{kind:'claw',phase:0,pattern:1},{kind:'breath',phase:0,pattern:2},
 {kind:'ring',phase:0,pattern:3},{kind:'low',phase:0,pattern:4,y:5},{kind:'high',phase:0,pattern:4,y:20},
 {kind:'meteors',phase:1,pattern:1},{kind:'cataclysm',phase:1,pattern:2},
 {kind:'mirror',phase:1,pattern:3,repeatCount:4,lastSkill:'star'},
 {kind:'gravity',phase:2,pattern:0},{kind:'apocalypse',phase:2,pattern:6},{kind:'dive',phase:2,pattern:3}
]
for(const spec of patterns)test('Vesper '+spec.kind+' telegraphs before its attack',()=>{
 const g=make({...spec,boss:[HP,12000,5000][spec.phase],next:1.47,age:6}),events=[]
 step(g,{},events)
 assert.equal(g.warn,spec.kind);assert(events.includes('tell'));assert.equal(g.hp,100)
 assert(!events.includes('strike'))
 for(let i=0;i<180;i++)step(g,{},events)
 assert(events.includes('strike'),'attack never fired')
 if(spec.kind==='cataclysm')assert(g.channel>0)
 if(spec.kind==='mirror')assert(g.mirror>0)
 if(spec.kind==='fan')assert(g.shots.some(s=>s.enemy))
 if(['claw','dive'].includes(spec.kind))assert(g.dive>0)
 if(['ring','low','high','apocalypse'].includes(spec.kind))assert(g.wave)
 if(['breath','meteors','gravity'].includes(spec.kind))assert(g.danger)
})
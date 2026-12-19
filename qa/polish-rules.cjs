// State fixtures and deterministic ticks only. Browser results are recorded separately.
const fs=require('node:fs'),assert=require('node:assert/strict'),test=require('node:test')
const {fresh,tick,decide}=new Function(['flight','sim'].map(f=>fs.readFileSync('src/'+f+'.js','utf8')).join('\n')+';return {fresh,tick,decide}')()
const fixture=extras=>Object.assign(fresh(),{y:8,z:33,bossY:9},extras)
function advance(g,k,n=1){
 const events=[]
 for(let j=0;j<n;j++)tick(g,k,name=>events.push(name))
 return events
}
for(const button of ['dash','shield'])test(button+' cancels a committed Blade without converting its miss into a hit',()=>{
 const g=fixture({z:51})
 advance(g,{blade:true})
 const events=advance(g,{[button]:true})
 assert(events.includes('bladeCancel'))
 advance(g,{},52)
 assert.equal(g.damage,0)
 assert.equal(g.lunge,0)
 assert(g.cdBlade>8)
})
test('one fast Void follow-up recovers 1.25 seconds, waiting consumes the opportunity',()=>{
 for(const delay of [12,99]){
  const g=fixture()
  advance(g,{void:true})
  advance(g,{},delay)
  const before=g.cdVoid
  const events=advance(g,{storm:true})
  assert.equal(events.includes('quickLink'),delay===12)
  assert(Math.abs(before-g.cdVoid-1/120-(delay===12?1.25:0))<1e-6)
  assert.equal(g.voidRift,null)
  assert(g.comboLog.some(x=>x.label.startsWith('COSMIC COLLAPSE')))
 }
})
test('beam always pierces the mirror, four aligned contacts also grant Meridian Break once',()=>{
 for(const y of [8.57,29]){
  const g=fixture({y,ascension:2,z:22,mirror:4})
  const events=advance(g,{ult:true},152)
  assert.equal(events.filter(x=>x==='judgement').length,y<10?1:0)
  assert.equal(g.mirror,0)
  assert.equal(events.filter(x=>x==='break').length,1)
  assert.equal(g.judged,y<10)
  assert.equal(g.comboLog.filter(x=>x.label.startsWith('MERIDIAN BREAK')).length,y<10?1:0)
  assert(g.beamSent&&g.beamTime===0)
 }
})
test('distance pursuit blends in, Void suppresses it, a riposte respects the special pattern',()=>{
 const g=fixture({phase:2,boss:5000,z:65,age:6,next:10})
 advance(g,{},45)
 const pursuit=g.pursuit
 assert(pursuit>.1)
 advance(g,{void:true},45)
 assert(g.pursuit<pursuit)
 Object.assign(g,{riposte:true,previous:'ring',pattern:6})
 assert.equal(decide(g),'apocalypse')
 g.pattern=7;g.next=1.47
 const events=advance(g,{})
 assert.equal(g.warn,'fan')
 assert(!g.riposte&&events.includes('tell')&&!events.includes('strike'))
})
test('restart creates clean resources for the next round',()=>{
 const g=fixture({focusPulses:5,judged:true,riposte:true,quickLinks:2,linkTime:.5,pursuit:.24})
 g.inputBuffer.fire=2
 const next=fresh()
 for(const key of ['focusPulses','quickLinks','linkTime','pursuit','score'])assert.equal(next[key],0)
 assert(!next.riposte&&!next.judged&&!next.inputBuffer.fire)
})

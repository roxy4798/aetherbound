const assert=require('node:assert/strict')
const {fresh,tick,HP,pilot,solid,ruins,shardY,results,duel}=require('./duel.cjs')
const step=(g,k={},n=1)=>{for(let i=0;i<n;i++)tick(g,k);return g}
const [stationary,hold,basic,ace]=results
assert.equal(stationary.end,'Defeat')
assert.equal(hold.end,'Defeat')
assert.equal(hold.releases,0)
assert.equal(ace.end,'Victory')
assert.equal(basic.end,'Victory')
assert.ok(ace.score>basic.score&&ace.seconds<basic.seconds)
assert.deepEqual(ace.phases,[0,1,2])
for(const action of ['perfect','break','impact','sync','win'])assert.ok(ace.seen.includes(action))

// Free aim must have a real miss state. Both pilots stand in the same place.
const forward=fresh(),away=fresh()
forward.tracking=away.tracking=false
away.heading=Math.PI
step(forward,{fire:true},160);step(away,{fire:true},160)
assert.ok(forward.hits>0);assert.equal(away.hits,0);assert.equal(away.score,0)
// A new phase changes the origin of defense. Ordinary hits cannot skip both seals.
gated()
function gated(){
 const gate=fresh()
 gate.phase=1;gate.age=3.5;gate.boss=HP*.29;gate.seals=2
 step(gate,{fire:true},300)
 assert.equal(gate.boss,HP*.29);assert.equal(gate.seals,2)
}
// Free-heading forward / lateral / vertical inputs integrate independently of the boss.
let g=fresh();g.tracking=false;g.y=16
step(g,{up:true},65);assert.ok(g.z<20&&Math.abs(g.x)<.01)
step(g,{right:true,rise:true},42);assert.ok(g.x>2&&g.y>18)
const at=pilot(g);step(g,{brake:true},60)
assert.ok(Math.hypot(g.vx,g.vy,g.vz)<.1)
assert.ok(pilot(g)[0]>at[0])
step(g,{down:true,dash:true},12);assert.ok(g.vy< -24&&g.cd>1)
step(g,{down:true,dash:true},47);assert.equal(g.dash,0)
step(g,{turnRight:true},60);assert.ok(g.heading<-.8)
assert.ok(Math.abs(g.heading-g.yaw)>.12)
const left=fresh(),right=fresh()
left.x=-16;right.x=16
step(left,{},90);step(right,{},90)
assert.equal(left.bx,right.bx)
assert.equal(left.bz,right.bz)
assert.notEqual(left.yaw,right.yaw)

g=fresh();g.phase=1;g.age=10;g.boss=HP*.4
const rock=ruins[0]
g.x=rock.x+rock.r;g.z=rock.z;g.y=shardY(g,rock)-1
assert.ok(solid(g,pilot(g),.8))
step(g);assert.equal(g.contacts,1);assert.ok(!solid(g,pilot(g),.8))
g=fresh();g.y=10;g.x=36;g.z=0;g.tracking=false
step(g,{right:true},200);assert.ok(g.mana<.001)
assert.ok(g.wall)
g=fresh();g.mana=100
step(g,{fire:true},44);assert.equal(g.releases,0)
step(g);assert.equal(g.releases,1);assert.equal(g.mana,0)
step(g,{},45);assert.ok(g.damage>100)
g=fresh();g.wave={type:'ring',x:0,z:0,r:23,rate:24}
step(g,{dash:true},8);assert.equal(g.perfect,1);assert.ok(g.weak&&g.cd)
assert.equal(g.score,0)
g=fresh();g.wave={type:'ring',x:0,z:0,r:23,rate:24}
step(g,{},8);assert.equal(g.hp,87)
g=fresh();g.volley={hit:false,best:Infinity};g.vx=10
g.shots=[1.64,1.85].map(x=>({enemy:true,p:[x,1,24],v:[0,0,30],life:.025}))
step(g,{right:true});assert.equal(g.graze,0)
step(g,{right:true},20);assert.equal(g.graze,1)
g=fresh();g.finish=7.99;g.held=true;step(g,{fire:true},2);assert.equal(g.end,'Defeat')
g=fresh();g.finish=1;g.held=true;step(g,{fire:true});assert.equal(g.end,'')
step(g);step(g,{fire:true});assert.equal(g.end,'Victory')
for(let i=0;i<100;i++){
 assert.deepEqual(duel('expert'),ace)
 assert.deepEqual(duel('stationary'),stationary)
}
console.log('100 deterministic victory and defeat pairs passed')
// V4 gates. Tailwind is consumed only by a release at speed and is lost on impact.
for(const fast of [false,true]){
 const p=fresh();p.y=8;p.mana=100;p.held=true;p.wind=1;p.vx=fast?20:0
 tick(p,{right:fast})
 assert.equal(p.shots[0].surged,fast)
 assert.equal(p.wind>0,!fast)
}
const last=fresh();last.phase=2;last.boss=96;last.y=8;last.age=4
step(last,{fire:true},120)
assert.equal(last.boss,96);assert.ok(last.lockedHeart)
last.mana=100;step(last,{},120)
assert.ok(last.finish>0)
const crash=fresh();crash.wind=4;crash.wave={type:'ring',x:0,z:0,r:23,rate:24}
step(crash,{},2);assert.equal(crash.wind,0)
assert.ok(ace.tailwind>0&&ace.skims>0)
assert.equal(results[4].end,'Defeat')
assert.ok(ace.score>results[6].score)
const routes=[1,2].map(i=>[duel('basic',i),duel('expert',i)])
for(const [normal,pro] of routes){
 assert.equal(pro.end,'Victory');assert.equal(normal.end,'Victory')
 assert.ok(pro.score>normal.score&&pro.seconds<normal.seconds)
}
require('fs').writeFileSync('qa/routes.json',JSON.stringify(routes,null,2))
console.log('Tailwind, guard and route checks passed')

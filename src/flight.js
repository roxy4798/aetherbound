// Metres, seconds, +Y up. Zero heading looks toward -Z.
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a))
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])
function pilot(g){return [g.x,g.y+1,g.z]}
function core(g){
 const sign=g.phase===1?-1:1
 return [g.bx+sign*2.46*Math.sin(g.yaw),g.bossY,g.bz+sign*2.46*Math.cos(g.yaw)]
}
function focus(g){
 const p=core(g)
 if(g.seals){
  const side=g.seals===2?-1:1
  const offset=side*(4.5+.8*Math.cos(g.age*2))
  p[0]+=offset*Math.cos(g.yaw)
  p[1]+=1.45+1.15*Math.sin(g.age*2+side)
  p[2]-=offset*Math.sin(g.yaw)
 }
 return p
}

// Shared render and contact proxies for Phase II/III floating sanctuary monoliths.
const ruins=Array.from({length:14},(_,i)=>{
 const a=i*2.39996,d=[34,49,22,58,43][i%5]
 return {x:d*Math.sin(a),z:d*Math.cos(a),y:8+(i*17)%34,r:2.15+(i%3)*.72,i}
})
function shardY(g,o){return o.y+2.7*Math.sin(g.time*.65+o.i)-Math.max(0,2.5-g.age)*23}
function solid(g,p,r=0){
 if(!g.phase)return
 for(const o of ruins){
  if(Math.abs(p[0]-o.x)>o.r+r)continue
  if(Math.hypot(p[0]-o.x,p[1]-shardY(g,o),p[2]-o.z)<o.r+r)return o
 }
}

function travel(g,k,event){
 const dt=step,limitY=g.phase?56:32
 const dx=g.x-g.bx,dz=g.z-g.bz,d=Math.hypot(dx,dz)
 const aim=Math.atan2(dx,dz)
 if(g.tracking){
  g.heading+=limit(wrap(aim-g.heading)*7.4,-2.85,2.85)*dt
 }else{
  const turn=(k.mouse?k.mx:0)+Number(!!k.turnRight)-Number(!!k.turnLeft)
  g.heading-=turn*dt*1.95*(k.cameraSpeed||1)
 }
 const s=Math.sin(g.heading),c=Math.cos(g.heading)
 const side=k.right?1:k.left?-1:k.mouse&&g.tracking?k.mx:0
 const lift=k.rise?1:k.down?-1:k.mouse?limit((k.alt*limitY-g.y)*.26,-1,1):0
 const pursuit=k.mouse&&g.tracking?limit((d-(g.phase===1?19:22))*.105,-.48,1):0
 const advance=k.up?1:k.back?-1:k.mouse&&!g.tracking?.86:pursuit

 const drop=limit(-g.vy/20,0,1)
 const ascBoost=g.ascension>0?1.24:1
 const speed=(k.boost?34+drop*6:g.phase===1?25:k.mouse?20:16)*ascBoost
 const factor=speed/Math.max(1,Math.hypot(side*.82,advance,lift*.82))
 let vx=(side*c-advance*s)*factor,vz=(-side*s-advance*c)*factor,vy=lift*factor*.88

 // Phantom Dash (evasive blink + spatial cut + primes Astral Blade for Phantom Execution!)
 if(k.dash&&!g.lastDash)g.inputBuffer.dash=g.time+inputWindow
 g.lastDash=!!k.dash
 if(g.inputBuffer.dash>=g.time&&g.cd<=0){
  g.inputBuffer.dash=0
  // A deliberate dodge breaks a committed lunge. A cancelled swing cannot
  // land later, and the original Blade cooldown still has to be paid.
  if(g.lunge>0){
   if(!g.lungeHit)event('bladeCancel',pilot(g))
   g.lunge=0;g.lungeHit=true
  }
  g.cd=g.ascension>0?.72:1.35;g.dash=.34;g.dashPrime=1.65
  const length=Math.hypot(vx,vy,vz)
  g.burstVector=length>1?[vx/length,vy/length,vz/length]:[c,0,-s]
  event('dash',pilot(g))
 }
 // Astral Blade high-speed curved aerial lunge toward Vesper
 if(g.lunge>0){
  const tPos=focus(g),p0=pilot(g)
  const ld=distance(p0,tPos)||1
  const lungeSpd=g.lungeExec?56:44
  vx=(tPos[0]-p0[0])/ld*lungeSpd+c*6
  vy=(tPos[1]-p0[1])/ld*lungeSpd*.85
  vz=(tPos[2]-p0[2])/ld*lungeSpd-s*6
 }else if(g.dash){
  [vx,vy,vz]=g.burstVector.map(v=>v*42)
 }else if(k.brake){
  vx=vz=vy=0
 }else if(k.mouse&&g.phase){
  const obstacle=solid(g,[g.x+vx*.24,g.y+1+vy*.24,g.z+vz*.24],1.6)
  if(obstacle)vy+=g.y+1>=shardY(g,obstacle)?12:-12
 }

 if(!g.dash&&!k.brake&&g.lunge<=0){
  const radial=Math.hypot(g.x,g.z),bound=g.phase?72:37
  const ease=limit((radial-bound+6)/6,0,1)
  if(ease>0){
   const out=Math.max(0,(vx*g.x+vz*g.z)/radial)*ease*ease
   vx-=out*g.x/radial;vz-=out*g.z/radial
  }
 }

 if(g.danger?.kind==='gravity'&&!g.danger.active&&!g.dash){
  const a=g.danger.sites[0],k=8/Math.max(3,distance(a,pilot(g)))
  vx+=(a[0]-g.x)*k;vy+=(a[1]-g.y-1)*k;vz+=(a[2]-g.z)*k
 }
 const f=1-Math.exp(-dt*(g.dash||g.lunge>0?38:k.brake?18:11*(k.sensitivity||1)))
 g.vx+=(vx-g.vx)*f;g.vy+=(vy-g.vy)*f;g.vz+=(vz-g.vz)*f
 const before=pilot(g)
 g.x+=dt*g.vx;g.y+=dt*g.vy;g.z+=dt*g.vz

 function separate(x,y,z,r){
  const a=g.x-x,b=g.y+1-y,cc=g.z-z,n=Math.hypot(a,b,cc)||.001
  if(n>=r)return
  const v=Math.min(0,(a*g.vx+b*g.vy+cc*g.vz)/n)
  g.x+=a*(r-n)/n;g.y+=b*(r-n)/n;g.z+=cc*(r-n)/n
  g.vx-=v*a/n;g.vy-=v*b/n;g.vz-=v*cc/n
 }
 separate(g.bx,g.bossY,g.bz,6.2)
 const obstruction=solid(g,pilot(g),.85)
 if(obstruction){
  separate(obstruction.x,shardY(g,obstruction),obstruction.z,obstruction.r+.85)
  if(!g.bump){event('stone',pilot(g));g.bump=.7;g.contacts++}
 }
 const bound=g.phase?72:37
 const radial=Math.hypot(g.x,g.z)
 if(radial>bound){
  g.x*=bound/radial;g.z*=bound/radial
  const outward=Math.max(0,(g.vx*g.x+g.vz*g.z)/bound)
  g.vx-=outward*g.x/bound;g.vz-=outward*g.z/bound
 }
 g.wall=radial>bound-3
 if(g.y<0||g.y>limitY){g.y=limit(g.y,0,limitY);g.vy=0}
 const p=pilot(g),speedNow=Math.min(distance(p,before)/dt,Math.hypot(g.vx,g.vy,g.vz))
 g.range=distance(p,focus(g))
 g.bank+=(-limit((g.vx*c-g.vz*s)*.032,-.82,.82)-g.bank)*dt*7.0
 g.pitch+=(Math.atan2(g.vy,15)*.68-g.pitch)*dt*6.2
 const facing=Math.hypot(g.vx,g.vz)>2?Math.atan2(-g.vx,-g.vz):g.heading
 g.facing+=wrap(facing-g.facing)*dt*6.4
 // Flight charges Aether organically; close range and Ascension accelerate it.
 g.mana=Math.min(100,g.mana+dt*Math.min(24,speedNow)*(g.y>.4?.74:.16)*(g.range<19?1.28:1)*(g.ascension>0?1.5:1))
 return speedNow
}

function flyVesper(g){
 const speedScale=(g.staggered>0?.22:g.channel>0?.18:g.frosted>0?.78:1)*(g.voidBound>0?.86:1)
 g.age+=step*speedScale
 const t=g.age+(g.phase?g.route*1.09:0)
 let x,y,z
 if(g.phase===0){
  x=11*Math.sin(.46*t);z=6.5*Math.sin(.70*t);y=9.5+3.2*Math.sin(.68*t)
 }else if(g.phase===1){
  x=36*Math.sin(t*.38);z=29*Math.sin(t*.62)-4;y=24+10*Math.sin(t*.48)
 }else{
  x=22*Math.sin(t*.56)+.21*g.x;z=20*Math.cos(t*.42)+.21*g.z;y=19+9.5*Math.sin(t*.74)
 }
 // Hunt a retreating pilot between committed attacks. Fade the pursuit
 // when the boss is restrained so marked ground attacks keep their aim.
 const reach=Math.hypot(g.x-g.bx,g.z-g.bz)
 const hunt=g.phase&&!g.warn&&!g.dive&&!g.staggered&&!g.transition&&!g.channel&&!g.evade&&!g.voidBound
 const desired=hunt?limit((reach-22)/16,0,1)*(g.phase===2?.45:.34):0
 g.pursuit+=(desired-g.pursuit)*(1-Math.exp(-step*3.1))
 x+=(g.x+g.vx*.23-x)*g.pursuit;z+=(g.z+g.vz*.23-z)*g.pursuit
 y+=(g.y+3-y)*g.pursuit*.54
 if(g.voidRift&&g.voidRift.life>0){
  x+=(g.voidRift.p[0]-x)*.24;z+=(g.voidRift.p[2]-z)*.24;y+=(g.voidRift.p[1]-y)*.18
 }
 if(g.evade>0){
  const offset=8*g.evadeDir*Math.sin(Math.PI*(1-g.evade/.72))
  x+=offset*Math.cos(g.yaw);z-=offset*Math.sin(g.yaw)
 }
 if(g.dive&&g.destination){
  const u=Math.sin(Math.PI*g.dive/1.55)**2
  x+=(g.destination[0]-x)*u;z+=(g.destination[2]-z)*u
  y+=(g.destination[1]+3-y)*u
 }
 const old=focus(g)
 const f=1-Math.exp(-step*(g.dive?6.4:3.1))
 g.bx+=limit((x-g.bx)*f,-52*step,52*step)
 g.bz+=limit((z-g.bz)*f,-52*step,52*step)
 g.bossY+=limit((y-g.bossY)*f,-29*step,29*step)
 const target=g.phase===1&&!g.staggered&&!g.dive?Math.atan2(14*Math.cos(t*.38),19*Math.cos(t*.62)):Math.atan2(g.x-g.bx,g.z-g.bz)
 const yawRate=limit(wrap(target-g.yaw)*2.4,-1.65,1.65)
 g.yaw+=yawRate*step
 g.roll+=(-yawRate*.25-g.roll)*step*3.4
 const now=focus(g)
 g.lead=now.map((v,i)=>limit((v-old[i])/step,-26,26))
}

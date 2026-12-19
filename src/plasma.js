// Live tapered plasma filaments. Every strip is reconstructed in world space
// from the current spell or joint. No framebuffer history or stored poses.
const plasma=(()=>{
 const n=32,capacity=84,pairs=(n+1)*capacity
 const geo=new T.BufferGeometry(),idx=[]
 function field(name,size){
  const a=new T.BufferAttribute(new Float32Array(pairs*2*size),size)
  a.setUsage(T.DynamicDrawUsage);geo.setAttribute(name,a);return a
 }
 const positions=field('position',3),tints=field('tone',4),uv=field('uv',2)
 for(let k=0;k<capacity;k++)for(let j=0;j<=n;j++){
  const v=(k*(n+1)+j)*2
  uv.setXY(v,j/n,-1);uv.setXY(v+1,j/n,1)
  if(j)idx.push(v-2,v-1,v,v,v-1,v+1)
 }
 geo.setIndex(idx)
 const mat=new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,toneMapped:false,
  customProgramCacheKey:()=>'plasma-fbm-ribbon',
  uniforms:{seconds:{value:0},gain:{value:1}},
  vertexShader:`attribute vec4 tone;
   varying vec4 tint;varying vec2 v;varying float fade;varying vec3 vW;
   void main(){
    vW=position;
    vec4 p=modelViewMatrix*vec4(position,1.);
    fade=smoothstep(1.8,4.6,-p.z);
    tint=tone;v=uv;gl_Position=projectionMatrix*p;
   }`,
  fragmentShader:`varying vec4 tint;varying vec2 v;varying float fade;varying vec3 vW;
   uniform float seconds,gain;
   ${vfxFbmGLSL}
   void main(){
    float edge=abs(v.y);
    float n=vfbm(vec3(v.x*7.5-seconds*9.5,v.y*3.2,seconds*2.8));
    float crackle=smoothstep(.28,.82,n);
    float core=1.-smoothstep(0.,.26,edge);
    float mid=1.-smoothstep(.12,.72,edge);
    float rimMask=smoothstep(.42,.74,edge)*(1.-smoothstep(.76,1.,edge));
    // High-contrast deep midnight border framing incandescent plasma core (reads sharply against bright sky!)
    vec3 darkEdge=tint.rgb*.08+vec3(.012,.024,.095);
    vec3 col=mix(darkEdge,tint.rgb*(.78+.65*crackle),mid)+core*vec3(1.15,1.10,1.02)*(.75+.45*crackle);
    float erode=smoothstep(.16,.58,n+(1.-edge)*.52);
    float a=(1.-smoothstep(.56,1.,edge))*clamp(erode+core*.75+rimMask*.55,0.,1.)*tint.a*fade;
    if(a<.015)discard;
    gl_FragColor=vec4(col*gain,a);
   }`
 })
 const mesh=new T.Mesh(geo,mat)
 mesh.frustumCulled=false;mesh.visible=false;scene.add(mesh)
 const points=Array.from({length:n+1},()=>V()),eye=V(),edge=V(),axis=V(),at=new T.Object3D(),dir=V(),grip=V()
 const frost=[.065,1.29,2.53],sun=[2.8,1.06,.055],violet=[.59,.075,2.24],fire=[2.7,.085,.006],sea=[.02,.45,1.6]
 let draws=0,budget=capacity
 function strip(color,width,strength=1){
  if(draws>=budget||strength<.015||width<.002)return
  let v=draws++*(n+1)*2
  for(let j=0;j<=n;j++){
   const p=points[j],u=j/n
   axis.subVectors(points[min(j+1,n)],points[max(0,j-1)])
   edge.crossVectors(axis,eye.subVectors(camera.position,p)).normalize()
   edge.multiplyScalar(width*sqrt(max(0,sin(u*PI)))*(1.21-.53*u))
   positions.setXYZ(v,p.x-edge.x,p.y-edge.y,p.z-edge.z)
   positions.setXYZ(v+1,p.x+edge.x,p.y+edge.y,p.z+edge.z)
   const f=strength*min(1,(1-u)*4,u*10)
   tints.setXYZW(v,...color,f);tints.setXYZW(v+1,...color,f)
   v+=2
  }
 }
 // Local +Z follows the velocity or cast axis. Radii describe the two
 // mouths of a helix, tilt gives orbital rings a non-planar cross section.
 function orbit(o,c,w,a,length,r0,r1,z0,z1,tilt=0,alpha=.91,noise=0){
  if(draws>=budget||alpha<.015)return
  for(let j=0;j<=n;j++){
   const u=j/n,d=a+length*u
   const r=r0+(r1-r0)*u+noise*sin(j*5.37+a)*sin(j*1.83-a*.61)
   points[j].set(r*cos(d),r*sin(d),z0+(z1-z0)*u+tilt*sin(d*2-a)).applyQuaternion(o.quaternion).add(o.position)
  }
  strip(c,w,alpha)
 }
 function anchor(p){
  at.position.set(...p);at.quaternion.copy(camera.quaternion);return at
 }
 const spans={burst:.44,frostHit:.52,thunderfall:.55,bladeHit:.46,
  bladeExecHit:.65,divineCounter:.7,parry:.51,perfect:.56,execution:.73,shatterstorm:.8,cosmicCollapse:.92,
  convergence:.94,tempest:1,nova:.55,ascendStart:1.2,beamStart:.68,phase:1.13,win:1.33,impact:.65,eruption:.65,break:.67}
 const events=Array.from({length:20},()=>({o:new T.Object3D(),life:0}))
 let cursor=0
 function emit(id,p){
  if(!spans[id]||id==='beamStart'||id==='ascendStart'||id==='burst')return
  const e=events[cursor++%events.length]
  e.life=e.max=spans[id];e.id=id
  e.o.position.set(...p);e.o.quaternion.copy(camera.quaternion)
 }
 function impacts(dt){
  for(const e of events){
   if(!e.life)continue
   const {o,id}=e,f=1-(e.life=max(0,e.life-dt))/e.max,b=sin(f*PI),k=1-f
   if(id==='bladeHit'||id==='bladeExecHit'||id==='execution'){
    const size=id==='execution'||id==='bladeExecHit'?9:6.25
    for(let i=0;i<3;i++){
     const phase=limit((f-.1*i)*1.29,0,1)
     const a=.61+i*1.24+phase*.19,s=size*(.34+.66*sqrt(phase))
     for(let j=0;j<=n;j++){
      const x=(j/n*2-1)*s,y=(.4-x*x/s*.32)*k
      points[j].set(cos(a)*x-sin(a)*y,sin(a)*x+cos(a)*y,.54+.34*cos(j*PI/n)).applyQuaternion(o.quaternion).add(o.position)
     }
     strip(i===1?sea:sun,.41*sin(phase*PI),.96)
    }
   }else if(id==='cosmicCollapse'||id==='convergence'){
    const r=f<.58?8.5*(1-f/.58):13*((f-.58)/.42)**.7
    for(let i=0;i<5;i++)orbit(o,i%2?violet:id==='convergence'?sun:frost,.38*b,i*1.257-9*f,3.8,r*.35,r*1.19,-.5,1,1.46,.92)
   }else if(id==='thunderfall'||id==='shatterstorm'||id==='frostHit'){
    const ice=id==='frostHit',r=(ice?4:id==='shatterstorm'?10:7)*sqrt(f)
    for(let i=0;i<(ice?5:8);i++){
     orbit(o,i%2||ice?frost:violet,(ice?.15:.27)*b,tau*i/(ice?5:8)+f*.5,.36,r*.25,r,.28,.8,1,.93,ice?0:.63*b)
    }
   }else{
    const enemy=id==='phase'||id==='impact'||id==='eruption',big=id==='tempest'||id==='ascendStart'||id==='win'||id==='phase'
    const r=(big?14:id==='burst'?2.45:6.7)*(1-k*k)
    for(let i=0;i<(big?6:3);i++){
     const a=i*(big?PI/3:tau/3)-f*2
     orbit(o,enemy?fire:i%2?frost:sun,(big?.49:.29)*b,a,big?1.62:2.53,r,r*.88,0,k*1.4,r*.21,k**.46)
    }
   }
  }
 }
 function missile(o,b,t){
  const stage=b.stage,crystal=b.kind==='frost',nova=b.kind==='nova'
  const len=b.enemy?5.3:crystal?8:nova?10:stage===4?8:5
  const rad=b.enemy?.44:nova?1.42:crystal?.53:stage===4?1.5:.81
  const count=b.enemy?1:crystal?3:nova?2:2
  // Constrain the visible wake to the distance actually travelled.
  const flight=min(1,(b.initialLife-b.life)*Math.hypot(...b.v)/len)
  for(let i=0;i<count;i++){
   const c=b.enemy?fire:crystal?frost:i%2?frost:sun
   orbit(o,c,(nova?.29:b.enemy?.25:.19)*flight,i*tau/count+t*(crystal?5:7)+stage,crystal?.71:nova?4.9:2.5,rad*.33,rad,-.08,-len*flight,0,.93)
  }
 }
 // Stage-evolving sculpted helical wakes for Basic Attack stages 1->4 (zero history/ghosting!)
 function glint(rear,axis,side,lift,stage,travel,k,w){
  const len=min(travel,stage===4?9.5:stage===3?7.2:stage===2?6.4:5.4)
  if(len<.12)return
  const curl=stage===4?.48:stage===3?.34:stage===2?.38:.20
  const freq=stage===4?11:stage===3?9:stage===2?10:6
  const dirS=k>=0?1:-1
  for(let j=0;j<=n;j++){
   const u=j/n,ang=u*freq*dirS+stage*1.3
   const rad=curl*w*sin(u*PI)
   points[j].copy(rear).addScaledVector(axis,-u*len)
    .addScaledVector(side,k*.14*u+cos(ang)*rad)
    .addScaledVector(lift,-u*u*.28+sin(ang)*rad)
  }
  strip(stage===4?sun:stage===3?violet:stage===2&&k>0?sun:frost,(stage===4?.22:stage===3?.17:.14)*w,.86)
  // Secondary counter-helix gold/cyan accent ribbon on Crossfire/Rupture/Heavenbreaker!
  if(stage>=2&&draws<budget){
   for(let j=0;j<=n;j++){
    const u=j/n,ang=-u*freq*dirS+PI
    const rad=curl*.72*w*sin(u*PI)
    points[j].copy(rear).addScaledVector(axis,-u*len*.86)
     .addScaledVector(side,cos(ang)*rad)
     .addScaledVector(lift,sin(ang)*rad)
   }
   strip(stage===4?frost:sun,.095*w,.72)
  }
 }
 function update(g,t,dt){
  draws=0;budget=(detailLevel===0?52:capacity)*Number($('vfx').value)
  mat.uniforms.seconds.value=t;mat.uniforms.gain.value=$('flashes').checked?.52:1
  // Staged Transformation Beat 1: inward-rushing energy-gathering filaments converging on Linn's chest!
  if(g.ascension>0&&mode==='play'){
   const ascAge=max(0,8.2-g.ascension)
   if(ascAge<.55){
    const k=1-ascAge/.55
    at.position.set(g.x,g.y+1.35,g.z);at.quaternion.copy(hero.quaternion)
    for(let i=0;i<6;i++){
     const ang=i*tau/6+t*5.5
     orbit(at,i%2?sun:frost,.16*k,ang,2.4,5.4*k+.35,.25,1.2*k,-.4,.45*k,.92)
    }
   }else{
    // Subtle ascending seraphic gold-azure air-streams rising from Linn's ascended original wings
    at.position.set(g.x,g.y+1.2,g.z);at.quaternion.copy(hero.quaternion)
    for(let i=0;i<2;i++){
     orbit(at,i?sun:frost,.085,t*3.2+i*PI,1.8,2.1,2.8,-.6,1.4,.5,.44)
    }
   }
  }
  if(g.beamTime&&beamGroup.visible){
   const ba=min(.94,g.beamTime*5),gz=beamCastHalo.position.z
   for(let i=0;i<5;i++)orbit(beamGroup,i%2?sun:i===2?violet:frost,(.18+.04*(i%2))*beamCore.scale.x,t*(7.5+i)+i*tau/5,10.2,
    .58*beamCore.scale.x,1.24*beamCore.scale.x,gz,gz+beamCore.scale.y,.28,ba,.34)
  }
  starfire.update(g,t,dt,glint)
  for(let i=0;i<g.shots.length;i++){
   const b=g.shots[i],o=pool[i]
   if(b.kind==='star'||b.kind==='counter')continue
   missile(o,b,t)
  }
  // Right-Click Phantom Dash: sleek aerodynamic wingtip slipstream helices trailing smoothly behind velocity axis!
  if(g.dash&&!g.lunge){
   const u=1-g.dash/.34,f=sin(u*PI),perf=g.tailwind>0
   at.position.set(g.x,g.y+1.25,g.z)
   const vd=dir.set(g.vx||g.burstVector[0],g.vy||g.burstVector[1],g.vz||g.burstVector[2])
   if(vd.lengthSq()<.01)vd.set(-sin(g.heading),0,-cos(g.heading))
   at.lookAt(vd.add(at.position))
   for(let j=0;j<4;j++){
    const c=perf&&j%2?sun:j%2?sea:frost
    orbit(at,c,(.15-.02*j)*f,j*PI/2+u*3.6,1.85,.42+.14*j,1.75+.26*j,.5,-8.2*f,.28,.90,.05)
   }
  }
  if(boltLife>0){
   const a=min(1,boltLife*3.4)
   for(let i=-1;i<=1;i++){
    for(let j=0;j<=n;j++){
     const u=j/n,z=j*3.324+i*7.68
     const split=sin(u*PI*1.13)
     const fracture=.57*sin(z*1.864)+.31*cos(z*4.395)+.24*sin(z*2.131+t*16)
     points[j].copy(boltTarget)
     points[j].x+=fracture*(.3+sqrt(u))+.58*sin(14*u)+i*(1.44*sin(5*u)+1.45*split+3.6*u)
     points[j].z+=sqrt(u)*(.63*cos(z*3.169)+i*2.66)
     points[j].y+=u*24
    }
    strip(i?violet:frost,(i?.25:.48)*a,.97)
    for(let j=0;j<=n;j++){
     const u=j/n
     points[j].x+=(.19*sin(j*2.1+t*8)-.24)*u
     points[j].z+=.094
    }
    strip(i?frost:violet,.095*a,.93)
   }
  }
  if(g.dive){
   const u=1-g.dive/1.55,f=bellMotion(u,.51),s=g.pattern%2?1:-1
   B[s>0?'Talon_R':'Talon_L'].getWorldPosition(grip)
   at.position.copy(grip);at.quaternion.copy(camera.quaternion)
   for(let j=-1;j<=1;j++)orbit(at,fire,.23*f,s*(u*5-3.2),s*2.32,(.37+j*.15)*f,(4.9+.45*j)*f,0,-1.28,.34,.88)
  }
  const h=g.danger
  if(h&&h.kind==='meteors'&&!h.active){
   const f=limit(1-g.next/1.48,0,1)
   for(const p of h.sites){
    anchor(p);at.rotation.set(-PI/2,0,0)
    for(let j=0;j<2;j++)orbit(at,fire,.28,j*PI+t*6,3.4,.6,1.6,28*(1-f),28*(1-f)+10,0,.78)
   }
  }
  impacts(dt)
  if(g.held&&g.mana>65){
   L.Hand_R.getWorldPosition(at.position);at.quaternion.copy(camera.quaternion)
   const power=(g.mana-65)/35
   for(let i=0;i<3;i++)orbit(at,i?sun:frost,.072,t*8+i*tau/3,3.1,.84-.36*power,.1,.34,.12,.16,power)
  }
  geo.setDrawRange(0,draws*n*6);mesh.visible=draws>0
  if(draws)for(const attr of [positions,tints]){
   attr.clearUpdateRanges();attr.addUpdateRange(0,draws*2*(n+1)*attr.itemSize);attr.needsUpdate=true
  }
 }
 return {mesh,emit,update,reset(){cursor=0;mesh.visible=false;for(const e of events)e.life=0}}
})()

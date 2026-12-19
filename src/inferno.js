// AETHERBOUND — Sculpted Blender Demon Boss VFX & Volumetric Hellfire Engine (Atomic-Finale Grade).
// Replaces flat noodles, wire coils & sticks with 4 Blender vfx_pack.glb instanced batches shaded by a
// 3D FBM dark-obsidian-to-molten-magma shader + dedicated volumetric Hellfire Breath & Abyssal Vortex cones!
const inferno=(()=>{
 const root=group(scene),groups=[],brush=new T.Object3D(),ink=new T.Color()

 // Atomic-Finale-grade 3D FBM Volcanic Obsidian-to-Molten-Magma Shader (sharp dark crust + camera fade, zero yellow blowout!)
 const volcanicMat=new T.ShaderMaterial({
  side:T.DoubleSide,transparent:true,depthWrite:true,toneMapped:false,uniforms:{uTime:{value:0},gain:{value:1}},
  vertexShader:`varying vec2 vUv;varying vec3 vN,vV,vP,vTint;varying float vCamFade;
   void main(){
    vUv=uv;vP=position;vTint=instanceColor;
    vec4 mv=modelViewMatrix*instanceMatrix*vec4(position,1.);
    vN=normalize(normalMatrix*mat3(instanceMatrix)*normal);vV=normalize(-mv.xyz);
    vCamFade=smoothstep(1.8,5.8,-mv.z);
    gl_Position=projectionMatrix*mv;
   }`,
  fragmentShader:`varying vec2 vUv;varying vec3 vN,vV,vP,vTint;varying float vCamFade;uniform float uTime,gain;
   ${vfxFbmGLSL}
   void main(){
    vec3 N=normalize(vN),V=normalize(vV);
    float ndv=abs(dot(N,V)),fres=pow(clamp(1.-ndv,0.,1.),2.2);
    float n=vfbm(vP*2.5+vec3(uTime*1.9,-uTime*2.8,uTime*1.1));
    float ridge=smoothstep(.48,.84,n+vUv.y*.30);
    float edge=smoothstep(.76,.98,vUv.y);
    // Deep volcanic obsidian crust contrasting glowing crimson-lava veins (never whiteout yellow!)
    vec3 crust=vec3(.024,.010,.042);
    vec3 core=vTint*1.38;
    vec3 hot=mix(vTint*1.55,vec3(1.85,.92,.26),.52);
    vec3 col=mix(crust,core,ridge*.84+fres*.46);
    col=mix(col,hot,pow(ridge,2.4)*.55+edge*.55+pow(fres,3.0)*.42);
    gl_FragColor=vec4(col*gain,max(.18,vCamFade));
   }`
 })

 function batch(name,n,fallback){
  const geo=getGlbGeo(GLB.vfx,name)||fallback
  const obj=new T.InstancedMesh(geo,volcanicMat,n)
  root.add(obj);obj.frustumCulled=false;obj.setColorAt(0,ink)
  obj.instanceMatrix.setUsage(T.DynamicDrawUsage);obj.instanceColor.setUsage(T.DynamicDrawUsage)
  groups.push(obj);obj.count=0
  return obj
 }
 const claw=batch('VFX_DemonClawSlash',96,new T.TorusGeometry(1,.12,6,24))
 const spear=batch('VFX_AbyssSpear',260,new T.ConeGeometry(.3,2.8,6))
 const boulder=batch('VFX_MeteorBoulder',160,new T.IcosahedronGeometry(.8,1))
 const bastion=batch('VFX_ObsidianBastion',64,new T.BoxGeometry(1,2,.3))

 // Dedicated Volumetric 3D FBM Hellfire & Dark-Smoke Breath Torrent Cone (roars from Vesper's jaws!)
 const breathMat=new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false,
  uniforms:{uTime:{value:0},uAlpha:{value:0},uActive:{value:0}},
  vertexShader:`varying vec2 vUv;varying vec3 vN,vV,vP;uniform float uTime,uActive;
   ${vfxFbmGLSL}
   void main(){
    vUv=uv;
    float d=vfbm(vec3(position.x*1.2,position.z*1.2,uv.y*7.-uTime*12.));
    vec3 pos=position+normal*(d-.42)*(.45+1.15*uActive)*(0.25+uv.y);
    vP=pos;vec4 mv=modelViewMatrix*vec4(pos,1.);
    vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);
    gl_Position=projectionMatrix*mv;
   }`,
  fragmentShader:`varying vec2 vUv;varying vec3 vN,vV,vP;uniform float uTime,uAlpha,uActive;
   ${vfxFbmGLSL}
   void main(){
    float n1=vfbm(vec3(vP.x*.55,vP.z*.55,vUv.y*8.-uTime*14.));
    float n2=vfbm(vec3(vP.x*1.4,-vP.z*1.4,vUv.y*14.-uTime*22.));
    float ndv=abs(dot(normalize(vN),normalize(vV)));
    float soft=smoothstep(.05,.52,ndv)*smoothstep(0.,.08,vUv.y)*smoothstep(1.,.82,vUv.y);
    float heat=clamp((n1*.72+n2*.42)*(1.18-vUv.y*.48)+uActive*.36-.18,0.,1.);
    vec3 smoke=vec3(.05,.025,.075);
    vec3 fireCol=vec3(2.15,.36,.06);
    vec3 goldCol=vec3(2.85,1.82,.58);
    vec3 col=mix(smoke,fireCol,smoothstep(.22,.56,heat));
    col=mix(col,goldCol,smoothstep(.58,.86,heat));
    gl_FragColor=vec4(col,clamp(soft*(.45+.55*smoothstep(.12,.68,heat))*uAlpha,0.,.92));
   }`
 })
 const breathGeo=new T.CylinderGeometry(.55,3.2,1,24,18,true)
 breathGeo.translate(0,.5,0);breathGeo.rotateX(PI/2)
 const breathMesh=new T.Mesh(breathGeo,breathMat)
 breathMesh.frustumCulled=false;breathMesh.visible=false;root.add(breathMesh)

 // Dedicated Volumetric 3D FBM Abyssal Gravity / Apocalypse / Eruption Vortex Column (with camera-proximity fade!)
 const vortexMat=new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false,
  uniforms:{uTime:{value:0},uAlpha:{value:0},uMode:{value:0}},
  vertexShader:`varying vec2 vUv;varying vec3 vN,vV,vP;varying float vCamFade;uniform float uTime;
   ${vfxFbmGLSL}
   void main(){
    vUv=uv;
    float d=vfbm(position*.55+vec3(uTime*1.8,-uTime*3.6,uTime*1.2));
    vec3 pos=position+normal*(d-.44)*1.05;
    vP=pos;vec4 mv=modelViewMatrix*vec4(pos,1.);
    vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);
    vCamFade=smoothstep(4.2,11.5,-mv.z);
    gl_Position=projectionMatrix*mv;
   }`,
  fragmentShader:`varying vec2 vUv;varying vec3 vN,vV,vP;varying float vCamFade;uniform float uTime,uAlpha,uMode;
   ${vfxFbmGLSL}
   void main(){
    float ang=atan(vP.z,vP.x);
    float swirl=vfbm(vec3(cos(ang+vUv.y*5.5-uTime*3.8)*2.4,vUv.y*5.5-uTime*4.4,sin(ang+vUv.y*5.5-uTime*3.8)*2.4));
    float ndv=abs(dot(normalize(vN),normalize(vV)));
    float soft=smoothstep(.05,.56,ndv)*smoothstep(0.,.16,vUv.y)*smoothstep(1.,.78,vUv.y);
    float rib=smoothstep(.46,.82,swirl);
    // uMode < 0.5 = Deep Dark-Void Gravity Funnel with sharp amethyst plasma bands; uMode >= 0.5 = Volcanic Obsidian-Magma Plume!
    vec3 dark=vec3(.018,.006,.048);
    vec3 gravCol=mix(vec3(.38,.06,1.35),vec3(1.55,.36,1.85),rib);
    vec3 magCol=mix(vec3(1.45,.20,.04),vec3(2.15,1.18,.32),rib);
    vec3 hot=mix(gravCol,magCol,uMode);
    vec3 col=mix(dark,hot,smoothstep(.36,.78,swirl));
    float a=soft*(.26+.54*rib)*uAlpha*mix(.68,.88,uMode)*vCamFade;
    gl_FragColor=vec4(col,clamp(a,0.,.84));
   }`
 })
 const vortexGeo=new T.CylinderGeometry(1.18,.48,2.4,28,16,true)
 const vortexMesh=new T.Mesh(vortexGeo,vortexMat)
 vortexMesh.frustumCulled=false;vortexMesh.visible=false;root.add(vortexMesh)

 // VESPER ULTIMATE HERO MESHES: Sculpted Blender VFX_AbyssPortal (Dimensional Rift Crown) + VFX_HellfireClaw (Erupting Demon Hand)
 // Replaces flat orange tube & bubble on ECLIPSE CATACLYSM & INFERNAL APOCALYPSE!
 const abyssUltMat=new T.ShaderMaterial({
  side:T.DoubleSide,transparent:true,depthWrite:true,toneMapped:false,
  customProgramCacheKey:()=>'inferno-abyss-ult',
  uniforms:{uTime:{value:0},uAlpha:{value:1},uRage:{value:1},uGain:{value:1}},
  vertexShader:`varying vec2 vUv;varying vec3 vN,vV,vP;varying float vCamFade;
   void main(){
    vUv=uv;vP=position;
    vec4 mv=modelViewMatrix*vec4(position,1.);
    vN=normalize(normalMatrix*normal+vec3(1e-5));vV=normalize(-mv.xyz+vec3(1e-5));
    vCamFade=smoothstep(4.5,11.0,-mv.z);
    gl_Position=projectionMatrix*mv;
   }`,
  fragmentShader:`varying vec2 vUv;varying vec3 vN,vV,vP;varying float vCamFade;uniform float uTime,uAlpha,uRage,uGain;
   ${vfxFbmGLSL}
   void main(){
    if(vCamFade<.04||uAlpha<.02)discard;
    vec3 N=normalize(vN),V=normalize(vV);
    float ndv=abs(dot(N,V)),fres=pow(max(.0001,1.-ndv),2.3);
    float n=vfbm(vP*1.25+vec3(uTime*1.8,-uTime*3.2,uTime*1.1));
    float crack=smoothstep(.44,.82,n+vUv.y*.28);
    // Volcanic charred obsidian silhouette split open by searing blood-crimson magma & abyssal violet fire!
    vec3 obs=vec3(.014,.005,.022);
    vec3 mid=mix(vec3(.88,.08,1.55),vec3(1.95,.18,.03),uRage);
    vec3 hot=mix(vec3(1.75,.58,2.25),vec3(2.65,1.22,.22),uRage);
    vec3 col=mix(obs,mid,crack*.86+fres*.46);
    col=mix(col,hot,pow(max(.0001,crack),2.5)*.65+pow(max(.0001,fres),3.0)*.58+smoothstep(.76,.98,vUv.y)*.50);
    gl_FragColor=vec4(col*uGain,clamp(uAlpha*vCamFade,0.,1.));
   }`
 })
 const abyssPortalMesh=new T.Mesh(getGlbGeo(GLB.vfx,'VFX_AbyssPortal')||new T.TorusGeometry(2.6,.22,8,32),abyssUltMat)
 abyssPortalMesh.frustumCulled=false;abyssPortalMesh.visible=false;abyssPortalMesh.renderOrder=4;root.add(abyssPortalMesh)

 // Swirling pitch-black event-horizon portal eye inside VFX_AbyssPortal
 const abyssEyeMat=new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false,
  customProgramCacheKey:()=>'inferno-abyss-eye',
  uniforms:{uTime:{value:0},uAlpha:{value:0},uRage:{value:1}},
  vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 vUv;uniform float uTime,uAlpha,uRage;
   ${vfxFbmGLSL}
   void main(){
    vec2 p=vUv*2.-1.;float r=length(p);if(r>1.)discard;
    float ang=atan(p.y,p.x);
    float sw=vfbm(vec3(cos(ang+r*4.5-uTime*3.6)*2.8,sin(ang+r*4.5-uTime*3.6)*2.8,r*5.-uTime*4.2));
    float rim=smoothstep(.46,.88,r)*smoothstep(1.,.82,r);
    vec3 voidCore=vec3(.006,.002,.016);
    vec3 flame=mix(vec3(.88,.10,1.68),vec3(2.15,.22,.04),uRage);
    vec3 col=mix(voidCore,flame,rim*(.55+.65*sw))+vec3(2.55,1.25,.28)*pow(rim*sw,2.2)*uRage;
    float a=smoothstep(1.,.78,r)*clamp(.92-r*.12+rim*.4,0.,1.)*uAlpha;
    gl_FragColor=vec4(col,a);
   }`
 })
 const abyssEyeMesh=new T.Mesh(new T.PlaneGeometry(5.6,5.6),abyssEyeMat)
 abyssEyeMesh.frustumCulled=false;abyssEyeMesh.visible=false;abyssEyeMesh.renderOrder=3;root.add(abyssEyeMesh)

 const hellfireClawMesh=new T.Mesh(getGlbGeo(GLB.vfx,'VFX_HellfireClaw')||new T.ConeGeometry(1.5,5,5),abyssUltMat)
 hellfireClawMesh.frustumCulled=false;hellfireClawMesh.visible=false;hellfireClawMesh.renderOrder=4;root.add(hellfireClawMesh)

 // Volcanic Ground Ring Shader for hazard zones (clean jagged glowing rift ring — zero raw sticks!)
 const zoneRingMat=new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,toneMapped:false,
  customProgramCacheKey:()=>'vfx-zone-ring',
  uniforms:{uTime:{value:0},uFill:{value:0},uAlpha:{value:0},uCol:{value:new T.Color(0xff4218)}},
  vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 vUv;uniform float uTime,uFill,uAlpha;uniform vec3 uCol;
   void main(){
    vec2 p=(vUv-.5)*2.;float r=length(p);
    float outer=exp(-pow((r-.94)/.032,2.));
    float inner=exp(-pow((r-mix(.15,.94,uFill))/.042,2.));
    float ang=atan(p.y,p.x);
    float runes=.68+.32*sin(ang*16.+uTime*6.)*cos(r*18.-uTime*8.);
    vec3 col=mix(uCol*1.6,vec3(2.75,1.95,.82),inner*.75)*runes;
    float a=clamp((outer*.88+inner*.95+smoothstep(.94,.1,r)*.12*uFill)*uAlpha,0.,.92);
    gl_FragColor=vec4(col,a);
   }`
 })
 const zoneRings=Array.from({length:5},()=>{
  const m=new T.Mesh(new T.RingGeometry(.12,1.0,56,1),zoneRingMat.clone())
  m.rotation.x=-PI/2;m.frustumCulled=false;m.visible=false;root.add(m);return m
 })

 const aim=V(),pivot=new T.Object3D()
 const cyan=0x2ccfff,gold=0xffb83c,magma=0xff3a14,crimson=0xd41a2e,blue=0x4888ff,plum=0xa838ff,pearl=0xd4faff,ember=0xff6e20
 function draw(b,o,color,x,y,z,w,h,d,roll=0,rx=0,ry=0){
  if(b.count>=b.instanceMatrix.count)return
  brush.position.set(x,y,z).applyQuaternion(o.quaternion).add(o.position)
  brush.rotation.set(rx,ry,roll,'ZXY');brush.quaternion.premultiply(o.quaternion)
  brush.scale.set(w,h,d);brush.updateMatrix()
  b.setMatrixAt(b.count,brush.matrix);b.setColorAt(b.count++,ink.setHex(color))
 }
 function mark(p){pivot.position.set(...p);pivot.quaternion.copy(camera.quaternion);return pivot}

 const bursts=Array.from({length:16},()=>({at:new T.Object3D(),life:0}))
 const spans={shatterstorm:.72,convergence:.86,cosmicCollapse:.79,perfect:.48,tempest:.81,
  judgement:.64,clashWin:.7,clashLost:.42,nova:.48,dash:.29,win:1.16,phase:1,break:.64,impact:.48,eruption:.68}
 function emit(id,p){
  if(!(id in spans))return
  const m=bursts.find(o=>o.life<=0)||bursts[0]
  m.at.position.set(...p);m.at.quaternion.copy(camera.quaternion)
  if(id==='dash')m.at.lookAt(aim.set(...g.burstVector).add(m.at.position))
  m.id=id;m.life=m.span=spans[id]
 }

 function impacts(dt){
  for(const m of bursts){
   if(m.life<=0)continue
   const o=m.at,id=m.id,f=1-(m.life=max(0,m.life-dt))/m.span,a=sin(f*PI),k=1-f
   if(id==='clashWin'||id==='clashLost'||id==='judgement'){
    const failed=id==='clashLost'
    for(let j=0;j<5;j++){
     const b=j*tau/5+f*1.4,r=1.8+f*f*5.8
     draw(claw,o,failed?magma:j%2?gold:cyan,cos(b)*r,sin(b)*r,.3,1.4*a,1.2*a,1.1*a,b+PI*.5,.38)
    }
   }else if(id==='dash'||id==='perfect'){
    if(id==='perfect'){
     for(let j=0;j<4;j++)draw(claw,o,gold,0,0,0,1.9*a,1.9*a,1.4*a,j*PI*.5+f*3.2,.32)
    }
   }else if(id==='shatterstorm'||id==='convergence'){
    const clash=id==='convergence',r=clash?3.8*k:2.0+f*f*5.8
    for(let i=0;i<8;i++){
     const b=i*tau/8+(clash?f*2:0)
     draw(spear,o,i%2?pearl:clash?gold:blue,cos(b)*r,sin(b)*r,sin(i*5)*1.2,.45*k,.45*k,(1.1+i%2*.5)*a,b,PI*.45)
    }
   }else if(id==='cosmicCollapse'){
    const r=f<.57?6.2-10*f:.5+13*(f-.57)
    for(let j=0;j<10;j++){
     const b=tau*j/10-f*4.5
     draw(boulder,o,j%2?plum:gold,r*cos(b),r*sin(b),sin(j*3)*1.6,.68*a,.68*a,.68*a,b,f*5,j)
    }
   }else{
    const hot=['impact','eruption','phase','win'].includes(id)
    const r=(id==='win'?13:id==='eruption'?8.5:id==='tempest'?7.5:5.2)*f
    for(let j=0;j<12;j++){
     const b=j*tau/12+f*.65
     if(hot)draw(boulder,o,j%2?magma:ember,r*cos(b),r*sin(b)+a*2.2,r*cos(j*11)*.5,.78*k,.78*k,.78*k,b+f*4,b*1.7,j)
     else draw(spear,o,j%2?gold:cyan,r*cos(b),r*sin(b),(j%3-1)*1.1,.38*k,.38*k,1.15*a,b,PI*.5)
    }
    if(id==='eruption'||id==='phase'){
     for(let j=0;j<4;j++)draw(claw,o,j%2?gold:magma,0,0,0,(1.6+f*2.4)*a,(1.6+f*2.4)*a,1.8*a,j*PI*.5+f*2.4,.55)
    }
   }
  }
 }

 function shot(o,b,t){
  if(b.kind==='meteor'){
   // Tumbling blazing asteroid + trailing obsidian spear flare
   draw(boulder,o,gold,0,0,0,.95,.95,.95,t*5,t*3.7,t*2.9)
   draw(spear,o,ember,0,0,-1.4,.58,.58,1.15,t*6)
  }else if(b.enemy){
   // Sculpted barbed volcanic obsidian demon harpoon!
   draw(spear,o,magma,0,0,0,.74,.74,1.15,t*5.5)
  }
 }

 function hazards(g,t){
  breathMesh.visible=false;vortexMesh.visible=false;abyssPortalMesh.visible=false;abyssEyeMesh.visible=false;hellfireClawMesh.visible=false
  for(const z of zoneRings)z.visible=false
  const gn=$('flashes').checked?.65:1
  abyssUltMat.uniforms.uTime.value=t;abyssUltMat.uniforms.uGain.value=gn
  abyssEyeMat.uniforms.uTime.value=t
  const d=g.danger
  if(!d)return
  const r=d.r,f=d.active?1:limit(1-g.next/1.48,0,1)
  if(d.kind==='breath'){
   // Volumetric 3D FBM Hellfire & Dark-Smoke Torrent roaring from Vesper's jaws!
   breathMesh.position.set(...d.from)
   aim.set(...d.sites[0])
   const len=min(aim.distanceTo(breathMesh.position)*1.55,max(8,camera.position.distanceTo(breathMesh.position)-8.5))
   breathMesh.lookAt(aim)
   const radScale=d.active?r*.23:(.075+.12*f)
   breathMesh.scale.set(radScale,radScale,len)
   breathMat.uniforms.uTime.value=t
   breathMat.uniforms.uAlpha.value=d.active?.96:(.34+.42*f)
   breathMat.uniforms.uActive.value=d.active?1:0
   breathMesh.visible=true
   const o=mark(d.from);o.lookAt(aim)
   for(let i=0;i<6;i++){
    const a=i*tau/6+t*3.6,dist=(.18+((i*.23+t*1.9)%1)*.78)*len
    const emberScale=.26*(1-dist/len)
    draw(spear,o,i%2?magma:gold,cos(a)*r*.7*(dist/len),sin(a)*r*.7*(dist/len),dist,emberScale,emberScale,emberScale*2.4,t*4+i,i*.25)
   }
  }else for(let j=0;j<d.sites.length;j++){
   const p=d.sites[j]
   if(j<zoneRings.length){
    const zr=zoneRings[j];zr.visible=true
    zr.position.set(p[0],p[1]+.15,p[2]);zr.scale.setScalar(r)
    zr.material.uniforms.uTime.value=t
    zr.material.uniforms.uFill.value=f
    zr.material.uniforms.uAlpha.value=d.active?.95:.75
    zr.material.uniforms.uCol.value.setHex(d.kind==='gravity'?plum:magma)
   }
   const o=mark(p);o.rotation.set(-PI/2,0,0)
   if(d.kind==='meteors'){
    const y=d.active?1.2:28*(1-f)
    draw(boulder,o,magma,0,0,y,2.25,2.25,2.25,t*3.2+j,t*2.4,j)
    for(let k=0;k<4;k++){
     const a=k*PI*.5+t*3.5+j
     draw(boulder,o,k%2?ember:crimson,cos(a)*2.1,sin(a)*2.1,y+1.8+k*.9,.75,.75,.75,t*4+k,a)
     draw(spear,o,gold,cos(a)*1.4,sin(a)*1.4,y+2.4,.52,.52,1.45,a,PI)
    }
   }else if(d.kind==='gravity'){
    // Sculpted Abyssal Singularity Portal + tight dark-violet event-horizon funnel!
    if(j===0){
     vortexMesh.visible=true
     vortexMesh.position.set(p[0],p[1]+1.6,p[2])
     vortexMesh.scale.set(r*.36,3.2,r*.36)
     vortexMat.uniforms.uTime.value=t;vortexMat.uniforms.uAlpha.value=d.active?.88:(.32+.48*f);vortexMat.uniforms.uMode.value=0
     const bc=core(g)
     abyssPortalMesh.visible=abyssEyeMesh.visible=true
     abyssPortalMesh.position.set(p[0]*.4+bc[0]*.6,max(p[1]+4.2,bc[1]+1.2),p[2]*.4+bc[2]*.6)
     abyssPortalMesh.quaternion.copy(camera.quaternion);abyssPortalMesh.rotateZ(-t*1.6)
     abyssPortalMesh.scale.setScalar(1.35+.55*f)
     abyssEyeMesh.position.copy(abyssPortalMesh.position);abyssEyeMesh.quaternion.copy(camera.quaternion);abyssEyeMesh.scale.setScalar(1.25+.45*f)
     abyssUltMat.uniforms.uRage.value=.15;abyssUltMat.uniforms.uAlpha.value=.92
     abyssEyeMat.uniforms.uRage.value=.15;abyssEyeMat.uniforms.uAlpha.value=.88
    }
    for(let k=0;k<6;k++){
     const a=k*tau/6-t*1.8,rad=r*.82*(1.12-.35*f),elev=sin(a*2+t*3)*2.2
     draw(bastion,o,k%2?plum:crimson,cos(a)*rad,sin(a)*rad,elev,.78,.78,.78,a+PI*.5,.28,t*1.2)
    }
   }else{
    // INFERNAL APOCALYPSE REBUILD (ZERO orange cylinder!):
    // Sculpted colossal VFX_AbyssPortal torn open above Vesper + erupting 5-taloned VFX_HellfireClaw + flying volcanic boulders!
    if(j===0){
     const bc=core(g)
     abyssPortalMesh.visible=abyssEyeMesh.visible=true
     abyssPortalMesh.position.set(bc[0],bc[1]+6.4,bc[2]-2.5)
     abyssPortalMesh.quaternion.copy(camera.quaternion);abyssPortalMesh.rotateZ(t*1.15)
     abyssPortalMesh.scale.setScalar(1.75+.85*f)
     abyssEyeMesh.position.copy(abyssPortalMesh.position);abyssEyeMesh.quaternion.copy(camera.quaternion);abyssEyeMesh.scale.setScalar(1.65+.75*f)
     abyssUltMat.uniforms.uRage.value=1.0;abyssUltMat.uniforms.uAlpha.value=.95
     abyssEyeMat.uniforms.uRage.value=1.0;abyssEyeMat.uniforms.uAlpha.value=.92

     hellfireClawMesh.visible=true
     const clawRise=d.active?1:(.28+.72*f*f)
     hellfireClawMesh.position.set(p[0]*.4+bc[0]*.6,p[1]-1.2+clawRise*1.6,p[2]*.4+bc[2]*.6)
     hellfireClawMesh.rotation.set(0,t*.85,0)
     hellfireClawMesh.scale.set(1.55*clawRise,1.95*clawRise,1.55*clawRise)
    }
    for(let k=0;k<7;k++){
     const a=k*tau/7+t*1.25,rad=r*.88,elev=(1-f)*7+k%3*1.8
     draw(claw,o,k%2?magma:gold,cos(a)*rad,sin(a)*rad,elev,1.45,1.45,1.35,a+PI*.5,.22)
     draw(boulder,o,k%2?crimson:ember,cos(a)*rad*.58,sin(a)*rad*.58,2.8+k*1.8,.95,.95,.95,t*3+k,a)
    }
   }
  }
 }

 function herald(g,t){
  if(g.end||g.finish)return
  const kind=g.warn
  if(kind||g.evadeWarning||g.evade||g.channel||g.mirror){
   const o=mark(core(g)),u=kind?limit(1-g.next/1.48,0,1):0
   const k=.24+.76*u*u
   if(g.evadeWarning||g.evade){
    const cue=g.evadeWarning?1-g.evadeWarning/.32:g.evade/.72
    const s=g.evadeDir
    for(let i=0;i<3;i++)draw(claw,o,i===1?gold:magma,s*(3.4+1.3*i+cue),0,0,1.25*cue,1.55*cue,1.1,-s*PI*.5)
   }
   if(kind==='fan'){
    // Sculpted barbed obsidian harpoons fanning boldly around Vesper's wings before launch!
    const spread=g.phase===2?3:2
    for(let i=-spread;i<=spread;i++){
     const x=2.15*i,y=2.9-.28*i*i
     draw(spear,o,i?crimson:magma,x,y,1.6,.98*k,.98*k,1.65*k,t+i,.15,-i*.22)
    }
   }else if(kind==='claw'||kind==='dive'){
    // Monumental sculpted triple-talon demon claw waves poised on Vesper's flank!
    const s=g.pattern%2?-1:1
    for(let j=0;j<2;j++){
     draw(claw,o,kind==='claw'?crimson:magma,s*(4.1+j*1.2),.9-j*.5,1.4,(2.05+u*.95)*k,(2.15+u*.85)*k,1.5*k,s*(1.15-.55*u),.28)
    }
   }else if(kind==='low'||kind==='high'||kind==='ring'){
    const s=kind==='low'?-1:1
    for(let i=0;i<2;i++){
     draw(claw,o,i?gold:magma,0,s*(2.0+1.1*i-.6*u),1.0,2.1*k,1.35*k,1.2*k,s<0?PI:0,kind==='ring'?1.22:.16)
    }
   }
   if(kind==='mirror'||g.mirror>0){
    // 8 towering horned obsidian cathedral shield-bastions orbiting Vesper's barrier!
    const d=g.mirror?min(1,g.mirror*3):k
    for(let j=0;j<8;j++){
     const a=tau*j/8+t*.42
     draw(bastion,o,j%2?plum:crimson,4.3*cos(a),4.3*sin(a),1.5,.88*d,.88*d,.88*d,a+PI*.5,.22)
    }
   }
   if(kind==='cataclysm'||g.channel>0){
    // ECLIPSE CATACLYSM REBUILD: Colossal jagged VFX_AbyssPortal opens behind Vesper + erupting VFX_HellfireClaw + converging bastions!
    const h=g.channel>0?1-g.channel/g.channelMax:0,v=g.channel>0?1:k
    const bc=core(g)
    abyssPortalMesh.visible=abyssEyeMesh.visible=true
    abyssPortalMesh.position.set(bc[0],bc[1]+4.2,bc[2]-2.8)
    abyssPortalMesh.quaternion.copy(camera.quaternion);abyssPortalMesh.rotateZ(t*1.45)
    abyssPortalMesh.scale.setScalar((1.45+h*1.35)*v)
    abyssEyeMesh.position.copy(abyssPortalMesh.position);abyssEyeMesh.quaternion.copy(camera.quaternion);abyssEyeMesh.scale.setScalar((1.35+h*1.25)*v)
    abyssUltMat.uniforms.uRage.value=1.0;abyssUltMat.uniforms.uAlpha.value=.95*v
    abyssEyeMat.uniforms.uRage.value=1.0;abyssEyeMat.uniforms.uAlpha.value=.92*v
    hellfireClawMesh.visible=true
    hellfireClawMesh.position.set(bc[0],bc[1]-4.8+h*1.8,bc[2])
    hellfireClawMesh.rotation.set(0,-t*.9,0)
    hellfireClawMesh.scale.setScalar((1.15+.65*h)*v)
    for(let j=0;j<8;j++){
     const a=tau*j/8+t*.55+h*h*PI,r=8.2-h*4.4
     if(j%2===0)draw(bastion,o,crimson,cos(a)*r,sin(a)*r,0,1.05*v,1.05*v,1.05*v,a+PI*.5,.24)
     else draw(claw,o,gold,cos(a)*r,sin(a)*r,0,1.65*v,1.65*v,1.25*v,a+.68,.26)
    }
   }
  }
  if(g.wave){
   // Sweeping ring/low/high volcanic obsidian-harpoons & demon talon shock-front!
   const w=g.wave,isRing=w.type==='ring',n=isRing?20:16
   const o=mark([w.x,isRing?g.y+1:w.y,w.z]);o.rotation.set(-PI/2,0,0)
   const d=limit(w.r*.22,0,1),side=w.type==='high'?1:-1
   for(let j=0;j<n;j++){
    const a=j*tau/n+.22*t,r=w.r
    if(j%2===0){
     draw(claw,o,w.cataclysm?gold:magma,r*cos(a),r*sin(a),0,(w.cataclysm?1.85:1.18)*d,(w.cataclysm?1.85:1.18)*d,1.1*d,a+PI*.5,isRing?.55:side*.35)
    }else{
     const sc=isRing?(w.cataclysm?1.25:.72):.92
     draw(spear,o,j%3?magma:gold,r*cos(a),r*sin(a),isRing?0:side*1.2,.46*sc*d,.46*sc*d,sc*d,a,isRing?.45:0)
    }
   }
  }
  if(g.lock&&g.dive){
   // Savage triple-talon obsidian-magma demon claw slash tearing cleanly across Linn's locked dive point!
   const o=mark(g.lock),u=limit((1.55-g.dive)/.775,0,1),k=sin(u*PI)
   for(let j=0;j<2;j++)draw(claw,o,j?magma:crimson,(j-.5)*1.5,3.2-5.8*u,.25,1.15*k,.49*k,.51*k,.48+j*.32,.62)
  }
 }

 function update(g,t,dt){
  for(const b of groups)b.count=0
  volcanicMat.uniforms.uTime.value=t
  volcanicMat.uniforms.gain.value=$('flashes').checked?.68:1
  impacts(dt);hazards(g,t);herald(g,t)
  for(let j=0;j<g.shots.length;j++)shot(pool[j],g.shots[j],t)
  // Cragged volcanic shards erupting off drifting Meridian ruins in Phases 2 & 3
  if(g.phase)for(let i=0;i<stones.length;i++){
   const o=stones[i],r=ruins[i].r;if(!o.visible)continue
   for(let j=0;j<2;j++){
    const y=(t*(1.5+j*.35)+i)%6
    draw(boulder,o,j?ember:crimson,r*cos(i+j*2.1),r-y,r*sin(i+j*2.1),.46,.46,.46,y,i)
   }
  }
  // Subtle volcanic ember slivers orbiting Vesper's dark silhouette
  for(let j=0;j<16+g.phase*8;j++){
   const a=j*4.32+t*.42,r=3.1+2.1*sin(j*11+t),h=(j*.9+t*2.6)%12-6
   draw(boulder,owl,j%2?magma:gold,r*cos(a),h,r*sin(a),.14,.14,.14,j+t*2,j)
  }
  for(const b of groups){
   b.instanceMatrix.needsUpdate=b.instanceColor.needsUpdate=true
   b.visible=b.count>0
  }
 }
 function count(){
  return groups.reduce((s,b)=>s+b.count,0)+(breathMesh.visible?12:0)+(vortexMesh.visible?12:0)+(abyssPortalMesh.visible?16:0)+(hellfireClawMesh.visible?16:0)
 }
 return {root,emit,update,reset(){for(const m of bursts)m.life=0;breathMesh.visible=vortexMesh.visible=abyssPortalMesh.visible=abyssEyeMesh.visible=hellfireClawMesh.visible=false;for(const z of zoneRings)z.visible=false;for(const b of groups){b.count=0;b.visible=false}},count}
})()

// AETHERBOUND — Sculpted Blender Celestial Spell Arsenal (vfx_pack.glb + 3D FBM / Beer-Lambert Shaders).
// Every spell family renders real beveled 3D Blender geometry with dark-to-incandescent volumetric contrast.
const arsenal=(()=>{
 const root=group(scene),brush=new T.Object3D(),pivot=new T.Object3D(),aim=V()

 // 1. Celestial Astral Greatsword Shader (forged gold hilt UV.y<0.24 + luminous sapphire-diamond-gold blade!)
 const swordMat=new T.ShaderMaterial({
  side:T.DoubleSide,toneMapped:false,uniforms:{uTime:{value:0},gain:{value:1}},
  vertexShader:`varying vec2 vUv;varying vec3 vN,vV,vP;
   void main(){
    vUv=uv;vP=position;
    vec4 mv=modelViewMatrix*instanceMatrix*vec4(position,1.);
    vN=normalize(normalMatrix*mat3(instanceMatrix)*normal);vV=normalize(-mv.xyz);
    gl_Position=projectionMatrix*mv;
   }`,
  fragmentShader:`varying vec2 vUv;varying vec3 vN,vV,vP;uniform float uTime,gain;
   ${vfxFbmGLSL}
   void main(){
    vec3 N=normalize(vN),V=normalize(vV);
    float ndv=abs(dot(N,V)),fres=pow(clamp(1.-ndv,0.,1.),2.0);
    float spec=pow(max(0.,abs(dot(N,normalize(vec3(.35,.72,.6))))),7.);
    float n=vfbm(vP*2.2+vec3(0.,-uTime*3.6,uTime*1.2));
    float blade=smoothstep(.20,.27,vUv.y);
    vec3 hiltCol=mix(vec3(.12,.03,.006),vec3(1.45,.82,.14),ndv)+vec3(2.2,1.8,1.0)*spec;
    vec3 bladeCol=mix(vec3(.008,.055,.32),vec3(.12,.92,1.85),smoothstep(.18,.84,ndv+n*.26));
    bladeCol+=vec3(2.15,1.52,.42)*pow(fres,1.35)*1.05+vec3(2.4,2.6,2.9)*spec*.85;
    gl_FragColor=vec4(mix(hiltCol,bladeCol,blade)*gain,1.);
   }`
 })

 // 2. Beer-Lambert Glacier Crystal Shader (deep cobalt interior -> luminous glacial cyan -> diamond rim)
 const glacierMat=new T.ShaderMaterial({
  side:T.DoubleSide,toneMapped:false,uniforms:{uTime:{value:0},gain:{value:1}},
  vertexShader:`varying vec3 vN,vV,vP;
   void main(){
    vP=position;
    vec4 mv=modelViewMatrix*instanceMatrix*vec4(position,1.);
    vN=normalize(normalMatrix*mat3(instanceMatrix)*normal);vV=normalize(-mv.xyz);
    gl_Position=projectionMatrix*mv;
   }`,
  fragmentShader:`varying vec3 vN,vV,vP;uniform float uTime,gain;
   ${vfxFbmGLSL}
   void main(){
    vec3 N=normalize(vN),V=normalize(vV);
    float ndv=abs(dot(N,V)),fres=pow(clamp(1.-ndv,0.,1.),2.0);
    float spec=pow(max(0.,abs(dot(N,normalize(vec3(.4,.7,.55))))),10.);
    float n=vfbm(vP*2.8+vec3(0.,uTime*1.4,-uTime*2.6));
    vec3 deep=vec3(.008,.065,.38);
    vec3 mid=vec3(.10,.92,1.88);
    vec3 col=mix(deep,mid,smoothstep(.16,.84,ndv*.72+n*.36));
    col+=vec3(.55,1.95,2.75)*pow(fres,1.3)+vec3(2.45,2.75,3.05)*(pow(fres,3.2)+spec*.9);
    gl_FragColor=vec4(col*gain,1.);
   }`
 })

 // 3. Forged Celestial Gold Astrolabe Halo Shader
 const solarMat=new T.ShaderMaterial({
  side:T.DoubleSide,toneMapped:false,uniforms:{uTime:{value:0},gain:{value:1}},
  vertexShader:`varying vec3 vN,vV,vP;
   void main(){
    vP=position;
    vec4 mv=modelViewMatrix*instanceMatrix*vec4(position,1.);
    vN=normalize(normalMatrix*mat3(instanceMatrix)*normal);vV=normalize(-mv.xyz);
    gl_Position=projectionMatrix*mv;
   }`,
  fragmentShader:`varying vec3 vN,vV,vP;uniform float uTime,gain;
   void main(){
    vec3 N=normalize(vN),V=normalize(vV);
    float ndv=abs(dot(N,V)),fres=pow(clamp(1.-ndv,0.,1.),1.9);
    float glint=.82+.18*sin(length(vP)*9.-uTime*7.);
    vec3 col=mix(vec3(.45,.15,.03),vec3(2.38,1.52,.36),smoothstep(.08,.86,ndv))*glint;
    col+=vec3(2.85,2.45,1.45)*fres*.95+vec3(.42,1.55,2.45)*pow(fres,3.2)*.55;
    gl_FragColor=vec4(col*gain,1.);
   }`
 })

 // 4. Torn-Space Void Rift Monolith Shader (obsidian core split by amethyst & solar gravitational veins)
 const voidPlateMat=new T.ShaderMaterial({
  side:T.DoubleSide,toneMapped:false,uniforms:{uTime:{value:0},gain:{value:1}},
  vertexShader:`varying vec3 vN,vV,vP;
   void main(){
    vP=position;
    vec4 mv=modelViewMatrix*instanceMatrix*vec4(position,1.);
    vN=normalize(normalMatrix*mat3(instanceMatrix)*normal);vV=normalize(-mv.xyz);
    gl_Position=projectionMatrix*mv;
   }`,
  fragmentShader:`varying vec3 vN,vV,vP;uniform float uTime,gain;
   ${vfxFbmGLSL}
   void main(){
    float ndv=abs(dot(normalize(vN),normalize(vV))),fres=pow(clamp(1.-ndv,0.,1.),2.0);
    float n=vfbm(vP*2.2+vec3(uTime*1.8,-uTime*1.4,0.));
    float crack=smoothstep(.52,.78,n);
    vec3 col=mix(vec3(.04,.015,.11),vec3(1.45,.32,2.55),crack);
    col+=vec3(2.45,1.38,.42)*fres*.92+vec3(.78,.42,2.45)*pow(fres,2.8);
    gl_FragColor=vec4(col*gain,1.);
   }`
 })

 // 5. Electric Storm Plasma Arc Shader (Thunderfall sculpted 3D discharge waves)
 const stormArcMat=new T.ShaderMaterial({
  side:T.DoubleSide,transparent:true,depthWrite:false,toneMapped:false,uniforms:{uTime:{value:0},gain:{value:1}},
  vertexShader:`varying vec2 vUv;varying vec3 vN,vV,vP;
   void main(){
    vUv=uv;vP=position;
    vec4 mv=modelViewMatrix*instanceMatrix*vec4(position,1.);
    vN=normalize(normalMatrix*mat3(instanceMatrix)*normal);vV=normalize(-mv.xyz);
    gl_Position=projectionMatrix*mv;
   }`,
  fragmentShader:`varying vec2 vUv;varying vec3 vN,vV,vP;uniform float uTime,gain;
   ${vfxFbmGLSL}
   void main(){
    float n=vfbm(vP*3.6+vec3(uTime*8.,-uTime*6.,0.));
    float razor=smoothstep(.58,.96,vUv.y);
    float arc=smoothstep(0.,.14,vUv.x)*smoothstep(1.,.86,vUv.x);
    vec3 col=mix(vec3(.24,.10,1.65),vec3(.45,1.88,2.85),n*.6+razor*.5)+vec3(2.85,2.8,3.15)*pow(razor,2.2);
    gl_FragColor=vec4(col*gain,arc*(.38+.62*razor));
   }`
 })

 // 6. Archangel Energy Pinion Shader (solid 3D Blender VFX_SeraphFeather for Dash & Ascension)
 const featherMat=new T.ShaderMaterial({
  side:T.DoubleSide,toneMapped:false,uniforms:{uTime:{value:0},gain:{value:1}},
  vertexShader:`varying vec2 vUv;varying vec3 vN,vV;
   void main(){
    vUv=uv;
    vec4 mv=modelViewMatrix*instanceMatrix*vec4(position,1.);
    vN=normalize(normalMatrix*mat3(instanceMatrix)*normal);vV=normalize(-mv.xyz);
    gl_Position=projectionMatrix*mv;
   }`,
  fragmentShader:`varying vec2 vUv;varying vec3 vN,vV;uniform float uTime,gain;
   void main(){
    float ndv=abs(dot(normalize(vN),normalize(vV))),fres=pow(clamp(1.-ndv,0.,1.),2.0);
    float rachis=exp(-pow((vUv.x-.5)*6.2,2.));
    vec3 col=mix(vec3(.02,.14,.62),vec3(.18,1.08,1.95),ndv*.72+vUv.y*.28);
    col=mix(col,vec3(2.05,1.35,.32),rachis*.85);
    col+=vec3(1.85,2.05,2.35)*fres*.68;
    gl_FragColor=vec4(col*gain,1.);
   }`
 })

 function batch(name,mat,n,fallback){
  const geo=getGlbGeo(GLB.vfx,name)||fallback
  const m=new T.InstancedMesh(geo,mat,n)
  m.count=0;m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.frustumCulled=false;root.add(m)
  return m
 }
 const sword=batch('VFX_AstralGreatsword',swordMat,24,new T.BoxGeometry(.3,3,.1))
 const glacier=batch('VFX_FrostCluster',glacierMat,48,new T.ConeGeometry(.6,3,6))
 const solar=batch('VFX_SolarCrown',solarMat,18,new T.TorusGeometry(1,.06,8,32))
 const voidPlate=batch('VFX_ObsidianBastion',voidPlateMat,24,new T.OctahedronGeometry(.8,0))
 const stormArc=batch('VFX_SlashWave',stormArcMat,24,new T.TorusGeometry(1,.08,6,24))
 const quill=batch('VFX_SeraphFeather',featherMat,64,new T.ConeGeometry(.2,1.6,5))

 // 7. Volumetric 3D FBM Vertex-Displaced Boiling Solar Star (Charged Nova & Supernova — Atomic Finale grade!)
 const solarOrb=new T.Mesh(new T.SphereGeometry(1,36,24),new T.ShaderMaterial({
  toneMapped:false,
  uniforms:{time:{value:0},gain:{value:1}},
  vertexShader:`varying vec3 vP,vN,vV;uniform float time;
   ${vfxFbmGLSL}
   void main(){
    float d=vfbm(normal*3.4+vec3(time*2.2,-time*2.8,time*1.4));
    vec3 pos=position*(1.+(d-.44)*.32);
    vP=normal;vec4 mv=modelViewMatrix*vec4(pos,1.);
    vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);
    gl_Position=projectionMatrix*mv;
   }`,
  fragmentShader:`varying vec3 vP,vN,vV;uniform float time,gain;
   ${vfxFbmGLSL}
   void main(){
    float n1=vfbm(vP*4.2+vec3(time*1.6,-time*3.1,time*.9));
    float n2=vfbm(vP*9.2+vec3(-time*2.4,time*2.1,0.));
    float hot=clamp(n1*1.12+n2*.45-.22,0.,1.);
    float fres=pow(clamp(1.-abs(dot(normalize(vN),normalize(vV))),0.,1.),2.0);
    vec3 spot=vec3(.24,.025,.01);
    vec3 flare=vec3(2.35,.72,.08);
    vec3 gold=vec3(2.85,1.88,.48);
    vec3 white=vec3(3.1,2.85,2.15);
    vec3 c=mix(spot,flare,smoothstep(.16,.46,hot));
    c=mix(c,gold,smoothstep(.46,.76,hot));
    c=mix(c,white,smoothstep(.76,.96,hot));
    c+=vec3(.48,1.55,2.45)*fres*.85+vec3(2.6,2.15,.95)*pow(fres,2.8);
    gl_FragColor=vec4(c*gain,1.);
   }`
 }))
 solarOrb.visible=false;scene.add(solarOrb)

 const allMats=[swordMat,glacierMat,solarMat,voidPlateMat,stormArcMat,featherMat]
 function show(m,o,x,y,z,sx,sy,sz,a=0,pitch=0,bank=0){
  if(m.count>=m.instanceMatrix.count||abs(sy)<.001)return
  brush.position.set(x,y,z).applyQuaternion(o.quaternion).add(o.position)
  brush.rotation.set(pitch,bank,a,'ZXY');brush.quaternion.premultiply(o.quaternion)
  brush.scale.set(sx,sy,sz);brush.updateMatrix();m.setMatrixAt(m.count++,brush.matrix)
 }
 let chill=0,fracture=0,counter=0
 const frozenAt=V()
 let discharge=0,verdict=0,afterglow=0
 const strike=V(),verdictPoint=V(),novaPoint=V()
 function emit(e,p){
  if(e==='thunderfall'){discharge=.46;strike.set(...p)}
  if(e==='judgement'){verdict=.58;verdictPoint.set(...p)}
  if(e==='nova'){afterglow=.52;novaPoint.set(...p)}
  if(e==='frostHit')chill=.54
  if(e==='shatterstorm'||e==='convergence'){fracture=.74;chill=0;frozenAt.set(...p)}
  if(e==='divineCounter'||e==='execution')counter=.64
 }
 function update(g,t,dt){
  for(const m of root.children)m.count=0
  const gn=$('flashes').checked?.68:1
  for(const mt of allMats){mt.uniforms.uTime.value=t;mt.uniforms.gain.value=gn}
  solarOrb.material.uniforms.time.value=t;solarOrb.material.uniforms.gain.value=gn
  solarOrb.visible=false
  const o=pivot
  for(let i=0;i<g.shots.length;i++){
   const b=g.shots[i],shot=pool[i],u=limit((b.initialLife-b.life)*9,0,1)
   o.position.copy(shot.position);o.quaternion.copy(camera.quaternion)
   if(b.kind==='nova'){
    solarOrb.position.copy(o.position)
    solarOrb.scale.setScalar(.58+u*1.04);solarOrb.visible=true
    show(solar,o,0,0,0,.98*u,.98*u,.98*u,t*2.1,.28)
    show(solar,o,0,0,0,1.42*u,1.42*u,1.42*u,-t*2.9,-.44,.52)
   }else if(b.kind==='frost'){
    // Monumental sculpted Blender VFX_FrostCluster glacier lance + 4 jagged orbiting spires!
    show(glacier,shot,0,0,.4,2.15*u,2.15*u,2.45*u,t*2.4,0,0)
    for(let j=0;j<4;j++){
     const fa=j*PI*.5+t*7.2
     show(glacier,shot,cos(fa)*1.85*u,sin(fa)*1.85*u,-1.2+j*.32,.72*u,.72*u,1.08*u,fa,.12,-.12)
    }
   }else if(b.kind==='counter'){
    for(let j=0;j<3;j++)show(sword,o,(j-1)*1.45,.8,0,.95,.95,.95,PI+(j-1)*.38,-.72)
   }
  }
  if(afterglow>0){
   const u=1-afterglow/.52,k=sin(PI*u)**.58
   o.position.copy(novaPoint);o.quaternion.copy(camera.quaternion)
   for(let j=0;j<2;j++){
    const r=(1.8+u*(j?3.4:1.8))*k
    show(solar,o,0,0,0,r,r,r*.8,j*.55+(j?-u:u)*1.2,.24+j*.55)
   }
   for(let j=0;j<4;j++){
    const a=j*PI*.5+u*2.4
    show(stormArc,o,cos(a)*2.2*u,sin(a)*2.2*u,0,1.6*k,1.6*k,1.4*k,a,.35)
   }
   afterglow=max(0,afterglow-dt)
  }
  if(discharge>0){
   const u=1-discharge/.46,k=sin(PI*u)**.68
   o.position.copy(strike);o.quaternion.copy(camera.quaternion)
   for(let j=0;j<6;j++){
    const a=tau*j/6+u*.8,r=1.6+u*u*3.6
    show(stormArc,o,r*cos(a),r*sin(a),sin(3*a)*1.4,1.65*k,1.95*k,1.4*k,a,.42)
   }
   discharge=max(0,discharge-dt)
  }
  if(g.voidRift){
   const a=1-g.voidRift.life/5.5
   const k=limit(min(a*23,(1-a)*12),0,1)
   o.position.set(...g.voidRift.p);o.quaternion.copy(camera.quaternion)
   for(let j=0;j<6;j++){
    const spin=j*tau/6-t*1.15,r=4.15+.55*sin(t*3.1+j)
    show(voidPlate,o,r*cos(spin),r*sin(spin),sin(spin)*1.45,.72*k,.72*k,.72*k,spin+1.1,.45,t*.8+j)
   }
  }
  if(g.held&&g.mana>62&&!solarOrb.visible&&g.ascension<=0&&g.beamTime<=0){
   const a=(g.mana-62)/38
   L.Hand_R.getWorldPosition(o.position);o.quaternion.copy(camera.quaternion)
   solarOrb.visible=true;solarOrb.position.copy(o.position);solarOrb.scale.setScalar(.16+.24*a)
   show(solar,o,0,0,0,.38*a,.38*a,.38*a,t*3.1)
  }
  // Phantom Dash legacy cone cluster removed — handled by sculpted volumetric PhaseCone + WarpRift + Mach rings in vfx.js!
  // Astral Blade melee swing: monumental sculpted Blender Celestial Greatsword arcing from Linn's hand!
  if(poseBlade>0){
   const f=1-poseBlade,h=bellMotion(f,.42)**.36
   L.Hand_R.getWorldPosition(o.position);o.quaternion.copy(camera.quaternion)
   show(sword,o,0,0,.08,1.55*h,1.55*h,1.55*h,-1.65+4.1*f,-.36+.42*sin(PI*f),-.24)
  }
  // Frosted Boss / Shatterstorm / Convergence: erupting ring of giant sculpted Blender glacier crystal clusters!
  if(g.frosted||fracture>0){
   const f=fracture>0?1-fracture/.74:0,h=fracture>0?1-f:chill>0?min(1,.22+(.54-chill)*5.5):min(1,g.frosted*3)
   if(fracture)o.position.copy(frozenAt)
   else o.position.set(...focus(g))
   o.quaternion.copy(camera.quaternion)
   for(let j=0;j<8;j++){
    const a=j*tau/8+t*.35+f*1.4,r=1.85+f*(6.2+j%3*1.2)
    const sc=h*(.85+.38*cos(j*1.7))
    show(glacier,o,r*cos(a),r*sin(a)-f*f*2.6,.9+sin(j*2)*1.1,sc,sc,sc*1.15,a,PI*.5-.25+f*2.1,a)
   }
  }
  // Divine Counter / Phantom Execution: 3 monumental Blender Celestial Greatswords plunging onto Vesper!
  if(counter>0){
   const u=1-counter/.64,h=sin(PI*u)
   o.position.set(...focus(g));o.quaternion.copy(camera.quaternion)
   for(let i=-1;i<=1;i++)show(sword,o,i*3.5,6.8-u*7.2,1.2,1.65*h,1.65*h,1.65*h,PI+i*.34,.14)
  }
  // Seraphim Sovereign Evolution: radiant golden-sapphire archangel feathers drifting organically off Linn's expanded original wings!
  if((g.ascension>0||g.beamTime>0)&&mode==='play'){
   o.position.set(g.x,g.y+1.4,g.z);o.quaternion.copy(hero.quaternion)
   for(let j=0;j<14;j++){
    const phase=(t*.85+j*.21)%1
    const side=j%2?1:-1,spread=1.8+phase*3.4
    const fy=.4+sin(j*3.1+t*2.4)*1.3+phase*1.6
    const fz=-.8-phase*2.8
    const sc=sin(phase*PI)*.42
    show(quill,o,side*(spread+.4*sin(j+t*2)),fy,fz,sc,sc,sc,side*(.6+phase*2.4),.4+j*.3,t*2+j)
   }
  }
  // Meridian Break, Seal & Final Blow: 6 monumental Blender Celestial Greatswords + Solar Crown closing on Vesper's core!
  if(verdict>0||g.finish){
   const end=g.end==='Victory',f=end?limit((clock-endTime)/.93,0,1):verdict?1-verdict/.58:0
   const r=g.finish&&!end?5.6+.36*cos(t*3):6.6-5.9*min(1,2*f)**2
   const h=g.finish&&!end?limit(g.finish*3,0,1):1-f**3
   if(!g.finish)o.position.copy(verdictPoint)
   else o.position.set(...focus(g))
   o.quaternion.copy(camera.quaternion)
   for(let i=0;i<6;i++){
    const a=i*PI/3+t*.38+f*1.32
    show(sword,o,r*cos(a),r*sin(a),.75,1.25*h,1.25*h,1.25*h,a+PI/2,.14)
   }
   if(end||verdict)show(solar,o,0,0,.85,h*f*4.6,h*f*4.6,h*2.5,t*1.6)
  }
  verdict=max(0,verdict-dt)
  chill=max(0,chill-dt);fracture=max(0,fracture-dt);counter=max(0,counter-dt)
  for(const m of root.children){
   m.visible=m.count>0
   if(m.visible)m.instanceMatrix.needsUpdate=true
  }
 }
 return {root,solarOrb,emit,update,reset(){chill=fracture=counter=discharge=verdict=afterglow=0;solarOrb.visible=false;for(const m of root.children){m.count=0;m.visible=false}}}
})()

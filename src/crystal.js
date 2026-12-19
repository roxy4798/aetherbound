// Starfire — Fundamental Basic Attack Redesign (FFXVI / DMC5 / Honkai-Grade Volumetric Energy Weapons).
// Stage 1 REND: Razor-swept Celestial Crescent Energy Wave (VFX_StarBlade1, FBM translucent plasma slash)
// Stage 2 CROSSFIRE: Twin Scissoring Seraph-Scythe X-Slash Waves (VFX_StarBlade2, counter-banked FBM plasma)
// Stage 3 RUPTURE: Triple Needle-Slender Astral Tempest Javelins (VFX_StarHalberd3, high-speed piercing barrage)
// Stage 4 HEAVENBREAKER: Monumental Sovereign Cathedral Greatsword-Lance + Flanking Diagonal Energy Shears (VFX_Heavenbreaker4)
// Evolves visually in SERAPHIM SOVEREIGN mode (uEvolve -> 1: blazing royal gold-sapphire lightning plasma + 22% scale surge).
const starfire=(()=>{
 const root=group(scene),pose=new T.Object3D(),axis=V(),v=V(),look=V(),side=V(),lift=V(),rear=V(),tone=new T.Color()
 const fallbackGeo=getGlbGeo(GLB.vfx,'VFX_StarfireSpear')||new T.OctahedronGeometry(.5,0)
 const blade1Geo=getGlbGeo(GLB.vfx,'VFX_StarBlade1')||fallbackGeo
 const blade2Geo=getGlbGeo(GLB.vfx,'VFX_StarBlade2')||fallbackGeo
 const halberd3Geo=getGlbGeo(GLB.vfx,'VFX_StarHalberd3')||fallbackGeo
 const heaven4Geo=getGlbGeo(GLB.vfx,'VFX_Heavenbreaker4')||fallbackGeo

 // Faceted razor crystal splinter geometry for high-velocity impact bursts
 const shardGeo=(()=>{
  const pos=[],tri=[]
  const facet=(a,b,c)=>{const i=pos.length/3;pos.push(...a,...b,...c);tri.push(i,i+1,i+2)}
  const rows=[[-.82,0,.02],[.02,.15,0],[.26,.10,.02],[.86,0,-.02]]
  const pt=(j,i)=>{const [z,r,x]=rows[j],a=i*tau/5;return [x+r*cos(a),r*sin(a)*.55,z]}
  for(let j=1;j<rows.length;j++)for(let i=0;i<5;i++){
   const a=pt(j-1,i),b=pt(j-1,i+1),c=pt(j,i+1),d=pt(j,i)
   facet(a,b,d);facet(b,c,d)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setIndex(tri);g.computeVertexNormals()
  return g
 })()

 // 1. VOLUMETRIC DOMAIN-WARPED FBM CRESCENT SLASH-WAVE SHADER (Stages 1 & 2 + Stage 4 shears — ZERO opaque plastic look!)
 // Adapted from achrefelouafi/SamuraiThirdPersonTemplateThreeJS & iamtechartist/spell-vfx-pack (MIT, GLSL WebGL2)
 const slashBladeMat=new T.ShaderMaterial({
  side:T.DoubleSide,transparent:true,depthWrite:false,toneMapped:false,
  customProgramCacheKey:()=>'starfire-crescent-slash',
  uniforms:{t:{value:0},gain:{value:1},uEvolve:{value:0}},
  vertexShader:`varying vec3 vN,vV,vTint,vP;varying vec2 vUv;varying float vCamFade;
   void main(){
    vUv=uv;vTint=instanceColor;vP=position;
    vec4 mv=modelViewMatrix*instanceMatrix*vec4(position,1.);
    vN=normalize(normalMatrix*transpose(inverse(mat3(instanceMatrix)))*normal+vec3(1e-5));
    vV=normalize(-mv.xyz+vec3(1e-5));
    vCamFade=smoothstep(2.4,5.4,-mv.z);
    gl_Position=projectionMatrix*mv;
   }`,
  fragmentShader:`varying vec3 vN,vV,vTint,vP;varying vec2 vUv;varying float vCamFade;uniform float t,gain,uEvolve;
   ${vfxFbmGLSL}
   void main(){
    if(vCamFade<.03)discard;
    vec3 N=normalize(vN),V=normalize(vV);
    float ndv=abs(dot(N,V)),fres=pow(max(.0001,1.-ndv),2.2);
    float arcFade=smoothstep(0.,.14,vUv.x)*smoothstep(1.,.86,vUv.x);
    // Domain-warped plasma streaks streaming backward off the razor cutting edge (UV.y = 1.0 -> 0.0)
    float w1=vfbm(vec3(vUv.x*7.5,vUv.y*5.5-t*16.,t*3.2));
    float n=vfbm(vec3(vUv.x*14.+w1*1.8,vUv.y*9.5-t*24.,w1));
    float razor=smoothstep(.70,.98,vUv.y);
    float coreBand=smoothstep(.34,.82,vUv.y+n*.26);
    float trailErode=smoothstep(.08,.56,vUv.y+n*.44);
    // High-contrast deep midnight-sapphire outer outline -> vibrant elemental plasma -> crisp razor cutting edge!
    vec3 abyss=mix(vec3(.004,.012,.085),vec3(.05,.014,.002),uEvolve*.65);
    vec3 mid=mix(vTint*1.12,vec3(1.62,.82,.12),uEvolve*.62);
    vec3 hot=mix(vec3(1.45,2.08,2.65),vec3(2.55,1.98,.78),uEvolve*.80+razor*.22);
    vec3 col=mix(abyss,mid,smoothstep(.24,.82,coreBand*.68+n*.38));
    col=mix(col,hot,pow(max(.0001,razor),2.0)*.82+fres*.32+pow(max(.0001,n),2.6)*.24);
    float rimDark=smoothstep(.04,.24,vUv.y)*(1.-smoothstep(.34,.62,vUv.y));
    float a=clamp(arcFade*max(trailErode*(.42+.58*razor+fres*.35),rimDark*.68)*vCamFade,0.,.95);
    if(a<.02)discard;
    gl_FragColor=vec4(col*gain,a);
   }`
 })

 // 2. SLEEK FORGED OBSIDIAN-GOLD & INCANDESCENT CRYSTAL LANCE SHADER (Stages 3 & 4 — razor contrast, zero toy yellow!)
 const lanceEnergyMat=new T.ShaderMaterial({
  side:T.DoubleSide,transparent:true,depthWrite:true,toneMapped:false,
  customProgramCacheKey:()=>'starfire-lance-energy',
  uniforms:{t:{value:0},gain:{value:1},uEvolve:{value:0}},
  vertexShader:`varying vec3 vN,vV,vTint,vP;varying vec2 vUv;varying float vPulse,vCamFade;uniform float t;
   void main(){
    vUv=vec2(uv.x,1.-uv.y);vTint=instanceColor;vP=position;
    vec4 mv=modelViewMatrix*instanceMatrix*vec4(position,1.);
    vN=normalize(normalMatrix*transpose(inverse(mat3(instanceMatrix)))*normal+vec3(1e-5));
    vV=normalize(-mv.xyz+vec3(1e-5));
    vPulse=1.-smoothstep(0.,.48,abs(position.z+2.0-7.6*fract(t*3.8)));
    vCamFade=smoothstep(2.6,5.8,-mv.z);
    gl_Position=projectionMatrix*mv;
   }`,
  fragmentShader:`varying vec3 vN,vV,vTint,vP;varying vec2 vUv;varying float vPulse,vCamFade;uniform float t,gain,uEvolve;
   ${vfxFbmGLSL}
   void main(){
    if(vCamFade<.04)discard;
    vec3 N=normalize(vN),V=normalize(vV);
    float ndv=abs(dot(N,V)),fres=pow(max(.0001,1.-ndv),2.4);
    float spec=pow(max(.0001,abs(dot(N,normalize(vec3(.38,.72,.58))))),12.);
    float isBlade=smoothstep(.29,.36,vUv.y);
    float n=vfbm(vP*3.2+vec3(0.,t*2.8,-t*5.4));
    float veins=smoothstep(.44,.82,n+vUv.y*.22);
    // Dark tempered celestial obsidian-bronze shaft (rich metallic bevels, never bright cartoon yellow!)
    vec3 shaftCol=mix(vec3(.014,.005,.004),vec3(.52,.20,.024),smoothstep(.12,.88,ndv))+vec3(1.35,.88,.28)*(spec*.55+fres*.42);
    // Deep saturated jewel-sapphire / royal-amethyst / volcanic-gold faceted blade — ZERO flat white arrowhead!
    vec3 deep=mix(vTint*.045+vec3(.004,.006,.032),vec3(.035,.008,.002),uEvolve*.55);
    vec3 mid=mix(vTint*.44,vec3(.96,.42,.04),uEvolve*.62);
    vec3 edgeHi=mix(vec3(.42,1.22,2.15),vec3(2.35,1.48,.28),uEvolve*.82);
    vec3 crystalCol=mix(deep,mid,smoothstep(.18,.88,ndv*.36+veins*.64));
    float razor=smoothstep(.88,.99,vUv.y);
    crystalCol+=edgeHi*(pow(max(.0001,1.-ndv),4.0)*.88+razor*.48+pow(max(.0001,veins),2.6)*.34+vPulse*.18);
    vec3 col=mix(shaftCol,crystalCol,isBlade);
    gl_FragColor=vec4(col*gain,vCamFade);
   }`
 })

 const shardMat=new T.ShaderMaterial({
  side:T.DoubleSide,toneMapped:false,
  customProgramCacheKey:()=>'starfire-shard',
  uniforms:{gain:{value:1}},
  vertexShader:`varying vec3 vN,vV,vTint;
   void main(){
    vTint=instanceColor;
    vec4 mv=modelViewMatrix*instanceMatrix*vec4(position,1.);
    vN=normalize(normalMatrix*mat3(instanceMatrix)*normal+vec3(1e-5));vV=normalize(-mv.xyz+vec3(1e-5));
    gl_Position=projectionMatrix*mv;
   }`,
  fragmentShader:`varying vec3 vN,vV,vTint;uniform float gain;
   void main(){
    float ndv=abs(dot(normalize(vN),normalize(vV)));
    float fres=pow(max(.0001,1.-ndv),1.9);
    vec3 col=mix(vTint*.22,vTint*1.38,ndv)+vec3(2.15,2.45,2.85)*fres;
    gl_FragColor=vec4(col*gain,1.);
   }`
 })
 function batch(geo,mat,count){
  const m=new T.InstancedMesh(geo,mat,count)
  root.add(m);m.frustumCulled=false;m.setColorAt(0,tone)
  m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.instanceColor.setUsage(T.DynamicDrawUsage)
  m.count=0;return m
 }
 const bBlade1=batch(blade1Geo,slashBladeMat,36)
 const bBlade2=batch(blade2Geo,slashBladeMat,24)
 const bHalberd3=batch(halberd3Geo,lanceEnergyMat,24)
 const bHeaven4=batch(heaven4Geo,lanceEnergyMat,12)
 const shards=batch(shardGeo,shardMat,260)

 function instance(m,x,y,z,c){
  if(m.count>=m.instanceMatrix.count)return
  pose.scale.set(x,y,z);pose.updateMatrix();m.setMatrixAt(m.count,pose.matrix);m.setColorAt(m.count++,tone.setRGB(...c))
 }
 const azure=[.08,.76,1.88],amethyst=[.78,.18,1.82],sunrise=[1.82,.64,.08]
 const gold=[1.68,.88,.14],white=[1.65,1.95,2.35]
 const debris=Array.from({length:12},()=>({life:0,point:V(),axis:V(),right:V(),up:V()}))
 let cursor=0
 function breakSpear(p,b){
  const a=debris[cursor++%debris.length]
  a.point.set(...p);a.axis.set(...b.v).normalize()
  a.right.set(-a.axis.z,0,a.axis.x).normalize();a.up.crossVectors(a.right,a.axis).normalize()
  a.stage=b.stage;a.life=a.span=b.stage===4?.72:.48;a.seed=cursor*2.13
 }
 function shatter(dt,evo){
  for(const a of debris){
   if(a.life<=0)continue
   a.life=max(0,a.life-dt)
   const f=1-a.life/a.span,heavy=a.stage===4,radius=(heavy?9.2:a.stage===3?6.2:4.6)*(1+evo*.2)
   const count=(heavy?48:a.stage===3?30:22)*(detailLevel===0?.75:1)*Number($('vfx').value)
   for(let i=0;i<count;i++){
    const angle=i*2.39996+a.seed,spread=.48+.51*abs(sin(i*14.25))
    const r=radius*spread*f*(1.94-f)
    const dx=cos(angle),dy=sin(angle)
    pose.position.copy(a.point).addScaledVector(a.right,dx*r).addScaledVector(a.up,dy*r)
    pose.position.addScaledVector(a.axis,-r*(.29+.74*cos(i*3.28)))
    pose.position.y-=2.1*f*f
    v.copy(a.right).multiplyScalar(dx).addScaledVector(a.up,dy).addScaledVector(a.axis,.8*sin(i*32))
    pose.lookAt(v.add(pose.position));pose.rotateX(f*(2+i%8));pose.rotateZ(f*9+i)
    const size=(.44+.66*spread)*(1-f*f)*(heavy?1.62:a.stage===3?1.24:1.06)*(1+evo*.18)
    instance(shards,size,size,size*(.62+.52*abs(sin(i*63))),i%4===0?white:(evo>.3||heavy)?gold:a.stage===3?amethyst:azure)
   }
  }
 }
 function volley(o,b,g,trail,evo){
  const stage=b.stage,heavy=stage===4,count=heavy?3:stage
  const age=b.initialLife-b.life
  const prep=limit(1-(b.draw+1-acc/step-age/step)/b.wind,0,1)
  const gather=limit((prep+.12)*1.85,0,1)
  const flight=max(0,age-(1-acc/step)*step)
  const throwU=limit((prep-.42)*.72+flight*5.8,0,1),turn=throwU*throwU*(3-2*throwU)
  const travel=flight*Math.hypot(...b.v)
  const reach=limit(o.position.distanceTo(look.set(...focus(g)))/8,0,1)
  const spread=reach*max(.16,1-flight*1.45)
  axis.set(...b.v).normalize()
  side.set(-axis.z,0,axis.x).normalize();lift.crossVectors(side,axis).normalize()
  const evoSc=1+evo*.22
  for(let j=0;j<count;j++){
   const k=j-(count-1)/2,s=stage===1?1:Math.sign(k),center=!s
   // Tight, dynamic, lethal choreography per stage — framed ahead of Linn so her silhouette & Vesper stay razor-readable!
   const x=stage===1?.92:stage===2?k*2.55:stage===3?(k*1.85+.35):(center?.85:k*2.35)
   const y=stage===1?.32:stage===2?.42:stage===3?(.68-abs(k)*.42):(.48-abs(k)*.36)
   const size=(heavy?center?1.08:1.06:stage===3?center?.98:.82:stage===2?1.08:1.18)*gather*evoSc
   const crossing=stage===2?sin(turn*PI)*.95:0
   const outward=s*(1-turn)
   pose.position.copy(o.position)
    .addScaledVector(side,x*spread)
    .addScaledVector(lift,(y+crossing*s*.62)*spread)
    .addScaledVector(axis,(stage>=3?2.15:.85)+1.15*turn)
   pose.position.addScaledVector(axis,-abs(k)*min(travel*.36,1.35)*reach)
   const tilt=stage===1?.44:stage===2?.46:.72
   look.copy(axis).multiplyScalar(.42+.58*turn)
    .addScaledVector(side,-outward*tilt-x*.10*turn*spread)
    .addScaledVector(lift,(1-turn)*(center?.52:.42)-y*.10*turn*spread)
   pose.lookAt(look.add(pose.position))
   // Stage-distinct weapon choreography:
   if(stage===1){
    // Stage 1 REND: Razor-swept Celestial Crescent Energy Wave slicing diagonally across Vesper!
    pose.rotateZ(.54+sin(flight*3.5)*.16)
    instance(bBlade1,size*1.22,size*1.12,size*1.18,evo>.3?gold:azure)
    rear.set(0,0,-.95*size).applyQuaternion(pose.quaternion).add(pose.position)
   }else if(stage===2){
    // Stage 2 CROSSFIRE: Twin counter-angled scissoring Seraph-Scythe energy waves crossing in an X!
    pose.rotateZ(s*(.68+flight*2.2))
    instance(bBlade2,size*s*1.14,size*1.08,size*1.12,j%2?gold:azure)
    rear.set(0,0,-1.1*size).applyQuaternion(pose.quaternion).add(pose.position)
   }else if(stage===3){
    // Stage 3 RUPTURE: Triple needle-slender high-velocity Astral Tempest Javelins spiraling straight in!
    pose.rotateZ(s*(.28+flight*7.5))
    instance(bHalberd3,size*.76,size*.76,size*1.08,center?amethyst:azure)
    rear.set(0,0,-1.85*size).applyQuaternion(pose.quaternion).add(pose.position)
   }else{
    // Stage 4 HEAVENBREAKER: Sleek Sovereign Cathedral Greatsword-Lance + twin angled crescent energy shears!
    if(center){
     pose.rotateZ(flight*4.2)
     instance(bHeaven4,size*.80,size*.80,size*1.12,sunrise)
     rear.set(0,0,-2.1*size).applyQuaternion(pose.quaternion).add(pose.position)
    }else{
     pose.rotateZ(s*(.78+flight*2.8))
     instance(bBlade1,size*1.22,size*1.12,size*1.16,gold)
     rear.set(0,0,-1.1*size).applyQuaternion(pose.quaternion).add(pose.position)
    }
   }
   if(flight>0)trail(rear,axis,side,lift,stage,travel,k,size)
  }
 }
 function update(g,t,dt,trail){
  bBlade1.count=bBlade2.count=bHalberd3.count=bHeaven4.count=shards.count=0
  const gn=$('flashes').checked?.65:1
  const evo=g.ascension>0||g.beamTime>0?1:0
  slashBladeMat.uniforms.t.value=t;slashBladeMat.uniforms.gain.value=gn;slashBladeMat.uniforms.uEvolve.value=evo
  lanceEnergyMat.uniforms.t.value=t;lanceEnergyMat.uniforms.gain.value=gn;lanceEnergyMat.uniforms.uEvolve.value=evo
  shardMat.uniforms.gain.value=gn
  for(let i=0;i<g.shots.length;i++)if(g.shots[i].kind==='star')volley(pool[i],g.shots[i],g,trail,evo)
  shatter(dt,evo)
  for(const m of root.children){
   m.visible=m.count>0
   if(m.visible)m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true
  }
 }
 return {root,breakSpear,update,reset(){for(const a of debris)a.life=0;for(const m of root.children){m.count=0;m.visible=false}cursor=0}}
})()

// AETHERBOUND — Supernatural Atomic Boss-Defeat Explosion Finale (V2 Volumetric Cinema Pass).
// Multi-stage volumetric 3D detonation framed monumentally with Linn in foreground:
// 1. Killing-blow hitstop & Vesper core destabilisation / vacuum implosion (0.00 -> 0.52s)
// 2. Controlled HDR incandescent plasma ignition & demon disintegration (0.52 -> 0.90s)
// 3. Expanding spherical shockwave dome, triple Mach-stem/dust rings & Linn blast brace (0.60 -> 2.40s)
// 4. Dense billowing supernatural AETHERBOUND mushroom column, multi-lobe cap, Wilson skirts,
//    crackling lightning arcs & jagged obsidian ruin shards (0.85 -> 4.65s)
// 5. Cooling ember aftermath, breaking golden dawn sky & clean transition to Victory results (3.3 -> 5.55s)
// Skippable after first impact (t >= 1.35s), adaptive quality scaled, zero-leak reset.
const atomic=(()=>{
 const root=group(scene)
 root.visible=false

 // Pre-mounted dynamic detonation point light (keeps WebGL light count constant — zero recompile!)
 const blastLight=put(scene,new T.PointLight(0xffe2a4,0,300,1.0),0,14,0)

 const fbmGLSL=`
  float hash3(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
  float noise3(vec3 p){
   vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
   return mix(
    mix(mix(hash3(i),hash3(i+vec3(1,0,0)),f.x),mix(hash3(i+vec3(0,1,0)),hash3(i+vec3(1,1,0)),f.x),f.y),
    mix(mix(hash3(i+vec3(0,0,1)),hash3(i+vec3(1,0,1)),f.x),mix(hash3(i+vec3(0,1,1)),hash3(i+vec3(1,1,1)),f.x),f.y),
    f.z
   );
  }
  float fbm3(vec3 p){
   float a=.54,v=0.;
   for(int i=0;i<4;i++){v+=a*noise3(p);p=p*2.06+vec3(1.7,2.3,1.1);a*=.5;}
   return v;
  }
 `

 // 1. INCANDESCENT PLASMA CORE SPHERE (rapidly cools from solar-white ignition into dark-cracked magma!)
 const coreMat=new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.FrontSide,toneMapped:false,
  uniforms:{uTime:{value:0},uHeat:{value:1},uAlpha:{value:0}},
  vertexShader:`varying vec3 vN,vV,vP;uniform float uTime,uHeat;
  ${fbmGLSL}
  void main(){
   float d=fbm3(normal*3.1+vec3(0.,-uTime*3.2,uTime*1.4));
   vec3 pos=position*(1.+(d-.44)*(.26+.34*(1.-uHeat)));
   vP=normal;
   vec4 mv=modelViewMatrix*vec4(pos,1.);
   vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);
   gl_Position=projectionMatrix*mv;
  }`,
  fragmentShader:`varying vec3 vN,vV,vP;uniform float uTime,uHeat,uAlpha;
  ${fbmGLSL}
  void main(){
   float n1=fbm3(vP*3.8+vec3(uTime*1.1,-uTime*3.2,uTime*.8));
   float n2=fbm3(vP*8.5+vec3(-uTime*2.1,uTime*1.7,0.));
   float fres=pow(clamp(1.-abs(dot(normalize(vN),normalize(vV))),0.,1.),2.2);
   float hot=clamp(n1*1.15+n2*.42+uHeat*.95-.68,0.,1.);
   vec3 crust=vec3(.045,.025,.075);
   vec3 magma=vec3(1.85,.34,.06);
   vec3 gold=vec3(2.35,1.48,.48);
   vec3 solar=vec3(2.85,2.55,1.95);
   vec3 col=mix(crust,magma,smoothstep(.18,.48,hot));
   col=mix(col,gold,smoothstep(.48,.76,hot));
   col=mix(col,solar,smoothstep(.76,.96,hot)*uHeat);
   col+=vec3(.42,1.25,1.95)*fres*uHeat*.58;
   float a=clamp((.74+.26*smoothstep(.1,.6,hot))*uAlpha,0.,1.);
   gl_FragColor=vec4(col,a);
  }`
 })
 const coreMesh=new T.Mesh(new T.SphereGeometry(1,36,26),coreMat)
 coreMesh.renderOrder=2;coreMesh.frustumCulled=false;root.add(coreMesh)

 const coreInnerMat=new T.MeshBasicMaterial({color:new T.Color(2.9,2.45,1.75),transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false})
 const coreInner=new T.Mesh(new T.SphereGeometry(.56,24,18),coreInnerMat)
 coreInner.renderOrder=3;coreInner.frustumCulled=false;root.add(coreInner)

 // 2. EXPANDING SPHERICAL SHOCKWAVE DOME (razor Fresnel wavefront + cyan-gold plasma rim)
 const domeMat=new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,toneMapped:false,
  uniforms:{uTime:{value:0},uAlpha:{value:0},uProg:{value:0}},
  vertexShader:`varying vec3 vN,vV,vP;
  void main(){
   vP=position;vec4 mv=modelViewMatrix*vec4(position,1.);
   vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);
   gl_Position=projectionMatrix*mv;
  }`,
  fragmentShader:`varying vec3 vN,vV,vP;uniform float uTime,uAlpha,uProg;
  ${fbmGLSL}
  void main(){
   float ndv=abs(dot(normalize(vN),normalize(vV)));
   float edge=pow(clamp(1.-ndv,0.,1.),3.2);
   float rim=pow(clamp(1.-ndv,0.,1.),8.5);
   float turb=fbm3(normalize(vP)*5.5+vec3(0.,uTime*3.6,uTime*1.8));
   float band=exp(-pow((abs(normalize(vP).y)-.06)/.24,2.))*.50+.50;
   vec3 col=mix(vec3(.42,1.15,2.05),vec3(2.2,1.35,.48),1.-uProg*.72);
   col=mix(col,vec3(2.7,2.4,1.9),rim*.7);
   float a=(edge*.56+rim*1.10)*(.65+.50*turb)*band*uAlpha;
   gl_FragColor=vec4(col,clamp(a,0.,.82));
  }`
 })
 const shockDome=new T.Mesh(new T.SphereGeometry(1,40,28),domeMat)
 shockDome.renderOrder=7;shockDome.frustumCulled=false;root.add(shockDome)

 // 3. TRIPLE LAYERED EQUATORIAL BLAST RINGS (Thermal razor front, Mach-stem vapor, Dense arena dust torus)
 const ringMatA=new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,toneMapped:false,
  uniforms:{uTime:{value:0},uAlpha:{value:0}},
  vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 vUv;uniform float uTime,uAlpha;
  void main(){
   float r=length((vUv-.5)*2.);
   float front=exp(-pow((r-.92)/.048,2.));
   float wake=smoothstep(.58,.92,r)*smoothstep(1.0,.90,r);
   float ang=atan(vUv.y-.5,vUv.x-.5);
   float streaks=.72+.28*sin(ang*20.+uTime*14.)*cos(r*26.-uTime*18.);
   vec3 col=mix(vec3(1.85,.56,.14),vec3(2.65,2.15,1.35),front);
   col+=vec3(.42,1.2,1.95)*front*.45;
   gl_FragColor=vec4(col*streaks,(front*.95+wake*.38)*uAlpha);
  }`
 })
 const blastRingA=new T.Mesh(new T.RingGeometry(.54,1.0,64,2),ringMatA)
 blastRingA.rotation.x=-PI/2;blastRingA.renderOrder=6;blastRingA.frustumCulled=false;root.add(blastRingA)

 const ringMatB=new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,toneMapped:false,
  uniforms:{uTime:{value:0},uAlpha:{value:0}},
  vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 vUv;uniform float uTime,uAlpha;
  void main(){
   float r=length((vUv-.5)*2.);
   float band=exp(-pow((r-.86)/.08,2.));
   float ang=atan(vUv.y-.5,vUv.x-.5);
   float w=.78+.22*sin(ang*12.-uTime*9.);
   vec3 col=mix(vec3(.42,1.18,1.95),vec3(2.1,1.78,1.18),band*.65);
   gl_FragColor=vec4(col*w,band*uAlpha*.78);
  }`
 })
 const blastRingB=new T.Mesh(new T.RingGeometry(.58,1.0,56,2),ringMatB)
 blastRingB.rotation.set(-PI/2+.18,.12,0);blastRingB.renderOrder=6;blastRingB.frustumCulled=false;root.add(blastRingB)

 // Dense turbulent pyroclastic base-surge cloud ring (billowing noisy cloud walls, zero smooth donut rim!)
 const dustSkirtMat=new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.FrontSide,toneMapped:false,
  uniforms:{uTime:{value:0},uAlpha:{value:0},uHeat:{value:1}},
  vertexShader:`varying vec3 vN,vV,vP;varying float vBillow;uniform float uTime;
  ${fbmGLSL}
  void main(){
   float ang=atan(position.y,position.x);
   float n1=fbm3(vec3(cos(ang)*3.4,sin(ang)*3.4,position.z*2.6-uTime*1.8));
   float n2=fbm3(position*2.6+vec3(uTime*.9,-uTime*2.1,uTime*.6));
   float billow=(n1-.38)*.72+(n2-.44)*.36+sin(ang*9.+uTime*2.4)*.10;
   vec3 pos=position+normal*billow;
   vP=pos;vBillow=n1*.65+n2*.35;
   vec4 mv=modelViewMatrix*vec4(pos,1.);
   vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);
   gl_Position=projectionMatrix*mv;
  }`,
  fragmentShader:`varying vec3 vN,vV,vP;varying float vBillow;uniform float uTime,uAlpha,uHeat;
  ${fbmGLSL}
  void main(){
   float n=fbm3(vP*2.8+vec3(uTime*.9,-uTime*2.4,0.));
   float ndv=abs(dot(normalize(vN),normalize(vV)));
   float softEdge=smoothstep(.04,.54,ndv);
   float topLit=clamp(normalize(vN).y*.60+.40,0.,1.);
   float fres=pow(clamp(1.-ndv,0.,1.),2.2);
   vec3 darkAsh=vec3(.045,.032,.078);
   vec3 warmAsh=vec3(.28,.15,.16);
   vec3 ember=vec3(2.1,.92,.28);
   vec3 col=mix(darkAsh,warmAsh,smoothstep(.20,.78,n*vBillow*1.35)*topLit);
   col+=ember*(smoothstep(.50,.86,n)*.75+fres*.45)*uHeat;
   float a=clamp(softEdge*(.52+.48*n)*uAlpha,0.,.88);
   gl_FragColor=vec4(col,a);
  }`
 })
 const blastRingC=new T.Mesh(new T.TorusGeometry(1,.30,28,72),dustSkirtMat)
 blastRingC.rotation.x=PI/2;blastRingC.renderOrder=3;blastRingC.frustumCulled=false;root.add(blastRingC)

 // 4. DENSE VOLUMETRIC MUSHROOM STEM (opaque billowing charcoal-obsidian walls + incandescent lava-gold spine!)
 const stemMat=new T.ShaderMaterial({
  transparent:true,depthWrite:true,side:T.FrontSide,toneMapped:false,
  uniforms:{uTime:{value:0},uAlpha:{value:0},uHeat:{value:1},uGrow:{value:0}},
  vertexShader:`varying vec2 vUv;varying vec3 vN,vV,vW;uniform float uTime,uGrow;
  ${fbmGLSL}
  void main(){
   vUv=uv;
   float h=uv.y;
   // Classic sculpted nuclear/supernatural stem: wide flared dust skirt -> tapered waist -> flaring anvil throat
   float profile=mix(2.05,.62,smoothstep(0.,.28,h))+smoothstep(.60,1.,h)*1.18;
   float ang=atan(position.z,position.x);
   float turb=fbm3(vec3(cos(ang)*2.6,h*5.2-uTime*2.6,sin(ang)*2.6));
   float fine=fbm3(vec3(cos(ang)*5.4,h*9.5-uTime*3.8,sin(ang)*5.4));
   vec3 pos=position;
   pos.xz*=profile*(.78+.42*turb+.16*fine);
   pos.y=h*uGrow;
   vW=normal;
   vec4 mv=modelViewMatrix*vec4(pos,1.);
   vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);
   gl_Position=projectionMatrix*mv;
  }`,
  fragmentShader:`varying vec2 vUv;varying vec3 vN,vV,vW;uniform float uTime,uAlpha,uHeat;
  ${fbmGLSL}
  void main(){
   float h=vUv.y;
   float ang=vUv.x*6.28318;
   vec3 sp=vec3(cos(ang)*2.4,h*5.6-uTime*2.8,sin(ang)*2.4);
   float n1=fbm3(sp);
   float n2=fbm3(sp*2.15+vec3(0.,-uTime*1.8,0.));
   float ndv=abs(dot(normalize(vN),normalize(vV)));
   float fres=pow(clamp(1.-ndv,0.,1.),2.2);
   // Dense opaque dark smoke billows torn open by glowing molten-gold & crimson plasma fissures!
   float cracks=smoothstep(.46,.80,n1*.62+n2*.52)*(.42+.58*ndv);
   float baseGlow=exp(-h*3.2)*.55+smoothstep(.65,1.,h)*.45;
   float heat=clamp((cracks*1.25+baseGlow*.55)*uHeat,0.,1.);
   vec3 deepSmoke=vec3(.035,.025,.065);
   vec3 warmSmoke=vec3(.18,.08,.14);
   vec3 crimson=vec3(1.55,.28,.08);
   vec3 gold=vec3(2.45,1.35,.34);
   vec3 solar=vec3(2.85,2.45,1.72);
   vec3 col=mix(deepSmoke,warmSmoke,smoothstep(.25,.75,n1));
   col=mix(col,crimson,smoothstep(.16,.48,heat));
   col=mix(col,gold,smoothstep(.46,.76,heat));
   col=mix(col,solar,smoothstep(.76,.96,heat));
   // Backlit amber-cyan ionized atmospheric edge
   col+=mix(vec3(1.35,.68,.24),vec3(.38,1.08,1.75),.28)*fres*(.35+.65*uHeat);
   float vFade=smoothstep(0.,.06,h)*smoothstep(1.,.90,h);
   // Organic FBM wisp dissipation in aftermath (no overlapping translucent cylinder seams!)
   float wisp=n1*.62+n2*.38;
   float erode=smoothstep(.04,.34,wisp-(1.-uAlpha)*1.12);
   float a=vFade*erode*smoothstep(0.,.22,uAlpha);
   if(a<.03)discard;
   gl_FragColor=vec4(col,clamp(a,0.,1.));
  }`
 })
 const columnStem=new T.Mesh(new T.CylinderGeometry(1,1,1,44,28,true),stemMat)
 columnStem.renderOrder=4;columnStem.frustumCulled=false;root.add(columnStem)

 // 5. DENSE VOLUMETRIC MULTI-LOBE MUSHROOM CAP (opaque turbulent clouds, blazing molten underside, dark cumulus top!)
 const capMat=new T.ShaderMaterial({
  transparent:true,depthWrite:true,side:T.FrontSide,toneMapped:false,
  uniforms:{uTime:{value:0},uAlpha:{value:0},uHeat:{value:1}},
  vertexShader:`varying vec3 vN,vV,vW,vPos;varying vec2 vUv;uniform float uTime;
  ${fbmGLSL}
  void main(){
   vUv=uv;
   // Smooth billowing cauliflower displacements (high-subdivision geometry, zero faceted polygon corners!)
   vec3 rollP=normalize(position)*2.8+vec3(0.,-uTime*1.25,uTime*.45);
   float b1=fbm3(rollP);
   float b2=fbm3(rollP*2.1+vec3(uTime*.7,-uTime*1.5,0.));
   float puff=(b1-.44)*.34+(b2-.46)*.14;
   vec3 pos=position+normal*puff;
   vW=normalize(normal);vPos=pos;
   vec4 mv=modelViewMatrix*vec4(pos,1.);
   vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);
   gl_Position=projectionMatrix*mv;
  }`,
  fragmentShader:`varying vec3 vN,vV,vW,vPos;varying vec2 vUv;uniform float uTime,uAlpha,uHeat;
  ${fbmGLSL}
  void main(){
   vec3 rp=normalize(vPos)*3.6+vec3(0.,-uTime*1.55,uTime*.45);
   float n1=fbm3(rp);
   float n2=fbm3(rp*2.4+vec3(uTime*.8,-uTime*1.4,0.));
   float folds=n1*.64+n2*.42;
   float ndv=abs(dot(normalize(vN),normalize(vV)));
   float underLit=clamp(-vW.y*.95+.32,0.,1.);
   float topLit=clamp(vW.y*.85+.25,0.,1.);
   float sideRim=pow(clamp(1.-ndv,0.,1.),2.0);
   // Terrifying heavy volcanic-obsidian cloud folds on crown + blazing incandescent magma-gold underbelly!
   vec3 shadowCloud=vec3(.032,.024,.062);
   vec3 midCloud=vec3(.16,.09,.17);
   vec3 litCrown=vec3(.68,.38,.28);
   vec3 magma=vec3(1.95,.42,.08);
   vec3 goldFire=vec3(2.65,1.65,.48);
   vec3 whiteFire=vec3(2.95,2.55,1.85);
   vec3 col=mix(shadowCloud,midCloud,smoothstep(.24,.72,folds));
   col=mix(col,litCrown,smoothstep(.52,.90,folds)*topLit*(.45+.55*uHeat));
   // Boiling incandescent crevices cutting through the billowing cloud mass + intense stem uplighting!
   float fire=clamp((underLit*.96+smoothstep(.48,.86,folds)*.72)*uHeat,0.,1.);
   col=mix(col,magma,smoothstep(.18,.52,fire));
   col=mix(col,goldFire,smoothstep(.50,.80,fire));
   col=mix(col,whiteFire,smoothstep(.80,.97,fire)*underLit);
   // Crisp sunlit golden + celestial-cyan atmospheric crown rim
   col+=mix(vec3(1.65,.95,.42),vec3(.45,1.15,1.85),.22)*sideRim*(.42+.68*uHeat)*topLit;
   float rimFeather=smoothstep(.02,.28,ndv+folds*.16);
   // Organic FBM cloud erosion in aftermath so smoke shreds apart cleanly without ghost-sphere overlaps!
   float erode=smoothstep(.04,.36,folds-(1.-uAlpha)*1.10);
   float a=rimFeather*erode*smoothstep(0.,.22,uAlpha);
   if(a<.03)discard;
   gl_FragColor=vec4(col,clamp(a,0.,1.));
  }`
 })
 const capGroup=group(root)
 const mushroomCap=new T.Mesh(new T.TorusGeometry(1,.56,36,72),capMat)
 mushroomCap.rotation.x=PI/2;mushroomCap.renderOrder=5;mushroomCap.frustumCulled=false;capGroup.add(mushroomCap)
 const mushroomAnvil=new T.Mesh(new T.SphereGeometry(1.12,48,32),capMat)
 mushroomAnvil.scale.set(1.18,.64,1.18);mushroomAnvil.position.y=.42;mushroomAnvil.renderOrder=5;mushroomAnvil.frustumCulled=false;capGroup.add(mushroomAnvil)
 // 8 smooth high-subdivision outer billowing cauliflower lobes ringing the cap
 for(let i=0;i<8;i++){
  const a=i*tau/8
  const lobe=new T.Mesh(new T.SphereGeometry(.64+(i%2)*.09,32,22),capMat)
  lobe.position.set(cos(a)*1.04,.10+(i%2)*.14,sin(a)*1.04)
  lobe.scale.set(1.10,.72,1.10)
  lobe.renderOrder=5;lobe.frustumCulled=false;capGroup.add(lobe)
 }

 // 6. TWIN WILSON CONDENSATION COLLAR RINGS (translucent silver-cyan vapor skirts hugging the stem neck)
 const condMat=new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,toneMapped:false,
  uniforms:{uTime:{value:0},uAlpha:{value:0}},
  vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 vUv;uniform float uTime,uAlpha;
  void main(){
   float r=length((vUv-.5)*2.);
   float ring=exp(-pow((r-.78)/.12,2.));
   float ang=atan(vUv.y-.5,vUv.x-.5);
   float wisp=.72+.28*sin(ang*11.+uTime*3.5)*cos(ang*17.-uTime*2.2);
   vec3 col=mix(vec3(.55,1.18,1.72),vec3(1.85,1.52,1.15),ring*.52);
   gl_FragColor=vec4(col*wisp,ring*uAlpha*.78);
  }`
 })
 const condense1=new T.Mesh(new T.RingGeometry(.40,1.0,56,2),condMat)
 condense1.rotation.x=-PI/2;condense1.renderOrder=6;condense1.frustumCulled=false;root.add(condense1)
 const condense2=new T.Mesh(new T.RingGeometry(.46,1.0,48,2),condMat)
 condense2.rotation.x=-PI/2;condense2.renderOrder=6;condense2.frustumCulled=false;root.add(condense2)

 // 7. SUPERNATURAL LIGHTNING & ENERGY ARCS AROUND COLUMN & CAP (zero-GC dynamic LineSegments)
 const ARC_MAX=180
 const arcPos=new Float32Array(ARC_MAX*6)
 const arcGeo=new T.BufferGeometry()
 arcGeo.setAttribute('position',new T.BufferAttribute(arcPos,3).setUsage(T.DynamicDrawUsage))
 const arcMat=new T.LineBasicMaterial({color:new T.Color(1.9,2.2,2.8),transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false})
 const arcLines=new T.LineSegments(arcGeo,arcMat)
 arcLines.renderOrder=8;arcLines.frustumCulled=false;root.add(arcLines)

 function rebuildArcs(cx,cy,cz,stemH,capR,maxSegs){
  let idx=0
  const push=(ax,ay,az,bx,by,bz)=>{
   if(idx>=maxSegs*6)return
   arcPos[idx++]=ax;arcPos[idx++]=ay;arcPos[idx++]=az
   arcPos[idx++]=bx;arcPos[idx++]=by;arcPos[idx++]=bz
  }
  const bolt=(a,b,depth,jag)=>{
   if(depth===0){push(a.x,a.y,a.z,b.x,b.y,b.z);return}
   const m=V((a.x+b.x)*.5+(rand()-.5)*jag,(a.y+b.y)*.5+(rand()-.5)*jag*.5,(a.z+b.z)*.5+(rand()-.5)*jag)
   bolt(a,m,depth-1,jag*.56);bolt(m,b,depth-1,jag*.56)
  }
  const nBolts=detailLevel===0?4:detailLevel===1?6:9
  for(let i=0;i<nBolts;i++){
   const ang=rand()*tau,h0=cy+rand()*stemH*.38,h1=cy+stemH*(.62+rand()*.42)
   const r0=4+rand()*capR*.38,r1=capR*(.65+rand()*.65)
   bolt(V(cx+cos(ang)*r0,h0,cz+sin(ang)*r0),V(cx+cos(ang+.55)*r1,h1,cz+sin(ang+.55)*r1),3,3.8)
  }
  arcGeo.setDrawRange(0,idx/3)
  arcGeo.attributes.position.needsUpdate=true
 }

 // 8. POOLED JAGGED FRACTURED OBSIDIAN SHARDS (160 angular stone slabs — NOT uniform orange dice!) & 240 EMBERS
 const MAX_DEBRIS=160,MAX_EMBERS=240
 const debGeo=new T.OctahedronGeometry(.48,1)
 {
  const pos=debGeo.attributes.position,cols=new Float32Array(pos.count*3)
  for(let i=0;i<pos.count;i++){
   const vx=pos.getX(i),vy=pos.getY(i),vz=pos.getZ(i)
   // Jagged fractured charred volcanic obsidian slab silhouette
   const k=.56+.58*Math.abs(Math.sin(vx*7.3+vy*11.1+vz*5.7))
   pos.setXYZ(i,vx*k*1.38,vy*k*.44,vz*k*.88)
   const hot=Math.abs(vy)<.08?.65:.02
   cols[i*3]=.04+hot*.78;cols[i*3+1]=.035+hot*.24;cols[i*3+2]=.07+hot*.05
  }
  debGeo.computeVertexNormals()
  debGeo.setAttribute('color',new T.BufferAttribute(cols,3))
 }
 const debrisMesh=new T.InstancedMesh(debGeo,new T.MeshStandardMaterial({vertexColors:true,roughness:.88,metalness:.18,emissive:0xff3c10,emissiveIntensity:.08}),MAX_DEBRIS)
 debrisMesh.renderOrder=5;debrisMesh.frustumCulled=false;debrisMesh.count=0;root.add(debrisMesh)

 const emberMesh=new T.InstancedMesh(new T.OctahedronGeometry(.22,0),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.92,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false}),MAX_EMBERS)
 emberMesh.renderOrder=7;emberMesh.frustumCulled=false;emberMesh.count=0;root.add(emberMesh)
 emberMesh.setColorAt(0,new T.Color(0xffd478))

 const debPos=new Float32Array(MAX_DEBRIS*3),debVel=new Float32Array(MAX_DEBRIS*3),debRot=new Float32Array(MAX_DEBRIS*4),debSc=new Float32Array(MAX_DEBRIS*3)
 const embPos=new Float32Array(MAX_EMBERS*3),embVel=new Float32Array(MAX_EMBERS*3),embCol=new Float32Array(MAX_EMBERS*3),embSc=new Float32Array(MAX_EMBERS)
 const _m=new T.Object3D(),_c=new T.Color()

 const DURATION=5.55,DET_T=.52,SKIP_T=1.35
 const state={
  active:false,done:false,time:0,skipReady:false,
  epicenter:V(0,12,0),linnAnchor:V(0,10,24),heading:0,
  blastWind:0,destabilize:0,
  cues:{det:false,col:false,after:false,shock:false},
  arcTimer:0,camStartPos:V(),camStartAim:V(),camCaptured:false,
  stonePush:new Float32Array(32)
 }

 function seedParticles(cx,cy,cz){
  for(let i=0;i<MAX_DEBRIS;i++){
   const a=rand()*tau,el=(rand()-.30)*1.3,r=3.5+rand()*12
   debPos[i*3]=cx+cos(a)*cos(el)*r
   debPos[i*3+1]=cy+sin(el)*r
   debPos[i*3+2]=cz+sin(a)*cos(el)*r
   const spd=22+rand()*48
   debVel[i*3]=cos(a)*cos(el)*spd
   debVel[i*3+1]=sin(el)*spd+11+rand()*18
   debVel[i*3+2]=sin(a)*cos(el)*spd
   debRot[i*4]=rand()*tau;debRot[i*4+1]=rand()*tau;debRot[i*4+2]=rand()*tau;debRot[i*4+3]=(rand()-.5)*7.5
   const base=.28+rand()*.92
   debSc[i*3]=base*(.7+rand()*.85);debSc[i*3+1]=base*(.42+rand()*.52);debSc[i*3+2]=base*(.7+rand()*.85)
  }
  for(let i=0;i<MAX_EMBERS;i++){
   const a=rand()*tau,r=4+rand()*34,y=(rand()-.35)*26
   embPos[i*3]=cx+cos(a)*r;embPos[i*3+1]=cy+y;embPos[i*3+2]=cz+sin(a)*r
   embVel[i*3]=cos(a)*(12+rand()*32);embVel[i*3+1]=8+rand()*28;embVel[i*3+2]=sin(a)*(12+rand()*32)
   const pick=i%5
   const hex=pick===0?0xfff2c2:pick===1?0xffa438:pick===2?0x64f0ff:pick===3?0xff4c24:0xc878ff
   _c.setHex(hex);embCol[i*3]=_c.r;embCol[i*3+1]=_c.g;embCol[i*3+2]=_c.b
   embSc[i]=.42+rand()*1.35
  }
 }

 function trigger(g){
  reset()
  state.active=true;state.done=false;state.time=0;state.skipReady=false
  state.epicenter.set(g.bx,max(8,g.bossY),g.bz)
  state.linnAnchor.set(g.x,max(3.5,g.y),g.z)
  state.heading=Math.atan2(g.x-g.bx,g.z-g.bz)
  state.camStartPos.copy(camera.position)
  state.camStartAim.copy(state.epicenter)
  state.camCaptured=true
  seedParticles(state.epicenter.x,state.epicenter.y,state.epicenter.z)
  root.visible=true
  if(typeof duck==='function')duck(.06)
  if(typeof playTake==='function')playTake('atomicCharge','cinema',.62,1.0,0)
 }

 function reset(){
  state.active=false;state.done=false;state.time=0;state.skipReady=false
  state.blastWind=0;state.destabilize=0;state.arcTimer=0;state.camCaptured=false
  state.cues.det=state.cues.col=state.cues.after=state.cues.shock=false
  state.stonePush.fill(0)
  root.visible=false
  blastLight.intensity=0
  coreMat.uniforms.uAlpha.value=0;coreInnerMat.opacity=0
  domeMat.uniforms.uAlpha.value=0;ringMatA.uniforms.uAlpha.value=0;ringMatB.uniforms.uAlpha.value=0
  dustSkirtMat.uniforms.uAlpha.value=0;stemMat.uniforms.uAlpha.value=0;capMat.uniforms.uAlpha.value=0
  condMat.uniforms.uAlpha.value=0;arcMat.opacity=0
  arcGeo.setDrawRange(0,0)
  debrisMesh.count=0;emberMesh.count=0
  if(typeof sky!=='undefined'&&sky.material?.uniforms?.atomic)sky.material.uniforms.atomic.value=0
  if(typeof post!=='undefined'&&post.setAtomic)post.setAtomic(0,0)
  if(typeof show==='function')show('finale-skip',false)
  if(typeof vesperRig!=='undefined')vesperRig.inner.visible=true
 }

 function update(dt,t,g){
  if(!state.active)return false
  const reduced=$('motion').checked,noFlash=$('flashes').checked
  const soft=$('soft').checked?.72:1
  state.time+=dt
  const e=state.time
  const cx=state.epicenter.x,cy=state.epicenter.y,cz=state.epicenter.z

  if(e>=SKIP_T&&!state.skipReady){
   state.skipReady=true
   show('finale-skip',true)
  }

  if(e>=DET_T&&!state.cues.det){
   state.cues.det=true
   playTake('atomicDetonate','cinema',.84*soft,1.0,0)
   if(!reduced){shake=max(shake,1.35)}
   post.pulse('ultimate',.5,.5,reduced||noFlash)
  }
  if(e>=.78&&!state.cues.shock){
   state.cues.shock=true
   post.pulse('shock',.5,.5,reduced)
  }
  if(e>=.92&&!state.cues.col){
   state.cues.col=true
   playTake('atomicColumn','cinema',.68*soft,1.0,0)
  }
  if(e>=3.05&&!state.cues.after){
   state.cues.after=true
   playTake('atomicAftermath','cinema',.62*soft,1.0,0)
  }

  // Stage 1: Destabilisation & inward vacuum (0.00 -> 0.52s)
  if(e<DET_T){
   const u=e/DET_T
   state.destabilize=u
   state.blastWind=-.35*u
   const jit=(.12+.48*u*u)*(reduced?.25:1)
   owl.position.set(cx+(rand()-.5)*jit*2,cy+(rand()-.5)*jit*2,cz+(rand()-.5)*jit*2)
   owl.scale.setScalar(1+.12*sin(u*PI*5)*u)
   if(VM.Basalt)VM.Basalt.emissiveIntensity=2.5+u*7.5
   if(VM.Garnet)VM.Garnet.emissiveIntensity=2.8+u*8.5
   if(VM.Ember)VM.Ember.emissiveIntensity=3.0+u*9.5
   if(VM.Vesper_SunGlow){VM.Vesper_SunGlow.emissive.set(0x78f4ff);VM.Vesper_SunGlow.emissiveIntensity=2.4+u*6.0}
   const coreR=4.2*(1-u*.72)+.55
   coreMesh.visible=coreInner.visible=true
   coreMesh.position.set(cx,cy,cz);coreMesh.scale.setScalar(coreR)
   coreMat.uniforms.uTime.value=t;coreMat.uniforms.uHeat.value=1;coreMat.uniforms.uAlpha.value=u*.85
   coreInner.position.set(cx,cy,cz);coreInner.scale.setScalar(coreR*.55);coreInnerMat.opacity=u*.75
   columnStem.visible=capGroup.visible=false
   blastRingB.position.set(cx,cy,cz);blastRingB.scale.setScalar(26*(1-u*.85))
   ringMatB.uniforms.uTime.value=t;ringMatB.uniforms.uAlpha.value=u*.92
   blastLight.position.set(cx,cy,cz);blastLight.color.set(0x7cf4ff);blastLight.intensity=24+u*85
   if(post.setAtomic)post.setAtomic(noFlash?0:u*.16,0)
   sky.material.uniforms.atomic.value=u*.22
   const nEmb=detailLevel===0?70:detailLevel===1?140:MAX_EMBERS
   for(let i=0;i<nEmb;i++){
    const k=i*3
    embPos[k]+=(cx-embPos[k])*dt*4.2;embPos[k+1]+=(cy-embPos[k+1])*dt*4.2;embPos[k+2]+=(cz-embPos[k+2])*dt*4.2
    _m.position.set(embPos[k],embPos[k+1],embPos[k+2]);_m.scale.setScalar(embSc[i]*(.8+u));_m.rotation.set(t*4+i,i,0);_m.updateMatrix()
    emberMesh.setMatrixAt(i,_m.matrix);emberMesh.setColorAt(i,_c.setRGB(embCol[k],embCol[k+1],embCol[k+2]))
   }
   emberMesh.count=nEmb;emberMesh.instanceMatrix.needsUpdate=true;if(emberMesh.instanceColor)emberMesh.instanceColor.needsUpdate=true
   debrisMesh.count=0
   return true
  }

  // Stage 2-5: Post-detonation timeline (d = 0 -> 5.03s)
  const d=e-DET_T
  const norm=limit(d/(DURATION-DET_T),0,1)
  state.destabilize=0

  if(d<.22){
   const shrink=max(.0001,1-(d/.22)**2)
   owl.scale.setScalar(shrink);owl.position.set(cx,cy,cz)
   vesperRig.inner.visible=true
  }else{
   vesperRig.inner.visible=false
  }

  // Controlled exposure flash (peaking sharply at ignition d=0.06s, cooling fast by d=0.55s so shockwave stays crisp!)
  const flashPeak=noFlash?0:Math.exp(-d*6.8)*sin(min(1,d/.065)*PI*.5)
  const aftermathGlow=Math.exp(-d*.52)
  if(post.setAtomic)post.setAtomic(flashPeak*.74,aftermathGlow*.36)
  sky.material.uniforms.atomic.value=clamp01(flashPeak*1.15+aftermathGlow*.76)

  // Dynamic lighting across Linn, ruins, fog, and sky
  blastLight.position.set(cx,cy+min(34,d*11),cz)
  blastLight.color.setHex(d<.45?0xfff0c8:d<2.1?0xff9c3e:0xff7438)
  blastLight.intensity=(flashPeak*220+aftermathGlow*105)*(noFlash?.55:1)
  key.color.setHex(0xffe5b8).lerp(_c.setHex(0xff9c48),aftermathGlow*.72)
  key.intensity=2.85+flashPeak*2.8+aftermathGlow*1.25
  rimKey.color.setHex(0x76dcff).lerp(_c.setHex(0xffc970),aftermathGlow*.65)
  rimKey.intensity=1.65+flashPeak*2.5+aftermathGlow*1.45
  scene.fog.color.setHex(0x14152e).lerp(_c.setHex(0xd67c42),aftermathGlow*.72).lerp(_c.setHex(0xdcb49a),smoothstep(.45,.95,norm))
  scene.fog.density=.0055+.0026*aftermathGlow*(1-norm*.65)

  // Linn physical blast wind reaction
  state.blastWind=smoothstep(.16,.34,d)*Math.exp(-max(0,d-.34)*.58)

  // Controlled plasma core fireball: intense at ignition (0->0.8s), cools & dissolves cleanly by d=1.55s!
  const coreAlpha=smoothstep(0.,.03,d)*smoothstep(1.55,.72,d)
  coreMesh.visible=coreAlpha>.01
  coreInner.visible=d<.95
  if(coreMesh.visible){
   const coreGrow=2.0+Math.pow(min(1,d/.65),.52)*12.5+d*2.0
   coreMesh.position.set(cx,cy+d*7.5,cz);coreMesh.scale.setScalar(coreGrow)
   coreMat.uniforms.uTime.value=t;coreMat.uniforms.uHeat.value=Math.exp(-d*1.65);coreMat.uniforms.uAlpha.value=coreAlpha
  }
  if(coreInner.visible){
   coreInner.position.set(cx,cy+d*4.8,cz);coreInner.scale.setScalar(2.0+d*9.5)
   coreInnerMat.opacity=Math.exp(-d*4.6)*(noFlash?.36:.82)
  }

  // Expanding spherical shockwave dome
  const domeProg=limit(d/1.85,0,1)
  const domeR=3.5+Math.pow(domeProg,.68)*148
  shockDome.position.set(cx,cy,cz);shockDome.scale.setScalar(domeR)
  domeMat.uniforms.uTime.value=t;domeMat.uniforms.uProg.value=domeProg
  domeMat.uniforms.uAlpha.value=smoothstep(0.,.06,domeProg)*(1-domeProg)*(1-domeProg)*.92

  // Triple equatorial blast rings + dense arena ground dust skirt
  const rA=limit(d/1.95,0,1)
  blastRingA.position.set(cx,cy,cz);blastRingA.scale.setScalar(4+Math.pow(rA,.65)*155)
  ringMatA.uniforms.uTime.value=t;ringMatA.uniforms.uAlpha.value=(1-rA)*(1-rA)*.95
  const rB=limit((d-.14)/2.1,0,1)
  blastRingB.position.set(cx,cy+2.5,cz);blastRingB.scale.setScalar(rB>0?3+Math.pow(rB,.72)*132:.001)
  ringMatB.uniforms.uTime.value=t;ringMatB.uniforms.uAlpha.value=rB>0?smoothstep(0.,.1,rB)*(1-rB)*.85:0
  const rC=limit((d-.06)/3.9,0,1)
  blastRingC.position.set(cx,max(0,cy-12),cz)
  blastRingC.scale.set(5+Math.pow(rC,.58)*54,5+Math.pow(rC,.58)*54,1.5+rC*2.8)
  dustSkirtMat.uniforms.uTime.value=t;dustSkirtMat.uniforms.uHeat.value=Math.exp(-d*.68)
  dustSkirtMat.uniforms.uAlpha.value=rC>0?smoothstep(0.,.10,rC)*smoothstep(1.,.65,rC)*.92:0

  // Dense Supernatural Mushroom Column & Multi-Lobe Rolling Cap — monumentally framed inside viewport!
  const colT=max(0,d-.14)
  const colProg=limit(colT/2.3,0,1)
  const colEase=1-Math.pow(1-colProg,2.1)
  const stemBaseY=max(-8,cy-12)
  const stemH=4+colEase*35+colT*1.8
  const stemR=2.6+colEase*3.5+colT*.24
  const colFade=smoothstep(0.,.18,colT)*smoothstep(5.05,3.25,d)
  const heatCol=Math.exp(-colT*.52)

  columnStem.visible=capGroup.visible=colFade>.01
  if(columnStem.visible){
   columnStem.position.set(cx,stemBaseY,cz)
   columnStem.scale.set(stemR,1,stemR)
   stemMat.uniforms.uTime.value=t;stemMat.uniforms.uGrow.value=stemH
   stemMat.uniforms.uHeat.value=heatCol;stemMat.uniforms.uAlpha.value=colFade
   stemMat.depthWrite=true

   const capY=stemBaseY+stemH*.95
   const capR=4.2+colEase*15.5+colT*1.2
   const capH=3.4+colEase*8.2+colT*.55
   capGroup.position.set(cx,capY,cz)
   capGroup.scale.set(capR,capH,capR)
   capGroup.rotation.y=d*.14
   capMat.uniforms.uTime.value=t;capMat.uniforms.uHeat.value=heatCol;capMat.uniforms.uAlpha.value=colFade
   capMat.depthWrite=true
  }

  // Twin Wilson Condensation Rings hugging stem neck
  const w1=limit((d-.42)/2.6,0,1),w2=limit((d-.85)/2.8,0,1)
  condense1.position.set(cx,stemBaseY+stemH*.48,cz)
  condense1.scale.setScalar(w1>0?stemR*2.0+w1*22:.001)
  condense2.position.set(cx,stemBaseY+stemH*.74,cz)
  condense2.scale.setScalar(w2>0?stemR*2.4+w2*28:.001)
  condMat.uniforms.uTime.value=t
  condMat.uniforms.uAlpha.value=max(w1>0?smoothstep(0.,.14,w1)*(1-w1):0,w2>0?smoothstep(0.,.14,w2)*(1-w2):0)*.82

  // Crackling Supernatural Lightning Arcs
  const arcAlpha=smoothstep(.04,.16,d)*smoothstep(3.6,1.4,d)
  arcMat.opacity=arcAlpha*.95
  arcMat.color.setHex(d<1.4?0x9ef4ff:0xffc268).multiplyScalar(2.2)
  if(arcAlpha>.02){
   state.arcTimer-=dt
   if(state.arcTimer<=0){
    state.arcTimer=1/18
    const capRNow=4.2+colEase*15.5
    rebuildArcs(cx,stemBaseY+stemH*.12,cz,stemH*.95,capRNow,detailLevel===0?60:detailLevel===1?110:ARC_MAX)
   }
  }else arcGeo.setDrawRange(0,0)

  // Floating ruins physical shockwave recoil
  if(typeof stones!=='undefined'&&typeof ruins!=='undefined'){
   for(let i=0;i<stones.length&&i<32;i++){
    const o=ruins[i],m=stones[i]
    if(!m||!m.visible)continue
    const dx=o.x-cx,dz=o.z-cz,dist=Math.hypot(dx,dz)||1
    const hitWave=smoothstep(dist/85-.1,dist/85+.25,d)
    const push=hitWave*min(12,240/max(16,dist))*Math.exp(-max(0,d-dist/85)*.28)
    state.stonePush[i]=push
    m.position.x+=dx/dist*push;m.position.z+=dz/dist*push;m.position.y+=push*.35
    m.rotation.x+=push*.08;m.rotation.z+=push*.06
   }
  }

  // Update 160 Fractured Jagged Obsidian Shards (adaptive count)
  const nDeb=detailLevel===0?48:detailLevel===1?96:MAX_DEBRIS
  const debFade=smoothstep(5.0,3.8,d)
  for(let i=0;i<nDeb;i++){
   const k=i*3
   debVel[k]*=1-dt*.32;debVel[k+1]-=14.5*dt;debVel[k+2]*=1-dt*.32
   debPos[k]+=debVel[k]*dt;debPos[k+1]+=debVel[k+1]*dt;debPos[k+2]+=debVel[k+2]*dt
   const rot=debRot[i*4+3]*d
   _m.position.set(debPos[k],debPos[k+1],debPos[k+2])
   _m.rotation.set(debRot[i*4]+rot,debRot[i*4+1]+rot*.7,debRot[i*4+2])
   _m.scale.set(debSc[k]*debFade,debSc[k+1]*debFade,debSc[k+2]*debFade);_m.updateMatrix()
   debrisMesh.setMatrixAt(i,_m.matrix)
  }
  debrisMesh.count=debFade>.01?nDeb:0
  debrisMesh.instanceMatrix.needsUpdate=true

  // Update 240 Swirling Embers & Updraft Ash Flakes (adaptive count)
  const nEmb=detailLevel===0?70:detailLevel===1?140:MAX_EMBERS
  const embFade=smoothstep(5.05,3.5,d)
  for(let i=0;i<nEmb;i++){
   const k=i*3
   const dx=embPos[k]-cx,dz=embPos[k+2]-cz,rad=Math.hypot(dx,dz)+1e-3
   const swirlF=d<1.8?12:5
   embVel[k]+=(-dz/rad*swirlF-dx*.12)*dt
   embVel[k+2]+=(dx/rad*swirlF-dz*.12)*dt
   embVel[k+1]+=(d<2.4?12:-4.5)*dt
   embVel[k]*=1-dt*.45;embVel[k+1]*=1-dt*.35;embVel[k+2]*=1-dt*.45
   embPos[k]+=embVel[k]*dt;embPos[k+1]+=embVel[k+1]*dt;embPos[k+2]+=embVel[k+2]*dt
   _m.position.set(embPos[k],embPos[k+1],embPos[k+2])
   _m.rotation.set(t*5+i,t*3+i,0)
   _m.scale.setScalar(embSc[i]*(.65+.55*heatCol)*embFade)
   _m.updateMatrix()
   emberMesh.setMatrixAt(i,_m.matrix)
   emberMesh.setColorAt(i,_c.setRGB(embCol[k],embCol[k+1],embCol[k+2]))
  }
  emberMesh.count=embFade>.01?nEmb:0
  emberMesh.instanceMatrix.needsUpdate=true
  if(emberMesh.instanceColor)emberMesh.instanceColor.needsUpdate=true

  if(e>=DURATION){state.done=true}
  return true
 }

 // Cinematic Wide Camera Choreography framing Linn foreground silhouette + ENTIRE towering mushroom column!
 const _camTgt=V(),_aimTgt=V()
 function updateCamera(g,dt,reduced){
  if(!state.active)return false
  const e=state.time,d=max(0,e-DET_T)
  const cx=state.epicenter.x,cy=state.epicenter.y,cz=state.epicenter.z
  const dirX=sin(state.heading),dirZ=cos(state.heading)
  const rightX=dirZ,rightZ=-dirX
  const dist=max(26,Math.hypot(state.linnAnchor.x-cx,state.linnAnchor.z-cz))
  // Shockwave pushes Linn dramatically backward while camera rides closer behind her shoulder!
  // Keeps Linn crisp heroic foreground silhouette lower-left while entire towering mushroom cloud fills sky ahead.
  const recoilPush=smoothstep(.16,1.95,d)*26.0
  const lx=cx+dirX*(dist+recoilPush),ly=max(5,state.linnAnchor.y+smoothstep(.2,1.6,d)*2.2),lz=cz+dirZ*(dist+recoilPush)
  hero.position.set(lx,ly,lz)
  hero.rotation.set(-.14*state.blastWind,state.heading,0,'YXZ')

  const pull=smoothstep(.10,2.4,e)
  const back=7.6+pull*5.8
  const side=2.6+pull*2.8
  const camY=ly+1.4+pull*1.5
  _camTgt.set(lx+dirX*back+rightX*side,max(3.5,camY),lz+dirZ*back+rightZ*side)
  const aimRise=smoothstep(.28,2.5,d)*18.0
  _aimTgt.set(cx,cy+aimRise,cz)

  const k=1-Math.exp(-dt*(e<.6?6.5:3.8))
  camera.position.lerp(_camTgt,k)
  state.camStartAim.lerp(_aimTgt,k)
  camera.lookAt(state.camStartAim)

  const tgtFov=58+(reduced?0:smoothstep(.35,2.4,d)*10)
  if(abs(camera.fov-tgtFov)>.02){camera.fov+=((tgtFov-camera.fov)*min(1,dt*5));camera.updateProjectionMatrix()}

  if(!reduced){
   const sk=shake*shake*Number($('shakeRange').value)*.01
   camera.rotateZ(sin(clock*38)*sk*.028)
   camera.rotateX(cos(clock*31)*sk*.024)
  }
  return true
 }

 function clamp01(v){return v<0?0:v>1?1:v}
 function smoothstep(a,b,x){const t=clamp01((x-a)/(b-a));return t*t*(3-2*t)}

 function warmUp(){
  root.visible=true;coreMesh.visible=coreInner.visible=columnStem.visible=capGroup.visible=true
  coreMesh.position.set(0,8,-12);coreMesh.scale.setScalar(2)
  coreInner.position.set(0,8,-12);coreInner.scale.setScalar(1)
  shockDome.position.set(0,8,-12);shockDome.scale.setScalar(3)
  blastRingA.position.set(0,8,-12);blastRingA.scale.setScalar(3)
  blastRingB.position.set(0,8,-12);blastRingB.scale.setScalar(3)
  blastRingC.position.set(0,6,-12);blastRingC.scale.setScalar(3)
  columnStem.position.set(0,4,-12);columnStem.scale.set(2,1,2)
  capGroup.position.set(0,12,-12);capGroup.scale.setScalar(3)
  condense1.position.set(0,9,-12);condense1.scale.setScalar(3)
  condense2.position.set(0,11,-12);condense2.scale.setScalar(3)
  stemMat.uniforms.uGrow.value=8
  for(const m of [coreMat,domeMat,ringMatA,ringMatB,dustSkirtMat,stemMat,capMat,condMat])m.uniforms.uAlpha.value=.05
  coreInnerMat.opacity=.05;arcMat.opacity=.05
  rebuildArcs(0,6,-12,8,4,30)
  _m.position.set(0,8,-12);_m.scale.setScalar(.5);_m.updateMatrix()
  debrisMesh.setMatrixAt(0,_m.matrix);debrisMesh.instanceMatrix.needsUpdate=true;debrisMesh.count=1
  emberMesh.setMatrixAt(0,_m.matrix);emberMesh.setColorAt(0,_c.setHex(0xffd478))
  emberMesh.instanceMatrix.needsUpdate=true;if(emberMesh.instanceColor)emberMesh.instanceColor.needsUpdate=true;emberMesh.count=1
 }

 return {
  root,blastLight,state,DURATION,DET_T,SKIP_T,
  trigger,reset,update,updateCamera,warmUp,
  isActive:()=>state.active,
  isDone:()=>state.done,
  canSkip:()=>state.active&&state.skipReady,
  getWind:()=>state.blastWind,
  snapshot:()=>({active:state.active,done:state.done,time:+state.time.toFixed(3),skipReady:state.skipReady,blastWind:+state.blastWind.toFixed(3),debris:debrisMesh.count,embers:emberMesh.count,light:+blastLight.intensity.toFixed(1)})
 }
})()

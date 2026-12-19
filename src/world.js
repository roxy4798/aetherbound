// The Meridian Sanctum — Aureate Dawn, Tempest Meridian, Total Eclipse & Celestial Skybox.
scene.fog=new T.FogExp2(0xebc6a8,.0068)
const hemi=put(scene,new T.HemisphereLight(0xd9ecff,0x6e4e58,1.15))
const key=put(scene,new T.DirectionalLight(0xffe5b8,2.85),-34,44,20)
key.castShadow=true
Object.assign(key.shadow.camera,{left:-42,right:42,bottom:-42,top:42,near:2,far:130})
key.shadow.mapSize.set(2048,2048);key.shadow.normalBias=.04;key.shadow.bias=-.00028
const rimKey=put(scene,new T.DirectionalLight(0x70d8ff,1.65),18,14,-28)

const sky=mesh(scene,new T.SphereGeometry(420,48,30),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,fog:false,toneMapped:false,
 uniforms:{umbra:{value:new T.Vector3(0,.30,-1)},eclipse:{value:0},ascend:{value:0},demonUlt:{value:0},atomic:{value:0},clock:{value:0}},
 vertexShader:'varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 dir;uniform float clock,eclipse,ascend,demonUlt,atomic;uniform vec3 umbra;
 float hash(vec2 p){vec3 a=fract(p.xyx*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
 float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
 float fb(vec2 p){float a=.52,n=0.;for(int i=0;i<6;i++){n+=a*noise(p);p=mat2(1.68,.95,-.95,1.68)*p+1.7;a*=.5;}return n;}
 void main(){
  vec3 d=normalize(dir);float h=clamp(d.y,-.25,1.);
  // Phase I: Aureate Dawn — warm apricot horizon into serene sapphire zenith
  vec3 dawnCol=mix(vec3(1.12,.68,.42),vec3(.12,.38,.68),smoothstep(-.05,.24,h));
  dawnCol=mix(dawnCol,vec3(.025,.085,.28),smoothstep(.22,.82,h));
  vec3 sunDir=normalize(vec3(-.52,.38,-1.));
  float sd=length(d-sunDir);
  dawnCol+=vec3(1.35,.82,.42)*(.062/max(.032,sd)+1.55*(1.-smoothstep(.058,.064,sd)));
  vec2 uv=d.xz*2.1/(abs(d.y)+.11)+vec2(clock*.012,clock*.004);
  float n1=fb(uv),n2=fb(uv*2.2+n1*.6-clock*.01);
  float cMask=smoothstep(.42,.66,n1*.7+n2*.35)*(1.-smoothstep(.52,.92,h));
  vec3 cLit=mix(vec3(.42,.46,.62),vec3(1.28,1.02,.80),smoothstep(.44,.76,n1+max(0.,dot(d,sunDir))*.22));
  dawnCol=mix(dawnCol,cLit,cMask*.72);

  // Phase II: Tempest Meridian — dramatic storm-indigo & backlit silver-teal cumulus
  float stormMix=smoothstep(0.,1.,eclipse);
  vec3 stormCol=mix(vec3(.24,.46,.58),vec3(.035,.12,.26),smoothstep(-.08,.36,h));
  stormCol=mix(stormCol,vec3(.012,.038,.12),smoothstep(.34,.85,h));
  vec3 scLit=mix(vec3(.08,.18,.30),vec3(.54,.78,.90),smoothstep(.42,.78,n1*.65+n2*.4));
  stormCol=mix(stormCol,scLit,cMask*.75);
  stormCol+=vec3(.95,.62,.32)*(.035/max(.05,sd));
  vec3 col=mix(dawnCol,stormCol,stormMix*.86);

  // Phase III: Total Eclipse — deep obsidian-indigo cosmos + blazing molten-gold solar corona (no garish pink!)
  float nightMix=smoothstep(1.,2.,eclipse);
  vec3 nightCol=mix(vec3(.08,.07,.16),vec3(.010,.014,.045),smoothstep(-.10,.32,h));
  nightCol=mix(nightCol,vec3(.004,.005,.018),smoothstep(.30,.85,h));
  nightCol+=vec3(.09,.12,.26)*smoothstep(.42,.80,n1)*.52;
  vec2 stUV=vec2(atan(d.z,d.x),asin(clamp(d.y,-1.,1.)))*280.;
  float star=pow(hash(floor(stUV)),46.)*(1.-smoothstep(.04,.25,length(fract(stUV)-.5)));
  nightCol+=vec3(.78,.88,1.25)*star*1.4;
  float rad=distance(d,normalize(umbra));
  float limb=abs(rad-.158);
  float coronaRay=fb(d.xy*18.+vec2(clock*.06,-clock*.04));
  nightCol+=vec3(1.65,.68,.18)*(.016/(limb+.0055)+exp(-limb*15.)*(.82+coronaRay*1.15));
  nightCol+=vec3(1.9,1.35,.65)*exp(-limb*55.)*1.2;
  nightCol=mix(vec3(.006,.005,.016),nightCol,smoothstep(.150,.159,rad));
  col=mix(col,nightCol,nightMix);

  // Divine Ascension (SERAPHIM SOVEREIGN): Deep Celestial Starfall Eclipse Domain!
  // Plunges bright sky into rich royal midnight-sapphire cosmos with golden constellation aurora so Evolution & Solar Judgement POP!
  if(ascend>0.001){
   float aM=clamp(ascend,0.,1.);
   vec3 sovSky=mix(vec3(.042,.068,.18),vec3(.006,.014,.065),smoothstep(-.06,.40,h));
   sovSky=mix(sovSky,vec3(.002,.005,.028),smoothstep(.38,.90,h));
   float rayAng=atan(d.x,-d.z);
   float aurora=fb(vec2(rayAng*4.8+clock*.10,h*3.4-clock*.06));
   float shafts=pow(max(0.,sin(rayAng*14.+aurora*4.5)*.5+.5),3.2)*smoothstep(-.04,.55,h);
   vec2 stUV2=vec2(atan(d.z,d.x),asin(clamp(d.y,-1.,1.)))*240.;
   float st2=pow(hash(floor(stUV2)),40.)*(1.-smoothstep(.04,.26,length(fract(stUV2)-.5)));
   sovSky+=vec3(.75,.90,1.45)*st2*1.45;
   sovSky+=vec3(1.55,.88,.22)*shafts*.42+vec3(.12,.58,1.35)*exp(-abs(h-.34)*5.4)*(.42+.58*aurora)*.55;
   sovSky+=vec3(1.38,.68,.18)*exp(-abs(h-.04)*7.5)*.38;
   col=mix(col,sovSky,aM*.95);
  }
  // Vesper Abyssal Archfiend & Ultimate Cataclysm: Volcanic Blood-Obsidian Eclipse Domain!
  if(demonUlt>0.001){
   float dM=clamp(demonUlt,0.,1.);
   vec3 abSky=mix(vec3(.24,.032,.025),vec3(.024,.006,.038),smoothstep(-.05,.38,h));
   abSky=mix(abSky,vec3(.006,.002,.014),smoothstep(.36,.88,h));
   float riftN=fb(vec2(atan(d.x,-d.z)*5.2-clock*.14,h*4.0+clock*.08));
   abSky+=vec3(1.65,.22,.04)*pow(smoothstep(.46,.86,riftN),2.0)*exp(-abs(h-.14)*3.6)*.65;
   abSky+=vec3(.55,.06,1.15)*smoothstep(.52,.88,riftN)*smoothstep(.15,.72,h)*.32;
   col=mix(col,abSky,dM*.88);
  }
  // Atomic Finale: searing molten-gold horizon shock + celestial zenith flash (capped below whitewash)
  if(atomic>0.001){
   float horiz=exp(-abs(h-.08)*3.8);
   float upper=smoothstep(-.05,.72,h);
   col=mix(col,col*.55+vec3(1.45,.72,.26)*horiz+vec3(.32,.62,1.05)*upper*.55,clamp(atomic*.78,0.,.82));
   col+=vec3(1.25,.88,.48)*horiz*atomic*.52;
  }
  gl_FragColor=vec4(col,1.);
 }`
}))
sky.castShadow=sky.receiveShadow=false

const outer=group(scene),temple=group(scene),floor=group(scene)
const slate=0x263750,alabaster=0xdcd4c6,brass=0xc8964e,obsidian=0x162238

// Veined obsidian-alabaster celestial court floor
const courtMat=new T.MeshStandardMaterial({
 color:0x32465e,map:carvedStone.map,normalMap:carvedStone.normalMap,
 roughnessMap:carvedStone.roughnessMap,aoMap:carvedStone.aoMap,
 roughness:.58,metalness:.14,envMap:probe,envMapIntensity:.75
})
courtMat.map.repeat.set(6,6);courtMat.normalMap.repeat.set(6,6)

function disc(p,r,y,c,h,n=72){return mesh(p,new T.CylinderGeometry(r,r,h,n),c,0,y-h/2,0)}
disc(floor,33,0,obsidian,1.6)
disc(floor,31.4,.04,alabaster,.18)
const marble=disc(scene,30.2,.08,courtMat,.12)
function inlay(r,t,c){ring(floor,c,r,t,0,.15,0).rotation.x=PI/2}
for(const r of [7.5,18.4,29.8,31.2])inlay(r,.062,gold)
for(let i=0;i<36;i++){
 const a=group(floor);a.rotation.y=i*tau/36
 line(a,slate,.032,[0,.145,7.5],[0,.145,18.4],[0,.145,29.8])
 if(i%3===0)line(a,brass,.058,[-1.1,.152,25.2],[0,.152,19.4],[1.1,.152,25.2])
}
bake(floor)

// Volumetric additive Fresnel-faded Sunbeam God-Rays
const godRayMat=new T.ShaderMaterial({
 transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,toneMapped:false,
 uniforms:{uColor:{value:new T.Color(0xffdfa8)},uAlpha:{value:.14},uTime:{value:0}},
 vertexShader:`varying vec2 vUv;varying vec3 vN,vV;
 void main(){vUv=uv;vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}`,
 fragmentShader:`varying vec2 vUv;varying vec3 vN,vV;uniform vec3 uColor;uniform float uAlpha,uTime;
 void main(){
  float edge=pow(abs(dot(normalize(vN),normalize(vV))),1.8);
  float vert=smoothstep(0.,.22,vUv.y)*smoothstep(1.,.12,vUv.y);
  float shimmer=.82+.18*sin(vUv.x*18.+uTime*.65);
  gl_FragColor=vec4(uColor,edge*vert*shimmer*uAlpha);
 }`
})
const godRays=group(scene)
for(let i=0;i<7;i++){
 const r=new T.Mesh(new T.CylinderGeometry(2.4+i*.5,9.5+i*1.2,92,16,1,true),godRayMat)
 r.position.set(-28+i*11,26,-38+sin(i*1.9)*26)
 r.rotation.set(.14,0,-.42+.04*sin(i))
 godRays.add(r)
}

// Graceful Sanctuary Blossom & Cypress Trees (smooth soft canopy clusters, no jagged dodecahedrons!)
const canopyMatA=new T.MeshStandardMaterial({color:0xf29f54,roughness:.76,metalness:0,envMap:probe,envMapIntensity:.35})
const canopyMatB=new T.MeshStandardMaterial({color:0xd85c4a,roughness:.78,metalness:0,envMap:probe,envMapIntensity:.3})
const canopyMatC=new T.MeshStandardMaterial({color:0xffd48f,roughness:.72,metalness:0,envMap:probe,envMapIntensity:.4})
const barkMat=new T.MeshStandardMaterial({color:0x362432,roughness:.88,metalness:.02})

function tree(p,x,y,z,s){
 const g=group(p,x,y,z);g.scale.setScalar(s)
 // Windswept gnarled trunk & boughs
 line(g,barkMat,.26,[0,0,0],[.22,1.1,.14],[-.14,2.4,-.16],[.18,3.6,.10])
 const boughs=[[0,3.1,0,1.45],[1.35,3.5,.75,1.12],[-1.25,3.3,.85,1.08],[.7,3.85,-1.15,1.02],[-1.1,3.55,-.95,.95]]
 for(let j=0;j<boughs.length;j++){
  const [bx,by,bz,sc]=boughs[j]
  if(j>0)line(g,barkMat,.09,[0,2.2,0],[bx*.52,by-.42,bz*.52],[bx,by,bz])
  const matPick=[canopyMatA,canopyMatB,canopyMatC][j%3]
  // Layered sculpted windswept blossom-pine tiers (faceted organic silhouettes, never mushroom spheres!)
  for(let k=0;k<3;k++){
   const ang=j*1.7+k*2.1
   const tier=mesh(g,new T.IcosahedronGeometry((.78-.16*k)*sc,1),k===2?canopyMatC:matPick,bx+cos(ang)*.34*sc,by+.16+.24*k*sc,bz+sin(ang)*.34*sc)
   tier.scale.set(1.48,.42+.06*k,1.18)
   tier.rotation.set(.08*sin(ang),ang,.10*cos(ang))
  }
 }
}

// Sculpted Celestial Meridian Obelisk / Ruined Shrine Pillar (replaces V5 repetitive pagoda cones!)
function spire(p,x,y,z,s){
 const g=group(p,x,y,z);g.scale.setScalar(s)
 // Stepped alabaster plinth & fluted twin obelisk columns
 loft(g,obsidian,[[0,2.7],[1.1,2.2],[2.1,1.65],[2.4,0]],8)
 loft(g,alabaster,[[1.8,1.72],[2.2,1.88],[2.6,1.58],[11.5,1.02],[12.8,1.24],[13.6,0]],12,.05)
 for(const h of [3.2,7.4,11.6]){
  const w=h<5?1.58:h<9?1.32:1.12
  loft(g,brass,[[h-.18,w],[h,w+.16],[h+.16,w]],12)
 }
 // Floating celestial astrolabe ring & crystal finial
 ring(g,gold,1.75,.075,0,14.8,0).rotation.y=rand()*PI
 plume(g,ice,0,13.6,0,2.8,.28,0)
}

const falls=[]
const foam=texture((ctx,n)=>{
 ctx.fillStyle='#5ec4db';ctx.fillRect(0,0,n,n)
 for(let i=0;i<220;i++){
  ctx.fillStyle=i%2?'#ffffff66':'#148cc44a'
  const x=(i*37)%n,y=(i*i*73)%n
  for(const start of [y,y-n])ctx.fillRect(x,start,1+i%4,14+i%58)
 }
})
foam.wrapT=T.RepeatWrapping;foam.repeat.y=4;foam.colorSpace=T.SRGBColorSpace

// Far sculpted Blender sky-monolith sanctuaries (varied heights, ruined Gothic towers & viaduct arches, waterfalls)
const _mObj=new T.Object3D(),outerPillars=[],outerArches=[],outerMonoliths=[]
for(let i=0;i<34;i++){
 const a=i*2.39996,d=112+rand()*98,s=.85+rand()*1.45,h=rand()*34-12
 const px=sin(a)*d,pz=cos(a)*d
 _mObj.position.set(px,h-2,pz);_mObj.rotation.set(.03*sin(i),a+rand()*.9,.03*cos(i));_mObj.scale.set(s*(.9+rand()*.3),s*(.85+rand()*.45),s*(.9+rand()*.3));_mObj.updateMatrix()
 outerPillars.push(_mObj.matrix.clone())
 if(i%3===1){
  _mObj.position.set(px+cos(a)*8*s,h+2,pz-sin(a)*8*s);_mObj.rotation.set(0,a+PI*.5,0);_mObj.scale.setScalar(s*.72);_mObj.updateMatrix()
  outerArches.push(_mObj.matrix.clone())
 }
 if(i%4===2){
  _mObj.position.set(px-cos(a)*7*s,h+10+rand()*8,pz+sin(a)*7*s);_mObj.rotation.set(.12*sin(i),a,.1*cos(i));_mObj.scale.setScalar(1.4+rand()*1.2);_mObj.updateMatrix()
  outerMonoliths.push(_mObj.matrix.clone())
 }
 if(i%3===0){
  const m=mesh(scene,new T.PlaneGeometry(3.4,56),new T.MeshBasicMaterial({map:foam,transparent:true,opacity:.62,side:T.DoubleSide}),px-sin(a)*4.2*s,h-26,pz-cos(a)*4.2*s)
  m.rotation.y=a+PI;falls.push(m)
 }
}
instanceGlbProp(outer,GLB.sanctum,'Sanctum_Pillar',outerPillars,false)
instanceGlbProp(outer,GLB.sanctum,'Sanctum_Arch',outerArches,false)
instanceGlbProp(outer,GLB.sanctum,'Sanctum_Monolith',outerMonoliths,false)

// Midground Sanctuary Terraces (Blender carved Gothic towers + blossom trees)
const templePillars=[]
for(let i=0;i<10;i++){
 const a=(i+.5)*tau/10,px=sin(a)*46,pz=cos(a)*46,py=-1.5+sin(i*2.1)*3.2
 const s=.88+rand()*.42
 _mObj.position.set(px,py-3.2,pz);_mObj.rotation.set(0,a+PI,0);_mObj.scale.set(s*1.25,s*.95,s*1.25);_mObj.updateMatrix()
 templePillars.push(_mObj.matrix.clone())
 const g=group(temple);g.rotation.y=a
 tree(g,0,py+2.4,44.2,1.25+rand()*.55)
}
bake(temple)
instanceGlbProp(temple,GLB.sanctum,'Sanctum_Pillar',templePillars,false)

// Soft perimeter meadow grass around the court (420 rich curved blades — 3.2x faster cold boot!)
const grass=group(scene)
for(let i=0;i<420;i++){
 const a=rand()*tau,r=29.5+rand()*2.4,h=.32+rand()*.76
 surface(grass,[0x164f5e,0x237e7a,0xd89348,0xf2c97d][i%4],1,1,(u,v)=>[r*sin(a)+.34*(u-.5)*(1-v)+v*.26,v*h,r*cos(a)+.18*v])
}
bake(grass)
const breeze={value:0}
for(const m of grass.children){
 m.castShadow=false;m.material=m.material.clone()
 m.material.onBeforeCompile=shader=>{
  shader.uniforms.breeze=breeze
  shader.vertexShader='uniform float breeze;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n transformed.x+=position.y*.38*sin(breeze+position.z*1.3+position.x*.61);')
 }
}

// Floating golden sanctuary motes
const petals=new T.BufferGeometry(),drift=new Float32Array(1200)
for(let i=0;i<1200;i++)drift[i]=(rand()-.5)*86
petals.setAttribute('position',new T.BufferAttribute(drift,3))
const dust=put(scene,new T.Points(petals,new T.PointsMaterial({color:0xffe49e,size:.12,transparent:true,opacity:.85,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false})))

function weather(t){
 sky.position.copy(camera.position);sky.material.uniforms.clock.value=t
 godRayMat.uniforms.uTime.value=t
 breeze.value=t*2.8;foam.offset.y=t*.58;grass.scale.y=.92+.1*sin(t*2.6)
 dust.rotation.y=t*.04;dust.position.y=3*sin(t*.48)
 falls.forEach((m,i)=>m.scale.x=1+.1*sin(i+t*2.8))
}

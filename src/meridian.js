// Sanctuary aqueduct causeway, waterfalls with mist plumes, horizon boundary & impact rosettes.
const causeway=group(scene),cascades=[],roost=group(scene)
const aquamarine=0x166d7e,basalt=0x21324d,limestone=0xe2d3bd

function parapet(p,x,y,z,r){
 const o=group(p,x,y,z);o.scale.setScalar(r)
 loft(o,basalt,[[-36,.24],[-20,1.5],[-8,2.8],[-4,2.4],[-2,3.7],[0,4.15],[.14,0]],9,.08)
 disc(o,4.05,.22,limestone,.28,10)
 for(const h of [-9,-4,-1]){
  const w=h<-2?2.88:4.14
  loft(o,h===-4?limestone:brass,[[h-.38,w],[h,w+.15],[h+.16,w]],9)
 }
 for(let i=0;i<6;i++){
  const r2=group(o);r2.rotation.y=i*PI/3
  plume(r2,aquamarine,0,-.8,3.95,8.5,.68,PI,-1.45)
  plume(r2,gold,0,-.9,4.15,6.5,.12,PI,-.95)
 }
}

const ribbonsWater=new T.ShaderMaterial({
 uniforms:{time:{value:0}},transparent:true,side:T.DoubleSide,depthWrite:false,
 vertexShader:'varying vec2 flow;void main(){flow=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec2 flow;uniform float time;
 void main(){
  float x=flow.x+.008*sin(34.*flow.y+time*3.2);
  float y=flow.y+time*.42;
  float a=sin(48.*x+4.*sin(9.*y))+sin(116.*x+6.*y)+sin(290.*x+sin(28.*y+24.*x)*1.3);
  float f=smoothstep(0.,.24,flow.y)*smoothstep(1.,.86,flow.y)*smoothstep(0.,.14,min(x,1.-x));
  vec3 col=mix(vec3(.24,.78,.92),vec3(.96,1.,.98),.52+.18*a);
  gl_FragColor=vec4(col,(.56+.12*a)*f);
 }`
})

for(let i=0;i<20;i++){
 const g=group(causeway);g.rotation.y=i*tau/20
 const h=10+4*sin(i*PI/3),a=group(g,0,h,80)
 if(i%4===2)continue
 parapet(a,0,0,0,1.22)
 if(i%3===1){
  const w=mesh(a,new T.PlaneGeometry(6.4,54),ribbonsWater,0,-27,-5.0)
  scene.attach(w);cascades.push(w)
 }
 if(i%4===1){
  for(const s of [-1,1]){
   const chain=group(a,s*3.1,0,-2)
   line(chain,gold,.11,[0,0,0],[s*.64,-4,0],[s*1.32,-11,-.4])
   plume(chain,ice,s*1.32,-10.8,-.4,3.8,.52,PI)
  }
  continue
 }
 const dh=4*sin((i+1)*PI/3)-4*sin(i*PI/3)
 for(const z of [-2,2]){
  const pts=[[0,-8,z],[4,-4+dh*.15,z-.4],[10,-1.1+dh*.5,z-1],[17,-3+.8*dh,z-1.9],[24,-8+dh,z-2.9]]
  line(a,basalt,.78,...pts)
  line(a,gold,.12,...pts.map(([x,y,v])=>[x,y-.75,v]))
  line(a,limestone,.36,[0,0,z],[11,.5*dh,z-1.1],[24,dh,z-2.9])
  line(a,brass,.14,[0,1.5,z],[11,1.5+.5*dh,z-1.1],[24,1.55+dh,z-2.9])
 }
 surface(a,basalt,1,12,(u,v)=>[v*24,.04+dh*v,u*4-2-v*2.9])
 if(i%4===0)spire(a,0,.2,0,1.52)
}
bake(causeway);causeway.children.forEach(m=>m.castShadow=false)
for(const m of falls)m.material=ribbonsWater

const bluff=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),mat(0x223654),120)
scene.add(bluff)
const model=new T.Object3D()
for(let i=0;i<10;i++){
 const a=i*tau/10+.14,r=41+15*sin(4.1*i),x=r*sin(a),z=r*cos(a)
 const p=group(roost,x,-7-3*sin(i),z);p.rotation.y=a
 parapet(p,0,0,0,1.38)
 for(let j=0;j<12;j++){
  model.position.set(x+sin(j*2.4)*5,-15-rand()*9,z+cos(j*2.4)*5)
  model.rotation.set(.17*sin(i),j,.31*cos(j));model.scale.set(1+rand()*2,3+rand()*6,1+rand())
  model.updateMatrix();bluff.setMatrixAt(i*12+j,model.matrix)
 }
 ring(p,gold,3.3,.1,0,1.1,0).rotation.x=PI/2
}
bake(roost);roost.children.forEach(m=>m.castShadow=false)

const horizon=group(scene)
for(let j=0;j<48;j++){
 const a=group(horizon);a.rotation.y=j*PI/24
 for(let k=0;k<3;k++)plume(a,k===1?sun:gold,0,k*1.5,70,1.65,.18,0,.31)
}
bake(horizon)

// Legacy 2D flat yellow rosette burst rings removed — all impacts use 3D volumetric nuclear/vfx shaders!
const bursts=[]
function detonate(){}
function atmosphere(g,t,dt){
 ribbonsWater.uniforms.time.value=t
 horizon.visible=g.wall;horizon.position.y=g.y-1
 horizon.scale.set(g.phase?1:36/70,1,g.phase?1:36/70)
 vapor.opacity=.68-.18*g.phase
 vapor.color.set([0xfff1e2,0x82c6e2,0x343054][g.phase])
 if(g.ascension>0||g.beamTime>0)vapor.color.lerp(_ascFogCol.setHex(0x0c1434),.90)
 else if(g.channel>0||g.danger?.kind==='apocalypse'||g.danger?.kind==='gravity')vapor.color.lerp(_ascFogCol.setHex(0x240b18),.84)
}

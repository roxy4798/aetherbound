// Cloud sea, grand broken celestial cloister arches, and compass court floor inlays.
const banks=group(scene),garden=group(scene),arcades=group(scene)
const cumulus=texture((ctx,n)=>{
 for(let i=0;i<300;i++){
  const x=rand()*.78+.11,y=.64-.24*sin(x*PI)+rand()*.28
  const r=n*(.042+rand()*.082)
  const grad=ctx.createRadialGradient(x*n,y*n,0,x*n,y*n,r)
  const color=y<.54?'255,244,218':y<.66?'246,210,188':'145,156,198'
  for(const [at,a] of [[0,.86],[.55,.68],[.88,.18],[1,0]])grad.addColorStop(at,'rgba('+color+','+a+')')
  ctx.fillStyle=grad;ctx.fillRect(x*n-r,y*n-r,r*2,r*2)
 }
},512)
cumulus.colorSpace=T.SRGBColorSpace
const vapor=new T.SpriteMaterial({map:cumulus,transparent:true,depthWrite:false,opacity:.72})
for(let i=0;i<50;i++){
 const a=i*2.4,r=52+rand()*74,w=38+rand()*52
 const bank=put(banks,new T.Sprite(vapor),sin(a)*r,-11+rand()*12,cos(a)*r)
 bank.scale.set(w,w*.46,1)
}

// Grand sculpted Blender Gothic-celestial cloister arches ringing the Meridian Court
const arcadeMats=[]
for(let i=0;i<10;i++){
 if(i===2||i===7)continue
 const a=i*tau/10,px=sin(a)*54,pz=cos(a)*54,sc=1.12+.22*cos(i*1.7)
 _mObj.position.set(px,-1.5+sin(i*1.4)*1.8,pz);_mObj.rotation.set(0,a,0);_mObj.scale.set(sc,sc*1.08,sc);_mObj.updateMatrix()
 arcadeMats.push(_mObj.matrix.clone())
}
instanceGlbProp(arcades,GLB.sanctum,'Sanctum_Arch',arcadeMats,false)

// Perimeter sanctuary blossoms
for(let i=0;i<110;i++){
 const a=i*2.4,r=29.5+rand()*2.1
 const plant=group(garden,r*cos(a),.1,r*sin(a)),size=.45+rand()*.75
 plant.scale.setScalar(size)
 for(let j=0;j<5;j++){
  const leaf=group(plant);leaf.rotation.y=j*1.256
  plume(leaf,j%2?0x1b615d:0x3e8878,0,0,0,.88,.21,-1.18,.12)
  plume(leaf,i%2?0xf2796a:cream,0,.36,0,.48,.13,-.76,.1)
 }
 plume(plant,sun,0,.46,0,.44,.11,0)
}
bake(garden);garden.children.forEach(m=>m.castShadow=false)

const compassRose=group(scene)
for(let i=0;i<24;i++){
 const g=group(compassRose,0,.155,0);g.rotation.y=i*tau/24
 line(g,brass,.046,[-1.5,0,14],[0,0,17.8],[1.5,0,14],[0,0,8.2],[-1.5,0,14])
 line(g,alabaster,.065,[0,0,9.6],[.72,0,14],[0,0,16.4],[-.72,0,14],[0,0,9.6])
}
bake(compassRose)

function valley(t){
 banks.rotation.y=t*.0028
 garden.scale.y=1+.04*sin(t*2.2)
}

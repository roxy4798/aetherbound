// Preserve Blender's carved cross-sections, groove UVs and closed backs when packing.
const fs=require('fs')
module.exports=function packCarvings(){
 const bank=JSON.parse(fs.readFileSync('art/flight_carvings.json','utf8'))
 for(const name of ['Aureole','Spire','Talon','Fault','Petal']){
  const {p,uv,i}=bank[name]
  if(!p.every(Number.isFinite)||p.length*2!==uv.length*3||i.length%3||Math.max(...i)>=p.length/3)throw Error(name)
 }
 return 'const reliefData='+JSON.stringify(bank)
}
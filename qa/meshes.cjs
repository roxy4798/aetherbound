const fs=require('fs'),assert=require('assert/strict')
const counts={}
for(const file of ['linn','vesper']){
 const nodes=JSON.parse(fs.readFileSync('models/'+file+'.json','utf8')),ids=new Set([''])
 let vertices=0,faces=0,bytes=0,error=0,batches=0
 for(const [id,parent,pt,parts] of nodes){
  assert.ok(ids.has(parent)&&!ids.has(id));ids.add(id)
  assert.ok(pt.length===3&&pt.every(Number.isFinite))
  for(const [m,r,packed,indices] of parts){
   assert.ok(r>0&&m)
   error=Math.max(error,r*.5)
   const a=Buffer.from(packed,'base64'),i=Buffer.from(indices,'base64')
   assert.equal(a.length%12,0);assert.equal(i.length%6,0)
   for(let j=0;j<i.length;j+=2)assert.ok(i.readUInt16LE(j)<a.length/12)
   vertices+=a.length/12;faces+=i.length/6;bytes+=a.length+i.length;batches++
  }
 }
 counts[file]={nodes:nodes.length,vertices,faces,batches,bytes,maxAxisQuantizationError:error}
}
console.log(counts)
fs.writeFileSync((process.env.AETHER_QA_DIR||'qa')+'/meshes.json',JSON.stringify(counts,null,2))

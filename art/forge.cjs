// Parametric masters -> indexed per-socket meshes. Quantize once at build time.
const fs=require('fs'),T=require('three')
const {sin,cos,PI,abs,pow,sqrt,min,max}=Math
const V=(...args)=>new T.Vector3(...args)
function compile(name){
 const parts=[],root=new T.Group()
 function joint(parent,id,x=0,y=0,z=0){
  const node=new T.Group()
  ;(parent||root).add(node);node.position.set(x,y,z);node.name=id;parts.push(node)
  return node
 }
 function add(p,m,geo,x=0,y=0,z=0){
  const o=new T.Mesh(geo,null);o.name=m;o.position.set(x,y,z);p.add(o);return o
 }
 function grid(p,m,n,h,fn){
  const a=[],uv=[],ix=[]
  for(let j=0;j<=h;j++)for(let i=0;i<=n;i++){
   const u=i/n,v=j/h,k=a.length/3
   a.push(...fn(u,v,j));uv.push(u,v)
   if(i*j)ix.push(k-n-2,k-n-1,k,k-n-2,k,k-1)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals()
  return add(p,m,g)
 }
 function form(p,m,rows,n=20,f=0){
  return grid(p,m,n,rows.length-1,(u,v,j)=>{
   const [y,w,d=w,z=0,x=0]=rows[j],a=PI*2*u,r=1+f*cos(8*a)
   return [x+w*r*sin(a),y,z+d*r*cos(a)]
  })
 }
 function hoop(p,m,x,y,z,r,t){return add(p,m,new T.TorusGeometry(r,t,6,48),x,y,z)}
 // Sweep a fluted, tapered lock or carved ridge along a free 3D path.
 function sweep(p,m,points,w,depth=.65,n=8,h=10){
  const path=new T.CatmullRomCurve3(points.map(q=>V(...q)))
  const axis=path.computeFrenetFrames(h,false)
  return grid(p,m,n,h,(u,v,j)=>{
   const a=u*2*PI,r=w*(.02+pow(sin(PI*v),.63)*(1.28-.7*v))
   return path.getPointAt(v).addScaledVector(axis.normals[j],r*cos(a)).addScaledVector(axis.binormals[j],depth*r*sin(a)).toArray()
  })
 }
 function quill(p,m,x,y,z,angle,len,width,curve=0,rake=0,detail=14){
  const o=grid(p,m,8,detail,(u,v,j)=>{
   const k=u*2-1,split=(j%5===2&&v>.35?.19:0)*abs(k)**6
   const w=width*pow(max(.0003,sin(PI*v)),.57)*(1+.24*k-.16*v-split)
   return [k*w+curve*v*v,len*v-.18*abs(k)*w,rake*v*v+w*(.24*(1-k*k)+.16*k+.08*Math.exp(-30*k*k))]
  })
  o.position.set(x,y,z);o.rotation.z=angle;return o
 }
 require('./'+name+'.cjs')({joint,grid,form,hoop,sweep,quill,sin,cos,PI,abs,pow,sqrt,min,max})
 const data=[];let tri=0
 for(const node of parts){
  const groups={}
  for(const o of node.children)if(o.isMesh){
   o.updateMatrix();const geo=o.geometry.applyMatrix4(o.matrix)
   const b=groups[o.name]??={a:[],idx:[]},base=b.a.length/8
   const {position:P,normal:N,uv:U}=geo.attributes
   for(let i=0;i<P.count;i++)b.a.push(P.getX(i),P.getY(i),P.getZ(i),N.getX(i),N.getY(i),N.getZ(i),U.getX(i),U.getY(i))
   for(const i of geo.index.array)b.idx.push(i+base)
  }
  const batch=[]
  for(const [m,{a,idx}] of Object.entries(groups)){
   if(!a.every(Number.isFinite)||a.length/8>65535)throw Error(node.name+' '+m)
   const r=a.reduce((v,x,i)=>i%8<3?max(v,abs(x)):v,.001)/32767
   const arr=Buffer.alloc(a.length/8*12)
   for(let i=0,k=0;i<a.length;i+=8,k+=12){
    for(let j=0;j<3;j++){arr.writeInt16LE(Math.round(a[i+j]/r),k+j*2);arr.writeInt8(Math.round(127*a[i+3+j]),k+6+j)}
    arr.writeUInt8(Math.round(255*a[i+6]),k+9);arr.writeUInt16LE(Math.round(65535*a[i+7]),k+10)
   }
   batch.push([m,r,arr.toString('base64'),Buffer.from(Uint16Array.from(idx).buffer).toString('base64')])
   tri+=idx.length/3
  }
  data.push([node.name,node.parent.name,node.position.toArray(),batch])
 }
 console.log(name,parts.length,'nodes',tri,'triangles')
 fs.writeFileSync('models/'+name+'.json',JSON.stringify(data))
 return data
}
module.exports=compile

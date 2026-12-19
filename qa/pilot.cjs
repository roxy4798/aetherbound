const controls=require('./strategy.cjs')
module.exports=p=>{
 const {width,height}=p.viewportSize()
 let held=false,dash=false
 return async g=>{
  const input=controls(g)
  const x=width*(.5+input.mx/3.4),y=height*(.90-input.alt/1.12)
  await p.mouse.move(x,y)
  if(held!==input.fire){
   if(input.fire)await p.mouse.down()
   else await p.mouse.up()
   held=input.fire
  }
  if(!dash&&input.dash){
   await p.mouse.down({button:'right'})
   await p.waitForTimeout(23);await p.mouse.up({button:'right'})
  }
  dash=input.dash
 }
}

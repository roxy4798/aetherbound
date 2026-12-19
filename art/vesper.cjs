// Vesper, Cantor of the Last Meridian — V6 Celestial Sovereign Owl Sculpt.
// Predatory celestial brow-horns, layered airfoil plumage, breakable gilded wing-seal pauldrons,
// sculpted raptor talons, double-ringed meridian heart housing, and eclipse corona crest.
module.exports=({joint,form,sweep,quill,hoop,PI,sin,cos,abs,sqrt})=>{
 const root=joint(null,'vesper'),chest=joint(root,'mantle'),head=joint(chest,'skull',0,3.26,.46)

 // Sculpted aerodynamic raptor torso & deep midnight breast
 form(chest,'ink',[
  [-5.25,.05,.12,-1.52],[-4.45,1.22,1.08,-1.02],[-2.65,2.16,1.72,-.54],
  [-.68,2.74,1.98,-.10],[.86,3.08,2.12],[1.84,2.88,1.88],[2.56,1.56,1.22],[3.16,.05]
 ],40,.028)
 // Sculpted regal owl cranium
 form(head,'pearl',[
  [-1.50,.05],[-1.25,1.28,1.32],[-.66,2.02,1.58],[.34,2.22,1.76],
  [1.14,1.98,1.62],[1.66,1.48,1.26],[1.98,.84,.82],[2.12,.025]
 ],40,.028)

 for(const s of [-1,1]){
  // Layered facial disc ruff with sculpted cheek sweep
  for(let i=0;i<15;i++){
   const a=i/14
   quill(head,i%4===0?'metal':i%3?'ivory':'lagoon',s*(.94+a*.40),.30-a*.50,1.12-a*.32,-s*(.62+2.18*a),4.02-2.22*a+.22*sin(i*4),.48,-s*.40,-1.58+a*.70,16)
   quill(head,'ivory',s*.62,.35,1.64,-s*(1.26+1.64*a),1.98-.36*a,.33,-s*.05,-.89,14)
  }
  // Nape crest plumes
  for(let i=0;i<8;i++){
   const a=i/7
   for(let row=0;row<3;row++){
    const z=-1.04-.32*row+.76*a*a
    quill(head,row===1?'metal':row===0?'midnight':'lagoon',s*(.10+1.72*a),1.92-.48*row-.68*a*a,z,-s*(2.46+.62*a),2.38-.64*a-.24*row,.41,-s*.48,-.84+row*.18,14)
   }
   quill(head,i%2?'ivory':'metal',s*(.14+a*1.45),.34-a*.42,-1.84+.66*a*a,-s*(2.76+.18*a),1.62-.46*a,.23,-s*.15,.15,12)
  }
  // Piercing layered eyes with dark orbital mask & luminous HDR amber-gold iris
  const eye=joint(head,'eye'+s,s*.94,.12,1.56)
  for(const [m,r,d,z] of [['ink',.86,.32,0],['metal',.50,.21,.165],['amber',.41,.12,.295],['ink',.21,.072,.385],['light',.092,.04,.44]]){
   const arr=[]
   for(let j=-6;j<=6;j++){
    const a=j*PI/12
    arr.push([r*sin(a)*(m==='ink'&&r<.3?1.36:.93)+(m==='light'?.10:0),r*cos(a),d*cos(a),z,m==='light'?-.068:0])
   }
   form(eye,m,arr,22)
  }
  // Predatory swept brow-horns & golden celestial cheek filigree
  sweep(head,'ink',[[s*.16,.22,1.84],[s*.76,.52,1.92],[s*1.56,.86,1.76],[s*2.62,1.24,1.22]],.28)
  sweep(head,'metal',[[s*.05,.18,1.98],[s*.98,.78,2.02],[s*2.22,1.48,1.48],[s*4.15,2.92,-.48]],.26)
  sweep(head,'metal',[[s*.32,-.38,1.84],[s*.98,-.68,1.72],[s*1.68,-.46,1.50],[s*2.38,.42,1.18]],.095)
  for(let i=0;i<6;i++){
   quill(head,i%2?'metal':'midnight',s*(.22+.35*i),.78,1.75-.14*i,-s*(.18+.17*i),2.72+.42*sin(i*1.62),.35,-s*.24,-2.04,16)
  }

  // Scalloped pectoral plumage + gilded collar armor
  for(const side of [-1,1])for(let j=0;j<8;j++)for(let i=0;i<5;i++){
   const a=i/4,r=1-j*.065
   const y=1.94-.65*j,z=side*(2.16*r*sqrt(1-.67*a*a))-.078*j
   quill(chest,j<2?'ivory':j===2?'metal':(i+j)%3?'lagoon':'midnight',s*(.16+2.54*a)*r,y,z,-s*(2.36+.28*a+j*.035),2.40-.12*j+.22*sin(j*5+i),.62*r+.14,-s*.40,-.52,14)
  }

  // Breakable gilded Wing-Seal Armor plates (visibly shed when seals break in Phase II)
  const plate=joint(chest,'armor'+s,s*1.28,.58,2.02)
  for(let i=0;i<5;i++){
   quill(plate,i%2?'metal':'enamel',0,-.38*i,.068*i,-s*(.70+.27*i),3.52-i*.25,.53,-s*.08,-1.06,16)
   quill(plate,'aqua',0,-.38*i,.215+.068*i,-s*(.70+.27*i),3.38-i*.25,.06,-s*.08,-1.02,12)
  }

  // Articulated 3-segment sweeping wings with rich layered camber feathers
  const arm=joint(root,'wing'+s,s*2.12,1.28,-.42),wrist=joint(arm,'wrist'+s,s*5.72,3.52,-.36),tip=joint(wrist,'tip'+s,s*3.38,1.02,-.76)
  sweep(arm,'ink',[[0,0,0],[s*2.8,1.68,-.52],[s*5.9,3.56,-.32]],1.34,.74,18)
  sweep(wrist,'ink',[[-s*.82,-.28,0],[s*1.12,.66,-.08],[s*3.62,1.12,-.74]],.94,.94,16)
  // Golden leading-edge wing trim
  sweep(arm,'metal',[[0,.62,.42],[s*2.85,2.28,.22],[s*5.78,4.02,.18]],.22,.6,12)
  sweep(wrist,'metal',[[0,.52,.42],[s*1.65,1.18,.28],[s*3.42,1.42,-.38]],.18,.6,12)

  for(let i=0;i<24;i++){
   const u=i/23,a=i<11?arm:i<17?wrist:tip
   const x=10.8*u-(i<11?0:i<17?5.72:9.10),y=4.82*sin(u*1.67)-(i<11?0:i<17?3.52:4.54)
   const l=6.72+4.55*u+1.32*sin(PI*u),rot=-s*(2.84-2.12*u+.14*sin(u*6.1))
   const z=-u*.68+(i<11?0:i<17?.36:1.12)
   quill(a,i%4?'midnight':'lagoon',s*x,y,z,rot,l,.86+.28*u,s*(.84-1.84*u),-3.05,22)
   for(const side of [-1,1]){
    quill(a,i%5===0?'ivory':'lagoon',s*x,y,z+side*.38,rot,l*.76,.81,s*(.44-.98*u),-1.66,18)
    quill(a,i%4===0?'metal':'ivory',s*x,y,z+side*.72,rot+.08*s,l*.51,.71,s*.32,-.82,14)
    quill(a,i%3?'midnight':'lagoon',s*x,y,z+side*.90,rot+.15*s,l*.35,.64,s*.20,-.50,12)
   }
  }
  for(let i=0;i<6;i++){
   quill(wrist,i%2?'midnight':'lagoon',s*2.75,.64,-.72,-s*(1.14+.10*i),8.65-.24*i,.90,-s*.44,-2.02,18)
  }
  for(let i=0;i<13;i++){
   const a=i<8?arm:wrist,u=i/12
   quill(a,i%3?'metal':'ivory',s*(8.3*u-(i<8?0:5.72)),4.98*sin(u*1.17)-(i<8?0:3.52),.84,-s*(.50+.50*u),2.12+.64*sin(u*3),.41,.46*s,-.56,14)
  }

  // Sculpted haunches & lethal gilded talons
  const leg=joint(root,'haunch'+s,s*1.48,-1.88,.12)
  form(leg,'ink',[[-2.36,.26,.36,1.78,.68*s],[-1.44,.55,.74,.96,.76*s],[-.64,.88,.96,.48,.52*s],[0,.85,.80],[.54,.18]],20)
  for(let i=0;i<8;i++)quill(leg,i%3?'midnight':'ivory',s*(.04+.17*i),-.45,1.0,-s*(2.88-i*.046),1.86-.08*i,.36,-s*.16,1.06,12)
  const talon=joint(leg,'talon'+s,s*.70,-2.02,1.52)
  for(let i=0;i<3;i++)form(talon,'metal',[[-.70+.24*i,.40,.44,.48-.16*i],[-.42+.24*i,.48,.53,.32-.16*i],[-.31+.24*i,.35,.40,.22-.16*i]],16,.045)
  for(let i=-1;i<=1;i++){
   const x=i*.35
   sweep(talon,'metal',[[0,-.35,.38],[x,-.65,.88],[1.58*x,-.78,1.16],[x*1.90,-1.22,1.28]],.26,.96)
   sweep(talon,'pearl',[[x*1.42,-.72,1.12],[x*1.82,-1.0,1.34],[x*1.88,-1.54,1.28],[x*1.74,-1.96,.88]],.16,.9)
  }

  // Sweeping celestial tail fan
  const tail=joint(root,'train'+s,s*.58,-3.05,-1.18)
  for(let j=0;j<9;j++)quill(tail,j%4===1?'ivory':j%2?'lagoon':'midnight',s*j*.17,0,-.13*j,-s*(3.12-j*.135),9.1-.72*j,.94,-s*.62,-5.2,18)

  // Eclipse molten corona crown (expands in Phase III Total Eclipse)
  const corona=joint(head,'crown'+s,s*.84,1.12,.32)
  for(let i=0;i<6;i++)quill(corona,i%2?'ember':'nocturne',s*i*.38,0,-.42,-s*(.34+i*.26),6.0+.56*sin(3*i),.48,-s*.62,-1.38,16)
 }

 // Hooked gilded raptor beak & articulated lower jaw
 const jaw=joint(head,'jaw',0,-.60,1.58)
 form(jaw,'leather',[[-.86,.018,.036,.72],[-.64,.22,.30,.56],[-.22,.40,.54,.35],[0,.44,.59,.26]],16)
 form(head,'metal',[
  [-1.44,.012,.038,2.76],[-1.16,.17,.22,2.74],[-.72,.30,.46,2.52],
  [-.48,.40,.65,2.30],[-.22,.48,.66,2.12],[.12,.31,.60,1.94],[.48,.09,.12,1.78]
 ],18,.052)
 quill(head,'metal',0,.31,1.88,0,3.85,.38,0,-1.74,16)
 quill(head,'aqua',0,.49,2.02,0,1.62,.16,0,-.34,12)

 // Twin counter-rotating meridian heart housings (front sun / rear moon)
 for(const side of [-1,1]){
  const wheel=joint(root,side===1?'sun':'moon',0,0,side*2.46)
  hoop(wheel,'metal',0,0,0,1.58,.165)
  hoop(wheel,'light',0,0,0,1.32,.048)
  hoop(wheel,'metal',0,0,0,1.04,.045)
  for(let j=0;j<16;j++){
   const a=j*PI/8
   quill(wheel,j%2?'metal':'ivory',1.30*sin(a),1.30*cos(a),0,-a,j%2?1.04:1.48,.27,.21,-.40*side,12)
  }
 }
}

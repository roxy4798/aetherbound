// Route & Loadout metadata, narrative dialogue beats, and broken meridian bell halo.
const {routes:routeMeta,styles:loadoutMeta,controls:ctrlMeta}=window.menuChoices
function routeStep(n){
 $('route').value=String((Number($('route').value)+3+n)%3)
 $('route').dispatchEvent(new Event('change'))
}
function loadoutStep(n){
 $('loadout').value=String((Number($('loadout').value)+3+n)%3)
 $('loadout').dispatchEvent(new Event('change'))
}
function ctrlStep(n){
 $('ctrlMode').value=String((Number($('ctrlMode').value)+2+n)%2)
 $('ctrlMode').dispatchEvent(new Event('change'))
}
$('prevCtrl').onclick=()=>ctrlStep(-1)
$('nextCtrl').onclick=()=>ctrlStep(1)
function syncCtrlUI(v){
 const idx=Number(v)||0
 const [name,tag,desc]=ctrlMeta[idx]||ctrlMeta[0]
 write('ctrlName',name);write('ctrlTag',tag);write('ctrlDesc',desc)
 $('ctrlMode').value=String(idx);$('ctrlOpt').value=String(idx)
 const map=idx===1
  ?[['slot-frost','E/MMB'],['slot-storm','E/MMB'],['slot-blade','E/MMB'],['slot-void','E/MMB'],['slot-aegis','SPC'],['ultSlot','SPC/R']]
  :[['slot-frost','Q'],['slot-storm','E'],['slot-blade','SHIFT'],['slot-void','G'],['slot-aegis','SPACE'],['ultSlot','R']]
 for(const [id,keyTxt] of map){const el=$(id)?.querySelector('.skill-key');if(el)el.textContent=keyTxt}
}
$('ctrlMode').addEventListener('change',()=>syncCtrlUI($('ctrlMode').value))
$('ctrlOpt').addEventListener('change',()=>syncCtrlUI($('ctrlOpt').value))

$('prev').onclick=()=>routeStep(-1)
$('next').onclick=()=>routeStep(1)
$('prevLoad').onclick=()=>loadoutStep(-1)
$('nextLoad').onclick=()=>loadoutStep(1)
$('route').addEventListener('change',()=>{
 const [name,ord,desc]=routeMeta[Number($('route').value)]||routeMeta[0]
 $('veil').dataset.sky=$('route').value;write('pathName',name);write('ordinal',ord);write('routeDesc',desc)
})
$('loadout').addEventListener('change',()=>{
 const [name,tag,desc]=loadoutMeta[Number($('loadout').value)]||loadoutMeta[0]
 write('loadoutName',name);write('loadoutTag',tag);write('loadoutDesc',desc)
})

function story(g){
 const verse=g.finish?'Linn — One strike. Through the heart.':
  g.ascension>0&&g.ascension>5.4?'Linn — By the Meridian’s light — ascend!':
  g.phase===0?(
   g.age<5.2?'Linn — When I was lost in the clouds, your bell sang me home.':
   g.age<10.2?'Vesper devoured the bell. Its last note burns inside his heart.':
   g.age>20&&g.age<24.5?'Linn — Freeze his wings. Call the thunder!':''
  ):g.phase===1?(
   g.age<5.2?'Worldbreaker. Break both wing seals with Frost or Nova.':
   g.age>14&&g.age<18.5?'Linn — Hear my blade through the tempest! Follow my light!':''
  ):(
   g.age<5.2?'Total Eclipse. Only one golden bell still answers the dark.':
   g.age>11.5&&g.age<16?'Linn — You took the first dawn. This one is mine.':''
  )
 write('verse',verse);show('verse',!!verse)
}

function wash(){
 if(!$('motion').checked&&!$('flashes').checked)$('curtain').animate([{opacity:.62},{opacity:0}],{duration:540,easing:'cubic-bezier(.16,1,.3,1)'})
}

// Corrupted resonator scars on Vesper's chest & fractured celestial meridian arch in sky.
const scars=group(owl),cracks=[]
for(let i=0;i<12;i++){
 const a=group(scars);a.rotation.z=i*PI/6
 line(a,i%3===0?fire:0x2b1033,.075,[0,1.2,2.65],[.22,1.8,2.28],[-.15,2.08,2.35],[.09,2.92,1.68])
}
bake(scars)

const broken=group(scene)
for(let j=0;j<8;j++){
 const o=group(broken)
 mesh(o,new T.TorusGeometry(44,.42,8,40,.68),0x1a2844)
 mesh(o,new T.TorusGeometry(44.48,.072,6,40,.68),sun)
 for(let k=1;k<10;k++){
  const p=group(o);p.rotation.z=k*.066
  plume(p,k%3?gold:sun,43.75,0,0,k%3?.76:1.72,.145,PI/2)
 }
 bake(o);cracks.push(o)
}
function singingBell(g,t){
 const amount=g.phase?limit(g.age/4,0,1):0
 broken.position.set(0,8,0)
 broken.visible=g.phase>0&&!g.end
 broken.rotation.set(1.36+.09*sin(t*.18),.24,t*.035)
 cracks.forEach((m,i)=>{
  m.rotation.z=i*PI/4+.072*amount*sin(i+t*.52)
  m.position.z=-26-amount*(14+16*sin(i*4.71+t*.25))
 })
 scars.visible=!g.finish&&!g.end
 scars.rotation.z=.045*t
 scars.scale.setScalar(g.weak||g.staggered?.7:1+.028*sin(t*4))
}

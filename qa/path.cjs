// Generate a review tool from the deterministic pilot's measured positions.
const fs=require('node:fs')
const data=JSON.parse(fs.readFileSync('qa/trace.json','utf8'))
const template=`<!doctype html><html lang=en><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">
<title>Ascension · Flight paths</title><style>
body{background:#09162a;color:#fff0d2;max-width:960px;padding:3vh 4vw;margin:auto;font:17px/1.55 system-ui}
h1{font:normal clamp(30px,5vw,54px) Georgia;margin:0}p{color:#bccfe0}span{color:#64e6ce}b{color:#ffc36b}header,footer{display:flex;gap:1em;align-items:center;justify-content:space-between;flex-wrap:wrap}
button{border:1px solid #b59b69;background:#142944;color:inherit;padding:.75em;cursor:pointer}button[aria-pressed=true]{background:#ffc36b;color:#102237}input{width:100%;accent-color:#ffc36b}
canvas{display:block;width:100%;margin:1.2em 0}
</style><header><h1>Ascension · Flight paths</h1><div><span>● Linn</span> &nbsp; <b>● Vesper</b></div></header>
<p>Automated precision strategy sampled once per second in the 120 Hz simulation. Select a phase or scrub the flight. The map and altitude plots share the same clock.</p>
<header id=modes></header>
<canvas id=plot width=1800 height=890></canvas>
<input type=range id=time min=0 aria-label="Simulation second">
<footer><output id=stamp></output><output id=coords></output></footer>
<script>
const samples=${JSON.stringify(data)},ctx=plot.getContext('2d')
const names=['Awakening','Shattered Sky','Total Eclipse']
const slider=document.getElementById('time')
slider.max=samples.length-1
const phases=names.map((name,i)=>{
 const btn=document.createElement('button')
 btn.textContent=name;btn.onclick=()=>{slider.value=samples.findLastIndex(r=>r[1]===i);draw()}
 modes.append(btn);return btn
})
const ink='#bfcfe0',aqua='#64e6ce',gold='#ffc36b'
ctx.scale(2,2);ctx.font='14px system-ui'
function line(x,y,x2,y2,color){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x2,y2);ctx.strokeStyle=color;ctx.stroke()}
function draw(){
 const index=+slider.value,row=samples[index],stage=row[1]
 const part=samples.filter(r=>r[1]===stage),head=part.indexOf(row)
 phases.forEach((b,i)=>b.setAttribute('aria-pressed',String(stage===i)))
 ctx.clearRect(0,0,900,445);ctx.fillStyle=ink
 ctx.fillText('TOP VIEW    /    X and Z in metres',15,21)
 ctx.fillText('ALTITUDE    /    metres above clouds',480,21)
 for(let j=0;j<=6;j++){
  const p=31+62*j
  line(p,42,p,414,'#22364f');line(31,p+11,403,p+11,'#22364f')
  ctx.fillText(j*20-60,p-9,435)
  line(495,414-62*j,879,414-62*j,'#22364f')
  ctx.fillText(j*10,465,418-62*j)
 }
 line(217,42,217,414,'#40566c');line(31,228,403,228,'#40566c')
 for(const [off,col] of [[2,aqua],[6,gold]]){
  for(const map of [true,false]){
   const pos=(r,i)=>map?[217+3.1*r[off],228+3.1*r[off+2]]:[495+i*384/(part.length-1),414-r[off+1]*6.2]
   ctx.lineWidth=2.3
   for(let i=1;i<part.length;i++){
    const prev=pos(part[i-1],i-1),next=pos(part[i],i)
    line(...prev,...next,i>head?col+'42':col)
   }
   const [x,y]=pos(row,head)
   ctx.beginPath();ctx.arc(x,y,6,0,Math.PI*2);ctx.fillStyle=col;ctx.fill()
   ctx.lineWidth=1
  }
 }
 ctx.fillStyle=ink;ctx.fillText(Math.floor(part[0][0])+' s',495,435)
 ctx.fillText(Math.floor(part.at(-1)[0])+' s',843,435)
 stamp.value=names[stage]+'  ·  '+index+' s'
 coords.value='Linn  '+row.slice(2,5).map(Math.round).join(', ')+' m    /    Vesper  '+row.slice(6,9).map(Math.round).join(', ')+' m'
}
slider.oninput=draw;phases[1].click()
</script></html>`
fs.writeFileSync('qa/paths.html',template)

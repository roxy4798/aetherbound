const fs=require('node:fs')
const {fresh,tick}=new Function(['flight','sim'].map(f=>fs.readFileSync('src/'+f+'.js','utf8')).join('\n')+';return {fresh,tick}')()
const g=fresh(),events=[]
for(let i=0;i<840&&!g.end;i++){
 tick(g,{mouse:true,mx:0,alt:.20,fire:g.time<4.8},e=>events.push([+g.time.toFixed(2),e]))
 if(i%60===0&&g.time>3.5){
  const shots=g.shots.filter(s=>s.enemy||s.kind==='nova').slice(0,5).map(s=>({kind:s.kind,enemy:s.enemy,p:s.p.map(n=>+n.toFixed(1))}))
  console.log(JSON.stringify({time:+g.time.toFixed(2),mana:g.mana,warn:g.warn,pattern:g.pattern,player:[g.x,g.y,g.z].map(n=>+n.toFixed(1)),shots}))
 }
}
console.log(JSON.stringify({events:events.filter(e=>/nova|launch|clash|hurt|warn/i.test(e[1]))}))
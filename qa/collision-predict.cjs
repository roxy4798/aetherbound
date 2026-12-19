const fs=require('node:fs')
const {tick}=new Function(['flight','sim'].map(f=>fs.readFileSync('src/'+f+'.js','utf8')).join('\n')+';return {tick}')()
const initial=JSON.parse(fs.readFileSync(process.argv[2],'utf8')).beforeRelease
const keys={mouse:true,mx:0,alt:(.90-571/720)*1.12,fire:true},held=structuredClone(initial)
let found
for(let i=0;i<1800&&!held.end;i++){
 tick(held,keys)
 if(held.mana<99.99||i%12)continue
 const branch=structuredClone(held),release=held.time
 while(!branch.end&&branch.time<release+1.6&&!branch.clash)tick(branch,{...keys,fire:false})
 if(branch.clash){found={release,collision:branch.time,hp:branch.hp,pattern:held.pattern,next:held.next,enemyShots:held.shots.filter(s=>s.enemy).length};break}
}
if(!found){console.error('No collision predicted from captured live state');process.exitCode=1}
else console.log(JSON.stringify({kind:'prediction from a read-only live snapshot; not a browser observation',found}))
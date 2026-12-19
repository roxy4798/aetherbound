const {execFileSync}=require('node:child_process'),fs=require('node:fs')
const controls=require('./strategy.cjs')
const read=(revision,name)=>revision?execFileSync('git',['show',revision+':src/'+name+'.js'],{encoding:'utf8'}):fs.readFileSync('src/'+name+'.js','utf8')
function run(revision,style){
 const source=['flight','sim'].map(name=>read(revision,name)).join('\n')
 const {fresh,tick}=new Function(source+';return {fresh,tick}')()
 const g=fresh(),seen=new Set()
 let keys={}
 for(let i=0;i<18100&&!g.end;i++){
  if(i%7===0)keys=controls(g,style)
  tick(g,keys,e=>seen.add(e))
 }
 return {revision:revision||'working-tree',style,end:g.end,hp:g.hp,boss:Math.round(g.boss),seconds:+g.time.toFixed(2),events:[...seen]}
}
console.table(['basic','expert'].flatMap(style=>[run('a51b458',style),run('',style)]).map(({events,...row})=>row))
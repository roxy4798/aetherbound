const assert=require('node:assert/strict'),fs=require('node:fs')
const source=fs.readFileSync('src/sound.js','utf8')
const match=source.match(/const call=(\{[^\n]+\})\[g\.warn\]\|\|\[\]/)
assert(match,'boss tell motif table missing')
const table=new Function('return '+match[1])()
const patterns=['fan','claw','breath','ring','low','high','meteors','cataclysm','gravity','apocalypse','dive','mirror']
const seen=new Set()
for(const name of patterns){
 const notes=table[name]
 assert(Array.isArray(notes)&&notes.length>=2&&notes.length<=4,'missing motif: '+name)
 assert(notes.every(n=>Number.isInteger(n)&&n>=30&&n<=80),'invalid notes: '+name)
 const key=notes.join(',');assert(!seen.has(key),'duplicate motif: '+name);seen.add(key)
}
console.log(JSON.stringify({patterns:patterns.length,distinct:seen.size,kind:'source-level motif contract; audio listening unverified'}))
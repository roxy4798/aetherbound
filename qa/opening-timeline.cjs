const assert=require('node:assert/strict'),fs=require('node:fs')
const source=fs.readFileSync('src/opening-timeline.js','utf8')
const {openingDuration,sampleOpening}=new Function(source+';return {openingDuration,sampleOpening}')()
const frame={}
const sample=t=>({...sampleOpening(t,frame)})

assert.equal(openingDuration,6)
for(const [time,shot] of [[-1,'sanctuary'],[0,'sanctuary'],[1.59,'sanctuary'],[1.6,'vesper'],[3.1,'linn'],[4.9,'meridian'],[6,'meridian']]){
 assert.equal(sample(time).shot,shot)
}
for(let t=-1;t<=7;t+=.01){
 const a=sample(t),b=sample(t)
 assert.deepEqual(a,b)
 for(const field of ['time','progress','ease','logo'])assert(Number.isFinite(a[field]),field)
 assert(a.time>=0&&a.time<=openingDuration)
 assert(a.progress>=0&&a.progress<=1)
 assert(a.ease>=0&&a.ease<=1)
 assert(a.logo>=0&&a.logo<=1)
}
assert.equal(sample(0).logo,0)
assert(sample(5.5).logo>.9)
assert.equal(sample(6).logo,0)
assert.equal(sample(5.99).done,false)
assert.equal(sample(6).done,true)
console.log('Opening timeline: four shots, finite clamped samples, logo and completion verified')
const assert=require('node:assert/strict'),{performance}=require('node:perf_hooks')
const {decodeCaptureData}=require('./capture-data.cjs')

const cases=100,payload=Buffer.alloc(131072)
let oldValid=0,newValid=0,newRejected=0
const started=performance.now()
for(let i=0;i<cases;i++){
 for(let j=0;j<payload.length;j++)payload[j]=(j*31+i*17)&255
 const url='data:video/webm;codecs=vp8,opus;base64,'+payload.toString('base64')
 const old=Buffer.from(url.split(',')[1],'base64')
 if(old.equals(payload))oldValid++
 if(decodeCaptureData(url,payload.length).equals(payload))newValid++
 assert.throws(()=>decodeCaptureData(url.slice(0,-4),payload.length),/truncated/)
 newRejected++
}
assert.equal(oldValid,0);assert.equal(newValid,cases);assert.equal(newRejected,cases)
assert.throws(()=>decodeCaptureData('data:text/plain;base64,abc!',3),/Invalid/)
assert.throws(()=>decodeCaptureData('not-a-data-url',0),/marker/)
assert.throws(()=>decodeCaptureData('data:;base64,YQ==',1),/small/)
console.log(JSON.stringify({cases,oldCorrect:oldValid,newCorrect:newValid,truncationsRejected:newRejected,elapsedMs:Math.round(performance.now()-started),scope:'synthetic data transfer only'}))
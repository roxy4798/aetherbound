const {execFileSync:exec}=require('node:child_process'),fs=require('fs')
const clips=[['v4-awakening','v4/flight.mp4',5,14],['v5-awakening','qa/flight.mp4',11.5,14],['v5-epilogue','qa/flight.mp4',-12,12],['v5-menu','qa/flight.mp4',1.98,5.1]]
for(const [label,path,t,d] of clips){
 exec('ffmpeg',['-y','-loglevel','error',t>=0?'-ss':'-sseof',String(t),'-i',path,'-t',String(d),'-vn','-af','afade=t=in:d=0.04,afade=t=out:st='+(d-.26)+':d=0.25','-c:a','aac','-b:a','176k','qa/'+label+'.m4a'])
}
for(const version of ['v4','qa']){
 const result=require('child_process').spawnSync('ffmpeg',['-hide_banner','-i',version+'/flight.mp4','-vn','-af','ebur128=peak=true','-f','null','-'],{encoding:'utf8',maxBuffer:4e6})
 const report=result.stderr.slice(result.stderr.lastIndexOf('Summary:')).split('[out#')[0]
 console.log(version,report)
 fs.writeFileSync('qa/'+(version==='qa'?'levels':'v4-levels')+'.log',report)
}
exec('ffmpeg',['-loglevel','error','-y','-i','v4/recorded-score.jpg','-i','qa/recorded-score.jpg','-filter_complex','hstack,scale=1920:-2','-frames:v','1','qa/score-comparison.jpg'])

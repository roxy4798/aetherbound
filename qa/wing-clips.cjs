// Cut only between recorded chapters. Keep the tab mix, remove no frames inside a cast.
const cp=require('node:child_process'),fs=require('node:fs'),assert=require('node:assert/strict')
const path='qa/wings/final/',sha=require('node:crypto').createHash('sha256').update(fs.readFileSync('AETHERBOUND.html')).digest('hex')
function cut(src,name,at,duration){
 const args=['-loglevel','error','-y','-ss',at.toFixed(3),'-i',path+src,'-t',duration.toFixed(3),'-map','0:v:0','-map','0:a:0','-vf','scale=1280:720:flags=lanczos,setsar=1','-c:v','libx264','-crf','17','-threads','4','-preset','veryfast','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-movflags','+faststart',path+name+'.mp4']
 cp.execFileSync('ffmpeg',args)
 console.log(name,at,duration)
}
if(process.argv[2]==='booth'){
 const r=JSON.parse(fs.readFileSync(path+'booth/receipt.json'))
 assert.equal(r.htmlSHA256,sha);assert.equal(r.outcome.end,'Victory')
 const last=Number(cp.execFileSync('ffprobe',['-v','error','-select_streams','v','-show_entries','packet=pts_time','-of','csv=p=0',path+'booth/session.webm'],{encoding:'utf8'}).trim().split('\n').pop())
 assert(last>12)
 cut('booth/session.webm','finale',last-12,12)
}else{
 const r=JSON.parse(fs.readFileSync(path+'film/film.json'))
 assert.equal(r.sha,sha)
 for(const name of ['shield','ascension','final-blow']){
  const event=r.events.find(e=>e.name===name)
  cut('film/moves.webm',name,event.at/1000,(event.until-event.at)/1000)
 }
}

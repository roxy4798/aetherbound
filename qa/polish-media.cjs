// Cut excerpts from the original tab captures. Keep timestamps and expose duplicate frames.
const fs=require('fs'),cp=require('child_process'),path=require('path')
process.chdir(path.join(__dirname,'polish'))
function run(tool,args){
 const p=cp.spawnSync(tool,args.map(String),{encoding:'utf8',maxBuffer:1e7})
 if(p.status)throw Error(p.stderr.slice(-1200))
 return p
}
const ff=(...a)=>run('ffmpeg',['-y','-hide_banner','-loglevel','error',...a])
function measure(file){
 const log=run('ffmpeg',['-nostats','-hide_banner','-i',file,'-vn','-af','ebur128=peak=true','-f','null','-']).stderr
 return log.split('Summary:').at(-1).trim()
}
const reports={}
for(const dir of ['before','final']){
 const {openingOffsetSeconds:start,openingDurationSeconds:seconds,htmlSHA256}=JSON.parse(fs.readFileSync(dir+'/record/receipt.json'))
 const input=dir+'/record/full-capture.webm',output=dir+'/opening.mp4'
 const rows=run('ffprobe',['-v','error','-select_streams','v','-show_entries','packet=pts_time','-of','csv=p=0',input]).stdout.trim().split(/\r?\n/).map(Number).filter(t=>t>=start&&t<start+seconds)
 const cut=(a,b,file)=>ff('-i',input,'-ss',a.toFixed(3),'-t',b,'-vf','scale=1280:720,setsar=1','-r','30','-fps_mode','cfr','-c:v','libx264','-crf',18,'-preset','veryfast','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-movflags','+faststart',file)
 cut(start-.2,7.95,output)
 cut(start+4.65,3.1,dir+'/transition.mp4')
 ff('-i',input,'-ss',3,'-frames:v',1,'-q:v',2,dir+'/cold-frame.jpg')
 const stats={htmlSHA256,start,seconds,rawPackets:rows.length,packetsPerSecond:rows.length/seconds,maxGapMs:Math.max(...rows.slice(1).map((r,i)=>Math.round((r-rows[i])*1000))),encoded:JSON.parse(run('ffprobe',['-v','error','-show_entries','stream=codec_name,nb_frames,duration,avg_frame_rate','-of','json',output]).stdout),audio:measure(output)}
 console.log(dir,stats);reports[dir]=stats
}
reports.booth=measure('final/booth/session.webm')
console.log('booth',reports.booth)
fs.writeFileSync('media.json',JSON.stringify(reports,null,2)+'\n')

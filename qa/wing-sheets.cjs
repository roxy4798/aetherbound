// Unretouched comparisons from captured game frames. Scale only, with black gutters.
const cp=require('child_process'),fs=require('fs')
const dir='qa/wings/'+(process.argv[2]||'final')+'/'
const names=Object.keys(JSON.parse(fs.readFileSync(dir+'casts/receipt.json')).names)
function sheet(paths,cols,width,name){
 const pad=8,h=width*(cols===2?9/16:10/16),args=[],labels=[],filters=[],layout=[]
 paths.forEach((p,i)=>{
  args.push('-i',p)
  filters.push('['+i+':v]scale='+width+':'+h+':force_original_aspect_ratio=decrease,pad='+width+':'+h+':(ow-iw)/2:(oh-ih)/2,setsar=1,drawbox=x=0:y=0:w=iw:h=26:c=black@0.78:t=fill,drawtext=fontfile=../Windows/Fonts/georgia.ttf:text='+p.split('/').pop().split('.')[0].replace('-reverse','').toUpperCase()+':x=12:y=3:fontsize=17:fontcolor=0xffdfa0[s'+i+']')
  labels.push('[s'+i+']')
  layout.push((i%cols)*(width+pad)+'_'+Math.floor(i/cols)*(h+pad))
 })
 filters.push(labels.join('')+'xstack=inputs='+paths.length+':layout='+layout.join('|')+':fill=black')
 cp.execFileSync('ffmpeg',['-loglevel','error','-y',...args,'-filter_complex',filters.join(';'),'-q:v','2','-frames:v','1',dir+name+'.jpg'])
}

for(const [name,subset] of [['linn',names.slice(0,21).concat(names.slice(38,41))],['vesper',names.slice(21,38).concat(names.slice(41))]])
 for(const side of ['','-reverse'])sheet(subset.map(n=>dir+'casts/'+n+side+'.jpg'),4,512,name+side)

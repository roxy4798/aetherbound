// Unretouched comparisons from captured game frames. Scale only, with black gutters.
const cp=require('child_process'),fs=require('fs')
const names=Object.keys(require('./polish/final/casts/receipt.json').names)
function sheet(paths,cols,width,name){
 const pad=8,h=width*(cols===2?9/16:10/16),args=[],labels=[],filters=[],layout=[]
 paths.forEach((p,i)=>{
  args.push('-i',p)
  filters.push('['+i+':v]scale='+width+':'+h+':force_original_aspect_ratio=decrease,pad='+width+':'+h+':(ow-iw)/2:(oh-ih)/2,setsar=1[s'+i+']')
  labels.push('[s'+i+']')
  layout.push((i%cols)*(width+pad)+'_'+Math.floor(i/cols)*(h+pad))
 })
 filters.push(labels.join('')+'xstack=inputs='+paths.length+':layout='+layout.join('|')+':fill=black')
 cp.execFileSync('ffmpeg',['-loglevel','error','-y',...args,'-filter_complex',filters.join(';'),'-q:v','2','-frames:v','1','qa/polish/'+name+'.jpg'])
}
sheet(['cold-frame.jpg',...['0-9-sanctuary','2-65-vesper','4-2-linn','5-4-meridian','menu'].map(n=>'shots/'+n+'.png')].flatMap(n=>['before','final'].map(d=>'qa/polish/'+d+'/'+n)),2,832,'compare')
const linn=[...names.slice(0,21),'beam-break','seal','final-blow']
for(const who of ['linn','vesper'])for(const side of ['','-reverse']){
 const list=names.filter(n=>linn.includes(n)===(who==='linn'))
 sheet(list.map(n=>'qa/polish/final/casts/'+n+side+'.jpg'),4,480,who+side)
}
sheet(['title','rend','shield','judgement','apocalypse'].flatMap(n=>['qa/v7-'+n+'.jpg','qa/polish/final/'+(n==='title'?'shots/menu.png':'casts/'+n+'.jpg')]),2,768,'tag-v7')

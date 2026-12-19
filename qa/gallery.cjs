const fs=require('fs'),{execFileSync}=require('child_process')
const plates=require('./plates.json')
const names=['Vesper Front','Vesper Face','Vesper Side','Vesper Back','Linn Front','Linn Face','Linn Side','Linn Back'].map(k=>'glb-'+k.toLowerCase().replace(' ','-'))
const groups=[['Awal permainan',['title','ground','air']],['Master GLB tanpa VFX',names],['Starfire',['rend','crossfire','rupture','heavenbreaker','fracture']],['Celestial Arsenal',['nova','dash','lance','thunder','blade','shield','shield-front','shield-oblique','void','ascension','judgement']],['Kombo',['shatterstorm','collapse','phantom','counter','perfect','supernova','convergence']],['Vesper',['phase1','phase2','phase3','claw','breath','stormfall','gravity','apocalypse']]]
const labels={rend:'Celestial Rend',crossfire:'Astral Crossfire',rupture:'Divine Rupture',heavenbreaker:'Heavenbreaker',fracture:'Pecahan kristal',nova:'Charged Nova',dash:'Phantom Dash',lance:'Glacial Lance',thunder:'Thunderfall',blade:'Astral Blade',shield:'Celestial Shield',void:'Void Rift',ascension:'Divine Ascension',judgement:'Solar Judgement',shatterstorm:'Shatterstorm',collapse:'Cosmic Collapse',phantom:'Phantom Execution',counter:'Divine Counter',perfect:'Perfect Dodge',supernova:'Solar Supernova',convergence:'Celestial Convergence'}
let html=`<!doctype html><meta charset=utf-8><title>Infernal Ascension | V7</title>
<style>body{max-width:1450px;margin:4% auto;background:#090e1a;color:#f5e6c7;font:16px system-ui;padding:0 4%}a{color:#a6e2ff}section{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,390px),1fr));gap:16px}figure{margin:0;background:#161d31}img{width:100%}figcaption{padding:14px;text-transform:capitalize}h1,h2{font-family:Georgia;font-weight:400}h2{margin:48px 0 12px}video{width:100%}</style>
<h1>AETHERBOUND · Infernal Ascension</h1>
<a href="../AETHERBOUND.html">Mainkan V7</a> · <a href="../v6-final/AETHERBOUND.html">Buka V6 Final</a> · <a href="v7-gameplay.mp4">Pertarungan penuh dengan audio</a> · <a href="v7-star-slow.mp4">Starfire 0,5×</a> · <a href="v7-aegis-slow.mp4">Perisai 0,5×</a> · <a href="motion-7.mp4">Rekaman gerak</a>
<h2>Starfire · Tombak kristal</h2>
<p>Gerak lambat 0,5× dari kamera permainan dan kamera samping untuk inspeksi. Satu formasi tombak dihitung sebagai satu serangan.</p>
<video controls preload="none" muted poster="v7-heavenbreaker.jpg" src="v7-star-slow.mp4"></video>
<h2>Celestial Shield · Sayap kristal emas</h2><video controls preload="none" muted poster="v7-shield-front.jpg" src="v7-aegis-slow.mp4"></video><p>Pelindung juga ditampilkan dari depan dan samping dengan kamera uji. Sudut kamera ini hanya untuk mengecek bentuk sayap saat menutup.</p><h2>V6 Final dan V7</h2><section><img src="v6-final-combat.jpg"><img src="v7-air.jpg"></section>
<p>Potret GLB memakai pencahayaan studio. Untuk memperlihatkan setiap jurus, pengujian menyiapkan kondisi awal dan menjalankan simulasi game per langkah. Video pertandingan memakai kontrol langsung.</p>`
for(let [title,group] of groups){
 html+='<h2>'+title+'</h2><section>'
 for(const id of group){
  const link='v7-'+id+'.jpg'
  html+='<figure><a href="'+link+'"><img loading="lazy" alt="'+id+'" src="'+link+'"></a><figcaption>'+(labels[id]||id.replace('glb-','').replace(/(\d)/,' $1').replaceAll('-',' '))+'</figcaption></figure>'
 }
 html+='</section>'
}
fs.writeFileSync('qa/gallery.html',html)
for(const [id,shots,w] of [['compare',['v6-final-combat','v7-air'],720],['casts',Object.keys(plates).slice(0,21).map(k=>'v7-'+k),480],['phases',Object.keys(plates).slice(21).map(k=>'v7-'+k),324],['models',names.map(k=>'v7-'+k),235]]){
 const count=shots.length,cols=id==='compare'?2:id==='casts'?3:4
 const files=shots.map(s=>'qa/'+s+'.jpg')
 const font=require('path').relative('.',(process.env.SystemRoot||'C:/Windows')+'/Fonts/georgia.ttf').replaceAll('\\','/')
 const caption=k=>id==='casts'&&fs.existsSync(font)?",pad=480:344:0:0:color=0x0d1422,drawtext=fontfile='"+font+"':text='"+labels[k.substring(3)]+"':fontsize=21:fontcolor=0xffdfa1:x=(w-text_w)/2:y=311":''
 const filter=shots.map((k,i)=>'['+i+':v]scale='+w+':-2'+caption(k)+'[a'+i+'];').join('')+shots.map((_,i)=>'[a'+i+']').join('')+'xstack=inputs='+count+':fill=black:layout='+shots.map((_,i)=>((i%cols)*w)+'_'+(Math.floor(i/cols)*(id==='models'?260:id==='casts'?344:204))).join('|')
 execFileSync('ffmpeg',['-loglevel','error','-y',...files.flatMap(f=>['-i',f]),'-filter_complex',filter,'-frames:v','1','-q:v','2','qa/v7-'+id+'.jpg'])
}

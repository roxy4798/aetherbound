// Linn, Seraph Bearer of the Last Meridian — V6 Celestial Warfare Sculpt.
// Heroic 7.5-head stylized proportions, slender sculpted neck/jaw, layered winged pauldrons,
// tailored sapphire-and-gold celestial cuirass, sweeping silver mane, floating catalyst focus,
// and multi-tiered articulated celestial pinions. Feet at 0, eyes at 1.80 m, front -Z.
module.exports=({joint,grid,form,hoop,sweep,quill,PI,abs,sin,cos,max,pow})=>{
 const root=joint(null,'pilot'),torso=joint(root,'torso',0,1.02,0),head=joint(torso,'head',0,.63,0)

 // Sculpted heroic torso: slim waist, athletic ribcage, graceful clavicle taper
 form(torso,'sapphire',[
  [-.17,.085,.095],[-.11,.155,.115],[-.02,.138,.104],[.09,.142,.108],
  [.21,.182,.132,-.008],[.34,.215,.146,-.014],[.45,.202,.122,-.006],[.52,.118,.092],[.57,.068,.068]
 ],36,.016)
 // Fitted armored cuirass corset & waist sash
 form(torso,'leather',[[-.05,.152,.118],[.03,.144,.110],[.10,.148,.112]],28)
 form(torso,'metal',[[-.06,.157,.122],[-.042,.159,.124]],28)
 form(torso,'metal',[[.075,.151,.115],[.095,.153,.117]],28)
 // Slender sculpted neck (no V5 thick cylinder!)
 form(torso,'skin',[[.50,.072,.072],[.58,.056,.058],[.67,.058,.062]],24)
 // Draped crimson-and-gold high mantle collar
 form(torso,'crimson',[[.41,.195,.156,.008],[.49,.235,.166,.016],[.55,.154,.128,.012],[.59,.095,.098]],32,.05)
 sweep(torso,'metal',[[-.15,.52,-.11],[0,.46,-.155],[.15,.52,-.11]],.016,.7)
 // Celestial sternum brooch with luminous aqua core
 hoop(torso,'metal',0,.355,-.152,.074,.014)
 quill(torso,'aqua',0,.275,-.156,0,.165,.046)
 hoop(torso,'metal',0,.365,.156,.082,.015)
 quill(torso,'aqua',0,.275,.160,0,.175,.052)

 // Sculpted anime-fantasy face: softer tapered chin, cheekbones, defined nose bridge & brow
 const face=[
  [.002,.016,.032,-.064],[.018,.048,.062,-.048],[.042,.072,.082,-.034],
  [.062,.081,.091,-.026],[.080,.087,.096,-.021],[.098,.094,.101,-.016],
  [.118,.099,.108,-.008],[.140,.097,.110,-.002],[.162,.101,.118,0],
  [.188,.102,.121,.006],[.224,.094,.125,.014],[.255,.062,.084,.024],[.272,.002,.002,.028]
 ]
 grid(head,'skin',64,face.length-1,(u,v,j)=>{
  const [y,w,d,z=0]=face[j],a=2*PI*u,x=w*sin(a)
  const nose=[0,0,0,0,.005,.020,.028,.015,.010,.004,0,0,0][j]
  const front=max(0,-cos(a))**3
  const brow=(j===7?.009:0)*Math.exp(-(((abs(x)-.042)/.028)**2))
  return [x,y,z+d*cos(a)+front*(brow-nose*Math.exp(-((x/.015)**2)))]
 })
 // Refined lips & subtle nose ridge
 sweep(head,'lip',[[-.026,.056,-.112],[0,.054,-.120],[.026,.056,-.112]],.0042)
 sweep(head,'skin',[[0,.145,-.113],[0,.096,-.138],[0,.080,-.126]],.009,1)

 // Sculpted silver hair dome + layered wind-swept framing bangs + golden laurel circlet
 form(head,'silver',[
  [.105,.108,.092,.054],[.165,.118,.116,.028],[.218,.118,.138,.010],
  [.255,.106,.120,.024],[.286,.056,.094,.036],[.300,.002,.004,.042]
 ],32,.024)
 // Crown circlet
 hoop(head,'metal',0,.214,-.008,.116,.011)
 quill(head,'aqua',0,.216,-.126,0,.048,.016)
 for(let i=-7;i<=7;i++){
  const a=i/7,f=abs(a)
  // Swept front bangs parted gracefully above eyes
  const lift=Math.exp(-(((f)/.36)**2))*.038
  sweep(head,i%3?'silver':'pearl',[
   [a*.075,.288-.032*f,.045],[a*.112,.265-.040*f,-.055],
   [a*.118,.212+lift-.038*f,-.128+.082*f*f],[a*.145-.016,.174+lift-.062*f+.012*sin(i*3.7),-.132+.115*f*f]
  ],.022,.60)
  // Full layered back hair
  sweep(head,i%2?'silver':'pearl',[
   [a*.044,.278,.028],[a*.104,.235,.134],
   [a*.108,.105,.152],[a*.135,-.062+.032*cos(i*2),.172-.045*f]
  ],.038,.68)
 }
 // Articulated silver ponytail queue with golden clasp
 const hair=joint(head,'queue',0,.14,.145)
 form(hair,'metal',[[-.03,.046,.042,.042],[.03,.044,.040,.036]],20)
 for(let j=-4;j<=4;j++){
  sweep(hair,j%3?'silver':'pearl',[
   [0,0,0],[.018*j,-.058,.062],[.022*j,-.24,.088],[.045*j-.06,-.52+.045*sin(j*3.1),.17]
  ],.026,.72)
 }

 for(const s of [-1,1]){
  // Expressive almond eyes with dark upper lash line & cyan-gold iris highlight
  grid(head,'pearl',14,4,(u,v)=>[s*(.015+u*.055),.124+.010*u+(.022*v-.008)*sin(PI*u),-.112+.024*u*u-.004*sin(u*PI)])
  for(const [m,w,d,z] of [['iris',.011,.005,-.118],['ink',.0055,.0035,-.124],['light',.0022,.002,-.127]]){
   const x=.043*s+(m==='light'?.004:0)
   form(head,m,[[.120,w*.28,d,z,x],[.131,w,d,z,x],[.141,w*.48,d,z,x]],12)
  }
  sweep(head,'ink',[[s*.013,.126,-.111],[s*.046,.142,-.113],[s*.080,.141,-.084]],.0042)
  sweep(head,'silver',[[s*.012,.149,-.119],[s*.049,.164,-.111],[s*.082,.155,-.083]],.0055)
  // Sculpted side hair locks & winged celestial ear-cuffs
  sweep(head,'silver',[[s*.090,.232,-.025],[s*.108,.138,-.062],[s*.114,.028,-.065],[s*.104,-.075,-.102]],.026)
  quill(head,'metal',s*.102,.108,-.005,-s*.36,.195,.028,.012*s,.11)
  quill(head,'aqua',s*.114,.114,.002,-s*.48,.125,.015)

  // Sculpted gilded chest ribs & crimson mantle folds
  for(let j=0;j<3;j++){
   const y=.14+.072*j
   sweep(torso,'metal',[[0,y,-.140],[s*.098,y+.046,-.138],[s*(.162+.014*j),y+.102,-.054]],.018,.55)
   sweep(torso,'metal',[[0,y,.125],[s*.098,y+.062,.118],[s*.16,y+.132,.042]],.015)
  }
  sweep(torso,'crimson',[[0,.34,-.152],[s*.12,.425,-.158],[s*.215,.492,-.06],[s*.16,.428,.145],[0,.34,.158]],.038)

  // Sleek layered tassets (replaces clunky V5 waist feathers!)
  for(let i=0;i<3;i++){
   const a=i*.055
   quill(torso,i===1?'metal':'sapphire',s*(.112+a),-.01,-.09+.14*a,-s*(2.92-.12*i),.36-.04*i,.048,s*.02,.04)
  }

  // Articulated arms with sleek winged layered pauldrons & rune gauntlets
  const arm=joint(torso,'arm'+s,s*.222,.445,0),fore=joint(arm,'fore'+s,0,-.295,0),fist=joint(fore,'hand'+s,0,-.255,0)
  form(arm,'teal',[[-.34,.024],[-.28,.058],[-.20,.066],[-.11,.074],[.02,.072],[.07,.005]],20)
  // Swept winged pauldron (sleek silhouette, not blocky cylinders!)
  for(let j=0;j<2;j++){
   const y=-.06+j*.055
   quill(arm,j===0?'enamel':'metal',s*.032,y,.02,-s*(1.18+j*.18),.24+j*.04,.072,s*.03,.085)
   quill(arm,'metal',s*.048,y+.02,-.02,-s*(1.42+j*.15),.20+j*.04,.044,s*.02,.05)
  }
  form(fore,'leather',[[-.27,.044],[-.21,.045],[-.10,.065],[-.02,.068],[.04,.042]],18)
  form(fore,'enamel',[[-.22,.051],[-.16,.069],[-.04,.079],[.02,.068]],16,.032)
  for(const y of [-.22,-.18,-.05,-.025])form(fore,'metal',[[y,y<-.1?.062:.082],[y+.014,y<-.1?.066:.085]],18)
  quill(fore,'metal',s*.068,-.21,.035,.08,.28,.032,-s*.02,.015)
  form(fist,'leather',[[-.085,.028,.046],[-.045,.039,.054],[0,.036,.042],[.025,.036]],14)
  for(let i=0;i<4;i++){
   const z=.024*i-.036
   sweep(fist,'metal',[[.018*s,-.04,z],[.020*s,-.096,z],[-.010*s,-.132+abs(i-1)*.01,z],[-.038*s,-.112,z]],.014,1)
  }
  sweep(fist,'leather',[[0,-.016,-.035],[-s*.04,-.05,-.052],[-s*.044,-.082,-.035]],.019)

  // Heroic long legs & winged celestial greaves
  const thigh=joint(root,'leg'+s,s*.094,.95,0),shin=joint(thigh,'shin'+s,0,-.455,-.018),boot=joint(shin,'boot'+s,0,-.385,.016)
  form(thigh,'ink',[[-.49,.026,.038,-.018],[-.43,.068,.075,-.016],[-.30,.076,.086,-.008],[-.16,.090,.106],[-.02,.105,.122],[.08,.080]],20)
  form(thigh,'leather',[[-.22,.094,.110],[-.13,.099,.116]],18)
  form(shin,'leather',[[-.40,.052],[-.32,.052],[-.20,.064,.076,.024],[-.08,.078,.098,.020],[.01,.068,.082],[.06,.042]],18)
  form(shin,'enamel',[[-.32,.058,.068,.010],[-.24,.072,.078,.010],[-.07,.086,.104,.014],[-.01,.076,.090]],16,.035)
  for(const y of [-.32,-.26,-.085,-.045])form(shin,'metal',[[y,y<-.1?.074:.093,y<-.1?.074:.112,.014],[y+.018,y<-.1?.072:.090,y<-.1?.072:.108,.014]],16)
  quill(shin,'metal',0,.075,-.084,PI,.32,.062,0,.01)
  form(boot,'leather',[[-.125,.066,.156,-.068],[-.092,.072,.166,-.072],[-.050,.074,.154,-.068],[.020,.058,.074],[.068,.050]],18)
  form(boot,'metal',[[-.112,.070,.169,-.072],[-.088,.073,.173,-.073]],18)

  // Multi-tiered Articulated Celestial Wing-Pinions (sleek sweeping silhouette)
  const fan=joint(torso,'fan'+s,s*.135,.40,.135)
  for(let j=0;j<9;j++){
   const a=j/8,l=1.72-.96*a
   quill(fan,j%3===0?'ivory':j%2?'enamel':'sapphire',s*.055,.02-.10*a,.018*j,-s*(.78+1.82*a),l,.118,s*(.42-.48*a),.52,16)
   if(j<6)quill(fan,'metal',0,.01,.10+.015*j,-s*(.96+1.48*a),l*.64,.052,s*.14,.14,12)
  }
 }

 // Floating Celestial Astrolabe Catalyst (orbits Linn's right casting hand!)
 const catalyst=joint(torso,'catalyst',.48,.36,-.18)
 hoop(catalyst,'metal',0,0,0,.22,.012)
 hoop(catalyst,'aqua',0,0,0,.16,.009)
 quill(catalyst,'aqua',0,-.12,0,0,.24,.042)
}

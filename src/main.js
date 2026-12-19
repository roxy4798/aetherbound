// AETHERBOUND V7 — Main Runtime, Post-Processing Integration, Celestial HUD & Input Controller.
const renderer=new T.WebGLRenderer({antialias:false,powerPreference:'high-performance'})
document.body.prepend(renderer.domElement)
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;renderer.shadowMap.autoUpdate=false
renderer.info.autoReset=false
let detailLevel=1,hudDelay=0
let autoBudget=true,qualitySpan=0,slowSpan=0
function adaptQuality(dt){
 if(!autoBudget||detailLevel!==1||document.hidden||mode==='pause'||dt<=0||dt>.18)return
 qualitySpan+=dt
 if(dt>.024)slowSpan+=dt
 if(qualitySpan<2.4)return
 if(slowSpan/qualitySpan>.68){
  $('quality').value='.72'
  resize()
 }
 slowSpan=qualitySpan=0
}
const post=createPost(renderer)

function resize(){
 camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
 const q=Number($('quality').value)
 detailLevel=q<.8?0:q<1?1:2
 const dpr=Math.min(1.5,devicePixelRatio,Math.sqrt([1280*800,1920*1200,2560*1600][detailLevel]/(innerWidth*innerHeight)))*q
 renderer.setPixelRatio(dpr)
 renderer.setSize(innerWidth,innerHeight,false)
 post.resize(innerWidth*dpr,innerHeight*dpr)
 key.shadow.autoUpdate=detailLevel===2;key.shadow.needsUpdate=true
}
if($('quality').value!=='.92')autoBudget=false
onresize=resize;resize();$('quality').onchange=()=>{autoBudget=false;resize()}
if(!$('motion').checked)$('motion').checked=matchMedia('(prefers-reduced-motion:reduce)').matches
const applyHudScale=()=>{$('hud').style.fontSize='calc('+(16*Number($('scale').value)/100)+' * var(--u))'}
$('scale').oninput=applyHudScale;applyHudScale()
$('volume').oninput=()=>mixSettings()
$('full').onclick=()=>Promise.resolve(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>{})

let freeze=0,recoil=0,hitMarkTimer=0,hitMarkKind='',lastComboKey=''
let mode='title',g=fresh(),keys={},clock=0,acc=0,hit=0,shake=0,endTime=0
let launchQueued=false

const kbMap={
 KeyW:'up',KeyS:'back',KeyA:'left',KeyD:'right',
 ArrowUp:'rise',ArrowDown:'down',ArrowLeft:'turnLeft',ArrowRight:'turnRight',
 KeyE:'storm',KeyQ:'frost',KeyG:'void',KeyR:'ult',
 ShiftLeft:'blade',ShiftRight:'blade',Space:'shield',KeyV:'shield',
 KeyJ:'fire',KeyK:'dash',Digit1:'frost',Digit2:'storm',Digit3:'blade',Digit4:'shield',Digit5:'void',KeyC:'down'
}
function release(){
 keys={};g.held=false;g.beatBuffer=0
 g.lastDash=g.lastQ=g.lastE=g.lastBlade=g.lastShield=g.lastVoid=g.lastUlt=false
 for(const key in g.inputBuffer)g.inputBuffer[key]=0
}

let lastFocus=null
function modalFocusables(){
 return [...$('modal').querySelectorAll('button,input,select,[tabindex]:not([tabindex="-1"])')].filter(el=>!el.disabled&&!el.hidden&&el.offsetParent!==null)
}
function panel(id,titleText){
 const wasOpen=!$('modal').hidden
 if(id&&!wasOpen)lastFocus=document.activeElement
 show('modal',!!id);write('heading',titleText||'')
 for(const name of ['manual','options','records','result'])show(name,id===name||(id==='pause'&&name==='options'))
 show('resume',id!=='result');write('resume',id==='pause'?'Resume':'Close')
 show('retry',id==='pause'||id==='result');show('home',id==='pause'||id==='result')
 show('veil',mode==='title'&&!id);show('hud',mode==='play'||mode==='pause')
 if(id){
  const target=id==='result'&&!$('alias').hidden?$('alias'):(id==='pause'?$('resume'):modalFocusables()[0])
  target?.focus?.()
 }else if(wasOpen&&mode==='title'&&lastFocus?.isConnected){
  const prev=lastFocus;lastFocus=null;prev.focus?.()
 }else if(!id){lastFocus=null}
}

const route=()=>Number($('route').value)
const loadout=()=>Number($('loadout').value)
const accessible=()=>Number($('ctrlMode').value)===1
const course=()=>$('route').selectedOptions[0].text
const loadoutLabel=()=>$('loadout').selectedOptions[0].text
function smartSpell(){
 if(g.channel>0&&g.cdStorm<=0){keys.tapStorm=true;return}
 if(g.counterReady>0&&g.cdBlade<=0){keys.tapBlade=true;return}
 if(g.counterReady>0&&g.cdStorm<=0){keys.tapStorm=true;return}
 if(g.frosted>0&&g.cdStorm<=0){keys.tapStorm=true;return}
 if(g.voidRift&&g.cdStorm<=0){keys.tapStorm=true;return}
 if(g.dashPrime>0&&g.cdBlade<=0){keys.tapBlade=true;return}
 if(g.mirror>0&&g.cdFrost<=0){keys.tapFrost=true;return}
 if(g.mirror>0&&g.cdBlade<=0){keys.tapBlade=true;return}
 if(g.cdFrost<=0){keys.tapFrost=true;return}
 if(g.cdVoid<=0){keys.tapVoid=true;return}
 if(g.cdBlade<=0){keys.tapBlade=true;return}
 if(g.cdStorm<=0){keys.tapStorm=true;return}
}
let db='infernal-7-'+route()
$('route').onchange=()=>{db='infernal-7-'+route();scores=loadBoard();drawBoard()}

function loadBoard(){
 try{
  const list=JSON.parse(localStorage.getItem(db))
  if(Array.isArray(list))return list.filter(a=>a&&typeof a.name==='string'&&Number.isSafeInteger(a.score)&&a.score>0&&/^[A-Z0-9 _-]{1,10}$/.test(a.name)&&/^(SSS|SS|S|A|B|C|D)$/.test(a.grade)&&typeof a.date==='string').sort((a,b)=>b.score-a.score).slice(0,500)
 }catch{}
 return []
}
let scores=loadBoard(),screenBoard
function drawBoard(){
 const rows=scores.slice(0,9).map((s,i)=>String(i+1).padStart(2,'0')+'   '+s.name.padEnd(11)+'   '+String(s.score).padStart(7)+'   '+s.grade.padStart(3))
 const today=scores.find(s=>s.date===new Date().toDateString())
 write('board',course()+'  ·  INFERNAL ASCENSION V7\n\n'+(rows.length?rows.join('\n')+'\n\nToday Best   '+(today?.score||'—'):'No encounters recorded yet'))
 if(screenBoard&&!screenBoard.closed)screenBoard.document.getElementById('board').textContent=$('board').textContent
}
function persist(){
 try{localStorage.setItem(db,JSON.stringify(scores))}catch{return false}
 drawBoard();return true
}
onstorage=e=>{if(e.key===db||e.key===null){scores=loadBoard();drawBoard()}}
$('second').onclick=()=>{
 screenBoard=open('','MeridianBoard','popup,width=920,height=760')
 if(!screenBoard)return write('sub','Allow pop-ups for second display')
 const d=screenBoard.document
 d.body.id='pop';d.head.replaceChildren(document.querySelector('style').cloneNode(true))
 d.body.innerHTML='<div id=modal><div class=modal-card><small>AETHERBOUND · Infernal Ascension</small><h2>Flight Records</h2><div id=board></div><button class=btn-sec>Fullscreen</button></div></div>'
 d.querySelector('button').onclick=()=>Promise.resolve(d.documentElement.requestFullscreen()).catch(()=>{});drawBoard()
}
$('clear').onclick=()=>{
 if(!confirm('Organizer reset — erase all local V7 records for this route?'))return
 const previous=scores;scores=[]
 if(!persist()){scores=previous;drawBoard();$('board').textContent+='\n\nStorage unavailable · records not cleared'}
}
$('ranks').onclick=()=>{panel('records','Flight Records');drawBoard()}
$('settings').onclick=()=>panel('options','Options')
$('help').onclick=()=>panel('manual','Celestial Arsenal')

function logTrial(){
 try{
  const log=JSON.parse(localStorage.getItem('infernal-7-trials')||'[]')
  if(Array.isArray(log))localStorage.setItem('infernal-7-trials',JSON.stringify([...log.slice(-49),{
   route:g.route,loadout:g.loadout,first:g.first,hp:g.hp,damage:g.damage,accuracy:accuracy(g),
   seconds:g.time,score:g.score,end:g.end,cause:g.end==='Defeat'?g.cause:'',
   combos:g.combos,parries:g.parries,perfect:g.perfect,ultimates:g.ultimates,retry:false
  }]))
 }catch{}
}

// Floating 3D-projected Damage & Combo Popup Pool (zero GC)
const popNodes=Array.from({length:24},()=>{
 const el=document.createElement('div');el.className='dmg-pop';el.hidden=true;$('popups').appendChild(el)
 return {el,life:0,maxLife:.85,world:V(),vy:2.4}
})
const _proj=V()
function spawnPopup(text,pos,kind){
 const slot=popNodes.find(n=>n.life<=0)||popNodes[0]
 slot.life=slot.maxLife=kind==='combo'?1.15:kind==='crit'?.95:.72
 slot.world.set(pos[0]+(Math.random()-.5)*1.4,pos[1]+(kind==='combo'?2.2:.55)+(Math.random()-.5)*.6,pos[2])
 slot.vy=kind==='combo'?3.0:2.2
 slot.el.className='dmg-pop '+(kind==='combo'?'combo':kind==='crit'?'crit':kind==='immune'?'immune':'')
 slot.el.textContent=text;slot.el.hidden=false
}
function updatePopups(dt){
 for(const p of popNodes){
  if(p.life<=0)continue
  p.life-=dt
  if(p.life<=0||mode!=='play'){p.el.hidden=true;continue}
  p.world.y+=p.vy*dt;p.vy*=.95
  _proj.copy(p.world).project(camera)
  if(_proj.z>1){p.el.hidden=true;continue}
  const sx=(_proj.x*.5+.5)*innerWidth,sy=(-_proj.y*.5+.5)*innerHeight
  const u=1-p.life/p.maxLife
  const sc=u<.15?(.75+u*3.2):1.05-u*.15
  p.el.style.left=sx.toFixed(1)+'px';p.el.style.top=sy.toFixed(1)+'px'
  p.el.style.opacity=u>.65?String(max(0,(1-u)/.35)):'1'
  p.el.style.transform=`translate(-50%,-50%) scale(${sc.toFixed(2)})`
 }
}

function resetCombatVisuals(){
 clearCasts();inferno.reset();plasma.reset();arsenal.reset();starfire.reset();nuclear.reset();relief.reset();atomic.reset();post.reset()
 resetPose();clearSparks();bursts.forEach(b=>b.life=0);tide.visible=false;horizon.visible=false;chargeLight.intensity=0
 show('clashHud',false);show('reticle',false);show('reticleCue',false)
 $('top').dataset.evolved='false';$('vitals').dataset.evolved='false'
 if(answers)answers.visible=false
}

function start(){
 launchQueued=false
 if(window.__menuReady)window.__menuReady.pendingStart=false
 $('start').removeAttribute('aria-busy')
 const sub=document.querySelector('#start .cta-sub');if(sub)sub.textContent='Press Enter · 90–150s Duel'
 if(mode==='result')try{
  const log=JSON.parse(localStorage.getItem('infernal-7-trials'))
  if(log?.length){log.at(-1).retry=true;localStorage.setItem('infernal-7-trials',JSON.stringify(log))}
 }catch{}
 hero.scale.setScalar(1);if(hero.parent!==scene)scene.add(hero);if(owl.parent!==scene)scene.add(owl);vesperRig.inner.visible=true
 zoomBlend=0;resetCombatVisuals();hudDelay=0;duelFrames=0
 setBoneVis(B.HeartMoon,true);setBoneVis(B.HeartSun,true)
 heart.visible=aura.visible=moonAura.visible=true
 launching=false
 popNodes.forEach(n=>{n.life=0;n.el.hidden=true})
 $('comboFeed').replaceChildren();lastComboKey='';$('flash').style.opacity='0'
 silence();g=fresh(route(),loadout());release();camInit=false
 rememberPose(g);acc=hit=shake=freeze=recoil=endTime=hitMarkTimer=0
 mode='play';last=performance.now();show('epilogue',false);audioStart()
 write('retry','Restart');panel()
 $('alias').value='';$('save').disabled=false;write('save','Save Record')
 write('clockSub',course()+' · '+loadoutLabel())
 document.activeElement?.blur?.()
}

function requestStart(){
 if(warmFailure){warmFailure=null;$('error').textContent=''}
 if(combatWarmed){start();return}
 launchQueued=true;$('start').setAttribute('aria-busy','true')
 const sub=document.querySelector('#start .cta-sub');if(sub)sub.textContent='Launching Duel…'
 if(booted&&!window.lab)tickBackgroundWarmup()
}

function title(){
 launchQueued=false;$('start').removeAttribute('aria-busy')
 const sub=document.querySelector('#start .cta-sub');if(sub)sub.textContent='Press Enter · 90–150s Duel'
 resetCombatVisuals();silence();mode='title';show('epilogue',false)
 popNodes.forEach(n=>{n.life=0;n.el.hidden=true})
 if(ac){mixSettings();musicLabel(true)}
 release();g=fresh(route(),loadout());hit=shake=0;panel()
 write('sub','Infernal Ascension')
}
function pause(){
 if(mode!=='play')return
 g.held=false;g.pauses++;mode='pause';release();silence();panel('pause','Paused')
}
function resume(){
 if(mode==='pause'){mode='play';audioStart()}
 panel();if(mode==='play')document.activeElement?.blur?.()
}
$('home').onclick=title;$('start').onclick=$('retry').onclick=requestStart;$('resume').onclick=resume
function skipFinale(){
 if(mode!=='ending'||!atomic.canSkip())return
 atomic.reset();post.reset();silence();audioStart();result()
}
$('finale-skip').onclick=e=>{e.stopPropagation();skipFinale()}
onblur=pause;document.onvisibilitychange=()=>{if(document.hidden)pause()}

onkeydown=e=>{
 if(!booted||restoring)return
 if(!$('modal').hidden&&e.key==='Tab'){
  const list=modalFocusables()
  if(list.length){
   const i=list.indexOf(document.activeElement)
   const next=e.shiftKey?(i<=0?list.length-1:i-1):(i===-1||i>=list.length-1?0:i+1)
   e.preventDefault();list[next].focus();return
  }
 }
 if(mode==='ending'&&atomic.canSkip()&&!e.repeat&&(e.code==='Space'||e.code==='Enter'||e.code==='Escape')){
  e.preventDefault();skipFinale();return
 }
 if(e.target.id==='alias'&&e.code==='Enter'&&!e.repeat){e.preventDefault();$('save').click();return}
 if(e.target.tagName==='INPUT'&&e.code!=='Escape')return
 if(e.code==='Escape'&&!e.repeat){if(mode==='play')pause();else if(mode==='pause'||mode==='title')resume();return}
 if(e.code==='Enter'&&!e.repeat&&(mode==='result'||(mode==='title'&&$('modal').hidden))&&e.target.tagName!=='BUTTON'){
  e.preventDefault();requestStart();return
 }
 if(mode==='play'&&(e.code==='Tab'||e.code==='KeyF')&&!e.repeat){
  e.preventDefault();g.tracking=!g.tracking;g.notice=g.tracking?'VESPER LOCK-ON':'FREE AERIAL FLIGHT';g.note=1.4;return
 }
 if(mode==='play'&&kbMap[e.code]){
  e.preventDefault()
  const act=kbMap[e.code]
  if(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','KeyJ'].includes(e.code))keys.mouse=false
  // Space and V both guard in Standard. Up and Down control altitude.
  if(accessible()&&e.repeat&&(e.code==='KeyE'||e.code==='Space'))return
  if(accessible()&&!e.repeat){
   if(e.code==='KeyE'){smartSpell();return}
   if(e.code==='Space'&&(g.ascensionGauge>=100||g.ascension>0)){keys.tapUlt=true;return}
  }
  keys[act]=true
  if(!e.repeat){
   if(act==='dash')keys.tapDash=true
   if(act==='fire')keys.tapFire=true
   if(act==='frost')keys.tapFrost=true
   if(act==='storm')keys.tapStorm=true
   if(act==='blade')keys.tapBlade=true
   if(act==='shield')keys.tapShield=true
   if(act==='void')keys.tapVoid=true
   if(act==='ult')keys.tapUlt=true
  }
 }
}
onkeyup=e=>{
 if(e.code==='Space'){keys.shield=false;return}
 if(kbMap[e.code])keys[kbMap[e.code]]=false
}
oncontextmenu=e=>e.preventDefault()

function steer(e){
 if(mode==='title'&&!$('motion').checked)titlePointer=e.clientX/innerWidth-.5
 if(mode!=='play')return
 keys.mouse=true
 keys.mx=limit((e.clientX/innerWidth-.5)*3.4,-1,1)
 keys.alt=limit((.90-e.clientY/innerHeight)*1.12,0,1)
 $('reticle').style.left=e.clientX+'px';$('reticle').style.top=e.clientY+'px'
}
onpointermove=steer
onmousedown=e=>{
 if(mode==='ending'&&atomic.canSkip()){e.preventDefault();skipFinale();return}
 if(mode!=='play')return
 steer(e)
 if(e.button===2){
  if(accessible()&&g.cd>0&&g.cdShield<=0){keys.shield=true;keys.tapShield=true}
  else{keys.dash=true;keys.tapDash=true}
 }
 if(e.button===0){keys.fire=true;keys.tapFire=true}
 if(e.button===1){
  e.preventDefault()
  if(accessible()){
   if(g.ascensionGauge>=100||g.ascension>0)keys.tapUlt=true
   else smartSpell()
  }else{keys.ult=true;keys.tapUlt=true}
 }
}
onmouseup=e=>{
 if(e.button===2){keys.dash=false;keys.shield=false}
 if(e.button===0)keys.fire=false
 if(e.button===1)keys.ult=false
}
onpointerdown=e=>{
 if(e.pointerType!=='touch')return
 if(mode==='ending'&&atomic.canSkip()){e.preventDefault();skipFinale();return}
 if(mode!=='play'||e.target!==renderer.domElement)return
 steer(e);keys.fire=true;keys.tapFire=true
}
onpointerup=onpointercancel=e=>{
 if(e.pointerType==='touch')keys.fire=false
}

function grade(){
 if(g.end!=='Victory')return g.boss<HP*.35?'C':'D'
 if(g.score>=124000)return 'SSS'
 if(g.score>=116000)return 'SS'
 if(g.score>=104000)return 'S'
 if(g.score>=88000)return 'A'
 return 'B'
}

function finish(){
 mode='ending';g.shots=[];g.wave=null;g.warn='';g.guard=0;endTime=clock;release()
 popNodes.forEach(n=>{n.life=0;n.el.hidden=true})
 if(ac)for(const {v} of Object.values(loopBeds))v.gain.setTargetAtTime(0,ac.currentTime,.22)
 write('epilogue',g.end==='Victory'?'And across the golden horizon, every meridian bell answered.':'The last meridian falls silent.')
 show('hud',false)
 if(g.end==='Victory'){
  show('epilogue',false)
  atomic.trigger(g)
 }else{
  atomic.reset()
  show('epilogue',true);wash()
 }
}

function result(){
 atomic.reset();post.reset()
 menuTone(true)
 show('epilogue',false);logTrial();mode='result'
 panel('result',g.end==='Victory'?'Divine Ascension':'The Hollow Eclipse')
 const gr=grade()
 const rank=1+scores.filter(s=>s.score>g.score).length
 write('resGrade',gr)
 write('sub',g.end==='Victory'?'VICTORY  ·  THE ABYSS SEALED':'DEFEAT  ·  '+g.cause)
 write('summary',g.score.toLocaleString()+' PTS  ·  RANK #'+rank+'  ·  '+course().toUpperCase())
 write('details',g.time.toFixed(1)+'s encounter · '+accuracy(g)+'% accuracy · '+loadoutLabel()+' loadout')
 $('resGrid').innerHTML=[
  ['Combos',g.combos],['Parries / Dodges',g.parries+' / '+g.perfect],['Staggers / Interrupts',g.staggers+' / '+g.interrupts],
  ['Ultimates',g.ultimates],['HP Remaining',g.hp+' HP'],['Finish Bonus','+'+g.bonus]
 ].map(([k,v])=>`<div class=res-stat><small>${k}</small><b>${v}</b></div>`).join('')
 const valid=g.pauses===0&&g.score>0&&g.damage>0
 $('save').disabled=!valid;show('alias',valid);show('save',valid)
 if(valid)$('alias').focus?.()
 if(!valid)$('details').textContent+=(g.pauses?' · Practice run (pause used)':' · Unranked')
 write('retry','Fly Again')
}
$('save').onclick=()=>{
 if(mode!=='result'||g.pauses||!g.damage||$('save').disabled)return
 const name=$('alias').value.trim().toUpperCase().replace(/[^A-Z0-9 _-]/g,'').slice(0,10)||'GUEST'
 const previous=scores.find(s=>s.name===name)?.score||0
 const before=scores.slice()
 scores.push({name,score:g.score,grade:grade(),date:new Date().toDateString()})
 scores.sort((a,b)=>b.score-a.score);scores.length=min(500,scores.length)
 if(!persist()){
  scores=before;drawBoard();write('save','Retry save');write('sub','Storage unavailable · score not saved');return
 }
 $('save').disabled=true;write('save','Saved')
 write('sub',name+'  ·  BEST '+max(previous,g.score).toLocaleString()+(previous?' ('+(g.score>=previous?'+':'')+(g.score-previous)+')':''))
}

// Pooled HDR spark particle instanced mesh
const particles=[],pool=[],sparks=new T.InstancedMesh(new T.OctahedronGeometry(1),lit(0xffffff,2.1),650),dummy=new T.Object3D()
sparks.frustumCulled=false;scene.add(sparks)
const freeSparks=Array.from({length:650},()=>({p:V(),v:V(),life:0,color:0}))
const sparkTip=V(),sparkColor=new T.Color()
function clearSparks(){while(particles.length)freeSparks.push(particles.pop());sparks.count=0;powerClash.visible=false}
function spray(pos,color,n,v){
 const budget=Number($('vfx').value)*[244,458,650][detailLevel]
 for(let i=0;i<n*budget/650&&particles.length<budget;i++){
  const a=freeSparks.pop()
  a.p.set(...pos);a.v.set(rand()-.5,rand()-.38,rand()-.5).multiplyScalar(v)
  a.life=.22+rand()*.52;a.color=color;particles.push(a)
 }
}

function projectToScreen(pos){
 _proj.set(...pos).project(camera)
 return [(_proj.x*.5+.5),(_proj.y*.5+.5)]
}

const impactLength={frostHit:.031,thunderfall:.043,voidRift:.017,beamTick:.014,clashWin:.046,
 convergence:.056,judgement:.069,perfect:.035,tempest:.045,win:.072}
function effect(e,pos,shot){
 relief.emit(e,pos)
 if(e==='bladeCancel'){poseBlade*=.18;return}
 if(e==='quickLink'){cue(e,0);return}
 if(e==='dash'||e==='shieldUp'){
  poseFrost*=.35;poseStorm*=.35;poseVoid*=.35;releasePose*=.36
 }
 const stage=shot?.stage
 if(stage){relief.emit('fracture',pos);starfire.breakSpear(pos,shot);if(stage>=3&&e!=='stone')nuclear.trigger('fracture',pos)}
 inferno.emit(e==='clashStart'?'convergence':e,pos);plasma.emit(e,pos);arsenal.emit(e,pos);nuclear.trigger(e,pos)
 if(stage&&e!=='stone'){
  const fourth=stage===4
  stagger=max(stagger,fourth?.36:.12)
  recoil=max(recoil,fourth?.4:.11)
  if(!$('motion').checked&&!$('flashes').checked)freeze=max(freeze,[0,.012,.016,.022,.036][stage])
  flashLight(pos,fourth?0xffab33:stage===3?0x8659ff:0x29baff,fourth?20:8,fourth?.26:.14)
 }
 if(e==='cast'||e==='heaven'||e==='perfectRend'){
  if(e!=='cast'){
   recoil=e==='heaven'?.34:.65;stagger=max(stagger,.32)
   shake=max(shake,.25)
   if(!$('motion').checked&&!$('flashes').checked)freeze=.023
   flashLight(pos,0xff7832,19,.24)
  }
  cue(e,limit(-g.bank,-1,1));return
 }
 const reduced=$('motion').checked||$('flashes').checked
 const [sx,sy]=projectToScreen(pos)
 if(!reduced&&impactLength[e])freeze=max(freeze,impactLength[e])
 if(e==='judgement'){recoil=.88;stagger=1;triggerSlash(pos,true);flashLight(pos,0xffdc80,24,.27);post.pulse('combo',sx,sy,reduced)}
 if(e==='hurt'){flinch=1;hit=1;shake=.55}
 if(e==='burst')releasePose=1
 if(e==='castFrost')poseFrost=1
 if(e==='thunderfall'){poseStorm=1;triggerThunder(pos);shake=max(shake,.62);post.pulse('shock',sx,sy,reduced)}
 if(e==='castBlade'||e==='phantomExec'){poseBlade=1;post.pulse('blade',sx,sy,reduced)}
 if(e==='bladeHit'||e==='bladeExecHit'){
  stagger=1;recoil=1;triggerSlash(pos,e==='bladeExecHit')
  flashLight(pos,e==='bladeExecHit'?0xffe484:0x64f4ff,32,.32)
  spawnShockRing(pos,e==='bladeExecHit'?0xffe07d:0x64f4ff,e==='bladeExecHit'?16:11,.42)
  shake=max(shake,e==='bladeExecHit'?.72:.48)
  if(!reduced)freeze=e==='bladeExecHit'?.058:.042
  post.pulse(e==='bladeExecHit'?'combo':'shock',sx,sy,reduced)
 }
 if(e==='shieldUp'){poseParry=.5;flashLight(pos,0xffe494,6,.24)}
 if(e==='parry'||e==='divineCounter'){
  poseParry=1;recoil=1;stagger=1
  flashLight(pos,0xffe488,36,.40);spawnShockRing(pos,0xffdf80,15,.46)
  shake=max(shake,.65);if(!reduced)freeze=.060
  post.pulse('accent',sx,sy,reduced);post.pulse('shock',sx,sy,reduced)
 }
 if(e==='dash'){
  triggerDash(pos,g.burstVector,false)
  flashLight(pos,0x38d8ff,18,.22);post.pulse('dash',sx,sy,reduced)
 }
 if(e==='perfect'){
  triggerDash(pos,g.burstVector,true)
  flashLight(pos,0xffd668,28,.32);post.pulse('dash',sx,sy,reduced);post.pulse('accent',sx,sy,reduced)
 }
 if(e==='bossEvadeTell')flashLight(pos,0xff9858,12,.18)
 if(e==='voidRift'){poseVoid=1;flashLight(pos,0xb866ff,26,.42);spawnShockRing(pos,0xb866ff,12,.45)}
 if(e==='clashStart'||e==='clashWin'||e==='clashLost'){
  const won=e==='clashWin',color=e==='clashLost'?0xff6945:0xffdf83
  flashLight(pos,color,won?42:25,.38);spawnShockRing(pos,color,won?16:10,.42)
  spray(pos,color,won?120:65,won?24:16);shake=max(shake,won?.55:.30)
  post.pulse(won?'combo':'accent',sx,sy,reduced)
 }
 if(e==='frostHit'){
  stagger=.6;flashLight(pos,0x80e6ff,24,.32);spawnShockRing(pos,0x88e6ff,10,.38)
  spray(pos,0x94ecff,65,20)
 }
 if(e==='shatterstorm'){
  stagger=1;recoil=1;flashLight(pos,0x96f0ff,42,.48);spawnShockRing(pos,0x80e8ff,18,.55)
  spray(pos,0x9ef4ff,140,28);spray(pos,0xc49eff,90,26)
  shake=max(shake,.78);if(!reduced)freeze=.062
  post.pulse('combo',sx,sy,reduced);post.pulse('accent',sx,sy,reduced)
 }
 if(e==='cosmicCollapse'){
  stagger=1;recoil=1;flashLight(pos,0xd078ff,46,.55);spawnShockRing(pos,0xd484ff,20,.60)
  spray(pos,0xc874ff,160,32);spray(pos,0xffd67a,100,26)
  shake=max(shake,.85);if(!reduced)freeze=.068
  post.pulse('combo',sx,sy,reduced);post.pulse('accent',sx,sy,reduced)
 }
 if(e==='stagger'){
  stagger=1.2;recoil=1;flashLight(pos,0x6cf8ff,42,.5);spawnShockRing(pos,0x76f8ff,19,.56)
  shake=max(shake,.72);if(!reduced)freeze=.055
  post.pulse('combo',sx,sy,reduced)
 }
 if(e==='ascendStart'){
  // Clean dark-sky Seraphim Sovereign Evolution reveal (ZERO white-screen washout blob!)
  flashLight(pos,0xffd872,18,.48)
  spray(pos,0xffe284,180,28);shake=.82;if(!reduced)freeze=.060
  post.pulse('ultimate',.5,.5,reduced)
 }
 if(e==='beamStart'){
  shake=max(shake,.78);flashLight(pos,0xffe898,42,.55);triggerThunder(focus(g),false);post.pulse('ultimate',sx,sy,reduced)
 }
 if(e==='bossChannel'||e==='impact'||(e==='tell'&&(g.warn==='apocalypse'||g.warn==='cataclysm'))){
  triggerThunder(core(g),true)
 }
 if(e==='nova'||e==='break'){stagger=1;recoil=1;if(!reduced)freeze=.048;spawnShockRing(pos,0xffd472,14,.46)}
 if(e==='phase'){triggerThunder(core(g),true);shake=.82;post.pulse('ultimate',.5,.45,reduced)}
 if(e==='tempest'||e==='sync'||e==='break'||e==='nova')detonate(e,pos)
 if(e==='crit'||e==='hit'||e==='nova'||e==='frostHit'||e==='bladeHit'||e==='bladeExecHit'||e==='thunderfall'||e==='shatterstorm'||e==='cosmicCollapse'||e==='break'||e==='stagger'){
  hitMarkTimer=.18
  hitMarkKind=['break','stagger','shatterstorm','cosmicCollapse','bladeExecHit'].includes(e)?'break':e==='hit'?'normal':'crit'
 }
 if(e==='crit')recoil=max(recoil,.26)
 cue(e,limit(((pos[0]-g.x)*cos(g.heading)-(pos[2]-g.z)*sin(g.heading))/12,-1,1))
 if(e==='nova'||e==='win')shake=max(shake,.62)
 if(!stage&&!['cast','shieldUp','dash'].includes(e)){
  const col=e==='frostHit'||e==='castFrost'?0x8ce8ff:e==='thunderfall'?0xc6a0ff:e==='voidRift'?0xc870ff:['hurt','strike','hit','win'].includes(e)?0xffa244:0x78f8ff
  const cnt=e==='win'?420:e==='break'||e==='impact'?190:e==='nova'||e==='phase'?130:18
  spray(pos,col,cnt,e==='win'?36:e==='impact'?28:15)
 }
}

// Volumetric 3D FBM Molten-Obsidian Wave Wall (charred dark cracks + razor molten-gold danger lip; Vesper stays readable!)
const tideMat=new T.ShaderMaterial({
 transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false,
 uniforms:{uTime:{value:0},uAlpha:{value:.48}},
 vertexShader:`varying vec2 vUv;varying vec3 vN,vV,vP;
 void main(){vUv=uv;vP=position;vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}`,
 fragmentShader:`varying vec2 vUv;varying vec3 vN,vV,vP;uniform float uTime,uAlpha;
 ${vfxFbmGLSL}
 void main(){
  float ang=atan(vP.z,vP.x);
  float n=vfbm(vec3(cos(ang)*5.5,vUv.y*5.-uTime*4.5,sin(ang)*5.5+uTime*2.2));
  float lip=exp(-pow((vUv.y-.94)/.045,2.))+exp(-pow((vUv.y-.06)/.045,2.));
  float mid=smoothstep(.46,.82,n);
  vec3 dark=vec3(.04,.012,.06);
  vec3 fireC=vec3(1.25,.22,.05);
  vec3 goldC=vec3(1.85,1.08,.36);
  vec3 col=mix(dark,fireC,mid)+goldC*lip*.92;
  float a=clamp((mid*.34+lip*.78)*uAlpha,0.,.76);
  gl_FragColor=vec4(col,a);
 }`
})
const tide=group(scene),band=new T.Mesh(new T.CylinderGeometry(1,1,1,64,1,true),tideMat)
tide.add(band)
const edge=ring(tide,fire,1,.0032);edge.rotation.x=PI/2
const rim=edge.clone();rim.material=sun;tide.add(rim)

// Monumental Power Collision Sphere (Boiling Celestial Solar Core vs Volcanic Obsidian-Magma Core + Shock Plane!)
const powerClash=group(scene)
const clashCoreMat=new T.ShaderMaterial({
 toneMapped:false,uniforms:{uTime:{value:0},uPress:{value:.5}},
 vertexShader:`varying vec3 vP,vN,vV;uniform float uTime;
 ${vfxFbmGLSL}
 void main(){
  float d=vfbm(normal*3.6+vec3(uTime*3.2,-uTime*2.4,uTime*1.8));
  vec3 pos=position*(1.+(d-.44)*.36);
  vP=normal;vec4 mv=modelViewMatrix*vec4(pos,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);
  gl_Position=projectionMatrix*mv;
 }`,
 fragmentShader:`varying vec3 vP,vN,vV;uniform float uTime,uPress;
 ${vfxFbmGLSL}
 void main(){
  float n=vfbm(vP*4.4+vec3(uTime*2.8,-uTime*3.6,0.));
  float fres=pow(clamp(1.-abs(dot(normalize(vN),normalize(vV))),0.,1.),1.9);
  float side=smoothstep(-.18,.18,vP.z+(uPress-.5)*.8);
  vec3 linnCol=mix(vec3(.22,1.15,2.35),vec3(2.85,2.15,.85),n);
  vec3 vespCol=mix(vec3(.08,.02,.12),vec3(2.45,.34,.06),smoothstep(.25,.75,n));
  float seam=exp(-pow((vP.z+(uPress-.5)*.8)/.12,2.));
  vec3 col=mix(vespCol,linnCol,side)+vec3(3.0,2.85,2.35)*seam*1.1+vec3(2.4,1.9,1.2)*fres*.65;
  gl_FragColor=vec4(col,1.);
 }`
})
const clashCore=new T.Mesh(new T.SphereGeometry(1.45,32,22),clashCoreMat);powerClash.add(clashCore)
const clashGold=new T.Mesh(getGlbGeo(GLB.vfx,'VFX_SolarCrown')||new T.TorusGeometry(1.9,.06,8,48),lit(0xffe07d,1.85));clashGold.scale.setScalar(1.45);powerClash.add(clashGold)
const clashRed=new T.Mesh(getGlbGeo(GLB.vfx,'VFX_DemonClawSlash')||new T.TorusGeometry(2.2,.08,8,48),lit(0xff4218,1.85));clashRed.scale.setScalar(1.75);powerClash.add(clashRed)
const clashWave=new T.Mesh(new T.RingGeometry(.5,3.8,48,1),new T.ShaderMaterial({
 transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,toneMapped:false,
 uniforms:{uTime:{value:0}},
 vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 vUv;uniform float uTime;
 void main(){
  float r=length((vUv-.5)*2.);float a=atan(vUv.y-.5,vUv.x-.5);
  float wave=exp(-pow((r-.78)/.16,2.))*(.65+.35*sin(a*18.+uTime*16.));
  vec3 col=mix(vec3(.45,1.65,2.55),vec3(2.65,1.25,.35),sin(a*3.+uTime*4.)*.5+.5);
  gl_FragColor=vec4(col,wave*.85);
 }`
}))
powerClash.add(clashWave)
powerClash.visible=false

// Distinct 3D projectile pool (Starfire spear, Glacial crystal spear, Solar Nova lance, Meteor comet, Enemy barb)
function createProjMesh(){return new T.Object3D()}

function effects(dt,g){
 powerClash.visible=!!g.clash
 if(g.clash){
  powerClash.position.set(...g.clash.p)
  clashCoreMat.uniforms.uTime.value=clock
  clashCoreMat.uniforms.uPress.value=g.clash.pressure
  clashWave.material.uniforms.uTime.value=clock
  clashCore.scale.setScalar(.95+g.clash.pressure*.52+.08*sin(clock*14))
  clashGold.rotation.set(clock*1.9,clock*2.2,0)
  clashRed.rotation.set(clock*-1.4,.7,clock*1.8)
  clashWave.quaternion.copy(camera.quaternion)
 }
 for(let i=0;i<g.shots.length;i++){
  const b=g.shots[i]
  if(!pool[i])pool.push(createProjMesh())
  const m=pool[i]
  m.position.set(...b.p)
  if(b.fromX!==undefined)m.position.lerp(_proj.set(b.fromX,b.fromY,b.fromZ),1-acc/step)
  m.lookAt(_proj.set(...b.v).add(m.position))
 }
 tide.visible=!!g.wave
 if(g.wave){
  const w=g.wave,h=w.type==='ring'?1.35:w.type==='low'?w.y:60-w.y
  tide.position.set(w.x,w.type==='ring'?g.y+1:w.type==='low'?w.y*.5:w.y+h*.5,w.z)
  tideMat.uniforms.uTime.value=clock
  tideMat.uniforms.uAlpha.value=w.type==='ring'?.62:.78
  band.scale.set(w.r,h,w.r);edge.scale.setScalar(w.r);rim.scale.setScalar(w.r)
  edge.position.y=h/2;rim.position.y=-h/2
 }

 let count=0
 for(let i=particles.length-1;i>=0;i--){
  const a=particles[i];a.life-=dt
  if(a.life<=0||count>=650){freeSparks.push(a);particles[i]=particles[particles.length-1];particles.pop();continue}
  a.p.addScaledVector(a.v,dt);a.v.y-=6.5*dt
  sparkTip.copy(a.p).add(a.v)
  dummy.position.copy(a.p);dummy.scale.set(.09,.09,.54).multiplyScalar(a.life);dummy.lookAt(sparkTip);dummy.updateMatrix()
  sparks.setMatrixAt(count,dummy.matrix);sparks.setColorAt(count++,sparkColor.setHex(a.color))
 }
 sparks.count=count;sparks.instanceMatrix.needsUpdate=true;if(sparks.instanceColor)sparks.instanceColor.needsUpdate=true
}

function updateSlot(id,cd,maxCd,prime=false,active=false){
 const el=$(id);if(!el)return
 const ready=cd<=0
 const state=+ready+2*(prime&&ready)+4*!!active
 if(el._state!==state){el._state=state;el.dataset.ready=String(ready);el.dataset.prime=String(prime&&ready);el.dataset.active=String(active)}
 const mask=el.querySelector('.skill-cd-mask'),num=el.querySelector('.skill-cd-num')
 if(mask)mask.style.transform=`scaleY(${ready?0:limit(cd/maxCd,0,1).toFixed(3)})`
 if(num){const label=ready?'':cd.toFixed(1);if(num.textContent!==label)num.textContent=label}
}

function hud(){
 const mouse=g.first===null||keys.mouse
 show('clashHud',!!g.clash)
 if(g.clash){
  const value=Math.round(g.clash.pressure*100)
  $('clashFill').style.transform='scaleX('+(value/100)+')'
  $('clashBar').setAttribute('aria-valuenow',String(value))
 }
 show('reticle',!!keys.mouse)
 if(hitMarkTimer>0)$('reticle').dataset.hit=hitMarkKind
 else delete $('reticle').dataset.hit
 // Concise contextual combo whisper right below reticle
 const ez=accessible()
 let cue=''
 if(g.beamTime>0)cue=g.judged?'MERIDIAN BREAK':'MATCH HEIGHT · '+g.focusPulses+'/4'
 else if(g.ascension>0&&g.beamTime<=0&&g.ascension<5.5)cue=(ez?'SPACE/R':'R')+' · SOLAR JUDGEMENT'
 else if(g.ascensionGauge>=100&&g.ascension<=0)cue=(ez?'SPACE/R':'R')+' · ASCEND!'
 else if(g.channel>0&&g.cdStorm<=0)cue='E · INTERRUPT!'
 else if(g.frosted>0&&g.cdStorm<=0)cue='E · SHATTERSTORM!'
 else if(g.voidRift&&g.cdStorm<=0)cue='E · COSMIC COLLAPSE!'
 else if(g.dashPrime>0&&g.cdBlade<=0)cue=(ez?'E':'SHIFT')+' · PHANTOM EXEC!'
 else if(g.counterReady>0)cue=(ez?'E':(g.cdBlade<=0?'SHIFT':'E'))+' · DIVINE COUNTER!'
 else if(g.mana>=99.99)cue='RELEASE LMB · NOVA!'
 else if(g.beat===3&&g.beatWindow>0)cue='TAP · HEAVENBREAKER'
 show('reticleCue',!!cue&&!!keys.mouse)
 if(cue)write('reticleCue',cue+(g.linkTime>0&&/SHATTERSTORM|COLLAPSE/.test(cue)?' · QUICK LINK':''))

 // Drain simulation popup queue into 3D-projected floating damage numbers
 while(g.popQueue.length){
  const item=g.popQueue.shift()
  spawnPopup(item.text,item.pos,item.kind)
 }

 // Encounter Clock (MM:SS tabular)
 const left=Math.max(0,Math.ceil(150-g.time))
 const mm=String(Math.floor(left/60)).padStart(2,'0'),ss=String(left%60).padStart(2,'0')
 write('clock',mm+':'+ss)

 // Boss Crown Bar, Stagger, Evolution State & Active Status Chips
 write('phase',['I · Abyss Awakens','II · Worldbreaker Evolved','III · Archfiend Apocalypse'][g.phase])
 const bEpi=document.querySelector('#top .boss-epithet')
 if(bEpi)bEpi.textContent=['The Abyssal God','Worldbreaker Awakened','Archfiend Evolved'][g.phase]
 $('top').dataset.evolved=String(g.phase>=1)
 const vName=document.querySelector('#vitals .vital-name')
 if(vName)vName.textContent=(g.ascension>0||g.beamTime>0)?'LINN · SERAPHIM SOVEREIGN':'LINN · SERAPH BEARER'
 $('vitals').dataset.evolved=String(g.ascension>0||g.beamTime>0)
 const bossPct=limit(g.boss*100/HP,0,100).toFixed(2)+'%'
 $('boss').style.width=bossPct;$('bossGhost').style.width=bossPct
 const stEl=$('staggerFill')
 stEl.style.width=(g.staggered>0?(g.staggered/3.6*100):g.stagger).toFixed(1)+'%'
 stEl.dataset.broken=String(g.staggered>0)

 const chips=[]
 if(g.channel>0&&g.cdStorm<=0)chips.push('<span class="state-chip interrupt">! INTERRUPT · PRESS E</span>')
 if(g.staggered>0)chips.push('<span class="state-chip exposed">* STAGGERED · HEART EXPOSED</span>')
 else if(g.weak>0||g.opening>0)chips.push('<span class="state-chip exposed">* HEART EXPOSED</span>')
 if(g.frosted>0)chips.push('<span class="state-chip frost">* FROSTED · E FOR SHATTERSTORM</span>')
 if(g.voidBound>0)chips.push('<span class="state-chip void">* VOID-BOUND · NOVA/E COLLAPSE</span>')
 if(g.mirror>0)chips.push(ez?'<span class="state-chip">AEGIS WARD · USE E OR NOVA</span>':'<span class="state-chip">AEGIS WARD · USE Q/SHIFT/NOVA</span>')
 if(g.evadeWarning>0)chips.push('<span class="state-chip">VESPER PREPARES TO EVADE</span>')
 if(g.seals>0)chips.push(`<span class="state-chip">${g.seals} WING ${g.seals>1?'SEALS':'SEAL'}</span>`)
 const chipHtml=chips.join('')
 if($('bossStates').dataset.h!==chipHtml){$('bossStates').dataset.h=chipHtml;$('bossStates').innerHTML=chipHtml}

 // Style Rank & Combo Cluster (Top Right)
 write('points',g.score.toLocaleString())
 const [rLet,rName,rMult]=styleRank(g.stylePts)
 write('multLine','×'+rMult.toFixed(1)+' RESONANCE')
 write('rankLetter',rLet);write('rankName',rName)
 $('rankBadge').dataset.rank=rLet
 const rankProg=limit((g.stylePts%30)/30,0,1)
 $('rankArc').style.strokeDashoffset=String((175.9*(1-(rLet==='SSS'?1:rankProg))).toFixed(1))
 write('comboCounter',g.hitCombo>=2?g.hitCombo+' HITS':'')
 const cKey=g.comboLog.map(c=>c.at+c.label).join('|')
 if(cKey!==lastComboKey){
  lastComboKey=cKey
  $('comboFeed').innerHTML=g.comboLog.slice(0,3).map(c=>`<div class="combo-toast ${c.el}">${c.label}</div>`).join('')
 }

 // Linn Vitals & Aether
 write('life',g.hp+' HP')
 $('health').style.width=g.hp+'%';$('healthGhost').style.width=g.hp+'%'
 $('mana').style.width=g.mana+'%';$('mana').dataset.full=String(g.mana>=99.99)
 write('spellState',g.mana>=99.99?(g.sync?'SUNSTRIKE READY':'RELEASE NOVA!'):'NOVA '+Math.floor(g.mana)+'%')
 const spd=Math.round(Math.hypot(g.vx,g.vy,g.vz))
 const windEl=$('wind')
 windEl.dataset.surge=String(g.wind>0||g.ascension>0)
 write('wind',g.ascension>0?'DIVINE ASCENSION · '+g.ascension.toFixed(1)+'S':g.wind>0?'TAILWIND '+Math.ceil(g.wind)+'S · '+spd+' M/S':spd+' M/S · '+(g.tracking?'VESPER LOCK':'FREE FLIGHT'))

 // Celestial Arsenal Skill Slots & Smart Combo Prime Highlights
 const incoming=!!(g.wave&&!g.wave.passed&&g.wave.gap/g.wave.rate<.75)||!!g.lock||g.warn==='ring'||g.warn==='fan'
 updateSlot('slot-star',0,1,g.mana>=99.99||g.counterReady>0,g.held)
 updateSlot('slot-dash',g.cd,g.ascension?.72:1.35,incoming,g.dash>0)
 updateSlot('slot-frost',g.cdFrost,8.5*(g.loadout===1?.78:1),g.mirror>0||!!g.voidRift,poseFrost>.2)
 updateSlot('slot-storm',g.cdStorm,9.5*(g.loadout===1?.78:1),g.frosted>0||!!g.voidRift||g.channel>0||g.counterReady>0,poseStorm>.2)
 updateSlot('slot-blade',g.cdBlade,8.8,g.dashPrime>0||g.mirror>0,g.lunge>0)
 updateSlot('slot-aegis',g.cdShield,4.2,incoming,g.shield>0)
 updateSlot('slot-void',g.cdVoid,13.5,g.phase>=1&&!g.voidRift,!!g.voidRift)

 // Divine Ascension Ultimate Medallion
 const ultSlot=$('ultSlot')
 const ultReady=g.ascensionGauge>=100||g.ascension>0
 ultSlot.dataset.ready=String(g.ascensionGauge>=100&&g.ascension<=0)
 ultSlot.dataset.active=String(g.ascension>0||g.beamTime>0)
 const ultFrac=g.ascension>0?g.ascension/7.5:g.ascensionGauge/100
 $('ultArc').style.strokeDashoffset=String((226.2*(1-limit(ultFrac,0,1))).toFixed(1))
 write('ultPct',g.ascension>0?g.ascension.toFixed(1)+'s':g.ascensionGauge>=100?'READY':Math.floor(g.ascensionGauge)+'%')

 // Contextual Tactical Callout (only shown for real threats/combos/climax — zero bloat!)
 const hint=g.wave?.type||g.warn
 let msg={
  claw:'TALON RAKE · LEAVE THE MARK',
  dive:'SKYFALL · DODGE THE MARK',
  breath:'INFERNAL BREATH · STRAFE OUT OF THE CONE',
  meteors:'DEMONIC STORM · LEAVE THE MARKS',
  gravity:'GRAVITY WELL · DASH OUTWARD',
  apocalypse:'APOCALYPSE · SPREAD OUT THEN PARRY',
  fan:'HELLFIRE · STRAFE OR PARRY (SPACE)',
  low:'LOW TIDE · FLY UP',
  high:'HIGH TIDE · DIVE DOWN',
  ring:'MERIDIAN RING · DASH (RMB) OR PARRY (SPACE)',
  cataclysm:'ECLIPSE CATACLYSM · '+(g.cdStorm<=0?'PRESS E TO INTERRUPT':g.mana>=99.99?'RELEASE NOVA TO INTERRUPT':'DASH OR PARRY THE WAVE'),
  mirror:accessible()?'AEGIS WARD · USE E OR NOVA':'AEGIS WARD · PIERCE WITH Q / SHIFT / NOVA'
 }[hint]
 if((hint==='low'&&g.y+1>=(g.phase?19:8.5))||(hint==='high'&&g.y+1<(g.phase?19:8.5)))msg=''
 const urgent=(g.danger&&!g.danger.active&&g.next<.4)||(g.wave?.type==='ring'&&!g.wave.passed&&g.wave.gap/g.wave.rate<.35)||g.channel>0
 if(g.wave?.type==='ring'&&urgent)msg=g.cdShield>0&&g.cd>0?'WAVE INCOMING':g.cdShield>0?'DASH (RMB) THROUGH THE WAVE':g.cd>0?'PARRY (SPACE) NOW!':'PARRY (SPACE) OR DASH (RMB) NOW!'
 if(g.wave?.passed)msg=''
 if(g.channel>0)msg='ECLIPSE CATACLYSM · '+(g.cdStorm<=0?'PRESS E TO INTERRUPT':g.mana>=99.99?'RELEASE NOVA TO INTERRUPT':'DASH OR PARRY THE WAVE')
 if(g.lock)msg=(g.phase===0?'ABYSSAL CLAW':'SKYFALL DIVE')+' · ESCAPE OR PARRY'
 const ultKey=accessible()?'SPACE':'R'
 if(!msg&&g.ascension>0&&g.beamTime<=0&&g.ascension<5.5)msg='PRESS '+ultKey+' TO UNLEASH SOLAR JUDGEMENT BEAM!'
 msg=msg||(g.note>0?g.notice:g.ascensionGauge>=100&&g.ascension<=0?'DIVINE ASCENSION READY — PRESS '+ultKey+'!':g.time<3.2&&!g.held?(accessible()?'MOVE MOUSE TO FLY · HOLD LMB FOR STARFIRE · E FOR SMART SPELL':'MOVE MOUSE TO FLY · HOLD LMB FOR STARFIRE · Q/E FOR COMBOS'):'')
 if(keys.mouse===false&&!accessible())msg=msg.replaceAll('SPACE','V').replaceAll('RMB','K')
 if(g.finish)msg=g.held||g.finish<.35?'RELEASE · HEART UNBOUND':'CLICK TO SEAL THE ABYSS · '+Math.ceil(8-g.finish)+'S'
 show('prompt',!!msg);write('tip',msg)
 $('prompt').dataset.now=String(!!urgent||!!g.finish||g.ascensionGauge>=100)
 show('meter',!!g.finish||!!g.warn||!!g.wave||g.channel>0)
 $('meter').style.transform='scaleX('+limit(g.finish?1-g.finish/8:g.channel>0?g.channel/g.channelMax:g.wave?g.wave.gap/g.wave.rate:g.next/1.48,0,1)+')'
}

// Draw only between consecutive physics samples. State for hits and inputs remains authoritative.
const descending='pulseArm dash lunge dive windup next shield beamTime ascension'.split(' ')
const waveSample={},prior={},view={},smoothKeys='x y z heading facing pitch bank bx bz bossY yaw roll age time vx vy vz range'.split(' ')
function rememberPose(state){
 for(const key of smoothKeys)prior[key]=state[key]
 for(const key of descending)prior[key]=state[key]
 prior.wave=state.wave;prior.radius=state.wave?.r
 for(const shot of state.shots){shot.fromX=shot.p[0];shot.fromY=shot.p[1];shot.fromZ=shot.p[2]}
}
function renderState(){
 if(mode!=='play'||g.finish)return g
 Object.assign(view,g)
 const f=acc/step
 for(const key of smoothKeys)view[key]=prior[key]+(g[key]-prior[key])*f
 for(const key of descending)if(prior[key]>=g[key]&&g[key]>0)view[key]=prior[key]+(g[key]-prior[key])*f
 if(g.wave&&g.wave===prior.wave){
  view.wave=Object.assign(waveSample,g.wave)
  view.wave.r=prior.radius+(g.wave.r-prior.radius)*f
 }
 return view
}
function render(dt,g=renderState()){
 renderer.info.reset()
 const intro=mode==='title',reduced=$('motion').checked
 if(intro){shore(dt);if(ac&&$('listen').dataset.started==='yes')score('title');return}
 const dying=g.end==='Victory'&&atomic.isActive()
 if(g.end){
  if(g.end==='Victory'){
   if(atomic.isActive()&&atomic.state.time>=3.35){score('return');show('epilogue',true)}
   else if(!dying){score('return');shore(dt,true);return}
  }else{
   score('loss')
  }
 }
 const speed=min(1,Math.hypot(g.vx,g.vy,g.vz)/22)
 if(!dying){
  owl.position.set(g.bx,g.bossY,g.bz)
  owl.visible=true;owl.scale.setScalar(1+vesperEvoBlend*.12);owl.rotation.order='YXZ'
  owl.rotation.y=g.yaw;owl.rotation.z=g.roll+(g.evade>0?g.evadeDir*.20*sin(PI*(1-g.evade/.72)):0)
  recoil=max(0,recoil-dt*2.6)
  owl.rotation.x=-recoil*.20+.29*sin(g.dive*tau/1.55)+(g.staggered>0?.22:0)
  hero.position.set(g.x,g.y+.02,g.z)
  hero.rotation.set(g.pitch-speed*.21,g.heading+wrap(g.facing-g.heading)*(1-castBlend)**2,g.bank,'YXZ')
 }else{
  owl.visible=true;owl.rotation.order='YXZ'
 }

 const eclipse=intro?0:g.phase
 key.color.set([0xffe5b8,0xaad8f4,0xff965e][eclipse])
 rimKey.color.set([0x76dcff,0x64e2ff,0xff7440][eclipse])
 scene.fog.color.set([0xebc6a8,0x3a6e8a,0x14152e][eclipse])

 if(!g.end&&g.route){
  const frost=g.route===1
  key.color.lerp(new T.Color(frost?0x9ebfff:0xff8960),.62)
  rimKey.color.set(frost?0x66edff:0xffb345)
  scene.fog.color.lerp(new T.Color(frost?0x435d8a:0xb35450),g.phase===0?.80:.24)
 }
 const prof=window.measure&&window.profileSamples,poseStart=prof&&performance.now()
 pose(clock,g,g.y>.1||dying,!!keys.fire&&!dying,dying?0:speed,dt)
 const poseCost=prof&&performance.now()-poseStart
 hero.visible=!intro
 if(!dying){
  chase(g,dt,speed,reduced)
  const ascZoom=g.ascension>0?5:g.beamTime>0?7:0
  zoomBlend+=((reduced?0:ascZoom-1.75*recoil)-zoomBlend)*(1-Math.exp(-dt*9))
  const fov=58+(reduced?0:4*sin(PI*g.transition/2.4)+g.dash*14-g.lunge*10-7*min(1,g.finish)+speed*4+zoomBlend)+max(0,19-g.range)*1.3
  if(abs(camera.fov-fov)>.01){camera.fov=fov;camera.updateProjectionMatrix()}
 }
 ascend(g,clock,speed)

 shake=max(0,shake-dt*(dying?1.05:1.9));hit=max(0,hit-2.4*dt);hitMarkTimer=max(0,hitMarkTimer-dt)
 $('flash').style.opacity=$('flashes').checked?'0':String(hit*.64)

 atmosphere(g,clock,dt);weather(clock);valley(clock);regalia(clock,g,speed,intro)
 const effectsStart=prof&&performance.now()
 effects(dt,g);updateVFX(dt,clock,g);inferno.update(g,clock,dt);plasma.update(g,clock,dt);arsenal.update(g,clock,dt);nuclear.update(dt,clock,g);relief.update(g,clock,dt)
 if(dying){
  atomic.update(dt,clock,g)
  atomic.updateCamera(g,dt,reduced)
 }
 if(prof)window.costs=[poseCost,performance.now()-effectsStart]
 singingBell(g,clock)
 updatePopups(dt)
 if(mode==='play'){
  hudDelay-=dt
  if(hudDelay<=0||g.finish||g.popQueue.length){hud();story(g);hudDelay=.024}
  music(g,speed)
 }
 post.setGrade(g.phase,g.ascension>0||g.beamTime>0?1:0,false)
 // Defer heavy 2048px PCFShadowMap first pass past the opening 4 frames so duel entry is instant.
 key.shadow.intensity=duelFrames<4?0:detailLevel===2?1:detailLevel===1&&!g.phase?limit((5-g.y)*.44,0,1):0
 renderer.shadowMap.needsUpdate=key.shadow.needsUpdate=key.shadow.intensity>0
 if(mode==='play')duelFrames++
 post.render(scene,camera,dt)
}

let last=performance.now()
function loop(now){
 if(restoring){requestAnimationFrame(loop);return}
 adaptQuality((now-last)/1000)
 const rawDt=limit((now-last)/1000,0,.1);last=now
 if(mode!=='pause'){
  // Contact hold affects the boss pose only. Flight, controls and camera never stop.
  freeze=max(0,freeze-rawDt)
  const dt=rawDt
  clock+=dt
   if(mode==='play'){
    acc+=dt;keys.sensitivity=$('response').value/100;keys.cameraSpeed=$('sens').value/100
    while(acc>=step){
     const kStep={
      ...keys,
      dash:keys.dash||keys.tapDash,fire:keys.fire||keys.tapFire,
      frost:keys.frost||keys.tapFrost,storm:keys.storm||keys.tapStorm,
      blade:keys.blade||keys.tapBlade,shield:keys.shield||keys.tapShield,
      void:keys.void||keys.tapVoid,ult:keys.ult||keys.tapUlt
     }
     rememberPose(g);tick(g,kStep,effect)
     keys.tapDash=keys.tapFire=keys.tapFrost=keys.tapStorm=keys.tapBlade=keys.tapShield=keys.tapVoid=keys.tapUlt=false
     acc-=step
     if(g.end){finish();break}
    }
   }
   if(mode==='ending'&&(g.end==='Victory'?atomic.isDone():clock-endTime>1.55))result()
   if(!(mode==='title'&&launchQueued&&!combatWarmed))render(dt)
   if(!combatWarmed&&!window.lab)tickBackgroundWarmup()
   if(mode==='play'&&g.phase>=2&&!atomicWarmed)kickAtomicCompileAsync()
 }
 requestAnimationFrame(loop)
}

// Pre-allocate 24 projectile meshes and warm combat shaders purely asynchronously in the background.
// Zero synchronous compile stalls on boot or Start click!
for(let i=0;i<24;i++){const m=createProjMesh();m.visible=false;pool.push(m)}
sparks.setColorAt(0,new T.Color(0xffffff));sparks.setColorAt(1,new T.Color(0x78f8ff))
if(sparks.instanceColor)sparks.instanceColor.needsUpdate=true

let combatWarmed=false,atomicWarmed=false,atomicWarmInFlight=false,atomicWarmFailed=false,duelFrames=0
const warmQueue=[],warmSeen=new Set(),texQueue=[],texSeen=new Set(),deferredProps=[]
let warmInFlight=false,warmFailure=null,shadowWarmed=false,warmTimer=0
function collectTextures(roots){
 const keys=['map','normalMap','roughnessMap','metalnessMap','emissiveMap','aoMap','alphaMap','envMap']
 for(const r of roots){
  if(!r)continue
  r.traverse(o=>{
   const mats=Array.isArray(o.material)?o.material:o.material?[o.material]:[]
   for(const m of mats)for(const k of keys){
    const tx=m[k]
    if(tx&&tx.isTexture&&!texSeen.has(tx.uuid)){texSeen.add(tx.uuid);texQueue.push(tx)}
   }
  })
 }
}
function collectCompileItems(roots,out,tag=''){
 for(const r of roots){
  if(!r)continue
  r.traverse(o=>{
   if(!o.material||!o.geometry)return
   const id=compileItemKey(o,tag)
   if(!warmSeen.has(id)){warmSeen.add(id);out.push(o)}
  })
 }
}
function compileItemKey(o,tag=''){
 const material=Array.isArray(o.material)?o.material.map(m=>m.uuid).join(','):o.material.uuid
 const attrs=Object.keys(o.geometry.attributes).sort().join(',')
 const morphs=Object.entries(o.geometry.morphAttributes||{}).sort(([a],[b])=>a.localeCompare(b)).map(([k,v])=>k+':'+v.length).join(',')
 return [tag,material,o.type,!!o.isInstancedMesh,!!o.instanceColor,!!o.morphTexture,!!o.isBatchedMesh,!!o.isSkinnedMesh,attrs,morphs].join('|')
}
function queueRemainingSceneWarmup(){
 if(warmQueue.length||combatWarmed)return
 const all=[]
 // Unified light signature means hero & owl programs compiled in haven are already valid in scene!
 for(const extra of [hero,owl]){
  extra.traverse(o=>{
   if(!o.material||!o.geometry)return
   const id=compileItemKey(o,'U-')
   if(!warmSeen.has(id)){warmSeen.add(id);all.push(o)}
  })
 }
 scene.traverse(o=>{
  if(!o.material||!o.geometry)return
  // Keep Atomic Finale deferred strictly to Phase 3 so startup stays minimal!
  let p=o;while(p){if(p===atomic.root)return;p=p.parent}
  const id=compileItemKey(o,'U-')
  if(!warmSeen.has(id)){warmSeen.add(id);all.push(o)}
 })
 warmQueue.push(...all)
 collectTextures([hero,owl,scene])
 if(!warmQueue.length&&!texQueue.length)combatWarmed=true
}
function failBackgroundWarmup(error){
 warmFailure=error?.message||String(error);launchQueued=false
 if(window.__menuReady)window.__menuReady.pendingStart=false
 $('start').removeAttribute('aria-busy')
 const sub=document.querySelector('#start .cta-sub');if(sub)sub.textContent='Warmup failed · press to retry'
 $('error').textContent='Graphics warmup failed · '+warmFailure+' · press Take Flight to retry'
}
// Trickle-compile remaining combat shaders & pre-upload textures asynchronously.
function tickBackgroundWarmup(){
 if(combatWarmed||warmInFlight||warmFailure)return
 // Keep hidden/occluded queued launches progressing even when Chromium throttles rAF.
 if(launchQueued&&document.hidden&&typeof setTimeout==='function'&&!warmTimer){
  warmTimer=setTimeout(()=>{warmTimer=0;if(launchQueued&&!combatWarmed)tickBackgroundWarmup()},16)
 }
 // Reveal any Frame-1 deferred distant background props smoothly once we pass Frame 2 of gameplay or idle menu.
 if(((mode==='play'&&duelFrames>=2)||(mode==='title'&&!launchQueued&&!warmQueue.length&&!texQueue.length))&&deferredProps.length){
  const reveal=deferredProps.splice(0,3)
  for(const o of reveal)o.visible=true
  if(mode==='title'&&!launchQueued)return
 }
 if(warmQueue.length){
  // Keep idle menu at 3 items/frame; when player is actively waiting on Launch, submit all remaining shaders in parallel across ANGLE worker threads.
  const stepCount=launchQueued?warmQueue.length:mode==='title'?3:2
  const slice=warmQueue.splice(0,stepCount)
  const batch=new T.Group();batch.children=slice
  const failed=error=>{
   renderer.setRenderTarget(null);warmInFlight=false;warmQueue.unshift(...slice);failBackgroundWarmup(error)
  }
  warmInFlight=true
  try{
   const prevTarget=renderer.getRenderTarget?renderer.getRenderTarget():null
   renderer.setRenderTarget(post.hdrRT)
   if(renderer.compileAsync){
    const pending=renderer.compileAsync(batch,camera,scene)
    renderer.setRenderTarget(prevTarget)
    pending.then(()=>{
     warmInFlight=false
     if(launchQueued&&!combatWarmed)tickBackgroundWarmup()
    },failed)
    return
   }
   renderer.compile(batch,camera,scene);renderer.setRenderTarget(prevTarget);warmInFlight=false
  }catch(error){failed(error)}
  return
 }
 if(texQueue.length){
  const batch=texQueue.splice(0,launchQueued?texQueue.length:mode==='title'?3:2)
  try{
   if(!renderer.initTexture)throw Error('Texture upload unavailable')
   for(const tx of batch)renderer.initTexture(tx)
  }catch(error){texQueue.unshift(...batch);failBackgroundWarmup(error);return}
  if(!launchQueued)return
 }
 while(deferredProps.length)deferredProps.pop().visible=true
 // Pre-warm shadow-map depth shaders & D3D11 PSOs once before duel entry so Frame 1 & Frame 5 never hitch.
 if(!shadowWarmed&&renderer.render&&typeof key!=='undefined'){
  shadowWarmed=true
  const prevTarget=renderer.getRenderTarget?renderer.getRenderTarget():null
  const prevInt=key.shadow.intensity
  try{
   key.shadow.intensity=1;renderer.shadowMap.needsUpdate=key.shadow.needsUpdate=true
   renderer.setRenderTarget(post.hdrRT);renderer.render(scene,camera)
  }finally{
   key.shadow.intensity=prevInt;renderer.shadowMap.needsUpdate=key.shadow.needsUpdate=false
   renderer.setRenderTarget(prevTarget)
  }
  return
 }
 combatWarmed=true
 if(launchQueued)start()
}
function kickAtomicCompileAsync(){
 if(atomicWarmed||atomicWarmInFlight||atomicWarmFailed||window.lab||!renderer.compileAsync)return
 atomicWarmInFlight=true
 const target=renderer.getRenderTarget()
 const failed=error=>{atomicWarmInFlight=false;atomicWarmFailed=true;console.warn('Finale shader warmup failed',error)}
 try{
  renderer.setRenderTarget(post.hdrRT)
  const pending=renderer.compileAsync(atomic.root,camera,scene)
  renderer.setRenderTarget(target)
  pending.then(()=>{atomicWarmInFlight=false;atomicWarmed=true},failed)
 }catch(error){renderer.setRenderTarget(target);failed(error)}
}
async function compileCritical(stage,roots,abortOnStart){
 renderer.setRenderTarget(post.hdrRT)
 const list=[]
 collectCompileItems(roots,list,'U-')
 let completed=0
 try{
  const stepSz=renderer.compileAsync?(abortOnStart?4:10):4
  for(let i=0;i<list.length;i+=stepSz){
   if(abortOnStart&&window.__menuReady?.pendingStart)return false
   const sub=new T.Group();sub.children=list.slice(i,i+stepSz)
   if(renderer.compileAsync)await renderer.compileAsync(sub,camera,stage)
   else renderer.compile(sub,camera,stage)
   completed=min(i+stepSz,list.length)
   if(abortOnStart||!renderer.compileAsync)await breathe()
  }
  return true
 }finally{
  for(let i=completed;i<list.length;i++)warmSeen.delete(compileItemKey(list[i],'U-'))
  renderer.setRenderTarget(null)
 }
}
let restoring=false,booted=false
renderer.domElement.addEventListener('webglcontextlost',e=>{
 e.preventDefault();restoring=true;pause()
 $('error').textContent='Graphics interrupted · waiting for WebGL recovery'
})
renderer.domElement.addEventListener('webglcontextrestored',()=>{
 try{
  renderer.info.autoReset=false;key.shadow.needsUpdate=true;resize()
  restoring=false;last=performance.now();$('error').textContent=''
 }catch(err){$('error').textContent=err.message}
})
async function boot(){
 prepareClips()
 await post.prime()
 const early=window.__menuReady||{pendingStart:false,pendingSound:false,openPanel:''}
 // Unified single-scene boot: compile ONLY critical menu/duel roots once — ZERO duplicate `haven` scene!
 const criticalRoots=[hero,owl,sky,floor,marble]
 for(const bg of [outer,pillars,causeway,roost,bluff,temple,arcades,sunken,godRays,dust,...falls]){
  if(bg&&bg.visible){bg.visible=false;deferredProps.push(bg)}
 }
 scene.add(hero,owl);hero.scale.setScalar(1)
 if(!early.pendingStart){
  camera.position.set(0,4.35,30.4);camera.lookAt(0,5.4,-5)
  // Reveal sanctuary horizon BEFORE async compileCritical so zero synchronous shader link happens on shore(0)!
  for(const bg of [outer,temple,godRays,...falls])if(bg)bg.visible=true
  await compileCritical(scene,[...criticalRoots,outer,temple,godRays,falls[0]],true)
  if(!window.__menuReady?.pendingStart)shore(0)
 }else{
  camera.position.set(0,11,34);camera.lookAt(0,10,0)
  // Early Start already requested: skip serialized critical batches so queueRemainingSceneWarmup compiles all shaders in one parallel ANGLE pass!
  for(const bg of [outer,temple,godRays,...falls])if(bg)bg.visible=true
 }
 queueRemainingSceneWarmup()
 renderer.domElement.classList.add('live')
 $('veil').classList.add('ready3d')
 window.__clearEarlyMenu?.()
 syncCtrlUI($('ctrlMode').value);db='infernal-7-'+route();scores=loadBoard();drawBoard()
 booted=true
 window.trialMetrics=()=>[g.phase,g.transition,g.finish,particles.length,notes.length,renderer.info.render.calls,renderer.info.render.triangles,renderer.info.render.frame]
 window.readTrial=()=>({mode,...structuredClone(g),atomic:atomic.snapshot(),mantle:relief.stats(),evolution:{linn:linnEvoBlend,vesper:vesperEvoBlend},controls:Number($('ctrlMode').value),facets:inferno.count(),programs:renderer.info.programs.length,calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,resources:{...renderer.info.memory},antialiasSamples:post.samples(),impactHold:freeze,audio:ac?.state,voices:notes.length,particles:particles.length,menuReady:window.__menuReady,combatWarmed})
 if(early.pendingStart){
  title();requestStart()
 }else{
  title()
  if(early.openPanel){
   const titles={records:'Flight Records',options:'Options',manual:'Celestial Arsenal'}
   panel(early.openPanel,titles[early.openPanel]||'')
   if(early.openPanel==='records')drawBoard()
  }
  if(early.pendingSound){audioStart();musicLabel(true)}
 }
 last=performance.now()
 requestAnimationFrame(loop)
}
boot().catch(e=>{$('error').textContent=e.stack||e.message})

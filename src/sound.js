// AETHERBOUND V7 Adaptive Score & Layered Elemental Audio Engine.
// Dedicated magic-bus limiter ahead of master glue compressor so rapid casts never pump music/ambience.
let ac,master,returnGain,compress,magicLimiter,scoreBeat=0,scoreClock=0,phrase='',take=0,lastStep=-1,boosting=false,ready=false
const library={},bus={},notes=[],loopBeds={},kit=['music','environment','flight','body','magic','boss','interface','cinema']
const lastClipAt={},busActive={music:0,environment:0,flight:0,body:0,magic:0,boss:0,interface:0,cinema:0}
const rapidGap={flint0:.048,flint1:.048,flint2:.048,flint3:.048,split0:.055,split1:.055,split2:.055,split3:.055,wing:.09,wingfall:.14,bellows:.16,shock:.065,thud:.055,bladeSlash:.06}
const dbGain=d=>10**(d/20)

function mixSettings(){
 if(!master)return
 master.gain.value=mode==='pause'?0:Number($('volume').value)/100
 for(const name of kit){
  const scale=name==='music'?Number($('mix').value)/80:$('soft').checked&&['boss','magic','cinema','flight'].includes(name)?.60:1
  bus[name].gain.setTargetAtTime(scale*dbGain(({music:-3.5,body:-3,environment:-4.5})[name]||0),ac.currentTime,.024)
 }
}
$('mix').oninput=$('soft').onchange=mixSettings

// Prepare offline PCM asynchronously in tiny priority chunks so opening boot is never stalled.
const priorityClips=['wind','falls','chain','rush','roar','thud','gullet','vesperHurt','vesperUltCharge','wing','rise','lyre','chime','shock','bell','alto','choir','bass','hollow','felt']
let clipsReady=false
function decodeClip(name,data){
 const bytes=Uint8Array.fromBase64?Uint8Array.fromBase64(data):Uint8Array.from(atob(data),ch=>ch.charCodeAt(0))
 const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength)
 const buffer=library[name]=new AudioBuffer({numberOfChannels:1,length:bytes.length/2,sampleRate:24000})
 const samples=buffer.getChannelData(0)
 for(let j=0;j<samples.length;j++)samples[j]=view.getInt16(2*j,true)/32768
}
function attachLoopBeds(){
 if(!ac)return
 for(const name of ['wind','falls']){
  if(loopBeds[name]||!library[name])continue
  const src=ac.createBufferSource(),v=ac.createGain(),p=ac.createStereoPanner(),filter=ac.createBiquadFilter()
  src.buffer=library[name];src.loop=true;filter.type='lowpass';filter.frequency.value=1300
  v.gain.value=0;src.connect(filter).connect(v).connect(p).connect(bus[name==='wind'?'flight':'environment'])
  src.start();loopBeds[name]={src,v,p,filter}
 }
}
function prepareClips(){
 const p=GLB.audioPromise
 if(!p||clipsReady)return
 p.then(async bank=>{
  const ordered=[...priorityClips.filter(k=>k in bank),...Object.keys(bank).filter(k=>!priorityClips.includes(k))]
  for(let i=0;i<ordered.length;i+=5){
   const end=min(ordered.length,i+5)
   for(let j=i;j<end;j++){const k=ordered[j];decodeClip(k,bank[k]);delete bank[k]}
   if(ac&&(!loopBeds.wind||!loopBeds.falls))attachLoopBeds()
   if(end<ordered.length)await new Promise(r=>setTimeout(r,0))
  }
  clipsReady=true
 }).catch(()=>{})
}
function audioStart(){
 if(!ac){
  ac=new AudioContext({latencyHint:'interactive'})
  master=ac.createGain()
  compress=ac.createDynamicsCompressor()
  Object.assign(compress.threshold,{value:-13});compress.knee.value=10;compress.ratio.value=8;compress.attack.value=.003;compress.release.value=.16
  master.connect(compress).connect(ac.destination)

  // Dedicated weapons/magic limiter so player spells stay punchy without ducking the mix!
  magicLimiter=ac.createDynamicsCompressor()
  Object.assign(magicLimiter.threshold,{value:-6.5});magicLimiter.knee.value=4;magicLimiter.ratio.value=16;magicLimiter.attack.value=.001;magicLimiter.release.value=.085
  magicLimiter.connect(master)

  const ir=ac.createBuffer(2,ac.sampleRate*1.85,ac.sampleRate),reverb=ac.createConvolver()
  for(let c=0;c<2;c++){
   const r=ir.getChannelData(c)
   for(let i=0;i<r.length;i++)r[i]=(Math.random()*2-1)*Math.exp(-6.0*i/r.length)*(i>1200+340*c?1:0)
  }
  reverb.buffer=ir
  returnGain=ac.createGain();returnGain.gain.value=.34
  reverb.connect(returnGain).connect(master)

  for(const name of kit){
   const trim=bus[name]=ac.createGain(),send=ac.createGain(),hp=ac.createBiquadFilter()
   hp.type='highpass';hp.frequency.value=({music:45,environment:90,flight:94,body:89,interface:180,magic:42})[name]||32
   if(name==='magic'||name==='boss'){
    // Gentle presence tamer prevents harsh upper-mid stacking during dense combo bursts while preserving sub/impact power.
    const tame=ac.createBiquadFilter();tame.type='peaking';tame.frequency.value=3200;tame.Q.value=1.1;tame.gain.value=-2.8
    trim.connect(hp).connect(tame).connect(name==='magic'?magicLimiter:master)
    tame.connect(send).connect(reverb)
   }else{
    trim.connect(hp).connect(master)
    hp.connect(send).connect(reverb)
   }
   send.gain.value=({music:.60,environment:.16,flight:.08,interface:.20,magic:.30})[name]||.44
  }
  attachLoopBeds()
 }
 attachLoopBeds()
 ac.resume().catch(()=>{})
 mixSettings()
}

function silence(){
 for(const src of notes.splice(0)){try{src.stop();src.disconnect()}catch{}}
 for(const k of kit)busActive[k]=0
 for(const k of Object.keys(lastClipAt))delete lastClipAt[k]
 if(master){
  master.gain.value=0
  for(const {v} of Object.values(loopBeds)){v.gain.cancelScheduledValues(ac.currentTime);v.gain.value=0}
  bus.music.gain.cancelScheduledValues(ac.currentTime)
 }
 phrase='';lastStep=-1;boosting=ready=false
}

function playTake(name,channel,gain,rate=1,x=0,when=0,length=0){
 if(!ac||!library[name]||(notes.length>=88&&channel!=='cinema'))return
 const t=max(ac.currentTime,when)
 const minGap=rapidGap[name]
 if(minGap&&channel!=='cinema'&&t-(lastClipAt[name]||-9)<minGap)return
 lastClipAt[name]=t
 // Soft polyphony gain taper on dense combat buses so stacked hits stay clear instead of crushing the compressor.
 const overlap=busActive[channel]||0
 const taper=(channel==='magic'||channel==='boss')&&overlap>=3?1/Math.sqrt(1+(overlap-2)*.36):1
 const amp=gain*taper
 const o=ac.createBufferSource(),v=ac.createGain(),p=ac.createStereoPanner()
 o.buffer=library[name];o.playbackRate.value=rate
 const duration=min(length||20,o.buffer.duration/rate)
 p.pan.value=limit(x,-1,1);v.gain.setValueAtTime(amp,t)
 if(length){
  const end=t+duration
  v.gain.setValueAtTime(amp,end-min(.24,duration*.33));v.gain.linearRampToValueAtTime(0,end)
 }
 o.connect(v).connect(p).connect(bus[channel]);notes.push(o);busActive[channel]=(busActive[channel]||0)+1
 o.onended=()=>{const i=notes.indexOf(o);if(i!==-1)notes.splice(i,1);busActive[channel]=max(0,(busActive[channel]||1)-1);o.disconnect();v.disconnect();p.disconnect()}
 o.start(t);o.stop(t+duration)
}

function duck(amount=.54){
 if(!ac)return
 const t=ac.currentTime,a=bus.music.gain,base=.66*$('mix').value/80
 a.cancelScheduledValues(t);a.setTargetAtTime(base*amount,t,.02)
 a.setTargetAtTime(base,t+.24,.32)
}

const pitchOf={felt:62,lyre:69,choir:57,pipe:69,bass:45,alto:57,bell:62,horn:50,chime:81}
function musicNote(kind,n,gain,t,pan=0,d=0,channel='music'){
 playTake(kind,channel,gain,2**((n-pitchOf[kind])/12),pan,t,d)
}

const melody=[
 [0,7,10,9,2,5],[7,2,5,4,-2,0],[3,7,12,10,5,3],[2,-2,0,7,5,2],
 [0,7,14,12,10,9],[5,9,12,16,14,12],[10,7,5,3,2,-2],[0,2,5,7,9,7]
]
const changes=[[50,53,57],[46,50,53],[41,48,53],[48,52,55],[43,46,50],[46,53,57],[48,55,58],[45,52,57]]

function arrange(state,n,t,d){
 const bar=Math.floor(n/12)%8,j=n%12,second=Math.floor(n/96)%2
 const pursuit=state==='pursuit',night=state==='eclipse',asc=state==='ascend'
 const still=['title','loss','return','opening','soar'].includes(state)
 const line=melody[bar],chord=changes[bar].slice()
 if(night&&bar%2===1)chord[0]-=1
 if(state==='return'||asc){chord[1]+=bar===0?1:0}
 if(state==='loss'){if(j===0)musicNote('felt',chord[0],.24,t);return}
 if(state==='heart'){
  if(j%4===0)musicNote('bell',62+[0,7,10][j/4],.26,t,0,1.26)
  if(j===0||j===7)playTake('drum','music',.30,.84,0,t)
  return
 }
 if(!j){
  musicNote('bass',chord[0]-12,.21,t,-.18,d*14)
  musicNote(night||asc?'horn':'alto',chord[2],.165,t,.40,d*13)
  musicNote('choir',chord[1]+12,asc?.24:.155,t+.06,-.35,d*14)
  if(night||pursuit||asc)musicNote('horn',chord[0],asc?.24:.19,t,.16,d*7)
  if(still||night)musicNote('felt',chord[0],.30,t,-.35)
 }
 if(j===6)musicNote('alto',chord[1],.145,t,-.18,d*7)
 if([0,3,5,6,9,11].includes(j)){
  const k=[0,3,5,6,9,11].indexOf(j)
  const midi=62+line[k]+((state==='return'||asc)&&line[k]===10?1:0)
  const lead=state==='title'||state==='opening'?'felt':asc?'choir':night?'horn':pursuit?'alto':'pipe'
  if(k<4||bar%2||pursuit||asc){
   musicNote(lead,midi-(night?12:0),lead==='felt'?.31:asc?.23:.185,t,.13,d*([4,3,1.6,4,2.4,1.5][k])+.06)
   if(second||state==='return'||night||asc)musicNote('lyre',midi+12,.115,t+.032,-.32)
  }
 }
 if((pursuit||night||asc||j%3===1)&&j%2===1)musicNote('lyre',chord[(j+bar)%3]+12,.15,t,-.46+.085*j,d*3.4)
 if(still)return
 if([0,6,9].includes(j)||(night||asc)&&[2,5,8,11].includes(j)){
  playTake('drum','music',j===0?.38:.24,j===0?.90:1.15,.08,t)
  if(night||pursuit||asc)musicNote('bass',chord[j%3],.28,t,-.48,d*1.65)
 }
 if((pursuit||night||asc)&&[3,5,10].includes(j))playTake('rim','music',.12,.94+.045*j,-.42,t)
 if(g.comboTimer>2&&g.hitCombo>9&&j%4===1)musicNote('lyre',j===1?62:69,.21,t,.4,.4)
 if(night&&j%6===0)playTake('gullet','music',.14,.68,-.4,t)
 if(g.hp<35&&j%3===2)playTake('thud','music',.24,.72,0,t)
}

function score(state){
 if(!ac)return
 const now=ac.currentTime
 if(state!==phrase){
  phrase=state;scoreBeat=0;scoreClock=now+.014
  returnGain.gain.setTargetAtTime(state==='ascend'?.56:state==='eclipse'?.52:state==='title'?.44:.32,now,.35)
 }
 const d=({title:.305,opening:.285,soar:.255,duel:.21,pursuit:.172,eclipse:.146,ascend:.138,heart:.212,return:.33,loss:.46})[state]||.21
 if(scoreClock<now-.16)scoreClock=now+.005
 while(scoreClock<now+.105){
  arrange(state,scoreBeat++,scoreClock,d)
  scoreClock+=d
 }
}

function music(g,speed){
 if(!ac)return
 const state=g.finish?'heart':g.ascension>0||g.beamTime>0?'ascend':g.phase===2?'eclipse':g.phase===1?'pursuit':!g.fired?'soar':'duel'
 score(state)
 const t=ac.currentTime,wind=loopBeds.wind,water=loopBeds.falls
 if(wind){
  wind.v.gain.setTargetAtTime(.006+.046*speed+.065*g.dash,t,.13)
  wind.p.pan.setTargetAtTime(-g.bank,t,.085)
  wind.filter.frequency.setTargetAtTime(490+1450*speed,t,.19)
 }
 if(water){
  const waterPos=_proj.copy(falls[0].position).applyMatrix4(camera.matrixWorldInverse)
  water.p.pan.value=limit(waterPos.x/68,-1,1)
  water.v.gain.setTargetAtTime(.022*min(1,44/max(1,waterPos.length())),t,.3)
 }
 if(g.held&&g.mana>=99.99&&!ready)cue('charged',.45)
 ready=g.mana>=99.99
 if((keys.boost||keys.brake)&&!boosting)cue(keys.boost?'dash':'brake',-g.bank)
 boosting=!!(keys.boost||keys.brake)
 const index=Math.floor((flap+PI/2)/tau)
 if(index!==lastStep){
  lastStep=index
  const v=.24*min(1,26/max(2,g.range))
  for(const side of [-1,1])playTake('wing','boss',v,1+.12*side,side*.6)
  playTake('wingfall','boss',v*1.1,.88+.11*g.phase)
  playTake('bellows','boss',v*.64,.86)
  if(speed>.7)playTake('cloak','body',.075,1.22,-g.bank)
 }
}

function cue(e,x){
 if(!ac)return
 const t=ac.currentTime,which=take++%4,jitter=.94+Math.random()*.12
 const play=(channel,name,amp,r=1,delay=0,p=x)=>playTake(name,channel,amp,r,p,t+delay)
 const bell=(n,amp,delay=0,p=x)=>musicNote('bell',n,amp,t+delay,p,0,'cinema')
 const far=limit(28/max(8,g.range),.52,1)

 // Sparse stereo transients follow the simulation's actual contacts.
 if(e==='quickLink'){play('magic','lyre',.16,1.48);play('magic','lyre',.14,1.98,.076);return}
 if(e==='judgement'){bell(62,.27);play('magic','bladeSlash',.33,.7);play('boss','thud',.28,.65,.09);return}
 if(e==='win'){play('cinema','bladeSlash',.26,.78,0);play('cinema','parryClang',.24,.92,.04);return}
 if(e==='strike'){
  const timbre={claw:'bladeSlash',dive:'wingfall',ring:'chain',fan:'flint2',low:'horn',high:'cry',gravity:'hollow',meteors:'thunder',cataclysm:'gullet',apocalypse:'infernum',breath:'bellows',mirror:'parryClang'}
  const source=timbre[g.previous]
  if(source)play('boss',source,.21*far,g.previous==='high'?1.51:g.previous==='low'?.72:.86,.03)
 }
 // Player primary & elemental spells (distinct acoustic signatures!)
 if(e==='cast'){
  const side=g.beat%2?.19:-.19
  play('magic','flint'+which,.108,1.34-.049*g.beat,0,side)
  if(g.beat>1)play('magic','chain',.058,1.64-.13*g.beat,g.castSpan*.38,-side)
  play('magic','rend'+g.beat,[0,.29,.26,.27,.34][g.beat],jitter*(g.ascension?1.16:1),g.castSpan*.32,side)
  return
 }
 if(e==='heaven'||e==='perfectRend'){
  play('magic','thud',.34*far,.8);play('magic','frostShatter',.21*far,.91)
  if(e==='perfectRend'){bell(74,.31);play('magic','bladeSlash',.32,.84)}
  return
 }
 if(e==='convergence'||e==='execution'||e==='tempest'){
  play('cinema','corona',.36,e==='execution'?.75:1.12)
  play('magic','shock',.32,.76);return
 }
 if(e==='eruption'){play('boss','roar',.32,1.22);play('boss','shock',.38,.69);return}
 if(e==='counterCast'){play('magic','parryClang',.34,1.15);play('magic','rush',.30,1.35);return}
 if(e==='castFrost'){play('magic','chime',.12,1.51,.06);play('magic','frostCast',.42,jitter);return}
 if(e==='frostHit'){play('magic','frostShatter',.38*far,jitter);return}
 if(e==='thunderfall'){play('magic','rim',.15,.72,.11);play('magic','thunderStrike',.52,jitter);duck(.62);return}
 if(e==='shatterstorm'){play('cinema','frostShatter',.55,1.08);play('magic','thunderStrike',.48,.92,.04);play('magic','atomicDetonate',.18,1.28,.02);bell(74,.26,.08);duck(.42);return}
 if(e==='castBlade'||e==='phantomExec'){play('magic','bladeSlash',e==='phantomExec'?.56:.44,e==='phantomExec'?1.18:jitter);return}
 if(e==='bladeHit'||e==='bladeExecHit'){play('magic','shock',e==='bladeExecHit'?.48:.34,1.25);play('magic','parryClang',.32,1.32);if(e==='bladeExecHit'){play('magic','atomicDetonate',.16,1.38,.02);bell(79,.24,.06)};return}
 if(e==='shieldUp'){for(const s of [-1,1])play('magic','wing',.14,1.34+.05*s,.02,s*.56);play('magic','shieldUp',.35,jitter);play('magic','rush',.21,1.56,.03,-.29);play('magic','chime',.12,1.27,.125,.29);return}
 if(e==='parry'||e==='divineCounter'){play('magic','wing',.21,1.14,.09);play('music','bell',.12,1.32,.24);play('cinema','parryClang',.58,e==='divineCounter'?1.12:1.0);play('magic','shock',.35,1.2,.02);duck(.44);return}
 if(e==='voidRift'){play('magic','hollow',.17,.79);play('magic','voidRift',.46,jitter);return}
 if(e==='clashStart'){play('cinema','corona',.32,.82);play('boss','shock',.32,.72);return}
 if(e==='clashPulse'){play('magic','flint'+which,.14,1.2+jitter*.12);return}
 if(e==='clashWin'){play('cinema','shock',.42,1.08);bell(74,.30,.03);duck(.55);return}
 if(e==='clashLost'){play('boss','thunder',.38,.8);play('body','thud',.28,.72);return}
 if(e==='bossEvadeTell'){play('boss','cry',.18,1.3);return}
 if(e==='bossEvade'){play('boss','wing',.22,.85);return}
 if(e==='cosmicCollapse'){play('cinema','cosmicImplode',.58,1.0);play('magic','atomicDetonate',.22,.92,.05);bell(50,.34,.22);duck(.38);return}
 if(e==='absorb'){play('magic','chime',.18,1.35*jitter);return}
 if(e==='stagger'){play('cinema','frostShatter',.50,.82);play('boss','vesperHurt',.44*far,g.phase===2?.88:1.0,.02);bell(69,.36,.05);duck(.45);return}
 if(e==='ultReady'){[62,69,74,81].forEach((n,i)=>musicNote('chime',n,.24,t+i*.065,-.3+i*.2,0,'interface'));return}
 if(e==='ascendStart'){duck(.28);play('cinema','wing',.32,.68,.04);play('magic','wind',.17,.86,.19);play('magic','chime',.13,.96,.44);play('cinema','corona',.38,1.0);play('cinema','ascendCall',.62,1.0);play('cinema','shock',.42,.82);return}
 if(e==='beamStart'){duck(.32);play('cinema','solarBeam',.56,1.0);play('cinema','thunderStrike',.36,.85);play('magic','atomicDetonate',.20,1.08,.03);return}
 if(e==='beamTick'){play('magic','flint'+which,.18,1.35*jitter);return}

 if(e==='crit'||e==='hit'){
  play('magic','frostShatter',.092*far,1.35*jitter)
  play('magic','thud',.13*far,jitter*(e==='crit'?1.52:1.12))
  if(e==='crit')play('magic','chime',.10*far,1.45*jitter)
  return
 }
 if(e==='tell'||e==='bossChannel'||e==='bossMirror'){
  // Authentic Vesper Abyssal Demon voice cues + subtle low dark brass war-horn tactical motifs (12 distinct tells, zero cute harp!)
  const pScale=g.phase===2?.88:g.phase===1?.94:1.0
  duck(.72)
  const call={low:[57,62,69],high:[69,62,57],fan:[62,62,65],claw:[74,69,62],breath:[50,57,62],ring:[57,69],meteors:[74,69,65,57],gravity:[45,52,45],apocalypse:[38,45,50,57],dive:[50,45,38],cataclysm:[45,50,57,62],mirror:[62,69]}[g.warn]||[]
  call.forEach((n,i)=>musicNote('horn',n-12,.14,t+.13*i,x,.48,'boss'))
  if(e==='bossChannel'||g.warn==='cataclysm'||g.warn==='apocalypse'){
   play('boss','vesperUltCharge',.52*far,pScale*jitter)
  }else if(g.warn==='breath'){
   play('boss','bellows',.46*far,pScale*jitter)
  }else if(g.warn==='gravity'||e==='bossMirror'){
   play('boss','hollow',.46*far,pScale*jitter)
   if(e==='bossMirror')bell(50,.22)
  }else if(g.warn==='claw'||g.warn==='dive'||g.warn==='fan'){
   play('boss','gullet',.42*far,pScale*(g.warn==='fan'?1.08:.96)*jitter)
  }else if(g.warn==='high'||g.warn==='meteors'){
   play('boss','cry',.40*far,pScale*jitter)
  }else{
   play('boss','answer',.38*far,pScale*jitter)
   if(g.warn==='ring')bell(50,.20)
  }
  return
 }
 if(e==='strike'||e==='impact'){
  play('boss','shock',.39*far,jitter);play('boss','rush',.28,1.24)
  if(e==='impact'){play('boss','thunder',.34,.92);play('boss','infernum',.50*far,g.phase===2?.92:1.0,.02)}
  return
 }
 if(e==='phase'){
  duck(.28);play('cinema','thunder',.46,.84);play('boss',g.phase===2?'infernum':'roar',.60,g.phase===2?.92:1.0)
  for(let j=0;j<4;j++)play('cinema','split'+j,.26,1.07-j*.11,.12*j,j*.55-.8)
  bell(g.phase===2?38:45,.42)
  return
 }
 if(e==='stone'||e==='break'){
  play('boss','split'+which,e==='break'?.42:.16,jitter)
  if(e==='break'){play('boss','vesperHurt',.46*far,g.phase===2?.90:1.02);play('boss','shock',.42,.85);bell(62,.34,.07);duck(.55)}
  return
 }
 if(e==='dash'||e==='brake'){
  if(e==='dash'){
   play('magic','shock',.24,1.62,0,x)
   play('magic','frostShatter',.13,1.76,.02,x)
   play('flight','wing',.16,1.43,.06,-x)
  }
  play('flight','rush',.38,e==='dash'?1.36:.82)
  play('body','cloak',.22,1.22);play('body','chain',.14,jitter)
  return
 }
 if(e==='hurt'){
  play('body','thud',.54,.70);play('body','chain',.25,.64);play('magic','split'+which,.22,.70,.05)
  return
 }
 if(e==='burst'){play('magic','bloom',.42,1.14);play('magic','rush',.36,1.40);duck(.68);return}
 if(e==='nova'){play('boss','shock',.35,jitter);play('magic','split'+which,.32,1.22);play('magic','atomicDetonate',.18,1.22,.02);return}
 if(e==='sync'||e==='tempest'){
  duck(.38);play('cinema','bloom',.40,e==='sync'?1.48:.78)
  ;[62,69,74,81].forEach((n,i)=>musicNote('lyre',n+12,.28,t+i*.062,-.5+i*.35,0,'magic'))
  return
 }
 if(['charged','graze','skim','perfect'].includes(e)){
  if(e==='perfect')play('cinema','shock',.34,1.32,0,x)
  if(e!=='charged')play('magic','rise',.24,1.82)
  ;[74,81,e==='perfect'?89:84].forEach((n,i)=>musicNote('chime',n,.24,t+.07*i,.25*i-.3,0,'magic'))
  return
 }
 if(e==='open'){duck(.4);bell(57,.46);play('boss','answer',.28,.92);return}
 if(e==='win'||e==='lose'){
  duck(.2);play('cinema',e==='win'?'vesperDefeat':'hollow',e==='win'?.38:.42,e==='win'?1.0:.86)
  play('cinema','bloom',.44,e==='win'?1.14:.66)
  ;(e==='win'?[62,69,74,78,81,86]:[50,48,45,38]).forEach((n,i)=>{
   if(e==='lose'||i<3)bell(n,.22,i*.24,i*.23-.6)
   else musicNote('felt',n-12,.40,t+i*.32,i*.23-.6,0,'cinema')
  })
  if(e==='win')for(const [i,n] of [66,69,74].entries())musicNote('choir',n,.26,t+.62+i*.17,i*.42-.42,2.6,'cinema')
 }
}

function menuTone(confirm=false){
 if(!window.readTrial||!ac||mode==='pause')return
 playTake('chain','interface',.065,1.28)
 playTake(confirm?'felt':'lyre','interface',confirm?.28:.16,confirm?1:1.5,.1)
}
document.addEventListener('pointerdown',()=>{
 if(!window.readTrial)return
 if(mode==='title'&&!ac)audioStart()
 if(mode==='title'||mode==='result')menuTone(true)
},true)
document.addEventListener('focusin',e=>{if(e.target.matches('button,select'))menuTone()})
document.addEventListener('pointerover',e=>{if(e.target.matches('button'))menuTone()})
function musicLabel(active){
 $('listen').dataset.started=active?'yes':'no'
 const label=active?'Silence Meridian':'Hear the Meridian'
 $('listen').querySelector('span').textContent=label;$('listen').setAttribute('aria-label',label)
}
$('listen').onclick=()=>{
 const enabled=$('listen').dataset.started==='yes'
 if(enabled)silence()
 else{audioStart();menuTone(true)}
 musicLabel(!enabled)
}
document.addEventListener('click',e=>{
 if(window.readTrial&&mode==='title'&&!e.target.closest('#listen')&&$('listen').dataset.started===undefined){
  audioStart();musicLabel(true)
 }
})

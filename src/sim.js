// AETHERBOUND V7 — Infernal Ascension Core Simulation.
// 7-ability Celestial Arsenal, 6 Elemental Combos, Stagger/Poise, Adaptive Boss AI,
// Style Rank (D -> SSS), and Interactive Divine Ascension Ultimate.
const step=1/120,inputWindow=.12,limit=(x,a,b)=>Math.max(a,Math.min(b,x)),HP=23300

function fresh(route=0,loadout=0){
 return {
  route,loadout,
  wind:0,slips:0,links:0,skimmed:0,skim:null,windPoints:0,lockedHeart:false,
  graze:0,intercept:false,volley:null,lock:null,seals:0,contacts:0,bump:0,
  tracking:true,x:0,z:24,heading:0,facing:0,pitch:0,bank:0,yaw:0,roll:0,age:0,range:24,
  sync:false,resonance:0,precision:0,releases:0,
  first:null,fired:0,hits:0,damage:0,combos:0,style:0,bonus:0,pauses:0,finish:0,
  lastDash:false,held:false,transition:0,dive:0,opening:0,previous:'',time:0,
  hp:100,boss:HP,phase:0,y:0,vx:0,vy:0,vz:0,mana:0,score:0,chain:1,
  perfect:0,parries:0,interrupts:0,staggers:0,ultimates:0,
  dash:0,cd:0,guard:0,weak:0,fire:0,next:3.8,pattern:0,warn:'',shots:[],wave:null,
  end:'',cause:'',bossY:9,bx:0,bz:0,notice:'',note:0,
  // V6 Celestial Arsenal state
  cdFrost:0,cdStorm:0,cdBlade:0,cdShield:0,cdVoid:0,
  shield:0,counterReady:0,dashPrime:0,lunge:0,lungeExec:false,lungeHit:false,
  frosted:0,voidBound:0,voidRift:null,stagger:0,staggered:0,
  mirror:0,channel:0,channelMax:2.5,
  pursuit:0,riposte:false,focusPulses:0,judged:false,linkTime:0,linkSpell:'',quickLinks:0,
  tactics:{high:0,low:0,far:0},clash:null,clashesWon:0,clashesLost:0,
  evade:0,evadeWarning:0,evadeCd:0,evadeDir:1,
  ascensionGauge:0,ascension:0,beamTime:0,beamTick:0,
  slowMo:0,starCount:0,beat:0,beatWindow:0,timed:false,beatsWon:0,beatBuffer:0,
  danger:null,windup:0,converged:false,beamSent:false,execute:false,castSpan:1,pulseArm:0,
  // Style Rank & Variety engine
  stylePts:0,hitCombo:0,comboTimer:0,lastSkill:'',repeatCount:0,
  comboLog:[],popQueue:[],
  // Input edge latches
  lastQ:false,lastE:false,lastBlade:false,lastShield:false,lastVoid:false,lastUlt:false,
  inputBuffer:{fire:0,dash:0,frost:0,storm:0,blade:0,shield:0,void:0}
 }
}

function accuracy(g){return Math.round(100*g.hits/Math.max(1,g.fired))}
function styleRank(pts){
 if(pts>=145)return ['SSS','CELESTIAL',4.5]
 if(pts>=115)return ['SS','SERAPHIC',3.8]
 if(pts>=88)return ['S','ASCENDANT',3.2]
 if(pts>=62)return ['A','RADIANT',2.5]
 if(pts>=38)return ['B','BRILLIANT',1.9]
 if(pts>=18)return ['C','RESONANT',1.4]
 return ['D','AWAKENED',1.0]
}

function decide(g){
 const n=g.pattern
 if(g.phase===0){
  if(n>0&&g.mana>=99&&g.previous!=='fan')return 'fan'
  return ['fan','claw','breath','ring',g.y>10?'high':'low','claw'][n%6]
 }
 if(g.phase===1&&n%4===1)return 'meteors'
 if(g.phase===2&&n%4===0)return 'gravity'
 if(g.phase>=1&&n>0&&n%4===2){
  if(g.previous!=='cataclysm'&&(g.phase===1||n%8===2))return 'cataclysm'
  if(g.phase===2)return 'apocalypse'
 }
 const alt=((Math.imul(n+31*g.phase+g.route*997,2654435761)>>>12)%7)
 if(g.riposte&&g.previous!=='fan')return 'fan'
 // Reactive AI: if player camps far spamming basic Starfire, raise Aegis Mirror!
 if(g.phase>=1&&g.repeatCount>=4&&g.lastSkill==='star'&&g.mirror<=0&&n%2===1&&g.previous!=='mirror')return 'mirror'
 if(n>1&&g.tactics.high>=2.8&&g.y>18&&g.previous!=='high')return 'high'
 if(n>1&&g.tactics.low>=2.8&&g.y<8&&g.previous!=='low')return 'low'
 if(n>1&&g.tactics.far>=3.5&&g.range>34&&g.previous!=='fan')return 'fan'
 if(g.phase===0){
  if(n>0&&n%3===1&&alt<3)return g.y>10?'high':'low'
  return ['fan','ring','low','fan','ring'][n%5]
 }
 if(g.phase===1){
  if(n%3===0)return 'ring'
  if(g.previous!=='fan'&&(g.range>34||alt>4))return 'fan'
  return n%3===1?(g.y>18?'high':'low'):'fan'
 }
 // Phase III Total Eclipse
 if(n%3===0)return 'dive'
 if(g.previous==='dive')return 'ring'
 if(n%3===1)return 'fan'
 return g.y>18?'high':'low'
}

function tick(g,k,event=()=>{}){
 if(g.end)return
 const dt=step,t=g.time+=dt
 const priorLunge=g.lunge,priorEvadeWarning=g.evadeWarning
 const cdRate=g.ascension>0?1.65:1.0
 const frostCdScale=g.loadout===1?.78:1.0
 const ascGainScale=g.loadout===2?1.30:1.0
 const novaScale=g.loadout===0?1.25:1.0
 const stormComboScale=g.loadout===1?1.20:1.0
 const voidScale=g.loadout===2?1.25:1.0

 // Decay timers
 for(const key of ['windup','pulseArm','beatWindow','beatBuffer','dash','cd','guard','weak','fire','note','transition','opening','dive','bump','wind','shield','counterReady','dashPrime','lunge','frosted','voidBound','staggered','mirror','slowMo','beamTime','beamTick','evade','evadeWarning','evadeCd','linkTime']){
  g[key]=Math.max(0,g[key]-dt)
 }
 // Boss action clock slows when Frosted or Staggered
 const bossDt=dt*(g.staggered>0?0:g.frosted>0?.78:1)
 g.next=Math.max(0,g.next-bossDt)
 for(const cdKey of ['cdFrost','cdStorm','cdBlade','cdShield','cdVoid']){
  g[cdKey]=Math.max(0,g[cdKey]-dt*cdRate)
 }
 if(g.ascension>0){
  g.ascension=Math.max(0,g.ascension-dt)
  if(g.ascension===0&&!g.beamSent&&g.beamTime<=0){
   // Finale Solar Judgement auto-trigger if player didn't manually fire it
   g.beamSent=true;g.beamTime=1.05;g.beamTick=0;event('beamStart',pilot(g))
  }
 }
 // Style rank decay (slow decay keeps momentum exhilarating without punishing dodges)
 if(g.comboTimer>0){
  g.comboTimer=Math.max(0,g.comboTimer-dt)
  if(g.comboTimer===0)g.hitCombo=0
 }
 g.stylePts=Math.max(0,g.stylePts-dt*(g.stylePts>90?4.6:2.6))
 const [, , mult]=styleRank(g.stylePts)
 g.chain=mult

 const notify=str=>{g.notice=str;g.note=1.25}
 // A precisely timed follow-up recovers part of the opener. The normal
 // elemental windows stay available to new players and the Booth controller.
 const primeLink=spell=>{g.linkSpell=spell;g.linkTime=.74}
 const resolveLink=()=>{
  if(!g.linkTime)return
  const slot=g.linkSpell==='ice'?'cdFrost':'cdVoid'
  g[slot]=Math.max(0,g[slot]-1.25)
  g.linkTime=0;g.quickLinks++;event('quickLink',focus(g))
 }
 const pushCombo=(label,pts,el='solar')=>{
  g.combos++;const v=award(pts)
  g.comboLog.unshift({label:label+' +'+v,el,at:t})
  if(g.comboLog.length>4)g.comboLog.length=4
  notify(label+'  ·  +'+v)
  g.popQueue.push({text:label,pos:focus(g).slice(),kind:'combo'})
  return v
 }
 function addStyle(skill,pts){
  const same=skill===g.lastSkill
  g.repeatCount=same?g.repeatCount+1:0
  g.lastSkill=skill
  const factor=same?(skill==='star'?.25:.45):1.15
  g.stylePts=Math.min(165,g.stylePts+pts*factor)
  g.hitCombo++;g.comboTimer=4.2
 }
 function gainAsc(amount){
  if(g.ascension>0||g.beamTime>0)return
  const before=g.ascensionGauge
  g.ascensionGauge=Math.min(100,g.ascensionGauge+amount*ascGainScale)
  if(before<100&&g.ascensionGauge>=100)event('ultReady',pilot(g))
 }
 function award(points){
  const value=Math.min(points,Math.max(0,Math.floor(g.damage*2.4+500)-g.style))
  g.score+=value;g.style+=value
  return value
 }
 function applyBossDamage(rawDmg,poise,pos,kind='normal',skillId='star',pierceMirror=false){
  if(g.boss<=1)return 0
  let dmg=rawDmg
  if(g.mirror>0&&!pierceMirror){
   dmg*=.28
   g.popQueue.push({text:'WARDED',pos:pos.slice(),kind:'immune'})
  }else if(g.mirror>0&&pierceMirror){
   g.mirror=0;g.weak=Math.max(g.weak,2.5)
   pushCombo('WARD SHATTER',320,'solar')
   event('break',pos)
  }
  const crit=g.staggered>0||g.weak>0||g.opening>0||kind==='crit'||kind==='combo'
  const multDmg=(g.staggered>0?1.52:crit?1.25:1)*(g.voidBound>0?1.14:1)*(g.seals?.50:1)
  dmg*=multDmg
  const floorCap=g.seals?HP*.29:kind==='nova'||kind==='combo'||kind==='ultimate'||g.boss>380?1:Math.min(g.boss,360)
  const dealt=Math.min(Math.max(0,g.boss-floorCap),dmg)
  if(g.lockedHeart&&(kind==='nova'||kind==='combo'||kind==='ultimate')){
   const fin=g.boss-1;g.boss=1;g.damage+=fin
   g.score+=Math.round(fin*g.chain);event('break',pos)
   return fin
  }
  g.boss-=dealt;g.damage+=dealt
  g.score+=Math.round(dealt*g.chain*(g.range<20?1.25:1))
  if(dealt>=1){
   g.popQueue.push({text:String(Math.round(dealt)),pos:pos.slice(),kind:crit||kind==='combo'||kind==='ultimate'?'crit':'normal'})
  }
  // Stagger / Poise accumulation
  if(g.staggered<=0&&poise>0){
   g.stagger=Math.min(100,g.stagger+poise*.24*(g.frosted>0?1.2:1))
   if(g.stagger>=100){
    g.stagger=0;g.staggered=3.4;g.weak=Math.max(g.weak,3.4);g.staggers++
    g.channel=0;g.warn='';if(!g.dive)g.lock=null
    if(g.danger&&!g.danger.active)g.danger=null
    pushCombo('STAGGER BREAK',460,'solar')
    gainAsc(4.5);addStyle('stagger',22)
    event('stagger',pos)
   }
  }
  return dealt
 }

 const attack=!!k.fire
 const pressed=attack&&!g.held,released=!attack&&g.held&&!k.cancel
 g.held=attack
 const pQ=!!k.frost&&!g.lastQ,pE=!!k.storm&&!g.lastE,pB=!!k.blade&&!g.lastBlade,pS=!!k.shield&&!g.lastShield,pV=!!k.void&&!g.lastVoid,pU=!!k.ult&&!g.lastUlt
 g.lastQ=!!k.frost;g.lastE=!!k.storm;g.lastBlade=!!k.blade;g.lastShield=!!k.shield;g.lastVoid=!!k.void;g.lastUlt=!!k.ult
 const buffered=g.inputBuffer
 if(pressed&&!g.clash)buffered.fire=t+inputWindow
 if(pQ)buffered.frost=t+inputWindow
 if(pE)buffered.storm=t+inputWindow
 if(pB)buffered.blade=t+inputWindow
 if(pS)buffered.shield=t+inputWindow
 if(pV)buffered.void=t+inputWindow

 if(g.first===null&&(attack||k.rise||k.left||k.right||k.dash||k.up||k.back||pQ||pE||pB||pS||pV||pU))g.first=t

 // Final Restoration Climax
 if(g.finish){
  g.finish+=dt
  if((pressed||pE||pU)&&g.finish>.35&&t<150&&g.finish<=8){
   g.boss=0;g.end='Victory'
   g.bonus=Math.round(35*(150-t)+g.hp*45+accuracy(g)*15+g.combos*240+g.parries*480+g.perfect*320+g.interrupts*350)
   g.score+=g.bonus;event('win',core(g))
  }else if(t>=150||g.finish>8){
   g.end='Defeat';g.cause='The Meridian fell silent — click to seal the Abyss';event('lose',pilot(g))
  }
  return
 }

 // Phase Transitions
 const phase=g.boss<=HP*.28?2:g.boss<=HP*.65?1:0
 if(phase!==g.phase){
  g.skim=null;g.phase=phase;g.age=0;g.seals=phase===1?2:0;g.transition=2.4;g.pattern=0
  g.lock=g.danger=null;g.dive=0;g.volley=null;g.clash=null;g.evade=g.evadeWarning=0;g.pursuit=0;g.riposte=false;g.linkTime=0
  if(phase===2){gainAsc(28);g.cdShield=0}g.warn='';g.channel=0;g.mirror=0;g.shots=g.shots.filter(b=>!b.enemy);g.wave=null;g.next=4.0
  notify(phase===1?'II · WORLDBREAKER — Break both Wing Seals!':'III · INFERNAL APOCALYPSE — Unleash everything!')
  event('phase',core(g))
 }

 if(priorEvadeWarning>0&&g.evadeWarning<=0&&g.phase&&!g.staggered&&!g.channel&&!g.transition){
  g.evade=.72;g.riposte=true;event('bossEvade',core(g))
 }
 flyVesper(g)
 const motion=travel(g,k,event)
 const p=pilot(g),c=core(g),dist=distance
 g.tactics.high=limit(g.tactics.high+dt*(g.y>18?1:-1.5),0,6)
 g.tactics.low=limit(g.tactics.low+dt*(g.y<8?1:-1.5),0,6)
 g.tactics.far=limit(g.tactics.far+dt*(g.range>34?1:-1.5),0,6)

 // Ruin Skim Tailwind (Phase II/III)
 if(g.phase&&g.age>2.8){
  if(g.skim){
   const o=ruins[g.skim.id],r=dist(p,[o.x,shardY(g,o),o.z])-o.r
   if(g.bump||motion<11||t-g.skim.at>1.12)g.skim=null
   else if(r>3.64){
    if(dist(g.skim.p,p)>5&&g.skim.min<2.96){
     g.skimmed|=1<<o.i;g.wind=6;g.slips++;g.mana=Math.min(100,g.mana+28);gainAsc(7)
     notify('RUIN SKIM · TAILWIND');event('skim',p)
    }
    g.skim=null
   }else g.skim.min=Math.min(r,g.skim.min)
  }else if(!g.bump&&motion>14&&g.y>2){
   const o=solid(g,p,3.54)
   if(o&&!(g.skimmed&(1<<o.i)))g.skim={id:o.i,at:t,min:4,p}
  }
 }

 const targetPos=focus(g)
 const vertical=Math.abs(targetPos[1]-p[1])
 const yawError=Math.abs(wrap(Math.atan2(p[0]-targetPos[0],p[2]-targetPos[2])-g.heading))
 g.aligned=vertical<3.8&&yawError<.44
 g.inSight=g.tracking||yawError<.65
 g.sync=g.aligned&&Math.cos(t*3.4)>.50
 const origin=[p[0]+.48*Math.cos(g.heading),p[1]+.38,p[2]-.48*Math.sin(g.heading)]

 function spawnShot(from,to,rate,enemy,opts={}){
  const d=dist(from,to)||1
  const wind=opts.kind==='star'?Math.round(g.castSpan*120*[0,.39,.39,.42,.46][opts.stage]):0
  g.shots.push({
   p:from.slice(),initialLife:opts.life||3.2,wind,draw:wind,
   v:to.map((x,i)=>(x-from[i])*rate/d),
   stage:opts.stage||0,timed:!!opts.timed,enemy,kind:opts.kind||'star',big:!!opts.big,surged:!!opts.surged,
   sync:!!opts.sync,precise:!!opts.precise,seal:g.seals,fast:motion>12&&g.y>.5,
   charged:!!opts.charged,guided:opts.guided!==undefined?opts.guided:true,life:opts.life||3.2
  })
 }

 // --- ABILITY 1 & 2: STARFIRE + CHARGED NOVA (LMB / J) ---
 const big=(released||k.burst)&&g.mana>=99.99
 if(pressed&&g.beat===3&&g.fire<.135&&g.beatWindow>0)g.beatBuffer=.15
 if(!g.clash&&(big||((attack||g.beatBuffer>0||buffered.fire>=t)&&g.fire<=0&&g.beamTime<=0))){
  buffered.fire=0
  g.fired++
  if(big){
   g.mana=0;g.releases++;g.beat=g.beatBuffer=0
   const surged=g.wind>0&&motion>11&&g.y>.4
   if(surged)g.wind=0
   g.fire=.42
   const tgt=g.inSight?targetPos.map((v,i)=>v+g.lead[i]*g.range/118):[p[0]-Math.sin(g.heading)*42,p[1]+g.pitch*35,p[2]-Math.cos(g.heading)*42]
   spawnShot(origin,tgt,108,false,{kind:'nova',big:true,surged,sync:g.sync,precise:g.aligned,charged:g.weak>0||g.opening>0||g.staggered>0,guided:g.inSight})
   if(g.phase>0&&g.evadeCd<=0&&!g.staggered&&!g.channel&&!g.transition){
    g.evadeWarning=.32;g.evadeCd=8;g.evadeDir=g.pattern%2?1:-1;event('bossEvadeTell',c)
   }
   addStyle('nova',14);gainAsc(2.6)
   event('burst',origin)
  }else{
   g.beat=g.beatWindow?g.beat%4+1:1
   g.timed=g.beat===4&&g.beatBuffer>0
   g.beatBuffer=0;g.beatWindow=.81
   g.fire=[0,.19,.215,.32,.39][g.beat]*(g.ascension>0?.76:1)
   g.starCount++;g.castSpan=g.pulseArm=g.fire
   if(g.timed){g.beatsWon++;g.mana=Math.min(100,g.mana+10);gainAsc(1.4);notify('HEAVENBREAKER · ON BEAT')}
   const tgt=g.inSight?targetPos.map((v,i)=>v+g.lead[i]*g.range/115):[p[0]-Math.sin(g.heading)*42,p[1]+g.pitch*35,p[2]-Math.cos(g.heading)*42]
   // Counter-ready turns Starfire into a golden Divine Counter lance!
   const isCounter=g.counterReady>0
   if(isCounter)g.counterReady=0
   const side=g.beat===2?-1:g.beat===4?0:1
   origin[0]+=(side-.48)*Math.cos(g.heading);origin[2]-=(side-.48)*Math.sin(g.heading)
   origin[1]+=[0,0,.34,1.48,.68][g.beat]
   spawnShot(origin,tgt,isCounter?126:[0,86,102,80,96][g.beat],false,{stage:g.beat,timed:g.timed,kind:isCounter?'counter':'star',guided:g.inSight,precise:g.aligned})
   // During Divine Ascension, every 2nd volley also unleashes twin homing Meteor Rain comets!
   if(g.ascension>0&&g.beat%2===0){
    for(const s of [-1,1]){
     const mFrom=[targetPos[0]+s*9,targetPos[1]+26,targetPos[2]-s*6]
     g.fired++;spawnShot(mFrom,targetPos,92,false,{kind:'meteor',guided:true,life:2.6})
    }
   }
   event(isCounter?'counterCast':'cast',origin)
  }
 }

 // --- ABILITY 3: GLACIAL LANCE (Q) ---
 if(buffered.frost>=t&&g.cdFrost<=0){
  buffered.frost=0
  g.cdFrost=8.5*frostCdScale;g.fired++
  const tgt=targetPos.map((v,i)=>v+g.lead[i]*g.range/130)
  spawnShot(origin,tgt,128,false,{kind:'frost',guided:true,precise:true})
  addStyle('frost',13);gainAsc(1.6)
  event('castFrost',origin)
 }

 // --- ABILITY 4: THUNDERFALL (E) ---
 if(buffered.storm>=t&&g.cdStorm<=0){
  buffered.storm=0
  g.cdStorm=9.5*frostCdScale;g.fired++;g.hits++
  const strikePos=focus(g).slice()
  let baseDmg=95,poise=22
  let comboFired=false
  // Interrupt Channeled Cataclysm!
  if(g.channel>0){
   g.channel=0;g.warn='';g.interrupts++
   pushCombo('CATACLYSM INTERRUPT',540,'storm')
   poise+=42;baseDmg+=95;gainAsc(4.2);comboFired=true
  }
  // Combo 1: SHATTERSTORM (Glacial Lance + Thunderfall)
  if(g.frosted>0){
   g.frosted=0;baseDmg+=115*stormComboScale;poise+=28
   pushCombo('SHATTERSTORM',500,'frost')
   gainAsc(3.2);comboFired=true;event('shatterstorm',strikePos)
  }
  // Combo 2: COSMIC COLLAPSE (Void Rift + Thunderfall)
  if(g.voidRift&&g.voidRift.life>0){
   const rp=g.voidRift.p.slice();g.voidRift=null;g.voidBound=0
   baseDmg+=125*voidScale;poise+=24
   pushCombo('COSMIC COLLAPSE',560,'void')
   gainAsc(3.6);comboFired=true;event('cosmicCollapse',rp)
   for(let i=0;i<4;i++){
    const a=i*Math.PI*2/4
    g.fired++;spawnShot([rp[0]+Math.cos(a)*4.5,rp[1]+2.4,rp[2]+Math.sin(a)*4.5],targetPos,88,false,{kind:'meteor',guided:true})
   }
  }
  // Combo 4: DIVINE COUNTER (Celestial Shield Parry + Thunderfall)
  if(g.counterReady>0){
   g.counterReady=0;baseDmg+=125*novaScale;poise+=28;g.weak=Math.max(g.weak,3.2)
   pushCombo('DIVINE COUNTER',560,'solar')
   gainAsc(4.0);comboFired=true;event('divineCounter',strikePos)
  }
  if(comboFired&&(g.linkSpell==='ice'&&!g.frosted||g.linkSpell==='void'&&!g.voidRift))resolveLink()
  if(comboFired&&g.ascension>0&&!g.converged){
   g.converged=true;g.guard=Math.max(g.guard,.8);baseDmg+=160;poise+=44
   pushCombo('CELESTIAL CONVERGENCE',720,'solar');event('convergence',strikePos)
  }
  if(g.seals&&comboFired){
   g.seals--;g.weak=3.2;event('break',strikePos);notify(g.seals?'WING SEAL SHATTERED · 1 LEFT':'BOTH WING SEALS BROKEN!')
  }
  applyBossDamage(baseDmg,poise,strikePos,comboFired?'combo':'crit','storm',true)
  addStyle('storm',comboFired?24:14);gainAsc(1.6)
  event('thunderfall',strikePos)
 }

 // --- ABILITY 5: ASTRAL BLADE (SHIFT) ---
 if(buffered.blade>=t&&g.cdBlade<=0){
  buffered.blade=0
  g.cdBlade=8.8;g.lunge=.34;g.lungeHit=false;g.guard=Math.max(g.guard,.36);g.fired++
  g.execute=g.counterReady>0
  if(g.execute)g.counterReady=0
  g.lungeExec=g.dashPrime>0||g.execute
  if(g.lungeExec)g.dashPrime=0
  event(g.lungeExec?'phantomExec':'castBlade',pilot(g))
 }
 if(g.lunge>0&&!g.lungeHit&&g.range<11.5){
  g.lungeHit=true;g.hits++
  const hitPos=focus(g).slice()
  const exec=g.lungeExec
  if(exec){
   pushCombo(g.execute?'DIVINE COUNTER':'PHANTOM EXECUTION',g.execute?620:480,'solar')
   if(g.execute){g.weak=3.8;g.cdShield=0;event('execution',hitPos)}
   gainAsc(3.2);addStyle('exec',26)
   if(g.seals){g.seals--;g.weak=3;event('break',hitPos)}
  }else{
   addStyle('blade',15);gainAsc(1.6)
  }
  applyBossDamage(g.execute?228*novaScale:exec?165:105,exec?36:24,hitPos,exec?'combo':'crit','blade',true)
  g.mana=Math.min(100,g.mana+(exec?32:18))
  event(exec?'bladeExecHit':'bladeHit',hitPos)
 }
 if(priorLunge>0&&g.lunge<=0&&!g.lungeHit){g.lungeHit=true;event('bladeMiss',p)}

 // --- ABILITY 6: CELESTIAL SHIELD (SPACE) ---
 if(buffered.shield>=t&&g.cdShield<=0){
  buffered.shield=0
  g.cdShield=4.2
  if(g.lunge>0&&!g.lungeHit){g.lunge=0;g.lungeHit=true;event('bladeCancel',pilot(g))}
  g.shield=g.loadout===0?.82:.68
  event('shieldUp',pilot(g))
 }

 // --- ABILITY 7: VOID RIFT (G) ---
 if(buffered.void>=t&&g.cdVoid<=0){
  buffered.void=0
  primeLink('void')
  g.cdVoid=13.5;g.voidBound=5.5
  const rPos=focus(g).slice()
  g.voidRift={p:rPos,life:5.5,tick:0}
  addStyle('void',13);gainAsc(1.8)
  event('voidRift',rPos)
 }
 if(g.voidRift){
  g.voidRift.life-=dt;g.voidRift.tick-=dt
  if(g.voidRift.tick<=0){
   g.voidRift.tick=.65
   applyBossDamage(16*voidScale,3,g.voidRift.p,'normal','void',true)
  }
  if(g.voidRift.life<=0)g.voidRift=null
 }

 // --- ABILITY 8: DIVINE ASCENSION ULTIMATE (R) ---
 if(pU){
  if(g.ascension>0&&!g.beamSent&&g.beamTime<=0){
   // Manual recast fires SOLAR JUDGEMENT beam!
   g.beamSent=true;g.beamTime=1.25;g.beamTick=.16;g.ascension=0
   event('beamStart',pilot(g))
  }else if(g.ascensionGauge>=100&&g.ascension<=0){
   g.focusPulses=0;g.judged=false;g.converged=g.beamSent=false;g.ascensionGauge=0;g.ascension=7.5;g.ultimates++
   g.mana=100;g.wind=7.5;g.guard=Math.max(g.guard,1.1);g.shots=g.shots.filter(b=>!b.enemy)
   g.cdFrost=g.cdStorm=g.cdBlade=g.cdShield=g.cdVoid=0
  applyBossDamage(135,24,focus(g),'ultimate','ult',true)
  pushCombo('DIVINE ASCENSION',650,'solar')
  addStyle('ult',32)
  event('ascendStart',pilot(g))
 }
 }
 // Solar Judgement sustained interactive beam ticks
 if(g.beamTime>0&&g.beamTick<=0){
  g.beamTick=.14;g.fired++;g.hits++
  const bPos=focus(g).slice()
  if(g.seals){g.seals--;g.weak=3.2;event('break',bPos)}
  applyBossDamage(g.aligned?52:36,6,bPos,'ultimate','ult',true)
  event('beamTick',bPos)
  if(g.aligned)g.focusPulses++
  if(g.focusPulses>=4&&!g.judged){
   g.judged=true;g.weak=Math.max(g.weak,2.1)
   g.mirror=0;if(!g.staggered)g.stagger=Math.min(99.99,g.stagger+14)
   pushCombo('MERIDIAN BREAK',400,'solar');event('judgement',bPos)
  }
 }

 // --- BOSS TELEGRAPH & ADAPTIVE ATTACK ENGINE ---
 if(g.channel>0){
  g.channel-=dt
  if(g.channel<=0){
   // Uninterrupted Eclipse Cataclysm detonates!
   g.wave={type:'ring',r:0,x:g.bx,z:g.bz,y:g.bossY,rate:34,gap:Infinity,cataclysm:true}
   g.next=Math.max(g.next,1.6+Math.hypot(g.x-g.bx,g.z-g.bz)/g.wave.rate)
   event('impact',c)
  }
 }
 if(g.next<=1.48&&!g.warn&&g.staggered<=0&&g.channel<=0){
  g.warn=decide(g)
  if(g.warn==='fan')g.riposte=false
  if(['breath','meteors','gravity','apocalypse'].includes(g.warn)){
   const sites=[p.slice()]
   if(g.warn==='meteors')for(let i=0;i<4;i++)sites.push([p[0]+11*Math.cos(i*Math.PI/2),p[1],p[2]+11*Math.sin(i*Math.PI/2)])
   g.danger={kind:g.warn,active:false,sites,from:c.slice(),r:({breath:3.4,gravity:9,meteors:4.4,apocalypse:12})[g.warn],ttl:0}
  }
  if(g.warn==='dive'||g.warn==='claw'){
   g.intercept=motion>11
   g.lock=g.intercept?[g.x+g.vx*.75,p[1]+g.vy*.58,g.z+g.vz*.75]:p.slice()
   g.destination=g.lock.slice()
  }
  event('tell',c)
 }
 if(g.next<=0&&g.staggered<=0&&g.channel<=0){
  const type=g.warn||'fan'
  event('strike',c);g.pattern++;g.previous=type;g.warn='';g.next=[3.8,3.2,2.75][phase]
  g.windup=.65
  if(g.danger?.kind===type){
   g.danger.active=true;g.danger.ttl=type==='breath'?.74:type==='meteors'?.62:.46
   if(type==='apocalypse'){g.wave={type:'ring',r:0,x:g.bx,z:g.bz,y:g.bossY,rate:28,gap:Infinity};g.opening=3.4}
   event('eruption',g.danger.sites[0])
  }else if(type==='mirror'){
   g.mirror=5.5;notify('VESPER RAISED AEGIS WARD — Piercing spell needed!')
   event('bossMirror',c)
  }else if(type==='cataclysm'){
   g.channel=g.channelMax;notify('ECLIPSE CATACLYSM — INTERRUPT OR EVADE!')
   event('bossChannel',c)
  }else if(type==='dive'||type==='claw'){
   g.dive=1.55;g.opening=2.8
  }else if(type==='fan'){
   g.volley={best:Infinity,hit:false}
   const angle=Math.atan2(p[0]-c[0],p[2]-c[2])
   const lead=limit((g.vx*Math.cos(angle)-g.vz*Math.sin(angle))*.16,-2.4,2.4)
   const spread=phase===2?3:2
   for(let i=-spread;i<=spread;i++){
    const w=i*2.45+lead
    spawnShot(c,[p[0]+w*Math.cos(angle),p[1],p[2]-w*Math.sin(angle)],29+phase*4.5,true,{kind:'enemy',guided:false})
   }
  }else{
   g.wave={type,r:0,x:g.bx,z:g.bz,y:g.phase?19:8.5,rate:Math.max(24,Math.hypot(g.x-g.bx,g.z-g.bz)*.95),gap:Infinity}
  }
 }

 // --- PLAYER DEFENSE: CELESTIAL SHIELD PARRY & PHANTOM PERFECT DODGE ---
 function hurt(cause){
  if(g.guard>0||g.clash)return
  if(g.volley)g.volley.hit=true
  // 1. CELESTIAL SHIELD PARRY!
  if(g.shield>0){
   g.shield=0;g.cdShield=.55;g.guard=.75;g.parries++
   g.counterReady=3.4;g.wind=6;g.weak=Math.max(g.weak,3.2)
   g.mana=Math.min(100,g.mana+48);gainAsc(9.5);addStyle('parry',28)
   pushCombo('CELESTIAL PARRY',420,'solar')
   // Reflect golden counter-lance straight back at Vesper!
   g.fired++;spawnShot(origin,focus(g),136,false,{kind:'counter',guided:true,precise:true})
   event('parry',p)
   return
  }
  // 2. PHANTOM PERFECT DODGE!
  if(g.dash>0){
   g.wind=6;g.guard=.6;g.weak=Math.max(g.weak,3.3);g.perfect++;g.slowMo=.34
   g.mana=Math.min(100,g.mana+46);gainAsc(7.5);addStyle('dodge',22)
   pushCombo('PERFECT DODGE',360,'frost')
   event('perfect',p)
   return
  }
  // 3. REAL HIT TAKEN
  g.wind=0;g.guard=1.0;g.hp=Math.max(0,g.hp-(14+phase*3));g.hitCombo=0;g.stylePts=Math.floor(g.stylePts*.45)
  g.cause=cause;notify(cause);event('hurt',p)
 }

 if(g.clash){
  const clash=g.clash
  clash.life-=dt;clash.pressure=Math.max(0,clash.pressure-dt*.14)
  if(pressed){clash.pressure=Math.min(1,clash.pressure+.21);event('clashPulse',clash.p)}
  if(clash.pressure>=1){
   g.clash=null;g.clashesWon++;g.hits++;g.guard=Math.max(g.guard,.5)
   applyBossDamage(190,44,focus(g),'combo','clash',true)
   pushCombo('POWER COLLISION',620,'solar');gainAsc(5)
   event('clashWin',clash.p)
  }else if(clash.life<=1e-9){
   g.clash=null;g.clashesLost++;event('clashLost',clash.p);hurt('Overpower the collision or parry')
  }
 }

 if(g.danger){
  const d=g.danger,at=d.sites[0]
  if(d.active){
   d.ttl-=dt
   if(d.kind==='breath'){
    const a=d.from,dx=at[0]-a[0],dy=at[1]-a[1],dz=at[2]-a[2]
    const along=limit(((p[0]-a[0])*dx+(p[1]-a[1])*dy+(p[2]-a[2])*dz)/(dx*dx+dy*dy+dz*dz||1),0,1.6)
    if(Math.hypot(p[0]-a[0]-along*dx,p[1]-a[1]-along*dy,p[2]-a[2]-along*dz)<d.r)hurt('Strafe outside Infernal Breath')
   }else if(!d.hit){
    d.hit=true
    if(d.sites.some(site=>d.kind==='gravity'?distance(p,site)<d.r:Math.hypot(p[0]-site[0],p[2]-site[2])<d.r))
     hurt('Clear the marked area or parry')
   }
   if(d.ttl<=0)g.danger=null
  }
 }
 if(g.lock&&g.dive>0&&g.dive<=.775){
  const d=dist(g.lock,p)
  if(d<7.8)hurt('Escape Skyfall or Parry with Space')
  else if(d<9.8&&motion>8&&!g.guard)graze()
  event('impact',g.lock);g.lock=null
 }

 function graze(){
  g.wind=6;g.graze++;const points=award(180);g.mana=Math.min(100,g.mana+34);gainAsc(6)
  g.weak=Math.max(g.weak,1.9);addStyle('graze',12);notify('NEAR MISS +'+points+' · TAILWIND');event('graze',p)
 }

 if(g.wave){
  const w=g.wave
  w.r+=dt*w.rate
  w.gap=Math.hypot(g.x-w.x,g.z-w.z)-w.r
  if(w.gap<.85&&!w.passed){
   w.passed=true
   const delta=p[1]-w.y
   if(w.type==='ring'||(w.type==='low'?delta<0:delta>0)){
    hurt(w.type==='ring'?'Dash (RMB) or Parry (Space) the Ring':w.type==='low'?'Climb above the Low Tide':'Dive below the High Tide')
   }else if(Math.abs(delta)<1.55&&motion>8&&!g.guard)graze()
  }
  if(w.gap<-5||w.r>135||g.next<1.45)g.wave=null
 }

 // Charged Nova can physically intercept a boss projectile.
 if(!g.clash){
  collision:for(const a of g.shots){
   if(a.enemy||a.kind!=='nova'||a.draw>0)continue
   for(const b of g.shots){
    if(!b.enemy||b.draw>0)continue
    const dx=a.p[0]-b.p[0],dy=a.p[1]-b.p[1],dz=a.p[2]-b.p[2]
    const vx=a.v[0]-b.v[0],vy=a.v[1]-b.v[1],vz=a.v[2]-b.v[2]
    const when=limit(-(dx*vx+dy*vy+dz*vz)/(vx*vx+vy*vy+vz*vz||1),0,dt)
    if(Math.hypot(dx+vx*when,dy+vy*when,dz+vz*when)>3.8)continue
    a.clashed=b.clashed=true
    const at=a.p.map((v,i)=>(v+a.v[i]*when+b.p[i]+b.v[i]*when)*.5)
    g.clash={p:at,life:1.75,pressure:.42}
    notify('POWER COLLISION · TAP FIRE!');event('clashStart',at)
    break collision
   }
  }
 }

 // --- PROJECTILE RESOLUTION & ELEMENTAL COLLISION ---
 // Resolve only the original cohort. Preserve secondary missiles spawned inside a hit.
 const original=g.shots.length
 let written=0
 function resolveShot(b){
  if(b.clashed)return false
  // Wind up inside the existing beat. Carry the cast with Linn until
  // release so a sidestep cannot leave a stationary bolt in mid-air.
  if(b.draw>0){
   const side=b.stage===2?-.59:b.stage===4?0:.59
   b.p[0]=p[0]+side*Math.cos(g.heading)-.41*Math.sin(g.heading)
   b.p[1]=p[1]+(b.stage===3?.88:.38)
   b.p[2]=p[2]-side*Math.sin(g.heading)-.41*Math.cos(g.heading)
   if(--b.draw>0)return true
   if(b.guided){
    const speed=Math.hypot(...b.v),reach=dist(b.p,targetPos)||1
    for(let i=0;i<3;i++)b.v[i]=(targetPos[i]-b.p[i])*speed/reach+g.lead[i]*.72
   }
  }
  b.life-=dt
  // Void Rift absorbs nearby enemy projectiles into player Aether!
  if(b.enemy&&g.voidRift&&dist(b.p,g.voidRift.p)<7.5){
   g.mana=Math.min(100,g.mana+10);gainAsc(3);event('absorb',b.p);return false
  }
  const target=b.enemy?p:focus(g)
  if(!b.enemy&&b.guided&&(b.big||b.kind!=='star'||g.range<52)){
   const len=dist(target,b.p)||1
   const spd=Math.hypot(...b.v)||100
   const steer=b.kind==='meteor'||b.big||b.kind==='counter'?.24:.085
   b.v=b.v.map((v,i)=>v+(spd*(target[i]-b.p[i])/len-v)*steer)
  }
  const v2=b.v.reduce((n,v)=>n+v*v,0)||1
  const proj=limit(b.v.reduce((n,v,i)=>n+v*(target[i]-b.p[i]),0)/v2,0,dt)
  const d=dist(b.p.map((a,i)=>a+proj*b.v[i]),target)
  b.p=b.p.map((a,i)=>a+dt*b.v[i])
  if(solid(g,b.p)){event('stone',b.p,b.kind==='star'?b:null);return false}
  if(b.enemy&&g.volley&&d<g.volley.best){g.volley.best=d;g.volley.active=motion>7&&!g.dash&&!g.guard&&!g.shield}
  if(d>(b.enemy?1.18:2.15))return b.life>0

  if(b.enemy){
   hurt('Strafe, Dash, or Parry the Volley')
   return false
  }

  // Player projectile hit Vesper!
  if(b.seal!==g.seals&&b.kind==='star')return false
  g.hits++
  const bull=d<1.55&&(g.weak>0||g.opening>0||g.staggered>0||b.precise)

  if(b.kind==='frost'){
   if(g.voidRift&&g.linkSpell==='void')resolveLink()
   g.frosted=5.5;primeLink('ice')
   if(g.seals){g.seals--;g.weak=3;event('break',b.p);notify(g.seals?'WING SEAL SHATTERED · 1 LEFT':'BOTH WING SEALS BROKEN!')}
   // Combo 6: CELESTIAL CONVERGENCE (Void Rift + Glacial Lance)
   if(g.voidRift&&g.voidRift.life>0){
    const rp=g.voidRift.p.slice()
    pushCombo('CELESTIAL CONVERGENCE',420,'frost');event('convergence',rp)
    gainAsc(4.0)
    for(let i=0;i<5;i++){
     const a=i*Math.PI*2/5
     g.fired++;spawnShot([rp[0]+Math.cos(a)*3.6,rp[1]+1.2,rp[2]+Math.sin(a)*3.6],targetPos,112,false,{kind:'meteor',guided:true})
    }
   }
   applyBossDamage(92,16,b.p,'crit','frost',true)
   event('frostHit',b.p)
   return false
  }

  if(b.kind==='counter'){
   if(g.seals){g.seals--;g.weak=3;event('break',b.p)}
   g.weak=Math.max(g.weak,3.2)
   applyBossDamage(125*novaScale,32,b.p,'combo','counter',true)
   event('divineCounter',b.p)
   return false
  }

  if(b.kind==='meteor'){
   applyBossDamage(19,3,b.p,'crit','meteor',true)
   event('crit',b.p)
   return false
  }

  if(b.kind==='nova'){
   if(b.precise)g.precision++
   if(g.channel>0){
    g.channel=0;g.warn='';g.interrupts++
    pushCombo('CATACLYSM INTERRUPT',480,'solar')
   }
   if(g.seals){
    g.seals--;g.weak=3.2;event('break',b.p);notify(g.seals?'WING SEAL SHATTERED · 1 LEFT':'BOTH WING SEALS BROKEN!')
   }
   let novaDmg=125*novaScale,poise=20,isCombo=false
   if(g.voidRift&&g.voidRift.life>0){
    const rp=g.voidRift.p.slice();g.voidRift=null;g.voidBound=0
    if(g.linkSpell==='void')resolveLink()
    novaDmg+=115*voidScale;poise+=24;isCombo=true
    pushCombo('COSMIC COLLAPSE',560,'void')
    gainAsc(3.6);event('cosmicCollapse',rp)
    for(let i=0;i<4;i++){
     const a=i*Math.PI*2/4
     g.fired++;spawnShot([rp[0]+Math.cos(a)*4.5,rp[1]+2.2,rp[2]+Math.sin(a)*4.5],targetPos,92,false,{kind:'meteor',guided:true})
    }
   }
   if(b.surged||b.sync){
    g.links++;if(b.sync)g.resonance++
    const bonusPts=b.surged&&b.sync?560:b.sync?400:340
    g.windPoints+=pushCombo(b.surged&&b.sync?'SOLAR SUPERNOVA':b.sync?'SUNSTRIKE NOVA':'TAILWIND NOVA',bonusPts,'solar')
    novaDmg+=b.surged&&b.sync?75:45;poise+=12;isCombo=true
    event('tempest',b.p)
   }
   applyBossDamage(novaDmg,poise,b.p,isCombo?'combo':'nova','nova',true)
   event('nova',b.p)
   return false
  }

  // Standard Starfire bolt
  const starDmg=[0,8,11,12,18][b.stage]*(g.ascension>0?1.4:1)*(b.timed?2.65:1)
  if(b.stage===4){event(b.timed?'perfectRend':'heaven',b.p);if(b.timed)addStyle('rend',9)}
  applyBossDamage(starDmg,b.timed?14:b.stage===4?2.3:.54,b.p,bull?'crit':'normal','star',false)
  g.mana=Math.min(100,g.mana+2.16);gainAsc(.135)
  addStyle('star',.62)
  event(bull?'crit':'hit',b.p,b)
  return false
 }
 for(let i=0;i<original;i++)if(resolveShot(g.shots[i]))g.shots[written++]=g.shots[i]
 for(let i=original;i<g.shots.length;i++)g.shots[written++]=g.shots[i]
 g.shots.length=written

 if(g.volley&&!g.shots.some(b=>b.enemy)){
  if(!g.volley.hit&&g.volley.active&&g.volley.best>1.18&&g.volley.best<2.2)graze()
  g.volley=null
 }

 g.lockedHeart=g.phase===2&&g.boss<=360&&g.boss>1
 if(g.boss<=1&&g.hp>0&&t<150){
  g.finish=dt;g.danger=null;g.wave=null;g.shots=[];g.warn='';g.lock=null;g.channel=0;g.mirror=0;g.voidRift=null;g.clash=null
  event('break',c);event('open',c)
 }else if(!g.hp||t>=150){
  g.end='Defeat';if(t>=150)g.cause='The Eclipse claimed the Meridian (Time Expired)';event('lose',p)
 }
}

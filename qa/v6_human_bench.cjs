// AETHERBOUND V6 — Honest Human-Calibrated Combat Simulation Bench (100 seeded trials).
// Models realistic visual reaction latency (190-400 ms), imperfect aim/steering jitter, missed
// parries/dodges, delayed combo recognition, and Booth 3-Button Accessible mode.
// NOTE: Automated calibrated models CANNOT replace real human playtesting; they exist to catch
// unfair damage spikes, dull pacing, or unreachable competition durations before human trials.
const fs=require('fs'),vm=require('vm')
const ctx={Math,console}
vm.createContext(ctx)
vm.runInContext(fs.readFileSync('src/flight.js','utf8')+'\n'+fs.readFileSync('src/sim.js','utf8'),ctx)

function mulberry32(seed){
 let a=seed>>>0
 return ()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}
}

function runHumanCohort(profile,trials=20){
 const runs=[]
 for(let i=0;i<trials;i++){
  const rng=mulberry32(profile.seedBase+i*9973)
  const g=ctx.fresh(profile.route||0,profile.loadout||0)
  // Per-trial reaction delay queue & decision timers
  let nextThink=0,threatSeenAt=-1,threatId='',curInput={mouse:true,mx:0,alt:.45,fire:false}
  let castPause=0,dodgeDecided=false,wantDodgeAt=1e9,wantParryAt=1e9,strafeDir=rng()>.5?1:-1,strafeFlip=2.5
  let lastComboT=-10
  while(!g.end&&g.time<155){
   // Detect new incoming hazard and apply realistic human reaction latency
   const hazardKey=g.wave?('W'+g.wave.type+Math.round(g.wave.x)):g.lock?('L'+Math.round(g.lock[0])):g.channel>0?'CAT':''
   if(hazardKey&&hazardKey!==threatId){
    threatId=hazardKey;threatSeenAt=g.time;dodgeDecided=false
    const rx=profile.reactMs/1000*(0.8+0.4*rng())
    wantDodgeAt=rng()<profile.dodgeRate?g.time+rx:1e9
    wantParryAt=rng()<profile.parryRate?g.time+rx:1e9
   }else if(!hazardKey){threatId='';threatSeenAt=-1;wantDodgeAt=1e9;wantParryAt=1e9}

   if(g.time>=nextThink){
    // Humans update steering & button intent at ~6-10 Hz, NOT 120 Hz!
    nextThink=g.time+profile.cadence*(0.8+0.4*rng())
    if(g.time>=strafeFlip){strafeDir=-strafeDir;strafeFlip=g.time+1.8+rng()*2.6}

    // Imperfect human steering + altitude tracking
    const bossAlt=Math.max(.14,Math.min(.84,(g.bossY-1)/48))
    let targetAlt=bossAlt+(rng()-.5)*profile.aimJitter
    if(g.wave&&g.time>=wantDodgeAt){
     if(g.wave.type==='low')targetAlt=.82+(rng()-.5)*.08
     else if(g.wave.type==='high')targetAlt=.10+(rng()-.5)*.06
    }
    const mx=Math.max(-1,Math.min(1,strafeDir*profile.strafeAmp+(rng()-.5)*profile.aimJitter))

    let fire=rng()<profile.fireDuty
    let dash=false,shield=false,frost=false,storm=false,blade=false,voidC=false,ult=false

    // Climax finish recognition
    if(g.finish){
     fire=g.finish>profile.reactMs/1000+0.35
    }else{
     // Reactive dodge or parry against rings / dives
     const ringNear=g.wave&&g.wave.type==='ring'&&!g.wave.passed&&g.wave.gap/g.wave.rate<.34
     const diveNear=!!g.lock&&g.dive>0&&g.dive<.90
     if((ringNear||diveNear)&&g.time>=wantParryAt&&g.cdShield<=0){shield=true;wantParryAt=1e9}
     else if((ringNear||diveNear)&&g.time>=wantDodgeAt&&g.cd<=0){dash=true;wantDodgeAt=1e9}

     // Charged Nova release (occasional human over-hold or missed golden beat)
     if(g.mana>=99.99&&rng()<profile.novaReleaseProb)fire=false

     // Ability casting (either Booth 3-Button Smart Spell OR Standard 7-key)
     if(profile.booth3Btn){
      // Single Smart-Spell button pressed every ~1.2-2.2s when player notices prompt/readiness
      if(g.time-lastComboT>=profile.spellGap&&rng()<profile.spellUseProb){
       lastComboT=g.time
       if(g.channel>0&&g.cdStorm<=0)storm=true
       else if(g.frosted>0&&g.cdStorm<=0)storm=true
       else if(g.voidRift&&g.cdStorm<=0)storm=true
       else if(g.dashPrime>0&&g.cdBlade<=0)blade=true
       else if(g.mirror>0&&g.cdFrost<=0)frost=true
       else if(g.cdFrost<=0)frost=true
       else if(g.cdVoid<=0)voidC=true
       else if(g.cdBlade<=0)blade=true
       else if(g.cdStorm<=0)storm=true
      }
      if((g.ascensionGauge>=100&&g.ascension<=0)||(g.ascension>0&&g.ascension<3.8&&g.beamTime<=0)){
       if(rng()<profile.ultUseProb)ult=true
      }
     }else if(profile.spellUseProb>0){
      if(g.time-lastComboT>=profile.spellGap){
       if(g.channel>0&&g.cdStorm<=0&&g.time>=wantDodgeAt){storm=true;lastComboT=g.time}
       else if(g.frosted>0&&g.cdStorm<=0&&rng()<profile.comboProb){storm=true;lastComboT=g.time}
       else if(g.dashPrime>0&&g.cdBlade<=0&&rng()<profile.comboProb){blade=true;lastComboT=g.time}
       else if(g.cdFrost<=0&&g.frosted<=0&&rng()<profile.spellUseProb){frost=true;lastComboT=g.time}
       else if(g.cdVoid<=0&&!g.voidRift&&g.time>6&&rng()<profile.spellUseProb){voidC=true;lastComboT=g.time}
       else if(g.cdBlade<=0&&(g.mirror>0||g.staggered>0||rng()<.35)&&rng()<profile.spellUseProb){blade=true;lastComboT=g.time}
       else if(g.cdStorm<=0&&rng()<profile.spellUseProb*.5){storm=true;lastComboT=g.time}
      }
      if((g.ascensionGauge>=100&&g.ascension<=0)||(g.ascension>0&&g.ascension<3.8&&g.beamTime<=0)){
       if(rng()<profile.ultUseProb)ult=true
      }
     }
    }
    curInput={mouse:true,mx,alt:targetAlt,fire,dash,shield,frost,storm,blade,void:voidC,ult}
   }else{
    // Taps only fire for 1 tick!
    curInput={...curInput,dash:false,shield:false,frost:false,storm:false,blade:false,void:false,ult:false}
   }
   ctx.tick(g,curInput,()=>{})
  }
  runs.push({
   win:g.end==='Victory',time:g.time,hp:g.hp,bossPct:Math.round(g.boss*100/ctx.fresh().boss),
   score:g.score,combos:g.combos,parries:g.parries,perfect:g.perfect,ultimates:g.ultimates
  })
 }
 const wins=runs.filter(r=>r.win)
 const avg=a=>a.length?(a.reduce((s,v)=>s+v,0)/a.length):0
 const med=a=>{if(!a.length)return 0;const s=[...a].sort((x,y)=>x-y);return s[Math.floor(s.length/2)]}
 return {
  cohort:profile.name,
  reactMs:profile.reactMs,
  winRate:Math.round(wins.length*100/runs.length)+'%',
  medWinSec:wins.length?+med(wins.map(r=>r.time)).toFixed(1):null,
  avgHp:Math.round(avg(runs.map(r=>r.hp))),
  avgBossLeftPct:Math.round(avg(runs.map(r=>r.bossPct)))+'%',
  avgScore:Math.round(avg(runs.map(r=>r.score))),
  avgCombos:+avg(runs.map(r=>r.combos)).toFixed(1),
  avgParries:+avg(runs.map(r=>r.parries)).toFixed(1),
  avgUlts:+avg(runs.map(r=>r.ultimates)).toFixed(1)
 }
}

const profiles=[
 {name:'1. LMB-Only Spammer (no spells)',seedBase:101,reactMs:400,cadence:.22,aimJitter:.35,strafeAmp:.55,fireDuty:.92,novaReleaseProb:.12,dodgeRate:.25,parryRate:0,spellUseProb:0,comboProb:0,spellGap:9,ultUseProb:0,booth3Btn:false},
 {name:'2. Booth Visitor (3-Btn Easy)',seedBase:202,reactMs:340,cadence:.18,aimJitter:.24,strafeAmp:.65,fireDuty:.86,novaReleaseProb:.55,dodgeRate:.58,parryRate:.22,spellUseProb:.72,comboProb:.75,spellGap:1.9,ultUseProb:.80,booth3Btn:true},
 {name:'3. Casual Standard (7-Key)',seedBase:303,reactMs:320,cadence:.17,aimJitter:.24,strafeAmp:.65,fireDuty:.85,novaReleaseProb:.52,dodgeRate:.55,parryRate:.28,spellUseProb:.48,comboProb:.45,spellGap:2.4,ultUseProb:.72,booth3Btn:false},
 {name:'4. Experienced Action Player',seedBase:404,reactMs:240,cadence:.14,aimJitter:.14,strafeAmp:.74,fireDuty:.90,novaReleaseProb:.78,dodgeRate:.78,parryRate:.58,spellUseProb:.78,comboProb:.78,spellGap:1.4,ultUseProb:.92,booth3Btn:false},
 {name:'5. Skilled Master (Human ~190ms)',seedBase:505,reactMs:190,cadence:.11,aimJitter:.08,strafeAmp:.78,fireDuty:.94,novaReleaseProb:.90,dodgeRate:.90,parryRate:.82,spellUseProb:.90,comboProb:.92,spellGap:1.0,ultUseProb:.98,booth3Btn:false}
]

const summary=profiles.map(p=>runHumanCohort(p,20))
console.table(summary)
fs.writeFileSync('qa/v6-human-bench.json',JSON.stringify({
 note:'Calibrated reaction-latency simulation (100 seeded trials). Does NOT replace real human playtesting.',
 results:summary
},null,2))

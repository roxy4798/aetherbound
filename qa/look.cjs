const {chromium}=require('playwright-core')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const p=await b.newPage({viewport:{width:960,height:600},offline:true})
 p.on('pageerror',console.error);p.on('console',m=>console.log(m.text().slice(0,450)))
 await p.goto(require('url').pathToFileURL(process.cwd()+'/AETHERBOUND.html').href)
 const shot=async name=>{await p.waitForTimeout(450);await p.screenshot({path:'qa/'+name+'.jpg',quality:90})}
 await shot('title');await p.keyboard.press('Enter');await shot('ground')
 await p.keyboard.down('j');await p.keyboard.down('Space');await p.waitForTimeout(790);await p.keyboard.up('Space');await shot('air')
 console.log(await p.evaluate(()=>window.readTrial?.()))
 }finally{await b.close()}
})()

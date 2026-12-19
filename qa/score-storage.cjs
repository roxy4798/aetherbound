const assert=require('node:assert/strict'),{chromium}=require('playwright-core')
const {createHash}=require('node:crypto'),fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url')
const html=path.resolve('AETHERBOUND.html'),digest=()=>createHash('sha256').update(fs.readFileSync(html)).digest('hex')
const entries=[249999,250000,250001].map(score=>({name:'S'+score,score,grade:'A',date:'Thu Dec 17 2026'}))

;(async()=>{
 const before=digest(),errors=[],requests=[]
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--disable-background-networking']})
 try{
  const context=await browser.newContext({offline:true,viewport:{width:1280,height:720}}),page=await context.newPage()
  page.on('pageerror',e=>errors.push(e.message))
  page.on('request',r=>{if(/^https?:/i.test(r.url()))requests.push(r.url())})
  await page.addInitScript(records=>{
   if(!sessionStorage.getItem('score-fixture')){
    localStorage.setItem('infernal-7-0',JSON.stringify(records))
    sessionStorage.setItem('score-fixture','seeded')
   }
   sessionStorage.setItem('aetherbound-v7-opening','seen')
  },entries)
  await page.goto(pathToFileURL(html).href,{waitUntil:'domcontentloaded'})
  for(let visit=0;visit<2;visit++){
   await page.locator('#veil').waitFor({state:'visible',timeout:45000})
   await page.locator('#ranks').click()
   const board=await page.locator('#board').innerText()
   for(const record of entries)assert(board.includes(record.name),'missing '+record.name+' on visit '+visit)
   const raw=await page.evaluate(()=>JSON.parse(localStorage.getItem('infernal-7-0')))
   assert.deepEqual(raw,entries,'stored fixture changed')
   if(!visit)await page.reload({waitUntil:'domcontentloaded'})
  }
  assert.equal(digest(),before);assert.deepEqual(errors,[]);assert.deepEqual(requests,[])
  console.log(JSON.stringify({htmlSHA256:before,visits:2,scores:entries.map(x=>x.score),errors,requests}))
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})